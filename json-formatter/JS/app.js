const input = document.querySelector("#input");
const output = document.querySelector("#output");
const indent = document.querySelector("#indent");
const copyButton = document.querySelector("#copy");
const statusLine = document.querySelector("#status");
const stats = document.querySelector("#stats");
let mode = "";

function report(message, error = false) {
  statusLine.textContent = message;
  statusLine.classList.toggle("error", error);
}

function characters(text) {
  const length = Array.from(text).length;
  return length + (length === 1 ? " character" : " characters");
}

function resetOutput() {
  mode = "";
  output.value = "";
  copyButton.disabled = true;
  document.querySelector("#count").textContent = characters(input.value);
  stats.textContent = "Depth —";
  report("");
}

function run(action) {
  resetOutput();
  const error = validationError(input.value);
  if (error) {
    report(error, true);
    return;
  }

  mode = action;
  const spaces = action === "format" ? Number(indent.value) : 0;
  let result;
  try {
    result = formatJson(input.value, spaces);
  } catch (error) {
    report(error.message, true);
    return;
  }
  stats.textContent = "Depth " + result.maxDepth;
  if (action !== "validate") {
    output.value = result.text;
    stats.textContent += " · " + characters(output.value);
    copyButton.disabled = false;
  }
  report("Valid JSON.");
}

input.addEventListener("input", resetOutput);
for (const action of ["format", "minify", "validate"]) {
  document.getElementById(action).addEventListener("click", () => run(action));
}

indent.addEventListener("change", () => {
  if (mode === "format") run("format");
});

document.querySelector("#sample").addEventListener("click", () => {
  input.value = JSON.stringify({
    project: "Garden planner",
    plants: [{ name: "Basil", pots: 3 }, { name: "Mint", pots: 1 }],
    sunny: true
  });
  run("format");
});

document.querySelector("#clear").addEventListener("click", () => {
  input.value = "";
  resetOutput();
  input.focus();
});

copyButton.addEventListener("click", async () => {
  const text = output.value;
  try {
    await navigator.clipboard.writeText(text);
    if (output.value === text) report("Copied to clipboard.");
  } catch {
    if (output.value !== text) return;
    output.focus();
    output.select();
    report("Clipboard unavailable. Use your device’s Copy command on the selected text.", true);
  }
});
