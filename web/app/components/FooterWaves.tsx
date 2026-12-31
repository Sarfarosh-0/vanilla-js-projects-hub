import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { useTheme } from "../hooks/useTheme";
import { cx } from "../lib/cx";

const FONT_STACK = 'Geist, "Geist Sans", system-ui, sans-serif';
const WORD = "Vanilla JS";
const SHOWN = 0.6;
const CAP = 0.9;
const FADE = 0.4;
const TAU = Math.PI * 2;

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface WordMetrics {
  advance: number;
  left: number;
  right: number;
  ascent: number;
  descent: number;
}

interface WaveLayout {
  font: number;
  fade: number;
  boxWidth: number;
  boxHeight: number;
  left: number;
  height: number;
  x: number;
  y: number;
  cellSize: number;
}

interface WaveCell {
  x: number;
  y: number;
  shape: number;
  opacity: number;
  phase: number;
  mask: number;
}

const safeNumber = (value: number) => (Number.isFinite(value) ? value : 0);

/** Measure the word once per layout pass; exported metrics are in em units. */
function measureWord(context: CanvasRenderingContext2D): WordMetrics {
  context.font = `600 100px ${FONT_STACK}`;
  const metrics = context.measureText(WORD);
  const word: WordMetrics = {
    advance: safeNumber(metrics.width) / 100,
    left: safeNumber(metrics.actualBoundingBoxLeft) / 100,
    right: safeNumber(metrics.actualBoundingBoxRight) / 100,
    ascent: safeNumber(metrics.actualBoundingBoxAscent) / 100,
    descent: safeNumber(metrics.actualBoundingBoxDescent) / 100,
  };
  if (!word.advance) word.advance = 5.2;
  if (!word.right) {
    word.left = 0;
    word.right = word.advance;
  }
  if (!word.ascent && !word.descent) {
    word.ascent = 0.72;
    word.descent = 0.2;
  }
  return word;
}

function computeLayout(root: HTMLElement): WaveLayout | null {
  const width = root.clientWidth;
  if (!width) return null;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return null;
  const top = root.parentElement?.querySelector("[data-footer-top]");
  const inset = top ? parseFloat(getComputedStyle(top).paddingLeft) || 0 : 0;
  const word = measureWord(context);
  const font = Math.max(
    24,
    (width - inset * 2) / Math.max(0.1, word.left + word.right),
  );
  const glyph = font * (word.ascent + word.descent);
  const above = Math.max(36, glyph * 0.46);
  const boxWidth = (font * word.advance) / CAP;
  const boxHeight = above * 2 + glyph;
  return {
    font,
    fade: above + glyph * FADE,
    boxWidth,
    boxHeight,
    left: (width - boxWidth) / 2,
    height: above + glyph * SHOWN,
    x: boxWidth / 2 + ((word.left - word.right) * font) / 2,
    y: boxHeight / 2 + ((word.ascent - word.descent) * font) / 2,
    cellSize: Math.min(9, Math.max(4, Math.round(width / 135))),
  };
}

function artMaskStyle(fade: number): CSSProperties {
  const stops = [
    "transparent 0",
    `rgb(0 0 0 / 0.163) ${(fade * 0.3).toFixed(1)}px`,
    `rgb(0 0 0 / 0.5) ${(fade * 0.5).toFixed(1)}px`,
    `rgb(0 0 0 / 0.837) ${(fade * 0.7).toFixed(1)}px`,
    `#000 ${fade.toFixed(1)}px`,
  ];
  const mask = `linear-gradient(to bottom, ${stops.join(", ")})`;
  return { maskImage: mask, WebkitMaskImage: mask };
}

function mixPalette(theme: "dark" | "light"): string[] {
  const base = theme === "dark" ? [101, 90, 114] : [141, 132, 152];
  const hover = theme === "dark" ? [235, 235, 237] : [24, 24, 27];
  return Array.from({ length: 9 }, (_, index) => {
    const t = index / 8;
    const r = Math.round(base[0] + (hover[0] - base[0]) * t);
    const g = Math.round(base[1] + (hover[1] - base[1]) * t);
    const b = Math.round(base[2] + (hover[2] - base[2]) * t);
    return `rgb(${r}, ${g}, ${b})`;
  });
}

/**
 * Interactive shape wave under the footer. The static SVG fallback renders
 * without JS; a 2D canvas takes over with pointer wave ripples when possible.
 */
