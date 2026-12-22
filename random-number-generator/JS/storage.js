(function (global) {
  "use strict";

  const RNG = (global.RNG = global.RNG || {});
  const PREFIX = "random-number-generator:";
  const KEYS = {
    limits: PREFIX + "limits",
    history: PREFIX + "history",
    muted: PREFIX + "muted",
    theme: PREFIX + "theme"
  };
  const MAX_HISTORY = 10;
  const MIN_LIMIT = 0;
  const MAX_LIMIT = 999999;

  function getStorage() {
    try {
      return global.localStorage || null;
    } catch (error) {
      return null;
    }
  }

  function readJSON(key, fallback) {
    const storage = getStorage();
    if (!storage) {
      return fallback;
    }

    try {
      const raw = storage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    const storage = getStorage();
    if (!storage) {
      return false;
    }

    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function isWholeNumberInRange(value) {
    return (
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= MIN_LIMIT &&
      value <= MAX_LIMIT
    );
  }

  function isValidLimits(start, end) {
    return isWholeNumberInRange(start) && isWholeNumberInRange(end) && start < end;
  }

  function sanitizeEntry(entry) {
    if (!entry || typeof entry !== "object") {
      return null;
    }

    const start = entry.start;
    const end = entry.end;
    const value = entry.value;

    if (!isValidLimits(start, end)) {
      return null;
    }

    if (!isWholeNumberInRange(value) || value < start || value > end) {
      return null;
    }

    return { value: value, start: start, end: end };
  }

  function loadLimits(fallback) {
    const data = readJSON(KEYS.limits, null);

    if (!data || typeof data !== "object") {
      return fallback;
    }

    if (!isValidLimits(data.start, data.end)) {
      return fallback;
    }

    return { start: data.start, end: data.end };
  }

  function saveLimits(start, end) {
    if (!isValidLimits(start, end)) {
      return false;
    }

    return writeJSON(KEYS.limits, { start: start, end: end });
  }

  function loadHistory() {
    const data = readJSON(KEYS.history, []);
    if (!Array.isArray(data)) {
      return [];
    }

    const history = [];

    for (let i = 0; i < data.length && history.length < MAX_HISTORY; i++) {
      const entry = sanitizeEntry(data[i]);
      if (entry) {
        history.push(entry);
      }
    }

    return history;
  }

  function saveHistory(history) {
    const source = Array.isArray(history) ? history : [];
    const clean = [];

    for (let i = 0; i < source.length && clean.length < MAX_HISTORY; i++) {
      const entry = sanitizeEntry(source[i]);
      if (entry) {
        clean.push(entry);
      }
    }

    return writeJSON(KEYS.history, clean);
  }

  function loadMuted() {
    return readJSON(KEYS.muted, false) === true;
  }

  function saveMuted(muted) {
    return writeJSON(KEYS.muted, muted === true);
  }

  function loadTheme() {
    const theme = readJSON(KEYS.theme, null);
    return theme === "light" || theme === "dark" ? theme : null;
  }

  function saveTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
      return false;
    }

    return writeJSON(KEYS.theme, theme);
  }

  RNG.storage = {
    PREFIX: PREFIX,
    KEYS: KEYS,
    MAX_HISTORY: MAX_HISTORY,
    loadLimits: loadLimits,
    saveLimits: saveLimits,
    loadHistory: loadHistory,
    saveHistory: saveHistory,
    loadMuted: loadMuted,
    saveMuted: saveMuted,
    loadTheme: loadTheme,
    saveTheme: saveTheme
  };
})(window);
