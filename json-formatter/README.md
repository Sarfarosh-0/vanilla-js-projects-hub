# JSON Formatter & Validator

## What it does

Validate, format or minify JSON locally in the browser. Character counts include
whitespace. Depth counts nested objects and arrays, starting at 1 for a root
container and 0 for a primitive value.

## How to use

1. Open index.html in your browser. Paste JSON or choose **Load sample**.
2. Choose **Validate** to check syntax, **Format** for 2 or 4 spaces, or
   **Minify** to remove extra whitespace.
3. Choose **Copy** to copy the output. If clipboard access is blocked, copy
   the selected text manually.
4. Choose **Clear** to reset both panels.

## Concepts practiced

JSON.parse(), JSON.stringify(), string processing, error handling, DOM events
and the Clipboard API.

## What I learned

Parsing checks syntax, but converting parsed data back into JSON can round
large integers. Formatting the original tokens preserves the digits and keeps
spaces inside strings intact.

## Credits

Built by [carryok](https://github.com/carryok) with AI assistance from Codex.