export function FooterWaves() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const id = useId().replace(/:/g, "");
  const [layout, setLayout] = useState<WaveLayout | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const theme = useTheme();
  const artColor = theme === "dark" ? "#655a72" : "#8d8498";
  const showCanvas = canvasReady && !reducedMotion;

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    const update = () => {
      if (cancelled) return;
      const next = computeLayout(root);
      if (next) setLayout(next);
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    if (document.fonts?.status === "loading") {
      document.fonts.ready.then(update, () => undefined);
    }
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!layout || reducedMotion) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;
    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const width = root.clientWidth;
    if (!width) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(layout.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sample the word mask once so only cells inside the letters are drawn.
    const maskWidth = Math.max(1, Math.ceil(layout.boxWidth));
    const maskHeight = Math.max(1, Math.ceil(layout.boxHeight));
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = maskWidth;
    maskCanvas.height = maskHeight;
    const maskContext = maskCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    if (!maskContext) return undefined;
    maskContext.font = `600 ${layout.font}px ${FONT_STACK}`;
    maskContext.textAlign = "center";
    maskContext.textBaseline = "alphabetic";
    maskContext.fillStyle = "#ffffff";
    maskContext.fillText(WORD, layout.x, layout.y);
    let maskData: Uint8ClampedArray;
    try {
      maskData = maskContext.getImageData(0, 0, maskWidth, maskHeight).data;
    } catch {
      // Canvas readback can be blocked; the SVG fallback stays visible.
      return undefined;
    }

    const cellSize = layout.cellSize;
    const cells: WaveCell[] = [];
    let row = 0;
    for (let gy = 0; gy < maskHeight && gy < layout.height; gy += cellSize) {
      let column = 0;
      for (let gx = 0; gx < maskWidth; gx += cellSize) {
        const sampleX = Math.min(maskWidth - 1, gx + Math.floor(cellSize / 2));
        const sampleY = Math.min(maskHeight - 1, gy + Math.floor(cellSize / 2));
        const alpha = maskData[(sampleY * maskWidth + sampleX) * 4 + 3];
        if (alpha >= 70) {
          const x = layout.left + gx + cellSize / 2;
          if (x > -cellSize && x < width + cellSize) {
            const index = column + row * 4;
            cells.push({
              x,
              y: gy + cellSize / 2,
              shape: (column + row) % 3,
              opacity: 0.48 + ((index * 7) % 5) * 0.11,
              phase: column * 0.7 + row * 1.3,
              mask: alpha / 255,
            });
          }
        }
        column += 1;
      }
      row += 1;
    }

    const palette = mixPalette(theme);
    const scale = cellSize / 9;
    const sigma = Math.max(52, width * 0.065);
    const pointer = {
      x: width * 0.5,
      y: layout.height * 0.4,
      tx: width * 0.5,
      ty: layout.height * 0.4,
      active: false,
      strength: 0,
      pulse: 0,
    };
    let elapsed = 0;
    let last = 0;
    let raf = 0;
    let disposed = false;
    let visible = true;
    let pageVisible = !document.hidden;
    let notified = false;

    const draw = (dt: number) => {
      elapsed += dt;
      const follow = 1 - Math.exp(-dt / 0.09);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.strength +=
        ((pointer.active ? 1 : 0) - pointer.strength) *
        (1 - Math.exp(-dt / 0.16));
      pointer.pulse *= Math.exp(-dt / 0.45);

      context.clearRect(0, 0, width, layout.height);
      const pulseBoost = 1 + pointer.pulse * 1.6;
      const sigmaSq = sigma * sigma;

      for (let index = 0; index < cells.length; index++) {
        const cell = cells[index];
        const ambientY =
          Math.sin(elapsed * 0.9 + cell.x * 0.018 + cell.phase) * 0.7 * scale;
        let cx = cell.x;
        let cy = cell.y + ambientY;
        let sizeScale = 1;
        let paletteIndex = 0;

        if (pointer.strength > 0.01) {
          const dx = cell.x - pointer.x;
          const dy = cell.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const influence =
            pointer.strength * pulseBoost * Math.exp(-distSq / (2 * sigmaSq));
          if (influence > 0.005) {
            const dist = Math.sqrt(distSq) || 0.001;
            const ripple =
              Math.sin(dist * 0.085 - elapsed * 4.5) * influence * 4.5;
            cx += (dx / dist) * ripple;
            cy += (dy / dist) * ripple;
            sizeScale = 1 + influence * 0.55;
            paletteIndex = Math.min(8, Math.round(influence * 9));
          }
        }

        context.globalAlpha = Math.min(1, cell.opacity * cell.mask);
        context.fillStyle = palette[paletteIndex];
        const r = 2.8 * scale * sizeScale;
        if (cell.shape === 0) {
          context.beginPath();
          context.arc(cx, cy, r, 0, TAU);
          context.fill();
        } else if (cell.shape === 1) {
          const half = 2.5 * scale * sizeScale;
          context.fillRect(cx - half, cy - half, half * 2, half * 2);
        } else {
          const halfW = 3 * scale * sizeScale;
          const halfH = 2.75 * scale * sizeScale;
          context.beginPath();
          context.moveTo(cx, cy - halfH);
          context.lineTo(cx + halfW, cy + halfH);
          context.lineTo(cx - halfW, cy + halfH);
          context.closePath();
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const shouldRun = () => !disposed && visible && pageVisible;

    const frame = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      draw(dt);
      if (!notified) {
        notified = true;
        setCanvasReady(true);
      }
      if (shouldRun()) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (disposed || raf || !shouldRun()) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const inside =
        px >= -80 &&
        px <= rect.width + 80 &&
        py >= -40 &&
        py <= rect.height + 40;
      if (inside && !pointer.active) {
        pointer.x = px;
        pointer.y = py;
      }
      pointer.tx = px;
      pointer.ty = py;
      pointer.active = inside;
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      if (px < 0 || px > rect.width || py < 0 || py > rect.height) return;
      pointer.x = px;
      pointer.y = py;
      pointer.tx = px;
      pointer.ty = py;
      pointer.active = true;
      pointer.pulse = 1;
      wake();
    };

    const onPointerEnd = () => {
      pointer.active = false;
      wake();
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) wake();
      else stop();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    });
    observer.observe(root);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    document.addEventListener("pointerleave", onPointerEnd);
    document.addEventListener("visibilitychange", onVisibility);
    wake();

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      document.removeEventListener("pointerleave", onPointerEnd);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [layout, reducedMotion, theme]);

  const box = layout
    ? {
        left: layout.left,
        top: 0,
        right: "auto",
        bottom: "auto",
        width: layout.boxWidth,
        height: layout.boxHeight,
      }
    : undefined;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden pointer-events-none contain-[layout_paint]"
      style={{
        color: artColor,
        height: layout ? layout.height : "clamp(120px, 17vw, 260px)",
        marginTop: "clamp(40px, 4.5vw, 72px)",
        ...(layout ? artMaskStyle(layout.fade) : {}),
      }}
    >
      <svg
        className={cx(
          "absolute inset-0 block h-full w-full transition-opacity duration-500 motion-reduce:transition-none",
          showCanvas ? "opacity-0" : "opacity-100",
        )}
        focusable="false"
        style={box}
      >
        <defs>
          <pattern
            id={`${id}-shapes`}
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${layout ? layout.cellSize / 9 : 1})`}
          >
            <g fill="currentColor">
              {Array.from({ length: 16 }, (_, index) => {
                const x = (index % 4) * 9 + 4.5;
                const y = Math.floor(index / 4) * 9 + 4.5;
                const shape = (index + Math.floor(index / 4)) % 3;
                const opacity = 0.48 + ((index * 7) % 5) * 0.11;
                if (shape === 0) {
                  return (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="2.8"
                      opacity={opacity}
                    />
                  );
                }
                if (shape === 1) {
                  return (
                    <rect
                      key={index}
                      x={x - 2.5}
                      y={y - 2.5}
                      width="5"
                      height="5"
                      opacity={opacity}
                    />
                  );
                }
                return (
                  <path
                    key={index}
                    d={`M${x} ${y - 3}l3 5.5h-6z`}
                    opacity={opacity}
                  />
                );
              })}
            </g>
          </pattern>
          <mask id={`${id}-mask`}>
            <rect width="100%" height="100%" fill="white" />
            {layout ? (
              <text
                x={layout.x}
                y={layout.y}
                textAnchor="middle"
                fill="black"
                fontFamily={FONT_STACK}
                fontWeight="600"
                fontSize={layout.font}
              >
                {WORD}
              </text>
            ) : null}
          </mask>
        </defs>
        <g fill="currentColor">
          <rect
            width="100%"
            height="100%"
            fill={`url(#${id}-shapes)`}
            mask={`url(#${id}-mask)`}
          />
        </g>
      </svg>
      <canvas
        ref={canvasRef}
        className={cx(
          "absolute inset-0 block h-full w-full transition-opacity duration-500 motion-reduce:transition-none",
          showCanvas ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
