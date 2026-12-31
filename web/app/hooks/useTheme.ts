import { useSyncExternalStore } from "react";
import {
  applyThemeToDocument,
  getDocumentTheme,
  readStoredTheme,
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

/** Current document theme, kept in sync with the header theme toggle. */
export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribeToTheme,
    getDocumentTheme,
    getServerTheme,
  );
}
