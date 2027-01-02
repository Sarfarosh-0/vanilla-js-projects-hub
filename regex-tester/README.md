# Regex Tester & Debugger

An interactive, offline regular expression tester and debugger built with pure HTML5, CSS3, and vanilla ES6+ JavaScript.

## Features

- Live pattern evaluation with toggleable flags (`g`, `i`, `m`, `s`, `u`) and inline syntax-error feedback
- Safe DOM highlighting using `<mark>` elements (zero `innerHTML` with user input, zero `eval`, zero `document.write`)
- Match & capture-group inspector table showing match index, full match, numbered groups, and named groups
- Zero-length match loop guard and 200-match cap for responsive UI rendering
- Live replacement preview supporting `$&`, `$1`, and `$<name>` substitutions
- Built-in preset patterns (Email, URL, Hex Color, ISO Date, IPv4, Hashtags) and a collapsible cheat sheet
- Light/Dark theme toggle, clipboard copy buttons, and scoped `localStorage` (`regex-tester:*`)

## Usage

Open `index.html` directly in any modern browser — no build step, server, or external CDN required.

## What I Learned

- Safely guarding `RegExp.prototype.exec()` loops against zero-length matches that would otherwise hang the browser tab.
- Rendering alternating `<mark>` highlights and match tables purely via DOM APIs (`createDocumentFragment`, `createTextNode`, `textContent`).
- Displaying both numbered and ES2018 named capture groups cleanly in an accessible table.

## Credits

Original project built for the Vanilla JS Projects Hub (WOCS 2026).
