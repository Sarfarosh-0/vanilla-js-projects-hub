# Password Generator

A configurable, cryptographically secure password generator built with pure HTML, CSS, and Vanilla JavaScript — zero frameworks, zero build steps, and zero data sent over the network.

## Features

- **Adjustable length (6–64 characters):** Use the range slider or type an exact length into the synced number box.
- **Configurable character types:** Toggle uppercase letters (`A–Z`), numbers (`0–9`), and symbols (`!@#$%^&*()-_=+[]{};:,.<>?/`). Lowercase letters (`a–z`) stay enabled so the character pool is never empty.
- **Cryptographically secure randomness:** Uses `window.crypto.getRandomValues()` instead of `Math.random()`.
- **Unbiased selection (rejection sampling):** Discards out-of-range values above the largest multiple of `max` inside `2^32` to eliminate modulo bias.
- **Guaranteed diversity + shuffling:** Includes at least one character from every selected set and shuffles the final result with a secure Fisher–Yates shuffle.
- **Entropy-based strength indicator:** Calculates approximate bits of entropy (`length × log2(poolSize)`) and displays both a color-coded bar and text label (`Weak`, `Fair`, `Strong`, `Very Strong`).
- **One-click copy with feedback:** Copies using the Clipboard API with visual button confirmation (`Copy` → `Copied!`), screen-reader status announcements, and a safe manual-copy fallback if clipboard access is blocked.
- **Accessible & responsive:** Semantic HTML, labelled inputs, keyboard `:focus-visible` outlines, `prefers-reduced-motion` support, and a fluid layout down to `320px`.

## How to Run

1. Open `password-generator/index.html` directly in any modern browser.
2. No install, server, or build step is required.

## How to Use

| Control | Action |
|---|---|
| **Length slider / number input** | Choose a password length between `6` and `64` characters |
| **Uppercase / Numbers / Symbols** | Turn character categories on or off; a fresh password generates automatically |
| **Generate New Password** | Creates a new random password with your current settings |
| **Copy** | Copies the displayed password to your clipboard with instant confirmation |

## Security Notes

- All passwords are created locally in your browser memory — nothing is saved in `localStorage` or sent anywhere.
- If a browser does not support `crypto.getRandomValues()`, the app shows an error instead of falling back to the predictable `Math.random()` function.

## What I Learned

- **Why `Math.random()` is unsafe for passwords:** `Math.random()` is a predictable pseudorandom generator designed for games and UI effects. For security, browsers provide the Web Crypto API (`crypto.getRandomValues()`).
- **How to avoid modulo bias with rejection sampling:** Using `randomValue % max` directly makes smaller indices slightly more likely whenever `max` does not divide `2^32` evenly. Throwing away values at or above `2^32 - (2^32 % max)` keeps every character strictly equally likely.
- **Fisher–Yates shuffling:** After guaranteeing one character from each enabled set, shuffling from the end of the array backward ensures those guaranteed characters aren't predictably stuck at the start.
- **Password entropy:** Measuring strength with `length * Math.log2(poolSize)` gives a grounded estimate of how hard a password is to brute-force, rather than relying on arbitrary rules.
- **Graceful Clipboard API handling:** `navigator.clipboard.writeText()` can fail on restricted contexts (like some `file://` URLs), so checking for availability and catching errors with a helpful selection fallback improves user experience.
- **Accessible feedback:** Combining a semantic `role="progressbar"` strength bar with text labels and a `role="status" aria-live="polite"` region keeps updates clear for both sighted and screen-reader users.

## Credits

Built by [koripiyush5-svg](https://github.com/koripiyush5-svg) for [Vanilla JS Projects Hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #21).
