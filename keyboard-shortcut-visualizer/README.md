# Keyboard Shortcut Visualizer

An interactive browser utility that detects key presses, highlights keys on a visual keyboard, shows modifier combinations and key metadata, and lets you save a personal shortcut reference list.

## What it does

- Displays a responsive visual keyboard layout (horizontally scrollable on small screens down to 320px).
- Listens for `keydown` and `keyup` events and highlights currently pressed keys in real time.
- Displays key name, `event.key`, and `event.code` information.
- Detects modifier keys (`Ctrl`, `Alt`, `Shift`, `Meta`) and formats combinations like `Control + C`.
- Lets users explicitly capture, save, edit, delete, search, and clear custom shortcuts.
- Persists shortcuts in `localStorage` under the prefixed key `keyboard-shortcut-visualizer:shortcuts`.
- Clears stuck active keys automatically on `window.blur` and `visibilitychange`, plus provides a manual reset button.
- Leaves normal browser and OS shortcuts untouched outside explicit capture mode.

## How to use

1. Open `index.html` directly in any modern browser (no build step or server required).
2. Press any key or combination to see it highlighted on the keyboard and inspect its details.
3. Click **Reset active keys** if you want to clear the live highlight state manually.
4. To save a custom shortcut, enter a name, click **Capture keys**, press and release your combination (press `Esc` to cancel), and click **Save shortcut**.
5. Use the search bar to filter saved shortcuts, or click **Edit**, **Delete**, or **Clear all saved** to manage your list.

## Concepts practiced

KeyboardEvent API, `keydown`, `keyup`, event handling, event delegation, DOM manipulation, arrays, objects, `localStorage`, error handling, and accessibility.

## What I learned

- Opening `index.html` directly over `file://` blocks ES module imports in browsers, so using ordered `defer` scripts keeps the app working everywhere with zero setup.
- Separating `event.key` (semantic value) from `event.code` (physical key location) makes visual highlighting much more reliable across keyboard layouts.
- Handling `blur` and `visibilitychange` prevents stuck modifier or key highlights when focus leaves the tab.
- Explicit capture mode avoids interfering with normal browser and operating-system shortcuts.

## Credits

Built for the Vanilla JS Projects Hub with plain HTML5, CSS3, and ES6+ JavaScript (no external libraries or CDNs).
