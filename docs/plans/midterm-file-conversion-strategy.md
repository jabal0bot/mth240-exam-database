# Large Midterm JSON File Conversion Strategy

**Document Version:** 1.0
**Date:** 2026-02-24
**Author:** Claude Code
**Status:** Ready for Implementation

---

## Executive Summary

This document provides a comprehensive strategy for converting large midterm JSON files to the standardized `WorkedExample` format defined in `/Users/muadhsambul/exam-prep-platform/frontend/src/types/midtermReview.ts`.

### Target Schema Overview

The `WorkedExample` interface requires these key fields:
- `id`, `activityNumber`, `title`, `topics[]`
- `questionLatex` (primary), `questionText` (optional), `prompt`, `stem`
- `patternHint?: { title, katex }`
- `educationalNotes: { conceptDemonstrated, keyInsight, commonMisconception, professorEmphasis }`
- `solutionStrategy: string`
- `steps: SolutionStep[]` - where each step has `stepNumber`, `action`, `latex`, `explanation`, `keyConcept`, `watchOutFor`
- `finalAnswerLatex: string`
- `commonPitfalls: string[]`
- `professorSolution: string`
- `tricksToMakeItFaster: string[]`
- `part?: string` (for multi-part activities)

---

## File Inventory & Analysis

| File | Size | Records | Current Schema | Target | Complexity |
|------|------|---------|----------------|--------|------------|
| `mock_midterm_ece_questions_premium.json` | ~34KB | 22 questions | Schema 1 (Simple) | WorkedExample | **HIGH** |
| `mockMidtermReviewLecture_premium_v2.json` | ~94KB | 20 activities | Schema 2 (WorkedExample) | WorkedExample | **LOW** |
| `midtermReviewLecture.json` | ~67KB | 10 activities | Schema 2 (WorkedExample) | WorkedExample | **LOW** |
| `midtermReviewQuizzes.json` | ~57KB | 10 quiz + 10 prereq | Schema 3 (Quiz) | ActivityQuiz | **MEDIUM** |

**Note:** The files `mockMidtermReviewLecture.json` and `mockMidtermReviewQuizzes.json` referenced in the task do not exist in the filesystem.

---

## File 1: `mock_midterm_ece_questions_premium.json`

### 1.1 Current Schema Analysis

**Format:** Schema 1 - Simple Question Format (array of objects)

**Existing Fields:**
```typescript
{
  exam: string;           // "Mock Midterm – ECE (Designed by ECE, Approved by Professor)"
  question_num: string;   // "1", "Bonus 1", "2", etc.
  text: string;           // Full question text with LaTeX
  solution: string;       // Markdown-formatted solution with **Step N:** markers
  answer: string;         // Final answer in LaTeX
  section: string;        // "Trig Integrals", "IBP (concept)", etc.
  topic: string;          // "product_to_single_angle / basic_substitution"
  techniques: string[];   // ["pattern_trig_reduction"]
  points: number;         // 6, 0 (for bonus), etc.
  difficulty: string;     // "Easy", "Medium", "Hard", "Very Hard"
  tricky: boolean;        // true/false
  minutes: number;        // Estimated time (3, 4, 10, etc.)
}
```

**MISSING Fields for WorkedExample Compatibility:**
- `id` (needs generation)
- `activityNumber` (can map from question_num)
- `title` (needs construction)
- `patternHint` (needs construction from techniques/topic)
- `educationalNotes` (object with 4 required strings)
- `solutionStrategy` (string)
- `steps` (array - **CRITICAL:** needs parsing from solution string)
- `commonPitfalls` (array)
- `professorSolution` (string)
- `tricksToMakeItFaster` (array)

### 1.2 Field Mapping Requirements

