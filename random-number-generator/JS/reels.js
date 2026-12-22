(function (global) {
  "use strict";

  const RNG = (global.RNG = global.RNG || {});
  let container = null;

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

  function setDisplay(digits, options) {
    if (!container) {
      return;
    }

    const settings = options || {};
    const text = String(digits);
    ensureReels(text.length);

    const reels = container.querySelectorAll(".reel");

    for (let i = 0; i < reels.length; i++) {
      const strip = reels[i].querySelector(".reel__strip");
      const value = Number(text.charAt(i)) || 0;
      strip.style.setProperty("--offset", String(value));
      reels[i].classList.toggle("reel--stopped", settings.settled !== false);
    }
  }

  function mount(element) {
    container = element;
  }

  RNG.reels = {
    mount: mount,
    setDisplay: setDisplay
  };
})(window);
