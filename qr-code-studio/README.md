# QR Code Design Studio

Create and style practical QR codes in a responsive, offline-ready browser studio. The interface uses a locally bundled QR encoder, so content and optional logos are processed on your device without an account, API key, or runtime network request.

## What it does

- Encodes website URLs, plain text, Wi-Fi credentials, and vCard contact details.
- Updates a live preview as content and design controls change.
- Customizes solid or gradient ink, paper color, gradient angle, output size, module shapes, corner markers, error correction, and frame labels.
- Applies three quick design palettes and supports a small, locally loaded PNG, JPEG, or WebP center logo. A logo automatically selects high error correction.
- Exports the complete design, including its label and logo, as PNG or scalable SVG.
- Validates content, reports data that exceeds QR capacity, and restores the initial studio with Reset.

## How to use

1. Open `index.html` in a modern browser. The project and its QR encoder work without a server or internet connection.
2. Choose Website, Text, Wi-Fi, or Contact and fill in the relevant fields.
3. Pick a palette or adjust color, gradient, module, marker, size, and error-correction settings. Add a frame label or a PNG, JPEG, or WebP logo up to 1 MB if wanted; adding a logo automatically selects high error correction.
4. Review the live preview, then select **Download PNG** or **Download SVG**. Test a code before printing or sharing it.
5. Select **Reset studio** to clear entered content and restore the starting design.

## Concepts practiced

- QR encoding, UTF-8 data, QR error-correction levels, and structured URL, Wi-Fi, and vCard payloads.
- DOM events, form validation, and accessible live status updates.
- SVG generation from a standards-compliant QR module matrix and local image embedding.
- Canvas-based PNG export, Blob URLs, and the File API.
- Responsive layouts, CSS custom properties, and modular Vanilla JavaScript.

## What I learned

- The QR module matrix can be styled without changing the encoded data, as long as the quiet zone and finder patterns remain clear.
- Center artwork can obscure modules, so the logo should stay small and use high error correction; high correction also reduces the amount of data a QR symbol can hold.
- Building SVG from the same matrix used for PNG keeps both exported formats consistent and makes the design resolution-independent.

## Credits

- QR encoding is provided by [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator), by Kazuhiko Arase, distributed under the MIT license. Its source and UTF-8 support are bundled locally in `JS/vendor/`.
- Built by [Utkarsh3435](https://github.com/Utkarsh3435) for [vanilla-js-projects-hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub), inspired by [Project Idea #159](https://github.com/Sarfarosh-0/vanilla-js-projects-hub/issues/159).
