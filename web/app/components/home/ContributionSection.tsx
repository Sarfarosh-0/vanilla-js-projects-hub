import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import { REPO_URL } from "../../lib/base";
import { buttonClasses } from "../ui/Button";
import { Badge } from "../ui/Badge";

const LEVELS = [
  {
    level: "Level 1",
    title: "Quick Fixes",
    copy: "Small, useful changes that need little context.",
    items: [
      "Fix typos and broken links",
      "Add missing alt text or ARIA attributes",
      "Improve documentation or screenshots",
    ],
  },
  {
    level: "Level 2",
    title: "Improvements",
    copy: "Work inside an existing project and make it better.",
    items: [
      "Fix bugs and edge cases",
      "Improve responsive layouts",
      "Optimize code or add small features",
    ],
  },
  {
    level: "Level 3",
    title: "New Project",
    copy: "Build a brand-new vanilla JS project for the hub.",
    items: [
      "Add one lowercase kebab-case folder",
      "Include index.html, README.md, and project.json",
      "Keep it to one project per pull request",
    ],
  },
];

const STEPS = [
  {
    title: "Find an issue",
    body: (
      <>
        Look for <code>good first issue</code> or <code>help wanted</code>{" "}
        labels, then comment to claim it. Claims expire after 7 days without a
        PR.
      </>
    ),
  },
  {
    title: "Make your change",
    body: "Fork the repository, create a descriptive branch, and keep your change focused on one issue or project.",
  },
  {
    title: "Validate and open a PR",
    body: (
      <>
        Run <code>node scripts/validate.js</code> locally, then open a pull
        request with a clear summary.
      </>
    ),
  },
];

/** Contribution CTA panel, three contribution levels and the first-PR steps. */
export function ContributionSection() {
  return (
    <section
      id="contribute"
      aria-labelledby="contribute-heading"
      className="mx-auto mt-[clamp(48px,2rem+4vw,96px)] w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]"
    >
      <div className="rounded-card border border-line bg-surface p-6 md:p-8 lg:flex lg:items-center lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <h2
            id="contribute-heading"
            className="font-sans text-section-title leading-[1.15] font-semibold tracking-[-0.02em] text-text"
          >
            Ready to Contribute?
          </h2>
          <p className="mt-3 max-w-[58ch] text-body-sm leading-[1.55] text-text-secondary md:text-body">
            Choose a level that fits you, build or improve a project, and open a
            pull request. Every contribution counts.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
          <a
            className={buttonClasses({
              variant: "primary",
              size: "lg",
              className: "w-full sm:w-auto",
            })}
            href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Start contributing</span>
            <ArrowRight
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
          <Link
            viewTransition
            className={buttonClasses({
              variant: "secondary",
              size: "lg",
              className: "w-full sm:w-auto",
            })}
            to="/leaderboard"
          >
            <span>View leaderboard</span>
          </Link>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:mt-6 md:grid-cols-3 md:gap-6">
        {LEVELS.map((level, index) => (
          <article
            key={level.level}
            aria-labelledby={`contribute-level-${index + 1}`}
            className="rounded-card border border-line bg-surface p-5 md:p-6"
          >
            <Badge className="rounded-control font-mono text-eyebrow tracking-[0.08em] uppercase">
              {level.level}
            </Badge>
            <h3
              id={`contribute-level-${index + 1}`}
              className="mt-4 font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text"
            >
              {level.title}
            </h3>
            <p className="mt-2 text-body-sm leading-[1.55] text-text-secondary">
              {level.copy}
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {level.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-body-sm leading-[1.55] text-text-secondary"
                >
                  <Check
                    className="mt-1 size-4 shrink-0 text-text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-[clamp(32px,1.5rem+2vw,48px)]">
        <h3
          id="contribute-flow-heading"
          className="font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text"
        >
          Three steps to your first pull request
        </h3>
        <ol
          aria-labelledby="contribute-flow-heading"
          className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6"
        >
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 rounded-card border border-line bg-surface p-5 md:p-6"
            >
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-control bg-surface-muted font-mono text-body-sm leading-none font-medium text-text tabular-nums"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h4 className="font-sans text-body leading-[1.4] font-semibold text-text">
                  {step.title}
                </h4>
                <p className="mt-1.5 text-body-sm leading-[1.55] text-text-secondary [&_code]:rounded-control [&_code]:bg-surface-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-text">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
