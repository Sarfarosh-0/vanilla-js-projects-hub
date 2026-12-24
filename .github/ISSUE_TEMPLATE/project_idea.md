---
name: New Project Idea
about: Propose or claim a new vanilla JS project
title: "[IDEA] <Project Name>"
labels: ["new-project"]
assignees: ''
---

## Project name and folder
<!-- e.g. Pomodoro Timer, pomodoro-timer/ -->

## Description
<!-- 2-3 sentences -->

## Difficulty
- [ ] Beginner
- [ ] Intermediate
- [ ] Advanced

## Features
- [ ]
- [ ]

## Concepts practiced
<!-- e.g. DOM, localStorage, fetch, canvas -->

## Who will build it?
- [ ] Me
- [ ] Open to anyone

## Folder structure
```text
<folder-name>/
├── index.html      # required
├── README.md       # required
├── project.json    # required
├── style.css
└── JS/             # split logic, storage and UI as needed
```

## project.json
```json
{
  "name": "Pomodoro Timer",
  "description": "A 25/5 focus timer with start, pause, and reset.",
  "author": "your-github-username",
  "difficulty": "beginner",
  "tags": ["timer", "dom", "setinterval"],
  "requiresApiKey": false,
  "contributors": []
}
```
<!-- name: 3-40 chars. description: max 120. tags: max 5, lowercase. author: must match the PR author. -->

## README.md sections
What it does, How to use, Concepts practiced, What I learned, Credits

## Repo rules
- **Folder name:** lowercase kebab-case, letters only (`pomodoro-timer`)
- **One project per PR:** change only that project's folder (plus generated files)
- **Stack:** HTML5, CSS and ES6+ JavaScript. No build step or `node_modules`
- **Libraries:** only CDNs listed in `cdn-whitelist.json`. Otherwise open a library request first
- **Paths:** relative only (`./style.css`, never `/style.css`)
- **Storage:** prefix keys with the folder name (`pomodoro-timer:settings`). Never call `localStorage.clear()`
- **Security:** no API keys, tracking, `eval()`, `document.write()` or `innerHTML` with user input
- **Accessibility:** semantic HTML, labelled inputs, keyboard support, readable contrast
- **Errors:** handle invalid input and failed or blocked browser APIs
- **Works on load:** open `index.html` with zero console errors
- Don't edit `.github/workflows/`, `scripts/` or `cdn-whitelist.json`
- Read `CONTRIBUTING.md` before you start

## Workflow
1. Comment here to claim the issue (claims expire after 7 days without a PR)
2. Fork, clone and create a branch: `feat/<folder-name>`
3. Make small commits: `feat(<folder-name>): <what changed>`
4. Run `node scripts/validate.js` and fix every error
5. Commit your project first, then run `node scripts/build-index.js`. Only `README.md`, `index.html` and
   `sitemap.xml` should change. Commit them separately:
   `docs: regenerate project index`. Then `node scripts/build-index.js --check` must pass
6. Push to your fork and open a PR to `main`

## Definition of done
- [ ] Required files are present
- [ ] All listed features work
- [ ] Generated files are committed
- [ ] `node scripts/validate.js` passes
- [ ] No console errors; checked on a 320px screen
- [ ] PR template filled in, including AI disclosure
- [ ] PR says `Closes #<issue number>`
