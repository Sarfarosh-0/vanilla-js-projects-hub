import type { CSSProperties } from "react";
import { Trophy } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";
import { useTheme } from "../../hooks/useTheme";
import { cx } from "../../lib/cx";
import { formatNumber, type LeaderboardPerson } from "../../lib/leaderboard";
import SpotlightCard from "../reactbits/Components/SpotlightCard/SpotlightCard";
import { Avatar, ProfileLink } from "./ContributorIdentity";

const RANK_ORDINALS = ["1st", "2nd", "3rd"] as const;

// Let the React Bits card use the hub's own surfaces, radius and borders.
function spotlightStyle(rank: number): CSSProperties {
  return {
    "--spotlight-card-surface":
      rank === 1 ? "var(--surface-raised)" : "var(--surface)",
    "--spotlight-card-shadow": "none",
    "--spotlight-card-border":
      rank === 1 ? "var(--line-strong)" : "var(--line)",
    borderRadius: "var(--radius-card)",
    padding: 0,
  } as CSSProperties;
}

function numericValue(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Counts up visibly while assistive tech receives only the final value. */
function AnimatedMetric({ value }: { value: unknown }) {
  const target = numericValue(value);
  const animated = useCountUp(target);
  const finalText = formatNumber(value);
  const visibleText =
    animated === null ? finalText : animated.toLocaleString("en");

  return (
    <>
      <span aria-hidden="true">{visibleText}</span>
      <span className="sr-only">{finalText}</span>
    </>
  );
}

function PodiumCard({
  contributor,
  rank,
  theme,
}: {
  contributor: LeaderboardPerson;
  rank: number;
  theme: "dark" | "light";
}) {
  const login = contributor.login.trim();
  const isFirst = rank === 1;
  const placement = isFirst
    ? "md:col-start-2 md:row-start-1"
    : rank === 2
      ? "md:col-start-1 md:row-start-1"
      : "md:col-start-3 md:row-start-1";

  return (
    <li className={cx("min-w-0", placement)}>
      <SpotlightCard
        theme={theme}
        className={cx(
          "flex h-full min-w-0 flex-col",
          isFirst ? "md:min-h-[286px]" : "md:min-h-[238px]",
        )}
        style={spotlightStyle(rank)}
        intensity={isFirst ? 0.14 : 0.1}
        spotlightSize={isFirst ? 360 : 300}
        borderGlow={isFirst ? 0.65 : 0.45}
        proximity={70}
        data-podium-rank={rank}
      >
        <div
          className={cx(
            "flex flex-1 flex-col p-5 md:p-6",
            isFirst && "md:pt-7 md:pb-7",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <span
              className={cx(
                "inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] leading-none font-medium tracking-[0.08em] uppercase",
                isFirst
                  ? "bg-primary-bg text-primary-fg"
                  : "border border-line bg-surface-muted text-text-secondary",
              )}
            >
              {isFirst ? (
                <Trophy
                  className="size-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : null}
              {RANK_ORDINALS[rank - 1]}
            </span>
            {isFirst ? (
              <span className="font-mono text-[11px] leading-none tracking-[0.08em] text-text-muted uppercase">
                Top contributor
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex items-center gap-3 pb-5">
            <Avatar key={login} login={login} large={isFirst} />
            <div className="flex min-w-0 flex-col">
              <h3
                className={cx(
                  "min-w-0 truncate font-sans font-semibold tracking-[-0.01em]",
                  isFirst ? "text-card-title" : "text-body",
                )}
              >
                <ProfileLink login={login} />
              </h3>
              <span className="truncate text-caption leading-[1.45] text-text-muted">
                @{login || "unknown"}
              </span>
            </div>
          </div>

          <dl className="mt-auto grid gap-2 border-t border-line pt-4">
            {(
              [
                ["Projects", contributor.projects],
                ["LOC", contributor.loc],
                ["Commits", contributor.commits],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-3"
              >
                <dt className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
                  {label}
                </dt>
                <dd className="font-mono text-body-sm leading-none font-medium text-text tabular-nums">
                  <AnimatedMetric value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </SpotlightCard>
    </li>
  );
}

/** Top-three podium shown above the full leaderboard table. */
export function ContributorPodium({
  contributors,
  rangeLabel,
}: {
  contributors: LeaderboardPerson[];
  rangeLabel: string;
}) {
  const theme = useTheme();
  const topThree = contributors.slice(0, 3);
  if (topThree.length === 0) return null;

  return (
    <ol
      aria-label={`Top three contributors, ${rangeLabel}`}
      data-contributor-podium
      className="grid gap-4 md:grid-cols-3 md:items-end lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)_minmax(0,1fr)]"
    >
      {topThree.map((contributor, index) => (
        <PodiumCard
          key={`${contributor.login}-${index}`}
          contributor={contributor}
          rank={index + 1}
          theme={theme}
        />
      ))}
    </ol>
  );
}
