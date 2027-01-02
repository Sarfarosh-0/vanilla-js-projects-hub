(function () {
  "use strict";

  const STATE_KEY = "regex-tester:state";
  const THEME_KEY = "regex-tester:theme";
  const MAX_MATCHES = 200;

  const PRESETS = {
    email: {
      pattern: "(?<user>[A-Za-z0-9._%+-]+)@(?<domain>[A-Za-z0-9.-]+\\.[A-Za-z]{2,})",
      flags: "g",
      sample:
        "Reach out to support@example.com or sales-team@acme.org.\nInvalid: not-an-email@, @missing.com",
      replacement: "$<user> (at $<domain>)",
    },
    url: {
      pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*",
      flags: "gi",
      sample:
        "Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript\nHome: http://example.com/guide",
      replacement: "<$&>",
    },
    hex: {
      pattern: "#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b",
      flags: "g",
      sample: "Palette: #4f46e5, #0f172a, #fff, invalid #12345 and #zzzzzz.",
      replacement: "color($&)",
    },
    date: {
      pattern: "(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])",
      flags: "g",
      sample: "Milestones: 2026-11-01, 2027-01-02, 2027-01-31. Bad: 2027-13-45.",
      replacement: "$<day>/$<month>/$<year>",
    },
    ipv4: {
      pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
      flags: "g",
      sample: "Hosts: 127.0.0.1, 192.0.2.15, 255.255.255.0. Invalid: 999.10.0.1.",
      replacement: "[IP:$&]",
    },
    hashtag: {
      pattern: "#([A-Za-z0-9_]+)",
      flags: "g",
      sample: "Building #JavaScript tools for #WOCS and #OpenSource!",
      replacement: "tag:$1",
    },
  };

  const patternInput = document.getElementById("pattern-input");
  const testInput = document.getElementById("test-input");
  const replaceInput = document.getElementById("replace-input");
  const highlightOutput = document.getElementById("highlight-output");
  const replaceOutput = document.getElementById("replace-output");
  const matchCountEl = document.getElementById("match-count");
  const truncationNote = document.getElementById("truncation-note");
  const matchTbody = document.getElementById("match-tbody");
  const statusEl = document.getElementById("status-msg");
  const errorBanner = document.getElementById("error-banner");
  const presetSelect = document.getElementById("preset-select");
  const copyRegexBtn = document.getElementById("copy-regex-btn");
  const copyReplacedBtn = document.getElementById("copy-replaced-btn");
  const clearBtn = document.getElementById("clear-btn");
  const themeBtn = document.getElementById("theme-btn");
  const flagInputs = Array.from(document.querySelectorAll(".flag-chip input[type='checkbox']"));

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore quota or privacy mode errors.
    }
  }

  function getActiveFlags() {
    return flagInputs
      .filter((input) => input.checked)
      .map((input) => input.value)
      .join("");
  }

  function setActiveFlags(flags) {
    const activeSet = new Set(String(flags || "").split(""));
    for (const input of flagInputs) {
      input.checked = activeSet.has(input.value);
    }
  }

  function saveState() {
    writeStorage(
      STATE_KEY,
      JSON.stringify({
        pattern: patternInput.value,
        flags: getActiveFlags(),
        sample: testInput.value,
        replacement: replaceInput.value,
      }),
    );
  }

  function showError(message) {
    if (message) {
      errorBanner.textContent = message;
      errorBanner.hidden = false;
      statusEl.textContent = "Invalid pattern";
    } else {
      errorBanner.textContent = "";
      errorBanner.hidden = true;
    }
  }

  function renderEmptyTable(message) {
    matchTbody.textContent = "";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "empty-cell";
    td.textContent = message;
    tr.appendChild(td);
    matchTbody.appendChild(tr);
  }

  function collectMatches(regex, text) {
    const matches = [];
    let truncated = false;

    if (!regex.global) {
      const single = regex.exec(text);
      if (single) {
        matches.push(single);
      }
      return { matches, truncated };
    }

    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      matches.push(match);
      if (matches.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }
      // Guard against zero-length matches causing an infinite loop.
      if (match[0].length === 0) {
        regex.lastIndex += 1;
        if (regex.lastIndex > text.length) break;
      }
    }
    return { matches, truncated };
  }

  function renderHighlights(text, matches) {
    highlightOutput.textContent = "";
    if (!text) {
      const hint = document.createElement("span");
      hint.className = "empty-cell";
      hint.textContent = "Highlighted matches will appear here.";
      highlightOutput.appendChild(hint);
      return;
    }
    if (matches.length === 0) {
      highlightOutput.appendChild(document.createTextNode(text));
      return;
    }

    const fragment = document.createDocumentFragment();
    let cursor = 0;

    matches.forEach((match, idx) => {
      const start = match.index;
      const end = start + match[0].length;
      if (start > cursor) {
        fragment.appendChild(document.createTextNode(text.slice(cursor, start)));
      }
      const mark = document.createElement("mark");
      if (idx % 2 === 1) mark.className = "alt";
      mark.title = `Match #${idx + 1} at index ${start}`;
      mark.textContent = match[0].length > 0 ? match[0] : "∅";
      fragment.appendChild(mark);
      cursor = end;
    });

    if (cursor < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(cursor)));
    }
    highlightOutput.appendChild(fragment);
  }

  function renderMatchTable(matches) {
    if (matches.length === 0) {
      renderEmptyTable("No matches found.");
      return;
    }

    matchTbody.textContent = "";
    const fragment = document.createDocumentFragment();

    matches.forEach((match, idx) => {
      const tr = document.createElement("tr");

      const numTd = document.createElement("td");
      numTd.textContent = String(idx + 1);
      tr.appendChild(numTd);

      const idxTd = document.createElement("td");
      idxTd.textContent = String(match.index);
      tr.appendChild(idxTd);

      const valTd = document.createElement("td");
      const valCode = document.createElement("code");
      valCode.textContent = match[0].length > 0 ? match[0] : "(empty match)";
      valTd.appendChild(valCode);
      tr.appendChild(valTd);

      const groupsTd = document.createElement("td");
      const groupParts = [];
      for (let g = 1; g < match.length; g += 1) {
        groupParts.push(`$${g}: ${match[g] === undefined ? "(unmatched)" : match[g]}`);
      }
      if (match.groups) {
        for (const [name, value] of Object.entries(match.groups)) {
          groupParts.push(`${name}: ${value === undefined ? "(unmatched)" : value}`);
        }
      }
      if (groupParts.length === 0) {
        groupsTd.className = "empty-cell";
        groupsTd.textContent = "None";
      } else {
        groupsTd.textContent = groupParts.join(" · ");
      }
      tr.appendChild(groupsTd);

      fragment.appendChild(tr);
    });

    matchTbody.appendChild(fragment);
  }

  function evaluate() {
    const pattern = patternInput.value;
    const flags = getActiveFlags();
    const text = testInput.value;
    const replacement = replaceInput.value;
    saveState();

    if (!pattern) {
      showError("");
      truncationNote.hidden = true;
      matchCountEl.textContent = "0 matches";
      renderHighlights(text, []);
      replaceOutput.textContent = text;
      renderEmptyTable("Enter a regex pattern to inspect matches.");
      statusEl.textContent = "Ready";
      return;
    }

    let regex;
    try {
      regex = new RegExp(pattern, flags);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Invalid regular expression.");
      truncationNote.hidden = true;
      matchCountEl.textContent = "Error";
      renderHighlights(text, []);
      replaceOutput.textContent = "";
      renderEmptyTable("Fix the regex syntax error above to see matches.");
      return;
    }

    showError("");
    const { matches, truncated } = collectMatches(regex, text);
    truncationNote.hidden = !truncated;
    matchCountEl.textContent = `${matches.length}${truncated ? "+" : ""} match${
      matches.length === 1 && !truncated ? "" : "es"
    }`;

    renderHighlights(text, matches);
    renderMatchTable(matches);

    try {
      const replaceRegex = new RegExp(pattern, flags);
      replaceOutput.textContent = replacement ? text.replace(replaceRegex, replacement) : text;
    } catch (_err) {
      replaceOutput.textContent = text;
    }

    statusEl.textContent = `/${pattern}/${flags}`;
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    themeBtn.textContent = isDark ? "Light mode" : "Dark mode";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    writeStorage(THEME_KEY, isDark ? "dark" : "light");
  }

  patternInput.addEventListener("input", evaluate);
  testInput.addEventListener("input", evaluate);
  replaceInput.addEventListener("input", evaluate);
  for (const input of flagInputs) {
    input.addEventListener("change", evaluate);
  }

  presetSelect.addEventListener("change", () => {
    const key = presetSelect.value;
    if (!key || !Object.prototype.hasOwnProperty.call(PRESETS, key)) return;
    const preset = PRESETS[key];
    patternInput.value = preset.pattern;
    setActiveFlags(preset.flags);
    testInput.value = preset.sample;
    replaceInput.value = preset.replacement;
    presetSelect.value = "";
    evaluate();
    statusEl.textContent = `Loaded preset: ${key}`;
  });

  copyRegexBtn.addEventListener("click", async () => {
    const literal = `/${patternInput.value}/${getActiveFlags()}`;
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      statusEl.textContent = "Clipboard unavailable";
      return;
    }
    try {
      await navigator.clipboard.writeText(literal);
      statusEl.textContent = `Copied ${literal}`;
    } catch (_err) {
      statusEl.textContent = "Copy blocked";
    }
  });

  copyReplacedBtn.addEventListener("click", async () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      statusEl.textContent = "Clipboard unavailable";
      return;
    }
    try {
      await navigator.clipboard.writeText(replaceOutput.textContent || "");
      statusEl.textContent = "Copied replacement result";
    } catch (_err) {
      statusEl.textContent = "Copy blocked";
    }
  });

  clearBtn.addEventListener("click", () => {
    patternInput.value = "";
    testInput.value = "";
    replaceInput.value = "";
    evaluate();
    patternInput.focus();
  });

  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  applyTheme(readStorage(THEME_KEY) === "dark" ? "dark" : "light");

  const rawSaved = readStorage(STATE_KEY);
  let loaded = false;
  if (rawSaved) {
    try {
      const parsed = JSON.parse(rawSaved);
      if (parsed && typeof parsed === "object") {
        patternInput.value = typeof parsed.pattern === "string" ? parsed.pattern : "";
        setActiveFlags(typeof parsed.flags === "string" ? parsed.flags : "g");
        testInput.value = typeof parsed.sample === "string" ? parsed.sample : "";
        replaceInput.value = typeof parsed.replacement === "string" ? parsed.replacement : "";
        loaded = true;
      }
    } catch (_err) {
      loaded = false;
    }
  }

  if (!loaded) {
    const initial = PRESETS.email;
    patternInput.value = initial.pattern;
    setActiveFlags(initial.flags);
    testInput.value = initial.sample;
    replaceInput.value = initial.replacement;
  }

  evaluate();
})();
