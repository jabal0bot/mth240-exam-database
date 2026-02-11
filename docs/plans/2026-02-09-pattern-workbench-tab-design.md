---
title: "pattern workbench tab design"
description: "Implementation plan for pattern workbench tab design"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Pattern Workbench Tab Design

## Overview
Add Pattern Workbench as a standalone 4th tab in the Archive, separate from Technique Mastery.

## The 4 Archive Tabs

1. **Technique Mastery** - Learn 37 individual techniques (overview + flashcards + practice)
2. **Exam Simulation** - Full midterm practice with presets
3. **Question Library** - Browse and search all questions
4. **Pattern Workbench** - Master 8 recurring exam patterns

## Why Separate?

- Patterns are cross-cutting (span multiple techniques)
- Different learning goal: pattern recognition vs technique fluency
- Patterns have "Very High" frequency - worth highlighting

## Pattern Workbench Tab Design

### Layout

```
+----------------------------------------------------------+
|  Pattern Workbench                                [?]    |
|  Master 8 recurring exam archetypes that appear          |
|  across multiple exams                                   |
+----------------------------------------------------------+
|                                                          |
|  Filter: [All] [Very High] [High] [Medium] [Low]         |
|                                                          |
|  +-------------------+  +-------------------+           |
|  | ★ Very High       |  | High              |           |
|  | Pre-Sub IBP       |  | Form-Only PFD     |           |
|  |                   |  |                   |           |
|  | "An integral..."  |  | "A massive..."    |           |
|  |                   |  |                   |           |
|  | [Open Workbench]  |  | [Open Workbench]  |           |
|  +-------------------+  +-------------------+           |
|                                                          |
|  +-------------------+  +-------------------+           |
|  | Medium            |  | Medium            |           |
|  | Stealth Improper  |  | Reduction Trig    |           |
|  +-------------------+  +-------------------+           |
|                                                          |
+----------------------------------------------------------+
|  Study Tip: Start with ★ Very High frequency patterns    |
+----------------------------------------------------------+
```

### Pattern Card

Each pattern shows:
- Frequency badge (★ Very High, High, Medium, Low)
- Pattern name
- Short description
- Canonical form (LaTeX)
- "Open Workbench" button
- Progress indicator (if practiced)

### Navigation Flow

Pattern Workbench Tab → Click Pattern → Pattern Detail Page (`/course/:slug/pattern/:patternId`)

### Filter Options

- All (default)
- Very High (2 patterns)
- High (2 patterns)
- Medium (3 patterns)
- Low (1 pattern)

## Data Source

- `patterns.json` - 8 curated patterns
- `getAllPatterns()` from `patternsData.ts`
- Progress from localStorage

## Implementation Tasks

1. Update `ModeSelector` - add 4th tab "Patterns"
2. Create `PatternWorkbenchTab` component
3. Update `CourseArchive` - add patterns mode
4. Reuse existing `PatternCard` component