| Source Field | Target Field | Transformation |
|--------------|--------------|----------------|
| `question_num` | `activityNumber` | Parse numeric part: `"1"` → `1`, `"Bonus 1"` → `1` with `part: "Bonus"` |
| `question_num` | `part` | If contains "Bonus", extract as part |
| `text` | `questionLatex` | Direct mapping (already LaTeX) |
| `text` | `questionText` | Strip LaTeX for plain text version |
| `section` + `topic` | `topics` | Combine: `[section, topic, ...techniques]` |
| `techniques` | `patternHint.title` | Map first technique to human-readable title |
| `techniques` | `patternHint.katex` | Generate from technique metadata |
| `solution` | `steps[]` | **COMPLEX:** Parse markdown, split by step markers |
| `solution` | `solutionStrategy` | Extract first paragraph or generate |
| `answer` | `finalAnswerLatex` | Direct mapping |
| `difficulty` | `educationalNotes.commonMisconception` | Generate based on difficulty |
| `tricky` | `commonPitfalls` | If true, add "This is a tricky question" |
| `minutes` | `tricksToMakeItFaster` | Add time-saving tip based on minutes |

### 1.3 Solution String Parsing Algorithm

**The Critical Challenge:** The `solution` field contains markdown with `**Step N:**` markers that must be parsed into structured `SolutionStep` objects.

**Step Marker Patterns:**
- `**Step 1:**` - Standard step marker
- `**Step 2:**` - Continue numbering
- `### Part (a)` - Section headers within solution
- `---` - Separator lines (should be skipped)

**Parsing Pseudocode:**

```typescript
function parseSolutionToSteps(solution: string): SolutionStep[] {
  const steps: SolutionStep[] = [];

  // Split by step markers: **Step N:** or ### Part (X)
  const stepRegex = /\*\*Step\s+(\d+):\*\*|###\s+Part\s+\(([a-z])\)/gi;
  const parts = solution.split(stepRegex);

  let currentStepNumber = 1;
  let currentAction = "";
  let currentExplanation = "";
  let currentLatex = "";

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();

    if (!part) continue;

    // Check if this is a step number match
    if (/^\d+$/.test(part)) {
      currentStepNumber = parseInt(part);
      continue;
    }

    // Extract LaTeX blocks: \[...\] or $...$
    const latexBlocks = extractLatexBlocks(part);
    currentLatex = latexBlocks.join("\n\n");

    // Remove LaTeX to get explanation text
    let textOnly = removeLatex(part);

    // First line becomes action, rest becomes explanation
    const lines = textOnly.split('\n').filter(l => l.trim());
    if (lines.length > 0) {
      currentAction = lines[0].substring(0, 100); // Limit length
      currentExplanation = lines.join('\n');
    }

    // Extract key concept from context
    const keyConcept = inferKeyConcept(currentAction, currentExplanation);

    // Generate watchOutFor based on content analysis
    const watchOutFor = generateWatchOutFor(currentExplanation);

    steps.push({
      stepNumber: currentStepNumber,
      action: currentAction,
      latex: currentLatex,
      explanation: currentExplanation,
      keyConcept: keyConcept,
      watchOutFor: watchOutFor
    });

    currentStepNumber++;
  }

  return steps;
}

function extractLatexBlocks(text: string): string[] {
  const blocks: string[] = [];

  // Match \[...\] blocks (display math)
  const displayRegex = /\\\[([\s\S]*?)\\\]/g;
  let match;
  while ((match = displayRegex.exec(text)) !== null) {
    blocks.push(match[1].trim());
  }

  // Match $...$ blocks (inline math) - but only substantial ones
  const inlineRegex = /\$([^\$]{10,})\$/g;
  while ((match = inlineRegex.exec(text)) !== null) {
    blocks.push(match[1].trim());
  }

  return blocks;
}
```

### 1.4 Conversion Rules

**Rule 1: Step Extraction**
- If `solution` contains `**Step 1:**`, split by step markers
- Each step gets sequential `stepNumber` starting at 1
- Content before first step marker becomes `solutionStrategy`

