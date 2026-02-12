# Topic Content JSON Format

**Version:** 1.0
**Last Updated:** 2026-02-11

This document describes the JSON format for topic briefing content files used in the Arkived exam prep platform.

## Overview

Topic content files are stored in `topic analysis data/` and follow a standardized structure that supports:
- Multiple pattern types per topic
- Worked examples with step-by-step solutions
- Decision trees for problem classification
- Related exam question linking
- Professor tips and study strategies

## File Structure

```json
{
  "topic_id": "string",
  "meta": { ... },
  "patterns": [ ... ],
  "study_strategy": { ... },
  "confidence_checklist": [ ... ]
}
```

## Schema Reference

### Root Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `topic_id` | string | Yes | Unique identifier for the topic (e.g., "improper_integrals") |
| `meta` | object | Yes | Metadata about the topic |
| `patterns` | array | Yes | Array of pattern objects (1-4 patterns recommended) |
| `study_strategy` | object | No | Decision tree and professor tips |
| `confidence_checklist` | array | Yes | Array of strings for self-assessment |

### Meta Object

| Field | Type | Description |
|-------|------|-------------|
| `display_name` | string | Human-readable topic name |
| `course_context` | string | Where this fits in the curriculum |
| `professor_methodology` | string | Professor's approach to teaching this |
| `core_formula` | string | LaTeX formula (without `$` delimiters) |
| `description` | string | Brief overview of the topic |

### Pattern Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique pattern identifier (lowercase, no spaces) |
| `name` | string | Yes | Human-readable pattern name |
| `recognition_signal` | string | Yes | How to identify this pattern in exam questions |
| `canonical_forms` | array | Yes | LaTeX formulas representing standard forms |
| `logic` | string | Yes | Explanation of the mathematical reasoning |
| `efficiency_trick` | object | No | Optional shortcut or quick method |
| `pitfalls` | array | No | Common mistakes (alias: `common_pitfalls`) |
| `worked_example` | object | No | Complete step-by-step example |
| `related_questions` | array | No | Links to actual exam questions |

#### Efficiency Trick Object

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Name of the trick/shortcut |
| `trigger` | string | When to apply this trick |
| `steps` | array | Optional numbered steps |
| `description` | string | Detailed explanation |
| `manipulation_toolbox` | array | Array of algebraic manipulation hints |

#### Pitfall Object

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Short name of the pitfall |
| `description` | string | Detailed explanation of the mistake |

#### Worked Example Object

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Description of the example |
| `problem_latex` | string | The problem statement in LaTeX |
| `context_source` | string | Optional: which exam this came from |
| `solution_steps` | array | Array of step objects |

**Solution Step Object:**

| Field | Type | Description |
|-------|------|-------------|
| `step` | number | Optional step number |
| `action` | string | What to do in this step |
| `reasoning` | string | Why this step is taken |
| `latex` | string | LaTeX for the mathematical expression |

#### Related Question Object

| Field | Type | Description |
|-------|------|-------------|
| `question_id` | string | Database question identifier |
| `exam_year` | string | e.g., "2024 Winter" |
| `question_number` | number | Question number in the exam |
| `preview_latex` | string | LaTeX snippet of the problem |
| `difficulty` | number | 1-5 difficulty rating |

### Study Strategy Object

| Field | Type | Description |
|-------|------|-------------|
| `decision_tree` | array | Array of decision steps |
| `professor_tips` | array | Array of tip strings |

**Decision Tree Step Object:**

| Field | Type | Description |
|-------|------|-------------|
| `step` | number | Step number |
| `question` | string | The decision question |
| `yes` | string | Action if answer is yes |
| `no` | string | Action if answer is no |

## LaTeX Guidelines

### Math Mode Delimiters

- **Inline math**: Use `$...$` for inline expressions
- **Display math**: Use `$$...$$` for centered, larger equations
- **Auto-wrapping**: The renderer automatically wraps bare commands like `\sqrt`, `\frac`, `\int`

### Common Commands

These commands are automatically wrapped if found outside math mode:
- `\sqrt`, `\frac`, `\int`, `\lim`, `\sum`, `\prod`
- Greek letters: `\alpha`, `\beta`, `\theta`, `\pi`, etc.
- Relations: `\leq`, `\geq`, `\neq`, `\approx`

