(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});
  const SVG_NS = "http://www.w3.org/2000/svg";

  const reducedMotionQuery =
    typeof root.matchMedia === "function"
      ? root.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  /* =========================
     1. Gliding Caret (rAF)
     ========================= */
  const caretState = {
    el: null,
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    rafId: 0,
    lastTime: 0,
    initialized: false
  };

  function applyCaretTransform(el, x, y) {
    el.style.transform =
      "translate3d(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px, 0)";
  }

  function stopCaretAnimation() {
    if (caretState.rafId) {
      cancelAnimationFrame(caretState.rafId);
      caretState.rafId = 0;
    }
  }

  function stepCaret(now) {
    if (!caretState.el) {
      caretState.rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - caretState.lastTime) / 1000));
    caretState.lastTime = now;

    const factor = 1 - Math.exp(-28 * dt);
    caretState.currentX += (caretState.targetX - caretState.currentX) * factor;
    caretState.currentY += (caretState.targetY - caretState.currentY) * factor;

    const dx = Math.abs(caretState.targetX - caretState.currentX);
    const dy = Math.abs(caretState.targetY - caretState.currentY);

    if (dx < 0.35 && dy < 0.35) {
      caretState.currentX = caretState.targetX;
      caretState.currentY = caretState.targetY;
      applyCaretTransform(caretState.el, caretState.currentX, caretState.currentY);
      caretState.rafId = 0;
      return;
    }

    applyCaretTransform(caretState.el, caretState.currentX, caretState.currentY);
    caretState.rafId = requestAnimationFrame(stepCaret);
  }

  function moveCaret(caretEl, targetX, targetY, instant) {
    if (!caretEl) return;
    caretState.el = caretEl;
    caretState.targetX = targetX;
    caretState.targetY = targetY;

    if (instant || !caretState.initialized || isReducedMotion()) {
      stopCaretAnimation();
      caretState.currentX = targetX;
      caretState.currentY = targetY;
      caretState.initialized = true;
      applyCaretTransform(caretEl, targetX, targetY);
      return;
    }

    if (!caretState.rafId) {
      caretState.lastTime = performance.now();
      caretState.rafId = requestAnimationFrame(stepCaret);
    }
  }

  /* =========================
     2. Error Shake
     ========================= */
  function shakeWord(wordEl) {
    if (!wordEl || isReducedMotion()) return;
    wordEl.classList.remove("is-shaking");
    void wordEl.offsetWidth;
    wordEl.classList.add("is-shaking");
    wordEl.addEventListener(
      "animationend",
      function () {
        wordEl.classList.remove("is-shaking");
      },
      { once: true }
    );
  }

  /* =========================
     3. Count-Up Results (rAF)
     ========================= */
  let countUpRafId = 0;

  function stopCountUp() {
    if (countUpRafId) {
      cancelAnimationFrame(countUpRafId);
      countUpRafId = 0;
    }
  }

  function animateResultCounters(items) {
    if (!Array.isArray(items) || items.length === 0) return;
    stopCountUp();

    if (isReducedMotion()) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item && item.el) {
          item.el.textContent = String(item.target) + (item.suffix || "");
        }
      }
      return;
    }

    const duration = 560;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item || !item.el) continue;
        const val = progress >= 1 ? item.target : Math.round(item.target * eased);
        item.el.textContent = String(val) + (item.suffix || "");
      }

      if (progress < 1) {
        countUpRafId = requestAnimationFrame(frame);
      } else {
        countUpRafId = 0;
      }
    }

    countUpRafId = requestAnimationFrame(frame);
  }

  /* =========================
     4. Canvas Confetti (rAF)
     ========================= */
  const CONFETTI_COLORS = [
    "#f5b841",
    "#56d364",
    "#79c0ff",
    "#ffd479",
    "#ff7b72",
    "#e8edf5"
  ];
  let confettiRafId = 0;

  function stopConfetti() {
    if (confettiRafId) {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = 0;
    }
    const canvas = document.getElementById("confettiCanvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }

  function launchConfetti() {
    stopConfetti();
    if (isReducedMotion()) return;

    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const vw = root.innerWidth || 800;
    const vh = root.innerHeight || 600;
    const dpr = Math.min(root.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles = [];
    const count = 85;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? vw * 0.25 : vw * 0.75;
      const spread = (Math.random() - 0.5) * 460;
      particles.push({
        x: originX + (Math.random() - 0.5) * 120,
        y: vh * 0.22 + (Math.random() - 0.5) * 40,
        vx: spread,
        vy: -(180 + Math.random() * 280),
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 0,
        maxLife: 1.7 + Math.random() * 0.9
      });
    }

    let lastTime = performance.now();

    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, vw, vh);
      let alive = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > vh + 40) continue;

        alive++;
        p.vy += 680 * dt;
        p.vx *= 1 - 0.9 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const fadeStart = p.maxLife * 0.65;
        const alpha =
          p.life > fadeStart
            ? Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart))
            : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (alive > 0) {
        confettiRafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        confettiRafId = 0;
      }
    }

    confettiRafId = requestAnimationFrame(frame);
  }

  function cancelResultAnimations() {
    stopCountUp();
    stopConfetti();
  }

  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", function () {
      if (isReducedMotion()) {
        stopCaretAnimation();
        if (caretState.el) {
          applyCaretTransform(caretState.el, caretState.targetX, caretState.targetY);
        }
        cancelResultAnimations();
      }
    });
  }

  /* =========================
     5. SVG WPM Chart
     ========================= */
  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  function safeNum(val) {
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }

  function renderWpmChart(container, series) {
    if (!container) return;
    container.textContent = "";

    const rawPoints = Array.isArray(series) ? series : [];
    let points = rawPoints.map(function (pt) {
      return {
        second: safeNum(pt.second),
        wpm: safeNum(pt.wpm),
        rawWpm: safeNum(pt.rawWpm)
      };
    });

    if (points.length === 0) {
      points = [
        { second: 0, wpm: 0, rawWpm: 0 },
        { second: 1, wpm: 0, rawWpm: 0 }
      ];
    } else if (points.length === 1) {
      points = [
        { second: 0, wpm: points[0].wpm, rawWpm: points[0].rawWpm },
        points[0]
      ];
    }

    const width = 640;
    const height = 224;
    const padLeft = 48;
    const padRight = 24;
    const padTop = 18;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    let maxVal = 0;
    for (let i = 0; i < points.length; i++) {
      maxVal = Math.max(maxVal, points[i].wpm, points[i].rawWpm);
    }
    const yMax = Math.max(40, Math.ceil(maxVal / 20) * 20);

    const minX = points[0].second;
    const maxX = Math.max(minX + 1, points[points.length - 1].second);
    const xSpan = maxX - minX;

    function mapX(sec) {
      return padLeft + ((sec - minX) / xSpan) * plotW;
    }

    function mapY(wpm) {
      return padTop + plotH - (wpm / yMax) * plotH;
    }

    const svg = createSvgEl("svg", {
      class: "chart-svg",
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": "Words per minute over time chart"
    });

    const titleEl = createSvgEl("title");
    titleEl.textContent = "WPM Over Time";
    svg.appendChild(titleEl);

    const defs = createSvgEl("defs");
    const gradient = createSvgEl("linearGradient", {
      id: "wpmAreaGrad",
      x1: "0",
      y1: "0",
      x2: "0",
      y2: "1"
    });
    gradient.appendChild(
      createSvgEl("stop", { offset: "0%", "stop-color": "#f5b841", "stop-opacity": "0.28" })
    );
    gradient.appendChild(
      createSvgEl("stop", { offset: "100%", "stop-color": "#f5b841", "stop-opacity": "0.0" })
    );
    defs.appendChild(gradient);
    svg.appendChild(defs);

    const ySteps = 4;
    for (let s = 0; s <= ySteps; s++) {
      const value = Math.round((yMax / ySteps) * s);
      const y = mapY(value);

      svg.appendChild(
        createSvgEl("line", {
          x1: padLeft,
          y1: y.toFixed(1),
          x2: width - padRight,
          y2: y.toFixed(1),
          stroke: "#2b3142",
          "stroke-width": s === 0 ? "1.2" : "1"
        })
      );

      const label = createSvgEl("text", {
        x: padLeft - 8,
        y: (y + 4).toFixed(1),
        "text-anchor": "end",
        fill: "#a1abbe",
        "font-size": "13",
        "font-family": "var(--font-mono)"
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const xTicks = Math.min(6, points.length);
    for (let t = 0; t < xTicks; t++) {
      const ratio = xTicks === 1 ? 0 : t / (xTicks - 1);
      const secVal = minX + ratio * xSpan;
      const x = mapX(secVal);
      const formattedSec =
        Math.abs(secVal - Math.round(secVal)) < 0.05
          ? String(Math.round(secVal)) + "s"
          : secVal.toFixed(1) + "s";
      const anchor = t === 0 ? "start" : t === xTicks - 1 ? "end" : "middle";
      const xLabel = createSvgEl("text", {
        x: x.toFixed(1),
        y: height - 10,
        "text-anchor": anchor,
        fill: "#a1abbe",
        "font-size": "13",
        "font-family": "var(--font-mono)"
      });
      xLabel.textContent = formattedSec;
      svg.appendChild(xLabel);
    }

    let wpmPath = "";
    let rawPath = "";
    let areaPath = "";

    for (let i = 0; i < points.length; i++) {
      const x = mapX(points[i].second);
      const yWpm = mapY(points[i].wpm);
      const yRaw = mapY(points[i].rawWpm);
      const cmd = i === 0 ? "M" : "L";

      wpmPath += cmd + x.toFixed(1) + "," + yWpm.toFixed(1) + " ";
      rawPath += cmd + x.toFixed(1) + "," + yRaw.toFixed(1) + " ";
      areaPath += cmd + x.toFixed(1) + "," + yWpm.toFixed(1) + " ";
    }

    const firstX = mapX(points[0].second).toFixed(1);
    const lastX = mapX(points[points.length - 1].second).toFixed(1);
    const baseY = mapY(0).toFixed(1);
    areaPath += "L" + lastX + "," + baseY + " L" + firstX + "," + baseY + " Z";

    svg.appendChild(
      createSvgEl("path", {
        d: areaPath,
        fill: "url(#wpmAreaGrad)"
      })
    );

    svg.appendChild(
      createSvgEl("path", {
        d: rawPath.trim(),
        fill: "none",
        stroke: "#79c0ff",
        "stroke-width": "2",
        "stroke-dasharray": "5 4",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: "0.85"
      })
    );

    svg.appendChild(
      createSvgEl("path", {
        d: wpmPath.trim(),
        fill: "none",
        stroke: "#f5b841",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      })
    );

    const dotStep = Math.max(1, Math.ceil(points.length / 20));
    for (let i = 0; i < points.length; i += dotStep) {
      svg.appendChild(
        createSvgEl("circle", {
          cx: mapX(points[i].second).toFixed(1),
          cy: mapY(points[i].wpm).toFixed(1),
          r: "3",
          fill: "#f5b841"
        })
      );
    }

    container.appendChild(svg);
  }

  app.effects = {
    isReducedMotion: isReducedMotion,
    moveCaret: moveCaret,
    shakeWord: shakeWord,
    animateResultCounters: animateResultCounters,
    launchConfetti: launchConfetti,
    cancelResultAnimations: cancelResultAnimations,
    renderWpmChart: renderWpmChart
  };
})(typeof window !== "undefined" ? window : globalThis);
