# Digital Clock

A lightweight, real-time digital clock built with vanilla JavaScript.

## What it does
- Fetches the user's local system time.
- Formats hours, minutes, and seconds with zero-padding (e.g. `08:05:09`).
- Displays 12-hour or 24-hour time formatting with an AM/PM indicator in 12-hour mode.
- Highlights the selected time format and exposes it with `aria-pressed` for assistive technology.
- Remembers the selected time format for the current browser session.
- Automatically refreshes the display every 1,000 milliseconds.

## How to use
1. Open `index.html` in your browser.
2. The clock automatically starts ticking and reflects your system's current time.
3. Select **12-Hour** or **24-Hour** to switch formats. The selected option stays highlighted and is remembered if the page is refreshed during the same browser session.

## Concepts practiced
- The JavaScript `Date` object (`getHours`, `getMinutes`, `getSeconds`)
- String formatting using `padStart(2, '0')`
- Asynchronous intervals with `setInterval`
- Updating text nodes without layout shifting
- Persisting a user preference with `sessionStorage`
- Accessible toggle state with `aria-pressed`

## What I learned
I learned how timer intervals work in the browser, how to format time components accurately with zero-padding, and how to manage interval cleanup when switching between different display modes.

## Contributors
- [Sarfarosh](https://github.com/Sarfarosh-0)
