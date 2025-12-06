---
type: guide
title: Using Claude Code CLI with PathMX
---

# Using Claude Code CLI with PathMX

**Time: 10 minutes**

This guide shows you how to use [Claude Code CLI](https://www.claude.com/product/claude-code) with PathMX methodology. Claude Code CLI runs directly in your terminal and understands PathMX conventions automatically.

## What is Claude Code CLI?

Claude Code CLI is Anthropic's AI coding assistant that works in your terminal. It understands codebases, makes intelligent edits, and can use your CLI tools. PathMX's structured conventions make it particularly well-suited for Claude Code's agentic capabilities.

## Prerequisites

- A Claude account (Pro, Max, Team, or Enterprise plan)
- Basic familiarity with terminal/command line
- Git installed (for version control)
- [Bun](https://bun.sh) installed (for export scripts)

## Installation & Setup

### macOS/Linux

Install Claude Code CLI:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Verify installation:

```bash
claude --version
```

### Windows (PowerShell)

```powershell
irm https://claude.ai/install.ps1 | iex
```

### Authentication

On first run, Claude Code will prompt you to authenticate:

```bash
claude
```

Follow the prompts to sign in with your Claude account credentials. Once authenticated, you can use Claude Code in your terminal.

### Basic Usage

Navigate to your PathMX repository:

```bash
cd /path/to/pathmx-cs1-template
```

Start a conversation:

```bash
claude
```

Claude Code will automatically detect the `AGENTS.md` file and understand PathMX conventions.

## How Claude Code Understands PathMX

Claude Code automatically:

- Detects `AGENTS.md` in the repository root
- Loads it as context for all AI interactions
- Understands PathMX file naming conventions
- Recognizes the repository structure

You don't need to manually reference `AGENTS.md`—it's always available to Claude Code.

## Common Workflows

### Generating Content

#### Creating a New Lab from Template

```bash
claude "Create a new lab based on templates/template.lab.md. The lab should cover outcomes 2 and 3, be intermediate difficulty, focus on loops and conditionals, and use data analysis examples."
```

Claude Code will:

- Read the template
- Check course.outcomes.md for context
- Review course.style-guide.md for tone
- Generate lab-04.spec.md following PathMX conventions

#### Generating Personalized Lab Variants

**Example: Create a music-themed variant for student ax7k**

```bash
claude "Create a music-themed variant of labs/lab-02.spec.md for student ax7k. Read their persona file first to understand their interests."
```

#### Creating Project Specifications

```bash
claude "Create project-2.spec.md and project-2.rubric.md based on the project template. Focus on CSV data analysis."
```

#### Generating Feedback Harnesses

```bash
claude "Create feedback/bm3p-project-1.feedback-harness.md. Include links to their persona, project spec, and rubric. Add instructions for feedback generation."
```

### Exploring the Repository

#### Understanding the Knowledge Graph

```bash
claude "Map out the knowledge graph starting from course.outcomes.md. Show all file connections."
```

#### Following Links Between Files

Claude Code can automatically follow markdown links:

```bash
claude "Read labs/lab-01.spec.md and all files it links to. Summarize the complete context."
```

### Working with Student Data

#### Creating Student Personas

```bash
claude "Create a new student persona using templates/template.persona.md. Use anonymized ID 'cx9m'. Include: Non-CS major background, interest in environmental science, some prior programming experience, prefers visual learning."
```

**Important:** Always use anonymized IDs. Never include real names or PII.

#### Generating Personalized Materials

```bash
claude "Personalize labs/lab-03.spec.md for student ax7k based on their persona."
```

#### Privacy Considerations

Before generating content, remind Claude Code:

```bash
claude "Remember: Use only anonymized student IDs. Never include real names, emails, or student IDs. Check the privacy requirements in AGENTS.md."
```

## Example Commands

### Quick Repository Overview

```bash
claude "Explain the structure of this PathMX repository. What are the main components?"
```

### Generate Content with Context

```bash
claude "Read course.outcomes.md and course.style-guide.md, then create a new lab covering outcome 4. Use the lab template."
```

### Multi-file Operations

```bash
claude "Update all lab files to add a new 'Learning Resources' section linking to the course website. Preserve all existing content."
```

### Using Git with Claude Code

```bash
claude "Review the git diff and suggest improvements to the new lab file before I commit."
```

### Quality Checks

```bash
claude "Check all files follow PathMX conventions: YAML frontmatter, type hints, and link resolution."
```

## Best Practices

### Reviewing Agent Output

**Always review before committing:**

1. **Verify file structure:**

   - YAML frontmatter present and correct?
   - Type hints in filename?
   - Links resolve correctly?

2. **Review content quality:**

   - Matches style guide?
   - Learning objectives clear?
   - Examples appropriate?

3. **Test exports:**
   ```bash
   bun scripts/export-to-html.ts course.syllabus.md
   ```

### Maintaining PathMX Conventions

**File naming:**

- Always use type hints: `{name}.{type}.md`
- Be consistent: `lab-01.spec.md`, not `lab1.md` or `Lab01.md`

**YAML frontmatter:**

- Include required metadata
- Use consistent field names
- Keep it at the top of files

**Links:**

- Use relative paths: `[Lab 1](../curriculum/labs/lab-01.spec.md)`
- Link to specific sections: `[Outcome 1](../curriculum/course.outcomes.md#outcome-1)`
- Verify links resolve

### Privacy and Security

**Student data:**

- ✅ Use anonymized IDs (`ax7k`, `bm3p`)
- ✅ Aggregate cohort data (no individual traceability)
- ❌ Never include real names, emails, or student IDs
- ❌ Never reference private mapping files

**Before committing:**

```bash
# Check for accidental PII
git diff | grep -i "name\|email\|student.*id" -i

# Review what's being added
git status
git diff --staged
```

### Version Control Workflow

**Recommended workflow:**

1. **Create a branch:**

   ```bash
   git checkout -b feature/new-lab-05
   ```

2. **Generate content with Claude Code:**

   - Use CLI to create files
   - Review all changes

3. **Test exports:**

   ```bash
   bun scripts/export-to-html.ts labs/lab-05.spec.md
   ```

4. **Commit:**
   ```bash
   git add labs/lab-05.spec.md
   git commit -m "Add lab 5: File I/O"
   ```

## Troubleshooting

### Claude Code Doesn't Recognize PathMX Conventions

**Problem:** Agent doesn't understand file structure or conventions.

**Solution:**

- Verify `AGENTS.md` exists in repository root
- Restart Claude Code
- Explicitly reference conventions in your prompt:
  ```bash
  claude "Follow PathMX conventions from AGENTS.md. Use type-hinted filenames and YAML frontmatter."
  ```

### Generated Files Missing YAML Frontmatter

**Problem:** Claude Code creates files without frontmatter.

**Solution:**

- Reference a template explicitly:
  ```bash
  claude "Use templates/template.lab.md as the base. Include all YAML frontmatter fields."
  ```
- Check existing files for examples:
  ```bash
  claude "Match the frontmatter format from labs/lab-01.spec.md"
  ```

### Links Don't Resolve

**Problem:** Generated markdown links are broken.

**Solution:**

- Ask Claude Code to fix:
  ```bash
  claude "Check all markdown links in labs/lab-05.spec.md and fix any broken paths."
  ```

### CLI Authentication Issues

**Problem:** `claude` command not authenticated.

**Solution:**

```bash
# Re-authenticate
claude login

# Or check status
claude auth status
```

### Debugging Agent Behavior

**If Claude Code makes unexpected changes:**

1. **Check what it read:**

   ```bash
   claude "What files did you read to understand this repository?"
   ```

2. **Verify understanding:**

   ```bash
   claude "Explain PathMX file naming conventions as you understand them."
   ```

3. **Provide explicit instructions:**
   ```bash
   claude "Before making changes, read AGENTS.md, course.style-guide.md, and templates/template.lab.md. Then create the lab following those conventions exactly."
   ```

## Quick Reference

### Essential Commands

```bash
# Export to HTML
bun scripts/export-to-html.ts course.syllabus.md

# Export to PDF
bun scripts/export-to-pdf.ts labs/lab-01.spec.md

# Start Claude Code CLI
claude

# Check git status
git status

# Review changes
git diff
```

### Key Files to Reference

- `AGENTS.md` - Agent instructions (auto-loaded)
- `course.style-guide.md` - Content conventions
- `course.outcomes.md` - Learning objectives
- `templates/` - Starting points for new content
- `cohort/cohort.profile.md` - Class context

### Common Prompt Patterns

**Generate from template:**

```bash
claude "Create [file] using [template]. Include [requirements]. Follow PathMX conventions."
```

**Personalize content:**

```bash
claude "Read [persona] and adapt [file] to match their interests while preserving learning objectives."
```

**Fix conventions:**

```bash
claude "Check [file] for PathMX compliance: YAML frontmatter, type hints, and link resolution."
```

## Next Steps

- **Explore Examples:** Review existing labs, projects, and personas
- **Try Workflows:** Generate a test lab or project
- **Read More:** Check [Using AI Agents with PathMX](using-agents.guide.md) for overview
- **Try Cursor IDE:** See [Using Cursor IDE](using-cursor-ide.guide.md) for visual interface

---

**Questions?** Review the [README](../README.md) or explore the example files in this repository.
