(function (root) {
  "use strict";

  const COLUMNS = ["todo", "in-progress", "done"];
  const PRIORITIES = ["low", "medium", "high"];
  const MAX_TITLE_LEN = 80;
  const MAX_DESC_LEN = 200;

  function makeId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function validateInput(input) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (!title) {
      return { error: "Please enter a task title." };
    }
    if (title.length > MAX_TITLE_LEN) {
      return { error: `Title must be ${MAX_TITLE_LEN} characters or fewer.` };
    }

    const description =
      typeof input.description === "string" ? input.description.trim() : "";
    if (description.length > MAX_DESC_LEN) {
      return { error: `Notes must be ${MAX_DESC_LEN} characters or fewer.` };
    }

    const priority = PRIORITIES.includes(input.priority) ? input.priority : "medium";
    const column = COLUMNS.includes(input.column) ? input.column : "todo";
    return { title, description, priority, column };
  }

  function addTask(tasks, input) {
    const clean = validateInput(input);
    if (clean.error) return { tasks, error: clean.error };
    const task = { id: makeId(), ...clean };
    return { tasks: [...tasks, task], task, error: "" };
  }

  function updateTask(tasks, id, input) {
    const clean = validateInput(input);
    if (clean.error) return { tasks, error: clean.error };
    let found = false;
    const next = tasks.map((task) => {
      if (task.id !== id) return task;
      found = true;
      return { ...task, ...clean };
    });
    if (!found) return { tasks, error: "Task not found." };
    return { tasks: next, error: "" };
  }

  function moveTask(tasks, id, targetColumn) {
    if (!COLUMNS.includes(targetColumn)) {
      return { tasks, error: "Invalid column." };
    }
    let found = false;
    const next = tasks.map((task) => {
      if (task.id !== id) return task;
      found = true;
      return { ...task, column: targetColumn };
    });
    if (!found) return { tasks, error: "Task not found." };
    return { tasks: next, error: "" };
  }

  function deleteTask(tasks, id) {
    return tasks.filter((task) => task.id !== id);
  }

  function clearCompleted(tasks) {
    return tasks.filter((task) => task.column !== "done");
  }

  function getAdjacentColumn(column, direction) {
    const idx = COLUMNS.indexOf(column);
    if (idx === -1) return null;
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= COLUMNS.length) return null;
    return COLUMNS[nextIdx];
  }

  const api = {
    COLUMNS,
    PRIORITIES,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
    clearCompleted,
    getAdjacentColumn,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.KanbanTasks = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
