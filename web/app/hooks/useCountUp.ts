import { useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "./useMediaQuery";

const subscribeToHydration = () => () => {};

/** False during SSR and hydration, true once the client has taken over. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
}

/**
 * Animates a number from zero to its target once. Server renders and reduced
 * motion receive the final value immediately, so content never waits on JS.
 */
export function useCountUp(
  target: number | null,
  duration = 700,
): number | null {
  const reducedMotion = useReducedMotion();
  const hydrated = useHydrated();
  const [display, setDisplay] = useState<number | null>(null);

  useEffect(() => {
    if (target === null || reducedMotion || !hydrated) return undefined;

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reducedMotion, hydrated]);

  if (target === null) return null;
  if (!hydrated || reducedMotion) return target;
  return display ?? 0;
}
