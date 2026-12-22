(function (global) {
  "use strict";

  const RNG = global.RNG;
  const DEFAULT_LIMITS = { start: 1, end: 100 };
  let announcementTimer = null;
  let isSpinning = false;

  const elements = {
    form: document.getElementById("range-form"),
    start: document.getElementById("start"),
    end: document.getElementById("end"),
    startError: document.getElementById("start-error"),
    endError: document.getElementById("end-error"),
    formError: document.getElementById("form-error"),
    drawButton: document.getElementById("draw-button"),
    reels: document.getElementById("reels"),
    rangeSummary: document.getElementById("range-summary"),
    announcement: document.getElementById("result-announcement")
  };

  function prefersReducedMotion() {
    return (
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function setFieldError(input, errorElement, message) {
    if (message) {
      errorElement.textContent = message;
      errorElement.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      errorElement.textContent = "";
      errorElement.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  }

  function setFormError(message) {
    if (message) {
      elements.formError.textContent = message;
      elements.formError.hidden = false;
    } else {
      elements.formError.textContent = "";
      elements.formError.hidden = true;
    }
  }

  function clearErrors() {
    setFieldError(elements.start, elements.startError, "");
    setFieldError(elements.end, elements.endError, "");
    setFormError("");
  }

  function updateRangeSummary(start, end) {
    elements.rangeSummary.textContent = "Range " + start + " to " + end;
  }

  function showPlaceholder(end) {
    const width = String(end).length;
    RNG.reels.setDisplay("0".repeat(width), { settled: false });
  }

  function setSpinning(spinning) {
    isSpinning = spinning;
    elements.start.disabled = spinning;
    elements.end.disabled = spinning;
    elements.drawButton.disabled = spinning;
    elements.drawButton.textContent = spinning ? "Drawing…" : "Draw";
    elements.reels.setAttribute("aria-busy", spinning ? "true" : "false");
  }

  function announce(message) {
    if (announcementTimer !== null) {
      global.clearTimeout(announcementTimer);
    }

    elements.announcement.textContent = "";
    announcementTimer = global.setTimeout(function () {
      elements.announcement.textContent = message;
      announcementTimer = null;
    }, 50);
  }

  function handleInput() {
    if (isSpinning) {
      return;
    }

    clearErrors();

    const result = RNG.random.validateRange(elements.start.value, elements.end.value);

    if (result.ok) {
      RNG.storage.saveLimits(result.start, result.end);
      updateRangeSummary(result.start, result.end);
      showPlaceholder(result.end);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSpinning) {
      return;
    }

    clearErrors();

    const result = RNG.random.validateRange(elements.start.value, elements.end.value);

    if (!result.ok) {
      setFieldError(elements.start, elements.startError, result.errors.start || "");
      setFieldError(elements.end, elements.endError, result.errors.end || "");

      if (result.errors.start) {
        elements.start.focus();
      } else if (result.errors.end) {
        elements.end.focus();
      }
      return;
    }

    RNG.storage.saveLimits(result.start, result.end);

    let value;

    try {
      value = RNG.random.randomInt(result.start, result.end);
    } catch (error) {
      setFormError("Secure random number generation is unavailable in this browser.");
      elements.drawButton.focus();
      return;
    }

    const width = String(result.end).length;
    const digits = String(value).padStart(width, "0");
    let finished = false;

    updateRangeSummary(result.start, result.end);
    setSpinning(true);

    try {
      await RNG.reels.spin(digits, {
        reducedMotion: prefersReducedMotion()
      });
      finished = true;
    } catch (error) {
      try {
        RNG.reels.setDisplay(digits, { settled: true });
      } catch (displayError) {
        // The live region still announces the value below.
      }
      finished = true;
    } finally {
      setSpinning(false);
      if (finished) {
        announce("Result: " + value + ".");
      }
    }
  }

  function init() {
    RNG.reels.mount(elements.reels);

    const saved = RNG.storage.loadLimits(DEFAULT_LIMITS);
    elements.start.value = String(saved.start);
    elements.end.value = String(saved.end);
    updateRangeSummary(saved.start, saved.end);
    showPlaceholder(saved.end);

    elements.form.addEventListener("submit", handleSubmit);
    elements.start.addEventListener("input", handleInput);
    elements.end.addEventListener("input", handleInput);
  }

  init();
})(window);
