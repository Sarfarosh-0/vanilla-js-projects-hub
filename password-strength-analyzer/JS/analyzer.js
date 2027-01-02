/* =====================================================================
   Password Strength Analyzer — Pure Analysis Engine (JS/analyzer.js)

   Design principles:
   - Pure logic only: no DOM access, no storage, no network calls, no logs.
   - Never returns the original password in the analysis result.
   - Treats scores as heuristic estimates, not guarantees of security.
   - Uses Unicode code points (Array.from) so emojis/accented characters
     are counted accurately.
   - Uses linear O(n) scans across the full input to avoid both blind
     spots and ReDoS backtracking risks on very long inputs.
===================================================================== */

(function (global) {
  "use strict";

  // ── Configuration Constants ──────────────────────────────────────────
  const MIN_LENGTH = 8;
  const VERY_SHORT_LENGTH = 6;
  const RECOMMENDED_LENGTH = 15;
  const MAX_SCORE = 100;

  // Guard doubled-string periodicity checks against huge memory allocations.
  const MAX_PERIODIC_DOUBLED_LEN = 200000;

  // Score caps keep numeric scores, labels, and progress bars aligned.
  const CAPS = Object.freeze({
    veryWeak: 24,
    weak: 44,
    fair: 64,
    strong: 84,
    veryStrong: 100,
  });

  // Curated set of widely known weak passwords (all lowercase).
  const COMMON_PASSWORDS = new Set([
    "password",
    "passw0rd",
    "password1",
    "password123",
    "123456",
    "1234567",
    "12345678",
    "123456789",
    "1234567890",
    "000000",
    "111111",
    "123123",
    "654321",
    "qwerty",
    "qwerty123",
    "qwertyuiop",
    "asdfgh",
    "asdfghjkl",
    "zxcvbn",
    "zxcvbnm",
    "admin",
    "administrator",
    "letmein",
    "welcome",
    "monkey",
    "dragon",
    "master",
    "sunshine",
    "princess",
    "football",
    "baseball",
    "iloveyou",
    "shadow",
    "superman",
    "batman",
    "trustno1",
    "access",
    "login",
    "secret",
    "default",
    "guest",
    "hello",
    "freedom",
    "starwars",
    "michael",
    "jessica",
    "charlie",
    "ashley",
    "bailey",
    "ninja",
    "abc123",
    "abcd1234",
    "p@ssword",
    "p@ssw0rd",
    "changeme",
    "test1234",
    "root",
    "toor",
    "pass",
    "qazwsx",
  ]);

  // Common keyboard rows and simple walks used to detect typing patterns.
  const KEYBOARD_PATTERNS = [
    "qwertyuiop",
    "asdfghjkl",
    "zxcvbnm",
    "1234567890",
    "qazwsx",
    "edcrfv",
    "tgbyhn",
    "yhnujm",
  ];

  // Unambiguous leetspeak substitutions mapped back to plain letters.
  const LEET_MAP = Object.freeze({
    "@": "a",
    "4": "a",
    "8": "b",
    "3": "e",
    "!": "i",
    "0": "o",
    "$": "s",
    "5": "s",
    "7": "t",
    "+": "t",
    "2": "z",
  });

  // ── Unicode & Normalization Helpers ──────────────────────────────────

  /**
   * Splits a string into Unicode code points so surrogate pairs (like
   * emojis) are counted as a single character instead of two UTF-16 units.
   */
  function getCodePoints(text) {
    return Array.from(text);
  }

  /**
   * Trims leading/trailing whitespace, collapses repeated internal whitespace
   * into a single space, and strips invisible control/format characters (\p{C}).
   * Preserves legitimate single spaces inside passphrases while stopping
   * whitespace or invisible padding from inflating scores.
   */
  function normalizeForScoring(text) {
    const withoutInvisible = text.replace(/\p{C}+/gu, "");
    const collapsed = withoutInvisible.trim().replace(/\s+/g, " ");
    return {
      text: collapsed,
      hadInvisibleChars: withoutInvisible.length !== text.length,
    };
  }

  /**
   * Produces normalized candidates for common-word checks.
   * Handles ambiguous "1" by checking both "i" (e.g. "adm1n") and
   * "l" (e.g. "1etmein", "1oveyou").
   */
  function getNormalizedVariants(text) {
    const lower = text.toLowerCase();
    let variantI = "";
    let variantL = "";
    let hasOne = false;

    for (const ch of lower) {
      if (ch === "1") {
        hasOne = true;
        variantI += "i";
        variantL += "l";
      } else if (Object.prototype.hasOwnProperty.call(LEET_MAP, ch)) {
        const mapped = LEET_MAP[ch];
        variantI += mapped;
        variantL += mapped;
      } else {
        variantI += ch;
        variantL += ch;
      }
    }

    if (hasOne && variantI !== variantL) {
      return [lower, variantI, variantL];
    }
    return variantI === lower ? [lower] : [lower, variantI];
  }

  /**
   * Strips trailing digits and punctuation so variants like "Password123!"
   * or "Welcome2026" still match their common weak base word.
   */
  function stripTrailingDecorations(text) {
    return text.replace(/[\d\W_]+$/g, "");
  }

  /**
   * Reverses a string safely by code point.
   */
  function reverseText(text) {
    return getCodePoints(text).reverse().join("");
  }

  // ── Category Checks ──────────────────────────────────────────────────

  /**
   * Evaluates character categories using Unicode property escapes.
   * - Caseless scripts (e.g. CJK) are letters, not special characters.
   * - Special characters exclude invisible control/format chars (\p{C})
   *   and combining marks (\p{M}) so they don't artificially inflate scores.
   */
  function checkCategories(password, length) {
    return {
      minLength: length >= MIN_LENGTH,
      recommendedLength: length >= RECOMMENDED_LENGTH,
      uppercase: /\p{Lu}/u.test(password),
      lowercase: /\p{Ll}/u.test(password),
      number: /\p{Nd}/u.test(password),
      special: /[^\p{L}\p{N}\s\p{C}\p{M}]/u.test(password),
    };
  }

  // ── Pattern Detectors (Full-Input Linear Scans, No ReDoS) ────────────

  /**
   * Checks whether the input matches a common weak password (raw or after
   * substitution/suffix normalization) or contains a common weak word
   * (length >= 5) anywhere in the full input.
   */
  function detectCommonPassword(trimmedPassword) {
    const variants = getNormalizedVariants(trimmedPassword);

    for (const variant of variants) {
      const stripped = stripTrailingDecorations(variant);
      if (
        COMMON_PASSWORDS.has(variant) ||
        (stripped.length >= 4 && COMMON_PASSWORDS.has(stripped))
      ) {
        return { exact: true, substring: false };
      }
    }

    for (const word of COMMON_PASSWORDS) {
      if (word.length < 5) continue;
      for (const variant of variants) {
        if (variant.includes(word)) {
          return { exact: false, substring: true };
        }
      }
    }

    return { exact: false, substring: false };
  }

  /**
   * Detects whether the entire string is made by repeating a shorter block
   * (of ANY length 1 .. n/2), e.g. "Kx9!".repeat(25000) or "Abc123!".repeat(20).
   * Uses the classic (s + s).indexOf(s, 1) trick, which is fast and exact.
   */
  function isFullPeriodicRepeat(text, length) {
    if (length < 4 || text.length > MAX_PERIODIC_DOUBLED_LEN) return false;
    const doubled = text + text;
    const period = doubled.indexOf(text, 1);
    return period > 0 && period < text.length;
  }

  /**
   * Counts runs of 3 or more identical consecutive code points (e.g. "aaa").
   * Single linear pass across the full input with no regex backtracking.
   */
  function countRepeatedCharRuns(codePoints) {
    let runs = 0;
    let currentRun = 1;

    for (let i = 1; i < codePoints.length; i += 1) {
      if (codePoints[i] === codePoints[i - 1]) {
        currentRun += 1;
      } else {
        if (currentRun >= 3) runs += 1;
        currentRun = 1;
      }
    }

    if (currentRun >= 3) runs += 1;
    return runs;
  }

  /**
   * Detects short chunks (2–8 characters) repeated consecutively anywhere
   * in the full input (e.g. "abab", "123123", "hellohello").
   * Runs in O(n) time by tracking consecutive matches for each chunk size.
   */
  function detectRepeatedChunk(codePoints) {
    const len = codePoints.length;

    for (let chunkSize = 2; chunkSize <= 8; chunkSize += 1) {
      if (len < chunkSize * 2) break;

      let matchCount = 0;
      for (let i = 0; i < len - chunkSize; i += 1) {
        if (codePoints[i] === codePoints[i + chunkSize]) {
          matchCount += 1;
          if (matchCount >= chunkSize) return true;
        } else {
          matchCount = 0;
        }
      }
    }

    return false;
  }

  /**
   * Detects ascending or descending runs of 3+ consecutive ASCII letters
   * or digits anywhere in the full input (e.g. "abc", "cba", "123", "987").
   */
  function detectSequentialPattern(codePoints) {
    let ascRun = 1;
    let descRun = 1;

    for (let i = 1; i < codePoints.length; i += 1) {
      const prev = codePoints[i - 1].toLowerCase();
      const curr = codePoints[i].toLowerCase();

      const bothDigits = prev >= "0" && prev <= "9" && curr >= "0" && curr <= "9";
      const bothLetters = prev >= "a" && prev <= "z" && curr >= "a" && curr <= "z";

      if (bothDigits || bothLetters) {
        const diff = curr.charCodeAt(0) - prev.charCodeAt(0);
        if (diff === 1) {
          ascRun += 1;
          descRun = 1;
        } else if (diff === -1) {
          descRun += 1;
          ascRun = 1;
        } else {
          ascRun = 1;
          descRun = 1;
        }

        if (ascRun >= 3 || descRun >= 3) {
          return true;
        }
      } else {
        ascRun = 1;
        descRun = 1;
      }
    }

    return false;
  }

  /**
   * Detects 4+ character slices of common QWERTY keyboard rows/walks
   * anywhere in the full input, forward or reversed.
   */
  function detectKeyboardWalk(password, length) {
    if (length < 4) return false;
    const lower = password.toLowerCase();

    for (const pattern of KEYBOARD_PATTERNS) {
      const reversed = reverseText(pattern);
      for (let i = 0; i <= pattern.length - 4; i += 1) {
        const slice = pattern.slice(i, i + 4);
        const revSlice = reversed.slice(i, i + 4);
        if (lower.includes(slice) || lower.includes(revSlice)) {
          return true;
        }
      }
    }

    return false;
  }

  // ── Scoring & Tier Mapping ───────────────────────────────────────────

  /**
   * Maps a final numeric score (0–100) to its consistent tier and label.
   */
  function getRatingForScore(score) {
    if (score <= CAPS.veryWeak) {
      return { level: "very-weak", label: "Very Weak" };
    }
    if (score <= CAPS.weak) {
      return { level: "weak", label: "Weak" };
    }
    if (score <= CAPS.fair) {
      return { level: "fair", label: "Fair" };
    }
    if (score <= CAPS.strong) {
      return { level: "strong", label: "Strong" };
    }
    return { level: "very-strong", label: "Very Strong" };
  }

  /**
   * Computes length points (up to 52). Length is weighted more heavily
   * than character variety alone, with 15+ characters earning full credit.
   */
  function computeLengthScore(length) {
    if (length === 0) return 0;
    if (length <= 5) return length * 3; // max 15
    if (length <= 7) return 15 + (length - 5) * 4; // max 23
    if (length < 12) return 23 + (length - 7) * 3.5; // max 37
    if (length < RECOMMENDED_LENGTH) return 37 + (length - 11) * 3; // max 46
    if (length === RECOMMENDED_LENGTH) return 49;
    return Math.min(52, 49 + (length - RECOMMENDED_LENGTH)); // 18+ => 52
  }

  /**
   * Computes character category variety points (up to 26).
   */
  function computeVarietyScore(checks) {
    let points = 0;
    if (checks.lowercase) points += 5;
    if (checks.uppercase) points += 6;
    if (checks.number) points += 7;
    if (checks.special) points += 8;
    return points;
  }

  /**
   * Heuristic bonus (up to 22) rewarding passwords that do not rely on a
   * tiny set of repeated characters. Uniqueness alone is NOT proof of
   * unpredictability (e.g. a dictionary word still has high character spread).
   */
  function computeCharacterSpreadHeuristic(length, uniqueCount) {
    if (length === 0) return 0;
    const uniqueRatio = uniqueCount / length;
    const lengthWeight = Math.min(22, length * 1.4);
    return uniqueRatio * lengthWeight;
  }

  // ── Main Pure Entry Point ────────────────────────────────────────────

  /**
   * Analyzes a password and returns a structured, side-effect-free report.
   * Never stores, logs, or returns the original password string.
   */
  function analyzePassword(input) {
    const emptyChecks = {
      minLength: false,
      recommendedLength: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    };

    // Guard against non-string or empty input.
    if (typeof input !== "string" || input.length === 0) {
      return {
        isEmpty: true,
        isWhitespaceOnly: false,
        length: 0,
        uniqueCount: 0,
        score: 0,
        maxScore: MAX_SCORE,
        level: "empty",
        label: "Enter a password",
        checks: emptyChecks,
        warnings: [],
        suggestions: [
          `Use at least ${RECOMMENDED_LENGTH} characters for better security.`,
          "Combine several unrelated words into a memorable passphrase.",
        ],
      };
    }

    const codePoints = getCodePoints(input);
    const length = codePoints.length;
    const normalizedInput = normalizeForScoring(input);
    const collapsed = normalizedInput.text;
    const isWhitespaceOnly = collapsed.length === 0;

    // Handle whitespace-only or invisible-only passwords cleanly with a score of 0.
    if (isWhitespaceOnly) {
      return {
        isEmpty: false,
        isWhitespaceOnly: true,
        length,
        uniqueCount: new Set(codePoints).size,
        score: 0,
        maxScore: MAX_SCORE,
        level: "very-weak",
        label: "Very Weak",
        checks: checkCategories(input, 0),
        warnings: [
          normalizedInput.hadInvisibleChars
            ? "Password contains only whitespace or invisible characters."
            : "Password contains only whitespace characters.",
        ],
        suggestions: [
          "Include visible letters, numbers, or symbols instead of spaces or invisible characters.",
          `Aim for at least ${RECOMMENDED_LENGTH} characters.`,
        ],
      };
    }

    // Score on the normalized text while keeping full Unicode code-point length.
    const scoringCodePoints = getCodePoints(collapsed);
    const effectiveLength = scoringCodePoints.length;
    const uniqueCount = new Set(scoringCodePoints).size;
    const invisibleCount = input.length - input.replace(/\p{C}+/gu, "").length;
    const excessWhitespace = Math.max(0, length - effectiveLength - invisibleCount);

    const checks = checkCategories(collapsed, effectiveLength);

    // 1. Gather positive score components.
    const lengthScore = computeLengthScore(effectiveLength);
    const varietyScore = computeVarietyScore(checks);
    const spreadScore = computeCharacterSpreadHeuristic(effectiveLength, uniqueCount);
    let rawScore = lengthScore + varietyScore + spreadScore;

    // 2. Run full-input pattern detectors.
    const commonMatch = detectCommonPassword(collapsed);
    const isPeriodic = isFullPeriodicRepeat(collapsed, effectiveLength);
    const repeatedCharRuns = countRepeatedCharRuns(scoringCodePoints);
    const hasRepeatedChunk = detectRepeatedChunk(scoringCodePoints);
    const hasSequence = detectSequentialPattern(scoringCodePoints);
    const hasKeyboardWalk = detectKeyboardWalk(collapsed, effectiveLength);
    const uniqueRatio = uniqueCount / effectiveLength;

    const warnings = [];
    const suggestions = [];
    let scoreCap = MAX_SCORE;

    // 3. Apply penalties and consistent numeric tier caps.
    if (commonMatch.exact) {
      rawScore -= 45;
      scoreCap = Math.min(scoreCap, CAPS.veryWeak);
      warnings.push("Matches a commonly known weak password (or a simple variation).");
      suggestions.push("Replace this with a unique passphrase you have not used anywhere else.");
    } else if (commonMatch.substring) {
      rawScore -= 18;
      scoreCap = Math.min(scoreCap, CAPS.fair);
      warnings.push("Contains a commonly used weak password pattern.");
      suggestions.push("Avoid building passwords around common words with added numbers or symbols.");
    }

    if (isPeriodic) {
      // Passwords made entirely by repeating one block (e.g. "Kx9!".repeat(N)
      // or "Abc123!".repeat(N)) are highly predictable regardless of length.
      rawScore -= 35;
      scoreCap = Math.min(scoreCap, CAPS.veryWeak);
      warnings.push("Entire password consists of a repeated pattern.");
      suggestions.push("Use varied, unrelated words or characters instead of repeating a pattern.");
    } else if (effectiveLength >= 10 && uniqueCount <= 3 && uniqueRatio <= 0.25) {
      // Heavily dominated by a tiny character set (e.g. "a".repeat(999) + "B1!").
      rawScore -= 25;
      scoreCap = Math.min(scoreCap, CAPS.veryWeak);
      warnings.push("Password is heavily dominated by only a few repeated characters.");
      suggestions.push("Include a wider mix of characters instead of repeating the same ones.");
    } else if (effectiveLength >= 16 && uniqueCount <= 12 && uniqueRatio <= 0.15) {
      // Long password dominated by a small repeating set even with a unique suffix
      // (e.g. "Kx9!mP2$".repeat(20) + "z" or "Abc123!".repeat(20) + "Q").
      rawScore -= 22;
      scoreCap = Math.min(scoreCap, CAPS.weak);
      warnings.push("Password relies heavily on a small set of repeated characters.");
      suggestions.push("Use more varied characters or unrelated words.");
    }

    if (repeatedCharRuns > 0) {
      const repeatPenalty = Math.min(16, repeatedCharRuns * 8);
      rawScore -= repeatPenalty;
      warnings.push("Contains repeated consecutive characters (such as aaa or 111).");
      suggestions.push("Break up repeated characters to reduce predictable patterns.");
    }

    if (hasRepeatedChunk && !isPeriodic) {
      rawScore -= 8;
      warnings.push("Contains a short repeated sequence (such as abab or 123123).");
      suggestions.push("Avoid repeating the same short group of characters.");
    }

    if (hasSequence) {
      rawScore -= 8;
      warnings.push("Contains sequential letters or numbers (such as abc or 123).");
      suggestions.push("Replace straight alphabetical or numerical runs with less predictable characters.");
    }

    if (hasKeyboardWalk) {
      rawScore -= 12;
      warnings.push("Contains a keyboard walk pattern (such as qwerty or asdf).");
      suggestions.push("Avoid typing adjacent keys in a row across the keyboard.");
    }

    if (excessWhitespace >= 4) {
      warnings.push("Contains excessive leading, trailing, or repeated spaces.");
      suggestions.push("Extra spaces do not add meaningful strength; add varied words or characters instead.");
    }

    if (normalizedInput.hadInvisibleChars) {
      warnings.push("Contains invisible control or formatting characters that are excluded from scoring.");
      suggestions.push("Replace invisible characters with visible letters, numbers, or symbols.");
    }

    // Length guards clamp the actual score so meter, score, and label match.
    if (effectiveLength < VERY_SHORT_LENGTH) {
      scoreCap = Math.min(scoreCap, CAPS.veryWeak);
      warnings.push(`Password is very short (fewer than ${VERY_SHORT_LENGTH} characters).`);
    } else if (effectiveLength < MIN_LENGTH) {
      scoreCap = Math.min(scoreCap, CAPS.weak);
      warnings.push(`Password is shorter than the ${MIN_LENGTH}-character minimum.`);
    }

    // 4. Add helpful, actionable improvement suggestions.
    if (!checks.recommendedLength) {
      suggestions.push(
        `Aim for ${RECOMMENDED_LENGTH}+ characters (for example, a passphrase of unrelated words).`
      );
    }
    if (!checks.uppercase) {
      suggestions.push("Add uppercase letters to increase character variety.");
    }
    if (!checks.lowercase) {
      suggestions.push("Add lowercase letters to increase character variety.");
    }
    if (!checks.number) {
      suggestions.push("Add numbers in non-obvious positions.");
    }
    if (!checks.special) {
      suggestions.push("Add symbols or punctuation for extra complexity.");
    }

    // 5. Finalize consistent score and rating.
    const finalScore = Math.max(0, Math.min(scoreCap, Math.round(rawScore)));
    const rating = getRatingForScore(finalScore);

    return {
      isEmpty: false,
      isWhitespaceOnly: false,
      length,
      uniqueCount,
      score: finalScore,
      maxScore: MAX_SCORE,
      level: rating.level,
      label: rating.label,
      checks,
      warnings,
      suggestions,
    };
  }

  // Expose a frozen public API on the global object (safe over file://).
  global.PasswordAnalyzer = Object.freeze({
    analyzePassword,
    MIN_LENGTH,
    RECOMMENDED_LENGTH,
    MAX_SCORE,
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
