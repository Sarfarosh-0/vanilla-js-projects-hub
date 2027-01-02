(() => {
  "use strict";

  const canvas = document.getElementById("drawing-canvas");
  const shell = document.getElementById("canvas-shell");
  const emptyState = document.getElementById("empty-state");
  const brushBtn = document.getElementById("brush-btn");
  const eraserBtn = document.getElementById("eraser-btn");
  const sizeInput = document.getElementById("brush-size");
  const sizeValue = document.getElementById("size-value");
  const colorInput = document.getElementById("brush-color");
  const colorValue = document.getElementById("color-value");
  const clearBtn = document.getElementById("clear-btn");
  const exportBtn = document.getElementById("export-btn");
  const statusMessage = document.getElementById("status-message");
  const clearDialog = document.getElementById("clear-dialog");
  const cancelClearBtn = document.getElementById("cancel-clear-btn");
  const confirmClearBtn = document.getElementById("confirm-clear-btn");

  if (!canvas || !shell) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    setStatus("Sorry, your browser does not support the HTML5 Canvas API.");
    return;
  }

  const state = {
    tool: "brush",
    color: colorInput ? colorInput.value : "#1e293b",
    size: sizeInput ? Number(sizeInput.value) : 8,
    hasContent: false,
    activePointerId: null,
    stroke: null,
  };

  let resizeFrame = 0;

  /* ---------- Helpers ---------- */

  function setStatus(message) {
    if (statusMessage) {
      statusMessage.textContent = message;
    }
  }

  function updateEmptyState() {
    if (emptyState) {
      emptyState.hidden = state.hasContent;
    }
  }

  function applyStrokeStyle(stroke) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = stroke.size;
    ctx.strokeStyle = stroke.color;
    ctx.globalCompositeOperation =
      stroke.tool === "eraser" ? "destination-out" : "source-over";
  }

  function getCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  /* ---------- Canvas sizing (preserve drawing on resize) ---------- */

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextWidth = Math.max(1, Math.round(rect.width * dpr));
    const nextHeight = Math.max(1, Math.round(rect.height * dpr));

    if (nextWidth === canvas.width && nextHeight === canvas.height) {
      return;
    }

    // Snapshot the current bitmap before resizing clears the canvas.
    const snapshot = document.createElement("canvas");
    snapshot.width = canvas.width;
    snapshot.height = canvas.height;
    const snapshotCtx = snapshot.getContext("2d");
    const hasBitmap = snapshot.width > 0 && snapshot.height > 0;
    if (hasBitmap && snapshotCtx) {
      snapshotCtx.drawImage(canvas, 0, 0);
    }

    canvas.width = nextWidth;
    canvas.height = nextHeight;

    // Reset context state after a resize and scale for crisp rendering.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "source-over";

    if (state.hasContent && hasBitmap && snapshotCtx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(snapshot, 0, 0, nextWidth, nextHeight);
      ctx.restore();
    }

    // Re-apply the active stroke settings if a resize happens mid-stroke.
    if (state.stroke) {
      applyStrokeStyle(state.stroke);
    }
  }

  function scheduleResize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resizeCanvas);
  }

  /* ---------- Drawing ---------- */

  function beginStroke(event) {
    if (state.activePointerId !== null) {
      return; // Ignore additional simultaneous pointers.
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();

    state.activePointerId = event.pointerId;
    state.stroke = {
      tool: state.tool,
      size: state.size,
      color: state.color,
      lastPoint: getCanvasPoint(event),
      lastMid: null,
    };

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may be unavailable in some environments.
    }

    applyStrokeStyle(state.stroke);

    const point = state.stroke.lastPoint;
    state.stroke.lastMid = point;

    // Draw a round dot so a single tap leaves a visible mark.
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + 0.01, point.y);
    ctx.stroke();

    if (!state.hasContent) {
      state.hasContent = true;
      updateEmptyState();
    }
  }

  function drawTo(point) {
    const stroke = state.stroke;
    if (!stroke) {
      return;
    }

    const mid = {
      x: (stroke.lastPoint.x + point.x) / 2,
      y: (stroke.lastPoint.y + point.y) / 2,
    };

    ctx.beginPath();
    ctx.moveTo(stroke.lastMid.x, stroke.lastMid.y);
    ctx.quadraticCurveTo(
      stroke.lastPoint.x,
      stroke.lastPoint.y,
      mid.x,
      mid.y
    );
    ctx.stroke();

    stroke.lastMid = mid;
    stroke.lastPoint = point;
  }

  function moveStroke(event) {
    if (event.pointerId !== state.activePointerId || !state.stroke) {
      return;
    }

    event.preventDefault();

    const events =
      typeof event.getCoalescedEvents === "function"
        ? event.getCoalescedEvents()
        : [];
    const points = events.length > 0 ? events : [event];

    for (const pointerEvent of points) {
      drawTo(getCanvasPoint(pointerEvent));
    }
  }

  function finishStroke(event) {
    if (!state.stroke || event.pointerId !== state.activePointerId) {
      return;
    }

    const stroke = state.stroke;

    // Complete the final segment so the stroke reaches the release point.
    ctx.beginPath();
    ctx.moveTo(stroke.lastMid.x, stroke.lastMid.y);
    ctx.lineTo(stroke.lastPoint.x, stroke.lastPoint.y);
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";
    state.stroke = null;

    try {
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore release errors from already-cancelled pointers.
    }

    state.activePointerId = null;
  }

  function cancelStroke(event) {
    if (event.pointerId !== state.activePointerId) {
      return;
    }
    finishStroke(event);
  }

  /* ---------- Tools & controls ---------- */

  function setTool(tool) {
    state.tool = tool === "eraser" ? "eraser" : "brush";

    if (brushBtn) {
      const isBrush = state.tool === "brush";
      brushBtn.classList.toggle("is-active", isBrush);
      brushBtn.setAttribute("aria-pressed", String(isBrush));
    }
    if (eraserBtn) {
      const isEraser = state.tool === "eraser";
      eraserBtn.classList.toggle("is-active", isEraser);
      eraserBtn.setAttribute("aria-pressed", String(isEraser));
    }

    canvas.classList.toggle("is-eraser", state.tool === "eraser");
    setStatus(state.tool === "eraser" ? "Eraser selected." : "Brush selected.");
  }

  function clearCanvas() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";

    state.hasContent = false;
    updateEmptyState();
    setStatus("Canvas cleared.");
  }

  function openClearDialog() {
    if (!state.hasContent) {
      setStatus("The canvas is already empty.");
      return;
    }

    if (typeof clearDialog.showModal === "function") {
      clearDialog.showModal();
    } else if (window.confirm("Clear the canvas? This cannot be undone.")) {
      clearCanvas();
    }
  }

  function buildFilename() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    const stamp = [
      now.getFullYear(),
      pad(now.getMonth() + 1),
      pad(now.getDate()),
      "-",
      pad(now.getHours()),
      pad(now.getMinutes()),
      pad(now.getSeconds()),
    ].join("");
    return `drawing-canvas-${stamp}.png`;
  }

  function exportCanvas() {
    if (!state.hasContent) {
      setStatus("Nothing to export yet. Draw something first.");
      return;
    }

    // Composite onto a white background so the PNG is never transparent.
    const output = document.createElement("canvas");
    output.width = canvas.width;
    output.height = canvas.height;
    const outputCtx = output.getContext("2d");

    if (!outputCtx) {
      setStatus("Unable to export the drawing in this browser.");
      return;
    }

    outputCtx.fillStyle = "#ffffff";
    outputCtx.fillRect(0, 0, output.width, output.height);
    outputCtx.drawImage(canvas, 0, 0);

    const filename = buildFilename();

    output.toBlob((blob) => {
      if (!blob) {
        setStatus("Export failed. Please try again.");
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`Exported ${filename}.`);
    }, "image/png");
  }

  /* ---------- Event listeners ---------- */

  canvas.addEventListener("pointerdown", beginStroke);
  canvas.addEventListener("pointermove", moveStroke);
  canvas.addEventListener("pointerup", finishStroke);
  canvas.addEventListener("pointercancel", cancelStroke);
  canvas.addEventListener("lostpointercapture", cancelStroke);

  // Prevent touch scrolling and long-press menus from interrupting drawing.
  canvas.addEventListener("touchstart", (event) => event.preventDefault(), {
    passive: false,
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  if (brushBtn) {
    brushBtn.addEventListener("click", () => setTool("brush"));
  }
  if (eraserBtn) {
    eraserBtn.addEventListener("click", () => setTool("eraser"));
  }

  if (sizeInput) {
    sizeInput.addEventListener("input", () => {
      state.size = Number(sizeInput.value);
      if (sizeValue) {
        sizeValue.textContent = `${state.size} px`;
      }
    });
  }

  if (colorInput) {
    colorInput.addEventListener("input", () => {
      state.color = colorInput.value;
      if (colorValue) {
        colorValue.textContent = colorInput.value.toUpperCase();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", openClearDialog);
  }
  if (cancelClearBtn && clearDialog) {
    cancelClearBtn.addEventListener("click", () => clearDialog.close());
  }
  if (confirmClearBtn && clearDialog) {
    confirmClearBtn.addEventListener("click", () => {
      clearCanvas();
      clearDialog.close();
    });
  }
  if (exportBtn) {
    exportBtn.addEventListener("click", exportCanvas);
  }

  // Clicking the backdrop closes the confirmation dialog.
  if (clearDialog) {
    clearDialog.addEventListener("click", (event) => {
      if (event.target === clearDialog) {
        clearDialog.close();
      }
    });
  }

  window.addEventListener("resize", scheduleResize);

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(scheduleResize);
    observer.observe(shell);
  }

  /* ---------- Initialise ---------- */

  if (sizeValue && sizeInput) {
    sizeValue.textContent = `${sizeInput.value} px`;
  }
  if (colorValue && colorInput) {
    colorValue.textContent = colorInput.value.toUpperCase();
  }

  resizeCanvas();
  updateEmptyState();
})();
