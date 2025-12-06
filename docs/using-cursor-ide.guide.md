---
type: guide
title: Using Cursor IDE with PathMX
---

# Using Cursor IDE with PathMX

**Time: 10 minutes**

This guide shows you how to use Cursor IDE with PathMX methodology. Cursor's Composer model is optimized for curriculum authoring workflows and provides visual diff review of agent suggestions.

## What is Cursor IDE?

Cursor is an AI-powered IDE that integrates Claude Code directly into your development environment. It offers two AI modes: **Composer** (recommended for PathMX) and **Agent/Editor** (Claude models for quick queries).

## Prerequisites

- A Claude account (Pro, Max, Team, or Enterprise plan)
- Cursor IDE installed ([cursor.sh](https://cursor.sh))
- Git installed (for version control)
- [Bun](https://bun.sh) installed (for export scripts)

## Installation & Setup

### Installing Cursor

1. Download Cursor from [cursor.sh](https://cursor.sh)
2. Install following the platform-specific instructions
3. Sign in with your Claude account when prompted

### Understanding Cursor's AI Modes

Cursor offers two main AI interaction modes:

**Composer (Recommended for PathMX):**

- **Composer 1** is Cursor's proprietary coding model, optimized for speed and multi-file edits
- Opens with `Cmd/Ctrl + I` (or `Cmd/Ctrl + Shift + I` on some versions)
- Best for: Content generation, multi-file operations, curriculum authoring
- **Recommended as default** for PathMX workflows based on instructor experience
- Faster response times and generally better results for structured content like labs and projects

**Agent/Editor (Chat Mode):**

- Uses Claude models (Sonnet, Opus, etc.)
- Opens with `Cmd/Ctrl + L`
- Best for: Quick questions, code explanations, single-file edits
- Still useful for PathMX, but Composer is preferred for generation tasks

### Opening PathMX Repository

1. File → Open Folder
2. Select your PathMX repository directory
3. Cursor automatically reads `AGENTS.md` and understands the repository structure

### How Cursor Reads AGENTS.md

Cursor automatically:

- Detects `AGENTS.md` in the repository root
- Loads it as context for all AI interactions (both Composer and Agent/Editor)
- Understands PathMX file naming conventions
- Recognizes the repository structure

You don't need to manually reference `AGENTS.md`—it's always available to the AI assistant in both modes.

## Common Workflows

### Generating Content

#### Creating a New Lab from Template

**Using Composer (Recommended):**

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Create a new lab based on templates/template.lab.md. The lab should:
- Cover outcomes 2 and 3 from course.outcomes.md
- Be intermediate difficulty
- Focus on loops and conditionals
- Use examples related to data analysis
- Link to lecture-02.slides.md
```

Composer will:

- Read the template
- Check course.outcomes.md for context
- Review course.style-guide.md for tone
- Generate lab-04.spec.md following PathMX conventions
- Show you a diff to review before accepting changes

#### Generating Personalized Lab Variants

**Example: Create a music-themed variant for student ax7k**

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Read students/student-ax7k.persona.md and labs/lab-02.spec.md. Create a personalized variant of lab-02 that uses music-themed examples matching the student's interests, while preserving all learning objectives.
```

Composer will read both files, understand the personalization requirements, and generate a new variant file.

#### Creating Project Specifications

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Create a new project specification using templates/template.project.md. The project should:
- Be a data analysis project
- Require students to work with CSV files
- Include a rubric
- Link to relevant labs and outcomes
- Follow the style guide
```

Composer can create both the spec and rubric files in a single operation, showing you the diffs for review.

#### Generating Feedback Harnesses

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Create a feedback harness for student bm3p's submission of project-1. Include:
- Link to their persona file
- Link to project-1.spec.md
- Link to project-1.rubric.md
- Their code (paste code here)
- Instructions for generating constructive feedback
```

### Exploring the Repository

#### Understanding the Knowledge Graph

Both modes can help explore the knowledge graph. For quick queries, use Agent/Editor (`Cmd/Ctrl + L`):

```
Show me how course.outcomes.md connects to other files in this repository. Follow all links and create a visual map of the connections.
```

#### Following Links Between Files

Use Agent/Editor (`Cmd/Ctrl + L`) for quick queries:

```
Read labs/lab-01.spec.md and follow all its links to show me the complete context for this lab.
```

### Working with Student Data

#### Creating Student Personas

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Create a new student persona using templates/template.persona.md. Use anonymized ID 'cx9m'. Include:
- Non-CS major background
- Interest in environmental science
- Some prior programming experience
- Prefers visual learning
```

**Important:** Always use anonymized IDs. Never include real names or PII.

#### Generating Personalized Materials

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Generate a personalized version of labs/lab-03.spec.md for student ax7k. Read their persona first, then adapt examples to match their interests while keeping all learning objectives intact.
```

Composer will read both files, understand the personalization requirements, and generate the adapted version.

#### Privacy Considerations

Before generating content, remind the AI:

```
Remember: Use only anonymized student IDs. Never include real names, emails, or student IDs. Check the privacy requirements in AGENTS.md.
```

Both Composer and Agent/Editor will respect these privacy requirements.

## Example Prompts

### Using Composer for Content Generation (Recommended)

**Generate a complete lab:**

1. Open Composer (`Cmd/Ctrl + I` or `Cmd/Ctrl + Shift + I`)
2. Prompt:

```
Create lab-05.spec.md that teaches file I/O in Python. It should:
1. Use templates/template.lab.md as a base
2. Cover outcomes 5 and 7
3. Include 3 parts with progressive difficulty
4. Link to lecture-03.slides.md
5. Follow the style guide
6. Include extension challenges
```

Composer will generate the file and show you a diff to review before accepting.

**Create project with rubric:**

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Create project-3.spec.md and project-3.rubric.md. The project should involve building a text analysis tool. Include:
- Clear requirements
- Grading criteria in the rubric
- Links to relevant labs
- Submission instructions
```

Composer can create both files simultaneously, maintaining consistency between spec and rubric.

**Generate feedback:**

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Read feedback/ax7k-project-1.feedback-harness.md and generate detailed feedback. Focus on:
- What the student did well
- Specific areas for improvement with line references
- Suggestions that connect to learning outcomes
- Encouraging tone
```

### Using Composer for Multi-file Edits

**Refactor across multiple files:**

1. Open Composer (`Cmd/Ctrl + I`)
2. Select multiple files (Cmd/Ctrl + Click in file explorer, or specify in prompt)
3. Prompt:

```
Update all lab files to include a 'Key Concepts' section at the top. Extract the main concepts from each lab's learning objectives and create a bulleted list.
```

Composer will show you diffs for each file, allowing you to review and accept changes individually.

**Bulk updates:**

1. Open Composer (`Cmd/Ctrl + I`)
2. Prompt:

```
Add a link to the course discussion forum in the 'Getting Help' section of all lab files. Use the format: [Course Forum](https://example.com/forum)
```

### Using Agent/Editor for Quick Queries

For quick questions or single-file edits, use Agent/Editor (`Cmd/Ctrl + L`):

```
Explain the structure of labs/lab-01.spec.md and how it links to other files.
```

```
What PathMX conventions should I follow when creating a new lab?
```

### Reviewing Composer Suggestions

When Composer suggests changes:

1. **Review the diff** in Cursor's diff view (shown automatically)
2. **Check PathMX conventions:**
   - Type hints correct? (`.spec.md`, `.persona.md`, etc.)
   - YAML frontmatter present?
   - Links use relative paths?
3. **Verify style guide compliance:**
   - Tone matches course.style-guide.md?
   - Examples appropriate for audience?
4. **Test links:**
   - Do all markdown links resolve?
   - Are file paths correct?
5. **Accept or reject** changes using Cursor's inline controls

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

## Troubleshooting

### Cursor Not Loading AGENTS.md

**Problem:** Cursor doesn't seem to understand PathMX.

**Solution:**

- Verify `AGENTS.md` is in repository root
- Restart Cursor
- Manually reference in prompt (works in both Composer and Agent/Editor):
  ```
  Read AGENTS.md to understand PathMX conventions, then...
  ```
- Try using Composer (`Cmd/Ctrl + I`) instead of Agent/Editor for better context understanding

### Generated Files Missing YAML Frontmatter

**Problem:** Cursor creates files without frontmatter.

**Solution:**

- Reference a template explicitly:
  ```
  Use templates/template.lab.md as the base. Include all YAML frontmatter fields.
  ```
- Check existing files for examples:
  ```
  Match the frontmatter format from labs/lab-01.spec.md
  ```

### Agent Ignores Style Guide

**Problem:** Generated content doesn't match course style.

**Solution:**

- Explicitly reference the style guide:
  ```
  Read course.style-guide.md first, then generate the lab following those conventions exactly.
  ```
- Provide examples:
  ```
  Match the tone and style of labs/lab-01.spec.md
  ```

### Debugging Agent Behavior

**If Cursor makes unexpected changes:**

1. **Check what it read:**

   ```
   What files did you read to understand this repository?
   ```

2. **Verify understanding:**

   ```
   Explain PathMX file naming conventions as you understand them.
   ```

3. **Provide explicit instructions:**
   ```
   Before making changes, read AGENTS.md, course.style-guide.md, and templates/template.lab.md. Then create the lab following those conventions exactly.
   ```

## Quick Reference

### Keyboard Shortcuts

- **Composer**: `Cmd/Ctrl + I` (or `Cmd/Ctrl + Shift + I`)
- **Agent/Editor**: `Cmd/Ctrl + L`

### Essential Commands

```bash
# Export to HTML
bun scripts/export-to-html.ts course.syllabus.md

# Export to PDF
bun scripts/export-to-pdf.ts labs/lab-01.spec.md
```

### Key Files to Reference

- `AGENTS.md` - Agent instructions (auto-loaded)
- `course.style-guide.md` - Content conventions
- `course.outcomes.md` - Learning objectives
- `templates/` - Starting points for new content
- `cohort/cohort.profile.md` - Class context

### Common Prompt Patterns

**Generate from template (Composer - Recommended):**

```
Create [file] using [template]. Include [requirements]. Follow PathMX conventions.
```

**Personalize content (Composer - Recommended):**

```
Read [persona] and adapt [file] to match their interests while preserving learning objectives.
```

**Quick query (Agent/Editor - Cmd/Ctrl + L):**

```
Explain [concept] or show me [file structure]
```

## Next Steps

- **Explore Examples:** Review existing labs, projects, and personas
- **Try Workflows:** Generate a test lab or project using Composer
- **Read More:** Check [Using AI Agents with PathMX](using-agents.guide.md) for overview
- **Try CLI:** See [Using Claude Code CLI](using-claude-code-cli.guide.md) for terminal workflows

---

**Questions?** Review the [README](../README.md) or explore the example files in this repository.