**Rule 2: LaTeX Extraction**
- Extract content between `\[` and `\]` for `latex` field
- Extract content between `$...$` for inline math (if substantial)
- Remove LaTeX from `explanation` field

**Rule 3: Action/Explanation Split**
- First sentence (up to 100 chars) becomes `action`
- Full text becomes `explanation`

**Rule 4: Key Concept Inference**
```typescript
const keyConceptMap: Record<string, string> = {
  "substitution": "Substitution and variable change",
  "IBP": "Integration by Parts structure",
  "integration by parts": "Integration by Parts structure",
  "partial fraction": "Algebra setup for partial fractions",
  "long division": "Algebra setup for partial fractions",
  "trig": "Method execution",
  "Weierstrass": "Substitution and variable change",
  "improper": "Improper integral limits",
  "limit": "Improper integral limits",
  "separable": "Differential equation separation",
  "arc length": "Method execution",
  "factor": "Algebra setup for partial fractions"
};
```

**Rule 5: Watch Out For Generation**
```typescript
function generateWatchOutFor(explanation: string): string {
  const warnings: string[] = [];

  if (explanation.includes("dx") || explanation.includes("du")) {
    warnings.push("Track constants and signs; if a substitution is used, transform *everything* (including dx and bounds).");
  }
  if (explanation.includes("IBP") || explanation.includes("integration by parts")) {
    warnings.push("Losing the minus sign in IBP.");
    warnings.push("Not solving for the original integral in cyclic problems.");
  }
  if (explanation.includes("partial fraction") || explanation.includes("PFD")) {
    warnings.push("Skipping long division when degrees require it.");
    warnings.push("Not fully factoring the denominator (including repeats).");
  }
  if (explanation.includes("trig")) {
    warnings.push("Method chosen late (after algebra).");
    warnings.push("Constant-factor mistakes.");
  }

  return warnings.join(" ");
}
```

**Rule 6: Educational Notes Generation**
```typescript
function generateEducationalNotes(q: SourceQuestion): EducationalNotes {
  return {
    conceptDemonstrated: `Method selection + clean execution for ${q.section}.`,
    keyInsight: "Spot the template early; most of the work is deciding the first move.",
    commonMisconception: "Doing heavy algebra before choosing a method.",
    professorEmphasis: "Write the method name and show one verification line."
  };
}
```

**Rule 7: Title Generation**
```typescript
function generateTitle(q: SourceQuestion): string {
  const base = `Mock Midterm ECE — Question ${q.question_num}`;
  if (q.section && q.section !== "Mock Midterm – ECE") {
    return `${base} (${q.section})`;
  }
  return base;
}
```

**Rule 8: ID Generation**
```typescript
function generateId(q: SourceQuestion, index: number): string {
  const num = q.question_num.toLowerCase().replace(/\s+/g, '_');
  return `mock_midterm_ece_review_${num}`;
}
```

### 1.5 Conversion Complexity: HIGH

**Why High Complexity:**
1. **Natural Language Parsing:** The `solution` field is markdown prose, not structured data
2. **Step Boundary Detection:** Must reliably identify where one step ends and another begins
3. **LaTeX Extraction:** Must distinguish between display math (\[...\]) and inline math ($...$)
4. **Context Inference:** Must infer `keyConcept` and `watchOutFor` from text content
5. **Multi-part Questions:** Some questions have parts (a), (b) within the solution

**Edge Cases to Handle:**
- Questions without explicit step markers (use paragraph breaks)
- Questions with "Bonus" designation
- Questions with multiple parts (a, b, c)
- Solutions with no LaTeX
- Solutions with extensive LaTeX (multiple display blocks)

---

## File 2: `mockMidtermReviewLecture_premium_v2.json`

### 2.1 Current Schema Analysis

**Format:** Schema 2 - Already in WorkedExample format

