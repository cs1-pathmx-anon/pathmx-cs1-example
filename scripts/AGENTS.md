# Scripts Directory - Agent Guidelines

**Note:** This file provides guidance for AI agents working with scripts in this directory. For curriculum development guidance, see the root [`AGENTS.md`](../AGENTS.md).

This directory contains utility scripts for the PathMX curriculum repository. Scripts are "vibe coded"—written quickly to solve specific problems without over-engineering.

## Philosophy

Scripts in this directory should be:

- **Practical** - Solve real problems, not theoretical ones
- **Simple** - Prefer straightforward solutions over complex abstractions
- **Maintainable** - Clear enough that future you (or an agent) can understand and modify
- **Type-safe** - Use TypeScript for better error catching and IDE support

## Runtime: Bun

All scripts use [Bun](https://bun.sh) as the runtime:

- **Fast** - Faster than Node.js for most tasks
- **Built-in tools** - Includes TypeScript, bundler, test runner, package manager
- **Native APIs** - Direct access to `fs`, `path`, `$` (process execution) without imports

**Shebang:**

```typescript
#!/usr/bin/env bun
```

**Running scripts:**

```bash
bun script-name.ts [args...]
```

## TypeScript Setup

Scripts use TypeScript with Bun's built-in type checking:

**Reference types:**

```typescript
/// <reference types="bun-types" />
```

**Imports:**

```typescript
import { readFileSync, writeFileSync } from "fs"; // Bun provides these natively
import { join, dirname, basename } from "path"; // Bun provides these natively
import { $ } from "bun"; // Bun's process execution utility
```

**Type definitions:**

- `@types/bun` - Bun-specific types
- `@types/node` - Node.js compatibility types

See `tsconfig.json` for full configuration.

## PathMX Conventions

When working with PathMX files, follow these conventions:

### File Naming

PathMX uses type-hinted filenames:

- `curriculum/course.syllabus.md` - Course syllabus
- `lab-01.spec.md` - Lab specification
- `student-ax7k.persona.md` - Student persona
- `project-1.rubric.md` - Project rubric

**Pattern:** `{name}.{type}.md`

### YAML Frontmatter

PathMX files include YAML frontmatter for metadata:

```yaml
---
title: "Course Title"
course_code: "CS1"
course_name: "Introduction to Programming"
---
```

**Extracting frontmatter:**

```typescript
function extractYamlField(content: string, field: string): string {
  const frontmatterMatch = content.match(/^---\s*\n(.*?)\n---/s);
  if (!frontmatterMatch) return "";
  const yaml = frontmatterMatch[1];
  const fieldMatch = new RegExp(`^${field}:\\s*(.+)$`, "m").exec(yaml);
  if (!fieldMatch) return "";
  return fieldMatch[1].trim().replace(/^["']|["']$/g, "");
}
```

### Relative Paths

- Scripts are typically run from the repository root
- Use relative paths like `../curriculum/course.syllabus.md` or `../curriculum/labs/lab-01.spec.md`
- Resolve paths relative to the script's location or current working directory

**Example:**

```typescript
const scriptDir = import.meta.dir!;
const inputFile = resolve(scriptDir, "..", "curriculum", "course.syllabus.md");
```

## Script Patterns

### Error Handling

Use clear error messages and exit codes:

```typescript
function error(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}
```

### Logging

Use colored output for better UX:

```typescript
const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  reset: "\x1b[0m",
};

function log(message: string, color: keyof typeof colors = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}
```

### Command Line Arguments

Parse arguments simply:

```typescript
const args = process.argv.slice(2);
const inputFile = args[0];
const outputDir = args[1] || defaultOutputDir;
```

### Temporary Files

Create temp files in the input directory for relative path resolution:

```typescript
const tempMd = join(inputDir, `.tmp-${basename(inputAbs)}`);
writeFileSync(tempMd, content);
// ... use temp file ...
rmSync(tempMd, { force: true }); // Clean up
```

### Process Execution

Use Bun's `$` for running commands:

```typescript
await $`bunx md-to-pdf ${inputFile} --stylesheet ${cssFile}`.quiet();
```

## Common Tasks

### Reading Markdown Files

```typescript
import { extractYamlField } from "./shared-utils";

const content = readFileSync(inputFile, "utf-8");
const title = extractYamlField(content, "title");
```

### Syntax Highlighting with Shiki

Use `shared-utils.ts` for code block highlighting:

```typescript
import { highlightCodeBlocks } from "./shared-utils";

// For HTML (dual theme - light/dark mode)
const htmlContent = await highlightCodeBlocks(markdown, "dual", (msg) =>
  console.warn(`Warning: ${msg}`)
);

// For PDF (light theme only)
const pdfContent = await highlightCodeBlocks(markdown, "light", (msg) =>
  console.warn(`Warning: ${msg}`)
);
```

### Processing Links

Convert markdown links for print-friendly output:

```typescript
const processed = content.replace(
  /\[([^\]]+)\]\([^)]+\)/g,
  (match, linkText) => `**${linkText}**`
);
```

### File Path Manipulation

```typescript
const inputAbs = resolve(inputFile);
const inputDir = dirname(inputAbs);
const basename = basename(inputFile, ".md");
const outputPath = join(outputDir, `${basename}.pdf`);
```

## When to Create a Script

Create a script when:

- ✅ You need to automate a repetitive task
- ✅ You need to transform PathMX files (export, convert, validate)
- ✅ You need to generate or process curriculum materials
- ✅ The task is too complex for a one-liner but doesn't need a full tool

Don't create a script when:

- ❌ The task is a one-time operation
- ❌ The task is better handled by existing tools (git, find, etc.)
- ❌ The script would be more complex than the problem it solves

## Shared Utilities

Common functionality is extracted to `shared-utils.ts`:

- `extractYamlField()` - Extract fields from YAML frontmatter
- `normalizeLanguage()` - Normalize language aliases for Shiki
- `highlightCodeBlocks()` - Syntax highlighting with Shiki (supports light/dual themes)

Import shared utilities to avoid code duplication:

```typescript
import { extractYamlField, highlightCodeBlocks } from "./shared-utils";
```

## Examples

See `export-to-pdf.ts` and `export-to-html.ts` for complete examples of:

- TypeScript with Bun
- PathMX file handling
- YAML frontmatter extraction
- Shiki syntax highlighting
- Error handling and logging
- Temporary file management
- Process execution
- Shared utility patterns

## Questions to Ask

Before writing a script, consider:

1. **Is this a one-time task?** → Maybe just do it manually
2. **Does this need to be repeatable?** → Script it
3. **Is there an existing tool?** → Use it instead
4. **Will this be used by others?** → Add to README.md
5. **Is this too complex?** → Break it into smaller scripts

## Remember

Scripts are "vibe coded"—they don't need to be perfect, just useful. Write them quickly, test them, and iterate. If a script becomes important, you can always refactor it later.
