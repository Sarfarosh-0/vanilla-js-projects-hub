(function () {
  "use strict";

  const WIDTH = 800;
  const HEIGHT = 600;
  const MIN_SPAWN_DISTANCE = 140;
  const storage = window.VoidRunnerStorage;
  const sound = window.VoidRunnerSound;
  const particles = window.VoidRunnerParticles;
  const input = window.VoidRunnerInput;

  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const scoreValue = document.getElementById("score-value");
  const bestValue = document.getElementById("best-value");
  const messageDisplay = document.getElementById("game-message");
  const startScreen = document.getElementById("start-screen");
  const pauseScreen = document.getElementById("pause-screen");
  const gameOverScreen = document.getElementById("game-over-screen");
  const pauseButton = document.getElementById("pause-button");
  const muteButton = document.getElementById("mute-button");
  const announcement = document.getElementById("game-announcement");
  const reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    status: "ready",
    score: 0,
    best: 0,
    muted: false,
    player: { x: WIDTH / 2 - 10, y: HEIGHT / 2 - 10, size: 20 },
    target: { x: WIDTH / 2, y: HEIGHT / 2 },
    collectible: { x: 0, y: 0, radius: 8 },
    enemies: [],
    particles: [],
    frameId: null,
    lastTime: null,
    messageTimer: null,
    pixelRatio: 1
  };

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function findSafePosition(minX, maxX, minY, maxY) {
    const playerCenterX = state.player.x + state.player.size / 2;
    const playerCenterY = state.player.y + state.player.size / 2;
    let candidate = { x: WIDTH / 2, y: HEIGHT / 2 };
    for (let attempt = 0; attempt < 100; attempt += 1) {
      candidate = {
        x: randomBetween(minX, maxX),
        y: randomBetween(minY, maxY)
      };
      if (Math.hypot(candidate.x - playerCenterX, candidate.y - playerCenterY) >= MIN_SPAWN_DISTANCE) {
        return candidate;
      }
    }
    const corners = [
      { x: minX, y: minY },
      { x: maxX, y: minY },
      { x: minX, y: maxY },
      { x: maxX, y: maxY }
    ];
    return corners.reduce(function (farthest, corner) {
      const cornerDistance = Math.hypot(corner.x - playerCenterX, corner.y - playerCenterY);
      const farthestDistance = Math.hypot(farthest.x - playerCenterX, farthest.y - playerCenterY);
      return cornerDistance > farthestDistance ? corner : farthest;
    }, candidate);
  }

  function spawnCollectible() {
    const position = findSafePosition(30, WIDTH - 30, 30, HEIGHT - 30);
    state.collectible.x = position.x;
    state.collectible.y = position.y;
  }

  function createEnemy() {
    const speed = randomBetween(3.5, 6) * 60;
    const position = findSafePosition(25, WIDTH - 49, 25, HEIGHT - 49);
    state.enemies.push({
      x: position.x,
      y: position.y,
      size: 24,
      dx: speed * (Math.random() > 0.5 ? 1 : -1),
      dy: speed * (Math.random() > 0.5 ? 1 : -1)
    });
  }

  function showMessage(text) {
    if (state.messageTimer !== null) window.clearTimeout(state.messageTimer);
    messageDisplay.textContent = text;
    state.messageTimer = window.setTimeout(function () {
      messageDisplay.textContent = "";
      state.messageTimer = null;
    }, 1200);
  }

  function draw() {
    context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
    context.clearRect(0, 0, WIDTH, HEIGHT);

    context.shadowBlur = 15;
    context.shadowColor = "#00ffaa";
    context.fillStyle = "#00ffaa";
    context.beginPath();
    context.arc(state.collectible.x, state.collectible.y, state.collectible.radius, 0, Math.PI * 2);
    context.fill();

    state.enemies.forEach(function (enemy) {
      context.shadowBlur = 12;
      context.shadowColor = "#ff3355";
      context.fillStyle = "#ff3355";
      context.beginPath();
      context.roundRect(enemy.x, enemy.y, enemy.size, enemy.size, 4);
      context.fill();
    });

    context.shadowBlur = 20;
    context.shadowColor = "rgba(255, 255, 255, 0.8)";
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.roundRect(state.player.x, state.player.y, state.player.size, state.player.size, 4);
    context.fill();
    context.shadowBlur = 0;
    particles.draw(context, state);
  }

  function updateControls() {
    pauseButton.disabled = state.status === "ready" || state.status === "over";
    pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";
  }

  function updateMuteButton() {
    muteButton.textContent = state.muted ? "Sound: Off" : "Sound: On";
    muteButton.setAttribute("aria-label", state.muted ? "Turn sound on" : "Mute sound");
    muteButton.setAttribute("aria-pressed", String(state.muted));
  }

  function cancelFrame() {
    if (state.frameId !== null) {
      window.cancelAnimationFrame(state.frameId);
      state.frameId = null;
    }
  }

  function queueFrame() {
    const shouldAnimate = state.status === "running" ||
      (state.status === "over" && state.particles.length > 0);
    if (shouldAnimate && state.frameId === null) {
      state.frameId = window.requestAnimationFrame(update);
    }
  }

  function gameOver() {
    if (state.status === "over") return;
    state.status = "over";
    cancelFrame();
    state.lastTime = null;
    pauseScreen.hidden = true;
    sound.gameOver(state);
    particles.burst(state, reducedMotion,
      state.player.x + state.player.size / 2,
      state.player.y + state.player.size / 2,
      "#ff557d", 36);
    if (state.score > state.best) {
      state.best = state.score;
      storage.saveBest(state.best);
      bestValue.textContent = String(state.best);
    }
    document.getElementById("final-score").textContent = String(state.score);
    document.getElementById("final-best").textContent = String(state.best);
    gameOverScreen.hidden = false;
    announcement.textContent = "Game over. Score " + state.score + ". Best " + state.best + ".";
    updateControls();
    draw();
    queueFrame();
  }

  function beginRound() {
    cancelFrame();
    state.score = 0;
    state.player.x = WIDTH / 2 - state.player.size / 2;
    state.player.y = HEIGHT / 2 - state.player.size / 2;
    state.target.x = WIDTH / 2;
    state.target.y = HEIGHT / 2;
    state.lastTime = null;
    state.enemies = [];
    state.particles.length = 0;
    scoreValue.textContent = "0";
    messageDisplay.textContent = "";
    if (state.messageTimer !== null) {
      window.clearTimeout(state.messageTimer);
      state.messageTimer = null;
    }
    for (let index = 0; index < 5; index += 1) createEnemy();
    spawnCollectible();
    draw();
  }

  function startGame() {
    if (state.status !== "ready") return;
    sound.unlock(state);
    beginRound();
    state.status = "running";
    startScreen.hidden = true;
    announcement.textContent = "";
    updateControls();
    queueFrame();
  }

  function playAgain() {
    if (state.status !== "over") return;
    beginRound();
    state.status = "running";
    gameOverScreen.hidden = true;
    announcement.textContent = "";
    updateControls();
    queueFrame();
  }

  function pauseGame() {
    if (state.status !== "running") return;
    state.status = "paused";
    cancelFrame();
    state.lastTime = null;
    pauseScreen.hidden = false;
    announcement.textContent = "Game paused.";
    updateControls();
  }

  function resumeGame() {
    if (state.status !== "paused") return;
    state.status = "running";
    state.lastTime = null;
    pauseScreen.hidden = true;
    announcement.textContent = "Game resumed.";
    updateControls();
    queueFrame();
  }

  function togglePause() {
    if (state.status === "running") pauseGame();
    else if (state.status === "paused") resumeGame();
  }

  function update(timestamp) {
    state.frameId = null;
    const deltaTime = state.lastTime === null
      ? 0
      : Math.min((timestamp - state.lastTime) / 1000, 0.05);
    state.lastTime = timestamp;

    if (state.status === "over") {
      particles.update(state, reducedMotion, deltaTime);
      draw();
      queueFrame();
      return;
    }
    if (state.status !== "running") return;

    const playerSize = state.player.size;
    const targetX = Math.max(0, Math.min(WIDTH - playerSize, state.target.x - playerSize / 2));
    const targetY = Math.max(0, Math.min(HEIGHT - playerSize, state.target.y - playerSize / 2));
    const slide = 1 - Math.pow(0.85, deltaTime * 60);
    state.player.x += (targetX - state.player.x) * slide;
    state.player.y += (targetY - state.player.y) * slide;

    for (const enemy of state.enemies) {
      enemy.x += enemy.dx * deltaTime;
      enemy.y += enemy.dy * deltaTime;
      if (enemy.x <= 0 || enemy.x + enemy.size >= WIDTH) {
        enemy.dx *= -1;
        enemy.x = Math.max(0, Math.min(WIDTH - enemy.size, enemy.x));
      }
      if (enemy.y <= 0 || enemy.y + enemy.size >= HEIGHT) {
        enemy.dy *= -1;
        enemy.y = Math.max(0, Math.min(HEIGHT - enemy.size, enemy.y));
      }
      if (
        state.player.x < enemy.x + enemy.size &&
        state.player.x + playerSize > enemy.x &&
        state.player.y < enemy.y + enemy.size &&
        state.player.y + playerSize > enemy.y
      ) {
        gameOver();
        return;
      }
    }

    const distanceX = state.player.x + playerSize / 2 - state.collectible.x;
    const distanceY = state.player.y + playerSize / 2 - state.collectible.y;
    if (Math.hypot(distanceX, distanceY) < playerSize / 2 + state.collectible.radius) {
      particles.burst(state, reducedMotion, state.collectible.x, state.collectible.y, "#00ffaa", 24);
      sound.collect(state);
      state.score += 10;
      scoreValue.textContent = String(state.score);
      spawnCollectible();
      if (state.score % 30 === 0) {
        createEnemy();
        state.enemies.forEach(function (enemy) {
          enemy.dx *= 1.08;
          enemy.dy *= 1.08;
        });
        showMessage("Speed Up!");
        sound.speed(state);
      }
    }

    particles.update(state, reducedMotion, deltaTime);
    draw();
    queueFrame();
  }

  function resizeCanvas() {
    state.pixelRatio = window.devicePixelRatio || 1;
    canvas.width = WIDTH * state.pixelRatio;
    canvas.height = HEIGHT * state.pixelRatio;
    draw();
  }

  state.best = storage.readBest();
  state.muted = storage.readMuted();
  bestValue.textContent = String(state.best);
  document.getElementById("start-button").addEventListener("click", startGame);
  document.getElementById("resume-button").addEventListener("click", resumeGame);
  document.getElementById("play-again-button").addEventListener("click", playAgain);
  muteButton.addEventListener("click", function () {
    state.muted = !state.muted;
    storage.saveMuted(state.muted);
    if (!state.muted) sound.unlock(state);
    updateMuteButton();
  });
  window.addEventListener("resize", resizeCanvas);
  input.attach({
    state: state,
    canvas: canvas,
    pauseButton: pauseButton,
    togglePause: togglePause,
    pauseGame: pauseGame
  });
  resizeCanvas();
  beginRound();
  updateControls();
  updateMuteButton();
})();
