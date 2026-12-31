import type { CSSProperties } from "react";
import { ArrowUpRight, Code2, KeyRound, UserRound } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { withBase } from "../lib/base";
import { cx } from "../lib/cx";
import type { HomeProject } from "../lib/homeData";
import { MAX_TAG_CHIPS } from "../../../scripts/lib/projectMeta.mts";
import SpotlightCard from "./reactbits/Components/SpotlightCard/SpotlightCard";
import { Badge } from "./ui/Badge";
import { buttonClasses } from "./ui/Button";
import { DifficultyBadge } from "./ui/DifficultyBadge";

interface ProjectCardProps {
  project: HomeProject;
  isExtra: boolean;
  hidden: boolean;
  thumbnailUrl: string;
  demoUrl: string;
}

const SPOTLIGHT_STYLE = {
  "--spotlight-card-surface": "var(--surface)",
  "--spotlight-card-shadow": "none",
  "--spotlight-card-border": "transparent",
  borderRadius: "var(--radius-card)",
  padding: 0,
} as CSSProperties;

export function ProjectCard({
  project,
  isExtra,
  hidden,
  thumbnailUrl,
  demoUrl,
}: ProjectCardProps) {
  const author = project.author.trim();
  const visibleTags = project.tags.slice(0, MAX_TAG_CHIPS);
  const theme = useTheme();

  return (
    <SpotlightCard
      theme={theme}
      proximity={0}
      intensity={0.12}
      spotlightSize={300}
      borderGlow={0.55}
      className={cx(
        "group flex min-w-0 flex-col border border-line transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-line-strong",
        isExtra
          ? "[html.js_&]:hidden [html.js_.is-expanded_&]:flex [html.js_.is-filtering_&]:flex"
          : "",
      )}
      style={SPOTLIGHT_STYLE}
      data-project-card
      data-difficulty={project.difficulty}
      data-tags={project.tags.join(" ")}
      data-search={project.searchText}
      hidden={hidden}
    >
      <article className="flex flex-1 flex-col">
        <div className="aspect-[4/3] w-full overflow-hidden border-b border-line bg-surface-muted">
          <img
            src={thumbnailUrl}
            alt=""
            width={400}
            height={300}
            loading="lazy"
            decoding="async"
            draggable="false"
            className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 font-sans text-card-title leading-[1.35] font-semibold tracking-[-0.01em] text-text">
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {project.name}
              </a>
            </h3>
            <DifficultyBadge
              difficulty={project.difficulty}
              label={project.difficultyLabel}
              className="mt-0.5 shrink-0"
            />
          </div>

          {author ? (
            <p className="mt-1.5 flex min-w-0 items-center gap-1 text-caption leading-[1.45] text-text-muted">
              <UserRound
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">
                by{" "}
                <a
                  href={`https://github.com/${encodeURIComponent(author)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-text hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {author}
                </a>
              </span>
            </p>
          ) : null}

          <p className="mt-3 text-body-sm leading-[1.55] text-text-secondary">
            {project.description}
          </p>

          {visibleTags.length > 0 ? (
            <ul
              className="mt-4 flex flex-wrap gap-1.5"
              aria-label="Technologies"
            >
              {visibleTags.map((tag, index) => (
                <li key={tag}>
                  <Badge>{project.tagLabels[index] ?? tag}</Badge>
                </li>
              ))}
            </ul>
          ) : null}

          {project.requiresApiKey ? (
            <p className="mt-4 inline-flex items-center gap-2 self-start rounded-control border border-line bg-surface px-2.5 py-1.5 text-caption leading-[1.45] font-medium text-text-secondary">
              <KeyRound
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Requires an API key</span>
            </p>
          ) : null}

          <div className="mt-auto flex items-center gap-2 pt-5">
            <a
              className={buttonClasses({
                variant: "secondary",
                className: "min-w-0 flex-1 px-3",
              })}
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live demo of ${project.name}`}
            >
              <span>Live Demo</span>
              <ArrowUpRight
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
            <a
              className={buttonClasses({
                variant: "ghost",
                className: "min-w-0 flex-1 px-3",
              })}
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View code for ${project.name}`}
            >
              <Code2
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>View Code</span>
            </a>
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}

export function projectDemoUrl(folder: string): string {
  return withBase(`${folder}/index.html`);
}
