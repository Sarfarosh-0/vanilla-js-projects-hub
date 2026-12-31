import { useEffect, useMemo, useRef, useState } from "react";
import type { MetaDescriptor } from "react-router";
import { ArrowDown, SearchX, X } from "lucide-react";
import homeData from "virtual:projects-data";
import { ContributionSection } from "../components/home/ContributionSection";
import { Hero } from "../components/home/Hero";
import { StatsStrip } from "../components/home/StatsStrip";
import { ProjectCard, projectDemoUrl } from "../components/ProjectCard";
import CurvedLoop from "../components/reactbits/TextAnimations/CurvedLoop/CurvedLoop";
import { Reveal } from "../components/Reveal";
import { Button } from "../components/ui/Button";
import JellyRadio, {
  type JellyRadioItem,
} from "../components/reactbits/Micro/JellyRadio/JellyRadio";
import GlideSelect from "../components/reactbits/Micro/GlideSelect/GlideSelect";
import { SearchField } from "../components/ui/SearchField";
import { SITE_URL, withBase } from "../lib/base";
import { cx } from "../lib/cx";
import { buildCuratedTopicOptions } from "../lib/curatedTopics";
import {
  INITIAL_FILTER_STATE,
  computeHomeView,
  getActiveFilters,
  type ActiveFilter,
  type FilterState,
} from "../lib/projectFilters";
import {
  PROJECT_SORT_OPTIONS,
  sortProjects,
  type ProjectSortKey,
} from "../lib/projectSort";
import { buildPageMeta } from "../lib/seo";

export function meta(): MetaDescriptor[] {
  const count = homeData.projects.length;
  const description = `Browse ${count} open-source vanilla JavaScript projects — games, calculators, timers, and API apps. Learn, inspect the code, and contribute without a build step.`;
  const socialTitle = `${count} Free Vanilla JavaScript Projects to Learn & Build`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Vanilla JS Projects Hub",
    description: `A collection of ${count} open-source vanilla JavaScript projects for learning and contributing.`,
    numberOfItems: count,
    itemListElement: homeData.projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: project.name,
      description: project.description,
      url: `${SITE_URL}${project.folder}/index.html`,
    })),
  };

  return [
    ...buildPageMeta({
      title: "Vanilla JS Projects Hub — Learn, Build, Contribute",
      description,
      canonicalPath: "",
      ogTitle: socialTitle,
      twitterTitle: socialTitle,
    }),
    { "script:ld+json": jsonLd },
  ];
}

const DIFFICULTY_ALL_LABEL = "All levels";

