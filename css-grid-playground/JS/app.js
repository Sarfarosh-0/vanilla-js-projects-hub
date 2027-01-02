(function (global) {
  "use strict";

  const { grid, generator } = global.CssGridPlayground;
  let state = grid.loadSavedState();

  const el = {
    presetButtons: document.getElementById("preset-buttons"),
    btnReset: document.getElementById("btn-reset"),
    inputCols: document.getElementById("input-cols"),
    inputRows: document.getElementById("input-rows"),
    selectColMode: document.getElementById("select-col-mode"),
    selectRowMode: document.getElementById("select-row-mode"),
    customColsWrap: document.getElementById("custom-cols-wrap"),
    customRowsWrap: document.getElementById("custom-rows-wrap"),
    inputCustomCols: document.getElementById("input-custom-cols"),
    inputCustomRows: document.getElementById("input-custom-rows"),
    inputRowGap: document.getElementById("input-row-gap"),
    inputColGap: document.getElementById("input-col-gap"),
    selectJustifyItems: document.getElementById("select-justify-items"),
    selectAlignItems: document.getElementById("select-align-items"),
    selectJustifyContent: document.getElementById("select-justify-content"),
    selectAlignContent: document.getElementById("select-align-content"),
    btnAddItem: document.getElementById("btn-add-item"),
    btnRemoveItem: document.getElementById("btn-remove-item"),
    selectedItemLabel: document.getElementById("selected-item-label"),
    inputItemColSpan: document.getElementById("input-item-col-span"),
    inputItemRowSpan: document.getElementById("input-item-row-span"),
    errorBanner: document.getElementById("error-banner"),
    gridMeta: document.getElementById("grid-meta"),
    gridPreview: document.getElementById("grid-preview"),
    cssOutput: document.getElementById("css-output"),
    btnCopyCss: document.getElementById("btn-copy-css"),
    copyStatus: document.getElementById("copy-status")
  };

  function showError(message) {
    if (!message) {
      el.errorBanner.hidden = true;
      el.errorBanner.textContent = "";
      return;
    }
    el.errorBanner.textContent = message;
    el.errorBanner.hidden = false;
  }

  function syncControlsFromState() {
    el.inputCols.value = String(state.cols);
    el.inputRows.value = String(state.rows);
    el.selectColMode.value = state.colMode;
    el.selectRowMode.value = state.rowMode;
    el.customColsWrap.hidden = state.colMode !== "custom";
    el.customRowsWrap.hidden = state.rowMode !== "custom";
    el.inputCustomCols.value = state.customCols;
    el.inputCustomRows.value = state.customRows;
    el.inputRowGap.value = String(state.rowGap);
    el.inputColGap.value = String(state.colGap);
    el.selectJustifyItems.value = state.justifyItems;
    el.selectAlignItems.value = state.alignItems;
    el.selectJustifyContent.value = state.justifyContent;
    el.selectAlignContent.value = state.alignContent;

    const selected = state.items[state.selectedIndex] || state.items[0];
    el.selectedItemLabel.textContent = `Selected: Item ${state.selectedIndex + 1} of ${state.items.length}`;
    el.inputItemColSpan.value = String(selected ? selected.colSpan : 1);
    el.inputItemRowSpan.value = String(selected ? selected.rowSpan : 1);
    el.btnRemoveItem.disabled = state.items.length <= 1;

    el.presetButtons.querySelectorAll("button[data-preset]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.preset === state.activePreset ? "true" : "false");
    });
  }

  function renderPreviewAndCss() {
    const generated = generator.generateCss(state);
    const colsValid = state.colMode !== "custom" || grid.isValidTrackTemplate("grid-template-columns", generated.cols);
    const rowsValid = state.rowMode !== "custom" || grid.isValidTrackTemplate("grid-template-rows", generated.rows);

    if (!colsValid) {
      showError("Invalid grid-template-columns value. Example: 200px 1fr 2fr");
    } else if (!rowsValid) {
      showError("Invalid grid-template-rows value. Example: 80px 1fr 60px");
    } else {
      showError("");
    }

    el.gridPreview.style.gridTemplateColumns = colsValid ? generated.cols : `repeat(${state.cols}, 1fr)`;
    el.gridPreview.style.gridTemplateRows = rowsValid ? generated.rows : `repeat(${state.rows}, 1fr)`;
    el.gridPreview.style.rowGap = `${state.rowGap}px`;
    el.gridPreview.style.columnGap = `${state.colGap}px`;
    el.gridPreview.style.justifyItems = state.justifyItems;
    el.gridPreview.style.alignItems = state.alignItems;
    el.gridPreview.style.justifyContent = state.justifyContent;
    el.gridPreview.style.alignContent = state.alignContent;

    el.gridPreview.replaceChildren();
    state.items.forEach((item, idx) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = idx === state.selectedIndex ? "grid-item is-selected" : "grid-item";
      cell.setAttribute("aria-pressed", idx === state.selectedIndex ? "true" : "false");
      cell.style.gridColumn = item.colSpan > 1 ? `span ${item.colSpan}` : "auto";
      cell.style.gridRow = item.rowSpan > 1 ? `span ${item.rowSpan}` : "auto";

      const title = document.createElement("span");
      title.textContent = `Item ${idx + 1}`;
      cell.appendChild(title);

      if (item.colSpan > 1 || item.rowSpan > 1) {
        const meta = document.createElement("span");
        meta.className = "grid-item-sub";
        meta.textContent = `${item.colSpan}c × ${item.rowSpan}r`;
        cell.appendChild(meta);
      }

      cell.addEventListener("click", () => {
        state.selectedIndex = idx;
        update();
      });

      el.gridPreview.appendChild(cell);
    });

    el.gridMeta.textContent = `${state.cols} cols × ${state.rows} rows · ${state.items.length} items`;
    el.cssOutput.textContent = generated.cssText;
  }

  function update() {
    syncControlsFromState();
    renderPreviewAndCss();
    grid.saveState(state);
  }

  function attachEvents() {
    el.presetButtons.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-preset]");
      if (!button) return;
      state = grid.clonePreset(button.dataset.preset);
      update();
    });

    el.btnReset.addEventListener("click", () => {
      state = grid.clonePreset("balanced");
      el.copyStatus.textContent = "";
      update();
    });

    el.inputCols.addEventListener("input", () => {
      state.activePreset = "";
      state.cols = grid.clampInt(el.inputCols.value, 1, grid.MAX_TRACKS, state.cols);
      update();
    });

    el.inputRows.addEventListener("input", () => {
      state.activePreset = "";
      state.rows = grid.clampInt(el.inputRows.value, 1, grid.MAX_TRACKS, state.rows);
      update();
    });

    el.selectColMode.addEventListener("change", () => {
      state.activePreset = "";
      state.colMode = el.selectColMode.value;
      update();
    });

    el.selectRowMode.addEventListener("change", () => {
      state.activePreset = "";
      state.rowMode = el.selectRowMode.value;
      update();
    });

    el.inputCustomCols.addEventListener("input", () => {
      state.activePreset = "";
      state.customCols = el.inputCustomCols.value;
      renderPreviewAndCss();
      grid.saveState(state);
    });

    el.inputCustomRows.addEventListener("input", () => {
      state.activePreset = "";
      state.customRows = el.inputCustomRows.value;
      renderPreviewAndCss();
      grid.saveState(state);
    });

    el.inputRowGap.addEventListener("input", () => {
      state.activePreset = "";
      state.rowGap = grid.clampInt(el.inputRowGap.value, 0, grid.MAX_GAP, 0);
      update();
    });

    el.inputColGap.addEventListener("input", () => {
      state.activePreset = "";
      state.colGap = grid.clampInt(el.inputColGap.value, 0, grid.MAX_GAP, 0);
      update();
    });

    el.selectJustifyItems.addEventListener("change", () => {
      state.activePreset = "";
      state.justifyItems = el.selectJustifyItems.value;
      update();
    });

    el.selectAlignItems.addEventListener("change", () => {
      state.activePreset = "";
      state.alignItems = el.selectAlignItems.value;
      update();
    });

    el.selectJustifyContent.addEventListener("change", () => {
      state.activePreset = "";
      state.justifyContent = el.selectJustifyContent.value;
      update();
    });

    el.selectAlignContent.addEventListener("change", () => {
      state.activePreset = "";
      state.alignContent = el.selectAlignContent.value;
      update();
    });

    el.btnAddItem.addEventListener("click", () => {
      if (state.items.length >= grid.MAX_ITEMS) {
        showError(`Maximum ${grid.MAX_ITEMS} grid items supported.`);
        return;
      }
      state.activePreset = "";
      state.items.push({ colSpan: 1, rowSpan: 1 });
      state.selectedIndex = state.items.length - 1;
      update();
    });

    el.btnRemoveItem.addEventListener("click", () => {
      if (state.items.length <= 1) return;
      state.activePreset = "";
      state.items.splice(state.selectedIndex, 1);
      state.selectedIndex = Math.min(state.selectedIndex, state.items.length - 1);
      update();
    });

    el.inputItemColSpan.addEventListener("input", () => {
      const selected = state.items[state.selectedIndex];
      if (!selected) return;
      state.activePreset = "";
      selected.colSpan = grid.clampInt(el.inputItemColSpan.value, 1, grid.MAX_TRACKS, 1);
      update();
    });

    el.inputItemRowSpan.addEventListener("input", () => {
      const selected = state.items[state.selectedIndex];
      if (!selected) return;
      state.activePreset = "";
      selected.rowSpan = grid.clampInt(el.inputItemRowSpan.value, 1, grid.MAX_TRACKS, 1);
      update();
    });

    el.btnCopyCss.addEventListener("click", async () => {
      const css = el.cssOutput.textContent || "";
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(css);
        } else {
          const area = document.createElement("textarea");
          area.value = css;
          area.setAttribute("readonly", "");
          area.style.position = "absolute";
          area.style.left = "-9999px";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        el.copyStatus.textContent = "Copied!";
      } catch {
        showError("Could not copy to clipboard automatically. Please select and copy the CSS.");
      }
    });
  }

  attachEvents();
  update();
})(window);
