import hljs from "highlight.js/lib/core";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import xml from "highlight.js/lib/languages/xml";

hljs.registerLanguage("css", css);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("xml", xml);

const languages = {
  css: "css",
  html: "xml",
  js: "javascript",
  json: "json",
  jsx: "javascript",
  md: "markdown",
};

// Returns one HTML string per line. A comment or template can span lines, so
// spans still open at a line break are closed there and reopened on the next.
export const highlightLines = (code, extension) => {
  const { value } = hljs.highlight(code.trimEnd(), {
    language: languages[extension],
  });
  const open = [];
  return value.split("\n").map((line) => {
    const reopened = open.join("");
    for (const tag of line.match(/<span[^>]*>|<\/span>/g) || []) {
      if (tag === "</span>") open.pop();
      else open.push(tag);
    }
    return reopened + line + "</span>".repeat(open.length);
  });
};
