# Color Flipper

A lightweight vanilla JavaScript application that updates the preview background using preset colors or a random color generator and copies the selected color's hex code to the clipboard.

![Color Flipper Preview](./image-screenshot.png)

## What it does
- Changes the preview background color when clicking a preset color button or the **Random Color** button.
- Displays the active color name directly on screen.
- Converts the selected color's computed RGB value to a `#RRGGBB` hex code and copies it to the clipboard using the **Copy Hex Code** button with a temporary `"Copied!"` tooltip.

## How to use
1. Open `index.html` in your browser (or launch with VS Code Live Server so clipboard permissions work reliably).
2. Click any preset color button or the **Random Color** button.
3. Click **Copy Hex Code** to copy the color's hex value to your clipboard.

## Tech & concepts used
- **HTML5 / CSS3:** Semantic layout, Flexbox alignment, elevated button shadows, and positioned status tooltips
- **JavaScript (ES6+):** DOM selection, event listeners, `Math.random()` / `Math.floor()` for color selection, and inline style updates via `style.backgroundColor`
- **Browser APIs:** `getComputedStyle()` for RGB-to-hex conversion and `navigator.clipboard.writeText()` for clipboard copying with accessible feedback (`aria-live="polite"`)

## What this project teaches us
Working with this app demonstrates generating random indices within array bounds, converting computed RGB color values into valid 6-character hex codes, and handling asynchronous clipboard writes with clear status feedback.

## Credits
Originally built by [Sarfarosh-0](https://github.com/Sarfarosh-0).