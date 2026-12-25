(() => {
  "use strict";

  const GRID_SIZE = 20;
  const BASE_TICK_MS = 150;
  const MIN_TICK_MS = 70;
  const SPEED_STEP_MS = 3;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score-value");
  const bestEl = document.getElementById("best-value");
  const speedEl = document.getElementById("speed-value");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const overlayAction = document.getElementById("overlay-action");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const statusEl = document.getElementById("status-message");

  const cellSize = canvas.width / GRID_SIZE;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let state = "idle"; // 'idle' | 'playing' | 'paused' | 'gameover' | 'won'
  let snake = [];
  let food = { x: 12, y: 10 };
  let score = 0;
  let bestScore = window.SnakeStorage.loadBestScore();
  let tickMs = BASE_TICK_MS;
  let accumulator = 0;
  let lastFrameTime = 0;
  let rafId = null;

  const input = window.SnakeInput.createInputController({
    isPlaying: () => state === "playing",
    onDirection: (dirName) => {
      if (state === "idle") {
        startGame();
      }
      if (state === "playing") {
        input.enqueueDirection(dirName);
      }
    },
    onTogglePause: () => {
      if (state === "playing") {
        pauseGame("Paused");
      } else if (state === "paused") {
        resumeGame();
      }
    },
    onPrimaryAction: () => {
      if (state === "idle" || state === "gameover" || state === "won") {
        startGame();
      } else if (state === "paused") {
        resumeGame();
      }
    },
  });

  function setStatus(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(bestScore);
    const speedMultiplier = (BASE_TICK_MS / tickMs).toFixed(1);
    speedEl.textContent = `${speedMultiplier}x`;
  }

  function showOverlay(title, subtitle, actionLabel) {
    overlayTitle.textContent = title;
    overlaySubtitle.textContent = subtitle;
    overlayAction.textContent = actionLabel;
    overlay.hidden = false;
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function spawnFood() {
    const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
    const empty = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (!occupied.has(`${x},${y}`)) {
          empty.push({ x, y });
        }
      }
    }
    if (empty.length === 0) return null;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function resetBoard() {
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    input.reset(window.SnakeInput.DIRECTIONS.right);
    score = 0;
    tickMs = BASE_TICK_MS;
    accumulator = 0;
    food = spawnFood() || { x: 15, y: 10 };
    updateHud();
    draw();
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop() {
    stopLoop();
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function startGame() {
    resetBoard();
    state = "playing";
    hideOverlay();
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pause";
    setStatus("Game started.");
    startLoop();
  }

  function pauseGame(reason = "Paused") {
    if (state !== "playing") return;
    state = "paused";
    stopLoop();
    pauseBtn.textContent = "Resume";
    showOverlay("Game Paused", "Press Resume, P, or Escape to continue.", "Resume");
    setStatus(reason);
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    hideOverlay();
    pauseBtn.textContent = "Pause";
    setStatus("Game resumed.");
    startLoop();
  }

  function endGame(won) {
    state = won ? "won" : "gameover";
    stopLoop();
    pauseBtn.disabled = true;
    pauseBtn.textContent = "Pause";

    let statusNote = won ? `You filled the board! Final score: ${score}.` : `Game over. Final score: ${score}.`;
    if (score > bestScore) {
      bestScore = score;
      const saved = window.SnakeStorage.saveBestScore(bestScore);
      updateHud();
      statusNote += saved ? " New best score!" : " New best score (storage unavailable).";
    }

    showOverlay(
      won ? "You Win!" : "Game Over",
      `Final score: ${score} · Best: ${bestScore}`,
      "Play Again",
    );
    setStatus(statusNote);
    overlayAction.focus();
  }

  function step() {
    const dir = input.consumeDirection();
    const head = snake[0];
    const nextHead = { x: head.x + dir.x, y: head.y + dir.y };

    // Wall collision
    if (
      nextHead.x < 0 ||
      nextHead.x >= GRID_SIZE ||
      nextHead.y < 0 ||
      nextHead.y >= GRID_SIZE
    ) {
      endGame(false);
      return;
    }

    const willEat = food !== null && nextHead.x === food.x && nextHead.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);

    // Self collision
    if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
      endGame(false);
      return;
    }

    snake.unshift(nextHead);
    if (willEat) {
      score += 1;
      tickMs = Math.max(MIN_TICK_MS, BASE_TICK_MS - score * SPEED_STEP_MS);
      const nextFood = spawnFood();
      if (!nextFood) {
        food = null;
        updateHud();
        draw();
        endGame(true);
        return;
      }
      food = nextFood;
      updateHud();
    } else {
      snake.pop();
    }
  }

  function draw() {
    // Background
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid lines
    ctx.strokeStyle = "rgba(51, 65, 85, 0.35)";
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = i * cellSize;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }

    // Food
    if (food) {
      const cx = food.x * cellSize + cellSize / 2;
      const cy = food.y * cellSize + cellSize / 2;
      const baseRadius = cellSize * 0.36;
      const pulse = reducedMotion ? 0 : Math.sin(performance.now() / 180) * 1.2;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3, baseRadius + pulse), 0, Math.PI * 2);
      ctx.fill();
    }

    // Snake
    snake.forEach((seg, idx) => {
      const pad = 1.5;
      ctx.fillStyle = idx === 0 ? "#4ade80" : "#22c55e";
      ctx.fillRect(
        seg.x * cellSize + pad,
        seg.y * cellSize + pad,
        cellSize - pad * 2,
        cellSize - pad * 2,
      );
    });
  }

  function loop(now) {
    if (state !== "playing") return;
    const delta = Math.min(now - lastFrameTime, 100);
    lastFrameTime = now;
    accumulator += delta;

    while (accumulator >= tickMs && state === "playing") {
      accumulator -= tickMs;
      step();
    }

    draw();
    if (state === "playing") {
      rafId = requestAnimationFrame(loop);
    }
  }

  overlayAction.addEventListener("click", () => {
    if (state === "paused") {
      resumeGame();
    } else {
      startGame();
    }
  });

  pauseBtn.addEventListener("click", () => {
    if (state === "playing") {
      pauseGame("Paused");
    } else if (state === "paused") {
      resumeGame();
    }
  });

  restartBtn.addEventListener("click", () => {
    startGame();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") {
      pauseGame("Auto-paused while tab was hidden.");
    }
  });

  // Initial board render
  resetBoard();
  showOverlay(
    "Ready to Play",
    "Use Arrow keys, WASD, or the directional pad below.",
    "Start Game",
  );
})();
