function formatJson(source, spaces) {
  const tokens = source.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:"]+/g);
  const parts = [];
  let padding = 0;
  let depth = 0;
  let maxDepth = 0;

  function newLine() {
    if (!spaces) return;
    padding += depth * spaces;
    if (padding > 5_000_000) {
      throw new RangeError("Too much indentation to display. Try Minify instead.");
    }
    parts.push("\n", " ".repeat(depth * spaces));
  }

  tokens.forEach((token, index) => {
    if (token === "{" || token === "[") {
      parts.push(token);
      depth++;
      maxDepth = Math.max(depth, maxDepth);
      if (!["}", "]"].includes(tokens[index + 1])) newLine();
    } else if (token === "}" || token === "]") {
      depth--;
      if (!["{", "["].includes(tokens[index - 1])) newLine();
      parts.push(token);
    } else if (token === ",") {
      parts.push(token);
      newLine();
    } else {
      parts.push(token === ":" && spaces ? ": " : token);
    }
  });

  return { text: parts.join(""), maxDepth };
}
