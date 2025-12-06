#!/usr/bin/env bun

/**
 * PathMX PDF Export Script
 * Converts PathMX markdown files to nicely formatted PDFs using md-to-pdf (via Bun)
 */

/// <reference types="bun-types" />

import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  rmSync,
} from "fs";
import { join, dirname, basename, resolve, isAbsolute } from "path";
import { $ } from "bun";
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
const baseCssFile = join(scriptDir, "pathmx-base.css");
const pdfCssFile = join(scriptDir, "pathmx-pdf.css");
const defaultOutputDir = "exports/pdf";

// Parse command line arguments
const args = process.argv.slice(2);

// Handle --help flag
if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
  console.log(`PathMX PDF Export Script
Converts PathMX markdown files to formatted PDFs.

Usage:
  bun export-to-pdf.ts <markdown-file> [output-directory]

Arguments:
  <markdown-file>     Path to the markdown file to convert (required)
  [output-directory]  Output directory (default: exports/pdf)

Examples:
  bun export-to-pdf.ts ../curriculum/course.syllabus.md
  bun export-to-pdf.ts ../curriculum/labs/lab-01.spec.md ../my-pdfs/
  bun export-to-pdf.ts curriculum/course.outcomes.md

Features:
  - Professional print-ready PDFs
  - Shiki syntax highlighting for code blocks
  - Links converted to bold text for print
  - Automatic title extraction from frontmatter or headings

Requirements:
  - Bun runtime (https://bun.sh)
  - md-to-pdf package (installed automatically via bunx)
  - shiki package (installed via bun install)

See scripts/README.md for more details.
`);
  process.exit(args[0] === "--help" || args[0] === "-h" ? 0 : 1);
}

const inputFile = args[0];
const outputDir = args[1] || defaultOutputDir;

// Validate input file
if (!existsSync(inputFile)) {
  error(
    `Input file not found: ${inputFile}\n` +
      `  Tip: Use relative paths from repository root (e.g., curriculum/course.syllabus.md)\n` +
      `  Or absolute paths (e.g., /path/to/file.md)`
  );
}

// Check if input is a markdown file
if (!inputFile.endsWith(".md")) {
  error(
    `Input file must be a markdown file (.md extension): ${inputFile}\n` +
      `  Received: ${inputFile}`
  );
}

// Check if CSS files exist
if (!existsSync(baseCssFile)) {
  error(`Base CSS file not found: ${baseCssFile}`);
}
if (!existsSync(pdfCssFile)) {
  error(`PDF CSS file not found: ${pdfCssFile}`);
}

// Resolve paths
const inputAbs = resolve(inputFile);
const inputDir = dirname(inputAbs);
const inputBasename = basename(inputFile, ".md");

// Determine output directory
// If relative, resolve from current working directory (like bash script)
// Default output dir is relative to repository root
const outputDirAbs = isAbsolute(outputDir)
  ? outputDir
  : outputDir === defaultOutputDir
  ? resolve(scriptDir, "..", outputDir)
  : resolve(outputDir);

// Create output directory if it doesn't exist
mkdirSync(outputDirAbs, { recursive: true });

// Generate output filename (replace dots with dashes)
const outputFilename = `${inputBasename.replace(/\./g, "-")}.pdf`;
const outputPath = join(outputDirAbs, outputFilename);

log(`Converting: ${inputFile}`, "green");
log(`Output:     ${outputPath}`, "green");

const fileContent = readFileSync(inputFile, "utf-8");
let title = extractYamlField(fileContent, "title");
const courseCode = extractYamlField(fileContent, "course_code");
const courseName = extractYamlField(fileContent, "course_name");

