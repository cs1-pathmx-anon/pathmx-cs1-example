#!/usr/bin/env bun

/**
 * Shared utilities for PathMX export scripts
 * Common functions for HTML and PDF exports
 */

import { codeToHtml } from "shiki";

// Language alias mapping for Shiki
export const languageAliases: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  sh: "bash",
  yml: "yaml",
  md: "markdown",
};

/**
 * Normalize language name for Shiki
 */
export function normalizeLanguage(
  lang: string | undefined
): string | undefined {
  if (!lang) return undefined;
  const normalized = lang.toLowerCase().trim();
  return languageAliases[normalized] || normalized;
}

/**
 * Extract a field from YAML frontmatter
 */
export function extractYamlField(content: string, field: string): string {
  const frontmatterMatch = content.match(/^---\s*\n(.*?)\n---/s);
  if (!frontmatterMatch) return "";

  const yaml = frontmatterMatch[1];
  const fieldMatch = new RegExp(`^${field}:\\s*(.+)$`, "m").exec(yaml);
  if (!fieldMatch) return "";

  return fieldMatch[1].trim().replace(/^["']|["']$/g, "");
}

/**
 * Highlight code blocks with Shiki
 * @param markdown - The markdown content with code blocks
 * @param theme - 'light' for single theme (PDF), or 'dual' for light/dark (HTML)
 * @param logWarning - Optional function to log warnings
 * @returns Processed markdown with code blocks replaced by Shiki HTML
 */
export async function highlightCodeBlocks(
  markdown: string,
  theme: "light" | "dual" = "dual",
  logWarning?: (message: string) => void
): Promise<string> {
  // Find all fenced code blocks (```lang\ncode\n```)
  const codeBlockRegex = /```(\w+)?\s*\n([\s\S]*?)```/g;
  const codeBlocks: Array<{
    placeholder: string;
    replacement: Promise<string>;
  }> = [];

  // Replace code blocks with placeholders
  let placeholderIndex = 0;
  let processedMarkdown = markdown.replace(
    codeBlockRegex,
    (match, lang, code) => {
      const placeholder = `__SHIKI_CODE_BLOCK_${placeholderIndex++}__`;
      const normalizedLang = normalizeLanguage(lang);

      const replacement = (async () => {
        try {
          const options: Parameters<typeof codeToHtml>[1] = {
            lang: normalizedLang || "text",
          };

          if (theme === "dual") {
            // Dual theme for HTML (light/dark mode support)
            options.themes = {
              light: "github-light",
              dark: "github-dark",
            };
          } else {
            // Single theme for PDF (light only)
            options.theme = "github-light";
          }

          const html = await codeToHtml(code.trim(), options);
          return `<div class="shiki-container">${html}</div>`;
        } catch (error) {
          // Fallback to plain code block
          if (logWarning) {
            logWarning(
              `Shiki highlighting failed for language "${lang}": ${error}`
            );
          }
          const escapedCode = code
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
          const langClass = normalizedLang
            ? ` class="language-${normalizedLang}"`
            : "";
          return `<pre><code${langClass}>${escapedCode}</code></pre>`;
        }
      })();

      codeBlocks.push({ placeholder, replacement });
      return placeholder;
    }
  );

  // Wait for all Shiki highlighting to complete
  const replacements = await Promise.all(
    codeBlocks.map(async (cb) => ({
      placeholder: cb.placeholder,
      replacement: await cb.replacement,
    }))
  );

  // Replace placeholders with highlighted HTML
  for (const { placeholder, replacement } of replacements) {
    processedMarkdown = processedMarkdown.replace(placeholder, replacement);
  }

  return processedMarkdown;
}


