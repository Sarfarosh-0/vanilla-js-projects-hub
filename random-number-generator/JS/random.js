(function (global) {
  "use strict";

  const RNG = (global.RNG = global.RNG || {});
  const MIN_LIMIT = 0;
  const MAX_LIMIT = 999999;
  const UINT32_RANGE = 0x100000000;

  function parseWholeNumber(raw, label) {
    const text = String(raw == null ? "" : raw).trim();

    if (text === "") {
      const article = /^[aeiou]/i.test(label) ? "an" : "a";
      return { error: "Enter " + article + " " + label.toLowerCase() + " number." };
    }

    if (!/^\d+$/.test(text)) {
      return {
        error: label + " must be a whole number using digits only (no decimals or signs)."
      };
    }

    const value = Number(text);

    if (!Number.isSafeInteger(value) || value < MIN_LIMIT || value > MAX_LIMIT) {
      return { error: label + " must be between 0 and 999999." };
    }

    return { value: value };
  }

  function validateRange(startRaw, endRaw) {
    const startResult = parseWholeNumber(startRaw, "Start");
    const endResult = parseWholeNumber(endRaw, "End");
    const errors = {};

    if (startResult.error) {
      errors.start = startResult.error;
    }

    if (endResult.error) {
      errors.end = endResult.error;
    }

    if (!errors.start && !errors.end && startResult.value >= endResult.value) {
      errors.end = "End must be greater than Start.";
    }

    const ok = Object.keys(errors).length === 0;

    return {
      ok: ok,
      errors: errors,
      start: ok ? startResult.value : null,
      end: ok ? endResult.value : null
    };
  }

  function randomInt(min, max) {
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
      throw new RangeError("Invalid random range.");
    }

    const span = max - min + 1;

    if (span === 1) {
      return min;
    }

    if (!global.crypto || typeof global.crypto.getRandomValues !== "function") {
      throw new Error("Secure random number generation is unavailable.");
    }

    // Rejection sampling keeps every value in the range equally likely.
    const limit = UINT32_RANGE - (UINT32_RANGE % span);
    const buffer = new Uint32Array(1);
    let value;

    do {
      global.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);

    return min + (value % span);
  }

  RNG.random = {
    MIN_LIMIT: MIN_LIMIT,
    MAX_LIMIT: MAX_LIMIT,
    validateRange: validateRange,
    randomInt: randomInt
  };
})(window);
