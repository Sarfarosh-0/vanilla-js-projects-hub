(function (global) {
  "use strict";

  function resolveTracks(count, mode, customValue, kind) {
    if (mode === "auto") {
      return `repeat(${count}, auto)`;
    }
    if (mode === "minmax") {
      return kind === "cols"
        ? `repeat(${count}, minmax(90px, 1fr))`
        : `repeat(${count}, minmax(72px, auto))`;
    }
    if (mode === "custom") {
      return String(customValue || "").trim() || `repeat(${count}, 1fr)`;
    }
    return `repeat(${count}, 1fr)`;
  }

  function generateCss(state) {
    const cols = resolveTracks(state.cols, state.colMode, state.customCols, "cols");
    const rows = resolveTracks(state.rows, state.rowMode, state.customRows, "rows");

    const containerLines = [
      ".grid-container {",
      "  display: grid;",
      `  grid-template-columns: ${cols};`,
      `  grid-template-rows: ${rows};`,
      `  row-gap: ${state.rowGap}px;`,
      `  column-gap: ${state.colGap}px;`
    ];

    if (state.justifyItems !== "stretch") {
      containerLines.push(`  justify-items: ${state.justifyItems};`);
    }
    if (state.alignItems !== "stretch") {
      containerLines.push(`  align-items: ${state.alignItems};`);
    }
    if (state.justifyContent !== "stretch") {
      containerLines.push(`  justify-content: ${state.justifyContent};`);
    }
    if (state.alignContent !== "stretch") {
      containerLines.push(`  align-content: ${state.alignContent};`);
    }
    containerLines.push("}");

    const itemBlocks = [];
    state.items.forEach((item, idx) => {
      const rules = [];
      if (item.colSpan > 1) {
        rules.push(`  grid-column: span ${item.colSpan};`);
      }
      if (item.rowSpan > 1) {
        rules.push(`  grid-row: span ${item.rowSpan};`);
      }
      if (rules.length > 0) {
        itemBlocks.push([`.grid-item-${idx + 1} {`, ...rules, "}"].join("\n"));
      }
    });

    return {
      cols,
      rows,
      cssText: itemBlocks.length > 0
        ? `${containerLines.join("\n")}\n\n${itemBlocks.join("\n\n")}`
        : containerLines.join("\n")
    };
  }

  global.CssGridPlayground = global.CssGridPlayground || {};
  global.CssGridPlayground.generator = {
    resolveTracks,
    generateCss
  };
})(window);