// If no title from frontmatter, try to extract from first heading
if (!title) {
  const headingMatch = fileContent.match(/^#\s+(.+)$/m);
  if (headingMatch) {
    title = headingMatch[1];
  }
}

// PDF options
const pdfOptions = {
  format: "Letter",
  margin: {
    top: "1in",
    right: "1in",
    bottom: "1in",
    left: "1in",
  },
  printBackground: true,
};

// Preprocess markdown:
// 1. Highlight code blocks with Shiki (light theme only for PDF)
// 2. Convert links to bold text for print/PDF
let preprocessedContent = await highlightCodeBlocks(
  fileContent,
  "light",
  (msg) => log(`Warning: ${msg}`, "yellow")
);

// Convert links to bold text for print/PDF
// Pattern: [text](url) -> **text**
// This removes link functionality and makes them appear as bold titles only
preprocessedContent = preprocessedContent.replace(
  /\[([^\]]+)\]\([^)]+\)/g,
  (match, linkText) => {
    // Convert link to bold markdown
    return `**${linkText}**`;
  }
);

// Create temporary files in output directory (not input directory) to avoid cluttering source files
// Use a timestamp-based prefix to avoid conflicts
const tempPrefix = `.tmp-pdf-${Date.now()}`;
const tempMd = join(outputDirAbs, `${tempPrefix}.md`);
writeFileSync(tempMd, preprocessedContent);

// Combine CSS files into a temporary file (md-to-pdf doesn't handle @import well)
const baseCssContent = readFileSync(baseCssFile, "utf-8");
const pdfCssContent = readFileSync(pdfCssFile, "utf-8");
// Remove @import statement from PDF CSS and combine
const combinedCssContent =
  baseCssContent + "\n\n" + pdfCssContent.replace(/@import[^;]+;/g, "");
const tempCss = join(outputDirAbs, `${tempPrefix}-combined.css`);
writeFileSync(tempCss, combinedCssContent);

// Create temporary config file for PDF options
const tempConfig = join(outputDirAbs, `${tempPrefix}-config.json`);
writeFileSync(tempConfig, JSON.stringify(pdfOptions));

try {
  // Execute md-to-pdf command
  log("Running md-to-pdf...", "yellow");

  // Change to input directory to handle relative image paths correctly
  const originalCwd = process.cwd();
  process.chdir(inputDir);

  try {
    // Use absolute paths for temp files since we're changing directory
    await $`bunx md-to-pdf ${tempMd} --stylesheet ${tempCss} --pdf-options ${readFileSync(
      tempConfig,
      "utf-8"
    )}`.quiet();
  } finally {
    process.chdir(originalCwd);
  }

  // Find the generated PDF (md-to-pdf creates it next to the input file)
  const tempPdfBasename = basename(tempMd, ".md");
  const tempPdfPath = join(outputDirAbs, `${tempPdfBasename}.pdf`);

  if (!existsSync(tempPdfPath)) {
    error(
      `PDF was not generated at expected location: ${tempPdfPath}\n` +
        `  This usually means md-to-pdf failed. Check:\n` +
        `  1. Is Bun installed? (https://bun.sh)\n` +
        `  2. Are dependencies installed? (cd scripts && bun install)\n` +
        `  3. Does the markdown file have valid syntax?\n` +
        `  4. Check the error message above for details`
    );
  }

  // Move the generated PDF to the desired output location
  copyFileSync(tempPdfPath, outputPath);
  rmSync(tempPdfPath);

  log(`✓ Successfully created PDF: ${outputPath}`, "green");
} catch (err) {
  const errorMsg = err instanceof Error ? err.message : String(err);
  error(
    `PDF generation failed: ${errorMsg}\n` +
      `  Troubleshooting:\n` +
      `  1. Ensure Bun is installed: curl -fsSL https://bun.sh/install | bash\n` +
      `  2. Install dependencies: cd scripts && bun install\n` +
      `  3. Check markdown file syntax is valid\n` +
      `  4. Verify CSS files exist: ${baseCssFile}, ${pdfCssFile}\n` +
      `  5. Try exporting a simpler file first (e.g., curriculum/course.syllabus.md)`
  );
} finally {
  // Clean up temp files
  rmSync(tempMd, { force: true });
  rmSync(tempCss, { force: true });
  rmSync(tempConfig, { force: true });
}
