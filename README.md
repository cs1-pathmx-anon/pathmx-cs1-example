# PathMX Example: CS1 Curriculum Repository

This repository demonstrates the PathMX methodology—a "curriculum as code" approach that enables agent-assisted, differentiated instruction at scale. PathMX treats curriculum materials as structured, version-controlled repositories that are both human-editable and agent-processable.

This example accompanies the paper "Toward True Differentiated Instruction with PathMX and Curriculum as Code." The paper describes the methodology; this repository demonstrates it in practice.

## Part 1: Using Agents to Develop Curriculum

PathMX enables AI agents to generate, personalize, and maintain curriculum content by following three core conventions (as described in Section 3 of the paper):

### PathMX Principles

1. **Type-hinted filenames**: File suffixes indicate purpose (e.g., `lab-01.spec.md`, `student-ax7k.persona.md`, `project-1.rubric.md`). Agents can infer file purpose from directory listings alone.

2. **YAML frontmatter**: Every markdown file starts with structured metadata (outcomes, difficulty, prerequisites, etc.) that supports both deterministic processing and agent inference.

3. **Hyperlinked knowledge graph**: Files link to each other using relative markdown links. Agents follow these links to gather context automatically—for example, linking a rubric to a project allows agents to evaluate work without additional instruction.

### Repository Structure

```
├── AGENTS.md                 # Instructions for AI agents (auto-loaded)
├── curriculum/               # Course content
│   ├── course.outcomes.md    # Learning outcomes
│   ├── course.syllabus.md    # Course syllabus
│   ├── course.style-guide.md # Content conventions
│   ├── cohort/               # Class-level information
│   ├── students/             # Student personas (anonymized)
│   ├── lectures/             # Lecture materials
│   ├── labs/                 # Lab specifications
│   ├── projects/             # Project specifications
│   ├── feedback/             # Feedback harnesses (reviewer artifacts)
│   └── templates/            # Reusable templates
└── scripts/                  # Export utilities
```

### How Agents Work with PathMX

AI agents automatically:

- Detect and read `AGENTS.md` in the repository root
- Understand PathMX file naming conventions from type hints
- Follow hyperlinks to gather context for tasks
- Generate content following style guides and templates

**Common workflows:**

- Generate labs and projects from templates
- Create personalized variants based on student personas
- Maintain consistency across curriculum materials
- Generate feedback harnesses with bundled context (requires custom GH Classroom integration, not provided here). Feedback harnesses in `curriculum/feedback/` are reviewer artifacts; student-facing feedback files go in `curriculum/students/`.

### Getting Started with Agents

Choose your tool:

- **[Using Claude Code CLI](docs/using-claude-code-cli.guide.md)** - Terminal-based workflows, great for quick tasks and batch operations
- **[Using Cursor IDE](docs/using-cursor-ide.guide.md)** - Visual interface with Composer, ideal for content generation

Both tools automatically read `AGENTS.md` and understand PathMX conventions.

**Quick example:**

```bash
# With Claude Code CLI
claude "Create a new lab based on templates/template.lab.md covering outcomes 2 and 3"

# Or in Cursor IDE (Cmd/Ctrl + I)
Create a new lab based on templates/template.lab.md covering outcomes 2 and 3
```

### Key Files

- `AGENTS.md` - Agent instructions and PathMX conventions (see [File Naming Conventions](AGENTS.md#file-conventions))
- `curriculum/course.style-guide.md` - Content conventions for consistency
- `curriculum/templates/` - Starting points for new content
- `curriculum/course.outcomes.md` - Learning objectives

## Part 2: Using Scripts to Export Artifacts

The `scripts/` directory contains utilities for exporting PathMX markdown files to multiple formats (PDF, HTML) as described in Figure 4 of the paper.

### Quick Start

**Prerequisites:** [Bun](https://bun.sh) installed (`curl -fsSL https://bun.sh/install | bash`)

```bash
# Install dependencies
cd scripts && bun install && cd ..

# Export to PDF
bun scripts/export-to-pdf.ts curriculum/course.syllabus.md

# Export to HTML (crawls linked documents)
bun scripts/export-to-html.ts curriculum/course.syllabus.md

# Export entire directory
bun scripts/export-to-html.ts curriculum/labs/ exports/html/

```

### Features

- **PDF Export** - Print-ready PDFs with syntax highlighting
- **HTML Export** - Web-ready HTML with dark mode and link crawling
- **Repository Validation** - Checks PathMX conventions and link resolution

See the [Scripts Documentation](scripts/README.md) for detailed usage, examples, and requirements.

## Privacy & Student Data

**Important:** Never commit personally identifiable information (PII) to your curriculum repository.

- ✅ Use anonymized student IDs only (e.g., `ax7k`, `bm3p`)
- ✅ Aggregate cohort data without individual traceability
- ❌ Never include real names, emails, or student IDs
- ❌ Never reference private mapping files

See `AGENTS.md` for detailed privacy requirements and recommended `.gitignore` patterns.

## Additional Resources

- **Agent Guides**:
  - [Claude Code CLI](docs/using-claude-code-cli.guide.md) - Terminal-based workflows with Claude Code CLI
  - [Cursor IDE](docs/using-cursor-ide.guide.md) - IDE workflows with Cursor's Composer
- [Agent-guided Setup](docs/agent-setup.guide.md) - **For AI agents**: Instructions that guide agents (Claude Code, Cursor, etc.) to help instructors scaffold a new PathMX curriculum repository from scratch. When starting a new course, share this guide with your agent to walk through repository setup, file structure creation, and template generation interactively.
- **Scripts**: [Scripts Documentation](scripts/README.md)
- **Paper**: "Toward True Differentiated Instruction with PathMX and Curriculum as Code"

## License

This example curriculum is provided for educational and demonstration purposes.
