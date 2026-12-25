(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});

  const SENTINEL = " ";
  const MAX_EXTRA_CHARS = 12;
  const TIME_INITIAL_BATCH = 70;
  const TIME_APPEND_BATCH = 40;
  const TIME_REMAINING_THRESHOLD = 30;

  const dom = {
    typingBox: document.getElementById("typingBox"),
    typingInput: document.getElementById("typingInput"),
    wordsViewport: document.getElementById("wordsViewport"),
    wordsTrack: document.getElementById("wordsTrack"),
    wordsList: document.getElementById("wordsList"),
    caret: document.getElementById("caret"),
    promptText: document.getElementById("promptText"),
    pasteNotice: document.getElementById("pasteNotice"),
    quoteAttribution: document.getElementById("quoteAttribution"),

    stateIndicator: document.getElementById("stateIndicator"),
    stateLabel: document.getElementById("stateLabel"),

    modeButtons: Array.from(document.querySelectorAll("[data-mode]")),
    lengthGroup: document.getElementById("lengthGroup"),
    lengthGroupLabel: document.getElementById("lengthGroupLabel"),
    timeLengthOptions: document.getElementById("timeLengthOptions"),
    wordLengthOptions: document.getElementById("wordLengthOptions"),
    lengthButtons: Array.from(document.querySelectorAll("[data-length]")),
    difficultyGroup: document.getElementById("difficultyGroup"),
    difficultyButtons: Array.from(document.querySelectorAll("[data-difficulty]")),

    liveWpm: document.getElementById("liveWpm"),
    liveAccuracy: document.getElementById("liveAccuracy"),
    liveRemainingLabel: document.getElementById("liveRemainingLabel"),
    liveRemaining: document.getElementById("liveRemaining"),

    restartBtn: document.getElementById("restartBtn"),
    tryAgainBtn: document.getElementById("tryAgainBtn"),

    resultsSection: document.getElementById("resultsSection"),
    resultsAnnouncement: document.getElementById("resultsAnnouncement"),
    resultsMeta: document.getElementById("resultsMeta"),
    newBestBadge: document.getElementById("newBestBadge"),
    resultWpm: document.getElementById("resultWpm"),
    resultRawWpm: document.getElementById("resultRawWpm"),
    resultAccuracy: document.getElementById("resultAccuracy"),
    resultChars: document.getElementById("resultChars"),
    chartContainer: document.getElementById("chartContainer"),
    chartSummary: document.getElementById("chartSummary"),

    bestScoresGrid: document.getElementById("bestScoresGrid"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn")
  };

  const settings = {
    mode: "time",
    timeLength: 30,
    wordLength: 25,
    difficulty: "easy"
  };

  const test = {
    state: "idle",
    words: [],
    typedWords: [],
    currentWordIndex: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    startTime: 0,
    endTime: 0,
    rafId: 0,
    lastQuoteIndex: -1,
    quoteAuthor: "",
    wordGenState: null,
    scrollOffset: 0,
    secondSnapshots: [],
    lastRecordedSecond: 0,
    pasteNoticeTimer: 0
  };

  function getActiveLength() {
    if (settings.mode === "time") return settings.timeLength;
    if (settings.mode === "words") return settings.wordLength;
    return null;
  }

  function formatModeLabel(mode) {
    if (mode === "time") return "Time";
    if (mode === "words") return "Words";
    return "Quote";
  }

  function formatDifficultyLabel(diff) {
    return diff.charAt(0).toUpperCase() + diff.slice(1);
  }

  function buildMetaLabel() {
    if (settings.mode === "quote") {
      return test.quoteAuthor ? "Quote · " + test.quoteAuthor : "Quote";
    }
    const len = settings.mode === "time" ? settings.timeLength + "s" : settings.wordLength + " words";
    return formatModeLabel(settings.mode) + " · " + len + " · " + formatDifficultyLabel(settings.difficulty);
  }

  function computeFallbackStats(elapsedMs) {
    let correctChars = 0;
    const limit = Math.min(test.currentWordIndex, test.words.length - 1);
    for (let i = 0; i <= limit; i++) {
      const target = test.words[i] || "";
      const typed = test.typedWords[i] || "";
      const compareLen = Math.min(target.length, typed.length);
      for (let j = 0; j < compareLen; j++) {
        if (typed[j] === target[j]) {
          correctChars++;
        }
      }
      if (i < test.currentWordIndex && typed === target) {
        correctChars++;
      }
    }

    const safeMs = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
    const minutes = safeMs / 60000;
    const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    const rawWpm = minutes > 0 ? Math.round((test.totalKeystrokes / 5) / minutes) : 0;
    const accuracy =
      test.totalKeystrokes > 0
        ? Math.max(0, Math.min(100, Math.round((test.correctKeystrokes / test.totalKeystrokes) * 100)))
        : 100;

    return {
      correctChars: correctChars,
      totalKeystrokes: test.totalKeystrokes,
      correctKeystrokes: test.correctKeystrokes,
      wpm: Number.isFinite(wpm) ? wpm : 0,
      rawWpm: Number.isFinite(rawWpm) ? rawWpm : 0,
      accuracy: Number.isFinite(accuracy) ? accuracy : 100
    };
  }

  function calculateCurrentStats(elapsedMs) {
    if (app.stats && typeof app.stats.computeSnapshot === "function") {
      return app.stats.computeSnapshot({
        words: test.words,
        typedWords: test.typedWords,
        currentWordIndex: test.currentWordIndex,
        totalKeystrokes: test.totalKeystrokes,
        correctKeystrokes: test.correctKeystrokes,
        elapsedMs: elapsedMs
      });
    }
    return computeFallbackStats(elapsedMs);
  }

  function setState(nextState) {
    test.state = nextState;
    dom.typingBox.setAttribute("data-state", nextState);
    dom.stateIndicator.setAttribute("data-state", nextState);

    if (nextState === "idle") {
      dom.stateLabel.textContent = "Ready";
    } else if (nextState === "running") {
      dom.stateLabel.textContent = "Typing";
    } else {
      dom.stateLabel.textContent = "Complete";
    }

    updateCaretVisual();
  }

  function updateToolbarUI() {
    dom.modeButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-mode") === settings.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const isTime = settings.mode === "time";
    const isWords = settings.mode === "words";
    const isQuote = settings.mode === "quote";

    dom.lengthGroup.hidden = isQuote;
    dom.difficultyGroup.hidden = isQuote;
    dom.timeLengthOptions.hidden = !isTime;
    dom.wordLengthOptions.hidden = !isWords;
    dom.lengthGroupLabel.textContent = isTime ? "Time" : "Words";

    dom.lengthButtons.forEach(function (btn) {
      const val = Number(btn.getAttribute("data-length"));
      const matchesTime = isTime && btn.parentElement === dom.timeLengthOptions && val === settings.timeLength;
      const matchesWords = isWords && btn.parentElement === dom.wordLengthOptions && val === settings.wordLength;
      const active = matchesTime || matchesWords;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    dom.difficultyButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-difficulty") === settings.difficulty;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function createWordElement(wordText) {
    const wordEl = document.createElement("span");
    wordEl.className = "word";
    for (let i = 0; i < wordText.length; i++) {
      const charEl = document.createElement("span");
      charEl.className = "char";
      charEl.textContent = wordText[i];
      wordEl.appendChild(charEl);
    }
    return wordEl;
  }

  function appendWordElements(wordList) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < wordList.length; i++) {
      frag.appendChild(createWordElement(wordList[i]));
    }
    dom.wordsList.appendChild(frag);
    dom.promptText.textContent = test.words.join(" ");
  }

  function renderFullWordsList() {
    dom.wordsList.textContent = "";
    appendWordElements(test.words);
  }

  function renderWordState(wordIndex) {
    const wordEl = dom.wordsList.children[wordIndex];
    const target = test.words[wordIndex];
    if (!wordEl || typeof target !== "string") return;

    const typed = test.typedWords[wordIndex] || "";
    const isSubmitted = wordIndex < test.currentWordIndex;

    while (wordEl.children.length > target.length) {
      wordEl.removeChild(wordEl.lastChild);
    }

    for (let i = 0; i < target.length; i++) {
      const charEl = wordEl.children[i];
      if (!charEl) continue;
      charEl.className = "char";
      if (i < typed.length) {
        charEl.classList.add(typed[i] === target[i] ? "is-correct" : "is-wrong");
      }
    }

    for (let i = target.length; i < typed.length; i++) {
      const extraEl = document.createElement("span");
      extraEl.className = "char is-extra";
      extraEl.textContent = typed[i];
      wordEl.appendChild(extraEl);
    }

    const hasErrorWord = isSubmitted && typed !== target;
    wordEl.classList.toggle("is-error-word", hasErrorWord);
  }

  function syncScrollPosition() {
    const wordEls = dom.wordsList.children;
    if (wordEls.length === 0) return;

    const activeWordEl = wordEls[Math.min(test.currentWordIndex, wordEls.length - 1)];
    if (!activeWordEl) return;

    const firstTop = wordEls[0].offsetTop;
    let rowPitch = 0;
    for (let i = 1; i < wordEls.length; i++) {
      if (wordEls[i].offsetTop > firstTop + 4) {
        rowPitch = wordEls[i].offsetTop - firstTop;
        break;
      }
    }

    if (rowPitch <= 0) {
      test.scrollOffset = 0;
      dom.wordsTrack.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const activeTop = activeWordEl.offsetTop - firstTop;
    const targetOffset = Math.max(0, activeTop - rowPitch);
    test.scrollOffset = targetOffset;
    dom.wordsTrack.style.transform = "translate3d(0, -" + targetOffset + "px, 0)";
  }

  function getCaretCoordinates() {
    const wordEls = dom.wordsList.children;
    if (wordEls.length === 0) return { x: 0, y: 0, height: 26 };

    const wordIndex = Math.min(test.currentWordIndex, wordEls.length - 1);
    const wordEl = wordEls[wordIndex];
    const typed = test.typedWords[wordIndex] || "";

    let chEl = null;
    let atEnd = false;

    if (wordEl.children.length > 0) {
      if (typed.length < wordEl.children.length) {
        chEl = wordEl.children[typed.length];
      } else {
        chEl = wordEl.children[wordEl.children.length - 1];
        atEnd = true;
      }
    }

    if (!chEl) {
      return {
        x: wordEl.offsetLeft,
        y: wordEl.offsetTop,
        height: Math.max(18, Math.round(wordEl.offsetHeight * 0.78))
      };
    }

    const x = wordEl.offsetLeft + chEl.offsetLeft + (atEnd ? chEl.offsetWidth : 0);
    const caretHeight = Math.max(18, Math.round(chEl.offsetHeight * 0.78));
    const y = wordEl.offsetTop + chEl.offsetTop + (chEl.offsetHeight - caretHeight) / 2;

    return {
      x: Math.max(0, x),
      y: Math.max(0, y),
      height: caretHeight
    };
  }

  function updateCaretVisual(instant) {
    if (test.state === "finished") {
      dom.caret.style.opacity = "0";
      dom.caret.classList.remove("is-blinking");
      return;
    }

    dom.caret.style.opacity = "";
    const shouldBlink = test.state === "idle";
    dom.caret.classList.toggle("is-blinking", shouldBlink);

    const coords = getCaretCoordinates();
    dom.caret.style.height = coords.height + "px";

    if (app.effects && typeof app.effects.moveCaret === "function") {
      app.effects.moveCaret(dom.caret, coords.x, coords.y, Boolean(instant));
    } else {
      dom.caret.style.transform = "translate3d(" + coords.x + "px, " + coords.y + "px, 0)";
    }
  }

  function syncInputBuffer() {
    const currentTyped = test.typedWords[test.currentWordIndex] || "";
    const nextVal = SENTINEL + currentTyped;
    if (dom.typingInput.value !== nextVal) {
      dom.typingInput.value = nextVal;
    }
    const pos = dom.typingInput.value.length;
    if (typeof dom.typingInput.setSelectionRange === "function") {
      try {
        dom.typingInput.setSelectionRange(pos, pos);
      } catch (err) {
        // Ignore if input is unfocused in certain browsers.
      }
    }
  }

  function updateHud(elapsedMs) {
    const stats = calculateCurrentStats(elapsedMs);
    const liveDisplayWpm =
      test.state === "running" && elapsedMs < 500 ? 0 : stats.wpm;

    dom.liveWpm.textContent = String(liveDisplayWpm);
    dom.liveAccuracy.textContent = String(stats.accuracy) + "%";

    if (settings.mode === "time") {
      dom.liveRemainingLabel.textContent = "Time Left";
      const remainingSec = Math.max(
        0,
        Math.ceil(settings.timeLength - elapsedMs / 1000)
      );
      dom.liveRemaining.textContent = String(remainingSec) + "s";
    } else {
      dom.liveRemainingLabel.textContent = "Words Left";
      const wordsDone =
        test.state === "finished"
          ? test.words.length
          : Math.min(test.currentWordIndex, test.words.length);
      const remainingWords = Math.max(0, test.words.length - wordsDone);
      dom.liveRemaining.textContent = String(remainingWords);
    }
  }

  function showPasteNotice(message) {
    dom.pasteNotice.textContent = message;
    dom.pasteNotice.hidden = false;
    clearTimeout(test.pasteNoticeTimer);
    test.pasteNoticeTimer = window.setTimeout(function () {
      dom.pasteNotice.hidden = true;
      dom.pasteNotice.textContent = "";
    }, 2200);
  }

  function triggerWordErrorFeedback(wordIndex) {
    if (app.effects && typeof app.effects.shakeWord === "function") {
      const wordEl = dom.wordsList.children[wordIndex];
      if (wordEl) {
        app.effects.shakeWord(wordEl);
      }
    }
  }

  function maybeAppendTimeWords() {
    if (settings.mode !== "time") return;
    if (test.words.length - test.currentWordIndex > TIME_REMAINING_THRESHOLD) return;

    const batch = app.words.generateWords(
      TIME_APPEND_BATCH,
      settings.difficulty,
      test.wordGenState
    );
    test.wordGenState = batch.state;
    for (let i = 0; i < batch.words.length; i++) {
      test.words.push(batch.words[i]);
      test.typedWords.push("");
    }
    appendWordElements(batch.words);
  }

  function recordSecondsUpTo(targetSecond, elapsedMs) {
    const cappedTarget = Math.max(0, Math.floor(targetSecond));
    if (cappedTarget <= test.lastRecordedSecond) return;

    const snapshot = calculateCurrentStats(elapsedMs);
    for (let sec = test.lastRecordedSecond + 1; sec <= cappedTarget; sec++) {
      const secMs = sec * 1000;
      const wpmAtSec =
        app.stats && typeof app.stats.calculateWpm === "function"
          ? app.stats.calculateWpm(snapshot.correctChars, secMs)
          : Math.round((snapshot.correctChars / 5) / (secMs / 60000));
      const rawAtSec =
        app.stats && typeof app.stats.calculateRawWpm === "function"
          ? app.stats.calculateRawWpm(snapshot.totalKeystrokes, secMs)
          : Math.round((snapshot.totalKeystrokes / 5) / (secMs / 60000));

      test.secondSnapshots.push({
        second: sec,
        wpm: wpmAtSec,
        rawWpm: rawAtSec,
        correctChars: snapshot.correctChars,
        totalKeystrokes: snapshot.totalKeystrokes
      });
    }
    test.lastRecordedSecond = cappedTarget;
  }

  function stopLoop() {
    if (test.rafId) {
      cancelAnimationFrame(test.rafId);
      test.rafId = 0;
    }
  }

  function tick() {
    if (test.state !== "running") return;

    const now = performance.now();
    const rawElapsed = Math.max(0, now - test.startTime);

    if (settings.mode === "time") {
      const limitMs = settings.timeLength * 1000;
      if (rawElapsed >= limitMs) {
        recordSecondsUpTo(settings.timeLength, limitMs);
        finishTest(test.startTime + limitMs);
        return;
      }
      recordSecondsUpTo(Math.floor(rawElapsed / 1000), rawElapsed);
      updateHud(rawElapsed);
    } else {
      recordSecondsUpTo(Math.floor(rawElapsed / 1000), rawElapsed);
      updateHud(rawElapsed);
    }

    test.rafId = requestAnimationFrame(tick);
  }

  function startTestIfIdle() {
    if (test.state !== "idle") return;
    test.startTime = performance.now();
    test.secondSnapshots = [];
    test.lastRecordedSecond = 0;
    setState("running");
    test.rafId = requestAnimationFrame(tick);
  }

  function finishTest(forcedEndTime) {
    if (test.state === "finished") return;

    stopLoop();
    test.endTime = typeof forcedEndTime === "number" ? forcedEndTime : performance.now();

    let elapsedMs = Math.max(1, test.endTime - test.startTime);
    if (settings.mode === "time") {
      elapsedMs = settings.timeLength * 1000;
    }

    const finalStats = calculateCurrentStats(elapsedMs);
    recordSecondsUpTo(Math.floor(elapsedMs / 1000), elapsedMs);

    if (
      test.secondSnapshots.length === 0 ||
      test.secondSnapshots[test.secondSnapshots.length - 1].second < elapsedMs / 1000
    ) {
      test.secondSnapshots.push({
        second: Number((elapsedMs / 1000).toFixed(1)),
        wpm: finalStats.wpm,
        rawWpm: finalStats.rawWpm,
        correctChars: finalStats.correctChars,
        totalKeystrokes: finalStats.totalKeystrokes
      });
    }

    setState("finished");
    updateHud(elapsedMs);
    dom.typingInput.blur();
    renderResults(finalStats, elapsedMs);
  }

  function renderResults(finalStats, elapsedMs) {
    dom.resultsSection.hidden = false;
    dom.resultsMeta.textContent = buildMetaLabel();
    dom.newBestBadge.hidden = true;

    const charsText =
      String(finalStats.correctChars) + " / " + String(finalStats.totalKeystrokes);

    dom.resultWpm.textContent = String(finalStats.wpm);
    dom.resultRawWpm.textContent = String(finalStats.rawWpm);
    dom.resultAccuracy.textContent = String(finalStats.accuracy) + "%";
    dom.resultChars.textContent = charsText;

    let isNewBest = false;
    if (app.storage && typeof app.storage.recordResult === "function") {
      const saved = app.storage.recordResult({
        mode: settings.mode,
        length: getActiveLength(),
        difficulty: settings.mode === "quote" ? null : settings.difficulty,
        wpm: finalStats.wpm,
        rawWpm: finalStats.rawWpm,
        accuracy: finalStats.accuracy,
        durationSec: Number((elapsedMs / 1000).toFixed(1)),
        correctChars: finalStats.correctChars,
        totalKeystrokes: finalStats.totalKeystrokes
      });
      isNewBest = Boolean(saved && saved.isNewBest);
      renderStorageViews();
    }

    dom.newBestBadge.hidden = !isNewBest;

    if (app.effects && typeof app.effects.animateResultCounters === "function") {
      app.effects.animateResultCounters([
        { el: dom.resultWpm, target: finalStats.wpm, suffix: "" },
        { el: dom.resultRawWpm, target: finalStats.rawWpm, suffix: "" },
        { el: dom.resultAccuracy, target: finalStats.accuracy, suffix: "%" }
      ]);
    }

    if (app.effects && typeof app.effects.renderWpmChart === "function") {
      const summary =
        app.stats && typeof app.stats.summarizeSeries === "function"
          ? app.stats.summarizeSeries(test.secondSnapshots, finalStats)
          : "";
      app.effects.renderWpmChart(dom.chartContainer, test.secondSnapshots);
      dom.chartSummary.textContent = summary;
    } else {
      dom.chartSummary.textContent =
        "Speed: " + finalStats.wpm + " WPM · Raw: " + finalStats.rawWpm + " WPM · Accuracy: " + finalStats.accuracy + "%";
    }

    if (isNewBest && app.effects && typeof app.effects.launchConfetti === "function") {
      app.effects.launchConfetti();
    }

    const bestAnnouncement = isNewBest ? " New personal best!" : "";
    dom.resultsAnnouncement.textContent =
      "Test complete. Speed: " +
      finalStats.wpm +
      " WPM, raw speed: " +
      finalStats.rawWpm +
      " WPM, accuracy: " +
      finalStats.accuracy +
      " percent." +
      bestAnnouncement;
  }

  function renderStorageViews() {
    if (!app.storage) return;
    if (typeof app.storage.renderBestScores === "function") {
      app.storage.renderBestScores(dom.bestScoresGrid);
    }
    if (typeof app.storage.renderHistory === "function") {
      app.storage.renderHistory(dom.historyList);
    }
  }

  function submitCurrentWord() {
    const idx = test.currentWordIndex;
    const target = test.words[idx] || "";
    const typed = test.typedWords[idx] || "";

    if (typed.length === 0) {
      return false;
    }

    const isWordExact = typed === target;
    test.totalKeystrokes++;
    if (isWordExact) {
      test.correctKeystrokes++;
    } else {
      triggerWordErrorFeedback(idx);
    }

    renderWordState(idx);

    if (settings.mode !== "time" && idx === test.words.length - 1) {
      finishTest();
      return true;
    }

    test.currentWordIndex++;
    if (test.currentWordIndex >= test.typedWords.length) {
      test.typedWords.push("");
    }

    maybeAppendTimeWords();
    syncScrollPosition();
    updateCaretVisual();
    updateHud(test.state === "running" ? performance.now() - test.startTime : 0);
    return false;
  }

  function handleCharactersInserted(insertedText) {
    let hadError = false;
    for (let i = 0; i < insertedText.length; i++) {
      const ch = insertedText[i];
      if (ch === " ") {
        const finished = submitCurrentWord();
        if (finished) return;
        continue;
      }

      if (test.state === "idle") {
        startTestIfIdle();
      }

      const idx = test.currentWordIndex;
      const target = test.words[idx] || "";
      const typed = test.typedWords[idx] || "";

      if (typed.length >= target.length + MAX_EXTRA_CHARS) {
        hadError = true;
        continue;
      }

      const pos = typed.length;
      const nextTyped = typed + ch;
      test.typedWords[idx] = nextTyped;
      test.totalKeystrokes++;

      if (pos < target.length && ch === target[pos]) {
        test.correctKeystrokes++;
      } else {
        hadError = true;
      }

      renderWordState(idx);

      if (
        settings.mode !== "time" &&
        idx === test.words.length - 1 &&
        nextTyped === target
      ) {
        syncInputBuffer();
        updateCaretVisual();
        finishTest();
        return;
      }
    }

    if (hadError) {
      triggerWordErrorFeedback(test.currentWordIndex);
    }
    syncScrollPosition();
    updateCaretVisual();
    updateHud(test.state === "running" ? performance.now() - test.startTime : 0);
  }

  function handleBackspaceToPreviousWord() {
    if (test.currentWordIndex <= 0) return;
    const prevIdx = test.currentWordIndex - 1;
    const prevTarget = test.words[prevIdx] || "";
    const prevTyped = test.typedWords[prevIdx] || "";

    if (prevTyped === prevTarget) {
      return;
    }

    test.currentWordIndex = prevIdx;
    renderWordState(prevIdx);
    syncScrollPosition();
    updateCaretVisual();
    updateHud(test.state === "running" ? performance.now() - test.startTime : 0);
  }

  function extractTypedBuffer(rawValue) {
    if (rawValue === "") {
      return { sentinelDeleted: true, text: "" };
    }
    if (rawValue.charAt(0) === SENTINEL) {
      return { sentinelDeleted: false, text: rawValue.slice(1) };
    }
    if (rawValue.charAt(rawValue.length - 1) === SENTINEL) {
      return { sentinelDeleted: false, text: rawValue.slice(0, -1) };
    }
    return { sentinelDeleted: false, text: rawValue };
  }

  function commonPrefixLength(a, b) {
    const limit = Math.min(a.length, b.length);
    let i = 0;
    while (i < limit && a[i] === b[i]) {
      i++;
    }
    return i;
  }

  function onTypingInput(e) {
    if (test.state === "finished") {
      dom.typingInput.value = SENTINEL;
      return;
    }

    const inputType = e && typeof e.inputType === "string" ? e.inputType : "";
    if (
      inputType === "insertFromPaste" ||
      inputType === "insertFromDrop" ||
      inputType === "insertFromPasteAsQuotation"
    ) {
      syncInputBuffer();
      showPasteNotice("Paste and drop are disabled during tests.");
      return;
    }

    const extracted = extractTypedBuffer(dom.typingInput.value);
    const prevTyped = test.typedWords[test.currentWordIndex] || "";

    if (extracted.sentinelDeleted) {
      if (prevTyped.length > 0) {
        test.typedWords[test.currentWordIndex] = "";
        renderWordState(test.currentWordIndex);
        updateCaretVisual();
        updateHud(test.state === "running" ? performance.now() - test.startTime : 0);
      } else {
        handleBackspaceToPreviousWord();
      }
      syncInputBuffer();
      return;
    }

    const nextRaw = extracted.text.replace(/[\r\n\t]/g, "");

    if (nextRaw.indexOf(" ") !== -1) {
      const spacePos = nextRaw.indexOf(" ");
      const beforeSpace = nextRaw.slice(0, spacePos);
      const afterSpace = nextRaw.slice(spacePos + 1);

      const prefixLen = commonPrefixLength(prevTyped, beforeSpace);
      if (prefixLen < prevTyped.length) {
        test.typedWords[test.currentWordIndex] = prevTyped.slice(0, prefixLen);
        renderWordState(test.currentWordIndex);
      }
      const addedBeforeSpace = beforeSpace.slice(prefixLen);
      if (addedBeforeSpace.length > 0) {
        handleCharactersInserted(addedBeforeSpace);
        if (test.state === "finished") return;
      }

      if ((test.typedWords[test.currentWordIndex] || "").length > 0) {
        const finished = submitCurrentWord();
        if (finished) {
          syncInputBuffer();
          return;
        }
      }

      if (afterSpace.length > 0) {
        handleCharactersInserted(afterSpace);
      }
      syncInputBuffer();
      return;
    }

    const prefixLen = commonPrefixLength(prevTyped, nextRaw);
    if (prefixLen < prevTyped.length) {
      test.typedWords[test.currentWordIndex] = prevTyped.slice(0, prefixLen);
      renderWordState(test.currentWordIndex);
    }

    const added = nextRaw.slice(prefixLen);
    if (added.length > 0) {
      handleCharactersInserted(added);
    } else {
      syncScrollPosition();
      updateCaretVisual();
      updateHud(test.state === "running" ? performance.now() - test.startTime : 0);
    }

    syncInputBuffer();
  }

  function resetTest(options) {
    const opts = options || {};
    stopLoop();

    if (app.effects && typeof app.effects.cancelResultAnimations === "function") {
      app.effects.cancelResultAnimations();
    }

    test.words = [];
    test.typedWords = [];
    test.currentWordIndex = 0;
    test.totalKeystrokes = 0;
    test.correctKeystrokes = 0;
    test.startTime = 0;
    test.endTime = 0;
    test.scrollOffset = 0;
    test.secondSnapshots = [];
    test.lastRecordedSecond = 0;
    test.quoteAuthor = "";

    if (settings.mode === "quote") {
      const quote = app.words.pickQuote(test.lastQuoteIndex);
      test.lastQuoteIndex = quote.index;
      test.words = quote.words;
      test.quoteAuthor = quote.author;
      dom.quoteAttribution.textContent = "— " + quote.author;
      dom.quoteAttribution.hidden = false;
    } else {
      const count =
        settings.mode === "time" ? TIME_INITIAL_BATCH : settings.wordLength;
      const generated = app.words.generateWords(count, settings.difficulty, null);
      test.words = generated.words;
      test.wordGenState = generated.state;
      dom.quoteAttribution.textContent = "";
      dom.quoteAttribution.hidden = true;
    }

    test.typedWords = new Array(test.words.length).fill("");
    dom.wordsTrack.style.transform = "translate3d(0, 0, 0)";
    renderFullWordsList();

    dom.resultsSection.hidden = true;
    dom.resultsAnnouncement.textContent = "";
    dom.newBestBadge.hidden = true;

    setState("idle");
    syncInputBuffer();
    updateToolbarUI();
    updateHud(0);
    updateCaretVisual(true);

    if (opts.focusInput) {
      dom.typingInput.focus();
      syncInputBuffer();
    }
  }

  function blockClipboardAndDrop(e) {
    e.preventDefault();
    showPasteNotice("Paste and drop are disabled during tests.");
  }

  function bindEvents() {
    dom.typingBox.addEventListener("click", function () {
      if (test.state !== "finished") {
        dom.typingInput.focus();
        syncInputBuffer();
      }
    });

    dom.typingInput.addEventListener("focus", function () {
      dom.typingBox.classList.add("is-focused");
      syncInputBuffer();
      updateCaretVisual(true);
    });

    dom.typingInput.addEventListener("blur", function () {
      dom.typingBox.classList.remove("is-focused");
    });

    dom.typingInput.addEventListener("beforeinput", function (e) {
      if (
        e.inputType === "insertFromPaste" ||
        e.inputType === "insertFromDrop" ||
        e.inputType === "insertFromPasteAsQuotation"
      ) {
        blockClipboardAndDrop(e);
      }
    });

    dom.typingInput.addEventListener("input", onTypingInput);

    dom.typingInput.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        dom.restartBtn.focus();
        return;
      }
      if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === "Enter"
      ) {
        e.preventDefault();
      }
    });

    [dom.typingInput, dom.typingBox].forEach(function (target) {
      target.addEventListener("paste", blockClipboardAndDrop);
      target.addEventListener("drop", blockClipboardAndDrop);
      target.addEventListener("dragover", function (e) {
        e.preventDefault();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        resetTest({ focusInput: true });
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && test.state === "running") {
        tick();
      }
    });

    window.addEventListener("resize", function () {
      syncScrollPosition();
      updateCaretVisual(true);
    });

    dom.modeButtons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        const nextMode = btn.getAttribute("data-mode");
        if (!nextMode) return;
        settings.mode = nextMode;
        resetTest({ focusInput: e.detail > 0 });
      });
    });

    dom.lengthButtons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        const nextLength = Number(btn.getAttribute("data-length"));
        if (!Number.isFinite(nextLength)) return;
        if (settings.mode === "time") {
          settings.timeLength = nextLength;
        } else if (settings.mode === "words") {
          settings.wordLength = nextLength;
        }
        resetTest({ focusInput: e.detail > 0 });
      });
    });

    dom.difficultyButtons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        const nextDiff = btn.getAttribute("data-difficulty");
        if (!nextDiff) return;
        settings.difficulty = nextDiff;
        resetTest({ focusInput: e.detail > 0 });
      });
    });

    dom.restartBtn.addEventListener("click", function () {
      resetTest({ focusInput: true });
    });

    dom.tryAgainBtn.addEventListener("click", function () {
      resetTest({ focusInput: true });
    });

    if (dom.clearHistoryBtn) {
      dom.clearHistoryBtn.addEventListener("click", function () {
        if (app.storage && typeof app.storage.clearAll === "function") {
          app.storage.clearAll();
          renderStorageViews();
        }
      });
    }
  }

  function init() {
    bindEvents();
    renderStorageViews();
    resetTest({ focusInput: false });
  }

  app.main = {
    init: init,
    resetTest: resetTest
  };

  init();
})(typeof window !== "undefined" ? window : globalThis);