### Best Practices

1. **Always use LaTeX for math**: Even simple expressions like `$x^2$` should use math mode
2. **Avoid bare commands**: The auto-wrapper helps, but explicit `$` delimiters are preferred
3. **Test rendering**: Use the validation script to check for errors
4. **Escape backslashes**: In JSON, `\` becomes `\\` (e.g., `\\sqrt{x}`)

## Example File

```json
{
  "topic_id": "improper_integrals",
  "meta": {
    "display_name": "Improper Integrals (Type 1 & 2)",
    "course_context": "Section 3.7 - Extends definite integrals to infinite bounds and unbounded integrands",
    "professor_methodology": "Emphasizes the limit definition and convergence testing",
    "core_formula": "\\int_a^{\\infty} f(x) \\, dx = \\lim_{t \\to \\infty} \\int_a^t f(x) \\, dx",
    "description": "Improper integrals extend integration to infinite intervals and unbounded functions."
  },
  "patterns": [
    {
      "id": "type_1_infinite_bounds",
      "name": "Type 1: Infinite Bounds",
      "recognition_signal": "Integration limits include $\\infty$ or $-\\infty$",
      "canonical_forms": ["\\int_a^{\\infty} f(x) \\, dx", "\\int_{-\\infty}^b f(x) \\, dx"],
      "logic": "Replace infinity with a limit variable and evaluate",
      "pitfalls": [
        {
          "name": "Forgetting the limit",
          "description": "Students write $\\int_0^{\\infty}$ without the limit notation"
        }
      ],
      "worked_example": {
        "title": "Convergence of p-integral",
        "problem_latex": "\\int_1^{\\infty} \\frac{1}{x^p} \\, dx",
        "solution_steps": [
          {
            "action": "Set up the limit definition",
            "reasoning": "Type 1 requires limit approach",
            "latex": "\\lim_{t \\to \\infty} \\int_1^t \\frac{1}{x^p} \\, dx"
          }
        ]
      }
    }
  ],
  "study_strategy": {
    "decision_tree": [
      {
        "step": 1,
        "question": "Are the bounds infinite?",
        "yes": "Type 1 - Use limit definition",
        "no": "Check if integrand is unbounded"
      }
    ],
    "professor_tips": ["Always write the limit explicitly"]
  },
  "confidence_checklist": [
    "I can identify Type 1 vs Type 2 improper integrals",
    "I can evaluate limits at infinity"
  ]
}
```

## Validation

Use the validation script to check your JSON files:

```bash
node scripts/validate-topic-content.mjs
```

This checks for:
- Valid JSON syntax
- Unwrapped LaTeX commands
- Unbalanced delimiters
- Missing required fields

## Type Safety

The frontend uses Zod schemas for runtime validation. Import and use:

```typescript
import { validateTopicContent, normalizeTopicContent } from '../components/TopicBriefing/schemas';

const validated = validateTopicContent(jsonData);
const normalized = normalizeTopicContent(validated);
```

The normalization process:
- Merges `common_pitfalls` into `pitfalls` for consistency
- Sets default values for optional arrays
- Ensures all patterns have consistent structure

## Migration Notes

### From Legacy Format

If migrating from older topic formats:

1. Rename `common_pitfalls` to `pitfalls` (or keep both, they'll be merged)
2. Ensure all LaTeX has proper delimiters
3. Add `topic_id` field if missing
4. Wrap formula strings in the `meta` object

### Adding Related Questions

To link exam questions to patterns:

```json
{
  "related_questions": [
    {
      "question_id": "q_2024_winter_3a",
      "exam_year": "2024 Winter",
      "question_number": 1,
      "preview_latex": "\\int_0^{\\infty} e^{-x} \\, dx",
      "difficulty": 3
    }
  ]
}
```

## Related Documentation

- [LaTeX Renderer](../frontend/src/components/LatexRenderer.tsx) - Component documentation
- [Validation Script](../scripts/validate-topic-content.mjs) - JSON validation tool
- [Zod Schemas](../frontend/src/components/TopicBriefing/schemas.ts) - TypeScript schemas
