const ui = {
  keyboard: document.querySelector("#keyboard"),
  combination: document.querySelector("#combination"),
  keyName: document.querySelector("#key-name"),
  keyValue: document.querySelector("#key-value"),
  keyCode: document.querySelector("#key-code"),
  keyboardStatus: document.querySelector("#keyboard-status"),
  resetActive: document.querySelector("#reset-active"),
  modCtrl: document.querySelector("#mod-ctrl"),
  modAlt: document.querySelector("#mod-alt"),
  modShift: document.querySelector("#mod-shift"),
  modMeta: document.querySelector("#mod-meta"),
  form: document.querySelector("#shortcut-form"),
  nameInput: document.querySelector("#shortcut-name"),
  keysInput: document.querySelector("#shortcut-keys"),
  descInput: document.querySelector("#shortcut-description"),
  captureBtn: document.querySelector("#capture-btn"),
  saveBtn: document.querySelector("#save-btn"),
  cancelEditBtn: document.querySelector("#cancel-edit-btn"),
  formStatus: document.querySelector("#form-status"),
  clearSavedBtn: document.querySelector("#clear-saved"),
  searchInput: document.querySelector("#shortcut-search"),
  list: document.querySelector("#shortcut-list")
};

let shortcuts = [];
let editingId = null;
let isCapturing = false;
let capturedEvents = new Map();

const visualizer = new KeyboardVisualizer({
  keyboard: ui.keyboard,
  combination: ui.combination,
  keyName: ui.keyName,
  keyValue: ui.keyValue,
  keyCode: ui.keyCode,
  status: ui.keyboardStatus,
  modifiers: {
    ctrl: ui.modCtrl,
    alt: ui.modAlt,
    shift: ui.modShift,
    meta: ui.modMeta
  }
});

function setStatus(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle("is-error", isError);
}

