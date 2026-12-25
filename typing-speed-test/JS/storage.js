(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});

  const KEY_PREFIX = "typing-speed-test:";
  const HISTORY_KEY = KEY_PREFIX + "history";
  const BEST_SCORES_KEY = KEY_PREFIX + "best-scores";
  const MAX_HISTORY = 20;

  const VALID_MODES = new Set(["time", "words", "quote"]);
  const VALID_TIME_LENGTHS = new Set([15, 30, 60]);
  const VALID_WORD_LENGTHS = new Set([25, 50, 100]);
  const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

  let memoryHistory = [];
  let memoryBestScores = {};

  function safeGetItem(key) {
    try {
      if (typeof root.localStorage === "undefined") {
        return { ok: false, value: null };
      }
      return { ok: true, value: root.localStorage.getItem(key) };
    } catch (err) {
      return { ok: false, value: null };
    }
  }

  function safeSetItem(key, value) {
    try {
      if (typeof root.localStorage === "undefined") return false;
      root.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeRemoveItem(key) {
    try {
      if (typeof root.localStorage === "undefined") return false;
      root.localStorage.removeItem(key);
      return true;
    } catch (err) {
      return false;
    }
  }

  function isValidNumber(val, min, max) {
    return (
      typeof val === "number" &&
      Number.isFinite(val) &&
      val >= min &&
      (typeof max !== "number" || val <= max)
    );
  }

  function sanitizeConfig(mode, length, difficulty) {
    if (!VALID_MODES.has(mode)) return null;

    if (mode === "time") {
      if (!VALID_TIME_LENGTHS.has(length)) return null;
      if (!VALID_DIFFICULTIES.has(difficulty)) return null;
      return { mode: mode, length: length, difficulty: difficulty };
    }

    if (mode === "words") {
      if (!VALID_WORD_LENGTHS.has(length)) return null;
      if (!VALID_DIFFICULTIES.has(difficulty)) return null;
      return { mode: mode, length: length, difficulty: difficulty };
    }

    return { mode: "quote", length: null, difficulty: null };
  }

  function getBestScoreKey(mode, length, difficulty) {
    if (mode === "quote") return "quote";
    return mode + ":" + String(length) + ":" + String(difficulty);
  }

  function formatConfigLabel(mode, length, difficulty) {
    if (mode === "quote") return "Quote";
    const modeLabel = mode === "time" ? "Time" : "Words";
    const lenLabel = mode === "time" ? length + "s" : length + " words";
    const diffLabel = difficulty
      ? difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
      : "";
    return modeLabel + " " + lenLabel + " · " + diffLabel;
  }

  function sanitizeHistoryEntry(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

    const config = sanitizeConfig(raw.mode, raw.length, raw.difficulty);
    if (!config) return null;

    if (
      !isValidNumber(raw.wpm, 0, 1000) ||
      !isValidNumber(raw.rawWpm, 0, 1000) ||
      !isValidNumber(raw.accuracy, 0, 100) ||
      !isValidNumber(raw.durationSec, 0, 86400) ||
      !isValidNumber(raw.correctChars, 0, 100000) ||
      !isValidNumber(raw.totalKeystrokes, 0, 100000)
    ) {
      return null;
    }

    const timestamp = isValidNumber(raw.timestamp, 0)
      ? Math.floor(raw.timestamp)
      : Date.now();

    return {
      id: typeof raw.id === "string" && raw.id.length > 0 ? raw.id.slice(0, 64) : String(timestamp),
      timestamp: timestamp,
      mode: config.mode,
      length: config.length,
      difficulty: config.difficulty,
      wpm: Math.round(raw.wpm),
      rawWpm: Math.round(raw.rawWpm),
      accuracy: Math.round(raw.accuracy),
      durationSec: Number(raw.durationSec.toFixed(1)),
      correctChars: Math.round(raw.correctChars),
      totalKeystrokes: Math.round(raw.totalKeystrokes),
      isNewBest: Boolean(raw.isNewBest)
    };
  }

  function sanitizeBestEntry(raw, key) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

    let config = null;
    if (key === "quote") {
      config = { mode: "quote", length: null, difficulty: null };
    } else if (typeof key === "string") {
      const parts = key.split(":");
      if (parts.length === 3) {
        config = sanitizeConfig(parts[0], Number(parts[1]), parts[2]);
      }
    }
    if (!config) return null;

    if (
      !isValidNumber(raw.wpm, 0, 1000) ||
      !isValidNumber(raw.rawWpm, 0, 1000) ||
      !isValidNumber(raw.accuracy, 0, 100)
    ) {
      return null;
    }

    return {
      mode: config.mode,
      length: config.length,
      difficulty: config.difficulty,
      wpm: Math.round(raw.wpm),
      rawWpm: Math.round(raw.rawWpm),
      accuracy: Math.round(raw.accuracy),
      timestamp: isValidNumber(raw.timestamp, 0) ? Math.floor(raw.timestamp) : Date.now()
    };
  }

  function loadHistory() {
    const read = safeGetItem(HISTORY_KEY);
    if (!read.ok) {
      return memoryHistory.slice();
    }

    if (!read.value) {
      memoryHistory = [];
      return [];
    }

    try {
      const parsed = JSON.parse(read.value);
      if (!Array.isArray(parsed)) {
        memoryHistory = [];
        return [];
      }
      const valid = [];
      for (let i = 0; i < parsed.length && valid.length < MAX_HISTORY; i++) {
        const clean = sanitizeHistoryEntry(parsed[i]);
        if (clean) valid.push(clean);
      }
      memoryHistory = valid;
      return valid.slice();
    } catch (err) {
      memoryHistory = [];
      return [];
    }
  }

  function loadBestScores() {
    const read = safeGetItem(BEST_SCORES_KEY);
    if (!read.ok) {
      return Object.assign({}, memoryBestScores);
    }

    if (!read.value) {
      memoryBestScores = {};
      return {};
    }

    try {
      const parsed = JSON.parse(read.value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        memoryBestScores = {};
        return {};
      }
      const validMap = {};
      const keys = Object.keys(parsed);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const clean = sanitizeBestEntry(parsed[key], key);
        if (clean) {
          const canonicalKey = getBestScoreKey(clean.mode, clean.length, clean.difficulty);
          validMap[canonicalKey] = clean;
        }
      }
      memoryBestScores = validMap;
      return Object.assign({}, validMap);
    } catch (err) {
      memoryBestScores = {};
      return {};
    }
  }

  function recordResult(rawResult) {
    const history = loadHistory();
    const bestScores = loadBestScores();

    const candidate = Object.assign({}, rawResult, {
      id:
        typeof rawResult.id === "string"
          ? rawResult.id
          : String(Date.now()) + "-" + Math.random().toString(16).slice(2, 8),
      timestamp: Date.now()
    });

    const cleanEntry = sanitizeHistoryEntry(candidate);
    if (!cleanEntry) {
      return { entry: null, isNewBest: false, history: history, bestScores: bestScores };
    }

    const bestKey = getBestScoreKey(
      cleanEntry.mode,
      cleanEntry.length,
      cleanEntry.difficulty
    );
    const prevBest = bestScores[bestKey];
    const isNewBest = cleanEntry.wpm > 0 && (!prevBest || cleanEntry.wpm > prevBest.wpm);

    cleanEntry.isNewBest = isNewBest;

    if (isNewBest) {
      bestScores[bestKey] = {
        mode: cleanEntry.mode,
        length: cleanEntry.length,
        difficulty: cleanEntry.difficulty,
        wpm: cleanEntry.wpm,
        rawWpm: cleanEntry.rawWpm,
        accuracy: cleanEntry.accuracy,
        timestamp: cleanEntry.timestamp
      };
      memoryBestScores = bestScores;
      safeSetItem(BEST_SCORES_KEY, JSON.stringify(bestScores));
    }

    const nextHistory = [cleanEntry].concat(history).slice(0, MAX_HISTORY);
    memoryHistory = nextHistory;
    safeSetItem(HISTORY_KEY, JSON.stringify(nextHistory));

    return {
      entry: cleanEntry,
      isNewBest: isNewBest,
      history: nextHistory.slice(),
      bestScores: Object.assign({}, bestScores)
    };
  }

  function clearAll() {
    memoryHistory = [];
    memoryBestScores = {};
    safeRemoveItem(HISTORY_KEY);
    safeRemoveItem(BEST_SCORES_KEY);
  }

  function formatTimestamp(ts) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(ts));
    } catch (err) {
      return "";
    }
  }

  function renderBestScores(container) {
    if (!container) return;
    const bestScores = loadBestScores();
    const keys = Object.keys(bestScores);

    container.textContent = "";
    if (keys.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "No personal bests yet.";
      container.appendChild(empty);
      return;
    }

    keys.sort();
    const frag = document.createDocumentFragment();

    for (let i = 0; i < keys.length; i++) {
      const item = bestScores[keys[i]];
      const card = document.createElement("article");
      card.className = "best-card";

      const label = document.createElement("span");
      label.className = "best-card-label";
      label.textContent = formatConfigLabel(item.mode, item.length, item.difficulty);

      const wpm = document.createElement("span");
      wpm.className = "best-card-wpm";
      wpm.textContent = String(item.wpm) + " WPM";

      const meta = document.createElement("span");
      meta.className = "best-card-meta";
      meta.textContent = item.accuracy + "% acc · " + item.rawWpm + " raw";

      card.append(label, wpm, meta);
      frag.appendChild(card);
    }

    container.appendChild(frag);
  }

  function renderHistory(container) {
    if (!container) return;
    const history = loadHistory();

    container.textContent = "";
    if (history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "Complete a test to save your score.";
      container.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < history.length; i++) {
      const item = history[i];
      const row = document.createElement("div");
      row.className = "history-row";

      const main = document.createElement("div");
      main.className = "history-row-main";

      const wpm = document.createElement("span");
      wpm.className = "history-wpm";
      wpm.textContent = String(item.wpm) + " WPM";

      const stats = document.createElement("span");
      stats.className = "history-stats";
      stats.textContent = item.rawWpm + " raw · " + item.accuracy + "% acc";

      main.append(wpm, stats);

      const meta = document.createElement("div");
      meta.className = "history-row-meta";

      const configTag = document.createElement("span");
      configTag.className = "history-tag";
      configTag.textContent = formatConfigLabel(item.mode, item.length, item.difficulty);
      meta.appendChild(configTag);

      if (item.isNewBest) {
        const bestTag = document.createElement("span");
        bestTag.className = "history-best-tag";
        bestTag.textContent = "Best";
        meta.appendChild(bestTag);
      }

      const dateSpan = document.createElement("span");
      dateSpan.textContent = formatTimestamp(item.timestamp);
      meta.appendChild(dateSpan);

      row.append(main, meta);
      frag.appendChild(row);
    }

    container.appendChild(frag);
  }

  app.storage = {
    HISTORY_KEY: HISTORY_KEY,
    BEST_SCORES_KEY: BEST_SCORES_KEY,
    getBestScoreKey: getBestScoreKey,
    loadHistory: loadHistory,
    loadBestScores: loadBestScores,
    recordResult: recordResult,
    clearAll: clearAll,
    renderBestScores: renderBestScores,
    renderHistory: renderHistory
  };
})(typeof window !== "undefined" ? window : globalThis);
