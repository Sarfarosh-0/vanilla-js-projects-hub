(function (global) {
  "use strict";

  const RNG = (global.RNG = global.RNG || {});
  let context = null;

  function getContext() {
    if (context) {
      return context;
    }

    const AudioContextClass = global.AudioContext || global.webkitAudioContext;

    if (!AudioContextClass) {
      return null;
    }

    try {
      context = new AudioContextClass();
    } catch (error) {
      context = null;
    }

    return context;
  }

  function resumeContext(ctx) {
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        const promise = ctx.resume();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {});
        }
      }
    } catch (error) {
      // Resume failures stay silent.
    }
  }

  function unlock() {
    try {
      const ctx = getContext();
      if (ctx) {
        resumeContext(ctx);
      }
    } catch (error) {
      // Audio is optional.
    }
  }

  function playTone(frequency, startOffset, duration, type, volume) {
    try {
      const ctx = getContext();
      if (!ctx) {
        return;
      }

      resumeContext(ctx);

      const start = ctx.currentTime + startOffset;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.03);

      oscillator.onended = function () {
        try {
          oscillator.disconnect();
          gain.disconnect();
        } catch (error) {
          // Already disconnected.
        }
      };
    } catch (error) {
      // Failed audio stays silent.
    }
  }

  function tick() {
    playTone(190, 0, 0.055, "square", 0.025);
  }

  function stop(index) {
    const base = 300 + (Number(index) || 0) * 45;
    playTone(base, 0, 0.09, "triangle", 0.055);
  }

  function win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];

    for (let i = 0; i < notes.length; i++) {
      const duration = i === notes.length - 1 ? 0.38 : 0.2;
      playTone(notes[i], i * 0.09, duration, "triangle", 0.07);
    }
  }

  RNG.sound = {
    unlock: unlock,
    tick: tick,
    stop: stop,
    win: win
  };
})(window);