**Structure:**
```typescript
{
  metadata: { ... },
  educationalDesign: { ... },
  workedExamples: WorkedExample[]  // Already correct format!
}
```

### 2.2 Field Mapping Requirements

| Source Field | Target Field | Transformation |
|--------------|--------------|----------------|
| `id` | `id` | Direct mapping (already exists) |
| `activityNumber` | `activityNumber` | Direct mapping |
| `title` | `title` | Direct mapping |
| `patternHint` | `patternHint` | Direct mapping |
| `topics` | `topics` | Direct mapping |
| `questionLatex` | `questionLatex` | Direct mapping |
| `educationalNotes` | `educationalNotes` | Direct mapping |
| `solutionStrategy` | `solutionStrategy` | Direct mapping |
| `steps` | `steps` | Direct mapping (already structured) |
| `finalAnswerLatex` | `finalAnswerLatex` | Direct mapping |
| `commonPitfalls` | `commonPitfalls` | Direct mapping |
| `professorSolution` | `professorSolution` | Direct mapping |
| `tricksToMakeItFaster` | `tricksToMakeItFaster` | Direct mapping |
| `part` | `part` | Direct mapping (if exists) |

### 2.3 Conversion Complexity: LOW

**Action Required:**
- Verify all fields match TypeScript interface exactly
- No transformation needed - file is already in target format
- May need to validate against schema

---

## File 3: `midtermReviewLecture.json`

### 3.1 Current Schema Analysis

**Format:** Schema 2 - Already in WorkedExample format

This file follows the same structure as `mockMidtermReviewLecture_premium_v2.json` with:
- `metadata` object
- `educationalDesign` object
- `workedExamples` array
- `algebraicManipulation` object
- `examStrategy` object

### 3.2 Conversion Complexity: LOW

**Action Required:**
- Same as File 2 - validation only
- File is already in target format

---

## File 4: `midtermReviewQuizzes.json`

### 4.1 Current Schema Analysis

**Format:** Schema 3 - Quiz Format

**Structure:**
```typescript
{
  activitiesQuiz: {
    quiz: {
      title: string;
      instructions: string[];
      questions: ActivityQuizQuestion[];
    }
  },
  preReqWarmupQuiz: {
    metadata: { ... };
    questions: PreReqQuestion[];
  }
}
```

**ActivityQuizQuestion Fields:**
```typescript
{
  id: string;
  activity: number;
  questionType: string;
  prompt: string;
  promptLatex: string;
  questionLatex?: string;
  question?: string;
  stem?: string;
  title?: string;
  options: QuizOption[];
  correctOption: string;
  solutionSteps: QuizSolutionStep[];
  finalAnswerLatex: string;
}
```

**PreReqQuestion Fields:**
```typescript
{
  id: string;
  questionNumber: number;
  questionLatex: string;
  promptLatex: string;
  options: QuizOption[];
  correctAnswer: string;
  solutionSteps: Array<{stepNumber, latex, explanation}>;
  commonPitfalls: string[];
}
```

### 4.2 Field Mapping to WorkedExample

| Source Field (Quiz) | Target Field (WorkedExample) | Transformation |
|---------------------|------------------------------|----------------|
| `id` | `id` | Direct mapping |
| `activity` | `activityNumber` | Direct mapping |
| `title` | `title` | Use or generate: `"Quiz Question ${activity}"` |
| `prompt` + `promptLatex` | `questionLatex` | Combine or use `questionLatex` |
| `questionType` | `topics` | Add to topics array |
| `solutionSteps` | `steps` | Map fields (see below) |
| `finalAnswerLatex` | `finalAnswerLatex` | Direct mapping |
| `options` | - | Discard (quiz-specific) |
| `correctOption` | - | Discard (quiz-specific) |
| `commonPitfalls` | `commonPitfalls` | Direct mapping |

