# Snake Game

A classic HTML5 Canvas Snake game built with pure vanilla HTML, CSS, and JavaScript — featuring keyboard and touch controls, a `requestAnimationFrame` fixed-timestep game loop, collision detection, pause/resume, and a persisted best score.

## What it does
- Renders a 20×20 grid Snake game on an HTML5 `<canvas>` with a clamped-delta `requestAnimationFrame` loop.
- Supports **Arrow keys**, **WASD**, and an accessible on-screen **D-pad** for touch devices, while queueing rapid key presses and preventing 180° self-reversals.
- Spawns food only on empty cells, grows the snake, and gradually increases speed (capped) as your score climbs.
- Detects wall and self-collisions and displays a Game Over / Play Again overlay with clean focus management.
- Supports **Pause / Resume** (`P`, `Escape`, or the Pause button) and auto-pauses when the browser tab becomes hidden.
- Saves the best score under `snake-game:best` in `localStorage` with safe fallback if storage is blocked or corrupt.

## How to use
1. Open `snake-game/index.html` in any modern browser.
2. Click **Start Game** (or press **Arrow / WASD** keys).
3. Steer to eat the red food without hitting the walls or your own body.
4. Press **P** or **Escape** (or click **Pause**) to pause, and **Restart** / **Play Again** to start a new run.

## Concepts practiced
- HTML5 Canvas 2D rendering and responsive scaling
- `requestAnimationFrame` game loop with clamped delta time and fixed-timestep accumulator
- Grid coordinate math, snake body queue management, and 2-step input direction buffering
- Wall and self-collision detection
- Safe `localStorage` persistence (`snake-game:best`) and `visibilitychange` auto-pause
- Accessible controls, `role="status"` live announcements, and `prefers-reduced-motion` support

## What I learned
Separating input buffering (`input.js`), storage (`storage.js`), and game state/rendering (`game.js`) keeps the game loop clean and prevents subtle bugs like 180° self-collisions on rapid double key presses or NaN delta spikes when switching browser tabs.

## Credits
Built by [Akash-C17](https://github.com/Akash-C17).
