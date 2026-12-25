(() => {
  "use strict";

  const BEST_KEY = "snake-game:best";

  function loadBestScore() {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      if (raw === null) return 0;
      const parsed = Number(raw);
      if (!Number.isInteger(parsed) || parsed < 0) return 0;
      return parsed;
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(score) {
    if (!Number.isInteger(score) || score < 0) return false;
    try {
      localStorage.setItem(BEST_KEY, String(score));
      return true;
    } catch (_) {
      return false;
    }
  }

  window.SnakeStorage = {
    BEST_KEY,
    loadBestScore,
    saveBestScore,
  };
})();
