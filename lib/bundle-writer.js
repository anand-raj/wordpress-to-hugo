const path = require("path");
const fs = require("fs-extra");

async function writeBundle(post, frontmatter, markdown, config) {
  const slug = safeSlug(post.slug || `post-${post.id}`);
  const dir = path.resolve(config.output_base || ".", slug);
  const filePath = path.join(dir, "index.md");
  const content = `${frontmatter}\n\n${markdown}\n`;

  await fs.ensureDir(dir);
  await fs.writeFile(filePath, content, "utf8");

  return {
    slug,
    filePath
  };
}

function safeSlug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "post";
}

module.exports = {
  safeSlug,
  writeBundle
};
