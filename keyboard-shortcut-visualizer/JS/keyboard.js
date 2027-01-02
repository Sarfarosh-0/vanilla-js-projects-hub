const MODIFIER_ORDER = ["Control", "Alt", "Shift", "Meta"];

function formatKeyName(event) {
  if (event.key === " ") return "Space";
  if (event.key === "Unidentified") return event.code || "Unidentified";
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

function buildCombination(events) {
  const names = events.map((event) => formatKeyName(event));
  const uniqueNames = [...new Set(names)];
  const modifiers = MODIFIER_ORDER.filter((mod) => uniqueNames.includes(mod));
  const others = uniqueNames.filter((name) => !MODIFIER_ORDER.includes(name));
  return [...modifiers, ...others].join(" + ") || "No keys pressed";
}

class KeyboardVisualizer {
  constructor(options) {
    this.keyboard = options.keyboard;
    this.combinationEl = options.combination;
    this.keyNameEl = options.keyName;
    this.keyValueEl = options.keyValue;
    this.keyCodeEl = options.keyCode;
    this.statusEl = options.status;
    this.modifierEls = options.modifiers;
    this.pressed = new Map();

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleClear = this.clear.bind(this);

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleClear);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.clear();
    });
  }

  onKeyDown(event) {
    const code = event.code || event.key;
    if (!code) return;
    if (event.repeat && this.pressed.has(code)) return;
    this.pressed.set(code, event);
    this.statusEl.textContent = "";
    this.render();
  }

  onKeyUp(event) {
    const code = event.code || event.key;
    if (code) this.pressed.delete(code);
    this.render();
  }

  render() {
    const activeEvents = [...this.pressed.values()];
    const keys = this.keyboard.querySelectorAll("[data-code]");
    keys.forEach((keyEl) => {
      keyEl.classList.toggle("active", this.pressed.has(keyEl.dataset.code));
    });

    const latest = activeEvents.at(-1);
    this.keyNameEl.textContent = latest ? formatKeyName(latest) : "—";
    this.keyValueEl.textContent = latest ? (latest.key === " " ? "Space (\" \")" : latest.key) : "—";
    this.keyCodeEl.textContent = latest ? latest.code || "—" : "—";
    this.combinationEl.textContent = buildCombination(activeEvents);

    this.modifierEls.ctrl.classList.toggle("active", activeEvents.some((e) => e.key === "Control"));
    this.modifierEls.alt.classList.toggle("active", activeEvents.some((e) => e.key === "Alt"));
    this.modifierEls.shift.classList.toggle("active", activeEvents.some((e) => e.key === "Shift"));
    this.modifierEls.meta.classList.toggle("active", activeEvents.some((e) => e.key === "Meta"));
  }

  clear(showMessage = false) {
    this.pressed.clear();
    this.render();
    if (showMessage) {
      this.statusEl.textContent = "Active keys cleared.";
    }
  }
}
