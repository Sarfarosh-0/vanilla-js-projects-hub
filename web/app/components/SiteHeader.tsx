import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Github, Menu, X } from "lucide-react";
import { useStarCount } from "../hooks/useGitHubStats";
import { useTheme } from "../hooks/useTheme";
import { REPO_URL } from "../lib/base";
import { cx } from "../lib/cx";
import { scrollToHash } from "../lib/navigation";
import GlareHover from "./reactbits/Animations/GlareHover/GlareHover";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { buttonClasses } from "./ui/Button";
import { Sheet } from "./ui/Sheet";

const STAR_ICON_CLASS =
  "size-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(.2,0,0,1)] group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100";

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
        className="group inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-control border border-secondary-border bg-secondary-bg px-2.5 text-caption font-medium text-secondary-fg transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <Github
          className={STAR_ICON_CLASS}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        {loaded && count !== null ? (
          <span className="font-mono text-[0.75rem] leading-none tabular-nums">
            {formatCount(count)}
          </span>
        ) : null}
      </a>
    );
  }

  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      className={cx(
        "group inline-flex h-11 items-center justify-center gap-2 rounded-control border border-secondary-border bg-secondary-bg px-3 text-label leading-[1.3] font-medium text-secondary-fg transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        fullWidth ? "w-full" : "min-w-[136px]",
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
          <span>Star</span>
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

export function SiteHeader() {
  const location = useLocation();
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
          "absolute inset-0 border-b border-line bg-bg/85 backdrop-blur-md transition-opacity duration-[180ms] ease-[cubic-bezier(.2,0,0,1)] supports-[not(backdrop-filter:blur(0))]:bg-bg",
          headerSurface,
        )}
      />
      <div className="relative z-10 mx-auto flex h-full w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px] items-center gap-3 lg:gap-4">
        <Link
          to={{ pathname: "/", hash: "#home" }}
          viewTransition
          aria-label="Vanilla JS Projects Hub — home"
          data-brand
          onClick={() => handleHashClick("home")}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:gap-3"
        >
          <BrandMark className="size-7 lg:size-8" />
          <span className="font-sans text-[0.9375rem] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-text lg:text-base">
            Vanilla JS
            <span className="hidden min-[400px]:inline"> Projects Hub</span>
          </span>
        </Link>

        <span
          aria-hidden="true"
          className="hidden text-xl leading-none font-normal text-text-muted lg:inline"
        >
          /
        </span>

        <nav
          aria-label="Primary"
          className="hidden h-full items-stretch lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item.key);
            const className = cx(
              "relative flex h-full items-center px-3 text-label leading-[1.3] font-medium transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-text",
              active
                ? "text-text after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-accent after:content-['']"
                : "text-text-secondary",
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

        <div className="ml-auto flex items-center gap-1.5 lg:gap-2">
          <div className="hidden lg:block">
            <StarLink includeFullStats={isHome} />
          </div>
          <div className="lg:hidden">
            <StarLink includeFullStats={isHome} compact />
          </div>
          <ThemeToggle />
          <GlareHover
            className="max-lg:hidden rounded-control"
            style={{ borderWidth: 0 }}
            borderRadius="8px"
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
              className={buttonClasses({
                variant: "primary",
                className: "focus-visible:outline-offset-[-2px]!",
              })}
            >
              Contribute
            </a>
          </GlareHover>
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
                  className="size-6 group-open:hidden"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <X
                  className="hidden size-6 group-open:block"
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
                className="w-full rounded-control"
                style={{ borderWidth: 0 }}
                borderRadius="8px"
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
