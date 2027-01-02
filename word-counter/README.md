# Word & Character Counter

A distraction-free writing pad that counts words, characters (with and without spaces), sentences, lines, and estimated reading time in real time.

## What it does

- **Live statistics:** Updates words, characters with spaces, characters without spaces, sentences, lines, and reading time as you type.
- **Documented counting rules:**
  - **Words:** Sequences of letters or numbers (`\p{L}\p{N}`), keeping contractions (`don't`) and hyphenated words (`well-known`) as a single word. Punctuation-only input returns `0`.
  - **Characters:** Total character length with spaces, and length after stripping all whitespace (`\s`).
  - **Sentences:** Segments split by `.`, `!`, `?`, `…`, or line breaks that contain at least one letter or number.
  - **Lines:** Number of lines split on line breaks (`0` when the editor is empty).
  - **Reading time:** Calculated at 200 words per minute (`0 min` when empty, `< 1 min` under 200 words).
- **Local draft saving:** Saves your text under the scoped `word-counter:draft` `localStorage` key and restores it on reload. Handles blocked storage or corrupted JSON without crashing.
- **Safe Clear & Copy Summary:** Clearing the pad offers an inline **Undo** option, and **Copy Summary** copies a compact one-line stats string with Clipboard API and fallback support.
- **Accessible & responsive:** Labelled form controls, keyboard-friendly buttons with visible focus outlines, debounced screen-reader status announcements, and a layout that fits down to `320px`.

## How to use

1. Open `word-counter/index.html` in any modern web browser.
2. Type or paste text into the editor to see all statistics update live.
3. Click **Copy Summary** to copy your current stats to the clipboard.
4. Click **Clear** to empty the pad (use **Undo** in the status bar if you want it back).

## Concepts practiced

- String parsing and Unicode-aware regular expressions (`\p{L}`, `\p{N}`)
- `input` event handling and debouncing for storage writes and screen-reader updates
- `Intl.NumberFormat` for clean number display
- `navigator.clipboard.writeText()` with a `document.execCommand("copy")` fallback
- Scoped `localStorage` persistence with defensive `try/catch` error handling
- Accessible `aria-live="polite"` status regions and responsive CSS Grid layout

## What I learned

- Separating screen-reader announcements from the live stat cards (and debouncing them) keeps typing smooth for assistive technology users instead of interrupting every keystroke.
- Punctuation-only strings and decimals like `v2.0` can easily trip up naive `.split(" ")` or `.split(".")` counters, so filtering for actual letter/number tokens makes the counts much more reliable.
- Wrapping `localStorage` reads and `JSON.parse` in `try/catch` blocks is essential because browser privacy modes or stale data can otherwise break initialization.

## Credits

Built by [Nihar505](https://github.com/Nihar505) for [Vanilla JS Projects Hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #129).
