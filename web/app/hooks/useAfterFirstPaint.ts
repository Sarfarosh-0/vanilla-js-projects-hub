import { useEffect, useState } from "react";

/**
 * Flips to true two frames after mount so heavy client-only visuals can load
 * after the first paint without affecting the prerendered markup.
 */
export function useAfterFirstPaint(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => setReady(true));
    });
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, []);

  return ready;
}
