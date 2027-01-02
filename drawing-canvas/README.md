# Drawing Canvas Sketchpad

A responsive, dependency-free drawing application built with HTML5 Canvas, CSS3, and Vanilla JavaScript. Sketch with a smooth brush, switch to an eraser, adjust size and color, and export your artwork as a PNG image.

## What it does

- Draws freehand strokes on an HTML5 `<canvas>` using the Pointer Events API, so mouse, touch, and pen input all work with one code path.
- Smooths strokes with midpoint quadratic curves, rounded line caps and joins, and coalesced pointer events for accurate tracking during fast movements.
- Includes a **Brush** tool and an **Eraser** tool with clear active-state indicators (`aria-pressed`), plus a brush size slider with a live value readout and a color picker.
- Prevents accidental loss with a **Clear** confirmation dialog; clearing an already-empty canvas simply announces that it is empty.
- Exports the drawing as a white-background PNG with a timestamped filename (`drawing-canvas-YYYYMMDD-HHMMSS.png`) and handles empty-canvas exports gracefully.
- Preserves the drawing when the browser is resized or the device rotates by snapshotting and scaling the canvas bitmap.
- Shows an empty-state prompt until the first stroke, prevents page scrolling while drawing on touch devices, and ignores secondary simultaneous pointers.
- Uses semantic HTML, labelled controls, keyboard-friendly native inputs, visible focus styles, and a polite `aria-live` status region.

## How to use

1. Open `index.html` in any modern web browser.
2. Pick the **Brush** or **Eraser** tool from the toolbar.
3. Drag the **Brush size** slider to change stroke thickness (2–60 px) and use the **Color** picker to choose a drawing color.
4. Click or drag on the canvas to draw; on touch devices, drag with a finger without scrolling the page.
5. Click **Clear** and confirm in the dialog to erase the whole canvas, or **Cancel** / press `Esc` to keep your drawing.
6. Click **Export PNG** to download your drawing as `drawing-canvas-<date>-<time>.png`. If the canvas is empty, a status message tells you to draw something first.

## Concepts practiced

- **HTML5 Canvas API**: `getContext("2d")`, paths, `moveTo`, `lineTo`, `quadraticCurveTo`, `stroke`, rounded caps/joins, and `clearRect`.
- **Pointer Events**: unified mouse/touch/pen handling with `pointerdown`, `pointermove`, `pointerup`, `pointercancel`, `setPointerCapture`, and `getCoalescedEvents`.
- **Eraser compositing**: `globalCompositeOperation = "destination-out"` to erase pixels back to transparency.
- **Responsive canvas rendering**: matching backing-store pixels to CSS size and `devicePixelRatio`, with a `ResizeObserver` and `requestAnimationFrame` to redraw the snapshot after resizing.
- **PNG export**: compositing onto an offscreen canvas, `canvas.toBlob`, `URL.createObjectURL`, and a temporary download link with a meaningful filename.
- **Accessibility & UX**: `aria-pressed` tool toggles, labelled inputs, native `<dialog>` confirmation, `role="status"` announcements, focus-visible outlines, and `touch-action: none`.
- **Responsive CSS**: Flexbox toolbar, fluid canvas with a fixed aspect ratio, and mobile-first breakpoints down to small phone screens.

## What I learned

- Snapshotting the canvas before changing its `width`/`height` attributes is essential, because resizing the backing store always clears the bitmap.
- Using `destination-out` on a transparent canvas works cleanly for erasing while the white canvas background and the white export composite keep the visible result consistent.
- Locking the active pointer ID and capturing the stroke's tool, size, and color at `pointerdown` keeps multi-touch input and mid-stroke control changes predictable.

## Credits

Built by [Sarfarosh-0](https://github.com/Sarfarosh-0) for [vanilla-js-projects-hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #18).
