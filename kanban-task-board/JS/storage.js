(function (root) {
  "use strict";

  const STORAGE_KEY = "kanban-task-board:tasks";
  const VALID_COLUMNS = new Set(["todo", "in-progress", "done"]);
  const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

  function sanitizeTask(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (typeof raw.id !== "string" || raw.id.trim() === "") return null;
    if (typeof raw.title !== "string" || raw.title.trim() === "") return null;

    const column = VALID_COLUMNS.has(raw.column) ? raw.column : "todo";
    const priority = VALID_PRIORITIES.has(raw.priority) ? raw.priority : "medium";
    const description =
      typeof raw.description === "string" ? raw.description.trim().slice(0, 200) : "";

    return {
      id: raw.id.trim().slice(0, 64),
      title: raw.title.trim().slice(0, 80),
      description,
      priority,
      column,
    };
  }

  function loadTasks(storage) {
    const store = storage || (typeof window !== "undefined" ? window.localStorage : null);
    if (!store) {
      return { tasks: [], warning: "Browser storage is unavailable. Changes apply for this session only." };
    }
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return { tasks: [], warning: "" };
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { tasks: [], warning: "Saved board data was invalid and has been reset." };
      }
      const tasks = parsed.map(sanitizeTask).filter(Boolean);
      return { tasks, warning: "" };
    } catch (_err) {
      return { tasks: [], warning: "Could not read saved tasks from browser storage." };
    }
  }

  function saveTasks(tasks, storage) {
    const store = storage || (typeof window !== "undefined" ? window.localStorage : null);
    if (!store) {
      return { ok: false, warning: "Browser storage is unavailable. Changes apply for this session only." };
    }
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return { ok: true, warning: "" };
    } catch (_err) {
      return { ok: false, warning: "Could not save tasks (storage may be full or blocked)." };
    }
  }

  const api = { STORAGE_KEY, sanitizeTask, loadTasks, saveTasks };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.KanbanStorage = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
