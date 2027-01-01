/* =====================================================================
   Configurable Password Generator — Pure Vanilla JavaScript
   Uses the Web Crypto API (crypto.getRandomValues) with rejection
   sampling so every character is chosen with equal probability.
===================================================================== */

"use strict";

// ── Constants ──────────────────────────────────────────────────────────
const CHAR_SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  // Printable symbols excluding quotes and backslashes for easy copying
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/",
};

const MIN_LENGTH = 6;
const MAX_LENGTH = 64;
const DEFAULT_LENGTH = 16;
const MAX_UINT32 = 0x100000000; // 2^32 possible values in one Uint32 slot
const COPY_RESET_MS = 2000;
const STATUS_RESET_MS = 3500;

// ── DOM References ─────────────────────────────────────────────────────
const passwordOutput = document.getElementById("password-output");
const copyBtn = document.getElementById("copy-btn");
const copyBtnLabel = document.getElementById("copy-btn-label");
const generateBtn = document.getElementById("generate-btn");

const lengthSlider = document.getElementById("length-slider");
const lengthNumber = document.getElementById("length-number");

const includeUppercase = document.getElementById("include-uppercase");
const includeNumbers = document.getElementById("include-numbers");
const includeSymbols = document.getElementById("include-symbols");

const strengthSummary = document.getElementById("strength-summary");
const strengthMeter = document.getElementById("strength-meter");
const strengthFill = document.getElementById("strength-fill");
const statusMessage = document.getElementById("status-message");

// ── Timers ─────────────────────────────────────────────────────────────
let copyTimerId = null;
let statusTimerId = null;

// ── Cryptographically Secure Random Helpers ────────────────────────────

/**
 * Returns true if the browser supports the Web Crypto API.
 */
function hasSecureCrypto() {
  return (
    typeof window !== "undefined" &&
    window.crypto &&
    typeof window.crypto.getRandomValues === "function"
  );
}

/**
 * Generates an unbiased random integer in the range [0, max - 1].
 *
 * Why rejection sampling instead of simply doing `randomValue % max`?
 * If `max` does not divide 2^32 evenly, the smallest remainders would
 * appear slightly more often ("modulo bias"). Discarding values at or
 * above `limit` keeps every outcome strictly equally likely.
 */
function getSecureRandomInt(max) {
  if (!Number.isInteger(max) || max <= 0 || max > MAX_UINT32) {
    throw new RangeError(`Expected max to be an integer between 1 and ${MAX_UINT32}.`);
  }

  const limit = MAX_UINT32 - (MAX_UINT32 % max);
  const buffer = new Uint32Array(1);
  let value;

  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % max;
}

/**
 * Picks a single character at random from a non-empty string.
 */
function pickRandomChar(characterSet) {
  const index = getSecureRandomInt(characterSet.length);
  return characterSet.charAt(index);
}

/**
 * Shuffles an array in place using the Fisher-Yates algorithm powered
 * by our cryptographically secure random integer helper.
 */
function secureShuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = getSecureRandomInt(i + 1);
    const temp = items[i];
    items[i] = items[j];
    items[j] = temp;
  }
  return items;
}

// ── Configuration & Generation ─────────────────────────────────────────

/**
 * Clamps any user-provided length to the allowed [MIN_LENGTH, MAX_LENGTH] range.
 */
function clampLength(rawValue) {
  const parsed = Number.parseInt(rawValue, 10);
  if (Number.isNaN(parsed)) return DEFAULT_LENGTH;
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, parsed));
}

/**
 * Returns the list of enabled character sets (lowercase is always active).
 */
function getActiveSets() {
  const sets = [CHAR_SETS.lowercase];
  if (includeUppercase.checked) sets.push(CHAR_SETS.uppercase);
  if (includeNumbers.checked) sets.push(CHAR_SETS.numbers);
  if (includeSymbols.checked) sets.push(CHAR_SETS.symbols);
  return sets;
}

/**
 * Builds a password matching the chosen length and enabled character sets.
 * Guarantees at least one character from each enabled set, then shuffles
 * so those characters are distributed unpredictably.
 */
function generatePassword(length, activeSets) {
  const combinedPool = activeSets.join("");
  const chars = [];

  // Step 1: guarantee at least one character from each enabled category
  for (const set of activeSets) {
    chars.push(pickRandomChar(set));
  }

  // Step 2: fill the remaining positions from the full combined pool
  while (chars.length < length) {
    chars.push(pickRandomChar(combinedPool));
  }

  // Step 3: shuffle so guaranteed characters aren't always at the start
  secureShuffle(chars);

  return {
    password: chars.join(""),
    poolSize: combinedPool.length,
  };
}

// ── Strength Calculation ───────────────────────────────────────────────

/**
 * Estimates password entropy in bits: length * log2(poolSize).
 * Higher entropy means exponentially more guesses for an attacker.
 */