**QuizSolutionStep to SolutionStep Mapping:**
```typescript
// Quiz format:
{
  step: number;
  latex: string;
  explanation: string;
  keyConcept?: string;
  watchOutFor?: string;
}

// Target format:
{
  stepNumber: number;  // Map from "step"
  action: string;      // Generate from explanation (first sentence)
  latex: string;       // Direct mapping
  explanation: string; // Direct mapping
  keyConcept: string;  // Direct mapping or generate
  watchOutFor: string; // Direct mapping or generate
}
```

### 4.3 Conversion Complexity: MEDIUM

**Why Medium Complexity:**
1. **Field Name Differences:** `step` vs `stepNumber`, `activity` vs `activityNumber`
2. **Missing Action Field:** Need to generate `action` from `explanation`
3. **Quiz-Specific Data:** Options and correct answers must be discarded or preserved elsewhere
4. **Two Quiz Types:** Activities quiz and pre-req quiz have slightly different structures

---

## Conversion Algorithms

### Algorithm 1: Parse Solution String to Steps

```typescript
interface ParseSolutionOptions {
  detectStepMarkers: boolean;      // Look for **Step N:**
  detectPartHeaders: boolean;      // Look for ### Part (X)
  defaultKeyConcept: string;       // Fallback key concept
}

function parseSolutionToSteps(
  solution: string,
  options: ParseSolutionOptions
): SolutionStep[] {
  const steps: SolutionStep[] = [];

  // Normalize line endings
  const normalized = solution.replace(/\r\n/g, '\n');

  // Split into sections based on step markers
  const sections = splitIntoSections(normalized, options);

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];

    // Skip empty sections
    if (!section.content.trim()) continue;

    // Extract LaTeX
    const latex = extractLatexBlocks(section.content);

    // Get text without LaTeX
    const textOnly = removeLatex(section.content);

    // Split into action and explanation
    const { action, explanation } = splitActionExplanation(textOnly);

    // Infer key concept
    const keyConcept = inferKeyConcept(action + " " + explanation)
      || options.defaultKeyConcept;

    // Generate watch out for
    const watchOutFor = generateWatchOutFor(explanation);

    steps.push({
      stepNumber: section.stepNumber || (i + 1),
      action: action,
      latex: latex.join("\n\n"),
      explanation: explanation,
      keyConcept: keyConcept,
      watchOutFor: watchOutFor
    });
  }

  return steps;
}

function splitIntoSections(
  text: string,
  options: ParseSolutionOptions
): Array<{stepNumber?: number, content: string}> {
  const sections: Array<{stepNumber?: number, content: string}> = [];

  if (options.detectStepMarkers) {
    // Match **Step N:** or **Step N: Description**
    const stepRegex = /\*\*Step\s+(\d+)\s*:[\s\S]*?(?=\*\*Step\s+\d+|$)/gi;
    const matches = text.matchAll(stepRegex);

    for (const match of matches) {
      const headerMatch = match[0].match(/\*\*Step\s+(\d+)\s*:(.+?)(?=\n|$)/i);
      if (headerMatch) {
        sections.push({
          stepNumber: parseInt(headerMatch[1]),
          content: match[0].trim()
        });
      }
    }
  }

  // If no step markers found, split by paragraphs
  if (sections.length === 0) {
    const paragraphs = text.split(/\n\s*\n/);
    for (const para of paragraphs) {
      if (para.trim()) {
        sections.push({ content: para.trim() });
      }
    }
  }

  return sections;
}
```

### Algorithm 2: Generate Educational Notes

