(function (global) {
  "use strict";

  global.VoidRunnerInput = {
    attach: function (options) {
      const state = options.state;
      const canvas = options.canvas;
      const pauseButton = options.pauseButton;

      function updatePointer(event) {
        if (state.status === "paused" || state.status === "over") return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        state.target.x = ((event.clientX - rect.left) / rect.width) * 800;
        state.target.y = ((event.clientY - rect.top) / rect.height) * 600;
      }

      function handleKeydown(event) {
        if (event.repeat || (event.key.toLowerCase() !== "p" && event.key !== "Escape")) return;
        if (state.status === "running" || state.status === "paused") {
          event.preventDefault();
          options.togglePause();
        }
      }

      canvas.addEventListener("pointermove", updatePointer);
      canvas.addEventListener("pointerdown", updatePointer);
      pauseButton.addEventListener("click", options.togglePause);
      document.addEventListener("keydown", handleKeydown);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) options.pauseGame();
      });
    }
  };
})(window);
