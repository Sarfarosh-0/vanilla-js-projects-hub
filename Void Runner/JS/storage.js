(function (global) {
  "use strict";

  const BEST_KEY = "void-runner:best";
  const MUTED_KEY = "void-runner:muted";

  function reportStorageError(message, error) {
    console.warn(message, error);
  }

  global.VoidRunnerStorage = {
    readBest: function () {
      try {
        const value = Number(window.localStorage.getItem(BEST_KEY));
        return Number.isFinite(value) && value >= 0 ? value : 0;
      } catch (error) {
        reportStorageError("Void Runner could not read saved progress.", error);
        return 0;
      }
    },
    saveBest: function (value) {
      try {
        window.localStorage.setItem(BEST_KEY, String(value));
      } catch (error) {
        reportStorageError("Void Runner could not save progress.", error);
      }
    },
    readMuted: function () {
      try {
        return window.localStorage.getItem(MUTED_KEY) === "true";
      } catch (error) {
        reportStorageError("Void Runner could not read sound settings.", error);
        return false;
      }
    },
    saveMuted: function (value) {
      try {
        window.localStorage.setItem(MUTED_KEY, String(value));
      } catch (error) {
        reportStorageError("Void Runner could not save sound settings.", error);
      }
    }
  };
})(window);
