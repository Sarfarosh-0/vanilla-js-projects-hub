import { lazy, Suspense, useCallback, useState } from "react";
import { ArrowDown, ArrowRight, Github } from "lucide-react";
import { useAfterFirstPaint } from "../../hooks/useAfterFirstPaint";
import { useIsDesktop, useReducedMotion } from "../../hooks/useMediaQuery";
import { useTheme } from "../../hooks/useTheme";
import { REPO_URL } from "../../lib/base";
import { cx } from "../../lib/cx";
import { buttonClasses } from "../ui/Button";

interface HeroProps {
  count: number;
}

// The newline is kept in the string so both the real heading and WarpText
// share the exact same two-line copy.
const HERO_HEADING = "Vanilla JavaScript\nprojects for real practice.";
const HERO_FONT_SIZE = "clamp(2.5rem, 1.5rem + 3.2vw, 4rem)";

// WebGL bundles are fetched only after the first paint on desktop.
const LazyWarpText = lazy(
  () => import("../reactbits/TextAnimations/WarpText/WarpText"),
);
const LazyGradientASCII = lazy(
  () => import("../reactbits/Backgrounds/GradientASCII/GradientASCII"),
);

interface WarpState {
  key: string;
  status: "ready" | "failed";
}

export function Hero({ count }: HeroProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const afterFirstPaint = useAfterFirstPaint();

  const [warpState, setWarpState] = useState<WarpState | null>(null);

  const webglAllowed = afterFirstPaint && isDesktop && !reducedMotion;
  // A ready state only applies to the current WebGL eligibility generation,
  // so switching breakpoints or motion preferences never strands a hidden h1.
  const warpKey = `${isDesktop}:${reducedMotion}:${afterFirstPaint}`;
  const warpReady = warpState?.key === warpKey && warpState.status === "ready";
  const warpFailed =
    warpState?.key === warpKey && warpState.status === "failed";
  const heroTextColor = theme === "dark" ? "#fafafa" : "#18181b";

  const handleWarpReady = useCallback(
    () => setWarpState({ key: warpKey, status: "ready" }),
    [warpKey],
  );
  const handleWarpFailed = useCallback(
    () => setWarpState({ key: warpKey, status: "failed" }),
    [warpKey],
  );

  const asciiColors =
    theme === "dark"
      ? ["#a1a1aa", "#818cf8", "#6366f1", "#d4d4d8"]
      : ["#71717a", "#4f46e5", "#6366f1", "#a1a1aa"];

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-[clamp(96px,4rem+5vw,144px)]"
    >
      {webglAllowed ? (
        <div
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute inset-x-0 top-0 h-[min(680px,100%)] [mask-image:linear-gradient(to_bottom,black_0%,black_45%,transparent_100%)]",
            theme === "dark" ? "opacity-35" : "opacity-25",
          )}
        >
          <Suspense fallback={null}>
            <LazyGradientASCII
              className="h-full w-full"
              colors={asciiColors}
              shape="horizon"
              cellSize={18}
              density={0.75}
              glyphOpacity={0.7}
              glow={0.25}
              softness={0.5}
              flow={0.45}
              speed={0.6}
              gradientOpacity={0.5}
              grain={0.06}
              mouseInteraction={false}
              clickEffect="none"
              intro={false}
              lightMode={theme === "light"}
            />
          </Suspense>
        </div>
      ) : null}

      <div className="relative mx-auto w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]">
        <div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <a
            href="#projects"
            className="group inline-flex min-h-11 items-stretch overflow-hidden rounded-control border border-line bg-surface text-caption transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <span className="flex items-center bg-primary-bg px-3 font-medium text-primary-fg">
              Open source
            </span>
            <span className="flex items-center gap-1.5 px-3 text-left text-text-secondary">
              <span className="font-mono tabular-nums text-text">{count}</span>
              <span>projects, zero build step</span>
              <ArrowRight
                className="size-4 shrink-0 transition-transform duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
          </a>

          <div className="relative mx-auto mt-6 w-full max-w-[860px]">
            <h1
              id="hero-title"
              className={cx(
                "whitespace-pre-line text-balance font-sans text-display leading-[1.05] font-medium tracking-[-0.035em] text-text transition-opacity duration-200 motion-reduce:transition-none",
                warpReady && "opacity-0",
              )}
            >
              {HERO_HEADING}
            </h1>
            {webglAllowed && !warpFailed ? (
              <div aria-hidden="true" className="absolute inset-0">
                <Suspense fallback={null}>
                  <LazyWarpText
                    text={HERO_HEADING}
                    color={heroTextColor}
                    fontSize={HERO_FONT_SIZE}
                    fontWeight={500}
                    fontFamily="inherit"
                    letterSpacing="-0.035em"
                    lineHeight={1.05}
                    intro
                    chromatic={0.12}
                    className="h-full w-full"
                    style={{ minHeight: 0 }}
                    onReady={handleWarpReady}
                    onFailed={handleWarpFailed}
                  />
                </Suspense>
              </div>
            ) : null}
          </div>

          <p className="mt-5 max-w-[620px] text-lead leading-[1.55] text-text-secondary">
            Browse{" "}
            <strong className="font-medium text-text">
              {count} open-source projects
            </strong>
            , inspect the source, and contribute{" "}
            <strong className="font-medium text-text">
              without a build step
            </strong>
            .
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
            <a
              href="#projects"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <span>Browse projects</span>
              <ArrowDown
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <Github
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Star on GitHub</span>
            </a>
          </div>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-body-sm leading-[1.55] text-text-secondary">
            <span
              className="inline-block size-2 shrink-0 rounded-full bg-success max-sm:hidden"
              aria-hidden="true"
            />
            <span>
              <span className="font-mono tabular-nums text-text">{count}</span>{" "}
              projects · 100% open source · Contributions welcome
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
