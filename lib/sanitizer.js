function sanitizeHtml(html = "") {
  return String(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(?:style|class|id)="[^"]*"/gi, "")
    .replace(/\s(?:style|class|id)='[^']*'/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "")
    .replace(/<div>\s*([\s\S]*?)\s*<\/div>/gi, "$1")
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "<br>")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = {
  sanitizeHtml
};
