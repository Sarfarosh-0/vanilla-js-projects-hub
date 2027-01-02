(() => {
  const STORAGE_KEY = "word-counter:draft";
  const WORDS_PER_MINUTE = 200;
  const SAVE_DELAY_MS = 300;
  const SR_DELAY_MS = 1200;

  const textInput = document.getElementById("text-input");
  const saveStatusEl = document.getElementById("save-status");
  const copyBtn = document.getElementById("copy-btn");
  const clearBtn = document.getElementById("clear-btn");
  const statusBar = document.getElementById("status-bar");
  const statusMessageEl = document.getElementById("status-message");
  const undoBtn = document.getElementById("undo-btn");
  const srStatusEl = document.getElementById("sr-status");

  const statWordsEl = document.getElementById("stat-words");
  const statCharsEl = document.getElementById("stat-chars");
  const statCharsNoSpacesEl = document.getElementById("stat-chars-no-spaces");
  const statSentencesEl = document.getElementById("stat-sentences");
  const statLinesEl = document.getElementById("stat-lines");
  const statReadingTimeEl = document.getElementById("stat-reading-time");

  const numberFormatter = new Intl.NumberFormat();

  let storageAvailable = true;
  let lastClearedText = "";
  let saveTimer = null;
  let srTimer = null;
  let copyResetTimer = null;
  let statusHideTimer = null;

  // Match letter/number tokens, allowing internal apostrophes or hyphens.
  function countWords(text) {
    if (!text) return 0;
    const matches = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
    return matches ? matches.length : 0;
  }

  function countCharsWithSpaces(text) {
    return text.length;
  }

  function countCharsWithoutSpaces(text) {
    return text.replace(/\s/g, "").length;
  }

  // Split on sentence-ending punctuation followed by whitespace/end, or line breaks,
  // ignoring fragments that have no letters or numbers (e.g. punctuation-only input).
  function countSentences(text) {
    if (!/[\p{L}\p{N}]/u.test(text)) return 0;
    const parts = text
      .trim()
      .split(/[.!?…]+(?:\s+|$)|\r?\n+/)
      .filter((part) => /[\p{L}\p{N}]/u.test(part));
    return parts.length;
  }

  function countLines(text) {
    if (text.length === 0) return 0;
    return text.split(/\r\n|\r|\n/).length;
  }

  function formatReadingTime(wordCount) {
    if (!Number.isFinite(wordCount) || wordCount <= 0) return "0 min";
    if (wordCount < WORDS_PER_MINUTE) return "< 1 min";
    const minutes = Math.round(wordCount / WORDS_PER_MINUTE);
    return `${numberFormatter.format(minutes)} min`;
  }

  function getStats(text) {
    const words = countWords(text);
    const chars = countCharsWithSpaces(text);
    const charsNoSpaces = countCharsWithoutSpaces(text);
    const sentences = countSentences(text);
    const lines = countLines(text);
    const readingTime = formatReadingTime(words);

    return { words, chars, charsNoSpaces, sentences, lines, readingTime };
  }

  function renderStats(stats) {
    statWordsEl.textContent = numberFormatter.format(stats.words);
    statCharsEl.textContent = numberFormatter.format(stats.chars);
    statCharsNoSpacesEl.textContent = numberFormatter.format(stats.charsNoSpaces);
    statSentencesEl.textContent = numberFormatter.format(stats.sentences);
    statLinesEl.textContent = numberFormatter.format(stats.lines);
    statReadingTimeEl.textContent = stats.readingTime;
  }

  function announce(message) {
    srStatusEl.textContent = "";
    window.setTimeout(() => {
      srStatusEl.textContent = message;
    }, 20);
  }

  function scheduleStatsAnnouncement(stats) {
    window.clearTimeout(srTimer);
    srTimer = window.setTimeout(() => {
      const wordLabel = stats.words === 1 ? "word" : "words";
      const charLabel = stats.chars === 1 ? "character" : "characters";
      announce(
        `${numberFormatter.format(stats.words)} ${wordLabel}, ${numberFormatter.format(stats.chars)} ${charLabel}, reading time ${stats.readingTime}.`
      );
    }, SR_DELAY_MS);
  }

  function showStatus(message, options = {}) {
    const { tone = "info", showUndo = false, autoHideMs = 0 } = options;
    window.clearTimeout(statusHideTimer);

    statusMessageEl.textContent = message;
    statusBar.dataset.tone = tone;
    undoBtn.hidden = !showUndo;
    statusBar.hidden = false;

    if (autoHideMs > 0) {
      statusHideTimer = window.setTimeout(() => {
        hideStatus();
      }, autoHideMs);
    }
  }

  function hideStatus() {
    window.clearTimeout(statusHideTimer);
    statusBar.hidden = true;
    statusMessageEl.textContent = "";
    undoBtn.hidden = true;
    delete statusBar.dataset.tone;
  }

  function updateClearButtonState() {
    clearBtn.disabled = textInput.value.length === 0;
  }

  function saveDraft(text) {
    if (!storageAvailable) return;

    try {
      const payload = JSON.stringify({ text, updatedAt: Date.now() });
      window.localStorage.setItem(STORAGE_KEY, payload);
      saveStatusEl.textContent = text.length > 0 ? "Draft saved" : "Ready";
    } catch {
      storageAvailable = false;
      saveStatusEl.textContent = "Storage unavailable";
      showStatus(
        "Could not save draft to local storage. Changes will only last for this session.",
        { tone: "warning" }
      );
    }
  }

  function loadDraft() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      storageAvailable = false;
      saveStatusEl.textContent = "Storage unavailable";
      showStatus(
        "Local storage is blocked or unavailable. Your draft will not be saved after closing this page.",
        { tone: "warning" }
      );
      return "";
    }

    if (!raw) return "";

    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && typeof parsed.text === "string") {
        if (parsed.text.length > 0) {
          saveStatusEl.textContent = "Draft restored";
        }
        return parsed.text;
      }
      throw new Error("Invalid draft format");
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore cleanup errors if storage became unavailable.
      }
      saveStatusEl.textContent = "Ready";
      showStatus("Saved draft data was corrupted and has been reset.", {
        tone: "warning",
      });
      return "";
    }
  }

  function buildSummaryText(stats) {
    return [
      `Words: ${numberFormatter.format(stats.words)}`,
      `Characters: ${numberFormatter.format(stats.chars)} (${numberFormatter.format(stats.charsNoSpaces)} without spaces)`,
      `Sentences: ${numberFormatter.format(stats.sentences)}`,
      `Lines: ${numberFormatter.format(stats.lines)}`,
      `Reading time: ${stats.readingTime}`,
    ].join(" | ");
  }

  function fallbackCopy(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-9999px";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, helper.value.length);

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }

    document.body.removeChild(helper);
    return copied;
  }

  async function copySummary() {
    const summary = buildSummaryText(getStats(textInput.value));
    let copied = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(summary);
        copied = true;
      } catch {
        copied = fallbackCopy(summary);
      }
    } else {
      copied = fallbackCopy(summary);
    }

    window.clearTimeout(copyResetTimer);
    if (copied) {
      copyBtn.textContent = "Copied!";
      copyResetTimer = window.setTimeout(() => {
        copyBtn.textContent = "Copy Summary";
      }, 2000);
      showStatus("Summary copied to clipboard.", { autoHideMs: 3000 });
      announce("Summary copied to clipboard.");
    } else {
      showStatus("Could not copy summary. Check clipboard permissions.", {
        tone: "warning",
        autoHideMs: 4000,
      });
      announce("Could not copy summary.");
    }
  }

  function handleInput() {
    if (lastClearedText) {
      lastClearedText = "";
      if (!undoBtn.hidden) hideStatus();
    }

    const text = textInput.value;
    const stats = getStats(text);
    renderStats(stats);
    updateClearButtonState();
    scheduleStatsAnnouncement(stats);

    if (storageAvailable) {
      saveStatusEl.textContent = "Saving...";
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => saveDraft(text), SAVE_DELAY_MS);
    }
  }

  function handleClear() {
    if (textInput.value.length === 0) return;

    window.clearTimeout(saveTimer);
    window.clearTimeout(srTimer);

    lastClearedText = textInput.value;
    textInput.value = "";

    renderStats(getStats(""));
    updateClearButtonState();
    saveDraft("");

    showStatus("Draft cleared.", { showUndo: true });
    announce("Draft cleared. Press Undo to restore.");
    textInput.focus();
  }

  function handleUndo() {
    if (!lastClearedText) return;

    const restored = lastClearedText;
    lastClearedText = "";
    textInput.value = restored;

    const stats = getStats(restored);
    renderStats(stats);
    updateClearButtonState();
    saveDraft(restored);

    hideStatus();
    announce("Draft restored.");
    textInput.focus();
  }

  function init() {
    const initialDraft = loadDraft();
    if (initialDraft) {
      textInput.value = initialDraft;
    }

    renderStats(getStats(textInput.value));
    updateClearButtonState();

    textInput.addEventListener("input", handleInput);
    copyBtn.addEventListener("click", copySummary);
    clearBtn.addEventListener("click", handleClear);
    undoBtn.addEventListener("click", handleUndo);
  }

  init();
})();
