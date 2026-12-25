/* =====================================================================
   Pomodoro Focus Timer — pure vanilla JS
   Uses Date.now() end-timestamps for accuracy (tab-throttle safe).
===================================================================== */

"use strict";

// ── Constants ──────────────────────────────────────────────────────────
const DEFAULT_SETTINGS = {
  workMinutes: 25,
  breakMinutes: 5,
  autoStart: false,
};
const WORK_MIN_RANGE = { min: 1, max: 60 };
const BREAK_MIN_RANGE = { min: 1, max: 30 };
const SETTINGS_KEY = "pomodoro-timer:settings";
const SESSION_KEY = "pomodoro-timer:lastSession";
const CIRCUMFERENCE = 2 * Math.PI * 88; // matches r="88" in SVG

// ── State ──────────────────────────────────────────────────────────────
let settings = { ...DEFAULT_SETTINGS };
let mode = "work"; // 'work' | 'break'
let running = false;
let endTime = null; // Date.now() ms when current interval ends
let remaining = settings.workMinutes * 60;
let tickId = null;
let pomodorosDone = 0; // completed work sessions this cycle (0-3)

// ── DOM refs ──────────────────────────────────────────────────────────
const modeLabel = document.getElementById("mode-label");
const timeDisplay = document.getElementById("time-display");
const ringCircle = document.getElementById("ring-progress-circle");
const btnStartPause = document.getElementById("btn-start-pause");
const btnReset = document.getElementById("btn-reset");
const srStatus = document.getElementById("sr-status");
const dots = Array.from(document.querySelectorAll(".dot"));
const workMinutesInput = document.getElementById("work-minutes");
const breakMinutesInput = document.getElementById("break-minutes");
const autoStartInput = document.getElementById("auto-start");
const settingsStatus = document.getElementById("settings-status");

// ── Ring SVG setup ────────────────────────────────────────────────────
ringCircle.style.strokeDasharray = CIRCUMFERENCE;
ringCircle.style.strokeDashoffset = 0;

// ── Utility helpers ───────────────────────────────────────────────────

function getTotalSeconds(forMode = mode) {
  return (forMode === "work" ? settings.workMinutes : settings.breakMinutes) * 60;
}

function clampMinutes(value, { min, max }, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < min || num > max) {
    return fallback;
  }
  return num;
}

function sanitizeSettings(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SETTINGS };
  return {
    workMinutes: clampMinutes(raw.workMinutes, WORK_MIN_RANGE, DEFAULT_SETTINGS.workMinutes),
    breakMinutes: clampMinutes(raw.breakMinutes, BREAK_MIN_RANGE, DEFAULT_SETTINGS.breakMinutes),
    autoStart: typeof raw.autoStart === "boolean" ? raw.autoStart : DEFAULT_SETTINGS.autoStart,
  };
}

function syncSettingsInputs() {
  if (workMinutesInput) workMinutesInput.value = String(settings.workMinutes);
  if (breakMinutesInput) breakMinutesInput.value = String(settings.breakMinutes);
  if (autoStartInput) autoStartInput.checked = settings.autoStart;
}

function setSettingsStatus(msg) {
  if (settingsStatus) settingsStatus.textContent = msg;
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (_) {
    setSettingsStatus("Settings applied for this session (storage unavailable).");
    return false;
  }
}

function saveSession() {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        savedMode: mode,
        savedRemaining: remaining,
        savedPomodoros: pomodorosDone,
      }),
    );
  } catch (_) {
    /* storage unavailable — no-op */
  }
}

/** Format seconds → "MM:SS" */
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Update all visual elements to match current state */
function render() {
  const total = getTotalSeconds();
  const fraction = Math.min(1, Math.max(0, remaining / total)); // 1 → 0
  const offset = CIRCUMFERENCE * (1 - fraction);

  // Ring colour + dashoffset
  const ringColor = mode === "work" ? "#e74c3c" : "#2ecc71";
  ringCircle.style.stroke = ringColor;
  ringCircle.style.strokeDashoffset = offset;

  // Digital readout
  timeDisplay.textContent = formatTime(remaining);

  // Mode heading
  modeLabel.textContent = mode === "work" ? "Work" : "Break";
  modeLabel.className = mode; // 'work' | 'break' → CSS colour

  // Start/Pause button label
  btnStartPause.textContent = running ? "Pause" : "Start";
  btnStartPause.setAttribute(
    "aria-label",
    running ? "Pause timer" : "Start timer",
  );
  btnStartPause.setAttribute("aria-disabled", "false");

  // Page title (tab stays informative)
  document.title = `${formatTime(remaining)} — ${mode === "work" ? "Focus" : "Break"} | Pomodoro Timer`;

  // Session dots
  dots.forEach((dot, i) => {
    dot.classList.toggle("filled", i < pomodorosDone);
  });
}

/** Announce a message to screen readers via the live region */
function announce(msg) {
  srStatus.textContent = ""; // reset so repeat messages fire
  requestAnimationFrame(() => {
    srStatus.textContent = msg;
  });
}

