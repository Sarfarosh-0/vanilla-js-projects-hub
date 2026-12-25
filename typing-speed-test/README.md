# Typing Speed Test

A dark-themed vanilla JavaScript typing speed test featuring Time, Words, and Quote modes, live WPM and accuracy tracking, an SVG results chart, and persistent personal bests.

## What it does
- Supports **Time** (15s, 30s, 60s with continuous word generation), **Words** (25, 50, 100), and **Quote** (25 local public-domain quotes) modes.
- Offers **Easy** (lowercase), **Medium** (capitals and punctuation), and **Hard** (capitals, punctuation, and numbers) difficulties for Time and Words modes.
- Models each session across explicit `idle`, `running`, and `finished` states using `performance.now()` starting on the first keystroke.
- Handles `input` events for desktop and mobile keyboards, blocks paste and drop actions, lets Backspace fix mistakes while still counting them against accuracy, and keeps the active line visible as text scrolls.
- Displays live WPM, accuracy, and remaining time or words, then renders final WPM, raw WPM, accuracy, character counts, a per-second SVG WPM chart with text summary, and an `aria-live="polite"` final announcement.
- Persists the last 20 test results and best WPM per mode, length, and difficulty (plus one overall Quote best) in scoped `localStorage` (`typing-speed-test:*`) with fallback defaults on missing, corrupt, or blocked storage, and a Clear button.
- Animates caret gliding, error shake, result count-up, and new-best canvas confetti with `requestAnimationFrame` using `transform` and `opacity`, and disables those animations when `prefers-reduced-motion: reduce` is enabled.

## How to use
1. Open `index.html` directly in any modern web browser.
2. Choose a mode (`Time`, `Words`, or `Quote`), along with length and difficulty when applicable.
3. Click the typing area and start typing to begin the timer automatically.
4. Press `Backspace` to correct mistakes, `Tab` to focus **Restart**, or `Esc` to restart at any time.
5. View your WPM chart, summary, and saved history after finishing, or click **Clear** to reset stored scores.

## Concepts practiced
- Explicit state machine modeling (`idle`, `running`, `finished`) and high-resolution timing (`performance.now()`)
- Modular classic `<script>` architecture (`words.js`, `stats.js`, `storage.js`, `effects.js`, `main.js`) with pure calculation separation
- Mobile-friendly `input` event diffing with paste/drop prevention and keyboard shortcuts
- Dynamic SVG chart generation using `document.createElementNS` and safe `textContent` updates
- `requestAnimationFrame` animations (`transform`, `opacity`, `<canvas>` confetti) with `prefers-reduced-motion` support
- Defensive `localStorage` validation and accessible `aria-live="polite"` announcements

## What I learned
TODO: Add your personal notes and key takeaways from building or reviewing this project.

## Credits
Built by [sarfarosh-0](https://github.com/sarfarosh-0) with AI assistance.