```typescript
function generateEducationalNotes(
  section: string,
  topic: string,
  techniques: string[],
  difficulty: string
): EducationalNotes {
  // Concept demonstrated
  const conceptMap: Record<string, string> = {
    "Trig Integrals": "Integration of trigonometric functions using identities and substitution.",
    "Trig Substitution": "Using trigonometric substitutions to simplify radical expressions.",
    "Partial Fractions": "Decomposing rational functions into simpler fractions for integration.",
    "Integration by Parts": "Applying the IBP formula to integrate products of functions.",
    "IBP (concept)": "Understanding when and how to apply integration by parts.",
    "Improper Integrals": "Evaluating integrals with infinite limits or discontinuities.",
    "Differential Equations": "Solving separable and linear first-order differential equations.",
    "Applications of Integration": "Applying integration to solve arc length and other geometric problems.",
    "Algebra": "Factoring and algebraic manipulation for calculus problems."
  };

  const conceptDemonstrated = conceptMap[section]
    || `Method selection + clean execution for ${section}.`;

  // Key insight based on techniques
  const techniqueInsights: Record<string, string> = {
    "pattern_trig_reduction": "Recognize trig identities early to simplify the integral.",
    "tan_substitution": "When you see sin² and cos² together, consider u = tan(x).",
    "weierstrass_substitution": "Weierstrass substitution converts rational trig to rational functions.",
    "pattern_trig_sub_complete_square": "Complete the square to match standard trig substitution forms.",
    "pattern_pfd_form_only": "Set up the partial fraction decomposition before solving for constants.",
    "pattern_ibp_presub": "Choose u and dv carefully - differentiate the part that simplifies.",
    "integration_by_parts": "For cyclic IBP, name the integral I and solve algebraically.",
    "separation_of_variables": "Separate variables before integrating in DE problems.",
    "pattern_improper_stealth": "Check for discontinuities inside the interval of integration.",
    "pattern_improper_log_power": "Use substitution to handle improper integrals with power/log forms.",
    "arc_length": "Look for perfect squares in 1 + (y')² to simplify the square root."
  };

  const keyInsight = techniques.length > 0
    ? techniqueInsights[techniques[0]] || "Spot the template early; most of the work is deciding the first move."
    : "Spot the template early; most of the work is deciding the first move.";

  // Common misconception based on difficulty
  const commonMisconception = difficulty === "Hard" || difficulty === "Very Hard"
    ? "Attempting to solve without first identifying the correct technique."
    : "Doing heavy algebra before choosing a method.";

  // Professor emphasis
  const professorEmphasis = "Write the method name and show one verification line.";

  return {
    conceptDemonstrated,
    keyInsight,
    commonMisconception,
    professorEmphasis
  };
}
```

### Algorithm 3: Full Conversion Pipeline

```typescript
interface ConversionResult {
  success: boolean;
  workedExample?: WorkedExample;
  errors: string[];
  warnings: string[];
}

function convertQuestionToWorkedExample(
  question: SourceQuestion,
  index: number
): ConversionResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Generate ID
    const id = generateId(question, index);

    // Parse activity number
    const { activityNumber, part } = parseQuestionNum(question.question_num);

    // Generate title
    const title = generateTitle(question);

    // Build topics array
    const topics = buildTopics(question);

    // Parse solution to steps
    const steps = parseSolutionToSteps(question.solution, {
      detectStepMarkers: true,
      detectPartHeaders: true,
      defaultKeyConcept: "Method execution"
    });

    if (steps.length === 0) {
      errors.push("No steps could be parsed from solution");
    }

    // Generate educational notes
    const educationalNotes = generateEducationalNotes(
      question.section,
      question.topic,
      question.techniques,
      question.difficulty
    );

    // Build pattern hint
    const patternHint = buildPatternHint(question.techniques, question.topic);

    // Generate common pitfalls
    const commonPitfalls = generateCommonPitfalls(
      question.techniques,
      question.tricky
    );

    // Generate tricks
    const tricksToMakeItFaster = generateTricks(
      question.techniques,
      question.minutes
    );

    const workedExample: WorkedExample = {
      id,
      activityNumber,
      part,
      title,
      patternHint,
      topics,
      questionLatex: question.text,
      educationalNotes,
      solutionStrategy: `Method: ${question.techniques.join(", ")}. Commit to the first move, then follow the standard template cleanly.`,
      steps,
      finalAnswerLatex: question.answer,
      commonPitfalls,
      professorSolution: "A marker-friendly solution shows the setup (substitution/limits/template), executes cleanly, and ends with a quick verification.",
      tricksToMakeItFaster
    };

    return { success: true, workedExample, errors, warnings };

  } catch (error) {
    errors.push(`Conversion failed: ${error.message}`);
    return { success: false, errors, warnings };
  }
}
```

