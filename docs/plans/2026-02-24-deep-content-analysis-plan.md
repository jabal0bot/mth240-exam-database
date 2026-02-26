# Deep Content Analysis & Fix Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or /arkived:work to implement this plan task-by-task with deep analysis.

**Goal:** Manually analyze every piece of content that renders in the UI to identify and fix:
- Markdown formatting issues (** bold not rendering)
- Step processing problems
- Weird text/explanations in cards
- LaTeX rendering failures
- Key/field mapping issues

**Scope:** All content-bearing JSON files and their UI rendering

---

## Task 1: Deep Analysis - Technique Mastery Content

**Agent Focus:** Analyze every field in technique JSONs that renders in Technique Mastery UI

**Files to Analyze:**
All 27 technique files in `frontend/src/data/techniques/technique-*.json`

**Deep Analysis Required For Each File:**

### Phase 1A: Recognition Phase Content
**Fields to check:**
- `recognition.visualSignals` - Array of LaTeX strings for flashcards
  - Check: Does each render correctly in flashcard UI?
  - Check: Are ** markdown bolds rendering or showing as raw `**text**`?
  - Check: Are LaTeX delimiters `$...$` properly placed?
  - Document: Any broken fractions, integrals, or symbols

- `recognition.verbalTriggers` - Text descriptions
  - Check: Markdown formatting (**bold**, *italic*)
  - Check: Text flow and readability
  - Check: Any concatenated text like "dx—Useu−sub"

- `recognition.nonExamples` - Counter-example math
  - Check: LaTeX rendering
  - Check: Explanatory text formatting

### Phase 1B: Algorithm Phase Content
**Fields to check:**
- `algorithm.timeEstimate` - Human-readable time
  - Check: Formatting consistency

- `algorithm.decisionTree[].question` - Decision questions
  - Check: Markdown in questions
  - Check: LaTeX in math parts

- `algorithm.decisionTree[].ifYes` / `ifNo` - Branch text
  - Check: Text formatting
  - Check: Any weird concatenations

- `algorithm.steps[].instruction` - Step instructions
  - Check: Markdown bold (`**Step 1:**` etc)
  - Check: LaTeX commands

- `algorithm.steps[].pitfall` - Common mistakes
  - Check: Text formatting

- `algorithm.steps[].check` - Verification prompts
  - Check: Clarity and formatting

### Phase 1C: Common Errors Content
**Fields to check:**
- `commonErrors[].symptom` - Error symptom description
- `commonErrors[].diagnosis` - How to diagnose
- `commonErrors[].fix` - How to fix
- `commonErrors[].example` - Example math

All fields: Check markdown, LaTeX, text flow

### Phase 1D: Worked Examples Content
**Fields to check:**
- `workedExamples[].problem` - Problem statement
- `workedExamples[].keyInsight` - Learning insight
- `workedExamples[].solution[].explanation` - Step explanation
- `workedExamples[].solution[].math` - Mathematical step

Check: How do these render in the step-by-step UI?
Check: Are ** bold markers showing raw?
Check: Is math properly delimited?

### Phase 1E: Drill Sets Content
**Fields to check:**
- `drillSets.recognitionDrill.questions[].integral`
- `drillSets.recognitionDrill.questions[].options[]`
- `drillSets.recognitionDrill.questions[].explanation`
- `drillSets.executionDrill.problems[].problem`
- `drillSets.executionDrill.problems[].hint`
- `drillSets.examStyleDrill.problems[].problem`

Check: Spot-it card rendering
Check: Multiple choice option formatting
Check: Hint text clarity

### Phase 1F: Cheat Sheet & Mastery Criteria
**Fields to check:**
- `cheatSheet.oneLiner`
- `cheatSheet.whenToUse[]`
- `cheatSheet.formula`
- `cheatSheet.quickCheck`
- `masteryCriteria.recognitionSpeed`
- `masteryCriteria.executionSpeed`
- `masteryCriteria.accuracyTarget`
- `masteryCriteria.selfCheckQuestions[]`
- `patternConnections[]`

Check: All text rendering in UI
Check: Formula display
Check: Connection links

**Deliverable:**
Report at `test-results/technique-deep-analysis.md` with:
- Per-file analysis table
- Every field that has issues
- Specific examples of broken content
- Screenshots/description of UI rendering problems
- Recommended fixes for each issue

---

## Task 2: Deep Analysis - Pattern Workbench Content

**Agent Focus:** Analyze patterns.json for rendering issues

**File:** `frontend/src/data/patterns.json`

**Deep Analysis Required:**

### For Each Pattern (10 patterns):

**Pattern Identity Fields:**
- `name` - Pattern name
- `description` - Pattern description
  - Check: Markdown formatting
  - Check: Text clarity

- `canonical_form_latex` - Math representation
  - Check: Renders in BlueprintHero
  - Check: LaTeX validity

- `identification_signal` - "3-second scan" text
  - Check: Raw LaTeX showing `$\sqrt{x}$` instead of rendered √x
  - Check: Markdown formatting
  - Check: Text flow

**Strategy Fields:**
- `strategy.step_1` through `step_4`
  - Check: How each renders in StrategyPhase
  - Check: Markdown bold issues
  - Check: Math inline with text

- `strategy.example_question`
  - Check: Question rendering

- `strategy.example_solution_steps[]`
  - Check: Step-by-step formatting
  - Check: ** bold markers

