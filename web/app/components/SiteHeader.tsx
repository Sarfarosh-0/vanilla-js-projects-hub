import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Github, Menu, Search, X } from "lucide-react";
import { useStarCount } from "../hooks/useGitHubStats";
import { useTheme } from "../hooks/useTheme";
import { REPO_URL } from "../lib/base";
import { cx } from "../lib/cx";
import { focusProjectSearch, scrollToHash } from "../lib/navigation";
import GlareHover from "./reactbits/Animations/GlareHover/GlareHover";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { buttonClasses } from "./ui/Button";
import { Sheet } from "./ui/Sheet";

const STAR_ICON_CLASS =
  "size-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(.2,0,0,1)] group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100";

// Shared pill surface for the React Bits-style header controls.
const PILL_SURFACE =
  "rounded-[11px] border border-line bg-surface shadow-[0_1px_2px_rgb(9_9_11/0.06)] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(.23,1,.32,1)] hover:bg-ghost-hover active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:active:scale-100 [html[data-theme=dark]_&]:border-transparent [html[data-theme=dark]_&]:shadow-none";
const HEADER_CONTROL = cx(
  "inline-flex h-9 shrink-0 items-center justify-center text-[13px] leading-none font-medium",
  PILL_SURFACE,
);

type HomeSection = "home" | "projects";

const NAV_LINKS = [
  { key: "home", label: "Home", href: { pathname: "/", hash: "#home" } },
  {
    key: "projects",
    label: "Projects",
    href: { pathname: "/", hash: "#projects" },
  },
  { key: "leaderboard", label: "Leaderboard", href: "/leaderboard" },
  { key: "how-it-works", label: "How it works", href: "/how-it-works" },
] as const;

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function formatCount(count: number): string {
  return count.toLocaleString("en");
}

