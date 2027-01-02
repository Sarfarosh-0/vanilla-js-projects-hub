(function (global) {
  "use strict";

  const form = document.getElementById("studio-form");
  const preview = document.getElementById("qr-preview");
  const previewEmpty = document.getElementById("preview-empty");
  const status = document.getElementById("status-message");
  let previewUrl = "";

  function value(id) {
    return document.getElementById(id).value;
  }

  function clearInvalidStates() {
    form.querySelectorAll("[aria-invalid='true']").forEach(function (field) {
      field.removeAttribute("aria-invalid");
    });
  }

  function invalid(message, field) {
    clearInvalidStates();
    if (field) {
      field.setAttribute("aria-invalid", "true");
    }
    return { error: message };
  }

  function escapeWifi(valueToEscape) {
    return valueToEscape.replace(/([\\;,:"])/g, "\\$1");
  }

  function escapeVCard(valueToEscape) {
    return valueToEscape.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n")
      .replace(/([,;])/g, "\\$1");
  }

  function getPayload(type) {
    clearInvalidStates();
    if (type === "url") {
      const input = value("url-input").trim();
      if (!input) {
        return invalid("Enter a website address to make a code.", document.getElementById("url-input"));
      }
      let candidate = input;
      if (!/^[a-z][a-z\d+.-]*:/i.test(candidate)) {
        candidate = "https://" + candidate;
      }
      try {
        const url = new URL(candidate);
        if (!["http:", "https:"].includes(url.protocol) || !url.hostname) {
          throw new Error("unsupported");
        }
        return { data: url.href };
      } catch (error) {
        return invalid("Enter a valid website address using http or https.", document.getElementById("url-input"));
      }
    }

    if (type === "text") {
      const text = value("text-input").trim();
      if (!text) {
        return invalid("Add a message before generating your code.", document.getElementById("text-input"));
      }
      return { data: text };
    }

    if (type === "wifi") {
      const ssid = value("wifi-name").trim();
      const security = value("wifi-security");
      const password = value("wifi-password");
      if (!ssid) {
        return invalid("Enter the Wi-Fi network name (SSID).", document.getElementById("wifi-name"));
      }
      if (security !== "nopass" && !password) {
        return invalid("Add the network password or choose No password.", document.getElementById("wifi-password"));
      }
      return {
        data: "WIFI:T:" + security + ";S:" + escapeWifi(ssid) +
          ";P:" + (security === "nopass" ? "" : escapeWifi(password)) + ";;",
      };
    }

    const name = value("contact-name").trim();
    const phone = value("contact-phone").trim();
    const email = value("contact-email").trim();
    const organization = value("contact-org").trim();
    if (!name) {
      return invalid("Enter a name for the contact card.", document.getElementById("contact-name"));
    }
    if (!phone && !email) {
      return invalid("Add a phone number or email address to the contact card.", document.getElementById("contact-phone"));
    }
    if (email && !document.getElementById("contact-email").checkValidity()) {
      return invalid("Enter a valid email address.", document.getElementById("contact-email"));
    }

    const fields = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:" + escapeVCard(name),
      "N:;" + escapeVCard(name) + ";;;",
    ];
    if (phone) fields.push("TEL;TYPE=CELL:" + escapeVCard(phone));
    if (email) fields.push("EMAIL:" + escapeVCard(email));
    if (organization) fields.push("ORG:" + escapeVCard(organization));
    fields.push("END:VCARD");
    return { data: fields.join("\r\n") };
  }

  function getOptions(logo) {
    return {
      size: Number(value("size-select")),
      foreground: value("foreground-color"),
      background: value("background-color"),
      gradient: value("color-mode") === "gradient",
      gradientEnd: value("gradient-end"),
      gradientAngle: value("gradient-angle"),
      moduleStyle: value("module-style"),
      finderStyle: value("finder-style"),
      label: value("frame-label"),
      labelPosition: value("label-position"),
      logo: logo || "",
      errorCorrection: value("error-correction"),
    };
  }

  function showPreview(svg) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    preview.src = previewUrl;
    preview.hidden = false;
    previewEmpty.hidden = true;
  }

  function clearPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    }
    preview.removeAttribute("src");
    preview.hidden = true;
    previewEmpty.hidden = false;
  }

  function setStatus(message, kind) {
    status.textContent = message;
    status.classList.toggle("is-error", kind === "error");
  }

  function syncReadouts() {
    [
      ["foreground-color", "foreground-value"],
      ["background-color", "background-value"],
      ["gradient-end", "gradient-end-value"],
    ].forEach(function (pair) {
      const input = document.getElementById(pair[0]);
      document.getElementById(pair[1]).textContent = input.value.toUpperCase();
    });
    document.getElementById("gradient-angle-value").textContent = value("gradient-angle") + "°";
    document.getElementById("gradient-controls").hidden = value("color-mode") !== "gradient";
    const size = Number(value("size-select"));
    const framedHeight = size + (value("frame-label").trim() ? size * 0.14 : 0);
    document.getElementById("qr-dimensions").textContent =
      size + " × " + Math.round(framedHeight) + " px";
  }

  function showContentType(type) {
    document.querySelectorAll("[data-fields]").forEach(function (group) {
      group.hidden = group.dataset.fields !== type;
    });
    document.querySelectorAll("[data-content-type]").forEach(function (button) {
      const active = button.dataset.contentType === type;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function setPreset(name) {
    const presets = {
      paper: {
        foreground: "#202244",
        background: "#ffffff",
        gradientEnd: "#7662dc",
        colorMode: "solid",
        moduleStyle: "square",
        finderStyle: "square",
        label: "",
        errorCorrection: "M",
      },
      "after-hours": {
        foreground: "#30234f",
        background: "#f1e9ff",
        gradientEnd: "#dc528c",
        colorMode: "gradient",
        moduleStyle: "rounded",
        finderStyle: "rounded",
        label: "GOOD THINGS AHEAD",
        errorCorrection: "Q",
      },
      citrus: {
        foreground: "#173d34",
        background: "#f5f2d9",
        gradientEnd: "#db8245",
        colorMode: "gradient",
        moduleStyle: "dots",
        finderStyle: "circle",
        label: "SCAN FOR A TREAT",
        errorCorrection: "Q",
      },
    };
    const preset = presets[name];
    if (!preset) return;
    document.getElementById("foreground-color").value = preset.foreground;
    document.getElementById("background-color").value = preset.background;
    document.getElementById("gradient-end").value = preset.gradientEnd;
    document.getElementById("color-mode").value = preset.colorMode;
    document.getElementById("module-style").value = preset.moduleStyle;
    document.getElementById("finder-style").value = preset.finderStyle;
    document.getElementById("frame-label").value = preset.label;
    document.getElementById("error-correction").value = preset.errorCorrection;
    document.querySelectorAll("[data-preset]").forEach(function (button) {
      const active = button.dataset.preset === name;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    syncReadouts();
  }

  global.QRStudioUI = {
    getOptions: getOptions,
    getPayload: getPayload,
    showContentType: showContentType,
    setPreset: setPreset,
    showPreview: showPreview,
    clearPreview: clearPreview,
    setStatus: setStatus,
    syncReadouts: syncReadouts,
    value: value,
  };
})(window);
