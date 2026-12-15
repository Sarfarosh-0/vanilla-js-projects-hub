# Cadence — Weekly Habit Grid & Consistency Tracker

A clean, responsive weekly habit tracker built with pure HTML5, CSS3, and vanilla JavaScript (ES6+). Track daily check-ins across a Monday–Sunday grid, monitor weekly goal progress and active streaks, inspect daily momentum, and store everything locally in the browser.

## Features

- **Weekly Habit Matrix**: Check off daily habits across a 7-day Monday–Sunday grid with a highlighted current day column and daily completion totals.
- **Week Navigation**: Step backward or forward through weeks with arrow controls, jump back to the current week in one click, or swipe left/right on touch devices.
- **Custom Habits & Goals**: Create habits with a custom name, weekly frequency target (`1d/wk` to `7d/wk`), and accent color, and edit or delete them anytime via a native `<dialog>` modal.
- **Live Progress & Streaks**: View overall weekly completion percentage, goals hit, today's check-in ratio, interactive daily momentum bars, and consecutive-day streaks.
- **Responsive Design**: Automatically adapts between a full desktop table and a touch-friendly mobile card layout.
- **Scoped Local Persistence**: Saves habits and completions automatically to `localStorage` under the `habit-tracker:data` key.

## Tech Stack

- **HTML5** (semantic landmarks, accessible labels, ARIA live states, native `<dialog>`)
- **CSS3** (custom properties, CSS Grid, Flexbox, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (zero frameworks, zero external CDNs, zero build steps)

## Project Structure

```text
habit-tracker/
├── index.html    # App shell, summary cards, composer form, grid, and edit modal
├── styles.css    # Layout, theming tokens, responsive table/card styles
├── app.js        # State management, date utilities, rendering, and localStorage sync
├── project.json  # Project metadata for vanilla-js-projects-hub
└── README.md     # Documentation and learnings
```

## Getting Started

Open `index.html` directly in any modern web browser—no installation, server, or build step required.

## What I Learned

- **Local-timezone-safe date math**: Computing Monday-aligned week ranges and `YYYY-MM-DD` date keys from local `Date` components avoids off-by-one day bugs caused by UTC conversions (`toISOString()`).
- **Accessible dual-layout rendering**: Keeping desktop table cells and mobile card buttons synchronized from a single state model while preserving `aria-pressed`, `aria-label`, and `role="progressbar"` attributes.
- **Native `<dialog>` and touch ergonomics**: Using the browser's built-in modal API (`showModal()` / `close()`) alongside horizontal swipe thresholds (`touchstart` / `touchend`) without external UI libraries.
- **Safe DOM updates & scoped storage**: Rendering user-provided habit names strictly with `textContent` to prevent XSS and prefixing `localStorage` keys cleanly per project.

## Credits

Original vanilla JavaScript project created for `vanilla-js-projects-hub`. Built without third-party libraries, frameworks, or external assets.