function StarLink({
  includeFullStats,
  compact = false,
  fullWidth = false,
  onNavigate,
}: {
  includeFullStats: boolean;
  compact?: boolean;
  fullWidth?: boolean;
  onNavigate?: () => void;
}) {
  const { loaded, count } = useStarCount(includeFullStats);
  const hasCount = loaded && count !== null;

  if (compact) {
    return (
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          hasCount
            ? `Star on GitHub, ${formatCount(count ?? 0)} stars`
            : "Star on GitHub"
        }
        title="Star on GitHub"
        onClick={onNavigate}
        className={cx(HEADER_CONTROL, "group gap-1.5 px-2.5 text-text")}
      >
        <Github
          className={STAR_ICON_CLASS}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        {loaded && count !== null ? (
          <span className="hidden font-mono text-xs leading-none tabular-nums min-[480px]:inline">
            {formatCount(count)}
          </span>
        ) : null}
      </a>
    );
  }

  if (fullWidth) {
    return (
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cx(
          "group inline-flex h-11 w-full items-center justify-center gap-2 px-3 text-label leading-[1.3] font-medium text-text",
          PILL_SURFACE,
        )}
      >
        <Github
          className={STAR_ICON_CLASS}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        {loaded ? (
          count !== null ? (
            <>
              <span>Star</span>
              <span className="font-mono text-[0.8125rem] leading-none tabular-nums">
                {formatCount(count)}
              </span>
            </>
          ) : (
            <span>Star on GitHub</span>
          )
        ) : (
          <>
            <span>Star on GitHub</span>
            <span
              className="inline-block h-3 w-6 rounded bg-surface-muted"
              aria-hidden="true"
            />
            <span className="sr-only">Loading GitHub stars</span>
          </>
        )}
      </a>
    );
  }

  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        hasCount
          ? `Star on GitHub, ${formatCount(count ?? 0)} stars`
          : "Star on GitHub"
      }
      title="Star on GitHub"
      onClick={onNavigate}
      className={cx(HEADER_CONTROL, "group gap-1.5 px-2.5 text-text")}
    >
      <Github
        className={STAR_ICON_CLASS}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {loaded && count !== null ? (
        <span className="font-mono text-xs leading-none tabular-nums">
          {formatCount(count)}
        </span>
      ) : loaded ? null : (
        <span
          className="inline-block h-3 w-6 rounded bg-surface-muted"
          aria-hidden="true"
        />
      )}
      {!loaded ? <span className="sr-only">Loading GitHub stars</span> : null}
    </a>
  );
}

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const pathname = normalizePath(location.pathname);
  const isHome = pathname === "/" || pathname === "";
  const isLeaderboard = pathname === "/leaderboard";
  const isHowItWorks = pathname === "/how-it-works";

  const [sheetState, setSheetState] = useState({
    open: false,
    locationKey: location.key,
  });
  const sheetOpen = sheetState.open && sheetState.locationKey === location.key;
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<HomeSection>("home");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Header background switches once the page leaves the very top.
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(
        (window.pageYOffset || document.documentElement.scrollTop) > 8,
      );
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const sections: HomeSection[] = ["home", "projects"];
    let ticking = false;

    const updateActiveSection = () => {
      ticking = false;
      const offset = (headerRef.current?.offsetHeight ?? 0) + 24;
      let active: HomeSection = sections[0];

      for (const id of sections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset) {
          active = id;
        }
      }
      setActiveSection(active);
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [isHome]);

  const getTrigger = useCallback(
    () => detailsRef.current?.querySelector<HTMLElement>("summary") ?? null,
    [],
  );

  const closeSheet = useCallback(
    (returnFocus: boolean) => {
      setSheetState((current) => ({ ...current, open: false }));
      if (detailsRef.current) detailsRef.current.open = false;
      if (returnFocus) {
        window.requestAnimationFrame(() => getTrigger()?.focus());
      }
    },
    [getTrigger],
  );

  // The derived open state closes the sheet automatically on route changes.
  const openSheet = useCallback(
    (open: boolean) => {
      setSheetState({ open, locationKey: location.key });
    },
    [location.key],
  );

  // Background inert, scroll lock, focus trap, Escape and resize handling.
  useEffect(() => {
    if (!sheetOpen) return;
    const panel = document.getElementById("mobile-nav-sheet");
    const main = document.querySelector<HTMLElement>("main");
    const footer = document.querySelector<HTMLElement>("footer");
    const backToTop = document.querySelector<HTMLElement>("[data-back-to-top]");
    const skipLink = document.querySelector<HTMLElement>(".skip-link");
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    for (const element of [main, footer, backToTop, skipLink]) {
      if (element) element.inert = true;
    }

    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((element) => element.getClientRects().length > 0)
        : [];

    const frame = window.requestAnimationFrame(() => {
      const items = focusables();
      (items[0] ?? panel)?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSheet(true);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const desktopQuery = window.matchMedia?.("(min-width: 1024px)");
    const handleDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) closeSheet(true);
    };
    desktopQuery?.addEventListener("change", handleDesktop);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      desktopQuery?.removeEventListener("change", handleDesktop);
      document.body.style.overflow = previousOverflow;
      for (const element of [main, footer, backToTop, skipLink]) {
        if (element) element.inert = false;
      }
    };
  }, [sheetOpen, closeSheet]);

  const handleHashClick = (id: HomeSection) => {
    closeSheet(false);
    if (isHome) {
      setActiveSection(id);
      window.requestAnimationFrame(() => scrollToHash(`#${id}`));
    }
  };

  const handleSearchClick = useCallback(() => {
    closeSheet(false);
    if (!isHome) navigate({ pathname: "/", hash: "#projects" });
    focusProjectSearch();
  }, [closeSheet, isHome, navigate]);

  // Outside the home page "/" jumps to the project search from anywhere.
  useEffect(() => {
    if (isHome) return;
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
      event.preventDefault();
      handleSearchClick();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isHome, handleSearchClick]);

  const isActive = (key: (typeof NAV_LINKS)[number]["key"]): boolean => {
    if (key === "home") return isHome && activeSection === "home";
    if (key === "projects") return isHome && activeSection === "projects";
    if (key === "leaderboard") return isLeaderboard;
    return isHowItWorks;
  };

  const headerSurface =
    isHome && !scrolled ? "opacity-0" : "border-b border-line opacity-100";

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-40 h-16">
      <div
        aria-hidden="true"
        className={cx(
          "absolute inset-0 border-b border-line bg-bg/85 backdrop-blur-xl transition-opacity duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] supports-[not(backdrop-filter:blur(0))]:bg-bg",
          headerSurface,
        )}
      />
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1400px] items-center gap-3 px-5 sm:px-8">
        <Link
          to={{ pathname: "/", hash: "#home" }}
          viewTransition
          aria-label="Vanilla JS Projects Hub — home"
          data-brand
          onClick={() => handleHashClick("home")}
          className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-[11px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <BrandMark className="size-7" />
          <span className="font-sans text-base leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-text">
            Vanilla JS
            <span className="hidden min-[400px]:inline"> Projects Hub</span>
          </span>
        </Link>

        <span
          aria-hidden="true"
          className="mx-2 ml-[18px] hidden text-[18px] leading-none font-light text-text select-none lg:inline"
        >
          /
        </span>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.key);
            const className = cx(
              "inline-flex h-9 items-center rounded-[11px] px-3 text-[13px] leading-none font-medium tracking-[-0.01em] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(.23,1,.32,1)] active:scale-[.96] motion-reduce:transition-none motion-reduce:active:scale-100",
              active
                ? cx(
                    "bg-surface-muted text-text shadow-[0_1px_2px_rgb(9_9_11/0.06)] [html[data-theme=dark]_&]:bg-surface [html[data-theme=dark]_&]:shadow-none",
                  )
                : "text-text-muted hover:bg-ghost-hover hover:text-text",
            );
            if (item.key === "home" || item.key === "projects") {
              return (
                <Link
                  key={item.key}
                  to={{ pathname: "/", hash: item.href.hash ?? "" }}
                  viewTransition
                  className={className}
                  aria-current={active ? "location" : undefined}
                  onClick={() => handleHashClick(item.key as HomeSection)}
                >
                  {item.label}
                </Link>
              );
            }
            return (
              <Link
                key={item.key}
                to={item.href as string}
                viewTransition
                className={className}
                aria-current={active ? "page" : undefined}
                onClick={() => closeSheet(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label="Search projects"
            title="Search projects"
            aria-keyshortcuts="/"
            onClick={handleSearchClick}
            className={cx(
              HEADER_CONTROL,
              "group w-9 gap-2 px-0 text-text-muted hover:text-text xl:w-[248px] xl:justify-start xl:px-3.5",
            )}
          >
            <Search
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden min-w-0 flex-1 truncate text-left text-xs font-normal text-text-muted xl:inline">
              Search projects
            </span>
            <kbd
              aria-hidden="true"
              className="hidden size-5 shrink-0 place-items-center rounded-[5px] border border-line bg-bg font-mono text-[11px] leading-none font-medium text-text-muted xl:grid [html[data-theme=dark]_&]:border-transparent"
            >
              /
            </kbd>
          </button>
          <GlareHover
            className="max-lg:hidden rounded-[11px]"
            style={{ borderWidth: 0 }}
            borderRadius="11px"
            glareColor={theme === "dark" ? "#0b0b0c" : "#ffffff"}
            glareOpacity={0.34}
            glareSize={42}
            transitionDuration={560}
            blendMode="normal"
            mode="hover"
          >
            <a
              href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                HEADER_CONTROL,
                "px-3.5 text-text focus-visible:outline-offset-[-2px]!",
              )}
            >
              Contribute
            </a>
          </GlareHover>
          <ThemeToggle />
          <div className="lg:hidden">
            <StarLink includeFullStats={isHome} compact />
          </div>
          <div className="max-lg:hidden">
            <StarLink includeFullStats={isHome} />
          </div>
          <Sheet
            open={sheetOpen}
            onOpenChange={openSheet}
            detailsRef={detailsRef}
            triggerLabel={sheetOpen ? "Close menu" : "Open menu"}
            panelLabel="Site navigation"
            className="lg:hidden"
            trigger={
              <>
                <Menu
                  className="size-5 group-open:hidden"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <X
                  className="hidden size-5 group-open:block"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </>
            }
          >
            <div className="flex items-center justify-between">
              <span className="font-sans text-base leading-none font-semibold tracking-[-0.02em] text-text">
                Menu
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => closeSheet(true)}
                className="inline-flex size-11 items-center justify-center rounded-control text-text-secondary transition-colors duration-[120ms] hover:bg-ghost-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile primary"
              className="sheet-nav mt-4 flex flex-col"
            >
              {NAV_LINKS.map((item) => {
                const active = isActive(item.key);
                const className = cx(
                  "flex min-h-12 items-center rounded-control px-3 text-[0.9375rem] leading-[1.2] font-medium transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)]",
                  active
                    ? "bg-accent-soft text-text"
                    : "text-text-secondary hover:bg-ghost-hover hover:text-text",
                );
                if (item.key === "home" || item.key === "projects") {
                  return (
                    <Link
                      key={item.key}
                      to={{ pathname: "/", hash: item.href.hash ?? "" }}
                      viewTransition
                      className={className}
                      aria-current={active ? "location" : undefined}
                      onClick={() => handleHashClick(item.key as HomeSection)}
                    >
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <Link
                    key={item.key}
                    to={item.href as string}
                    viewTransition
                    className={className}
                    aria-current={active ? "page" : undefined}
                    onClick={() => closeSheet(false)}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-line pt-6">
              <StarLink
                includeFullStats={isHome}
                fullWidth
                onNavigate={() => closeSheet(false)}
              />
              <GlareHover
                className="w-full rounded-[11px]"
                style={{ borderWidth: 0 }}
                borderRadius="11px"
                glareColor={theme === "dark" ? "#0b0b0c" : "#ffffff"}
                glareOpacity={0.34}
                glareSize={42}
                transitionDuration={560}
                blendMode="normal"
                mode="hover"
              >
                <a
                  href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => closeSheet(false)}
                  className={buttonClasses({
                    variant: "primary",
                    size: "lg",
                    className: "w-full focus-visible:outline-offset-[-2px]!",
                  })}
                >
                  Contribute
                </a>
              </GlareHover>
            </div>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
