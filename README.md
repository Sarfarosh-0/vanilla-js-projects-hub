<h1 align="center">Vanilla JS Projects Hub</h1>

<p align="center">
  An open-source collection of vanilla JavaScript projects that run directly in the browser.<br />
  Explore the gallery, open any project to learn from its code, and contribute your own.<br />
  <br />
  <a href="https://sarfarosh-0.github.io/vanilla-js-projects-hub/">
    <img src="https://img.shields.io/badge/Live_Site-Visit_the_Hub-4F46E5?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=1F2937" alt="Visit the Vanilla JS Projects Hub live site" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/stargazers"><img src="https://img.shields.io/github/stars/Sarfarosh-0/vanilla-js-projects-hub?style=for-the-badge&logo=github&logoColor=white&label=Stars&color=F59E0B&labelColor=1F2937" alt="GitHub stars for Vanilla JS Projects Hub" /></a>
  <a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/forks"><img src="https://img.shields.io/github/forks/Sarfarosh-0/vanilla-js-projects-hub?style=for-the-badge&logo=git&logoColor=white&label=Forks&color=2563EB&labelColor=1F2937" alt="Forks" /></a>
  <a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/graphs/contributors"><img src="https://img.shields.io/github/contributors/Sarfarosh-0/vanilla-js-projects-hub?style=for-the-badge&logo=github&label=Contributors&color=059669&labelColor=1F2937" alt="Contributors" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/Sarfarosh-0/vanilla-js-projects-hub?style=for-the-badge&logo=opensourceinitiative&logoColor=white&label=License&color=7C3AED&labelColor=1F2937" alt="MIT License" /></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-Welcome-4F46E5?style=for-the-badge&logo=git&logoColor=white&labelColor=1F2937" alt="Pull requests welcome" /></a>
</p>

<p align="center">
  <img src="assets/screenshots/Vanilla-JS-Project-Hub.gif" alt="Animated scroll through the Vanilla JS Projects Hub home page, showing the hero, navigation, project gallery, and footer" width="800" />
</p>

<details>
<summary><strong>Table of Contents</strong></summary>

