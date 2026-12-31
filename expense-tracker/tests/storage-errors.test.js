// Regression test for localStorage write failures (issue #124).
// Run with: node --test expense-tracker/tests/storage-errors.test.js
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const jsDir = path.join(__dirname, "..", "JS");

function makeElement(id, values) {
  return {
    id,
    value: values[id] ?? "",
    innerHTML: "",
    textContent: "",
    className: "",
    tabIndex: 0,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    style: {},
    append() {},
    appendChild() {},
    setAttribute() {},
    addEventListener() {},
  };
}

function loadStorageWithFailingWrites() {
  const values = {
    IncDate: "2026-01-15",
    IncDesc: "Salary",
    IncCat: "Salary",
    IncAmt: "500",
    sortBy: "Descdate",
  };
  const listeners = {};
  const alerts = [];
  const elements = {};

  const document = {
    getElementById(id) {
      if (!elements[id]) elements[id] = makeElement(id, values);
      if (!elements[id].addEventListener.__wrapped) {
        const original = elements[id].addEventListener;
        elements[id].addEventListener = function (type, fn) {
          if (type === "click") listeners[id] = fn;
          return original.call(this, type, fn);
        };
        elements[id].addEventListener.__wrapped = true;
      }
      return elements[id];
    },
    querySelectorAll() {
      return [];
    },
    createElement() {
      return makeElement("created", {});
    },
  };

  const failingStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("QuotaExceededError (simulated)");
    },
    removeItem() {
      throw new Error("QuotaExceededError (simulated)");
    },
  };

  const context = {
    document,
    localStorage: failingStorage,
    window: { crypto: undefined },
    alert: (message) => alerts.push(message),
    runCalculations() {},
    clearAllTotals() {},
    closeModal() {},
    console,
  };
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(path.join(jsDir, "storage.js"), "utf8"),
    context,
  );

  return { context, listeners, alerts, elements };
}

test("adding a transaction survives a failing localStorage write", () => {
  const { context, listeners, alerts, elements } = loadStorageWithFailingWrites();

  assert.doesNotThrow(
    () => listeners.JSaddIncome({ currentTarget: { id: "JSaddIncome" } }),
    "storage write failure must not throw out of addTransaction",
  );

  assert.strictEqual(
    alerts.length,
    1,
    "storage write failure must be reported to the user",
  );
  assert.strictEqual(
    vm.runInContext("transactions.length", context),
    1,
    "the transaction must stay in the current session",
  );
  assert.strictEqual(
    elements.IncAmt.value,
    "",
    "the form must be reset after the transaction is added",
  );
});
