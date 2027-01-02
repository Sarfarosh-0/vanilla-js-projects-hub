(function (global) {
  "use strict";

  function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      }[character];
    });
  }

  function finderOrigins(count) {
    return [
      [0, 0],
      [0, count - 7],
      [count - 7, 0],
    ];
  }

  function inFinder(row, column, origins) {
    return origins.some(function (origin) {
      return row >= origin[0] && row < origin[0] + 7 &&
        column >= origin[1] && column < origin[1] + 7;
    });
  }

  function shapeMarkup(style, x, y, size, fill, radius) {
    if (style === "dots" || style === "circle") {
      return '<circle cx="' + (x + size / 2) + '" cy="' + (y + size / 2) +
        '" r="' + size / 2 + '" fill="' + fill + '"/>';
    }

    const roundness = style === "rounded" ? radius : 0;
    return '<rect x="' + x + '" y="' + y + '" width="' + size +
      '" height="' + size + '" rx="' + roundness + '" fill="' + fill + '"/>';
  }

  function finderMarkup(x, y, cell, style, ink, paper) {
    const size = cell * 7;
    const markerStyle = style === "circle" ? "circle" : style;
    const outer = shapeMarkup(markerStyle, x, y, size, ink, cell * 1.1);
    const middle = shapeMarkup(markerStyle, x + cell, y + cell, cell * 5, paper, cell);
    const inner = shapeMarkup(markerStyle, x + cell * 2, y + cell * 2, cell * 3, ink, cell * 0.7);
    return outer + middle + inner;
  }

  function createSvg(qr, options) {
    const count = qr.getModuleCount();
    const outputSize = Number(options.size);
    const quietModules = 4;
    const label = options.label.trim();
    const labelHeight = label ? outputSize * 0.14 : 0;
    const width = outputSize;
    const height = outputSize + labelHeight;
    const cell = outputSize / (count + quietModules * 2);
    const origin = quietModules * cell;
    const qrTop = options.labelPosition === "top" && label ? labelHeight : 0;
    const ink = options.gradient ? "url(#qr-ink)" : options.foreground;
    const origins = finderOrigins(count);
    const shapes = [];

    origins.forEach(function (position) {
      shapes.push(finderMarkup(
        origin + position[1] * cell,
        qrTop + origin + position[0] * cell,
        cell,
        options.finderStyle,
        ink,
        options.background
      ));
    });

    for (let row = 0; row < count; row += 1) {
      for (let column = 0; column < count; column += 1) {
        if (!qr.isDark(row, column) || inFinder(row, column, origins)) {
          continue;
        }

        const x = origin + column * cell;
        const y = qrTop + origin + row * cell;
        const inset = options.moduleStyle === "dots" ? cell * 0.12 : 0;
        const size = cell - inset * 2;
        const style = options.moduleStyle === "rounded" ? "rounded" : options.moduleStyle;
        shapes.push(shapeMarkup(style, x + inset, y + inset, size, ink, cell * 0.32));
      }
    }

    let gradient = "";
    if (options.gradient) {
      gradient = '<linearGradient id="qr-ink" x1="0%" y1="0%" x2="100%" y2="0%" gradientTransform="rotate(' +
        Number(options.gradientAngle) + ' 0.5 0.5)"><stop offset="0%" stop-color="' +
        escapeXml(options.foreground) + '"/><stop offset="100%" stop-color="' +
        escapeXml(options.gradientEnd) + '"/></linearGradient>';
    }

    let labelMarkup = "";
    if (label) {
      const labelY = options.labelPosition === "top"
        ? labelHeight * 0.62
        : outputSize + labelHeight * 0.62;
      labelMarkup = '<text x="' + width / 2 + '" y="' + labelY +
        '" text-anchor="middle" dominant-baseline="middle" fill="' +
        escapeXml(options.foreground) + '" font-family="Arial, sans-serif" font-size="' +
        outputSize * 0.052 + '" font-weight="700" letter-spacing="' +
        outputSize * 0.006 + '">' + escapeXml(label) + "</text>";
    }

    let logoMarkup = "";
    if (options.logo) {
      const logoSize = outputSize * 0.19;
      const logoX = (outputSize - logoSize) / 2;
      const logoY = qrTop + (outputSize - logoSize) / 2;
      const radius = logoSize * 0.15;
      logoMarkup = '<rect x="' + logoX + '" y="' + logoY + '" width="' + logoSize +
        '" height="' + logoSize + '" rx="' + radius + '" fill="' +
        escapeXml(options.background) + '"/><image x="' + (logoX + logoSize * 0.08) +
        '" y="' + (logoY + logoSize * 0.08) + '" width="' + (logoSize * 0.84) +
        '" height="' + (logoSize * 0.84) + '" preserveAspectRatio="xMidYMid meet" href="' +
        escapeXml(options.logo) + '"/>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + width +
      '" height="' + height + '" viewBox="0 0 ' + width + " " + height +
      '" role="img" aria-label="Styled QR code"><title>Styled QR code</title><defs>' +
      gradient + "</defs><rect width=\"100%\" height=\"100%\" fill=\"" +
      escapeXml(options.background) + '"/>' + shapes.join("") + logoMarkup +
      labelMarkup + "</svg>";
  }

  function encode(data, errorCorrection) {
    if (typeof global.qrcode !== "function") {
      throw new Error("The local QR encoder did not load. Reload the page and try again.");
    }
    const qr = global.qrcode(0, errorCorrection);
    qr.addData(data, "Byte");
    qr.make();
    return qr;
  }

  global.QRStudioGenerator = {
    encode: encode,
    createSvg: createSvg,
  };
})(window);
