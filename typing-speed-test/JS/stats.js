(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});

  function toSafeNonNegative(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
      return 0;
    }
    return num;
  }

  function countCorrectChars(words, typedWords, currentWordIndex) {
    if (!Array.isArray(words) || !Array.isArray(typedWords) || words.length === 0) {
      return 0;
    }

    const activeIdx = Math.max(
      0,
      Math.min(Math.floor(toSafeNonNegative(currentWordIndex)), words.length - 1)
    );
    let correct = 0;

    for (let i = 0; i <= activeIdx; i++) {
      const target = typeof words[i] === "string" ? words[i] : "";
      const typed = typeof typedWords[i] === "string" ? typedWords[i] : "";
      const limit = Math.min(target.length, typed.length);

      for (let j = 0; j < limit; j++) {
        if (typed[j] === target[j]) {
          correct++;
        }
      }

      if (i < activeIdx && typed === target) {
        correct++;
      }
    }

    return correct;
  }

  function calculateWpm(correctChars, elapsedMs) {
    const chars = toSafeNonNegative(correctChars);
    const ms = toSafeNonNegative(elapsedMs);
    if (ms <= 0) return 0;

    const minutes = ms / 60000;
    const wpm = Math.round((chars / 5) / minutes);
    return Number.isFinite(wpm) && wpm >= 0 ? wpm : 0;
  }

  function calculateRawWpm(allTypedChars, elapsedMs) {
    const chars = toSafeNonNegative(allTypedChars);
    const ms = toSafeNonNegative(elapsedMs);
    if (ms <= 0) return 0;

    const minutes = ms / 60000;
    const raw = Math.round((chars / 5) / minutes);
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  }

  function calculateAccuracy(correctKeystrokes, totalKeystrokes) {
    const total = toSafeNonNegative(totalKeystrokes);
    if (total <= 0) return 100;

    const correct = Math.min(toSafeNonNegative(correctKeystrokes), total);
    const pct = Math.round((correct / total) * 100);
    if (!Number.isFinite(pct)) return 100;
    return Math.max(0, Math.min(100, pct));
  }

  function computeSnapshot(input) {
    const data = input || {};
    const totalKeystrokes = toSafeNonNegative(data.totalKeystrokes);
    const correctKeystrokes = Math.min(
      toSafeNonNegative(data.correctKeystrokes),
      totalKeystrokes
    );
    const elapsedMs = toSafeNonNegative(data.elapsedMs);

    const correctChars = countCorrectChars(
      data.words,
      data.typedWords,
      data.currentWordIndex
    );

    return {
      correctChars: correctChars,
      totalKeystrokes: totalKeystrokes,
      correctKeystrokes: correctKeystrokes,
      wpm: calculateWpm(correctChars, elapsedMs),
      rawWpm: calculateRawWpm(totalKeystrokes, elapsedMs),
      accuracy: calculateAccuracy(correctKeystrokes, totalKeystrokes)
    };
  }

  function summarizeSeries(series, finalStats) {
    const stats = finalStats || {};
    const finalWpm = Math.round(toSafeNonNegative(stats.wpm));
    const finalRaw = Math.round(toSafeNonNegative(stats.rawWpm));
    const finalAcc = Math.round(toSafeNonNegative(stats.accuracy));

    if (!Array.isArray(series) || series.length === 0) {
      return (
        "Final speed: " +
        finalWpm +
        " WPM (" +
        finalRaw +
        " raw) with " +
        finalAcc +
        "% accuracy."
      );
    }

    let peakPoint = series[0];
    let lowPoint = series[0];
    let sumWpm = 0;

    for (let i = 0; i < series.length; i++) {
      const point = series[i];
      const wpm = toSafeNonNegative(point && point.wpm);
      sumWpm += wpm;
      if (wpm > toSafeNonNegative(peakPoint.wpm)) {
        peakPoint = point;
      }
      if (wpm < toSafeNonNegative(lowPoint.wpm)) {
        lowPoint = point;
      }
    }

    const avgWpm = Math.round(sumWpm / series.length);
    const lastSec = toSafeNonNegative(series[series.length - 1].second);

    if (series.length === 1) {
      return (
        "Final speed: " +
        finalWpm +
        " WPM (" +
        finalRaw +
        " raw) over " +
        lastSec +
        "s with " +
        finalAcc +
        "% accuracy."
      );
    }

    return (
      "Peak " +
      Math.round(toSafeNonNegative(peakPoint.wpm)) +
      " WPM at " +
      toSafeNonNegative(peakPoint.second) +
      "s, low " +
      Math.round(toSafeNonNegative(lowPoint.wpm)) +
      " WPM at " +
      toSafeNonNegative(lowPoint.second) +
      "s, average " +
      avgWpm +
      " WPM across " +
      lastSec +
      "s (" +
      finalAcc +
      "% accuracy)."
    );
  }

  app.stats = {
    countCorrectChars: countCorrectChars,
    calculateWpm: calculateWpm,
    calculateRawWpm: calculateRawWpm,
    calculateAccuracy: calculateAccuracy,
    computeSnapshot: computeSnapshot,
    summarizeSeries: summarizeSeries
  };
})(typeof window !== "undefined" ? window : globalThis);
