(function (global) {
  "use strict";

  const RNG = (global.RNG = global.RNG || {});
  const BASE_DURATION = 2000;
  const REEL_STEP = 180;
  let container = null;
  let activeAnimation = null;

  function prefersReducedMotion() {
    return (
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function createDigit(digit) {
    const element = document.createElement("span");
    element.className = "reel__digit";
    element.textContent = String(digit);
    return element;
  }

  function buildReels(count) {
    if (!container) {
      return;
    }

    container.replaceChildren();

    for (let i = 0; i < count; i++) {
      const reel = document.createElement("div");
      reel.className = "reel";

      const strip = document.createElement("div");
      strip.className = "reel__strip";

      // Two copies of 0-9 allow seamless vertical scrolling.
      for (let pass = 0; pass < 2; pass++) {
        for (let digit = 0; digit <= 9; digit++) {
          strip.appendChild(createDigit(digit));
        }
      }

      reel.appendChild(strip);
      container.appendChild(reel);
    }
  }

  function ensureReels(count) {
    if (!container || container.children.length !== count) {
      buildReels(count);
    }
  }

  function setReelOffset(reel, offset) {
    const strip = reel.querySelector(".reel__strip");
    if (strip) {
      strip.style.setProperty("--offset", String(offset));
    }
  }

  function readReelOffset(reel) {
    const strip = reel.querySelector(".reel__strip");
    if (!strip) {
      return 0;
    }

    const value = Number(strip.style.getPropertyValue("--offset"));
    return Number.isFinite(value) ? value : 0;
  }

  function cancelAnimation() {
    if (!activeAnimation) {
      return;
    }

    const animation = activeAnimation;
    activeAnimation = null;
    global.cancelAnimationFrame(animation.frameId);
    animation.resolve();
  }

  function setDisplay(digits, options) {
    if (!container) {
      return;
    }

    cancelAnimation();

    const settings = options || {};
    const text = String(digits);
    ensureReels(text.length);

    const reels = container.querySelectorAll(".reel");

    for (let i = 0; i < reels.length; i++) {
      const value = Number(text.charAt(i)) || 0;
      reels[i].classList.remove("reel--spinning");
      reels[i].classList.toggle("reel--stopped", settings.settled !== false);
      setReelOffset(reels[i], value);
    }
  }

  function spin(targetDigits, options) {
    const settings = options || {};

    return new Promise(function (resolve) {
      if (!container) {
        resolve();
        return;
      }

      const target = String(targetDigits);

      if (settings.reducedMotion || prefersReducedMotion()) {
        setDisplay(target, { settled: true });
        resolve();
        return;
      }

      cancelAnimation();
      ensureReels(target.length);

      const reels = Array.prototype.slice.call(container.querySelectorAll(".reel"));
      const now =
        global.performance && typeof global.performance.now === "function"
          ? global.performance.now()
          : Date.now();
      const states = [];

      for (let i = 0; i < reels.length; i++) {
        const targetDigit = Number(target.charAt(i)) || 0;
        const rawStart = readReelOffset(reels[i]);
        const start = ((rawStart % 10) + 10) % 10;
        const minDistance = 30 + i * 4;
        const remainder = ((targetDigit - ((start + minDistance) % 10)) + 10) % 10;
        const distance = minDistance + remainder;

        reels[i].classList.remove("reel--stopped");
        reels[i].classList.add("reel--spinning");

        states.push({
          reel: reels[i],
          start: start,
          distance: distance,
          duration: BASE_DURATION + i * REEL_STEP,
          targetDigit: targetDigit,
          stopped: false
        });
      }

      const animation = {
        frameId: 0,
        resolve: resolve
      };
      activeAnimation = animation;

      function frame(timestamp) {
        if (activeAnimation !== animation) {
          return;
        }

        const elapsed = timestamp - now;
        let allStopped = true;

        for (let i = 0; i < states.length; i++) {
          const state = states[i];

          if (state.stopped) {
            continue;
          }

          const progress = Math.min(1, Math.max(0, elapsed / state.duration));

          if (progress >= 1) {
            state.stopped = true;
            state.reel.classList.remove("reel--spinning");
            state.reel.classList.add("reel--stopped");
            setReelOffset(state.reel, state.targetDigit);

            if (typeof settings.onReelStop === "function") {
              try {
                settings.onReelStop(i, states.length);
              } catch (error) {
                // Sound or other optional callbacks must never break the animation.
              }
            }
          } else {
            allStopped = false;
            const eased = 1 - Math.pow(1 - progress, 3);
            const position = state.start + state.distance * eased;
            const offset = ((position % 10) + 10) % 10;
            setReelOffset(state.reel, offset);
          }
        }

        if (allStopped) {
          if (activeAnimation === animation) {
            activeAnimation = null;
          }
          resolve();
          return;
        }

        animation.frameId = global.requestAnimationFrame(frame);
      }

      animation.frameId = global.requestAnimationFrame(frame);
    });
  }

  function mount(element) {
    container = element;
  }

  RNG.reels = {
    mount: mount,
    setDisplay: setDisplay,
    spin: spin
  };
})(window);
