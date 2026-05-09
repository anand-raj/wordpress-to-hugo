const TurndownService = require("turndown");
const he = require("he");
const { sanitizeHtml } = require("./sanitizer");

const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
  emDelimiter: "*"
});

turndown.keep(["iframe"]);

turndown.addRule("images", {
  filter: "img",
  replacement(content, node) {
    const alt = cleanText(node.getAttribute("alt") || "");
    const src = node.getAttribute("src") || "";
    const title = node.getAttribute("title");
    if (!src) {
      return "";
    }
    return title ? `![${alt}](${src} "${cleanText(title)}")` : `![${alt}](${src})`;
  }
});

function buildMarkdown(html) {
  const sanitized = sanitizeHtml(html);
  return normalizeMarkdown(turndown.turndown(sanitized));
}

function buildDescription(excerptHtml, contentHtml, maxLength = 160) {
  const source = excerptHtml || contentHtml || "";
  const text = cleanText(stripHtml(sanitizeHtml(source)));

  if (text.length <= maxLength) {
    return text;
  }

  const truncated = text.slice(0, maxLength + 1);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${truncated.slice(0, lastSpace > 80 ? lastSpace : maxLength).trim()}...`;
}

function decodeText(value) {
  return cleanText(he.decode(String(value || "")));
}

function stripHtml(html) {
  return String(html)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

function cleanText(value) {
  return he.decode(String(value || ""))
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeMarkdown(markdown) {
  return String(markdown || "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = {
  buildDescription,
  buildMarkdown,
  cleanText,
  decodeText,
  stripHtml
};