export default function HomeRoute() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [sort, setSort] = useState<ProjectSortKey>("default");
  const [queryInput, setQueryInput] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const topicOptions = useMemo(
    () => buildCuratedTopicOptions(homeData.projects),
    [],
  );
  const topicRadioItems = useMemo<JellyRadioItem[]>(
    () => [
      {
        value: "",
        label: (
          <span className="inline-flex items-baseline gap-1.5">
            <span>All</span>
            <span className="font-mono text-[0.75rem] tabular-nums opacity-60">
              {homeData.projects.length}
            </span>
          </span>
        ),
        data: { "data-filter": "tag", "data-value": "" },
      },
      ...topicOptions.map((option) => ({
        value: option.value,
        label: (
          <span className="inline-flex items-baseline gap-1.5">
            <span>{option.label}</span>
            <span className="font-mono text-[0.75rem] tabular-nums opacity-60">
              {option.count}
            </span>
          </span>
        ),
        data: { "data-filter": "tag", "data-value": option.value },
      })),
    ],
    [topicOptions],
  );
  const difficultyOptions = useMemo(
    () => [
      {
        value: "",
        label: DIFFICULTY_ALL_LABEL,
        count: homeData.projects.length,
      },
      ...homeData.difficulties,
    ],
    [],
  );
  const difficultySelectOptions = useMemo(
    () =>
      difficultyOptions.map((option) => ({
        value: option.value,
        label: option.label,
        tag:
          typeof option.count === "number" ? String(option.count) : undefined,
      })),
    [difficultyOptions],
  );
  const sortSelectOptions = useMemo(
    () => PROJECT_SORT_OPTIONS.map((option) => ({ ...option })),
    [],
  );

  const sortedProjects = useMemo(
    () => sortProjects(homeData.projects, sort),
    [sort],
  );
  const view = useMemo(
    () => computeHomeView(sortedProjects, filters, homeData.featuredCount),
    [sortedProjects, filters],
  );
  const activeFilters = getActiveFilters(
    filters,
    homeData.difficulties,
    topicOptions,
    queryInput,
  );

  // "/" jumps to project search unless the user is typing, holding a modifier
  // key, or the mobile menu dialog is open.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const mobileMenu = document.getElementById("mobile-nav-sheet");
      if (mobileMenu?.closest("details")?.open) return;
      const input = searchInputRef.current;
      if (!input || input.getClientRects().length === 0) return;
      event.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const focusNextFrame = (callback: () => void) => {
    window.requestAnimationFrame(callback);
  };

  const removeActiveFilter = (item: ActiveFilter) => {
    if (item.type === "difficulty") {
      setFilters((current) => ({ ...current, difficulty: "" }));
    } else if (item.type === "tag") {
      setFilters((current) => ({ ...current, tag: "" }));
    } else {
      setQueryInput("");
      setFilters((current) => ({ ...current, query: "" }));
    }

    focusNextFrame(() => {
      if (item.type === "query") {
        searchInputRef.current?.focus();
        return;
      }
      if (item.type === "difficulty") {
        document.getElementById("difficulty-filter")?.focus();
        return;
      }
      const target = document.querySelector<HTMLElement>(
        `[data-filter="${item.type}"][data-value="${item.value}"]`,
      );
      if (target && target.getClientRects().length > 0) {
        target.focus();
      } else {
        searchInputRef.current?.focus();
      }
    });
  };

  const clearFilters = () => {
    setFilters({
      difficulty: "",
      tag: "",
      query: "",
      expanded: true,
    });
    setQueryInput("");
    focusNextFrame(() => searchInputRef.current?.focus());
  };

  const handleSearchChange = (value: string) => {
    setQueryInput(value);
    setFilters((current) => ({
      ...current,
      query: value.trim().toLowerCase(),
    }));
  };

  const clearSearch = () => {
    setQueryInput("");
    setFilters((current) => ({ ...current, query: "" }));
    focusNextFrame(() => searchInputRef.current?.focus());
  };

  const toggleViewAll = () => {
    const nextExpanded = !filters.expanded;
    setFilters((current) => ({ ...current, expanded: nextExpanded }));
    if (!nextExpanded) {
      const section = document.getElementById("projects");
      if (section && section.getBoundingClientRect().top < 0) {
        section.scrollIntoView({ block: "start" });
      }
    }
  };

  return (
    <main id="main">
      <Hero count={homeData.projects.length} />
      <Reveal>
        <StatsStrip projectCount={homeData.projects.length} />
      </Reveal>

      <div
        aria-hidden="true"
        className="mx-auto mt-[clamp(20px,1rem+1.2vw,40px)] w-full max-w-[1440px]"
      >
        <CurvedLoop
          marqueeText="Vanilla JS Projects Hub"
          separator="•"
          separatorColor="var(--text)"
          color="var(--text-muted)"
          shape="arc"
          curveAmount={160}
          speed={1.6}
          fontSize={92}
          fontWeight={600}
          letterSpacing={-2}
          edgeFade={0.08}
          scrollBoost={0.6}
        />
      </div>

      <Reveal>
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="mx-auto mt-[clamp(12px,0.5rem+1vw,24px)] w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]"
        >
          <div className="max-w-[640px]">
            <p className="font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase">
              Explore
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-sans text-section-title leading-[1.15] font-semibold tracking-[-0.02em] text-text"
            >
              Explore projects
            </h2>
            <p className="mt-3 text-body leading-[1.6] text-text-secondary">
              A collection of beginner-friendly and advanced JavaScript
              projects.
            </p>
          </div>

          <div className="mt-6 hidden rounded-card border border-line bg-surface p-4 [html.js_&]:block md:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <SearchField
                id="project-search"
                label="Search projects"
                placeholder="Search by name, description or tag..."
                value={queryInput}
                onChange={handleSearchChange}
                onClear={clearSearch}
                inputRef={searchInputRef}
                describedBy="filter-status"
                controls="project-grid"
              />
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
                <GlideSelect
                  options={difficultySelectOptions}
                  value={filters.difficulty}
                  onChange={(value) =>
                    setFilters((current) => ({ ...current, difficulty: value }))
                  }
                  ariaLabel="Difficulty"
                  showLabel
                  triggerId="difficulty-filter"
                  size="lg"
                  radius={8}
                  menuWidth={196}
                  surfaceColor="var(--surface-muted)"
                  highlightColor="color-mix(in srgb, var(--text) 10%, var(--surface-muted))"
                  textColor="var(--text)"
                  accentColor="var(--primary-bg)"
                  className="min-w-0 max-w-full"
                />
                <GlideSelect
                  options={sortSelectOptions}
                  value={sort}
                  onChange={(value) => setSort(value as ProjectSortKey)}
                  ariaLabel="Sort"
                  showLabel
                  triggerId="project-sort"
                  align="right"
                  size="lg"
                  radius={8}
                  menuWidth={148}
                  surfaceColor="var(--surface-muted)"
                  highlightColor="color-mix(in srgb, var(--text) 10%, var(--surface-muted))"
                  textColor="var(--text)"
                  accentColor="var(--primary-bg)"
                  className="min-w-0 max-w-full"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span
                className="shrink-0 font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
                aria-hidden="true"
              >
                Topic
              </span>
              <div className="-my-1 min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex w-max items-center">
                  <JellyRadio
                    items={topicRadioItems}
                    value={filters.tag}
                    onChange={(next) =>
                      setFilters((current) => ({ ...current, tag: next }))
                    }
                    ariaLabel="Filter by topic"
                    size="md"
                    chipColor="var(--surface-muted)"
                    activeColor="var(--primary-bg)"
                    textColor="var(--text)"
                    activeTextColor="var(--primary-fg)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 mb-4 hidden flex-col gap-3 [html.js_&]:flex sm:flex-row sm:items-center sm:justify-between">
            <p
              className="text-body-sm leading-[1.55] text-text-secondary"
              id="filter-status"
              role="status"
              aria-live="polite"
            >
              {view.statusText}
            </p>

            {activeFilters.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase"
                  id="active-filters-label"
                >
                  Active
                </span>
                <ul
                  className="flex flex-wrap items-center gap-2"
                  data-active-filter-list
                  aria-labelledby="active-filters-label"
                >
                  {activeFilters.map((item) => (
                    <li key={`${item.type}-${item.value}`}>
                      <button
                        type="button"
                        className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-label leading-[1.3] font-medium text-text transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-line-strong hover:bg-ghost-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        aria-label={`Remove filter: ${item.label}`}
                        onClick={() => removeActiveFilter(item)}
                      >
                        <span className="truncate">{item.label}</span>
                        <X
                          className="size-4 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center rounded-control px-2 text-label leading-[1.3] font-medium text-text-secondary transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  onClick={clearFilters}
                >
                  Clear all
                </button>
              </div>
            ) : null}
          </div>

          <div
            className={cx(
              "grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3",
              view.gridExpanded && "is-expanded",
              view.filtering && "is-filtering",
            )}
            id="project-grid"
            data-project-grid
          >
            {sortedProjects.map((project, index) => (
              <ProjectCard
                key={project.folder}
                project={project}
                isExtra={index >= homeData.featuredCount}
                hidden={view.filtering && !view.visible[index]}
                thumbnailUrl={withBase(project.thumbnail)}
                demoUrl={projectDemoUrl(project.folder)}
              />
            ))}
          </div>

          <div
            className="mt-6 flex flex-col items-center rounded-card border border-line bg-surface px-6 py-12 text-center"
            data-empty-state
            hidden={!view.showEmptyState}
          >
            <SearchX
              className="size-6 text-text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h3 className="mt-4 font-sans text-subsection leading-[1.3] font-semibold tracking-[-0.01em] text-text">
              No projects match these filters
            </h3>
            <p className="mt-2 max-w-[46ch] text-body-sm leading-[1.55] text-text-secondary">
              Try a different keyword, or clear the filters to see every
              project.
            </p>
            <Button className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>

          {view.showViewAll ? (
            <div className="mt-6 hidden justify-center [html.js_&]:flex">
              <button
                type="button"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-secondary-border bg-secondary-bg px-5 py-2.5 text-button leading-[1.2] font-medium text-secondary-fg transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                data-view-all
                aria-expanded={view.viewAllExpanded}
                aria-controls="project-grid"
                onClick={toggleViewAll}
              >
                <span>
                  {view.viewAllExpanded ? "Show less" : "View all projects"}
                </span>
                <ArrowDown
                  className={cx(
                    "size-4 shrink-0 transition-transform duration-[120ms] ease-[cubic-bezier(.2,0,0,1)]",
                    view.viewAllExpanded && "rotate-180",
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : null}
        </section>
      </Reveal>

      <Reveal>
        <ContributionSection />
      </Reveal>
    </main>
  );
}
