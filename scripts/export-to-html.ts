#!/usr/bin/env bun

/**
 * PathMX HTML Export Script
 * Converts PathMX markdown files to HTML with links intact using marked (GFM support)
 */

/// <reference types="bun-types" />

import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  copyFileSync,
} from "fs";
import { join, dirname, basename, resolve, isAbsolute, relative } from "path";
import { marked } from "marked";
import { highlightCodeBlocks, extractYamlField } from "./shared-utils";

// Colors for terminal output
const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  reset: "\x1b[0m",
};

function log(message: string, color: keyof typeof colors = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function error(message: string): never {
  log(`Error: ${message}`, "red");
  process.exit(1);
}

// Get script directory
const scriptDir = import.meta.dir!;
const cssFile = join(scriptDir, "pathmx-web.css");
const baseCssFile = join(scriptDir, "pathmx-base.css");
const defaultOutputDir = "exports/html";

// Configure marked with GFM support
marked.setOptions({
  gfm: true,
  breaks: false,
  headerIds: true,
  mangle: false,
});

// Parse command line arguments
const args = process.argv.slice(2);

// Handle --help flag
if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
  console.log(`PathMX HTML Export Script
Converts PathMX markdown files to HTML with links intact.

Usage:
  bun export-to-html.ts <markdown-file-or-directory> [output-directory] [--index <index-file>]

Arguments:
  <markdown-file-or-directory>  Input markdown file or directory (required)
  [output-directory]             Output directory (default: exports/html)
  --index <index-file>          Markdown file to export as index.html

Single File Mode (Link Crawling):
  When a single markdown file is provided, the script:
  - Treats it as the root document
  - Recursively follows all .md links
  - Exports the root file plus all linked documents
  - Perfect for exporting complete documentation sites

Directory Mode:
  When a directory is provided, exports all markdown files recursively.

Examples:
  # Export single file with link crawling
  bun export-to-html.ts ../curriculum/course.syllabus.md

  # Export single file with index.html
  bun export-to-html.ts ../curriculum/course.syllabus.md ../exports/html/ --index ../curriculum/course.syllabus.md

  # Export entire directory
  bun export-to-html.ts ../curriculum/labs/ ../exports/html/

  # Export repository with index.html
  bun export-to-html.ts ../ ../exports/html/ --index ../README.md

Features:
  - Web-ready HTML with responsive design
  - Dual-theme syntax highlighting (light/dark mode)
  - Links preserved and converted (.md → .html)
  - Link titles rewritten with document titles
  - Static hosting ready (GitHub Pages, Netlify, etc.)

Requirements:
  - Bun runtime (https://bun.sh)
  - marked package (installed via bun install)
  - shiki package (installed via bun install)

See scripts/README.md for more details.
`);
  process.exit(args[0] === "--help" || args[0] === "-h" ? 0 : 1);
}

// Parse arguments (handle --index flag)
let inputPath: string | undefined;
let outputDir: string | undefined;
let indexFile: string | undefined;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--index" && i + 1 < args.length) {
    indexFile = args[i + 1];
    i++; // Skip the next argument as it's the index file path
  } else if (!inputPath) {
    inputPath = args[i];
  } else if (!outputDir) {
    outputDir = args[i];
  }
}

if (!inputPath) {
  error(
    `Input path is required\n` +
      `  Usage: bun export-to-html.ts <markdown-file-or-directory> [output-directory] [--index <index-file>]\n` +
      `  Use --help for more information`
  );
}

outputDir = outputDir || defaultOutputDir;

// Validate input
if (!existsSync(inputPath)) {
  const isDir = inputPath.endsWith("/") || inputPath.endsWith("\\");
  error(
    `Input ${isDir ? "directory" : "file"} not found: ${inputPath}\n` +
      `  Tip: Use relative paths from repository root (e.g., curriculum/course.syllabus.md)\n` +
      `  Or absolute paths (e.g., /path/to/file.md)`
  );
}

// Resolve index file path if provided
let indexFileAbs: string | undefined;
if (indexFile) {
  if (!existsSync(indexFile)) {
    error(`Index file not found: ${indexFile}`);
  }
  indexFileAbs = resolve(indexFile);
}

// Check if CSS file exists
if (!existsSync(cssFile)) {
  error(`CSS file not found: ${cssFile}`);
}

// Resolve paths
const inputAbs = resolve(inputPath);
const isDirectory = statSync(inputAbs).isDirectory();

// Determine output directory
const outputDirAbs = isAbsolute(outputDir)
  ? outputDir
  : outputDir === defaultOutputDir
  ? resolve(scriptDir, "..", outputDir)
  : resolve(outputDir);

// Create output directory if it doesn't exist
mkdirSync(outputDirAbs, { recursive: true });

