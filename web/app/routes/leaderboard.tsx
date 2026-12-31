import { useEffect, useState } from "react";
import { Link, type MetaDescriptor } from "react-router";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Github,
} from "lucide-react";
import {
  formatGeneratedAt,
  formatNumber,
  getRangeFromSearch,
  parseLeaderboardData,
  updateRangeSearch,
  type LeaderboardData,
  type LeaderboardPerson,
  type LeaderboardProject,
  type RangeKey,
} from "../lib/leaderboard";
import { REPO_URL, withBase } from "../lib/base";
import { cx } from "../lib/cx";
import { buildPageMeta } from "../lib/seo";
import { buttonClasses } from "../components/ui/Button";

const BUILD_PROJECT_URL =
  "https://github.com/Sarfarosh-0/vanilla-js-projects-hub/issues?q=is%3Aissue+state%3Aopen+label%3A%22New+Project%22";

const CONTAINER =
  "mx-auto w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]";

export function meta(): MetaDescriptor[] {
  return buildPageMeta({
    title: "Leaderboard — Vanilla JS Projects Hub",
    description:
      "See who is building the Vanilla JS Projects Hub. Contributors are ranked by authored projects, surviving lines of code, and commits touching project folders — all time or over the last 30 days.",
    canonicalPath: "leaderboard/",
    ogDescription:
      "Contributors ranked by authored projects, surviving lines of code, and commits. Updated daily.",
    twitterDescription:
      "Contributors ranked by authored projects, surviving lines of code, and commits. Updated daily.",
  });
}

type LoadState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; data: LeaderboardData };

const RANGE_OPTIONS: Array<{ value: RangeKey; label: string }> = [
  { value: "all", label: "All time" },
  { value: "30d", label: "Last 30 days" },
];

function writeRangeToUrl(range: RangeKey): void {
  if (!window.history || !window.history.replaceState) return;
  const url = new URL(window.location.href);
  const nextSearch = updateRangeSearch(url.search, range);
  window.history.replaceState(null, "", url.pathname + nextSearch + url.hash);
}

function Avatar({ login }: { login: string }) {
  const [failed, setFailed] = useState(false);
  const safeLogin = login.trim();
  const showFallback = !safeLogin || failed;

  return (
    <span className="relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted">
      <img
        alt=""
        width={32}
        height={32}
        loading="lazy"
        decoding="async"
        hidden={showFallback}
        src={
          safeLogin
            ? `https://github.com/${encodeURIComponent(safeLogin)}.png?size=80`
            : undefined
        }
        onError={() => setFailed(true)}
        className="size-8 rounded-full object-cover"
      />
      <span
        className="font-mono text-caption leading-none font-medium text-text-secondary uppercase"
        aria-hidden="true"
        hidden={!showFallback}
      >
        {(safeLogin.charAt(0) || "?").toUpperCase()}
      </span>
    </span>
  );
}

