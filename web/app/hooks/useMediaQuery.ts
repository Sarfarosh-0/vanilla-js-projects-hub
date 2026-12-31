import { useCallback, useSyncExternalStore } from "react";

/** Subscribe to a CSS media query, returning false during server rendering. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Matches the Tailwind `md` breakpoint used for the mobile hero fallback. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 768px)");
}
