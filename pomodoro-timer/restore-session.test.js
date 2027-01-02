// Regression tests for restoreState() and the Reset button in script.js.
// Run with: node --test pomodoro-timer/restore-session.test.js
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SCRIPT = fs.readFileSync(path.join(__dirname, "script.js"), "utf8");
const SESSION_KEY = "pomodoro-timer:lastSession";
const DEFAULT_WORK_SECS = 25 * 60;

function makeElement() {
  return {
    style: {},
    textContent: "",
    className: "",
    value: "",
    checked: false,
    listeners: {},
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener(type, fn) {
      this.listeners[type] = fn;
    },
    setAttribute() {},
  };
}

function loadPage(storedSession) {
  const store = new Map();
  if (storedSession !== undefined) {
    store.set(SESSION_KEY, storedSession);
  }
  const elements = new Map();
  const dots = [makeElement(), makeElement(), makeElement(), makeElement()];
  const context = {
    document: {
      title: "",
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, makeElement());
        return elements.get(id);
      },
      querySelectorAll() {
        return dots;
      },
    },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    requestAnimationFrame: (fn) => fn(),
    setInterval: () => 0,
    clearInterval: () => {},
    console,
  };
  vm.createContext(context);
  vm.runInContext(SCRIPT, context, { filename: "script.js" });
  return { ctx: context, elements };
}

function sessionOf(obj) {
  return JSON.stringify(obj);
}

test("restore ignores negative savedPomodoros (savedPomodoros: -5 -> 0)", () => {
  const { ctx } = loadPage(
    sessionOf({ savedMode: "work", savedRemaining: 600, savedPomodoros: -5 }),
  );
  const pomodorosDone = vm.runInContext("pomodorosDone", ctx);
  assert.equal(
    pomodorosDone,
    0,
    "negative savedPomodoros=-5 was restored as invalid pomodorosDone, expected 0",
  );
});

test("restore keeps savedPomodoros 0-3 unchanged", () => {
  for (const n of [0, 1, 2, 3]) {
    const { ctx } = loadPage(
      sessionOf({ savedMode: "work", savedRemaining: 600, savedPomodoros: n }),
    );
    assert.equal(vm.runInContext("pomodorosDone", ctx), n, `savedPomodoros=${n} changed`);
  }
});

test("restore still wraps savedPomodoros above 3 modulo 4", () => {
  const { ctx } = loadPage(
    sessionOf({ savedMode: "break", savedRemaining: 100, savedPomodoros: 5 }),
  );
  assert.equal(vm.runInContext("pomodorosDone", ctx), 1);
});

test("restore falls back to a default work session for negative savedRemaining", () => {
  const { ctx } = loadPage(
    sessionOf({ savedMode: "work", savedRemaining: -10, savedPomodoros: 2 }),
  );
  assert.equal(vm.runInContext("mode", ctx), "work");
  assert.equal(vm.runInContext("remaining", ctx), DEFAULT_WORK_SECS);
  assert.equal(vm.runInContext("pomodorosDone", ctx), 0);
});

test("restore rejects a savedMode other than work or break", () => {
  const { ctx } = loadPage(
    sessionOf({ savedMode: "bogus", savedRemaining: 600, savedPomodoros: 1 }),
  );
  assert.equal(vm.runInContext("mode", ctx), "work");
  assert.equal(vm.runInContext("remaining", ctx), DEFAULT_WORK_SECS);
  assert.equal(vm.runInContext("pomodorosDone", ctx), 0);
});

test("Reset after a restored session starts a fresh work session and persists it", () => {
  const { ctx, elements } = loadPage(
    sessionOf({ savedMode: "break", savedRemaining: 120, savedPomodoros: 2 }),
  );
  assert.equal(vm.runInContext("mode", ctx), "break");

  elements.get("btn-reset").listeners.click();

  assert.equal(vm.runInContext("mode", ctx), "work");
  assert.equal(vm.runInContext("remaining", ctx), DEFAULT_WORK_SECS);
  // The persisted session must match the in-memory state, so a refresh
  // right after Reset cannot bring back the pre-reset break session.
  assert.deepEqual(JSON.parse(ctx.localStorage.getItem(SESSION_KEY)), {
    savedMode: "work",
    savedRemaining: DEFAULT_WORK_SECS,
    savedPomodoros: vm.runInContext("pomodorosDone", ctx),
  });
});
