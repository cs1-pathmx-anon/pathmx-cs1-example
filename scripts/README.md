# Scripts

This directory contains utility scripts for the PathMX curriculum repository. Scripts are written in TypeScript and run via Bun.

## Quick Test

**Prerequisites:**

- [Bun](https://bun.sh) installed (`curl -fsSL https://bun.sh/install | bash`)
- Dependencies installed (`cd scripts && bun install`)

**Quick commands:**

```bash
# Get help
bun scripts/export-to-pdf.ts --help
bun scripts/export-to-html.ts --help

# Test PDF export
bun scripts/export-to-pdf.ts curriculum/course.syllabus.md

# Test HTML export
bun scripts/export-to-html.ts curriculum/course.syllabus.md
```

## PDF Export

### `export-to-pdf.ts`

Converts PathMX markdown files to formatted PDFs using `md-to-pdf` (via Bun).

**Usage:**

```bash
bun export-to-pdf.ts <markdown-file> [output-directory]
```

**Examples:**

```bash
# Export to default location (exports/pdf/)
bun export-to-pdf.ts ../curriculum/course.syllabus.md

# Export to custom location
bun export-to-pdf.ts ../curriculum/labs/lab-01.spec.md ../exports/test-pdfs/
```

**How it works:**

1. **Reads the markdown file** and extracts YAML frontmatter (title, course_code, course_name)
2. **Highlights code blocks** - Uses Shiki syntax highlighting (light theme for print)
3. **Preprocesses links** - Converts markdown links `[text](url)` to bold text `**text**` for print-friendly output
4. **Generates PDF** using `md-to-pdf` (headless Chrome/Puppeteer) with custom CSS styling
5. **Outputs PDF** with dots replaced by dashes in filename (e.g., `course.syllabus.md` → `course-syllabus.pdf`)

**Styling:**

The script uses `pathmx-pdf.css` for formatting:

- Clean typography (Times New Roman body, sans-serif headings)
- Professional page layout (1" margins, headers/footers)
- Print-optimized (links appear as bold text, not hyperlinks)
- Shiki syntax highlighting for code blocks
- Proper table formatting

**Requirements:**

- [Bun](https://bun.sh) runtime (install: `curl -fsSL https://bun.sh/install | bash`)
- `md-to-pdf` package (installed automatically via `bunx`)
- `shiki` package (installed via `bun install`)

**Files:**

- `export-to-pdf.ts` - Main export script
- `shared-utils.ts` - Shared utilities (Shiki highlighting, YAML extraction)
- `pathmx-pdf.css` - PDF styling stylesheet
- `tsconfig.json` - TypeScript configuration
- `package.json` - Dependencies and type definitions

## HTML Export

### `export-to-html.ts`

Converts PathMX markdown files to HTML with links intact using `marked` (GFM support).

**Usage:**

```bash
bun export-to-html.ts <markdown-file-or-directory> [output-directory] [--index <index-file>]
```

**Examples:**

```bash
# Export single file as root (crawls all linked documents)
bun export-to-html.ts ../curriculum/course.syllabus.md

# Export single file with index.html
bun export-to-html.ts ../curriculum/course.syllabus.md ../exports/html/ --index ../curriculum/course.syllabus.md

# Export entire directory
bun export-to-html.ts ../curriculum/labs/ ../exports/html/

# Export entire repository with index.html
bun export-to-html.ts ../ ../exports/html/ --index ../README.md
```

**Single File Mode (Link Crawling):**

When you provide a single markdown file (not a directory), the script:

- Treats that file as the root document
- Recursively follows all `.md` links found in the document
- Exports the root file plus all linked documents
- Avoids circular references (won't process the same file twice)
- Perfect for exporting a complete documentation site starting from a single entry point

**How it works:**

1. **Single file mode**: If a single markdown file is provided, it's treated as the root document and the script crawls all linked markdown files recursively
2. **Directory mode**: If a directory is provided, all markdown files in that directory (and subdirectories) are exported
3. **Extracts YAML frontmatter** for titles and metadata
4. **Highlights code blocks** - Uses Shiki syntax highlighting with dual themes (light/dark mode support)
5. **Converts markdown links** - Rewrites `.md` links to `.html` links, preserving relative paths
6. **Rewrites link titles** - Replaces link text with document titles extracted from YAML frontmatter or headings
7. **Generates HTML** using `marked` with GFM (GitHub Flavored Markdown) support
8. **Outputs HTML files** maintaining directory structure (e.g., `labs/lab-01.spec.md` → `labs/lab-01.spec.html`)
9. **Copies CSS** to output directory for shared styling

**Features:**

- **Shiki syntax highlighting** - Code blocks with dual themes (light/dark mode)
- **Links preserved** - All internal markdown links are converted to working HTML links
- **GFM support** - Tables, task lists, strikethrough, and other GitHub Flavored Markdown features
- **Web-optimized CSS** - Uses `pathmx-web.css` with responsive design, dark mode, and container layouts
- **Directory structure** - Maintains original folder hierarchy in output
- **Static hosting ready** - Use `--index` flag to create `index.html` for GitHub Pages, Netlify, etc.

**Index File (`--index`):**

The `--index` flag allows you to specify which markdown file should be exported as `index.html` in the output root. This is essential for static hosting providers (GitHub Pages, Netlify, Vercel, etc.) that serve `index.html` as the default entry point.

- The specified file will be exported both as its normal filename AND as `index.html`
- If the index file is not in the input directory, it will be automatically added to the processing list
- The `index.html` file uses a root-relative CSS path (`pathmx-web.css`) for proper styling

**Requirements:**

- [Bun](https://bun.sh) runtime
- `marked` package (installed via `bun install`)
- `shiki` package (installed via `bun install`)

**Files:**

- `export-to-html.ts` - Main export script
- `shared-utils.ts` - Shared utilities (Shiki highlighting, YAML extraction)
- `pathmx-web.css` - Web styling stylesheet
- `pathmx-base.css` - Base styles shared with PDF export

## Additional Scripts (Agent-friendly)

Additional utility scripts may be added to this directory as needed. Scripts are typically "vibe coded" within the repository—written quickly to solve specific problems without extensive documentation or formal structure. The [AGENTS.md](AGENTS.md) file provides guidance for AI agents working with scripts in this directory.
