import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  applyThemeToDocument,
  getDocumentTheme,
  readStoredTheme,
  storeTheme,
  type Theme,
} from "../lib/theme";

const THEME_EVENT = "vanilla-hub:theme-change";

function subscribeToTheme(onChange: () => void): () => void {
  const darkQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  const handleSystemTheme = (event: MediaQueryListEvent) => {
    if (readStoredTheme()) return;
    const next: Theme = event.matches ? "dark" : "light";
    applyThemeToDocument(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  window.addEventListener(THEME_EVENT, onChange);
  if (darkQuery?.addEventListener) {
    darkQuery.addEventListener("change", handleSystemTheme);
    return () => {
      window.removeEventListener(THEME_EVENT, onChange);
      darkQuery.removeEventListener("change", handleSystemTheme);
    };
  }

  darkQuery?.addListener(handleSystemTheme);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    darkQuery?.removeListener(handleSystemTheme);
  };
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeToggle() {
  // Server and hydration markup stay light until the client snapshot syncs.
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getDocumentTheme,
    getServerTheme,
  );
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  const toggleTheme = () => {
    const next: Theme = getDocumentTheme() === "dark" ? "light" : "dark";
    applyThemeToDocument(next);
    storeTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button
      className="group inline-flex size-9 shrink-0 items-center justify-center rounded-[11px] border border-line bg-surface text-text-muted shadow-[0_1px_2px_rgb(9_9_11/0.06)] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(.23,1,.32,1)] hover:bg-ghost-hover hover:text-text active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:active:scale-100 [html[data-theme=dark]_&]:border-transparent [html[data-theme=dark]_&]:shadow-none"
      id="theme-toggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {isDark ? (
        <Sun
          className="size-4 transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] group-hover:rotate-45 group-hover:scale-110 group-active:scale-95 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="size-4 transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] group-hover:-rotate-12 group-hover:scale-110 group-active:scale-95 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