function evaluateStrength(length, poolSize) {
  const entropyBits = length * Math.log2(poolSize);

  if (entropyBits < 40) {
    return {
      label: "Weak",
      cssClass: "is-weak",
      percent: Math.max(15, Math.round((entropyBits / 40) * 25)),
      bits: Math.round(entropyBits),
    };
  }
  if (entropyBits < 60) {
    return {
      label: "Fair",
      cssClass: "is-fair",
      percent: 50,
      bits: Math.round(entropyBits),
    };
  }
  if (entropyBits < 80) {
    return {
      label: "Strong",
      cssClass: "is-strong",
      percent: 75,
      bits: Math.round(entropyBits),
    };
  }
  return {
    label: "Very Strong",
    cssClass: "is-very-strong",
    percent: 100,
    bits: Math.round(entropyBits),
  };
}

function updateStrengthIndicator(length, poolSize) {
  const strength = evaluateStrength(length, poolSize);
  const summaryText = `${strength.label} · ~${strength.bits} bits`;

  strengthSummary.textContent = summaryText;
  strengthFill.style.width = `${strength.percent}%`;
  strengthFill.className = `strength-fill ${strength.cssClass}`;

  strengthMeter.setAttribute("aria-valuenow", String(strength.percent));
  strengthMeter.setAttribute("aria-valuetext", summaryText);
}

// ── Feedback Helpers ───────────────────────────────────────────────────

function showStatus(message, type = "neutral") {
  statusMessage.textContent = message;
  statusMessage.classList.remove("is-success", "is-error");
  if (type === "success") statusMessage.classList.add("is-success");
  if (type === "error") statusMessage.classList.add("is-error");

  if (statusTimerId !== null) {
    clearTimeout(statusTimerId);
  }
  statusTimerId = setTimeout(() => {
    statusMessage.textContent = "";
    statusMessage.classList.remove("is-success", "is-error");
    statusTimerId = null;
  }, STATUS_RESET_MS);
}

function showCopiedButtonState() {
  copyBtn.classList.add("is-copied");
  copyBtnLabel.textContent = "Copied!";

  if (copyTimerId !== null) {
    clearTimeout(copyTimerId);
  }
  copyTimerId = setTimeout(() => {
    copyBtn.classList.remove("is-copied");
    copyBtnLabel.textContent = "Copy";
    copyTimerId = null;
  }, COPY_RESET_MS);
}

// ── Main Actions ───────────────────────────────────────────────────────

function syncLengthControls(length) {
  lengthSlider.value = String(length);
  lengthNumber.value = String(length);
}

function createAndDisplayPassword(announce = false) {
  if (!hasSecureCrypto()) {
    passwordOutput.value = "";
    strengthSummary.textContent = "Unavailable";
    strengthFill.style.width = "0%";
    generateBtn.disabled = true;
    copyBtn.disabled = true;
    showStatus(
      "Your browser does not support the Web Crypto API. Please update your browser.",
      "error",
    );
    return;
  }

  const length = clampLength(lengthSlider.value);
  syncLengthControls(length);

  const activeSets = getActiveSets();
  const { password, poolSize } = generatePassword(length, activeSets);

  passwordOutput.value = password;
  updateStrengthIndicator(length, poolSize);

  if (announce) {
    showStatus("New password generated.", "neutral");
  }
}

async function copyPasswordToClipboard() {
  const password = passwordOutput.value;
  if (!password) {
    showStatus("Generate a password first before copying.", "error");
    return;
  }

  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
    passwordOutput.focus();
    passwordOutput.select();
    showStatus("Clipboard access blocked — press Ctrl+C or Cmd+C to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    showCopiedButtonState();
    showStatus("Password copied to clipboard.", "success");
  } catch {
    passwordOutput.focus();
    passwordOutput.select();
    showStatus("Copy failed — password selected. Press Ctrl+C or Cmd+C.", "error");
  }
}

// ── Event Listeners ────────────────────────────────────────────────────

lengthSlider.addEventListener("input", () => {
  lengthNumber.value = lengthSlider.value;
  createAndDisplayPassword(false);
});

lengthNumber.addEventListener("change", () => {
  const safeLength = clampLength(lengthNumber.value);
  syncLengthControls(safeLength);
  createAndDisplayPassword(false);
});

lengthNumber.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const safeLength = clampLength(lengthNumber.value);
    syncLengthControls(safeLength);
    createAndDisplayPassword(true);
  }
});

[includeUppercase, includeNumbers, includeSymbols].forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    createAndDisplayPassword(false);
  });
});

generateBtn.addEventListener("click", () => {
  createAndDisplayPassword(true);
});

copyBtn.addEventListener("click", copyPasswordToClipboard);

// ── Initial Render ─────────────────────────────────────────────────────
createAndDisplayPassword(false);
