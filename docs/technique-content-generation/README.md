# Technique Mastery Content Generation

Complete content package for generating premium technique mastery modules for the Arkived exam prep platform.

## Overview

This package contains everything needed to generate comprehensive learning content for the **27 actual midterm techniques** in the MTH240 course. Each technique module includes recognition training, algorithms, error diagnosis, worked examples, drill sets, and mastery criteria.

## Important: Midterm-Only Content

The MTH240 midterm covers **8 sections**:
- **Ch 3 Integration**: 3.1, 3.2, 3.3, 3.4, 3.7
- **Ch 4 Differential Equations**: 4.1, 4.2, 4.5

This package generates content **only** for these 27 techniques that exist in the codebase.

## Files

| File | Purpose |
|------|---------|
| `technique-content-schema.json` | JSON Schema for validating technique content |
| `example-technique-content.json` | Complete example (Integration by Parts) |
| `technique-master-list.md` | All 27 midterm techniques organized by priority |
| `gemini-generation-prompt.md` | Copy-paste ready prompt for Gemini |

## The 27 Midterm Techniques

See `technique-master-list.md` for the complete list with all 27 techniques organized by section and priority.

### Quick Overview by Section:
- **3.1 Integration by Parts**: 3 techniques
- **3.2 Trigonometric Integrals**: 4 techniques
- **3.3 Trigonometric Substitution**: 3 techniques
- **3.4 Partial Fractions**: 5 techniques
- **3.7 Improper Integrals**: 4 techniques
- **4.1 Directly Integrable DEs**: 2 techniques
- **4.2 Separable DEs**: 3 techniques
- **4.5 First-Order Linear DEs**: 3 techniques

## Content Structure Per Technique

Each technique module contains:

### 1. Recognition Training
- **Visual Signals**: What the integral/DE looks like
- **Verbal Triggers**: Phrases hinting at this technique
- **Non-Examples**: What this technique is NOT for

### 2. Algorithm
- **Decision Tree**: 2-4 yes/no questions to identify applicability
- **Steps**: 3-7 numbered steps with instructions, pitfalls, and checks
- **Time Estimate**: Expected completion time

### 3. Common Errors (4-6 errors)
Each error includes:
- **Symptom**: What goes wrong
- **Diagnosis**: Why it happens
- **Fix**: How to correct it
- **Example**: LaTeX showing the error

### 4. Worked Examples (3 examples)
- **Easy**: Straightforward application
- **Medium**: One twist or complication
- **Hard**: Multiple steps or combined techniques

Each example includes:
- Problem statement (LaTeX)
- Step-by-step solution with math and explanation
- Key insight (the "aha" moment)
- Time estimate

### 5. Drill Sets
- **Recognition Drill**: 5-8 MCQs testing when to use the technique
- **Execution Drill**: 5-8 practice problems with answers
- **Exam-Style Drill**: 3-5 problems in exam context

### 6. Cheat Sheet
- **One-Liner**: Max 120 character summary
- **When to Use**: 2-4 specific situations
- **Formula**: Key LaTeX formula to memorize
- **Quick Check**: How to verify answer correctness

### 7. Pattern Connections
Links to the 8 exam patterns that use this technique.

### 8. Mastery Criteria
- Recognition speed target
- Execution speed target
- Accuracy target (X/10 correct)
- Self-check questions

## How to Generate Content

### Step 1: Open Gemini
Go to [Gemini](https://gemini.google.com) or your preferred AI assistant.

### Step 2: Copy the Prompt
Open `gemini-generation-prompt.md` and copy the entire content between:
```
## PROMPT START
```
and:
```
## PROMPT END
```

### Step 3: Paste and Generate
Paste the prompt into Gemini. It will generate content for all 27 techniques.

### Step 4: Save Output
For each technique, save the JSON to a file named:
```
technique-{id}.json
```

Example: `technique-integration_by_parts.json`

### Step 5: Validate
Use the schema to validate each file:
```bash
# Using ajv-cli
npx ajv-cli validate -s technique-content-schema.json -d "technique-*.json"
```

### Step 6: Import to Project
Once all content is generated, place the JSON files in:
```
frontend/src/data/techniques/
```

## Tips for Best Results

1. **Generate in Batches**: Ask for Priority 1 first, then continue with others
2. **Review Each Batch**: Check quality before proceeding
3. **Validate JSON**: Ensure no syntax errors before importing
4. **Check LaTeX**: Verify all math renders correctly
5. **Test Integration**: Import one technique first to test the UI

## LaTeX Formatting Rules

All LaTeX must use double backslashes:
- `\\int` not `\int`
- `\\frac{a}{b}` not `\frac{a}{b}`
- `\\sin`, `\\cos`, `\\ln` not `\sin`, etc.

## Pattern Connections

Link techniques to these 8 exam patterns:
1. Pre-Substitution IBP (Type 1)
2. Form-Only Partial Fractions (Type 2)
3. Stealth Improper Integral (Type 3)
4. Reduction Pattern (Type 4)
5. Cyclic Integration (Type 5)
6. Trig Substitution Setup (Type 6)
7. Mixing Problem Setup (Type 7)
8. Spring-Mass Initial Value (Type 8)

## Quality Standards

- **Recognition Speed**: Identify technique within 5 seconds
- **Worked Examples**: Complete step-by-step solutions
- **Common Errors**: Real mistakes students actually make
- **Drill Questions**: Test understanding, not memorization
- **Time Estimates**: Realistic for exam conditions

## Next Steps After Generation

1. Generate all 27 technique JSON files
2. Validate with schema
3. Create TypeScript types from schema
4. Build Technique Mastery page UI
5. Integrate with existing TechniqueGrid component
6. Add progress tracking
7. Connect to credit system for drills

## Related Files

- `frontend/src/data/techniqueMetadata.ts` - Existing technique metadata
- `frontend/src/components/archive/TechniqueGrid.tsx` - Technique selection grid
- `frontend/src/pages/course/CourseArchive.tsx` - Archive page with 4 tabs
- `frontend/src/data/patterns.json` - 8 exam patterns
