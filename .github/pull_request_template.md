## Summary
<!-- Briefly describe what changed and why. -->

**Project folder:** <!-- e.g. pomodoro-timer -->
**Closes:** #<!-- issue number -->

## Type of Change
- [ ] Small fix (bug, typo, styling, accessibility)
- [ ] New feature in an existing project
- [ ] New project
- [ ] Documentation

## Testing
<!-- Steps for the reviewer to verify this change -->
1. Open `<folder>/index.html`
2.

**Tested on:** <!-- e.g. Chrome on Windows, Android Chrome -->

## Screenshots
<!-- Required for visual changes. Include before and after images for UI changes. -->

## Checklist

### Scope and structure
- [ ] Changes are limited to one project folder (plus generated files, if any)
- [ ] The folder has `index.html`, `README.md` and `project.json`
- [ ] The folder name is lowercase kebab-case with letters only
- [ ] `README.md` includes "What I learned"

### Code
- [ ] Runs by opening `index.html`, with no build step or console errors
- [ ] Uses only relative paths and whitelisted CDN libraries
- [ ] Contains no API keys, secrets or tracking scripts
- [ ] `localStorage` keys start with the folder name

### Quality
- [ ] Works with a keyboard and on a 320px screen
- [ ] Invalid input and edge cases are handled
- [ ] Work is original or adapted, with sources credited

### Scripts
- [ ] `node scripts/validate.js` passes
- [ ] If `project.json` was added or changed: I ran `node scripts/build-index.js`, committed the generated files and `node scripts/build-index.js --check` passes

## AI Assistance
- [ ] None
- [ ] Some
- [ ] Most

**Affected parts (if any):**