---

## Risk Assessment

### High Risk Areas

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Step parsing produces incorrect structure | Data corruption | Medium | Implement validation checks; manual review of samples |
| LaTeX extraction misses blocks | Missing math content | Medium | Test extraction on all unique LaTeX patterns |
| Key concept inference is wrong | Educational value reduced | Low | Map all known techniques; fallback to generic |
| Multi-part questions split incorrectly | Logical errors | Medium | Special handling for Part (a), (b) markers |
| Bonus questions numbered incorrectly | Activity ordering wrong | Low | Parse "Bonus N" pattern explicitly |

### Validation Checklist

**Per-Question Validation:**
- [ ] `id` is unique within file
- [ ] `activityNumber` is a positive integer
- [ ] `title` is non-empty
- [ ] `questionLatex` contains valid LaTeX
- [ ] `steps` array has at least 1 element
- [ ] Each step has `stepNumber`, `action`, `explanation`
- [ ] `finalAnswerLatex` is non-empty
- [ ] `educationalNotes` has all 4 required fields
- [ ] `commonPitfalls` is non-empty array
- [ ] `tricksToMakeItFaster` is non-empty array

**File-Level Validation:**
- [ ] All activityNumbers are unique (or have different parts)
- [ ] No duplicate IDs
- [ ] Topics are consistent
- [ ] All required WorkedExample fields present

### Backup Strategy

**ALWAYS:**
1. Keep original files in `data/originals/` directory
2. Write converted files to `data/converted/` directory
3. Create conversion log with all errors and warnings
4. Run validation before accepting conversion

---

## Implementation Plan

### Phase 1: Parser Development (2-3 hours)
1. Implement `parseSolutionToSteps()` function
2. Implement `extractLatexBlocks()` function
3. Implement `inferKeyConcept()` function
4. Write unit tests with sample questions

### Phase 2: Conversion Script (2 hours)
1. Create `convertECEQuestions()` function for File 1
2. Create `convertQuizQuestions()` function for File 4
3. Implement validation logic
4. Add error handling and logging

### Phase 3: Validation & Testing (2 hours)
1. Run conversion on all files
2. Manual review of 20% sample
3. Fix edge cases
4. Re-run until clean

### Phase 4: Integration (1 hour)
1. Move converted files to production location
2. Update any import paths
3. Test in UI
4. Document any issues

---

## Example Conversions

### Example 1: Simple Question (ECE Q1)

**Source:**
```json
{
  "question_num": "1",
  "text": "Evaluate the following indefinite integral:\n$\displaystyle \int \sin(x)\cos(x)\,dx$",
  "solution": "**Step 1: Recognize a convenient identity or substitution.**\n\nBecause $\sin(x)\cos(x)$ is a product...",
  "answer": "$\displaystyle \frac{\sin^2 x}{2}+C$",
  "section": "Trig Integrals",
  "techniques": ["pattern_trig_reduction"]
}
```