// ── Core timer logic ──────────────────────────────────────────────────

function tick() {
  const now = Date.now();
  const secsLeft = Math.max(0, Math.round((endTime - now) / 1000));

  remaining = secsLeft;
  render();

  if (secsLeft <= 0) {
    onSessionEnd();
  }
}

function startTicking() {
  clearInterval(tickId);
  endTime = Date.now() + remaining * 1000;
  tickId = setInterval(tick, 250); // poll 4× / sec for responsiveness
  running = true;
  render();
  announce(
    `${mode === "work" ? "Work" : "Break"} session started. ${formatTime(remaining)} remaining.`,
  );
}

function pauseTicking() {
  clearInterval(tickId);
  tickId = null;
  running = false;
  render();
  announce(`Timer paused at ${formatTime(remaining)}.`);
}

function onSessionEnd() {
  clearInterval(tickId);
  tickId = null;
  running = false;
  endTime = null;

  if (mode === "work") {
    pomodorosDone = (pomodorosDone + 1) % 4; // cycle 0-3
    mode = "break";
    remaining = getTotalSeconds("break");
    announce(
      settings.autoStart
        ? `Work session complete! Starting ${settings.breakMinutes}-minute break.`
        : `Work session complete! Take a ${settings.breakMinutes}-minute break. Press Start when you are ready.`,
    );
  } else {
    mode = "work";
    remaining = getTotalSeconds("work");
    announce(
      settings.autoStart
        ? `Break over. Starting ${settings.workMinutes}-minute work session.`
        : "Break over. Press Start to begin a new work session.",
    );
  }

  render();
  saveSession();
  if (settings.autoStart) {
    startTicking();
  }
}

// ── Button & settings handlers ────────────────────────────────────────

btnStartPause.addEventListener("click", () => {
  if (btnStartPause.getAttribute("aria-disabled") === "true") return;
  if (running) {
    pauseTicking();
  } else {
    startTicking();
  }
});

btnReset.addEventListener("click", () => {
  clearInterval(tickId);
  tickId = null;
  running = false;
  endTime = null;
  mode = "work";
  remaining = getTotalSeconds("work");
  setSettingsStatus("");
  render();
  saveSession();
  announce("Timer reset. Ready to start a new work session.");
});

function handleDurationChange(prevWorkSecs, prevBreakSecs) {
  const nextWork = clampMinutes(
    Math.round(Number(workMinutesInput.value)),
    WORK_MIN_RANGE,
    settings.workMinutes,
  );
  const nextBreak = clampMinutes(
    Math.round(Number(breakMinutesInput.value)),
    BREAK_MIN_RANGE,
    settings.breakMinutes,
  );
  settings = {
    workMinutes: nextWork,
    breakMinutes: nextBreak,
    autoStart: Boolean(autoStartInput?.checked),
  };
  syncSettingsInputs();
  const savedOk = saveSettings();

  const expectedIdle = mode === "work" ? prevWorkSecs : prevBreakSecs;
  const isIdleAtFull = !running && endTime === null && remaining === expectedIdle;
  if (isIdleAtFull) {
    remaining = getTotalSeconds();
    if (savedOk) setSettingsStatus("");
    render();
    saveSession();
  } else if (savedOk) {
    setSettingsStatus("Saved — new durations apply on next session or Reset.");
  }
}

if (workMinutesInput && breakMinutesInput && autoStartInput) {
  const onDurationInput = () => {
    const prevWork = settings.workMinutes * 60;
    const prevBreak = settings.breakMinutes * 60;
    handleDurationChange(prevWork, prevBreak);
  };
  workMinutesInput.addEventListener("change", onDurationInput);
  breakMinutesInput.addEventListener("change", onDurationInput);
  autoStartInput.addEventListener("change", () => {
    settings.autoStart = Boolean(autoStartInput.checked);
    if (saveSettings()) setSettingsStatus("");
  });
}

// ── Restore settings & last session from localStorage ─────────────────
(function restoreState() {
  try {
    const rawSettings = localStorage.getItem(SETTINGS_KEY);
    if (rawSettings) {
      settings = sanitizeSettings(JSON.parse(rawSettings));
    }
  } catch (_) {
    settings = { ...DEFAULT_SETTINGS };
  }
  syncSettingsInputs();
  remaining = getTotalSeconds("work");

  try {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return;
    const { savedMode, savedRemaining, savedPomodoros } = JSON.parse(saved);
    if (
      (savedMode === "work" || savedMode === "break") &&
      typeof savedRemaining === "number" &&
      Number.isFinite(savedRemaining) &&
      savedRemaining > 0
    ) {
      mode = savedMode;
      const maxSecs = getTotalSeconds(savedMode);
      remaining = Math.min(savedRemaining, maxSecs);
      pomodorosDone = Number.isInteger(savedPomodoros) ? savedPomodoros % 4 : 0;
    }
  } catch (_) {
    /* ignore corrupt data */
  }
})();

// Persist state periodically so a page refresh doesn't lose progress
setInterval(saveSession, 5000);

// ── Initial render ─────────────────────────────────────────────────────
render();
