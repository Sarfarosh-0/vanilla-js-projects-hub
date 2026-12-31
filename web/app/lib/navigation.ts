import { useEffect } from "react";
import { useLocation } from "react-router";

/** Scroll a hash target into view using the CSS scroll padding for the header. */
export function scrollToHash(hash: string): boolean {
  const rawId = hash.replace(/^#/, "");
  if (!rawId) return false;

  let id = rawId;
  try {
    id = decodeURIComponent(rawId);
  } catch {
    id = rawId;
  }

  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ block: "start" });
  return true;
}

/** Move focus to the project search field, scrolling it into view if needed. */
export function focusProjectSearch(): void {
  const started = performance.now();
  const attempt = () => {
    const input = document.getElementById("project-search");
    if (
      input instanceof HTMLInputElement &&
      input.getClientRects().length > 0
    ) {
      const rect = input.getBoundingClientRect();
      if (rect.top < 96 || rect.bottom > window.innerHeight - 24) {
        input.scrollIntoView({
          block: "center",
          behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      }
      input.focus({ preventScroll: true });
      return;
    }
    if (performance.now() - started < 2500) {
      window.requestAnimationFrame(attempt);
    }
  };
  window.requestAnimationFrame(attempt);
}

/** Keep hash links working after client-side route transitions. */
export function useHashScroll(): void {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const frame = window.requestAnimationFrame(() => {
      scrollToHash(location.hash);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.key, location.hash, location.pathname]);
}
