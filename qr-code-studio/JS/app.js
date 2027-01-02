(function () {
  "use strict";

  const ui = window.QRStudioUI;
  const form = document.getElementById("studio-form");
  const logoInput = document.getElementById("logo-input");
  const logoNote = document.getElementById("logo-note");
  const removeLogoButton = document.getElementById("remove-logo");
  let contentType = "url";
  let logoData = "";
  let renderTimer = 0;

  function render() {
    ui.syncReadouts();
    const payload = ui.getPayload(contentType);
    if (payload.error) {
      ui.clearPreview();
      ui.setStatus(payload.error, "error");
      return;
    }

    const options = ui.getOptions(logoData);
    options.errorCorrection = logoData ? "H" : options.errorCorrection;
    try {
      const qr = window.QRStudioGenerator.encode(payload.data, options.errorCorrection);
      const svg = window.QRStudioGenerator.createSvg(qr, options);
      ui.showPreview(svg);
      ui.setStatus(
        logoData
          ? "Your design is ready. High error correction is on for the center logo."
          : "Your design is ready to download.",
        ""
      );
    } catch (error) {
      ui.clearPreview();
      const message = error && typeof error.message === "string"
        ? error.message
        : String(error);
      ui.setStatus(
        /overflow|code length/i.test(message)
          ? "This content is too long for the selected error-correction level. Shorten it or remove the logo."
          : message || "The QR code could not be generated.",
        "error"
      );
    }
  }

  function scheduleRender() {
    window.clearTimeout(renderTimer);
    renderTimer = window.setTimeout(render, 100);
  }

  function currentSvg() {
    const image = document.getElementById("qr-preview");
    if (image.hidden || !image.src) {
      ui.setStatus("Add valid content before exporting a QR code.", "error");
      return "";
    }
    return image.src;
  }

  function download(name, blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function exportSvg() {
    if (!currentSvg()) return;
    const svg = window.QRStudioGenerator.createSvg(
      window.QRStudioGenerator.encode(
        ui.getPayload(contentType).data,
        logoData ? "H" : ui.value("error-correction")
      ),
      ui.getOptions(logoData)
    );
    download("qr-code-design.svg", new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  }

  function exportPng() {
    if (!currentSvg()) return;
    const source = document.getElementById("qr-preview").src;
    const image = new Image();
    image.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) {
        ui.setStatus("PNG export is not supported by this browser.", "error");
        return;
      }
      context.drawImage(image, 0, 0);
      canvas.toBlob(function (blob) {
        if (blob) {
          download("qr-code-design.png", blob);
        } else {
          ui.setStatus("The browser could not create a PNG file.", "error");
        }
      }, "image/png");
    };
    image.onerror = function () {
      ui.setStatus("The preview could not be prepared for PNG export.", "error");
    };
    image.src = source;
  }

  document.querySelectorAll("[data-content-type]").forEach(function (button) {
    button.addEventListener("click", function () {
      contentType = button.dataset.contentType;
      ui.showContentType(contentType);
      scheduleRender();
    });
  });

  document.querySelectorAll("[data-preset]").forEach(function (button) {
    button.addEventListener("click", function () {
      ui.setPreset(button.dataset.preset);
      scheduleRender();
    });
  });

  form.addEventListener("input", scheduleRender);
  form.addEventListener("change", scheduleRender);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });
  document.getElementById("download-svg").addEventListener("click", exportSvg);
  document.getElementById("download-png").addEventListener("click", exportPng);

  document.getElementById("wifi-security").addEventListener("change", function (event) {
    const noPassword = event.target.value === "nopass";
    document.getElementById("wifi-password-group").hidden = noPassword;
    document.getElementById("wifi-password").value = noPassword ? "" : document.getElementById("wifi-password").value;
  });

  logoInput.addEventListener("change", function () {
    const file = logoInput.files && logoInput.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      logoInput.value = "";
      ui.setStatus("Choose a PNG, JPEG, or WebP image for the logo.", "error");
      return;
    }
    if (file.size > 1024 * 1024) {
      logoInput.value = "";
      ui.setStatus("Choose a logo smaller than 1 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      if (typeof reader.result !== "string") {
        ui.setStatus("The selected logo could not be read.", "error");
        return;
      }
      logoData = reader.result;
      logoNote.hidden = false;
      removeLogoButton.hidden = false;
      document.getElementById("error-correction").value = "H";
      scheduleRender();
    };
    reader.onerror = function () {
      ui.setStatus("The selected logo could not be read.", "error");
    };
    reader.readAsDataURL(file);
  });

  removeLogoButton.addEventListener("click", function () {
    logoData = "";
    logoInput.value = "";
    logoNote.hidden = true;
    removeLogoButton.hidden = true;
    scheduleRender();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      contentType = "url";
      logoData = "";
      logoNote.hidden = true;
      removeLogoButton.hidden = true;
      document.getElementById("wifi-password-group").hidden = false;
      ui.showContentType(contentType);
      ui.setPreset("paper");
      ui.syncReadouts();
      ui.setStatus("Studio reset. Your starting design is ready.", "");
      render();
    }, 0);
  });

  ui.syncReadouts();
  render();
})();
