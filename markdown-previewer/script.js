(function () {
  "use strict";

  const CONTENT_KEY = "markdown-previewer:content";
  const THEME_KEY = "markdown-previewer:theme";

  const TEMPLATES = {
    welcome: [
      "# Welcome to Markdown Previewer",
      "",
      "Write **Markdown** on the left and see a live, *safe DOM preview* on the right — completely offline.",
      "",
      "## Supported Syntax",
      "- Headings (`#` through `######`)",
      "- **Bold**, *italic*, ~~strikethrough~~, and `inline code`",
      "- Safe links like [MDN Web Docs](https://developer.mozilla.org)",
      "- Blockquotes, lists, task lists, dividers, and tables",
      "",
      "> Zero `innerHTML` is used when rendering user input.",
      "",
      "### Task Checklist",
      "- [x] Open the editor",
      "- [ ] Draft your notes",
      "- [ ] Export as `.md`",
      "",
      "```js",
      "function greet(name) {",
      '  return `Hello, ${name}!`;',
      "}",
      "```",
      "",
      "| Feature | Status |",
      "| --- | --- |",
      "| Split preview | Ready |",
      "| Local autosave | Enabled |",
      "| Safe DOM parser | Active |",
    ].join("\n"),
    readme: [
      "# Project Title",
      "",
      "Short summary describing what the project does and why it exists.",
      "",
      "## Features",
      "- Fast, zero-dependency setup",
      "- Accessible keyboard navigation",
      "- Responsive layout for desktop and mobile",
      "",
      "## Usage",
      "1. Clone the repository",
      "2. Open `index.html` in any modern browser",
      "3. Customize and enjoy",
      "",
      "---",
      "Licensed under the MIT License.",
    ].join("\n"),
    notes: [
      "# Lecture Notes: Graph Algorithms",
      "",
      "## Key Concepts",
      "- **BFS**: Explores level by level using a queue (`O(V + E)`)",
      "- **DFS**: Explores depth first using recursion or a stack (`O(V + E)`)",
      "- **Dijkstra**: Shortest path for non-negative edge weights",
      "",
      "> Tip: Use a min-heap priority queue to keep Dijkstra at `O((V + E) log V)`.",
      "",
      "## Revision Tasks",
      "- [x] Trace BFS on a sample tree",
      "- [ ] Implement Dijkstra with a heap",
      "- [ ] Review cycle detection in directed graphs",
    ].join("\n"),
  };

  const TOOLBAR_SNIPPETS = {
    h1: { prefix: "# ", placeholder: "Heading 1", block: true },
    h2: { prefix: "## ", placeholder: "Heading 2", block: true },
    bold: { wrap: "**", placeholder: "bold text" },
    italic: { wrap: "*", placeholder: "italic text" },
    strike: { wrap: "~~", placeholder: "strikethrough" },
    code: { wrap: "`", placeholder: "code" },
    codeblock: { prefix: "```\n", suffix: "\n```", placeholder: "code here", block: true },
    quote: { prefix: "> ", placeholder: "Quote", block: true },
    ul: { prefix: "- ", placeholder: "List item", block: true },
    ol: { prefix: "1. ", placeholder: "List item", block: true },
    task: { prefix: "- [ ] ", placeholder: "Task item", block: true },
    link: { prefix: "[", suffix: "](https://example.com)", placeholder: "Link text" },
    table: {
      prefix: "",
      suffix: "",
      placeholder: "| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |",
      block: true,
    },
    hr: { prefix: "", suffix: "", placeholder: "---", block: true },
  };

  const inputEl = document.getElementById("markdown-input");
  const previewEl = document.getElementById("preview-output");
  const statsEl = document.getElementById("stats-label");
  const statusEl = document.getElementById("status-msg");
  const templateSelect = document.getElementById("template-select");
  const downloadBtn = document.getElementById("download-btn");
  const copyBtn = document.getElementById("copy-btn");
  const clearBtn = document.getElementById("clear-btn");
  const themeBtn = document.getElementById("theme-btn");
  const toolbarEl = document.querySelector(".toolbar");

  function safeReadStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore storage quota or private-mode restrictions.
    }
  }

  function setStatus(message) {
    statusEl.textContent = message;
  }

  function sanitizeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  function appendInlineNodes(parent, text) {
    const pattern =
      /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(~~[^~\n]+~~)|(\*[^*\n]+\*)|(\[[^\]\n]+\]\(([^)\s]+)\))/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }

      if (match[1]) {
        const code = document.createElement("code");
        code.textContent = match[1].slice(1, -1);
        parent.appendChild(code);
      } else if (match[2]) {
        const strong = document.createElement("strong");
        appendInlineNodes(strong, match[2].slice(2, -2));
        parent.appendChild(strong);
      } else if (match[3]) {
        const del = document.createElement("s");
        appendInlineNodes(del, match[3].slice(2, -2));
        parent.appendChild(del);
      } else if (match[4]) {
        const em = document.createElement("em");
        appendInlineNodes(em, match[4].slice(1, -1));
        parent.appendChild(em);
      } else if (match[5]) {
        const linkMatch = /^\[([^\]\n]+)\]\(([^)\s]+)\)$/.exec(match[5]);
        if (linkMatch) {
          const safeHref = sanitizeUrl(linkMatch[2]);
          if (safeHref) {
            const anchor = document.createElement("a");
            anchor.setAttribute("href", safeHref);
            anchor.setAttribute("target", "_blank");
            anchor.setAttribute("rel", "noopener noreferrer");
            anchor.textContent = linkMatch[1];
            parent.appendChild(anchor);
          } else {
            parent.appendChild(document.createTextNode(linkMatch[1]));
          }
        }
      }

      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function isTableDivider(line) {
    const trimmed = line.trim();
    if (!trimmed.includes("|")) return false;
    const cells = trimmed.replace(/^\||\|$/g, "").split("|");
    return cells.length >= 1 && cells.every((cell) => /^\s*:?-{3,}:?\s*$/.test(cell));
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((cell) => cell.trim());
  }

  function renderMarkdownToFragment(source) {
    const fragment = document.createDocumentFragment();
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Fenced code block
      const fenceMatch = /^```(\w*)\s*$/.exec(line.trim());
      if (fenceMatch) {
        const codeLines = [];
        i += 1;
        while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        if (fenceMatch[1]) {
          code.setAttribute("data-lang", fenceMatch[1]);
        }
        code.textContent = codeLines.join("\n");
        pre.appendChild(code);
        fragment.appendChild(pre);
        continue;
      }

      // Horizontal rule
      if (/^(?:---+|\*\*\*+|___+)\s*$/.test(line.trim())) {
        fragment.appendChild(document.createElement("hr"));
        i += 1;
        continue;
      }

      // ATX heading
      const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
      if (headingMatch) {
        const tag = "h" + String(headingMatch[1].length);
        const heading = document.createElement(tag);
        appendInlineNodes(heading, headingMatch[2].trim());
        fragment.appendChild(heading);
        i += 1;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i += 1;
        }
        const blockquote = document.createElement("blockquote");
        blockquote.appendChild(renderMarkdownToFragment(quoteLines.join("\n")));
        fragment.appendChild(blockquote);
        continue;
      }

      // Table
      if (line.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        for (const text of splitTableRow(line)) {
          const th = document.createElement("th");
          appendInlineNodes(th, text);
          headerRow.appendChild(th);
        }
        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
          const tr = document.createElement("tr");
          for (const text of splitTableRow(lines[i])) {
            const td = document.createElement("td");
            appendInlineNodes(td, text);
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
          i += 1;
        }
        table.appendChild(tbody);
        fragment.appendChild(table);
        continue;
      }

      // Unordered / task list
      if (/^[-*+]\s+/.test(line)) {
        const ul = document.createElement("ul");
        while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
          const itemText = lines[i].replace(/^[-*+]\s+/, "");
          const li = document.createElement("li");
          const taskMatch = /^\[([ xX])\]\s+(.*)$/.exec(itemText);
          if (taskMatch) {
            li.className = "task-item";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = taskMatch[1].toLowerCase() === "x";
            checkbox.disabled = true;
            checkbox.setAttribute("aria-label", taskMatch[2]);
            li.appendChild(checkbox);
            const span = document.createElement("span");
            appendInlineNodes(span, taskMatch[2]);
            li.appendChild(span);
          } else {
            appendInlineNodes(li, itemText);
          }
          ul.appendChild(li);
          i += 1;
        }
        fragment.appendChild(ul);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        const ol = document.createElement("ol");
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          const li = document.createElement("li");
          appendInlineNodes(li, lines[i].replace(/^\d+\.\s+/, ""));
          ol.appendChild(li);
          i += 1;
        }
        fragment.appendChild(ol);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s+|```|>\s?|[-*+]\s+|\d+\.\s+|(?:---+|\*\*\*+|___+)\s*$)/.test(lines[i])
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      const p = document.createElement("p");
      appendInlineNodes(p, paraLines.join(" "));
      fragment.appendChild(p);
    }

    return fragment;
  }

  function updateStats(text) {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    statsEl.textContent = `${words} word${words === 1 ? "" : "s"} · ${chars} chars · ${readMinutes} min read`;
  }

  function render() {
    const text = inputEl.value;
    previewEl.textContent = "";
    if (!text.trim()) {
      const hint = document.createElement("p");
      hint.className = "empty-hint";
      hint.textContent = "Your rendered preview will appear here as you type.";
      previewEl.appendChild(hint);
    } else {
      previewEl.appendChild(renderMarkdownToFragment(text));
    }
    updateStats(text);
    safeWriteStorage(CONTENT_KEY, text);
  }

  function insertSnippet(action) {
    const cfg = TOOLBAR_SNIPPETS[action];
    if (!cfg) return;

    const start = inputEl.selectionStart;
    const end = inputEl.selectionEnd;
    const value = inputEl.value;
    const selected = value.slice(start, end) || cfg.placeholder;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const leadingBreak = cfg.block && before.length > 0 && !before.endsWith("\n") ? "\n" : "";

    let inserted = "";
    if (cfg.wrap) {
      inserted = cfg.wrap + selected + cfg.wrap;
    } else {
      inserted = leadingBreak + (cfg.prefix || "") + selected + (cfg.suffix || "");
    }

    inputEl.value = before + inserted + after;
    inputEl.focus();
    const caretPos = before.length + inserted.length;
    inputEl.setSelectionRange(caretPos, caretPos);
    render();
    setStatus("Updated");
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    themeBtn.textContent = isDark ? "Light mode" : "Dark mode";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    safeWriteStorage(THEME_KEY, isDark ? "dark" : "light");
  }

  inputEl.addEventListener("input", () => {
    render();
    setStatus("Saved locally");
  });

  toolbarEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    insertSnippet(button.getAttribute("data-action"));
  });

  templateSelect.addEventListener("change", () => {
    const key = templateSelect.value;
    if (!key || !Object.prototype.hasOwnProperty.call(TEMPLATES, key)) return;
    inputEl.value = TEMPLATES[key];
    templateSelect.value = "";
    render();
    setStatus("Template loaded");
  });

  downloadBtn.addEventListener("click", () => {
    const blob = new Blob([inputEl.value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "document.md";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatus("Downloaded document.md");
  });

  copyBtn.addEventListener("click", async () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      setStatus("Clipboard unavailable");
      return;
    }
    try {
      await navigator.clipboard.writeText(inputEl.value);
      setStatus("Copied Markdown");
    } catch (_err) {
      setStatus("Copy blocked");
    }
  });

  clearBtn.addEventListener("click", () => {
    inputEl.value = "";
    render();
    inputEl.focus();
    setStatus("Cleared");
  });

  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  const savedTheme = safeReadStorage(THEME_KEY);
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  const savedContent = safeReadStorage(CONTENT_KEY);
  inputEl.value = savedContent !== null ? savedContent : TEMPLATES.welcome;
  render();
})();
