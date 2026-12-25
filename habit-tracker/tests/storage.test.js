// Regression tests for habit-tracker storage keys and migrations.
// Run from the repository root: node habit-tracker/tests/storage.test.js
// Optional: pass another app.js path as the first argument.
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const appPath = process.argv[2] || path.join(__dirname, "..", "app.js");
const source = fs.readFileSync(appPath, "utf8");

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

// 1. The storage key must be scoped to the project folder.
const keyMatch = source.match(/const STORAGE_KEY = "([^"]*)";/);
const storageKey = keyMatch ? keyMatch[1] : "(missing)";
if (!storageKey.startsWith("habit-tracker:")) {
  fail(`STORAGE_KEY is "${storageKey}", expected a key starting with "habit-tracker:"`);
}

// Pull the real constants and loadState() out of app.js so the migration code itself runs.
const constantsStart = source.indexOf("  const STORAGE_KEY");
const constantsEnd = source.indexOf("  const DAY_NAMES");
const loadStart = source.indexOf("  function loadState() {");
const loadEnd = source.indexOf("  function saveState() {");
if (constantsStart < 0 || constantsEnd < 0 || loadStart < 0 || loadEnd < 0) {
  fail("could not locate storage constants or loadState() in app.js");
}
const loadStateSource = `${source.slice(constantsStart, constantsEnd)}\n${source.slice(loadStart, loadEnd)}\nreturn loadState();`;

function runLoadState(initial) {
  const data = new Map(Object.entries(initial));
  const storage = {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k)
  };
  const loadState = new Function("localStorage", loadStateSource);
  return { state: loadState(storage), storage };
}

const v2Habits = [{ id: "h1", name: "Read", goal: 3, color: "#10b981" }];
const v2Completions = { h1: { "2026-12-01": true } };
const v2Raw = JSON.stringify({ habits: v2Habits, completions: v2Completions });

// 2. Data saved under the v2 key moves to the scoped key without loss.
{
  const { state, storage } = runLoadState({ cadence_habit_tracker_v2: v2Raw });
  assert.deepStrictEqual(state, { habits: v2Habits, completions: v2Completions });
  assert.deepStrictEqual(JSON.parse(storage.data.get(storageKey)), { habits: v2Habits, completions: v2Completions });
  assert.strictEqual(storage.data.has("cadence_habit_tracker_v2"), false, "legacy v2 key should be removed");
}

// 3. v1 user habits migrate, seeded sample habits are dropped.
{
  const v1 = {
    habits: [
      { id: "h_water", name: "Water", goal: 7, color: "#000" },
      { id: "u1", name: "Stretch", goal: 4, color: "#111" }
    ],
    completions: { h_water: { "2026-12-01": true }, u1: { "2026-12-02": true } }
  };
  const { state, storage } = runLoadState({ cadence_habit_tracker_v1: JSON.stringify(v1) });
  assert.deepStrictEqual(state.habits, [{ id: "u1", name: "Stretch", goal: 4, color: "#111" }]);
  assert.deepStrictEqual(state.completions, { u1: { "2026-12-02": true } });
  assert.strictEqual(storage.data.has("cadence_habit_tracker_v1"), false, "legacy v1 key should be removed");
}

// 4. Corrupt or null v2 values do not throw and do not block the v1 migration.
for (const badV2 of ["{not json", "null", "42"]) {
  const v1 = { habits: [{ id: "u1", name: "Stretch", goal: 4, color: "#111" }], completions: {} };
  let result;
  try {
    result = runLoadState({
      cadence_habit_tracker_v2: badV2,
      cadence_habit_tracker_v1: JSON.stringify(v1)
    });
  } catch (err) {
    fail(`loading with legacy v2 value ${JSON.stringify(badV2)} threw: ${err.message}`);
  }
  assert.deepStrictEqual(result.state.habits, v1.habits, `v1 data not migrated after bad v2 ${badV2}`);
}

// 5. Corrupt v2 with no other data starts empty and does not throw.
{
  const { state } = runLoadState({ cadence_habit_tracker_v2: "{not json" });
  assert.deepStrictEqual(state, { habits: [], completions: {} });
}

console.log("All habit-tracker storage tests passed.");
