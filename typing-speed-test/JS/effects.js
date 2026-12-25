(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});
  const SVG_NS = "http://www.w3.org/2000/svg";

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
    const height = 220;
    const padLeft = 44;
    const padRight = 18;
    const padTop = 16;
    const padBottom = 30;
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
        "font-size": "11",
        "font-family": "var(--font-mono)"
      });
      label.textContent = String(value);
      svg.appendChild(label);
    }

    const xTicks = Math.min(6, points.length);
    for (let t = 0; t < xTicks; t++) {
      const ratio = xTicks === 1 ? 0 : t / (xTicks - 1);
      const secVal = Math.round(minX + ratio * xSpan);
      const x = mapX(secVal);
      const xLabel = createSvgEl("text", {
        x: x.toFixed(1),
        y: height - 8,
        "text-anchor": "middle",
        fill: "#a1abbe",
        "font-size": "11",
        "font-family": "var(--font-mono)"
      });
      xLabel.textContent = String(secVal) + "s";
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
    renderWpmChart: renderWpmChart
  };
})(typeof window !== "undefined" ? window : globalThis);
