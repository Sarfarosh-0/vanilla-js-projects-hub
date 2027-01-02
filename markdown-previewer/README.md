# Markdown Previewer

An offline, zero-dependency split-pane Markdown editor and live previewer built with pure HTML5, CSS3, and vanilla ES6+ JavaScript.

## Features

- Live split-pane Markdown editing and preview
- Safe DOM rendering using `document.createElement` and `textContent` (no `innerHTML` with user input, no `eval`, no `document.write`)
- Supports headings (`h1`–`h6`), bold, italic, strikethrough, inline code, fenced code blocks, blockquotes, unordered/ordered lists, task lists, validated links (`http`, `https`, `mailto`), horizontal rules, and tables
- Formatting toolbar with quick insert snippets
- Built-in sample templates (Welcome Guide, Project README, Study Notes)
- Live word count, character count, and reading-time estimate
- `.md` file download and clipboard copy
- Light/Dark theme toggle and autosave via scoped `localStorage` (`markdown-previewer:*`)

## Usage

Open `index.html` directly in any modern browser — no build step, server, or external CDN required.

## What I Learned

- Building a clean two-pass Markdown parser (block structure + inline tokens) using pure DOM APIs to eliminate XSS risk without pulling in third-party libraries.
- Handling safe URL validation so non-`http(s)`/`mailto` schemes are rendered as plain text rather than clickable links.
- Managing selection ranges cleanly in a `<textarea>` toolbar and persisting preferences in scoped `localStorage`.

## Credits

Original project built for the Vanilla JS Projects Hub (WOCS 2026).
