/* =====================================================================
   Password Strength Analyzer — UI Controller (JS/app.js)

   Responsibilities:
   - Connects the DOM elements in index.html to PasswordAnalyzer.
   - Never duplicates scoring/pattern logic (delegates to analyzer.js).
   - Uses safe DOM APIs only (textContent, createElement, replaceChildren).
   - Never stores, logs, or transmits password values.
   - Keeps password masked by default and announces only meaningful updates.
===================================================================== */

(function () {
  "use strict";

  const analyzer = window.PasswordAnalyzer;
  if (!analyzer || typeof analyzer.analyzePassword !== "function") {
    return;
  }

  // ── Cached DOM References ────────────────────────────────────────────
  const passwordInput = document.getElementById("password-input");
  const charCount = document.getElementById("char-count");

  const toggleBtn = document.getElementById("toggle-visibility-btn");
  const toggleLabel = document.getElementById("toggle-visibility-label");
  const iconEye = toggleBtn.querySelector(".icon-eye");
  const iconEyeOff = toggleBtn.querySelector(".icon-eye-off");

  const clearBtn = document.getElementById("clear-btn");
  const brandMark = document.querySelector(".brand-mark");

  const strengthLabel = document.getElementById("strength-label");
  const strengthScore = document.getElementById("strength-score");
  const strengthMeter = document.getElementById("strength-meter");
  const strengthFill = document.getElementById("strength-fill");

  const srStatus = document.getElementById("sr-status");

  const checklistElements = {
    recommendedLength: document.getElementById("check-recommended-length"),
    uppercase: document.getElementById("check-uppercase"),
    lowercase: document.getElementById("check-lowercase"),
    number: document.getElementById("check-number"),
    special: document.getElementById("check-special"),
  };

  const warningsEmpty = document.getElementById("warnings-empty");
  const warningsList = document.getElementById("warnings-list");

  const suggestionsEmpty = document.getElementById("suggestions-empty");
  const suggestionsList = document.getElementById("suggestions-list");

  // Track last announced strength level so screen readers aren't spammed
  // on every keystroke when the strength tier hasn't changed.
  let lastAnnouncedLevel = "empty";

  // ── Safe DOM Helpers ─────────────────────────────────────────────────

  /**
   * Builds a list of <li> elements using textContent only (no innerHTML),
   * so HTML-like password characters or strings can never be executed.
   */
  function renderTextList(listElement, emptyElement, items, emptyMessage) {
    if (!Array.isArray(items) || items.length === 0) {
      listElement.replaceChildren();
      listElement.hidden = true;
      emptyElement.textContent = emptyMessage;
      emptyElement.hidden = false;
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item;
      fragment.appendChild(li);
    }

    listElement.replaceChildren(fragment);
    listElement.hidden = false;
    emptyElement.hidden = true;
  }

  /**
   * Updates the screen-reader live region with a concise message.
   */
  function announce(message) {
    srStatus.textContent = "";
    srStatus.textContent = message;
  }

  // ── Component Render Functions ───────────────────────────────────────

  function updateCharCount(length) {
    charCount.textContent = length === 1 ? "1 character" : `${length} characters`;
  }

  function updateStrengthMeter(result) {
    const scoreText = `${result.score} / ${result.maxScore}`;
    const valueText = result.isEmpty
      ? "Enter a password, 0 out of 100"
      : `${result.label}, ${result.score} out of ${result.maxScore}`;

    strengthLabel.textContent = result.label;
    strengthLabel.dataset.level = result.level;
    strengthScore.textContent = scoreText;

    // Progress meter width always reflects the actual final numeric score.
    strengthFill.style.width = `${result.score}%`;
    strengthFill.dataset.level = result.level;

    strengthLabel.dataset.level = result.level;
    strengthScore.dataset.level = result.level;
    if (brandMark) {
      brandMark.dataset.level = result.level;
    }

    strengthMeter.setAttribute("aria-valuenow", String(result.score));
    strengthMeter.setAttribute("aria-valuetext", valueText);
  }

  function updateChecklist(checks, isEmpty) {
    for (const [key, element] of Object.entries(checklistElements)) {
      if (!element) continue;

      const statusText = element.querySelector(".check-status");
      if (isEmpty) {
        element.dataset.state = "neutral";
        if (statusText) statusText.textContent = "Not evaluated";
      } else if (checks[key]) {
        element.dataset.state = "met";
        if (statusText) statusText.textContent = "Present";
      } else {
        element.dataset.state = "unmet";
        if (statusText) statusText.textContent = "Not present";
      }
    }
  }

  function updateFeedbackSections(result) {
    if (result.isEmpty) {
      renderTextList(
        warningsList,
        warningsEmpty,
        [],
        "Enter a password to check for weak or predictable patterns."
      );
      renderTextList(
        suggestionsList,
        suggestionsEmpty,
        [],
        "Improvement tips will appear here as you type."
      );
      return;
    }

    renderTextList(
      warningsList,
      warningsEmpty,
      result.warnings,
      "No common weaknesses or predictable patterns detected."
    );
    renderTextList(
      suggestionsList,
      suggestionsEmpty,
      result.suggestions,
      "No additional suggestions right now."
    );
  }

  function renderAnalysis(result, shouldAnnounce) {
    updateCharCount(result.length);
    updateStrengthMeter(result);
    updateChecklist(result.checks, result.isEmpty);
    updateFeedbackSections(result);

    clearBtn.disabled = result.isEmpty;

    if (shouldAnnounce && result.level !== lastAnnouncedLevel) {
      if (result.isEmpty) {
        announce("Password cleared.");
      } else {
        announce(`Password strength: ${result.label}, ${result.score} out of ${result.maxScore}.`);
      }
    }
    lastAnnouncedLevel = result.level;
  }

  // ── Visibility & Reset Controls ──────────────────────────────────────

  /**
   * Sets password visibility state while keeping the toggle button's
   * accessible name consistent ("Show password") with aria-pressed.
   * Uses toggleAttribute("hidden") because SVGElement does not implement
   * the HTMLElement.hidden IDL property in browsers.
   */
  function setPasswordVisible(visible) {
    passwordInput.type = visible ? "text" : "password";
    toggleBtn.setAttribute("aria-pressed", String(visible));
    toggleLabel.textContent = visible ? "Hide" : "Show";
    iconEye.toggleAttribute("hidden", visible);
    iconEyeOff.toggleAttribute("hidden", !visible);
  }

  function handlePasswordInput() {
    const result = analyzer.analyzePassword(passwordInput.value);
    renderAnalysis(result, true);
  }

  function handleToggleVisibility() {
    const isCurrentlyVisible = toggleBtn.getAttribute("aria-pressed") === "true";
    setPasswordVisible(!isCurrentlyVisible);
  }

  function handleClear() {
    passwordInput.value = "";
    setPasswordVisible(false);

    const emptyResult = analyzer.analyzePassword("");
    renderAnalysis(emptyResult, false);
    announce("Password cleared and analysis reset.");
    lastAnnouncedLevel = "empty";

    passwordInput.focus();
  }

  // ── Event Binding & Initialization ───────────────────────────────────

  passwordInput.addEventListener("input", handlePasswordInput);
  toggleBtn.addEventListener("click", handleToggleVisibility);
  clearBtn.addEventListener("click", handleClear);

  // Initialize safely in the neutral empty state.
  setPasswordVisible(false);
  renderAnalysis(analyzer.analyzePassword(""), false);
})();
