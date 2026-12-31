import { useEffect, useSyncExternalStore } from "react";
import {
  GITHUB_REPO,
  STAT_KEYS,
  formatStat,
  hasStatValue,
  isCompleteStats,
  mergeStatResults,
  readStatsCache,
  writeStatsCache,
  type GitHubStats,
  type StatKey,
} from "../lib/githubStats";

export interface GitHubStatsView {
  loading: boolean;
  showNote: boolean;
  cards: Record<
    StatKey,
    { hidden: boolean; loading: boolean; value: string | null }
  >;
}

interface StatsSnapshot {
  stats: GitHubStats;
  allLoaded: boolean;
  starsLoaded: boolean;
}

const SERVER_SNAPSHOT: StatsSnapshot = {
  stats: {},
  allLoaded: false,
  starsLoaded: false,
};

let snapshot: StatsSnapshot = SERVER_SNAPSHOT;
let pendingAll: Promise<void> | null = null;
let pendingStars: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: StatsSnapshot): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function fetchGitHub(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) {
    throw new Error(`GitHub request failed (${response.status})`);
  }
  return response;
}

async function fetchStarStat(): Promise<GitHubStats> {
  try {
    const response = await fetchGitHub(
      `https://api.github.com/repos/${GITHUB_REPO}`,
    );
    const repo: unknown = await response.json();
    const stargazers =
      repo && typeof repo === "object"
        ? (repo as Record<string, unknown>).stargazers_count
        : undefined;
    return typeof stargazers === "number" ? { stars: stargazers } : {};
  } catch {
    return {};
  }
}

async function fetchCountStat(
  path: string,
  key: "commits" | "contributors",
): Promise<GitHubStats> {
  try {
    const response = await fetchGitHub(
      `https://api.github.com/repos/${GITHUB_REPO}${path}`,
    );
    const page: unknown = await response.json();
    const fallback = Array.isArray(page) ? page.length : 0;
    // The Link header holds the last page number when paginated.
    const link = response.headers.get("Link");
    const match = link ? link.match(/[?&]page=(\d+)>;\s*rel="last"/) : null;
    const count = match ? Number(match[1]) : fallback;
    return { [key]: count };
  } catch {
    return {};
  }
}

/** One shared request for every stats consumer on the current page. */
function ensureAllStats(): Promise<void> {
  if (snapshot.allLoaded) return Promise.resolve();
  if (pendingAll) return pendingAll;

  pendingAll = (async () => {
    const cached = readStatsCache();
    if (cached) {
      publish({
        stats: cached,
        allLoaded: true,
        starsLoaded: true,
      });
      return;
    }

    const results = await Promise.all([
      fetchStarStat(),
      fetchCountStat("/commits?per_page=1", "commits"),
      fetchCountStat("/contributors?per_page=1&anon=0", "contributors"),
    ]);
    const merged = mergeStatResults(results);
    if (isCompleteStats(merged)) {
      writeStatsCache(merged);
    } else {
      console.warn("Some live GitHub stats were unavailable.");
    }
    publish({
      stats: merged,
      allLoaded: true,
      starsLoaded: true,
    });
  })().finally(() => {
    pendingAll = null;
  });

  return pendingAll;
}

/** Stars-only request used outside the home page, reusing the shared cache. */
function ensureStarStat(): Promise<void> {
  if (snapshot.starsLoaded) return Promise.resolve();
  if (pendingAll) return pendingAll;
  if (pendingStars) return pendingStars;

  pendingStars = (async () => {
    const cached = readStatsCache();
    if (cached) {
      publish({
        stats: cached,
        allLoaded: snapshot.allLoaded,
        starsLoaded: true,
      });
      return;
    }

    const result = await fetchStarStat();
    publish({
      stats: { ...snapshot.stats, ...result },
      allLoaded: snapshot.allLoaded,
      starsLoaded: true,
    });
  })().finally(() => {
    pendingStars = null;
  });

  return pendingStars;
}

export function buildStatsView(
  stats: GitHubStats,
  loaded: boolean,
): GitHubStatsView {
  const cards = {} as GitHubStatsView["cards"];
  let complete = true;

  for (const key of STAT_KEYS) {
    const formatted = loaded ? formatStat(stats[key]) : null;
    if (formatted) {
      cards[key] = { hidden: false, loading: false, value: formatted };
    } else {
      if (loaded) complete = false;
      cards[key] = {
        hidden: loaded,
        loading: !loaded,
        value: null,
      };
    }
  }

  return {
    loading: !loaded,
    showNote: loaded && !complete,
    cards,
  };
}

/** Loads live GitHub stats once per session (10 minute cache). */
export function useGitHubStats(): GitHubStatsView {
  useEffect(() => {
    void ensureAllStats();
  }, []);

  const current = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );

  return buildStatsView(current.stats, current.allLoaded);
}

/**
 * Star count for the header. On the home page it asks for the full stats
 * request so the header and stats strip share a single fetch.
 */
export function useStarCount(includeFullStats = false): {
  loaded: boolean;
  count: number | null;
} {
  useEffect(() => {
    if (includeFullStats) {
      void ensureAllStats();
    } else {
      void ensureStarStat();
    }
  }, [includeFullStats]);

  const current = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );

  const count =
    current.starsLoaded && hasStatValue(current.stats.stars)
      ? current.stats.stars
      : null;
  return { loaded: current.starsLoaded, count };
}
