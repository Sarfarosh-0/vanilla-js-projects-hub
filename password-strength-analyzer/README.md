# Password Strength Analyzer

A self-contained, accessible password strength analyzer built with pure HTML5, CSS3, and vanilla JavaScript. Everything runs locally in your browser with zero external dependencies, zero storage, and zero network requests.

## What it does

As you type or paste a password, the app analyzes its length, character variety, character spread, and common predictable patterns. It displays:

- A numeric score (`0–100`), matching strength label, and color-coded progress meter.
- An accurate Unicode code-point character count.
- An informational checklist (`15+` characters recommended, uppercase, lowercase, number, and special character).
- Detected weaknesses and warnings (common weak passwords and leetspeak variations, full or partial repeated patterns, repeated characters, sequential runs, keyboard walks, and excessive whitespace).
- Actionable suggestions to strengthen the password.
- A Show/Hide visibility toggle and a Clear button that resets the analysis and returns focus to the input.

## How to use

1. Open `password-strength-analyzer/index.html` directly in any modern browser (works over `file://` with no server or build step).
2. Type or paste a password into the **Password** field.
3. Review the strength score, meter, informational checklist, warnings, and suggestions in real time.
4. Click **Show** / **Hide** to toggle password visibility (masked by default).
5. Click **Clear** to wipe the input, mask the field again, and reset all feedback.

## Project Structure

```text
password-strength-analyzer/
├── index.html      # Semantic, accessible UI markup
├── style.css       # Dark graphite theme, responsive down to 320px
├── project.json    # Project metadata for Vanilla JS Projects Hub
├── README.md       # Documentation
└── JS/
    ├── analyzer.js # Pure analysis, scoring, and pattern detection logic
    └── app.js      # DOM wiring, events, and safe UI rendering
```

## Scoring Algorithm

Scores range from **0 to 100** and prioritize **length and unpredictability** over character variety alone:

- **Length (up to 52 pts):** Rewards longer passwords and gives full credit at `15+` characters. Whitespace padding at the start, end, or repeated internally is collapsed for scoring while keeping legitimate single spaces inside passphrases.
- **Character variety (up to 26 pts):** Lowercase (`+5`), uppercase (`+6`), numbers (`+7`), and visible special characters (`+8`). Invisible control/format characters (`\p{C}`) and combining marks (`\p{M}`) are excluded.
- **Character spread heuristic (up to 22 pts):** Rewards non-repetitive character usage, treated only as a heuristic—not proof of unpredictability.

**Penalties & caps** clamp the numeric score directly so the score, meter width, and label always match:

- `0–24` **Very Weak** · `25–44` **Weak** · `45–64` **Fair** · `65–84` **Strong** · `85–100` **Very Strong**
- Exact/normalized common weak passwords, full periodic repeats (e.g., `"Kx9!".repeat(N)`), heavily dominated repetition, and lengths `< 6` are capped at `24` (`Very Weak`).
- Lengths `< 8` and long low-variety repetition are capped at `44` (`Weak`).
- Common weak password substrings are capped at `64` (`Fair`).
- Moderate, capped penalties apply to coincidental repeats, sequences, and keyboard walks.

## Privacy & Security

- **Local only:** Passwords are never saved to `localStorage`/`sessionStorage`, logged to the console, returned by `analyzePassword()`, or sent over the network.
- **Safe DOM updates:** Uses `textContent`, `createElement`, `DocumentFragment`, and `replaceChildren()`—never `innerHTML`, `eval()`, or `document.write()`.
- **No ReDoS risk:** Full-input pattern checks use linear scans and simple string checks without backtracking regexes.
- **Heuristic disclaimer:** Ratings are heuristic estimates only. This tool **cannot** guarantee password security, verify true randomness, or detect breached passwords.

## Known Limitations

- Uses a compact curated list of ~60 common weak passwords, not a full breach database or dictionary.
- Does not detect personal information (names, dates, usernames) or password reuse across sites.
- Non-exact mixed repetition (a long repeated block with a unique tail) is not caught by the full periodic repeat check, though repeated 2–8 character chunks are still flagged.
- Common substitution normalization handles ambiguous `1` (`i` / `l`), but not multi-character lookalikes such as `vv → w` or `rn → m`.

## Concepts practiced

- Separating pure business logic (`JS/analyzer.js`) from DOM/UI rendering (`JS/app.js`).
- Classic deferred scripts (`<script defer>`) for `file://` compatibility without ES module CORS issues.
- Unicode-aware string handling with `Array.from()` and Unicode property escapes (`\p{Lu}`, `\p{Ll}`, `\p{Nd}`, `\p{C}`, `\p{M}`).
- Linear-time pattern detection (periodic repeat check, chunk scanning, sequence and keyboard walk detection).
- Accessible HTML & ARIA patterns (`role="progressbar"`, `role="status"`, `aria-pressed` with a consistent button name, `:focus-visible`, `prefers-reduced-motion`).
- Responsive CSS Grid/Flexbox layouts down to `320px` with zero external assets.

## What I learned

- **Length beats checkbox variety alone:** A short password with every character type is still vulnerable, so capping scores by length and rewarding `15+` characters produces more honest feedback.
- **Keeping score, meter, and label in sync:** Clamping the actual numeric score (instead of overriding only the text label) prevents confusing UI states where a bar looks full next to a "Weak" label.
- **Why full-input linear scans matter:** Early character limits create blind spots, while naive regexes risk slowing down the browser; simple `O(n)` loops solve both cleanly.
- **Handling Unicode accurately:** Counting code points prevents emojis from being counted as two characters, and excluding `\p{C}`/`\p{M}` stops invisible characters from being rewarded as symbols.
- **Safe DOM & ARIA habits:** Using `textContent` avoids XSS risks on arbitrary input, `[hidden] { display: none !important; }` prevents author `display` rules from revealing hidden lists, and keeping `aria-label` constant with `aria-pressed` gives screen-reader users clear state announcements.

## Credits

Built by [swejal19](https://github.com/swejal19) for [Vanilla JS Projects Hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #151).

AI assistance was used during planning, implementation review, documentation drafting, and test-case design; all code and documentation are intended to be reviewed and disclosed transparently in the pull request.
