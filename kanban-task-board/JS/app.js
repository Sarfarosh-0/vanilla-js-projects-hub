(function () {
  "use strict";

  const storage = window.KanbanStorage;
  const tasksApi = window.KanbanTasks;

  const COLUMN_LABELS = {
    todo: "To Do",
    "in-progress": "In Progress",
    done: "Done",
  };

  const form = document.getElementById("task-form");
  const idInput = document.getElementById("task-id");
  const titleInput = document.getElementById("task-title");
  const descInput = document.getElementById("task-desc");
  const priorityInput = document.getElementById("task-priority");
  const columnInput = document.getElementById("task-column");
  const submitBtn = document.getElementById("submit-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");
  const formMessage = document.getElementById("form-message");
  const storageWarning = document.getElementById("storage-warning");
  const clearDoneBtn = document.getElementById("clear-done-btn");

  const loaded = storage.loadTasks();
  let tasks = loaded.tasks;
  let draggedTaskId = null;

  function setWarning(text) {
    storageWarning.textContent = text;
    storageWarning.hidden = !text;
  }

  function setFormMessage(text, isError) {
    formMessage.textContent = text;
    formMessage.classList.toggle("is-error", Boolean(isError));
  }

  function resetForm() {
    idInput.value = "";
    form.reset();
    priorityInput.value = "medium";
    columnInput.value = "todo";
    submitBtn.textContent = "Add Task";
    cancelEditBtn.hidden = true;
  }

  function persist() {
    const res = storage.saveTasks(tasks);
    setWarning(res.warning);
  }

  function startEdit(task) {
    idInput.value = task.id;
    titleInput.value = task.title;
    descInput.value = task.description;
    priorityInput.value = task.priority;
    columnInput.value = task.column;
    submitBtn.textContent = "Save Changes";
    cancelEditBtn.hidden = false;
    setFormMessage(`Editing "${task.title}"`, false);
    titleInput.focus();
  }

  function createActionButton(label, ariaLabel, className, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = className;
    btn.textContent = label;
    btn.setAttribute("aria-label", ariaLabel);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function createTaskCard(task) {
    const li = document.createElement("li");
    li.className = "task-card";
    li.draggable = true;
    li.dataset.taskId = task.id;
    li.tabIndex = 0;

    li.addEventListener("dragstart", (event) => {
      draggedTaskId = task.id;
      li.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
      }
    });

    li.addEventListener("dragend", () => {
      draggedTaskId = null;
      li.classList.remove("is-dragging");
      document
        .querySelectorAll(".column.is-drag-over")
        .forEach((col) => col.classList.remove("is-drag-over"));
    });

    const top = document.createElement("div");
    top.className = "task-top";

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;

    const badge = document.createElement("span");
    badge.className = `priority-badge priority-${task.priority}`;
    badge.textContent = task.priority;

    top.append(title, badge);
    li.appendChild(top);

    if (task.description) {
      const desc = document.createElement("p");
      desc.className = "task-desc";
      desc.textContent = task.description;
      li.appendChild(desc);
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const prevCol = tasksApi.getAdjacentColumn(task.column, -1);
    if (prevCol) {
      actions.appendChild(
        createActionButton(
          "←",
          `Move ${task.title} to ${COLUMN_LABELS[prevCol]}`,
          "btn btn-secondary btn-small",
          () => {
            const res = tasksApi.moveTask(tasks, task.id, prevCol);
            if (!res.error) {
              tasks = res.tasks;
              persist();
              render();
              setFormMessage(`Moved "${task.title}" to ${COLUMN_LABELS[prevCol]}.`, false);
            }
          }
        )
      );
    }

    const nextCol = tasksApi.getAdjacentColumn(task.column, 1);
    if (nextCol) {
      actions.appendChild(
        createActionButton(
          "→",
          `Move ${task.title} to ${COLUMN_LABELS[nextCol]}`,
          "btn btn-secondary btn-small",
          () => {
            const res = tasksApi.moveTask(tasks, task.id, nextCol);
            if (!res.error) {
              tasks = res.tasks;
              persist();
              render();
              setFormMessage(`Moved "${task.title}" to ${COLUMN_LABELS[nextCol]}.`, false);
            }
          }
        )
      );
    }

    actions.appendChild(
      createActionButton(
        "Edit",
        `Edit ${task.title}`,
        "btn btn-secondary btn-small",
        () => startEdit(task)
      )
    );

    actions.appendChild(
      createActionButton(
        "Delete",
        `Delete ${task.title}`,
        "btn btn-danger-outline btn-small",
        () => {
          tasks = tasksApi.deleteTask(tasks, task.id);
          if (idInput.value === task.id) resetForm();
          persist();
          render();
          setFormMessage(`Deleted "${task.title}".`, false);
        }
      )
    );

    li.appendChild(actions);
    return li;
  }

  function render() {
    let doneCount = 0;

    for (const column of tasksApi.COLUMNS) {
      const listEl = document.getElementById(`list-${column}`);
      const countEl = document.getElementById(`count-${column}`);
      const colTasks = tasks.filter((t) => t.column === column);

      if (column === "done") doneCount = colTasks.length;

      listEl.textContent = "";
      countEl.textContent = String(colTasks.length);
      countEl.setAttribute(
        "aria-label",
        `${colTasks.length} ${colTasks.length === 1 ? "task" : "tasks"} in ${COLUMN_LABELS[column]}`
      );

      if (colTasks.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-state";
        empty.textContent = `No tasks in ${COLUMN_LABELS[column]} yet.`;
        listEl.appendChild(empty);
      } else {
        for (const task of colTasks) {
          listEl.appendChild(createTaskCard(task));
        }
      }
    }

    clearDoneBtn.disabled = doneCount === 0;
  }

  function setupDropZones() {
    document.querySelectorAll(".column").forEach((colEl) => {
      const targetColumn = colEl.dataset.column;

      colEl.addEventListener("dragover", (event) => {
        event.preventDefault();
        colEl.classList.add("is-drag-over");
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      });

      colEl.addEventListener("dragleave", (event) => {
        if (!colEl.contains(event.relatedTarget)) {
          colEl.classList.remove("is-drag-over");
        }
      });

      colEl.addEventListener("drop", (event) => {
        event.preventDefault();
        colEl.classList.remove("is-drag-over");
        const transferredId = event.dataTransfer
          ? event.dataTransfer.getData("text/plain")
          : "";
        const id = transferredId || draggedTaskId;
        if (!id) return;

        const res = tasksApi.moveTask(tasks, id, targetColumn);
        if (!res.error) {
          tasks = res.tasks;
          persist();
          render();
          setFormMessage(`Task moved to ${COLUMN_LABELS[targetColumn]}.`, false);
        }
      });
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = {
      title: titleInput.value,
      description: descInput.value,
      priority: priorityInput.value,
      column: columnInput.value,
    };

    const editingId = idInput.value;
    if (editingId) {
      const res = tasksApi.updateTask(tasks, editingId, payload);
      if (res.error) {
        setFormMessage(res.error, true);
        titleInput.focus();
        return;
      }
      tasks = res.tasks;
      resetForm();
      setFormMessage("Task updated.", false);
    } else {
      const res = tasksApi.addTask(tasks, payload);
      if (res.error) {
        setFormMessage(res.error, true);
        titleInput.focus();
        return;
      }
      tasks = res.tasks;
      resetForm();
      setFormMessage("Task added.", false);
    }

    persist();
    render();
  });

  cancelEditBtn.addEventListener("click", () => {
    resetForm();
    setFormMessage("Edit cancelled.", false);
  });

  clearDoneBtn.addEventListener("click", () => {
    const before = tasks.length;
    tasks = tasksApi.clearCompleted(tasks);
    const removed = before - tasks.length;
    if (removed > 0) {
      if (idInput.value && !tasks.some((t) => t.id === idInput.value)) {
        resetForm();
      }
      persist();
      render();
      setFormMessage(
        `Cleared ${removed} completed ${removed === 1 ? "task" : "tasks"}.`,
        false
      );
    }
  });

  setWarning(loaded.warning);
  setupDropZones();
  render();
})();