function ProfileLink({
  login,
  className,
}: {
  login: string;
  className?: string;
}) {
  const safeLogin = login.trim();
  return (
    <a
      className={cx(
        "rounded-control text-accent transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-accent-hover hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
      href={`https://github.com/${encodeURIComponent(safeLogin)}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {safeLogin || "unknown"}
    </a>
  );
}

function ProjectList({ projects }: { projects: LeaderboardProject[] }) {
  return (
    <ul className="divide-y divide-line">
      {projects.map((project, index) => (
        <li
          key={`${project.folder}-${index}`}
          className="flex min-h-11 items-center py-2 text-body-sm leading-[1.55]"
        >
          {project.validFolder ? (
            <a
              className="rounded-control text-accent hover:text-accent-hover hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              href={withBase(`${project.folder}/index.html`)}
            >
              {project.name}
            </a>
          ) : (
            <span className="text-text-secondary">{project.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function RankValue({ rank }: { rank: number }) {
  return (
    <span
      className={cx(
        "font-mono font-medium tabular-nums",
        rank <= 3 ? "text-metric leading-none" : "text-body leading-none",
      )}
    >
      {rank}
    </span>
  );
}

function MetricCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
        {label}
      </span>
      <span className="font-mono text-body leading-none font-medium text-text tabular-nums">
        {value}
      </span>
    </div>
  );
}

function ContributorTable({
  contributors,
  rangeLabel,
  expanded,
  onToggle,
}: {
  contributors: LeaderboardPerson[];
  rangeLabel: string;
  expanded: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  return (
    <div className="hidden overflow-hidden rounded-card border border-line bg-surface md:block">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Contributor leaderboard, {rangeLabel}
          </caption>
          <thead className="bg-bg-subtle">
            <tr className="border-b border-line">
              <th
                scope="col"
                className="px-4 py-3 text-right font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
              >
                Rank
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
              >
                Contributor
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
              >
                Projects
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
              >
                LOC
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
              >
                Commits
              </th>
              <th scope="col" className="w-14 px-2 py-3">
                <span className="sr-only">Toggle projects</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {contributors.map((contributor, index) => {
              const rank = index + 1;
              const key = `${contributor.login}-${index}`;
              const login = contributor.login.trim();
              const isOpen = Boolean(expanded[key]);
              const detailsId = `leaderboard-projects-${index}`;
              const hasProjects = contributor.projectList.length > 0;

              return (
                <ContributorTableRows
                  key={key}
                  contributor={contributor}
                  rank={rank}
                  login={login}
                  isOpen={isOpen}
                  detailsId={detailsId}
                  hasProjects={hasProjects}
                  onToggle={() => onToggle(key)}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContributorTableRows({
  contributor,
  rank,
  login,
  isOpen,
  detailsId,
  hasProjects,
  onToggle,
}: {
  contributor: LeaderboardPerson;
  rank: number;
  login: string;
  isOpen: boolean;
  detailsId: string;
  hasProjects: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr className="border-b border-line transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] last:border-b-0 hover:bg-bg-subtle">
        <td className="px-4 py-4 text-right align-middle">
          <RankValue rank={rank} />
        </td>
        <td className="px-4 py-4 align-middle">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar key={login} login={login} />
            <div className="flex min-w-0 flex-col">
              <ProfileLink
                login={login}
                className="truncate text-body-sm leading-[1.4] font-medium"
              />
              <span className="truncate text-caption leading-[1.45] text-text-muted">
                @{login || "unknown"}
              </span>
            </div>
          </div>
        </td>
        <td className="px-4 py-4 text-right align-middle font-mono text-body leading-none text-text tabular-nums">
          {formatNumber(contributor.projects)}
        </td>
        <td className="px-4 py-4 text-right align-middle font-mono text-body leading-none text-text tabular-nums">
          {formatNumber(contributor.loc)}
        </td>
        <td className="px-4 py-4 text-right align-middle font-mono text-body leading-none text-text tabular-nums">
          {formatNumber(contributor.commits)}
        </td>
        <td className="px-2 py-3 text-center align-middle">
          {hasProjects ? (
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-control text-text-secondary transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-ghost-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              aria-expanded={isOpen}
              aria-controls={detailsId}
              aria-label={`${isOpen ? "Hide" : "Show"} projects by ${login || "unknown"}`}
              onClick={onToggle}
            >
              {isOpen ? (
                <ChevronUp
                  className="size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
            </button>
          ) : null}
        </td>
      </tr>
      <tr id={detailsId} hidden={!isOpen} className="bg-bg-subtle">
        <td colSpan={6} className="px-6 py-2">
          <ProjectList projects={contributor.projectList} />
        </td>
      </tr>
    </>
  );
}

function ContributorCards({
  contributors,
  rangeLabel,
  expanded,
  onToggle,
}: {
  contributors: LeaderboardPerson[];
  rangeLabel: string;
  expanded: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  return (
    <ul
      aria-label={`Contributor leaderboard, ${rangeLabel}`}
      className="overflow-hidden rounded-card border border-line bg-surface md:hidden"
    >
      {contributors.map((contributor, index) => {
        const rank = index + 1;
        const key = `${contributor.login}-${index}`;
        const login = contributor.login.trim();
        const isOpen = Boolean(expanded[key]);
        const detailsId = `leaderboard-mobile-projects-${index}`;
        const hasProjects = contributor.projectList.length > 0;

        return (
          <li key={key} className="border-b border-line last:border-b-0">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <RankValue rank={rank} />
                <Avatar key={login} login={login} />
                <div className="flex min-w-0 flex-col">
                  <ProfileLink
                    login={login}
                    className="truncate text-body-sm leading-[1.4] font-medium"
                  />
                  <span className="truncate text-caption leading-[1.45] text-text-muted">
                    @{login || "unknown"}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <MetricCell
                  label="Projects"
                  value={formatNumber(contributor.projects)}
                />
                <MetricCell label="LOC" value={formatNumber(contributor.loc)} />
                <MetricCell
                  label="Commits"
                  value={formatNumber(contributor.commits)}
                />
              </div>
            </div>

            {hasProjects ? (
              <>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-left text-label leading-[1.3] font-medium text-text-secondary transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-bg-subtle hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
                  aria-expanded={isOpen}
                  aria-controls={detailsId}
                  onClick={() => onToggle(key)}
                >
                  <span>
                    {isOpen
                      ? "Hide projects"
                      : `Show ${contributor.projectList.length} ${
                          contributor.projectList.length === 1
                            ? "project"
                            : "projects"
                        }`}
                  </span>
                  {isOpen ? (
                    <ChevronUp
                      className="size-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="size-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </button>
                <div
                  id={detailsId}
                  hidden={!isOpen}
                  className="border-t border-line bg-bg-subtle px-4 py-2"
                >
                  <ProjectList projects={contributor.projectList} />
                </div>
              </>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function MaintainerCard({ maintainer }: { maintainer: LeaderboardPerson }) {
  const login = maintainer.login.trim() || "Sarfarosh-0";

  return (
    <section
      aria-labelledby="maintainer-heading"
      className="mt-8 rounded-card border border-line bg-surface p-5 md:p-6"
    >
      <p
        id="maintainer-heading"
        className="font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
      >
        Maintainer
      </p>
      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar key={login} login={login} />
          <div className="min-w-0">
            <ProfileLink
              login={login}
              className="text-body leading-[1.4] font-semibold"
            />
            <p className="mt-1 max-w-[52ch] text-body-sm leading-[1.55] text-text-secondary">
              Repository maintainer. The maintainer is not ranked and is shown
              here separately with the same statistics.
            </p>
          </div>
        </div>
        <a
          className={buttonClasses({
            variant: "secondary",
            className: "w-full shrink-0 sm:w-auto",
          })}
          href={`https://github.com/${encodeURIComponent(login)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github
            className="size-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>View on GitHub</span>
        </a>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5">
        {(
          [
            ["Projects", maintainer.projects],
            ["LOC", maintainer.loc],
            ["Commits", maintainer.commits],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <dt className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
              {label}
            </dt>
            <dd className="font-mono text-subsection leading-none font-medium text-text tabular-nums">
              {formatNumber(value)}
            </dd>
          </div>
        ))}
      </dl>

      {maintainer.projectList.length > 0 ? (
        <details className="mt-5 border-t border-line pt-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-control text-label leading-[1.3] font-medium text-text-secondary hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring [&::-webkit-details-marker]:hidden">
            <span>
              View {maintainer.projectList.length}{" "}
              {maintainer.projectList.length === 1 ? "project" : "projects"}
            </span>
            <ChevronDown
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </summary>
          <div className="mt-2">
            <ProjectList projects={maintainer.projectList} />
          </div>
        </details>
      ) : null}
    </section>
  );
}

export default function LeaderboardRoute() {
  const [loadState, setLoadState] = useState<LoadState>({
    status: "loading",
  });
  const [currentRange, setCurrentRange] = useState<RangeKey>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    const syncRange = () => {
      if (active) setCurrentRange(getRangeFromSearch(window.location.search));
    };

    // Sync the URL range after hydration so prerendered markup matches first.
    queueMicrotask(syncRange);
    window.addEventListener("popstate", syncRange);

    return () => {
      active = false;
      window.removeEventListener("popstate", syncRange);
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch(withBase("leaderboard.json"), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Leaderboard request failed");
        return response.json() as Promise<unknown>;
      })
      .then((raw) => {
        if (!active) return;
        const data = parseLeaderboardData(raw);
        if (!data) throw new Error("Invalid leaderboard data");
        setLoadState({ status: "ready", data });
      })
      .catch(() => {
        if (active) setLoadState({ status: "unavailable" });
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRangeClick = (nextRange: RangeKey) => {
    setCurrentRange(nextRange);
    writeRangeToUrl(nextRange);
  };

  const toggleExpanded = (key: string) => {
    setExpanded((current) => ({ ...current, [key]: !current[key] }));
  };

  const rangeLabel =
    RANGE_OPTIONS.find((option) => option.value === currentRange)?.label ??
    "All time";

  let updatedText = "Loading…";
  let rangeData: LeaderboardData["ranges"][RangeKey] | null = null;
  if (loadState.status === "unavailable") {
    updatedText = "Unavailable";
  } else if (loadState.status === "ready") {
    const candidate = loadState.data.ranges[currentRange];
    if (candidate && Array.isArray(candidate.contributors)) {
      updatedText = formatGeneratedAt(loadState.data.generatedAt);
      rangeData = candidate;
    } else {
      updatedText = "Unavailable";
    }
  }

  const contributors = rangeData?.contributors ?? [];
  const maintainer = rangeData?.maintainer ?? null;
  const isLoading = loadState.status === "loading";
  const isUnavailable =
    loadState.status === "unavailable" ||
    (loadState.status === "ready" && rangeData === null);
  const isEmpty = rangeData !== null && contributors.length === 0;

  return (
    <main id="main" className="pb-[clamp(48px,2rem+4vw,96px)]">
      <div className={cx(CONTAINER, "pt-[clamp(96px,4rem+4vw,128px)]")}>
        <header className="max-w-[760px]">
          <p className="font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase">
            Leaderboard
          </p>
          <h1
            id="page-title"
            className="mt-3 font-sans text-page-title leading-[1.08] font-medium tracking-[-0.03em] text-text"
          >
            Contributor leaderboard
          </h1>
          <p className="mt-4 max-w-[62ch] text-lead leading-[1.55] text-text-secondary">
            Contributors are ranked by the projects they create, the code that
            survives, and the commits that move the hub forward.
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption leading-[1.45] text-text-muted">
            <CalendarDays
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Last updated</span>
            <span
              id="leaderboard-updated"
              role="status"
              aria-live="polite"
              className="font-mono text-caption leading-[1.45] text-text-secondary tabular-nums"
            >
              {updatedText}
            </span>
          </p>
        </header>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text">
            Top contributors
          </h2>
          <div
            className="flex w-full rounded-control border border-line bg-surface p-1 sm:w-auto"
            role="group"
            aria-label="Leaderboard time range"
          >
            {RANGE_OPTIONS.map((option) => {
              const selected = currentRange === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={cx(
                    "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-control px-4 text-label leading-[1.3] font-medium whitespace-nowrap transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:flex-none",
                    selected
                      ? "bg-primary-bg text-primary-fg"
                      : "text-text-secondary hover:bg-ghost-hover hover:text-text",
                  )}
                  data-range={option.value}
                  aria-pressed={selected}
                  onClick={() => handleRangeClick(option.value)}
                >
                  {selected ? (
                    <Check
                      className="size-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : null}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              data-leaderboard-loading
              className="hidden overflow-hidden rounded-card border border-line bg-surface [html.js_&]:block"
            >
              <span className="sr-only">Loading leaderboard…</span>
              <div aria-hidden="true" className="divide-y divide-line">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="flex h-16 items-center gap-4 px-4">
                    <span className="h-4 w-6 shrink-0 rounded bg-surface-muted" />
                    <span className="size-8 shrink-0 rounded-full bg-surface-muted" />
                    <span className="h-4 w-40 rounded bg-surface-muted" />
                    <span className="ml-auto hidden h-4 w-12 rounded bg-surface-muted sm:block" />
                    <span className="hidden h-4 w-16 rounded bg-surface-muted sm:block" />
                    <span className="hidden h-4 w-12 rounded bg-surface-muted sm:block" />
                    <span className="size-11 shrink-0 rounded bg-surface-muted" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {isUnavailable ? (
            <div
              role="alert"
              className="flex flex-col items-center rounded-card border border-line bg-surface px-6 py-12 text-center"
            >
              <AlertCircle
                className="size-6 text-danger"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h3 className="mt-4 font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text">
                Leaderboard temporarily unavailable
              </h3>
              <p className="mt-2 max-w-[48ch] text-body-sm leading-[1.55] text-text-secondary">
                The contribution data could not be loaded right now. You can
                still browse every project on GitHub.
              </p>
              <a
                className={buttonClasses({
                  variant: "secondary",
                  className: "mt-5",
                })}
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Open on GitHub</span>
              </a>
            </div>
          ) : null}

          {isEmpty ? (
            <div className="flex flex-col items-center rounded-card border border-line bg-surface px-6 py-12 text-center">
              <h3 className="font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text">
                No contributions in this range yet
              </h3>
              <p className="mt-2 max-w-[48ch] text-body-sm leading-[1.55] text-text-secondary">
                No new projects were added during this period. Try all time, or
                be the first to build one.
              </p>
              <a
                className={buttonClasses({ className: "mt-5" })}
                href={BUILD_PROJECT_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Build a project</span>
              </a>
            </div>
          ) : null}

          {rangeData && contributors.length > 0 ? (
            <>
              <ContributorTable
                contributors={contributors}
                rangeLabel={rangeLabel}
                expanded={expanded}
                onToggle={toggleExpanded}
              />
              <ContributorCards
                contributors={contributors}
                rangeLabel={rangeLabel}
                expanded={expanded}
                onToggle={toggleExpanded}
              />
            </>
          ) : null}
        </div>

        <noscript>
          <div className="mt-6 rounded-card border border-line bg-surface px-5 py-6 text-center">
            <p className="text-body-sm leading-[1.55] text-text-secondary">
              The leaderboard needs JavaScript to load. You can browse every
              project on the{" "}
              <Link
                to="/"
                viewTransition
                className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
              >
                home page
              </Link>
              .
            </p>
          </div>
        </noscript>

        {maintainer ? <MaintainerCard maintainer={maintainer} /> : null}

        <section
          aria-labelledby="ranking-heading"
          className="mt-[clamp(40px,2rem+2.5vw,64px)] rounded-card border border-line bg-surface p-5 md:p-6"
        >
          <h2
            id="ranking-heading"
            className="font-sans text-section-title leading-[1.15] font-semibold tracking-[-0.02em] text-text"
          >
            How ranking works
          </h2>
          <p className="mt-3 max-w-[68ch] text-body leading-[1.6] text-text-secondary">
            The leaderboard rewards building new projects. Only people with at
            least one authored project in the selected range appear, and the
            maintainer is shown separately.
          </p>
          <ul className="mt-5 flex max-w-[68ch] list-disc flex-col gap-3 pl-5 text-body-sm leading-[1.6] text-text-secondary marker:text-text-muted [&_code]:rounded-control [&_code]:bg-surface-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-text">
            <li>
              <strong className="font-semibold text-text">Projects.</strong>{" "}
              Every top-level folder with a valid <code>project.json</code>{" "}
              counts once for the author listed in that file. Contributors are
              ignored, and usernames are compared case-insensitively. A
              project&apos;s date is when its <code>project.json</code> was
              first added; renamed folders keep their original date.
            </li>
            <li>
              <strong className="font-semibold text-text">
                Lines of code.
              </strong>{" "}
              Surviving, non-blank lines from <code>git blame</code> in tracked{" "}
              <code>.js</code>, <code>.html</code>, and <code>.css</code> files
              inside project folders. Minified files and anything under{" "}
              <code>vendor/</code> or <code>lib/</code> are skipped.
            </li>
            <li>
              <strong className="font-semibold text-text">Commits.</strong>{" "}
              Non-merge commits that touch a current project folder. Bots are
              excluded, co-author lines are ignored, and commits are matched to
              GitHub logins through the GitHub API.
            </li>
            <li>
              <strong className="font-semibold text-text">Order.</strong>{" "}
              Projects first, then lines of code, then commits, then username
              A–Z (case-insensitive).{" "}
              <strong className="font-semibold text-text">Last 30 days</strong>{" "}
              counts projects added, commits authored, and surviving lines
              authored in the last 30 days.
            </li>
            <li>
              <strong className="font-semibold text-text">Maintainer.</strong>{" "}
              <code>Sarfarosh-0</code> is not ranked and is shown in a separate
              card with the same statistics.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
