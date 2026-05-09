require("dotenv").config({ quiet: true });

const path = require("path");
const fs = require("fs-extra");
const YAML = require("yaml");
const config = require("./config.json");
const WordPressApi = require("./lib/wordpress-api");
const { buildMarkdown } = require("./lib/markdown-builder");
const { buildFrontmatter } = require("./lib/frontmatter-generator");
const { writeBundle } = require("./lib/bundle-writer");

const logger = {
  info: (message) => console.log(`[info] ${message}`),
  warn: (message) => console.warn(`[warn] ${message}`),
  error: (message) => console.error(`[error] ${message}`)
};

async function main() {
  const runtimeConfig = {
    ...config,
    input_json: process.argv[2] || config.input_json,
    output_base: process.argv[3] || config.output_base
  };

  const inputPath = path.resolve(runtimeConfig.input_json);
  const outputBase = path.resolve(runtimeConfig.output_base);
  runtimeConfig.output_base = outputBase;

  logger.info(`Reading posts from ${inputPath}`);
  const posts = await readPosts(inputPath);
  const api = new WordPressApi(runtimeConfig, logger);
  const report = {
    total: posts.length,
    successful: [],
    failed: [],
    warnings: []
  };

  await fs.ensureDir(outputBase);

  for (const post of posts) {
    const label = post.slug || `post-${post.id || "unknown"}`;

    try {
      validatePost(post);

      let imageUrl = extractYoastImage(post);
      if (!imageUrl && post.featured_media) {
        imageUrl = await api.getImageUrl(post.featured_media);
      }

      if (!imageUrl) {
        report.warnings.push(`${label}: no featured image URL available`);
      }

      const markdown = buildMarkdown(post.content && post.content.rendered);
      const frontmatter = buildFrontmatter(post, imageUrl, runtimeConfig);
      validateOutput(frontmatter, markdown, imageUrl);

      const result = await writeBundle(post, frontmatter, markdown, runtimeConfig);
      report.successful.push(result.slug);
      logger.info(`Wrote ${result.filePath}`);
    } catch (error) {
      report.failed.push(`${label}: ${error.message}`);
      logger.error(`${label}: ${error.message}`);
    }
  }

  await writeReport(report, outputBase);
  printSummary(report, outputBase);

  if (report.failed.length > 0) {
    process.exitCode = 1;
  }
}

async function readPosts(inputPath) {
  const raw = await fs.readFile(inputPath, "utf8");
  const posts = JSON.parse(raw);

  if (!Array.isArray(posts)) {
    throw new Error("Input JSON must be an array of WordPress posts");
  }

  return posts;
}

function validatePost(post) {
  if (!post || typeof post !== "object") {
    throw new Error("Invalid post object");
  }

  if (!post.content || typeof post.content.rendered !== "string") {
    throw new Error("Missing content.rendered");
  }
}

function extractYoastImage(post) {
  const images = post.yoast_head_json && post.yoast_head_json.og_image;
  if (Array.isArray(images) && images[0] && images[0].url) {
    return images[0].url;
  }

  return null;
}

function validateOutput(frontmatter, markdown, imageUrl) {
  const yamlBlock = frontmatter.replace(/^---\n/, "").replace(/\n---$/, "");
  YAML.parse(yamlBlock);

  if (/style\s*=|class\s*=/i.test(markdown)) {
    throw new Error("Output still contains style or class attributes");
  }

  if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
    throw new Error(`Invalid image URL: ${imageUrl}`);
  }
}

async function writeReport(report, outputBase) {
  const lines = [
    "Conversion Report",
    "=================",
    `Total posts: ${report.total}`,
    `Successful: ${report.successful.length}`,
    `Failed: ${report.failed.length}`,
    "",
    "Passed:",
    ...formatList(report.successful),
    "",
    "Failed:",
    ...formatList(report.failed),
    "",
    "Warnings:",
    ...formatList(report.warnings)
  ];

  await fs.writeFile(path.join(outputBase, "conversion-report.txt"), `${lines.join("\n")}\n`, "utf8");
}

function formatList(items) {
  return items.length > 0 ? items.map((item) => `- ${item}`) : ["- None"];
}

function printSummary(report, outputBase) {
  logger.info(`Conversion complete: ${report.successful.length}/${report.total} posts written`);
  logger.info(`Report: ${path.join(outputBase, "conversion-report.txt")}`);
}

main().catch((error) => {
  logger.error(error.stack || error.message);
  process.exitCode = 1;
});
