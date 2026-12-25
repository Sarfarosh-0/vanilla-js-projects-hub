(() => {
  "use strict";

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const KEY_TO_DIR = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right",
  };

  function isOpposite(a, b) {
    return a.x + b.x === 0 && a.y + b.y === 0;
  }

  function createInputController(handlers) {
    let queue = [];
    let currentDir = DIRECTIONS.right;

    function reset(dir = DIRECTIONS.right) {
      queue = [];
      currentDir = dir;
    }

    function enqueueDirection(dirName) {
      const next = DIRECTIONS[dirName];
      if (!next) return;
      const last = queue.length > 0 ? queue[queue.length - 1] : currentDir;
      if (isOpposite(next, last)) return;
      if (next.x === last.x && next.y === last.y) return;
      if (queue.length < 2) {
        queue.push(next);
      }
    }

    function consumeDirection() {
      if (queue.length > 0) {
        currentDir = queue.shift();
      }
      return currentDir;
    }

    document.addEventListener("keydown", (event) => {
      const dirName = KEY_TO_DIR[event.key];
      if (dirName) {
        if (event.key.startsWith("Arrow") && handlers.isPlaying()) {
          event.preventDefault();
        }
        handlers.onDirection(dirName);
        return;
      }

      if (event.key === "p" || event.key === "P" || event.key === "Escape") {
        handlers.onTogglePause();
        return;
      }

      if (
        (event.key === "Enter" || event.key === " ") &&
        document.activeElement === document.body
      ) {
        event.preventDefault();
        handlers.onPrimaryAction();
      }
    });

    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dirName = btn.getAttribute("data-dir");
        if (dirName) {
          handlers.onDirection(dirName);
        }
      });
    });

    return {
      DIRECTIONS,
      reset,
      enqueueDirection,
      consumeDirection,
    };
  }

  window.SnakeInput = {
    DIRECTIONS,
    createInputController,
  };
})();