function createActionButton(label, className, action, id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn ${className}`;
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function renderShortcutList() {
  const matches = filterShortcuts(shortcuts, ui.searchInput.value);
  ui.list.replaceChildren();

  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = shortcuts.length
      ? "No saved shortcuts match your search."
      : "No custom shortcuts saved yet. Capture one above to build your reference list.";
    ui.list.append(empty);
    return;
  }

  matches.forEach((item) => {
    const card = document.createElement("article");
    card.className = "shortcut-card";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const keys = document.createElement("p");
    keys.className = "shortcut-keys";
    keys.textContent = item.keys;
    const desc = document.createElement("p");
    desc.className = "shortcut-desc";
    desc.textContent = item.description || "No description provided.";
    info.append(title, keys, desc);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.append(
      createActionButton("Edit", "btn-secondary", "edit", item.id),
      createActionButton("Delete", "btn-danger", "delete", item.id)
    );

    card.append(info, actions);
    ui.list.append(card);
  });
}

function stopCapture(cancelled = false) {
  isCapturing = false;
  capturedEvents.clear();
  ui.captureBtn.textContent = "Capture keys";
  document.removeEventListener("keydown", onCaptureKeyDown, true);
  document.removeEventListener("keyup", onCaptureKeyUp, true);
  if (cancelled) {
    setStatus(ui.formStatus, "Capture cancelled.");
  }
}

function onCaptureKeyDown(event) {
  if (!isCapturing) return;
  event.preventDefault();
  event.stopPropagation();

  if (event.key === "Escape") {
    ui.keysInput.value = "";
    stopCapture(true);
    return;
  }

  const code = event.code || event.key;
  if (!capturedEvents.has(code)) {
    capturedEvents.set(code, event);
  }
  ui.keysInput.value = buildCombination([...capturedEvents.values()]);
}

function onCaptureKeyUp(event) {
  if (!isCapturing) return;
  event.preventDefault();
  event.stopPropagation();

  if (capturedEvents.size > 0) {
    ui.keysInput.value = buildCombination([...capturedEvents.values()]);
    stopCapture(false);
    setStatus(ui.formStatus, `Captured: ${ui.keysInput.value}`);
  }
}

function startCapture() {
  isCapturing = true;
  capturedEvents.clear();
  ui.keysInput.value = "";
  ui.keysInput.placeholder = "Press your key combination…";
  ui.captureBtn.textContent = "Cancel capture (Esc)";
  document.addEventListener("keydown", onCaptureKeyDown, true);
  document.addEventListener("keyup", onCaptureKeyUp, true);
  setStatus(ui.formStatus, "Capture mode active. Press a key combination and release to record it.");
}

function resetForm() {
  editingId = null;
  stopCapture(false);
  ui.form.reset();
  ui.keysInput.placeholder = "Click Capture keys, then press a combo";
  ui.saveBtn.textContent = "Save shortcut";
  ui.cancelEditBtn.classList.add("hidden");
}

function init() {
  try {
    shortcuts = loadShortcuts();
  } catch (error) {
    shortcuts = [];
    setStatus(ui.formStatus, error.message, true);
  }
  renderShortcutList();
}

ui.resetActive.addEventListener("click", () => visualizer.clear(true));

ui.captureBtn.addEventListener("click", () => {
  if (isCapturing) {
    stopCapture(true);
  } else {
    startCapture();
  }
});

ui.cancelEditBtn.addEventListener("click", () => {
  resetForm();
  setStatus(ui.formStatus, "Edit cancelled.");
});

ui.searchInput.addEventListener("input", renderShortcutList);

ui.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = ui.nameInput.value.trim();
  const keys = ui.keysInput.value.trim();
  const description = ui.descInput.value.trim();

  if (!name || !keys) {
    setStatus(ui.formStatus, "Please enter a shortcut name and capture a key combination.", true);
    return;
  }

  const wasEditing = Boolean(editingId);
  try {
    if (wasEditing) {
      const target = shortcuts.find((item) => item.id === editingId);
      if (!target) throw new Error("The shortcut you are editing no longer exists.");
      target.name = name;
      target.keys = keys;
      target.description = description;
    } else {
      shortcuts.unshift(createShortcut(name, keys, description));
    }
    saveShortcuts(shortcuts);
    resetForm();
    renderShortcutList();
    setStatus(ui.formStatus, wasEditing ? "Shortcut updated." : "Shortcut saved.");
  } catch (error) {
    setStatus(ui.formStatus, error.message, true);
  }
});

ui.list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = shortcuts.find((shortcut) => shortcut.id === button.dataset.id);
  if (!item) return;

  if (button.dataset.action === "delete") {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    shortcuts = shortcuts.filter((shortcut) => shortcut.id !== item.id);
    try {
      saveShortcuts(shortcuts);
      renderShortcutList();
      setStatus(ui.formStatus, "Shortcut deleted.");
    } catch (error) {
      setStatus(ui.formStatus, error.message, true);
    }
    return;
  }

  editingId = item.id;
  ui.nameInput.value = item.name;
  ui.keysInput.value = item.keys;
  ui.descInput.value = item.description;
  ui.saveBtn.textContent = "Update shortcut";
  ui.cancelEditBtn.classList.remove("hidden");
  ui.nameInput.focus();
  setStatus(ui.formStatus, "Editing shortcut. Click Capture keys to change the combination.");
});

ui.clearSavedBtn.addEventListener("click", () => {
  if (!shortcuts.length) {
    setStatus(ui.formStatus, "There are no saved shortcuts to clear.");
    return;
  }
  if (!window.confirm("Clear all saved shortcuts? This cannot be undone.")) return;
  try {
    clearStoredShortcuts();
    shortcuts = [];
    resetForm();
    renderShortcutList();
    setStatus(ui.formStatus, "All saved shortcuts cleared.");
  } catch (error) {
    setStatus(ui.formStatus, error.message, true);
  }
});

init();
