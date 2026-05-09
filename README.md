# WordPress to Hugo Markdown Converter

Converts WordPress REST API JSON exports into Hugo page bundles:

```text
output/
  post-slug/
    index.md
```

## Setup

```bash
npm.cmd install
```

PowerShell may block `npm` directly on this machine, so `npm.cmd` is the safer command.

## Usage

```bash
npm.cmd run convert
```

By default this reads `10posts.json` and writes bundles to `output/`.

You can override the input and output paths:

```bash
node converter.js ./10posts.json ./output
```

## Configuration

Edit `config.json` to change:

- `wordpress_api_url`: WordPress media API base URL
- `input_json`: default input file
- `output_base`: default output directory
- `timezone_offset`: timezone appended to local WordPress dates
- `fallback_author`: author used when Yoast metadata is missing

If the WordPress API requires auth, copy `.env.example` to `.env` and set:

```text
WORDPRESS_API_KEY=your_token_here
```

## Output

Each `index.md` contains YAML frontmatter and Markdown body content. The converter removes inline styles and WordPress classes, preserves links/images/headings/lists, and keeps iframes for embedded video content.

After each run, a summary is written to:

```text
output/conversion-report.txt
```
