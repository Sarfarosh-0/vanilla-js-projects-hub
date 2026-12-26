import subprocess
import sys

# Behavioural test: runs script.js in Node's vm against a small DOM stub and
# checks what the user sees after a mismatch is corrected, and how the
# show/hide button reports its state.

SCRIPT = sys.argv[1] if len(sys.argv) > 1 else "login-signup-form/script.js"

HARNESS = r"""
const fs = require("fs");
const vm = require("vm");
const src = fs.readFileSync(process.argv[1], "utf8");

function makeEl(id) {
  const listeners = {};
  const attrs = {};
  return {
    id,
    value: "",
    type: "text",
    textContent: "",
    style: {},
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    listenerCount(type) { return (listeners[type] || []).length; },
    dispatch(type) {
      const ev = { preventDefault() {} };
      (listeners[type] || []).forEach((fn) => fn.call(this, ev));
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return k in attrs ? attrs[k] : null; },
    hasAttribute(k) { return k in attrs; },
  };
}

const elements = {};
["authForm", "userEmail", "emailHint", "userPassword", "passwordHint",
 "cnfUserPassword", "cnfPasswordHint", "submitButton"].forEach((id) => {
  elements[id] = makeEl(id);
});
elements.showPassword = makeEl("showPassword");
elements.showPassword.textContent = "Show";
elements.showPassword.setAttribute("aria-label", "Show password");
elements.userPassword.type = "password";
elements.cnfUserPassword.type = "password";
elements.userEmail.value = "user@example.com";

const document = {
  getElementById(id) { return elements[id] || null; },
};

function fail(msg) {
  console.log(msg);
  process.exit(1);
}

try {
  vm.runInNewContext(src, { document, console });
} catch (e) {
  fail("FAIL: script.js threw: " + e.message);
}

const cnf = elements.cnfUserPassword;
const hint = elements.cnfPasswordHint;
const pwd = elements.userPassword;
const btn = elements.showPassword;

if (cnf.listenerCount("input") === 0) {
  fail("FAIL: no input listener on #cnfUserPassword resets #cnfPasswordHint (stale mismatch error)");
}

// 1. Mismatch shown after submit.
pwd.value = "Abcdefg!1";
cnf.value = "Different!1";
elements.authForm.dispatch("submit");
if (hint.textContent !== "Password Does not Match") {
  fail("FAIL: expected mismatch hint after submit, got: " + JSON.stringify(hint.textContent));
}

// 2. User corrects the confirmation: hint must not stay stale.
cnf.value = "Abcdefg!1";
cnf.dispatch("input");
if (hint.textContent !== "Password Match") {
  fail("FAIL: stale mismatch hint after correction, got: " + JSON.stringify(hint.textContent));
}
if (hint.style.color !== "var(--success-color)" || cnf.style.borderColor !== "var(--success-color)") {
  fail("FAIL: correction did not switch hint and border to success colour");
}

// 3. Still-mismatched input while a result is shown: error stays, rechecked.
cnf.value = "Abcdefg!2";
cnf.dispatch("input");
if (hint.textContent !== "Password Does not Match" || hint.style.color !== "var(--error-color)") {
  fail("FAIL: still-mismatched confirmation not revalidated as an error, got: " + JSON.stringify(hint.textContent));
}

// 4. Typing with no result shown clears the hint.
hint.textContent = "";
cnf.value = "x";
cnf.dispatch("input");
if (hint.textContent !== "") {
  fail("FAIL: hint should stay empty when no result is shown");
}

// 5. Show/hide: label follows the action, visible text matches, no aria-pressed.
btn.dispatch("click");
if (pwd.type !== "text" || cnf.type !== "text") {
  fail("FAIL: show/hide did not change input types");
}
if (btn.textContent !== "Hide" || btn.getAttribute("aria-label") !== "Hide password") {
  fail("FAIL: after show, expected text Hide and aria-label 'Hide password'");
}
if (btn.hasAttribute("aria-pressed")) {
  fail("FAIL: aria-pressed must not be set alongside a changing aria-label");
}
btn.dispatch("click");
if (pwd.type !== "password" || cnf.type !== "password") {
  fail("FAIL: second toggle did not restore password type");
}
if (btn.textContent !== "Show" || btn.getAttribute("aria-label") !== "Show password") {
  fail("FAIL: after hide, expected text Show and aria-label 'Show password'");
}

console.log("PASS: confirm field revalidates on input; show/hide label tracks state");
process.exit(0);
"""

result = subprocess.run(
    ["node", "-e", HARNESS, SCRIPT],
    capture_output=True,
    text=True,
)
sys.stdout.write(result.stdout)
if result.stderr:
    sys.stderr.write(result.stderr)
if result.returncode != 0 and "FAIL" not in result.stdout:
    print("FAIL: harness error (exit %d)" % result.returncode)
sys.exit(result.returncode)
