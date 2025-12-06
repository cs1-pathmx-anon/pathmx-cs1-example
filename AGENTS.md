# Course Agent Instructions

You are assisting with curriculum development for CS1: Introduction to Programming.

## Course Context

- Subject: Introductory Python programming
- Audience: Mixed majors, most with no prior programming experience
- Philosophy: Project-based learning with differentiated instruction
- Term: 10-week quarter/semester

## Repository Structure

This repository uses PathMX conventions for agent-friendly curriculum authoring. Course content is organized in the `curriculum/` directory:

```
├── curriculum/
│   ├── course.outcomes.md      # Learning outcomes (start here)
│   ├── course.syllabus.md      # Course policies
│   ├── course.schedule.md      # Weekly schedule
│   ├── course.style-guide.md   # Content conventions (READ THIS)
│   ├── cohort/                 # Class-level information
│   ├── students/               # Individual student personas
│   ├── lectures/               # Lecture slides
│   ├── labs/                   # Lab specifications
│   ├── projects/               # Project specifications
│   ├── feedback/               # Feedback harnesses
│   └── templates/              # Reusable templates
```

## File Conventions

### Type-Hinted Filenames

All content files use the pattern `{name}.{type}.md`:

| Suffix                 | Purpose                                     | Example                              |
| ---------------------- | ------------------------------------------- | ------------------------------------ |
| `.outcomes.md`         | Learning outcomes                           | `course.outcomes.md`                 |
| `.syllabus.md`         | Course syllabus                             | `course.syllabus.md`                 |
| `.schedule.md`         | Weekly schedule                             | `course.schedule.md`                 |
| `.slides.md`           | Lecture/presentation content                | `lecture-01.slides.md`               |
| `.spec.md`             | Specifications (labs, projects)             | `lab-01.spec.md`                     |
| `.rubric.md`           | Grading criteria                            | `project-1.rubric.md`                |
| `.persona.md`          | Anonymized student profile                  | `student-ax7k.persona.md`            |
| `.feedback-harness.md` | Feedback context bundle (reviewer artifact) | `ax7k-project-1.feedback-harness.md` |
| `.feedback.md`         | Student-facing feedback                     | `ax7k-project-1.feedback.md`         |
| `.guide.md`            | Instructional guides                        | `using-agents.guide.md`              |
| `.template.md`         | Reusable templates                          | `template.lab.md`                    |
| `.profile.md`          | Cohort/class profile                        | `cohort.profile.md`                  |

### YAML Frontmatter

All content files include metadata headers. Check existing files for examples.

### Linked References

Use relative markdown links between files. Follow links to gather context—for example, when generating feedback, follow links to the rubric, project spec, and student persona.

## Before Generating Content

1. Read the [Course Style Guide](curriculum/course.style-guide.md) for tone and conventions
2. Check the [Course Outcomes](curriculum/course.outcomes.md) to align with learning objectives
3. Reference the [Cohort Profile](curriculum/cohort/cohort.profile.md) for class context
4. Use templates in `curriculum/templates/` as starting points

## Content Guidelines

Do:

- Keep examples focused on one concept at a time
- Use meaningful variable names
- Include expected output for code examples
- Link to relevant materials
- Match the approachable, encouraging tone

Don't:

- Assume prior programming knowledge
- Let themes overshadow learning objectives
- Use advanced Python features (list comprehensions, lambda) until taught
- Provide complete solutions when guidance is more appropriate
- Include personally identifiable student information

## Privacy Requirements

Critical: This repository must never contain personally identifiable information (PII).

### Rules for Student Data

- Student personas use anonymized IDs only (e.g., `ax7k`, `bm3p`)
- Never include real names, emails, or institutional student IDs
- Never generate content that references real student identities
- Cohort aggregations should not be traceable to individuals
- If you encounter what appears to be PII, stop and alert the instructor

### Files You Should NOT Access

The following patterns indicate private data that should be gitignored and excluded from agent context:

- `curriculum/students/private/*` - ID mapping and sensitive records
- `*.private.md` - Any file marked as private
- `grades/*` - Grade records
- `id-mapping.csv` - Links anonymous IDs to real identities

If these files exist, do not read, reference, or include them in any output.

## Common Tasks

### Generate a new lab

1. Check which outcomes need coverage in the [Course Schedule](curriculum/course.schedule.md)
2. Use the [Lab Template](curriculum/templates/template.lab.md) as starting point
3. Follow style guide conventions
4. Link to relevant outcomes and prerequisites

### Generate personalized feedback

1. Read the student's [persona file](curriculum/students/)
2. Load the [feedback harness](curriculum/feedback/) with their code (reviewer artifact)
3. Reference the [project rubric](curriculum/projects/)
4. Generate feedback in the harness following the template structure
5. Extract feedback to a student-facing `.feedback.md` file in `curriculum/students/`

**Feedback File Types**:

- **`.feedback-harness.md`** (in `curriculum/feedback/`): Reviewer artifact containing all context (student profile, rubric, code snapshot, commit history, agent instructions). Typically created via custom GitHub Classroom integration.
- **`.feedback.md`** (in `curriculum/students/`): Student-facing file containing only feedback content (summary, what works well, improvements, next steps). Omits internal context like rubric scores and commit history.

**Workflow**: Harness → generate feedback → extract to student-facing file in `students/` folder.

### Create a themed variant

1. Check the [Cohort Profile](curriculum/cohort/cohort.profile.md) for interests
2. Adapt examples while preserving learning objectives
3. Don't let the theme obscure the programming concept
