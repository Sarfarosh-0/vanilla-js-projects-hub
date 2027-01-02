# CSS Grid Playground

An interactive vanilla HTML5, CSS3, and ES6+ JavaScript playground for visually designing CSS Grid layouts and copying clean, production-ready CSS in real time.

## What it does

- Configures grid rows, columns, custom `grid-template-columns` / `grid-template-rows` track templates, and `row-gap` / `column-gap`.
- Controls container alignment (`justify-items`, `align-items`, `justify-content`, `align-content`).
- Dynamically adds, removes, selects, and resizes grid items with individual `column` and `row` span controls.
- Provides one-click predefined layout presets (`Holy Grail`, `Bento Dashboard`, `Card Gallery`, `Sidebar + Main`, `3x3 Balanced`).
- Generates clean CSS rules in real time, supports one-click Copy to Clipboard, and persists state safely in `localStorage`.

## How to use

1. Open `css-grid-playground/index.html` directly in any modern browser.
2. Choose a predefined preset or adjust **Columns**, **Rows**, **Track Templates**, **Gaps**, and **Alignment** in the left panel.
3. Click **+ Add Item** / **- Remove Item**, or select any item in the live preview (click or keyboard `Tab` + `Enter`) to customize its **Col Span** and **Row Span**.
4. Copy the generated CSS from the **Generated CSS** panel or click **Reset** to restore defaults.

## Concepts practiced

- CSS Grid (`grid-template-columns`, `grid-template-rows`, `gap`, `justify-items`, `align-items`, `justify-content`, `align-content`, `grid-column`, `grid-row`)
- DOM manipulation using safe element creation (`document.createElement`, `textContent`)
- Event handling, input validation, and graceful error reporting
- Clipboard API (`navigator.clipboard.writeText`)
- State management and `localStorage` persistence with prefixed keys

## What I learned

- Validating free-form CSS track definitions with `CSS.supports()` prevents broken previews when users type invalid grid track strings.
- Building dynamic grid item previews with `document.createElement` and `textContent` instead of `innerHTML` avoids injection risks and keeps DOM updates clean and accessible.
- Designing a multi-panel grid playground to collapse smoothly down to a 320px mobile viewport requires responsive layout stacking and generous touch/keyboard focus targets.

## Credits

- Built for [vanilla-js-projects-hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #172).