// Copy CSS files to output directory
// Copy base CSS first (web CSS imports it)
const outputBaseCssPath = join(outputDirAbs, "pathmx-base.css");
copyFileSync(baseCssFile, outputBaseCssPath);

// Copy web CSS (which imports base)
const outputCssPath = join(outputDirAbs, "pathmx-web.css");
copyFileSync(cssFile, outputCssPath);
log(`Copied CSS files to: ${outputDirAbs}`, "green");

// Find all markdown files
function findMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip node_modules, .git, and exports directories
      if (
        !entry.name.startsWith(".") &&
        entry.name !== "node_modules" &&
        entry.name !== "exports"
      ) {
        files.push(...findMarkdownFiles(fullPath));
      }
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

// Crawl markdown links recursively from a root file
function crawlMarkdownLinks(
  rootFile: string,
  repoRoot: string,
  visited: Set<string> = new Set()
): string[] {
  const rootFileAbs = resolve(rootFile);
  const rootFileKey = rootFileAbs;

  // Avoid circular references
  if (visited.has(rootFileKey)) {
    return [];
  }

  visited.add(rootFileKey);
  const files: string[] = [rootFileAbs];

  if (!existsSync(rootFileAbs) || !rootFileAbs.endsWith(".md")) {
    return files;
  }

  try {
    const content = readFileSync(rootFileAbs, "utf-8");
    const rootDir = dirname(rootFileAbs);

    // Find all markdown links: [text](path.md) or [text](path.md#fragment)
    const linkRegex = /\[([^\]]+)\]\(([^)]+\.md(#[^)]*)?)\)/g;
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      const linkPath = match[2].replace(/#.*$/, ""); // Remove fragment

      // Skip external links
      if (
        linkPath.startsWith("http://") ||
        linkPath.startsWith("https://") ||
        linkPath.startsWith("mailto:")
      ) {
        continue;
      }

      // Resolve the linked file path
      const linkedPath = isAbsolute(linkPath)
        ? `${linkPath}`
        : join(rootDir, linkPath);
      const normalizedLinkedPath = resolve(linkedPath);

      // Check if file exists and is a markdown file
      if (
        existsSync(normalizedLinkedPath) &&
        normalizedLinkedPath.endsWith(".md") &&
        !visited.has(normalizedLinkedPath)
      ) {
        // Recursively crawl this linked file
        const linkedFiles = crawlMarkdownLinks(
          normalizedLinkedPath,
          repoRoot,
          visited
        );
        files.push(...linkedFiles);
      }
    }
  } catch (error) {
    log(`Warning: Could not read file ${rootFileAbs}: ${error}`, "yellow");
  }

  return files;
}

// Determine repository root (for relative path calculations)
const repoRoot = resolve(scriptDir, "..");

// Get list of markdown files to process
let markdownFiles: string[];

// Track if we should auto-create index.html (single file mode)
let autoIndexFile: string | undefined;

if (isDirectory) {
  // If directory, find all markdown files recursively
  markdownFiles = findMarkdownFiles(inputAbs);
} else {
  // If single file, treat as root and crawl linked documents
  log(
    `Treating ${basename(inputAbs)} as root document, crawling links...`,
    "yellow"
  );
  const visited = new Set<string>();
  const crawledFiles = crawlMarkdownLinks(inputAbs, repoRoot, visited);
  // Ensure root file is first in the list
  markdownFiles = [
    inputAbs,
    ...crawledFiles.filter((f) => resolve(f) !== resolve(inputAbs)),
  ];
  // Auto-create index.html from root file in single file mode
  autoIndexFile = inputAbs;
  log(
    `Found ${markdownFiles.length} document(s) to export (including root)`,
    "green"
  );
}

// If index file is specified and not already in the list, add it
if (indexFileAbs) {
  const indexInList = markdownFiles.some((f) => resolve(f) === indexFileAbs);
  if (!indexInList) {
    // Check if index file exists and is a markdown file
    if (existsSync(indexFileAbs) && indexFileAbs.endsWith(".md")) {
      markdownFiles.push(indexFileAbs);
      log(
        `Added index file to processing list: ${relative(
          repoRoot,
          indexFileAbs
        )}`,
        "yellow"
      );
    }
  }
  // Override auto-index with explicit index file
  autoIndexFile = indexFileAbs;
}

if (markdownFiles.length === 0) {
  error(
    `No markdown files found in: ${inputPath}\n` +
      `  Tip: Ensure the path contains .md files\n` +
      `  For single file mode, provide a markdown file path\n` +
      `  For directory mode, ensure the directory contains .md files`
  );
}

log(`Found ${markdownFiles.length} markdown file(s) to convert`, "green");

// Build a map of markdown file paths to their HTML output paths
const mdToHtmlMap = new Map<string, string>();

for (const mdFile of markdownFiles) {
  const relativePath = relative(repoRoot, mdFile);
  const htmlPath = join(outputDirAbs, relativePath.replace(/\.md$/, ".html"));
  mdToHtmlMap.set(mdFile, htmlPath);
}

// Process each markdown file
for (const mdFile of markdownFiles) {
  const relativePath = relative(repoRoot, mdFile);
  const htmlPath = mdToHtmlMap.get(mdFile)!;
  const htmlDir = dirname(htmlPath);

  // Create output directory if needed
  mkdirSync(htmlDir, { recursive: true });

  log(`Converting: ${relativePath}`, "yellow");

  // Read markdown content
  let fileContent = readFileSync(mdFile, "utf-8");

  // Extract metadata BEFORE stripping frontmatter
  let title = extractYamlField(fileContent, "title");

  // Strip YAML frontmatter (between --- markers at start of file)
  const frontmatterRegex = /^---\s*\n[\s\S]*?\n---\s*\n/;
  fileContent = fileContent.replace(frontmatterRegex, "");
  if (!title) {
    // Try to extract from first heading
    const headingMatch = fileContent.match(/^#\s+(.+)$/m);
    if (headingMatch) {
      title = headingMatch[1];
    } else {
      title = basename(mdFile, ".md");
    }
  }
  const courseCode = extractYamlField(fileContent, "course_code");
  const courseName = extractYamlField(fileContent, "course_name");

  // Calculate relative path from this HTML file to the CSS
  const cssRelativePath = relative(htmlDir, outputDirAbs);
  const cssLink = join(cssRelativePath, "pathmx-web.css").replace(/\\/g, "/");

  // Build a map of markdown relative paths to HTML relative paths for link resolution
  const mdRelToHtmlRel = new Map<string, string>();
  for (const [mdFilePath, htmlFilePath] of mdToHtmlMap.entries()) {
    const mdRelPath = relative(repoRoot, mdFilePath);
    const htmlRelPath = relative(htmlDir, htmlFilePath).replace(/\\/g, "/");
    mdRelToHtmlRel.set(mdRelPath, htmlRelPath);
    // Also map without .md extension
    mdRelToHtmlRel.set(mdRelPath.replace(/\.md$/, ""), htmlRelPath);
  }

  // Build a cache of document titles for link rewriting
  const titleCache = new Map<string, string>();
  function getDocumentTitle(mdFilePath: string): string {
    if (titleCache.has(mdFilePath)) {
      return titleCache.get(mdFilePath)!;
    }

    if (!existsSync(mdFilePath)) {
      return "";
    }

    try {
      const content = readFileSync(mdFilePath, "utf-8");
      let title = extractYamlField(content, "title");
      if (!title) {
        // Try to extract from first heading
        const headingMatch = content.match(/^#\s+(.+)$/m);
        if (headingMatch) {
          title = headingMatch[1];
        } else {
          title = basename(mdFilePath, ".md");
        }
      }
      titleCache.set(mdFilePath, title);
      return title;
    } catch {
      return "";
    }
  }

  // Preprocess markdown: Convert .md links to .html links and rewrite titles
  const processedContent = fileContent.replace(
    /\[([^\]]+)\]\(([^)]+)\.md(#[^)]*)?\)/g,
    (match, linkText, linkPath, fragment = "") => {
      // Skip external links
      if (linkPath.startsWith("http://") || linkPath.startsWith("https://")) {
        return match;
      }

      // Resolve the linked markdown file relative to current file
      const mdFileDir = dirname(mdFile);
      const linkedMdPath = isAbsolute(linkPath)
        ? `${linkPath}.md`
        : join(mdFileDir, `${linkPath}.md`);

      // Normalize the path
      const normalizedMdPath = resolve(linkedMdPath);

      // Check if the linked file exists and is in our map
      let htmlRelPath: string | undefined;
      if (existsSync(normalizedMdPath)) {
        const linkedMdRel = relative(repoRoot, normalizedMdPath);
        if (mdRelToHtmlRel.has(linkedMdRel)) {
          htmlRelPath = mdRelToHtmlRel.get(linkedMdRel)!;
        }
      }

      // Fallback: try to match by relative path from repo root
      if (!htmlRelPath) {
        const linkRelFromRepo = relative(repoRoot, normalizedMdPath);
        if (mdRelToHtmlRel.has(linkRelFromRepo)) {
          htmlRelPath = mdRelToHtmlRel.get(linkRelFromRepo)!;
        }
      }

      // Last resort: just convert .md to .html
      if (!htmlRelPath) {
        let htmlPath = linkPath;
        if (!htmlPath.endsWith(".html")) {
          htmlPath = htmlPath.replace(/\.md$/, "") + ".html";
        }
        htmlRelPath = htmlPath;
      }

      // Rewrite link text to document title if available
      let finalLinkText = linkText;
      if (existsSync(normalizedMdPath)) {
        const docTitle = getDocumentTitle(normalizedMdPath);
        if (docTitle) {
          finalLinkText = docTitle;
        }
      }

      return `[${finalLinkText}](${htmlRelPath}${fragment})`;
    }
  );

  // Preprocess code blocks with Shiki before passing to marked (dual theme for HTML)
  const contentWithHighlightedCode = await highlightCodeBlocks(
    processedContent,
    "dual",
    (msg) => log(`Warning: ${msg}`, "yellow")
  );

  // Convert markdown to HTML using marked
  const htmlBody = marked.parse(contentWithHighlightedCode) as string;

  // Create full HTML document with container wrapper
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="${cssLink}">
</head>
<body>
  <a href="#" class="theme-toggle" id="theme-toggle" aria-label="Toggle theme">dark</a>
  <div class="container">
${htmlBody}
  </div>
  <script>
    (function() {
      const themeToggle = document.getElementById('theme-toggle');
      const html = document.documentElement;
      
      // Load saved theme preference or detect system preference
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
      
      // Apply initial theme
      if (initialTheme === 'dark') {
        html.classList.add('dark-mode');
        html.classList.remove('light-mode');
        themeToggle.textContent = 'light';
      } else {
        html.classList.add('light-mode');
        html.classList.remove('dark-mode');
        themeToggle.textContent = 'dark';
      }
      
      // Toggle theme on link click
      themeToggle.addEventListener('click', function(e) {
        e.preventDefault();
        const isDark = html.classList.contains('dark-mode');
        
        if (isDark) {
          html.classList.remove('dark-mode');
          html.classList.add('light-mode');
          themeToggle.textContent = 'dark';
          localStorage.setItem('theme', 'light');
        } else {
          html.classList.remove('light-mode');
          html.classList.add('dark-mode');
          themeToggle.textContent = 'light';
          localStorage.setItem('theme', 'dark');
        }
      });
    })();
  </script>
</body>
</html>`;

  writeFileSync(htmlPath, fullHtml);
  log(`  ✓ Created: ${relative(outputDirAbs, htmlPath)}`, "green");

  // Create index.html if this is the root/index file
  const currentMdFileAbs = resolve(mdFile);
  const shouldCreateIndex =
    autoIndexFile && resolve(autoIndexFile) === currentMdFileAbs;

  if (shouldCreateIndex) {
    const indexHtmlPath = join(outputDirAbs, "index.html");
    // Recalculate CSS link for index.html (it's in the root)
    const indexCssLink = "pathmx-web.css";
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="${indexCssLink}">
</head>
<body>
  <a href="#" class="theme-toggle" id="theme-toggle" aria-label="Toggle theme">dark</a>
  <div class="container">
${htmlBody}
  </div>
  <script>
    (function() {
      const themeToggle = document.getElementById('theme-toggle');
      const html = document.documentElement;
      
      // Load saved theme preference or detect system preference
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
      
      // Apply initial theme
      if (initialTheme === 'dark') {
        html.classList.add('dark-mode');
        html.classList.remove('light-mode');
        themeToggle.textContent = 'light';
      } else {
        html.classList.add('light-mode');
        html.classList.remove('dark-mode');
        themeToggle.textContent = 'dark';
      }
      
      // Toggle theme on link click
      themeToggle.addEventListener('click', function(e) {
        e.preventDefault();
        const isDark = html.classList.contains('dark-mode');
        
        if (isDark) {
          html.classList.remove('dark-mode');
          html.classList.add('light-mode');
          themeToggle.textContent = 'dark';
          localStorage.setItem('theme', 'light');
        } else {
          html.classList.remove('light-mode');
          html.classList.add('dark-mode');
          themeToggle.textContent = 'light';
          localStorage.setItem('theme', 'dark');
        }
      });
    })();
  </script>
</body>
</html>`;
    writeFileSync(indexHtmlPath, indexHtml);
    log(`  ✓ Created index.html`, "green");
  }
}

let indexMsg = "";
if (autoIndexFile) {
  indexMsg = ` (index.html created from ${basename(autoIndexFile)})`;
} else if (indexFileAbs) {
  indexMsg = ` (index.html created from ${basename(indexFileAbs)})`;
}
log(
  `\n✓ Successfully exported ${markdownFiles.length} file(s) to: ${outputDirAbs}${indexMsg}`,
  "green"
);
