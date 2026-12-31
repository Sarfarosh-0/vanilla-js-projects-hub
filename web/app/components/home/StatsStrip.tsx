import type { CSSProperties } from "react";
import { AlertCircle, ArrowUpRight } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";
import {
  useGitHubStats,
  type GitHubStatsView,
} from "../../hooks/useGitHubStats";
import { useTheme } from "../../hooks/useTheme";
import { REPO_URL } from "../../lib/base";
import type { StatKey } from "../../lib/githubStats";
import SpotlightCard from "../reactbits/Components/SpotlightCard/SpotlightCard";

interface StatsStripProps {
  projectCount: number;
}

const LIVE_STATS: Array<{ key: StatKey; label: string }> = [
  // Order kept explicit so the 2x2 mobile grid reads row by row.
  { key: "stars", label: "Stars" },
  { key: "commits", label: "Commits" },
  { key: "contributors", label: "Contributors" },
];

const LOADING_LABELS: Record<StatKey, string> = {
  stars: "Loading GitHub stars",
  commits: "Loading commit count",
  contributors: "Loading contributor count",
};

// Let the React Bits card use the hub's own surfaces, radius and borders.
const SPOTLIGHT_CARD_STYLE = {
  "--spotlight-card-surface": "var(--surface)",
  "--spotlight-card-shadow": "none",
  "--spotlight-card-border": "var(--line)",
  borderRadius: "var(--radius-card)",
  padding: 0,
} as CSSProperties;

const SPOTLIGHT_CARD_CLASS =
  "hidden min-h-24 min-w-0 flex-col justify-center [html.js_&]:flex";

function AnimatedValue({ value }: { value: string }) {
  const numeric = Number(value.replace(/,/g, ""));
  const animated = useCountUp(Number.isFinite(numeric) ? numeric : null);
  const text =
    animated === null
      ? value
      : animated.toLocaleString("en", { maximumFractionDigits: 0 });

  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

function LiveStatCell({
  statKey,
  label,
  view,
  theme,
}: {
  statKey: StatKey;
  label: string;
  view: GitHubStatsView;
  theme: "dark" | "light";
}) {
  const card = view.cards[statKey];

  return (
    <SpotlightCard
      theme={theme}
      data-stat-card={statKey}
      hidden={card.hidden}
      aria-busy={card.loading ? "true" : undefined}
      className={SPOTLIGHT_CARD_CLASS}
      style={SPOTLIGHT_CARD_STYLE}
    >
      <div className="flex min-h-24 flex-col items-center justify-center gap-2 px-5 py-4 text-center">
        <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
          {label}
        </span>
        <span
          className="flex min-h-8 items-center justify-center font-mono text-metric leading-none font-medium text-text tabular-nums"
          data-stat-value
        >
          {card.loading ? (
            <>
              <span
                className="inline-block h-6 w-16 rounded-control bg-surface-muted"
                aria-hidden="true"
              />
              <span className="sr-only">{LOADING_LABELS[statKey]}</span>
            </>
          ) : card.value !== null ? (
            <AnimatedValue value={card.value} />
          ) : null}
        </span>
      </div>
    </SpotlightCard>
  );
}

/** Repository stats strip under the home hero stage. */
export function StatsStrip({ projectCount }: StatsStripProps) {
  const statsView = useGitHubStats();
  const theme = useTheme();

  return (
    <section
      aria-label="Repository statistics"
      className="mx-auto mt-6 w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]"
    >
      <div className="flex flex-wrap gap-3 *:flex-1 *:basis-40">
        <SpotlightCard
          theme={theme}
          className={SPOTLIGHT_CARD_CLASS.replace("hidden ", "")}
          style={SPOTLIGHT_CARD_STYLE}
        >
          <div className="flex min-h-24 flex-col items-center justify-center gap-2 px-5 py-4 text-center">
            <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
              Projects
            </span>
            <span className="flex min-h-8 items-center justify-center font-mono text-metric leading-none font-medium text-text tabular-nums">
              <AnimatedValue value={projectCount.toLocaleString("en")} />
            </span>
          </div>
        </SpotlightCard>

        {LIVE_STATS.map(({ key, label }) => (
          <LiveStatCell
            key={key}
            statKey={key}
            label={label}
            view={statsView}
            theme={theme}
          />
        ))}

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface px-5 py-4 text-center transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-ghost-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring [html.js_&]:hidden"
        >
          <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
            GitHub
          </span>
          <span className="flex min-h-8 items-center justify-center gap-1.5 text-body-sm leading-[1.2] font-medium text-text">
            View stars, commits and contributors
            <ArrowUpRight
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </a>
      </div>

      <p
        data-stats-note
        hidden={!statsView.showNote}
        className="mt-3 flex items-start gap-2 text-caption leading-[1.45] text-text-secondary sm:items-center"
      >
        <AlertCircle
          className="mt-0.5 size-4 shrink-0 text-danger sm:mt-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>
          Some live GitHub statistics could not be loaded right now.{" "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            View them on GitHub
          </a>
          .
        </span>
      </p>
    </section>
  );
}