**Converted:**
```json
{
  "id": "mock_midterm_ece_review_1",
  "activityNumber": 1,
  "title": "Mock Midterm ECE — Question 1 (Trig Integrals)",
  "patternHint": {
    "title": "Trig Reduction Pattern",
    "katex": "\sin(x)\cos(x) = \frac{1}{2}\sin(2x)"
  },
  "topics": ["Trig Integrals", "pattern_trig_reduction"],
  "questionLatex": "Evaluate the following indefinite integral:\n$\displaystyle \int \sin(x)\cos(x)\,dx$",
  "educationalNotes": {
    "conceptDemonstrated": "Integration of trigonometric functions using identities and substitution.",
    "keyInsight": "Recognize trig identities early to simplify the integral.",
    "commonMisconception": "Doing heavy algebra before choosing a method.",
    "professorEmphasis": "Write the method name and show one verification line."
  },
  "solutionStrategy": "Method: pattern_trig_reduction. Commit to the first move, then follow the standard template cleanly.",
  "steps": [
    {
      "stepNumber": 1,
      "action": "Recognize a convenient identity or substitution.",
      "latex": "\sin(x)\cos(x)",
      "explanation": "Because $\sin(x)\cos(x)$ is a product of sine and cosine...",
      "keyConcept": "Method execution",
      "watchOutFor": "Track constants and signs; if a substitution is used..."
    }
  ],
  "finalAnswerLatex": "$\displaystyle \frac{\sin^2 x}{2}+C$",
  "commonPitfalls": ["Method chosen late (after algebra).", "Constant-factor mistakes.", "No verification line."],
  "professorSolution": "A marker-friendly solution shows the setup...",
  "tricksToMakeItFaster": ["Write the technique name first..."]
}
```

---

## Appendix A: Technique to PatternHint Mapping

| Technique ID | PatternHint Title | PatternHint KaTeX |
|--------------|-------------------|-------------------|
| pattern_trig_reduction | Trig Reduction | `\sin(x)\cos(x) = \frac{1}{2}\sin(2x)` |
| tan_substitution | u = tan(x) Substitution | `u=\tan x\Rightarrow \sin^2x=\frac{u^2}{1+u^2}` |
| weierstrass_substitution | Weierstrass Substitution | `t=\tan(x/2), \sin x=\frac{2t}{1+t^2}` |
| pattern_trig_sub_complete_square | Trig Substitution | `\sqrt{a^2+x^2} \Rightarrow x=a\tan\theta` |
| pattern_pfd_form_only | Partial Fractions | `\frac{P(x)}{Q(x)} = \sum \frac{A_i}{(x-r_i)}` |
| pattern_ibp_presub | Integration by Parts | `\int u\,dv = uv - \int v\,du` |
| integration_by_parts | IBP Structure | `u=\ln x,\ dv=x^n dx` |
| separation_of_variables | Separable DE | `F(x)\,dx = G(y)\,dy` |
| pattern_improper_stealth | Improper Integrals | `\int_a^b = \lim_{t\to c^-} + \lim_{t\to c^+}` |
| arc_length | Arc Length | `L = \int_a^b \sqrt{1+(y')^2}\,dx` |

---

## Appendix B: Common Pitfall Templates

| Technique | Common Pitfalls |
|-----------|-----------------|
| Trig | ["Method chosen late (after algebra).", "Constant-factor mistakes.", "No verification line."] |
| IBP | ["Losing the minus sign in IBP.", "Not solving for the original integral in cyclic problems."] |
| Partial Fractions | ["Skipping long division when degrees require it.", "Not fully factoring the denominator.", "Using wrong numerator degree over quadratic."] |
| Improper Integrals | ["Treating ∞ as a plug-in value.", "Not stating convergence/divergence explicitly."] |
| DE | ["Mixing x and y on the same side after 'separation'.", "Applying the initial condition before integrating."] |

---

## Summary

This conversion strategy provides:

1. **Complete analysis** of all 4 source files
2. **Detailed field mappings** for each file type
3. **Parsing algorithms** for the complex solution string conversion
4. **Risk assessment** with mitigation strategies
5. **Validation checklist** for quality assurance
6. **Implementation plan** with time estimates

**Next Steps:**
1. Review and approve this strategy
2. Implement parser functions
3. Run conversion with validation
4. Manual review of samples
5. Deploy converted files

---

**Document End**
