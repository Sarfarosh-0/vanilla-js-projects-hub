(function (global) {
  "use strict";

  const STORAGE_KEY = "css-grid-playground:state";
  const MAX_TRACKS = 12;
  const MAX_GAP = 64;
  const MAX_ITEMS = 36;

  const PRESETS = {
    balanced: {
      cols: 3,
      rows: 3,
      colMode: "fr",
      rowMode: "fr",
      customCols: "repeat(3, 1fr)",
      customRows: "repeat(3, 1fr)",
      rowGap: 12,
      colGap: 12,
      justifyItems: "stretch",
      alignItems: "stretch",
      justifyContent: "stretch",
      alignContent: "stretch",
      items: [
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 }
      ]
    },
    "holy-grail": {
      cols: 3,
      rows: 3,
      colMode: "custom",
      rowMode: "custom",
      customCols: "180px 1fr 180px",
      customRows: "64px 1fr 56px",
      rowGap: 12,
      colGap: 12,
      justifyItems: "stretch",
      alignItems: "stretch",
      justifyContent: "stretch",
      alignContent: "stretch",
      items: [
        { colSpan: 3, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 3, rowSpan: 1 }
      ]
    },
    bento: {
      cols: 4,
      rows: 3,
      colMode: "fr",
      rowMode: "minmax",
      customCols: "repeat(4, 1fr)",
      customRows: "repeat(3, minmax(72px, auto))",
      rowGap: 12,
      colGap: 12,
      justifyItems: "stretch",
      alignItems: "stretch",
      justifyContent: "stretch",
      alignContent: "stretch",
      items: [
        { colSpan: 2, rowSpan: 2 },
        { colSpan: 2, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 4, rowSpan: 1 }
      ]
    },
    sidebar: {
      cols: 2,
      rows: 2,
      colMode: "custom",
      rowMode: "fr",
      customCols: "220px 1fr",
      customRows: "repeat(2, 1fr)",
      rowGap: 12,
      colGap: 14,
      justifyItems: "stretch",
      alignItems: "stretch",
      justifyContent: "stretch",
      alignContent: "stretch",
      items: [
        { colSpan: 1, rowSpan: 2 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 }
      ]
    },
    gallery: {
      cols: 3,
      rows: 2,
      colMode: "minmax",
      rowMode: "minmax",
      customCols: "repeat(3, minmax(90px, 1fr))",
      customRows: "repeat(2, minmax(72px, auto))",
      rowGap: 14,
      colGap: 14,
      justifyItems: "stretch",
      alignItems: "stretch",
      justifyContent: "stretch",
      alignContent: "stretch",
      items: [
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 }
      ]
    }
  };

  function clampInt(value, min, max, fallback) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function clonePreset(name) {
    const source = PRESETS[name] || PRESETS.balanced;
    return {
      activePreset: name in PRESETS ? name : "balanced",
      cols: source.cols,
      rows: source.rows,
      colMode: source.colMode,
      rowMode: source.rowMode,
      customCols: source.customCols,
      customRows: source.customRows,
      rowGap: source.rowGap,
      colGap: source.colGap,
      justifyItems: source.justifyItems,
      alignItems: source.alignItems,
      justifyContent: source.justifyContent,
      alignContent: source.alignContent,
      items: source.items.map((item) => ({
        colSpan: item.colSpan,
        rowSpan: item.rowSpan
      })),
      selectedIndex: 0
    };
  }

  function isValidTrackTemplate(prop, value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) return false;
    if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
      return CSS.supports(prop, trimmed);
    }
    return /^[a-z0-9\s(),.%-]+$/i.test(trimmed);
  }

  function loadSavedState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clonePreset("balanced");
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.items)) {
        return clonePreset("balanced");
      }
      const base = clonePreset("balanced");
      base.activePreset = typeof parsed.activePreset === "string" ? parsed.activePreset : "";
      base.cols = clampInt(parsed.cols, 1, MAX_TRACKS, base.cols);
      base.rows = clampInt(parsed.rows, 1, MAX_TRACKS, base.rows);
      base.colMode = ["fr", "auto", "minmax", "custom"].includes(parsed.colMode) ? parsed.colMode : "fr";
      base.rowMode = ["fr", "auto", "minmax", "custom"].includes(parsed.rowMode) ? parsed.rowMode : "fr";
      base.customCols = typeof parsed.customCols === "string" ? parsed.customCols : base.customCols;
      base.customRows = typeof parsed.customRows === "string" ? parsed.customRows : base.customRows;
      base.rowGap = clampInt(parsed.rowGap, 0, MAX_GAP, base.rowGap);
      base.colGap = clampInt(parsed.colGap, 0, MAX_GAP, base.colGap);
      base.justifyItems = parsed.justifyItems || "stretch";
      base.alignItems = parsed.alignItems || "stretch";
      base.justifyContent = parsed.justifyContent || "stretch";
      base.alignContent = parsed.alignContent || "stretch";
      base.items = parsed.items.slice(0, MAX_ITEMS).map((it) => ({
        colSpan: clampInt(it && it.colSpan, 1, MAX_TRACKS, 1),
        rowSpan: clampInt(it && it.rowSpan, 1, MAX_TRACKS, 1)
      }));
      if (base.items.length === 0) {
        base.items = [{ colSpan: 1, rowSpan: 1 }];
      }
      base.selectedIndex = clampInt(parsed.selectedIndex, 0, base.items.length - 1, 0);
      return base;
    } catch {
      return clonePreset("balanced");
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore unavailable or quota-limited storage.
    }
  }

  global.CssGridPlayground = global.CssGridPlayground || {};
  global.CssGridPlayground.grid = {
    MAX_TRACKS,
    MAX_GAP,
    MAX_ITEMS,
    PRESETS,
    clampInt,
    clonePreset,
    isValidTrackTemplate,
    loadSavedState,
    saveState
  };
})(window);
