---
name: Small Fix
about: Typo, styling, accessibility, docs or a minor bug
title: "[FIX] <folder-name>: <short description>"
labels: ["good first issue"]
assignees: ''
---

## Project folder
<!-- e.g. counter-app -->

## What is wrong?
<!-- One or two sentences -->

## Steps to reproduce
1.

## Expected result

## Screenshot or console error
<!-- Optional -->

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
2. Fork, clone and create a branch: `fix/<folder-name>-<short-description>`
3. Make small commits: `fix(<folder-name>): <what changed>`
4. Run `node scripts/validate.js` and fix every error
5. **Only if you changed `project.json`:** run `node scripts/build-index.js`. Only `README.md`, `index.html` and
   `sitemap.xml` should change. Commit them separately:
   `docs: regenerate project index`. Then `node scripts/build-index.js --check` must pass
6. Push to your fork and open a PR to `main`

## Definition of done
- [ ] The problem above is fixed
- [ ] No unrelated changes
- [ ] `node scripts/validate.js` passes
- [ ] No console errors; checked on a 320px screen
- [ ] PR template filled in, including AI disclosure
- [ ] PR says `Closes #<issue number>`
