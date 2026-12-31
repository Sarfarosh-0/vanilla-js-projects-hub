# 🚀 Vanilla JS Projects Hub

A curated collection of vanilla JavaScript projects built for beginners and developers to learn, build, and master open-source contributions.

**[Browse the live hub →](https://sarfarosh-0.github.io/vanilla-js-projects-hub/)**

Every project in the hub is pure **HTML5**, **CSS3 / Tailwind**, and **ES6+ JavaScript**—no framework or build step is needed to run it.

---

## 🎯 Purpose of This Hub

1. **Learn by Building**: Explore real-world vanilla JavaScript projects ranging from beginner DOM widgets to intermediate stateful apps.
2. **Learn Open Source**: Practice the complete GitHub open source workflow—forking, branching, coding to specification, submitting PRs, and participating in code reviews.

---

## 🌐 The Hub Website

The gallery site (home, leaderboard, and how-it-works pages) lives in [`web/`](./web) and is built with React Router, Vite, and TypeScript. It is a client-rendered SPA with prerendered HTML routes, deployed under `/vanilla-js-projects-hub/`.

```bash
cd web
npm ci
npm run dev
```

Running `npm run build` inside `web/` writes the prerendered pages to `web/build/client/vanilla-js-projects-hub/`. The GitHub Pages workflow assembles `_site/` from that output, the root `sitemap.xml`/`robots.txt`, and every project folder. Project contributors do not need to install or build `web/` to add a project.

---

## 📂 Projects

<!-- PROJECTS-TABLE-START -->

| Project | Description | Difficulty | Tags |
|:--|:--|:--|:--|
| [Advanced To-Do App](./todo-app/index.html) | Feature-packed to-do app with persistent storage, filter views (All, Active, Completed), and theme switching. | Intermediate | `todo` `localstorage` `filtering` `dark-mode` |
| [Analog Clock](./analog-clock/index.html) | A responsive CSS-based analog clock with dynamically rotating hands and a synchronized digital time display. | Beginner | `analog-clock` `clock` `css` `javascript` `date-time` |
| [Audio Player](./audio-player/index.html) | A custom responsive audio player with playback controls, a seek bar, volume control, and playlist management. | Beginner | `audio-player` `music` `playlist` `media` `javascript` |
| [Basic To-Do App](./basic-todo-app/index.html) | Simple to-do list with task creation, completion toggling, and deletion using direct DOM manipulation. | Beginner | `todo` `dom` `event-listener` `crud` |
| [BMI Calculator](./bmi-calculator/index.html) | Calculate Body Mass Index with unit conversion, category gauge, and auto-reset after inactivity. | Beginner | `calculator` `bmi` `forms` `validation` |
| [Cadence Habit Tracker](./habit-tracker/index.html) | A weekly habit grid and consistency tracker with streaks, goal progress, and localStorage persistence. | Intermediate | `habits` `tracker` `localstorage` `streaks` `goals` |
| [Color Flipper](./color-flipper/index.html) | Switch between preset color themes or generate random hex codes with a single click. | Beginner | `color` `dom` `random` `hex-code` |
| [Counter App](./counter-app/index.html) | Interactive number counter supporting increment, decrement, and reset with dynamic value-based colors. | Beginner | `counter` `state` `dom` `click-events` |
| [Currency Converter](./currency-converter/index.html) | Convert between world currencies using exchange rates from a free public API. | Beginner | `currency` `api` `async-await` `fetch` `javascript` |
| [Dice Roller and Coin Flipper](./dice-roller-coin-flipper/index.html) | An interactive dice roller and coin flipper with smooth CSS animations and result history. | Beginner | `dice` `coin-flipper` `game` `random` `css-animation` |
| [Digital Clock](./digital-clock/index.html) | Clean digital clock displaying the current time with live updates every second. | Beginner | `clock` `date` `setinterval` `time` |
| [Expense Tracker](./expense-tracker/index.html) | Track income and expenses with balance calculations, transaction history, and localStorage persistence. | Intermediate | `finance` `localstorage` `es-modules` `state` |
| [Hangman Game](./hangman/index.html) | A word-guessing Hangman game with an on-screen keyboard and limited wrong guesses. | Intermediate | `game` `hangman` `keyboard` `state` |
| [Login & Signup Form](./login-signup-form/index.html) | Interactive authentication UI featuring tab switching and real-time form validation with regex patterns. | Beginner | `form-validation` `regex` `auth` `tabs` |
| [Memory Match Card Game](./memory-card-game/index.html) | A memory matching game where players flip cards to find eight matching pairs. | Beginner | `game` `memory` `cards` `javascript` `dom-manipulation` |
| [Neon Calculator](./calculator/index.html) | Responsive calculator featuring a dual-line LCD display, expression evaluation, and neon glowing effects. | Beginner | `calculator` `math` `keyboard-events` `tailwind` |
| [Number Guessing Game](./number-guessing-game/index.html) | Guessing game with random number generation, attempt tracking, and high/low feedback hints. | Beginner | `game` `math-random` `conditionals` `inputs` |
| [Pomodoro Focus Timer](./pomodoro-timer/index.html) | A 25/5 Pomodoro timer with start, pause, reset, and auto-switching between work and break sessions. | Beginner | `timer` `dom` `date` `accessibility` `productivity` |
| [Random Color Generator](./random-color-generator/index.html) | Generate random RGB or hex background colors with live interactive controls and code displays. | Beginner | `colors` `random` `rgb` `background` |
| [Random Number Generator](./random-number-generator/index.html) | Draw a number from your own range with a slot-reel lottery animation and saved limits. | Intermediate | `random` `localstorage` `animation` `web-audio` |
| [Rock Paper Scissors](./rock-paper-scissors/index.html) | Classic Rock Paper Scissors game played against a computer with score tracking and round results. | Beginner | `game` `math-random` `state` `dom` |
| [Snake Game](./snake-game/index.html) | A canvas Snake game with keyboard controls, growing food, and a saved best score. | Advanced | `game` `canvas` `keyboard` `collision` |
| [Stopwatch & Lap Timer](./stopwatch/index.html) | A precise stopwatch with lap timing, pause, and reset using timestamps. | Beginner | `stopwatch` `timer` `time` `laps` |
| [Tip Calculator](./tip-calculator/index.html) | Calculate the tip and split the bill per person with preset or custom tip percentages. | Beginner | `calculator` `tip` `forms` `dom` |
| [Typing Speed Test](./typing-speed-test/index.html) | Test your typing speed with timed, word and quote modes, live WPM and a results chart. | Intermediate | `typing` `wpm` `localstorage` `animation` `svg` |
| [Void Runner](./void-runner/index.html) | Neon arcade dodging game with touch controls. Collect green orbs, avoid red squares, and survive as the pace picks up. | Intermediate | `game` `arcade` `neon` `javascript` |
| [Weather App](./weather-app/index.html) | Real-time weather dashboard with OpenWeatherMap API, dynamic weather backgrounds, and hourly forecasts. *(🔑 API key required)* | Intermediate | `weather` `api` `async-await` `fetch` |
| [YouTube Audio Player](./youtube-audio-player/index.html) | Minimal audio-style YouTube link player with thumbnail view, playback controls, and localStorage queue. | Intermediate | `youtube` `audio` `player` `localstorage` `media` |

<!-- PROJECTS-TABLE-END -->

> The project table above and [`sitemap.xml`](./sitemap.xml) are generated from each project's `project.json`. Run `node scripts/build-index.mts` after changing project metadata and commit both files. The hub website reads the same project data during its build.

---

## 🧗 Contribution Ladder

We welcome contributors of all experience levels! You can climb the ladder at your own pace:

- **Level 1 — Quick Fixes**: Fix typos, improve documentation, add accessibility tags, or submit screenshots.
- **Level 2 — Enhancements**: Fix bugs, add responsive touches, or introduce new features to existing projects.
- **Level 3 — New Project**: Build a brand-new vanilla JS project and add it to the hub!

Check out our [Contributing Guide](CONTRIBUTING.md) and [First Contribution Guide](first-contribution.md) to get started!

---

## 🏆 Leaderboard: How Ranking Works

The [leaderboard](https://sarfarosh-0.github.io/vanilla-js-projects-hub/leaderboard/) rewards building projects. Only contributors with at least one authored project in the selected range appear. Rows are ordered by **projects** (descending), then **lines of code** (descending), then **commits** (descending), then **GitHub username A–Z** (case-insensitive).

- **Projects:** A top-level folder with a valid `project.json`. Credit goes only to the `author` field (GitHub usernames are compared case-insensitively; `contributors` is ignored). A project's date is when its `project.json` was first committed; renamed folders keep their original date.
- **Lines of code:** Surviving, non-blank lines from `git blame` in tracked `.js`, `.html`, and `.css` files inside project folders. `*.min.js`, `*.min.css`, and anything under `vendor/` or `lib/` are excluded.
- **Commits:** Non-merge commits touching a current project folder, mapped to GitHub logins through the GitHub API. Bots are excluded, commits without a login are skipped, and `Co-authored-by` lines are ignored.
- **Last 30 days:** Applies the same rules to projects added, commits authored, and surviving lines authored in the last 30 days.
- **Maintainer:** `Sarfarosh-0` is excluded from the ranking and shown separately with the same statistics.

---

## 🚀 Running Projects Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Sarfarosh-0/vanilla-js-projects-hub.git
   cd vanilla-js-projects-hub
   ```
2. Navigate into any project folder and open its `index.html` directly in your browser, or use a local dev server such as VS Code's Live Server.
3. *Note for projects requiring an API key (e.g. Weather App):* Set your key in the project's designated JS placeholder constant before running.

---

## 👥 Contributors

Thanks goes to these wonderful people:

<a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Sarfarosh-0/vanilla-js-projects-hub" alt="Contributors" />
</a>

---

## 📄 License

This repository is licensed under the [MIT License](LICENSE).
