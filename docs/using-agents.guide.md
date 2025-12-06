---
type: guide
title: Using AI Agents with PathMX
---

# Using AI Agents with PathMX

**Time: 5 minutes**

This guide provides an overview of using AI assistants with PathMX methodology. PathMX's structured conventions make curriculum materials both human-readable and agent-processable, enabling AI assistants to help generate, personalize, and maintain curriculum content.

## What Makes PathMX Agent-Friendly?

PathMX uses three key conventions that AI assistants understand automatically:

1. **Type-hinted filenames**: `lab-01.spec.md`, `student-ax7k.persona.md` - suffixes indicate purpose
2. **YAML frontmatter**: Structured metadata at the top of every file
3. **Hyperlinked knowledge graph**: Files link to each other, creating navigable context

The `AGENTS.md` file in your repository provides instructions that AI assistants automatically read, ensuring they understand PathMX conventions and your course context.

## Recommended Tools

### Claude Code CLI

**Best for:**

- Quick one-off tasks and queries
- Batch operations across multiple files
- Integration with existing terminal workflows
- Command-line tool usage (git, export scripts)

**See:** [Using Claude Code CLI](using-claude-code-cli.guide.md) for detailed instructions.

### Cursor IDE

**Best for:**

- Interactive curriculum authoring sessions
- Visual diff review of agent suggestions
- Multi-file refactoring with context
- Long-form content generation (labs, projects)

**Features:**

- **Composer 1** (Recommended): Cursor's proprietary model, optimized for speed and multi-file edits
- **Agent/Editor**: Claude models for quick queries and single-file edits

**See:** [Using Cursor IDE](using-cursor-ide.guide.md) for detailed instructions.

## How Agents Understand Your Repository

Both Claude Code CLI and Cursor IDE automatically:

- Detect `AGENTS.md` in the repository root
- Load it as context for all AI interactions
- Understand PathMX file naming conventions
- Recognize the repository structure

You don't need to manually reference `AGENTS.md`—it's always available to the AI assistant.

## Common Workflows

### Generating Content

- **Create labs** from templates with specific learning outcomes
- **Generate project specifications** with linked rubrics
- **Create feedback harnesses** for student submissions
- **Personalize materials** based on student personas

### Exploring the Repository

- **Map knowledge graphs** by following links between files
- **Understand relationships** between outcomes, labs, and projects
- **Validate conventions** using built-in scripts

### Working with Student Data

- **Create student personas** using anonymized IDs
- **Generate personalized variants** of labs and projects
- **Maintain privacy** by never including PII

## Prerequisites

- A Claude account (Pro, Max, Team, or Enterprise plan)
- Basic familiarity with terminal/command line (for CLI)
- Git installed (for version control)
- [Bun](https://bun.sh) installed (for export scripts)

## Quick Start

1. **Choose your tool:**

   - Terminal user? → [Claude Code CLI Guide](using-claude-code-cli.guide.md)
   - Prefer visual interface? → [Cursor IDE Guide](using-cursor-ide.guide.md)

2. **Install and set up** your chosen tool

3. **Open your PathMX repository** - agents will automatically understand the structure

4. **Try a simple task:**
   - "Create a new lab based on templates/template.lab.md"
   - "Show me how course.outcomes.md connects to other files"
   - "Generate personalized feedback for student ax7k's project"

## Best Practices

### Always Review Agent Output

- Check PathMX conventions (type hints, YAML frontmatter, links)
- Verify style guide compliance
- Test exports before committing

### Maintain Privacy

- Use anonymized student IDs only
- Never include PII in prompts or generated content
- Review all output before committing
- Check `.gitignore` ensures private files aren't tracked

### Version Control

- Create branches for new content
- Review diffs carefully
- Validate before committing
- Test exports

## Learn More

- **Claude Code CLI**: [Using Claude Code CLI](using-claude-code-cli.guide.md) - Terminal workflows
- **Cursor IDE**: [Using Cursor IDE](using-cursor-ide.guide.md) - IDE workflows
- **Agent Setup**: [Agent Setup Guide](agent-setup.guide.md) - Scaffolding new courses

---

**Questions?** Review the [README](../README.md) or explore the example files in this repository.
