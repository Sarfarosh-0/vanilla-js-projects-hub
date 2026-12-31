import { Link, useLocation } from "react-router";
import { REPO_URL } from "../lib/base";
import { BrandMark } from "./BrandMark";
import { FooterWaves } from "./FooterWaves";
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

const FOOTER_LINK_CLASS =
  "inline-flex w-fit items-center text-left leading-[1.5] text-text-muted transition-colors duration-200 ease-[cubic-bezier(.2,0,0,1)] hover:text-text focus-visible:rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-focus-ring motion-reduce:transition-none";

function FooterColumn({
  title,
  links,
  isLeaderboard,
  isHowItWorks,
}: {
  title: string;
  links: (typeof LINK_GROUPS)[number]["links"];
  isLeaderboard: boolean;
  isHowItWorks: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-3 leading-[1.5]">
      <h3 className="flex min-h-[34px] items-center text-[12px] leading-[1.5] font-medium text-text">
        {title}
      </h3>
      {links.map((link) =>
        "to" in link ? (
          <Link
            key={link.label}
            to={link.to}
            viewTransition
            aria-current={
              (link.to === "/leaderboard" && isLeaderboard) ||
              (link.to === "/how-it-works" && isHowItWorks)
                ? "page"
                : undefined
            }
            className={FOOTER_LINK_CLASS}
          >
            {link.label}
          </Link>
        ) : (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={FOOTER_LINK_CLASS}
          >
            {link.label}
          </a>
        ),
      )}
    </div>
  );
}

/** Footer with the React Bits card layout: brand, link columns, legal and waves. */
export function SiteFooter() {
  const { pathname: rawPathname } = useLocation();
  const pathname = normalizePath(rawPathname);
  const isHome = pathname === "/" || pathname === "";
  const isLeaderboard = pathname === "/leaderboard";
  const isHowItWorks = pathname === "/how-it-works";

  return (
    <footer
      id="about"
      className="w-full overflow-clip px-[clamp(16px,0.5rem+2vw,32px)] pt-8 pb-6"
    >
      <div className="mx-auto w-full max-w-[1276px]">
        <div className="relative isolate overflow-hidden rounded-[24px] border border-line bg-surface-footer max-[700px]:rounded-[20px]">
          {!isHome ? (
            <div className="border-b border-line px-6 pt-10 pb-10 text-center sm:px-10">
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

          <div
            data-footer-top
            className="grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr] gap-x-12 gap-y-8 px-10 pt-10 [grid-template-areas:'brand_nav'_'legal_nav'] max-[820px]:grid-cols-1 max-[820px]:grid-rows-none max-[820px]:gap-x-0 max-[820px]:[grid-template-areas:'brand'_'nav'_'legal'] max-[700px]:px-[22px] max-[700px]:pt-7"
          >
            <div className="min-w-0 [grid-area:brand]">
              <Link
                to={{ pathname: "/", hash: "#home" }}
                viewTransition
                aria-label="Vanilla JS Projects Hub – home"
                className="flex w-fit items-center gap-3 rounded-control text-text focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-focus-ring"
              >
                <BrandMark className="size-9" />
                <span className="font-sans text-[1.0625rem] leading-none font-semibold tracking-[-0.02em] text-text">
                  Vanilla JS Projects Hub
                </span>
              </Link>
              <p className="mt-3.5 max-w-[42ch] text-[13px] leading-[1.55] text-text-muted">
                A community collection of vanilla JavaScript projects for
                learning, building, and contributing to open source.
              </p>
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-[repeat(3,max-content)] gap-x-[clamp(40px,5vw,80px)] text-[13px] [grid-area:nav] max-[820px]:grid-cols-[repeat(3,minmax(0,1fr))] max-[820px]:gap-x-4 max-[600px]:text-[12px]"
            >
              {LINK_GROUPS.map((group) => (
                <FooterColumn
                  key={group.title}
                  title={group.title}
                  links={group.links}
                  isLeaderboard={isLeaderboard}
                  isHowItWorks={isHowItWorks}
                />
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-x-0 gap-y-1.5 self-end text-[12px] leading-[1.5] text-text-muted [grid-area:legal] max-[600px]:flex-col max-[600px]:items-start">
              <span>© Vanilla JS Projects Hub</span>
              <span
                aria-hidden="true"
                className="mx-[10px] text-text-muted/70 max-[600px]:hidden"
              >
                ·
              </span>
              <span>Built by the open source community.</span>
              <span
                aria-hidden="true"
                className="mx-[10px] text-text-muted/70 max-[600px]:hidden"
              >
                ·
              </span>
              <a
                href={`${REPO_URL}/blob/main/LICENSE`}
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_LINK_CLASS}
              >
                MIT License
              </a>
            </div>
          </div>

          <FooterWaves />
        </div>
      </div>
    </footer>
  );
}
