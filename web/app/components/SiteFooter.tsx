import { Link, useLocation } from "react-router";
import { REPO_URL } from "../lib/base";
import { BrandMark } from "./BrandMark";
import { buttonClasses } from "./ui/Button";

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

const LINK_GROUPS = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", to: { pathname: "/", hash: "#home" }, internal: true },
      {
        label: "Projects",
        to: { pathname: "/", hash: "#projects" },
        internal: true,
      },
      { label: "Leaderboard", to: "/leaderboard", internal: true },
      { label: "How it works", to: "/how-it-works", internal: true },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "GitHub Repository", href: REPO_URL },
      {
        label: "Contribution Guide",
        href: `${REPO_URL}/blob/main/CONTRIBUTING.md`,
      },
      {
        label: "First Contribution Guide",
        href: `${REPO_URL}/blob/main/first-contribution.md`,
      },
      {
        label: "Code of Conduct",
        href: `${REPO_URL}/blob/main/CODE_OF_CONDUCT.md`,
      },
      { label: "License", href: `${REPO_URL}/blob/main/LICENSE` },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "GitHub", href: "https://github.com/sarfarosh-0" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/sarfarosh-xxi/" },
      { label: "Instagram", href: "https://www.instagram.com/sarfarosh_0/" },
    ],
  },
] as const;

export function SiteFooter() {
  const { pathname: rawPathname } = useLocation();
  const pathname = normalizePath(rawPathname);
  const isHome = pathname === "/" || pathname === "";
  const isLeaderboard = pathname === "/leaderboard";
  const isHowItWorks = pathname === "/how-it-works";

  return (
    <footer id="about" className="px-[clamp(16px,0.5rem+2vw,32px)] pt-8 pb-10">
      <div className="mx-auto w-full max-w-[1200px] rounded-card border border-line bg-surface-footer px-[clamp(28px,1rem+3vw,48px)] py-[clamp(28px,1rem+3vw,48px)]">
        {!isHome ? (
          <div className="border-b border-line pb-10 text-center">
            <h2 className="text-section-title leading-[1.15] font-semibold tracking-[-0.02em] text-text">
              Ready to Contribute?
            </h2>
            <p className="mx-auto mt-3 max-w-[52ch] text-body-sm leading-[1.55] text-text-secondary sm:text-body">
              Choose an issue, build or improve a project, and open your first
              pull request. Every contribution counts.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                Start contributing
              </a>
              <Link
                to={{ pathname: "/", hash: "#projects" }}
                viewTransition
                className={buttonClasses({
                  variant: "secondary",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                Browse projects
              </Link>
            </div>
          </div>
        ) : null}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)] lg:gap-12">
          <div className="min-w-0">
            <Link
              to={{ pathname: "/", hash: "#home" }}
              viewTransition
              aria-label="Vanilla JS Projects Hub — home"
              className="inline-flex min-h-11 items-center gap-3 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <BrandMark className="size-8" />
              <span className="font-sans text-[1.0625rem] leading-none font-semibold tracking-[-0.02em] text-text">
                Vanilla JS Projects Hub
              </span>
            </Link>
            <p className="mt-4 max-w-[42ch] text-body-sm leading-[1.55] text-text-secondary">
              A community collection of vanilla JavaScript projects for
              learning, building, and contributing to open source.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {LINK_GROUPS.map((group) => (
              <nav
                key={group.title}
                aria-label={group.title}
                className="min-w-0"
              >
                <h3 className="font-mono text-eyebrow leading-[1.3] font-medium tracking-[0.08em] text-text-muted uppercase">
                  {group.title}
                </h3>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {"to" in link ? (
                        <Link
                          to={link.to}
                          viewTransition
                          aria-current={
                            (link.to === "/leaderboard" && isLeaderboard) ||
                            (link.to === "/how-it-works" && isHowItWorks)
                              ? "page"
                              : undefined
                          }
                          className="inline-flex min-h-11 items-center text-body-sm leading-[1.55] text-text-secondary transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center text-body-sm leading-[1.55] text-text-secondary transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-caption leading-[1.45] text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>MIT License</p>
          <p>Built by the open source community.</p>
        </div>
      </div>
    </footer>
  );
}
