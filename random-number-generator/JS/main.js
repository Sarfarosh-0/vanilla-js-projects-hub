(function (global) {
  "use strict";

  const RNG = global.RNG;
  const DEFAULT_LIMITS = { start: 1, end: 100 };
  let announcementTimer = null;
  let isSpinning = false;
  let focusBeforeSpin = null;
  let muted = false;
  let history = [];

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
    announcement: document.getElementById("result-announcement"),
    soundToggle: document.getElementById("sound-toggle"),
    themeToggle: document.getElementById("theme-toggle"),
    clearHistory: document.getElementById("clear-history"),
    historyList: document.getElementById("history-list"),
    historyEmpty: document.getElementById("history-empty")
  };

  function prefersReducedMotion() {
    return (
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function getSystemTheme() {
    if (typeof global.matchMedia === "function") {
      return global.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const nextTheme = theme === "dark" ? "light" : "dark";
    const label = "Switch to " + nextTheme + " theme";
    elements.themeToggle.setAttribute("aria-label", label);
    elements.themeToggle.title = label;
  }

  function initTheme() {
    const savedTheme = RNG.storage.loadTheme();
    applyTheme(savedTheme || getSystemTheme());

    if (typeof global.matchMedia === "function") {
      const colorScheme = global.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemChange = function (event) {
        if (RNG.storage.loadTheme() === null) {
          applyTheme(event.matches ? "dark" : "light");
        }
      };

      if (typeof colorScheme.addEventListener === "function") {
        colorScheme.addEventListener("change", handleSystemChange);
      } else if (typeof colorScheme.addListener === "function") {
        colorScheme.addListener(handleSystemChange);
      }
    }
  }

  function handleThemeToggle() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    RNG.storage.saveTheme(next);
  }

  function applyMuted() {
    elements.soundToggle.setAttribute("aria-pressed", muted ? "false" : "true");
    elements.soundToggle.title = muted ? "Unmute sound" : "Mute sound";
  }

  function handleSoundToggle() {
    muted = !muted;
    RNG.storage.saveMuted(muted);
    applyMuted();

    if (!muted) {
      RNG.sound.unlock();
      RNG.sound.tick();
    }
  }

  function renderHistory() {
    elements.historyList.replaceChildren();
    elements.historyEmpty.hidden = history.length > 0;
    elements.clearHistory.disabled = history.length === 0;

    for (let i = 0; i < history.length; i++) {
      const entry = history[i];
      const item = document.createElement("li");
      item.className = "history-item";

      const value = document.createElement("span");
      value.className = "history-value";
      value.textContent = String(entry.value);

      const range = document.createElement("span");
      range.className = "history-range";
      range.textContent = "from " + entry.start + " to " + entry.end;

      item.appendChild(value);
      item.appendChild(range);
      elements.historyList.appendChild(item);
    }
  }

  function addHistory(value, start, end) {
    history.unshift({ value: value, start: start, end: end });
    history = history.slice(0, RNG.storage.MAX_HISTORY);
    RNG.storage.saveHistory(history);
    renderHistory();
  }

  function handleClearHistory() {
    history = [];
    RNG.storage.saveHistory(history);
    renderHistory();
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
    if (spinning) {
      focusBeforeSpin = document.activeElement;
    }

    isSpinning = spinning;
    elements.start.disabled = spinning;
    elements.end.disabled = spinning;
    elements.drawButton.disabled = spinning;
    elements.drawButton.textContent = spinning ? "Drawing…" : "Draw";
    elements.reels.setAttribute("aria-busy", spinning ? "true" : "false");

    if (!spinning) {
      const target = focusBeforeSpin;
      focusBeforeSpin = null;

      if (
        target &&
        (target === elements.start || target === elements.end || target === elements.drawButton) &&
        document.activeElement !== target
      ) {
        try {
          target.focus({ preventScroll: true });
        } catch (error) {
          target.focus();
        }
      }
    }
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

  async function handleDraw(event) {
    if (event) {
      event.preventDefault();
    }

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

    if (!muted) {
      RNG.sound.unlock();
    }

    updateRangeSummary(result.start, result.end);
    setSpinning(true);

    try {
      await RNG.reels.spin(digits, {
        reducedMotion: prefersReducedMotion(),
        onReelStop: function (index) {
          if (!muted) {
            RNG.sound.stop(index);
          }
        }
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
        addHistory(value, result.start, result.end);

        if (!muted) {
          RNG.sound.win();
        }

        announce("Result: " + value + ".");
      }
    }
  }

  function handleEnterKey(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleDraw(event);
    }
  }

  function handleDrawClick(event) {
    event.preventDefault();
    handleDraw(event);
  }

  function init() {
    RNG.reels.mount(elements.reels);

    const saved = RNG.storage.loadLimits(DEFAULT_LIMITS);
    history = RNG.storage.loadHistory();
    muted = RNG.storage.loadMuted();

    elements.start.value = String(saved.start);
    elements.end.value = String(saved.end);
    updateRangeSummary(saved.start, saved.end);
    showPlaceholder(saved.end);
    applyMuted();
    renderHistory();
    initTheme();

    elements.form.addEventListener("submit", handleDraw);
    elements.drawButton.addEventListener("click", handleDrawClick);
    elements.start.addEventListener("input", handleInput);
    elements.end.addEventListener("input", handleInput);
    elements.start.addEventListener("keydown", handleEnterKey);
    elements.end.addEventListener("keydown", handleEnterKey);
    elements.soundToggle.addEventListener("click", handleSoundToggle);
    elements.themeToggle.addEventListener("click", handleThemeToggle);
    elements.clearHistory.addEventListener("click", handleClearHistory);
  }

  init();
})(window);