- [What is this?](#what-is-this)
- [Features](#features)
- [Leaderboard](#leaderboard)
- [How It Works](#how-it-works)
- [Projects](#projects)
- [Tech Stack](#tech-stack)
- [Running Locally](#running-locally)
- [Contributing](#contributing)
- [Contributors](#contributors)
- [Maintainer](#maintainer)
- [License](#license)

</details>

---

## What is this?

Vanilla JS Projects Hub is a curated collection of self-contained browser projects and a gallery site that showcases them. Each project folder is built with **HTML5**, **CSS3**, and **ES6+ JavaScript**—no JavaScript framework and no build step—so you can open its `index.html` and start reading or experimenting immediately. The gallery in [`web/`](./web) is a separate React + Vite application that indexes the projects, tracks contributors, and explains the contribution workflow.

### Start here

- **Want to learn or build?** [Browse the live hub](https://sarfarosh-0.github.io/vanilla-js-projects-hub/) or open any project's `index.html` directly.
- **Want to contribute?** Read [CONTRIBUTING.md](./CONTRIBUTING.md) and pick an open issue or propose a new project. New to Git and GitHub? Start with [first-contribution.md](./first-contribution.md).

It is for:

- **Beginners** who want small, readable examples of DOM manipulation, events, storage, canvas, and browser APIs.
- **Contributors** who want a focused repository to practice issues, forks, branches, pull requests, and code review.
- **Experienced developers** looking for a lightweight place to polish ideas or mentor newer contributors.

---

## Features

- **Self-contained project folders** — open any project's `index.html` directly; no install or build step is required.
- **Progressive difficulty** — projects are marked Beginner, Intermediate, or Advanced and tagged with up to five topics.
- **Gallery with search and filters** — browse, search, filter, and sort projects on the live site.
- **Contributor leaderboard** — recognizes builders by authored projects, surviving lines of code, and commits, with all-time and last-30-day views.
- **Transparent contribution workflow** — the How It Works page and `CONTRIBUTING.md` document project rules, validation, review expectations, and the path from pull request to live project card.
- **Automated maintenance** — project metadata generates the project table in this README and `sitemap.xml`, while `scripts/validate.js` checks project structure and metadata locally.

---

## Leaderboard

<p align="center">
  <img src="assets/screenshots/leaderboard.png" alt="Contributor leaderboard showing top contributors ranked by projects, lines of code, and commits" width="800" />
</p>

The [leaderboard](https://sarfarosh-0.github.io/vanilla-js-projects-hub/leaderboard/) rewards building projects. Only contributors with at least one authored project in the selected range appear. Rows are ordered by **projects** (descending), then **lines of code** (descending), then **commits** (descending), then **GitHub username A–Z** (case-insensitive).

- **Projects:** A top-level folder with a valid `project.json`. Credit goes only to the `author` field (GitHub usernames are compared case-insensitively; `contributors` is ignored). A project's date is when its `project.json` was first added to the repository; renamed folders keep their original date.
- **Lines of code:** Surviving, non-blank lines from `git blame` in tracked `.js`, `.html`, and `.css` files inside project folders. `*.min.js`, `*.min.css`, and anything under `vendor/` or `lib/` are excluded.
- **Commits:** Non-merge commits touching a current project folder, mapped to GitHub logins through the GitHub API. Bots are excluded, commits without a login are skipped, and `Co-authored-by` lines are ignored.
- **Last 30 days:** Applies the same rules to projects added, commits authored, and surviving lines authored in the last 30 days.
- **Maintainer:** `Sarfarosh-0` is excluded from the ranking and shown separately with the same statistics.

---

## How It Works

<p align="center">
  <img src="assets/screenshots/how-it-works.png" alt="How It Works page explaining the hub's contribution flow, project rules, and review process" width="800" />
</p>

The [How It Works page](https://sarfarosh-0.github.io/vanilla-js-projects-hub/how-it-works/) walks through the full lifecycle. In short:

1. **Find or create an issue.** Pick an open issue labelled `good first issue` or `help wanted`, or propose a new project. Issue claims expire after 7 days if no pull request is opened.
2. **Fork and branch.** Fork the repository, clone your fork, and create a descriptive branch.
3. **Build inside one project folder.** A new project needs `index.html`, `README.md` with a "What I learned" section, and `project.json`. Use relative paths and follow the technology, security, and accessibility rules.
4. **Regenerate the project index.** If you added or changed `project.json`, run `node scripts/build-index.mts` and commit the updated README project table and `sitemap.xml`.
5. **Validate locally.** Run `node scripts/validate.js` and check the project in a browser with no console errors.
6. **Open a pull request.** Commit and push your branch, then open a PR against `main` using the pull request template (including the AI disclosure). A maintainer aims to review within 7 days.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the complete rules and workflow, or start with [first-contribution.md](./first-contribution.md) if you are new to Git and GitHub.

---

## Projects

Each project is self-contained and runs directly from its `index.html`. Browse the live gallery or open any project below.

<!-- PROJECTS-TABLE-START -->

| Project | Description | Difficulty | Tags |
|:--|:--|:--|:--|
| [Advanced To-Do App](./todo-app/index.html) | Feature-packed to-do app with persistent storage, filter views (All, Active, Completed), and theme switching. | Intermediate | `todo` `localstorage` `filtering` `dark-mode` |
| [Analog Clock](./analog-clock/index.html) | A responsive CSS-based analog clock with dynamically rotating hands and a synchronized digital time display. | Beginner | `analog-clock` `clock` `css` `javascript` `date-time` |
| [Audio Player](./audio-player/index.html) | A custom responsive audio player with playback controls, a seek bar, volume control, and playlist management. | Beginner | `audio-player` `music` `playlist` `media` `javascript` |
| [Base Converter](./base-converter/index.html) | Convert whole numbers between binary, octal, decimal, and hexadecimal. | Beginner | `converter` `binary` `hexadecimal` `numbers` |
| [Basic To-Do App](./basic-todo-app/index.html) | Simple to-do list with task creation, completion toggling, and deletion using direct DOM manipulation. | Beginner | `todo` `dom` `event-listener` `crud` |
| [BMI Calculator](./bmi-calculator/index.html) | Calculate Body Mass Index with unit conversion, category gauge, and auto-reset after inactivity. | Beginner | `calculator` `bmi` `forms` `validation` |
| [Cadence Habit Tracker](./habit-tracker/index.html) | A weekly habit grid and consistency tracker with streaks, goal progress, and localStorage persistence. | Intermediate | `habits` `tracker` `localstorage` `streaks` `goals` |
| [Color Flipper](./color-flipper/index.html) | Switch between preset color themes or generate random hex codes with a single click. | Beginner | `color` `dom` `random` `hex-code` |
| [Countdown Timer & Event Countdown](./countdown-timer/index.html) | Create, manage, and track upcoming events with live countdowns. | Beginner | `countdown` `timer` `events` `localstorage` `dom` |
| [Counter App](./counter-app/index.html) | Interactive number counter supporting increment, decrement, and reset with dynamic value-based colors. | Beginner | `counter` `state` `dom` `click-events` |
| [CSS Grid Playground](./css-grid-playground/index.html) | Build interactive CSS Grid layouts with live previews and generated CSS. | Intermediate | `css-grid` `layout` `css-generator` `dom` |
| [Currency Converter](./currency-converter/index.html) | Convert between world currencies using exchange rates from a free public API. | Beginner | `currency` `api` `async-await` `fetch` `javascript` |
| [Dice Roller and Coin Flipper](./dice-roller-coin-flipper/index.html) | An interactive dice roller and coin flipper with smooth CSS animations and result history. | Beginner | `dice` `coin-flipper` `game` `random` `css-animation` |
| [Digital Clock](./digital-clock/index.html) | Clean digital clock displaying the current time with live updates every second. | Beginner | `clock` `date` `setinterval` `time` |
| [Drawing Canvas Sketchpad](./drawing-canvas/index.html) | A responsive HTML5 canvas sketchpad with brush, eraser, size and color controls, and PNG export. | Beginner | `canvas` `drawing` `javascript` `pointer-events` `export` |
| [Expense Tracker](./expense-tracker/index.html) | Track income and expenses with balance calculations, transaction history, and localStorage persistence. | Intermediate | `finance` `localstorage` `es-modules` `state` |
| [Hangman Game](./hangman/index.html) | A word-guessing Hangman game with an on-screen keyboard and limited wrong guesses. | Intermediate | `game` `hangman` `keyboard` `state` |
| [JSON Formatter & Validator](./json-formatter/index.html) | Format, validate, minify, and inspect JSON data with useful developer tools. | Intermediate | `json` `formatter` `validation` `developer-tools` |
| [Kanban Task Board](./kanban-task-board/index.html) | Organize tasks across columns with drag-and-drop and persistent storage. | Intermediate | `kanban` `drag-and-drop` `localstorage` `crud` |
| [Login & Signup Form](./login-signup-form/index.html) | Interactive authentication UI featuring tab switching and real-time form validation with regex patterns. | Beginner | `form-validation` `regex` `auth` `tabs` |
| [Markdown Previewer](./markdown-previewer/index.html) | Offline split-pane Markdown editor with safe DOM preview, templates, stats, theme toggle, and .md export. | Intermediate | `markdown` `editor` `preview` `productivity` `dom` |
| [Memory Match Card Game](./memory-card-game/index.html) | A memory matching game where players flip cards to find eight matching pairs. | Beginner | `game` `memory` `cards` `javascript` `dom-manipulation` |
| [Neon Calculator](./calculator/index.html) | Responsive calculator featuring a dual-line LCD display, expression evaluation, and neon glowing effects. | Beginner | `calculator` `math` `keyboard-events` `tailwind` |
| [Number Guessing Game](./number-guessing-game/index.html) | Guessing game with random number generation, attempt tracking, and high/low feedback hints. | Beginner | `game` `math-random` `conditionals` `inputs` |
| [Password Generator](./password-generator/index.html) | A configurable, cryptographically secure password generator with strength meter and one-click copy. | Beginner | `password` `security` `crypto` `clipboard` `dom` |
| [Password Strength Analyzer](./password-strength-analyzer/index.html) | Analyze password strength with real-time feedback and security suggestions. | Beginner | `password` `security` `validation` `regex` |
| [Pomodoro Focus Timer](./pomodoro-timer/index.html) | A 25/5 Pomodoro timer with start, pause, reset, and auto-switching between work and break sessions. | Beginner | `timer` `dom` `date` `accessibility` `productivity` |
| [QR Code Design Studio](./qr-code-studio/index.html) | Create, style, and export QR codes for links, notes, Wi-Fi, and contacts. | Intermediate | `qr-code` `canvas` `generator` `dom` `design` |
| [Random Color Generator](./random-color-generator/index.html) | Generate random RGB or hex background colors with live interactive controls and code displays. | Beginner | `colors` `random` `rgb` `background` |
| [Random Number Generator](./random-number-generator/index.html) | Draw a number from your own range with a slot-reel lottery animation and saved limits. | Intermediate | `random` `localstorage` `animation` `web-audio` |
| [Regex Tester & Debugger](./regex-tester/index.html) | Offline regular expression tester with live DOM highlighting, flags, capture groups, replace preview, and presets. | Intermediate | `regex` `developer-tools` `parser` `dom` `debugger` |
| [Rock Paper Scissors](./rock-paper-scissors/index.html) | Classic Rock Paper Scissors game played against a computer with score tracking and round results. | Beginner | `game` `math-random` `state` `dom` |
| [Snake Game](./snake-game/index.html) | A canvas Snake game with keyboard controls, growing food, and a saved best score. | Advanced | `game` `canvas` `keyboard` `collision` |
| [Stopwatch & Lap Timer](./stopwatch/index.html) | A precise stopwatch with lap timing, pause, and reset using timestamps. | Beginner | `stopwatch` `timer` `time` `laps` |
| [Tip Calculator](./tip-calculator/index.html) | Calculate the tip and split the bill per person with preset or custom tip percentages. | Beginner | `calculator` `tip` `forms` `dom` |
| [Typing Speed Test](./typing-speed-test/index.html) | Test your typing speed with timed, word and quote modes, live WPM and a results chart. | Intermediate | `typing` `wpm` `localstorage` `animation` `svg` |
| [Void Runner](./void-runner/index.html) | Neon arcade dodging game with touch controls. Collect green orbs, avoid red squares, and survive as the pace picks up. | Intermediate | `game` `arcade` `neon` `javascript` |
| [Weather App](./weather-app/index.html) | Real-time weather dashboard with OpenWeatherMap API, dynamic weather backgrounds, and hourly forecasts. *(🔑 API key required)* | Intermediate | `weather` `api` `async-await` `fetch` |
| [Word & Character Counter](./word-counter/index.html) | Count words, characters, sentences, and reading time as you type. | Beginner | `text` `counter` `strings` `localstorage` |
| [YouTube Audio Player](./youtube-audio-player/index.html) | Minimal audio-style YouTube link player with thumbnail view, playback controls, and localStorage queue. | Intermediate | `youtube` `audio` `player` `localstorage` `media` |

<!-- PROJECTS-TABLE-END -->

> The project table above and [`sitemap.xml`](./sitemap.xml) are generated from each project's `project.json`. Do not edit them by hand. Run `node scripts/build-index.mts` (Node.js 24+) after changing project metadata and commit the regenerated files. The gallery site reads the same project data during its build.

---

## Tech Stack

The repository has two separate layers with different stacks:

### Gallery website (`web/`)

<p align="center">
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/React_Router_8-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 8" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages" />
</p>

- **React 19** and **React Router 8** with **TypeScript**
- **Vite 8** for development and production builds, with prerendered HTML routes
- **Tailwind CSS 4** for styling
- Deployed to **GitHub Pages** under `/vanilla-js-projects-hub/`

See [`web/package.json`](./web/package.json) for the full dependency list and scripts.

### Project folders

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-C2410C?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white" alt="CSS" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
</p>

- **HTML5**, **CSS3**, and **vanilla JavaScript (ES6+)** with standard browser APIs
- **No JavaScript framework, no build step, no `node_modules`** — each project opens directly from `index.html`
- Optional approved CDN libraries only, such as Tailwind CSS, Chart.js, Google Fonts, and icon sets; see the rules in [CONTRIBUTING.md](./CONTRIBUTING.md)

---

## Running Locally

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) **24 or newer** (used by the repository scripts and gallery build)
- A modern browser

Project folders need only a browser. Node.js is required for the gallery and repository tooling.

### Run a project

```bash
git clone https://github.com/Sarfarosh-0/vanilla-js-projects-hub.git
cd vanilla-js-projects-hub
```

Open any project's `index.html` directly in your browser, or serve the folder with a local server such as VS Code Live Server. Projects that need an API key (for example, Weather App) read it from a placeholder constant in their JavaScript file—replace it with your own key and never commit real keys.

### Run the gallery website

```bash
cd web
npm ci
npm run dev
```

`npm run build` creates the production build and prerendered routes in `web/build/client/vanilla-js-projects-hub/`. See [`web/package.json`](./web/package.json) for all scripts (`build`, `typecheck`, `lint`, `test`, `format:check`) and [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution checks. Project contributors do not need to install or build `web/` to add or improve a project.

### Regenerate the project index

From the repository root, after changing any `project.json`:

```bash
node scripts/build-index.mts
node scripts/validate.js
```

The first command updates the project table in this README and `sitemap.xml`; the second validates project folders and metadata.

---

## Contributing

Contributions of all sizes are welcome, and you can choose the level that fits your experience:

- **Level 1 — Quick Fixes:** typos, documentation, accessibility attributes, or screenshots.
- **Level 2 — Improvements:** bug fixes, responsive design, or small enhancements to existing projects.
- **Level 3 — New Project:** a new self-contained vanilla JavaScript project.

Read the [Contributing Guide](./CONTRIBUTING.md) for project rules, the `project.json` specification, review expectations, and the stale policy. If you are new to Git and GitHub, start with the [First Contribution Guide](./first-contribution.md). By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md), and all contributions are licensed under the MIT License.

---

## Contributors

<p align="center">
  <a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=Sarfarosh-0/vanilla-js-projects-hub" alt="Contributors to Vanilla JS Projects Hub" width="800" />
  </a>
</p>

Thanks to everyone who has contributed projects, fixes, documentation, and ideas to the hub.

---

## Maintainer

<p align="center">
  <a href="https://github.com/Sarfarosh-0">
    <img src="https://github.com/Sarfarosh-0.png?size=160" alt="Sarfarosh-0 GitHub avatar" width="120" height="120" />
  </a>
</p>

<p align="center">
  <strong>Sarfarosh Alam</strong> · <a href="https://github.com/Sarfarosh-0">@Sarfarosh-0</a><br />
  Maintainer of Vanilla JS Projects Hub
</p>

<p align="center">
  <a href="https://github.com/Sarfarosh-0"><img src="https://img.shields.io/badge/GitHub-Sarfarosh--0-181717?style=for-the-badge&logo=github&logoColor=white&labelColor=1F2937" alt="Sarfarosh-0 on GitHub" /></a>
  <a href="https://github.com/Sarfarosh-0?tab=followers"><img src="https://img.shields.io/github/followers/Sarfarosh-0?style=for-the-badge&logo=github&label=Followers&color=4F46E5&labelColor=1F2937" alt="GitHub followers of Sarfarosh-0" /></a>
  <img src="https://img.shields.io/badge/Review_Goal-7_Days-2563EB?style=for-the-badge&logo=git&logoColor=white&labelColor=1F2937" alt="Review goal: 7 days" />
</p>

<p align="center">
  Reviews are best-effort, with a goal of reviewing pull requests within 7 days.
</p>

---

<p align="center">
  <strong>If this hub helps you learn or build, consider <a href="https://github.com/Sarfarosh-0/vanilla-js-projects-hub/stargazers">starring the repository ⭐</a>.</strong>
</p>

---

## License

Released under the [MIT License](./LICENSE).
