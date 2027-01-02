# Kanban Task Board

## What it does
A lightweight, dependency-free Kanban board for organizing tasks across **To Do**, **In Progress**, and **Done** columns.

- Create, edit, and delete tasks with title, optional notes, priority (**Low**, **Medium**, **High**), and target column.
- Move tasks between columns using **drag-and-drop** or **keyboard-accessible move buttons** (`←` / `→`).
- Live task counts for every column and friendly empty states when a column has no tasks.
- **Clear Completed** button removes all tasks in the **Done** column at once.
- Persists board state safely under `localStorage` key `kanban-task-board:tasks` (with graceful in-memory fallback if storage is unavailable or blocked).

## How to use
1. Open `index.html` in any modern web browser (no build step or server required).
2. Enter a task title (required), optional notes, priority, and column, then click **Add Task**.
3. Drag any task card into another column, or use its **←** / **→** buttons for keyboard/touch navigation.
4. Click **Edit** to update a task in the form, or **Delete** to remove it.
5. Click **Clear Completed** in the header to remove all **Done** tasks.

## Concepts practiced
- Semantic HTML5 and accessible ARIA labels / live status announcements.
- HTML Drag and Drop API (`dragstart`, `dragover`, `dragleave`, `drop`, `dragend`).
- Safe DOM rendering using `document.createElement` and `textContent` (no `innerHTML`).
- Namespaced `localStorage` persistence with validation and error handling.
- Pure CRUD state module separated from UI wiring and storage logic.
- Responsive CSS Grid layout supporting screens down to `320px`.

## What I learned
- Separating state management (`JS/tasks.js`), storage (`JS/storage.js`), and DOM rendering (`JS/app.js`) makes pure logic easy to test with Node and keeps UI event handlers concise.
- Providing button-based move controls alongside drag-and-drop ensures the board stays usable on keyboards and narrow touch screens.
- Sanitizing persisted `localStorage` entries on load prevents corrupted or manually edited data from breaking rendering.

## Credits
Built by [@mananjain04](https://github.com/mananjain04) for [Vanilla JS Projects Hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub). No external libraries or CDN assets are used.
