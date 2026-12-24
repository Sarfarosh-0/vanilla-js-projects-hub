(function (global) {
  "use strict";

  let audioContext = null;
  let audioUnavailable = false;
  let audioWarningShown = false;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

  function warnAudio(error) {
    if (!audioWarningShown) {
      console.warn("Void Runner sound is unavailable.", error);
      audioWarningShown = true;
    }
  }

  function unlock(state) {
    if (state.muted || audioUnavailable) return;
    try {
      if (!AudioContextConstructor) {
        audioUnavailable = true;
        warnAudio("Web Audio is not supported by this browser.");
        return;
      }
      if (!audioContext) audioContext = new AudioContextConstructor();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(function (error) {
          audioUnavailable = true;
          warnAudio(error);
        });
      }
    } catch (error) {
      audioUnavailable = true;
      warnAudio(error);
    }
  }

  function playTone(state, frequency, duration, type, volume, delay) {
    if (state.muted || audioUnavailable || !audioContext) return;
    try {
      const startAt = audioContext.currentTime + delay;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration);
      oscillator.addEventListener("ended", function () {
        oscillator.disconnect();
        gain.disconnect();
      }, { once: true });
    } catch (error) {
      audioUnavailable = true;
      warnAudio(error);
    }
  }

  global.VoidRunnerSound = {
    unlock: unlock,
    collect: function (state) {
      playTone(state, 660, 0.14, "sine", 0.12, 0);
      playTone(state, 990, 0.18, "sine", 0.08, 0.07);
    },
    speed: function (state) {
      playTone(state, 520, 0.16, "triangle", 0.1, 0);
      playTone(state, 780, 0.2, "triangle", 0.1, 0.12);
    },
    gameOver: function (state) {
      playTone(state, 260, 0.32, "sawtooth", 0.08, 0);
      playTone(state, 180, 0.45, "sawtooth", 0.07, 0.2);
    }
  };
})(window);
