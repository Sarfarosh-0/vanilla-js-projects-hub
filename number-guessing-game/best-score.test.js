// Regression test for the best score feature of the Number Guessing Game.
// Run from the repository root: node number-guessing-game/best-score.test.js
// Uses only Node built-ins: loads index.html ids into a small stub DOM and
// runs script.js in a vm context with a fixed secret number (Math.random -> 0.5 -> 51).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const dir = __dirname;
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const script = fs.readFileSync(path.join(dir, "script.js"), "utf8");
const SECRET = 51;
const KEY = "number-guessing-game:best-score";

function makeStorage(initial) {
  const data = new Map(Object.entries(initial || {}));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    dump: () => Object.fromEntries(data),
  };
}

// Builds a fresh page (like a page load) sharing the given storage.
function loadPage(storage) {
  const elements = {};
  for (const m of html.matchAll(/id="([^"]+)"/g)) {
    elements[m[1]] = {
      id: m[1],
      value: "",
      textContent: "",
      innerText: "",
      disabled: false,
      style: {},
      addEventListener() {},
    };
  }
  const math = Object.create(Math);
  math.random = () => 0.5;
  const sandbox = {
    document: { getElementById: (id) => elements[id] || null },
    localStorage: storage,
    location: { reload() {} },
    setTimeout() {},
    Math: math,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox);
  const bestEl = elements["bestScore"];
  return {
    bestEl,
    guess(n) {
      elements["guessNumber"].value = String(n);
      vm.runInContext("checkAnswer()", sandbox);
    },
  };
}

// 1. Fresh visitor sees the initial best score text.
{
  const storage = makeStorage();
  const page = loadPage(storage);
  assert.ok(page.bestEl, "expected initial best score text: #bestScore element is missing");
  assert.strictEqual(page.bestEl.textContent, "none yet", "expected initial best score text to be 'none yet'");
}

// 2. Winning in 3 guesses records 3 under the scoped key and displays it.
const storage = makeStorage();
{
  const page = loadPage(storage);
  page.guess(10);
  page.guess(20);
  page.guess(SECRET);
  assert.strictEqual(page.bestEl.textContent, "3 guesses", "expected best score to show 3 guesses after a 3-guess win");
  assert.strictEqual(storage.dump()[KEY], "3", "expected best score saved under key " + KEY);
}

// 3. A later win in more guesses does not overwrite the best score.
{
  const page = loadPage(storage);
  assert.strictEqual(page.bestEl.textContent, "3 guesses", "expected stored best score to be shown after reload");
  page.guess(1);
  page.guess(2);
  page.guess(3);
  page.guess(4);
  page.guess(SECRET);
  assert.strictEqual(storage.dump()[KEY], "3", "expected a worse score not to overwrite the best");
  assert.strictEqual(page.bestEl.textContent, "3 guesses");
}

// 4. A win in fewer guesses replaces the best score.
{
  const page = loadPage(storage);
  page.guess(SECRET);
  assert.strictEqual(storage.dump()[KEY], "1", "expected a 1-guess win to replace the best score");
  assert.strictEqual(page.bestEl.textContent, "1 guesses");
}

// 5. Losing a game does not change the best score.
{
  const losing = makeStorage({ [KEY]: "2" });
  const page = loadPage(losing);
  for (const n of [1, 2, 3, 4, 5]) page.guess(n);
  assert.strictEqual(losing.dump()[KEY], "2", "expected a lost game not to change the best score");
}

console.log("best-score tests passed");