- `strategy.takeaway`
  - Check: Summary formatting

**Mastery Fields:**
- `mastery_criteria.level1` through `level4`
  - Check: Criteria text rendering

- `practice_questions[]` - Practice phase questions
  - Check: Question text
  - Check: Options formatting
  - Check: Solution explanation

**Deliverable:**
Report at `test-results/patterns-deep-analysis.md` with:
- Per-pattern analysis
- All rendering issues
- Specific broken content examples
- UI component mapping (which field renders where)

---

## Task 3: Deep Analysis - Midterm Review Content

**Agent Focus:** Analyze mock midterm content files

**Files:**
- `mock_midterm_ece_questions_premium.json`
- `mockMidtermReviewLecture_premium_v2.json`
- `midtermReviewLecture.json`
- `midtermReviewQuizzes.json`
- `mockMidtermReviewQuizzes.json`

**Deep Analysis Required:**

### Question Content:
- `text` - Question text
  - Check: Markdown formatting
  - Check: Math delimiters
  - Check: Multi-line formatting

- `solution` - Solution steps
  - Check: **Step N:** bold rendering
  - Check: LaTeX in solutions
  - Check: Explanation text formatting

- `answer` - Final answer
  - Check: Math rendering

- `hints[]` - Hint text
  - Check: Clarity and formatting

### Lecture Content:
- Section headers
- Explanatory text blocks
- Formula displays
- Example problems

**Deliverable:**
Report at `test-results/midterm-content-deep-analysis.md`

---

## Task 4: UI Component Analysis

**Agent Focus:** Map content fields to UI components and identify rendering issues

**Components to Analyze:**

### Technique Mastery Components:
1. **Flashcard.tsx** - How do visualSignals render?
   - Check: LaTeXRenderer usage
   - Check: Text overflow
   - Check: Math sizing

2. **SpotItGrid.tsx** - How do drill questions render?
   - Check: Option card formatting
   - Check: Math in options
   - Check: Text concatenation issues

3. **AlgorithmStep.tsx** - How do algorithm steps render?
   - Check: ** bold in instruction
   - Check: pitfall text formatting
   - Check: check text formatting

4. **WorkedExample.tsx** - How do examples render?
   - Check: solution step formatting
   - Check: explanation vs math separation
   - Check: ** bold markers

5. **CommonErrors.tsx** - How do errors render?
   - Check: symptom/diagnosis/fix layout
   - Check: example math rendering

### Pattern Workbench Components:
1. **BlueprintHero.tsx** - Canonical form display
2. **RecognitionPhase.tsx** - 3-second scan text
3. **StrategyPhase.tsx** - Strategy steps
4. **PracticePhase.tsx** - Practice questions

**Deliverable:**
Report at `test-results/ui-component-content-mapping.md`
Mapping each content field to its UI component and documenting rendering issues.

---

## Task 5: Fix Content Issues

**Agent Focus:** Fix all identified content issues

**For Each Issue Found:**

### Fix Type A: Markdown Bold Issues
Replace raw `**text**` with proper formatting:
- Option 1: Remove ** markers if UI doesn't support markdown
- Option 2: Ensure UI component uses markdown parser
- Option 3: Replace with LaTeX `\textbf{text}` for math mode

### Fix Type B: LaTeX Malformations
Fix in source JSON:
- `rac{` → `\frac{`
- `sqrt{` → `\sqrt{`
- Missing delimiters
- Double-escaped backslashes

### Fix Type C: Text Concatenation
Fix patterns like:
- `dx—Useu−sub` → `dx` — Use u-sub
- `Step 1:Evaluate` → `Step 1: Evaluate`
- Missing spaces after periods

### Fix Type D: Field Structure Issues
If content is in wrong field:
- Move math to math-specific fields
- Separate explanation from math
- Fix nested JSON issues

**Deliverable:**
- All JSON files fixed
- Validation script confirming fixes
- Before/after comparison report

---

## Task 6: Fix UI Rendering

**Agent Focus:** Fix UI components to properly render content

**Fixes Needed:**

### WorkbenchTextBlock.tsx
- Ensure ** markdown is parsed
- Handle mixed text/math better
- Fix step separator rendering

### LatexRenderer.tsx
- Already enhanced with preprocessing
- Verify it catches all edge cases

### Technique Mastery Components
- Update Flashcard to handle markdown
- Update SpotItGrid for option formatting
- Update AlgorithmStep for step styling
- Update WorkedExample for solution display

**Deliverable:**
- UI components updated
- TypeScript compilation clean
- Visual verification screenshots

---

## Execution Order

**Wave 1 (Parallel):**
- Task 1: Deep technique analysis
- Task 2: Deep pattern analysis
- Task 3: Deep midterm analysis

**Wave 2:**
- Task 4: UI component mapping (depends on Wave 1 findings)

**Wave 3 (Parallel):**
- Task 5: Fix content issues
- Task 6: Fix UI rendering

**Wave 4:**
- Validation and testing
- Documentation

---

## Success Criteria

1. Every technique file manually reviewed field-by-field
2. Every pattern manually reviewed
3. All midterm content manually reviewed
4. All UI components mapped to content fields
5. All ** markdown issues identified and fixed
6. All LaTeX malformations fixed at source
7. All text concatenation issues fixed
8. UI components updated to render content properly
9. Visual verification confirms no raw markdown/LaTeX showing
