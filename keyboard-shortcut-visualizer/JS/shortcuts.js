const SHORTCUTS_STORAGE_KEY = "keyboard-shortcut-visualizer:shortcuts";

function isValidShortcut(item) {
  return (
    item &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.keys === "string" &&
    typeof item.description === "string"
  );
}

function loadShortcuts() {
  try {
    const raw = localStorage.getItem(SHORTCUTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidShortcut) : [];
  } catch (error) {
    throw new Error("Could not read saved shortcuts. Browser storage may be blocked or invalid.");
  }
}

function saveShortcuts(shortcuts) {
  try {
    localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(shortcuts));
  } catch (error) {
    throw new Error("Could not save shortcuts. Browser storage may be blocked or full.");
  }
}

function clearStoredShortcuts() {
  try {
    localStorage.removeItem(SHORTCUTS_STORAGE_KEY);
  } catch (error) {
    throw new Error("Could not clear saved shortcuts. Browser storage may be blocked.");
  }
}

function createShortcut(name, keys, description) {
  const id =
    globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return {
    id,
    name: name.trim(),
    keys: keys.trim(),
    description: description.trim(),
    createdAt: new Date().toISOString()
  };
}

function filterShortcuts(shortcuts, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return shortcuts;
  return shortcuts.filter(
    (item) =>
      item.name.toLowerCase().includes(needle) ||
      item.keys.toLowerCase().includes(needle) ||
      item.description.toLowerCase().includes(needle)
  );
}
