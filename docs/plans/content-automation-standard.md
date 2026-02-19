# Automated Content Generation Pipeline (Standard LLM)

## Goal

Create a system where you can say:
> "Generate all content for [course]"

And it automatically extracts questions, creates solutions, generates techniques, and discovers patterns - using Claude or OpenAI without search capabilities.

## Why Standard LLM

**Key Advantages:**
- **Lower cost**: No search API overhead
- **Faster**: No network search latency
- **More control**: No external citations to manage
- **Privacy**: No queries sent to search engines
- **Consistency**: Same model for all stages

**Trade-offs:**
- Must manually verify patterns against sources
- No automatic fact-checking
- Relies on model's training data for common errors
- Need human review for accuracy

## Pipeline Architecture

```
Course Manifest + Source PDFs
    ↓
┌─────────────────────────────────────────┐
│ Stage 1: Source Ingestion                │
│ - PDF text extraction                    │
│ - OCR if needed                          │
│ - Chunk into sections                    │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 2: Question Extraction             │
│ Claude Sonnet / GPT-4                    │
│ - Extract with LaTeX preservation        │
│ - Tag techniques                         │
│ - Generate canonical forms               │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 3: Pattern Discovery               │
│ Claude Sonnet / GPT-4                    │
│ - Cluster by similarity                  │
│ - Identify recurring structures          │
│ - Abstract canonical forms               │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 4: Technique Generation            │
│ Claude Sonnet / GPT-4                    │
│ - Recognition signals                    │
│ - Algorithm/decision trees               │
│ - Common errors                          │
│ - Worked examples                        │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 5: Topic Analysis                  │
│ - Frequency analysis                     │
│ - Pattern clustering                     │
│ - Study strategies                       │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 6: Validation & Export             │
│ - JSON schema validation                 │
│ - LaTeX syntax checking                  │
│ - SQL generation                         │
│ - Database import                        │
└─────────────────────────────────────────┘
```

## Prompts

### Question Extraction

```
You are extracting exam questions from calculus exam PDFs for an exam prep platform.

SOURCE MATERIAL (MTH240 Winter 2024 Midterm, pages 2-8):
[paste PDF text here]

EXTRACT each question with:
- question_text: Full LaTeX-formatted problem
- solution_steps: Array of {step_number, math, explanation}
- answer: Final LaTeX answer
- question_number: "1", "2a", etc.
- points: Point value
- section: "3.1", "3.2", etc.
- techniques: Array of technique IDs visible in solution
- difficulty: 1-5 based on complexity
- estimated_time: Minutes based on points
- canonical_form: Abstract template with variables

RULES:
- Preserve LaTeX exactly as shown in source
- Include ALL solution steps
- Infer difficulty from complexity (not just points)
- Create canonical form by replacing numbers with variables

OUTPUT: JSON array matching exam_questions schema
```

### Pattern Discovery

```
Analyze these exam questions to identify recurring mathematical patterns.

QUESTIONS TO ANALYZE:
[paste 5-10 questions with full LaTeX]

INSTRUCTIONS:
1. Group questions by mathematical similarity
2. For each group, identify the common structure
3. Create a canonical form (abstract template with variables a, b, c, n)
4. Describe how students recognize this pattern
5. Outline 3-4 step solution strategy

OUTPUT for each pattern:
- name: Descriptive name like "The 'X' Pattern"
- canonical_form_latex: Abstract with variables
- identification_signal: How to recognize
- strategy: {step_1, step_2, step_3, step_4}
- exam_references: ["Winter 2024 Q3", "Fall 2023 Q1"]
- related_techniques: ["technique_id_1", "technique_id_2"]
- frequency: "High" if appears 3+ times, "Medium" if 2, "Low" if 1

ABSTRACTION RULES:
- Replace specific numbers with a, b, c, n
- Preserve function types (trig, exp, log, polynomial)
- Keep structural relationships (products, quotients, compositions)
- Example: ∫x²e^(3x)dx → ∫x^n e^(ax)dx
```

### Technique Generation

```
Create comprehensive technique content for: {technique_name}

CONTEXT:
- Course: MTH240 Calculus 2
- Section: {section_id}
- Related questions from exams: [paste 3-5 examples]
- Lecture notes: [paste relevant sections]

GENERATE complete technique JSON:

1. RECOGNITION:
   - visualSignals: ["LaTeX pattern 1", "LaTeX pattern 2"]
   - verbalTriggers: ["Phrases that indicate this technique"]
   - nonExamples: ["Problems that look similar but use different approaches"]

2. ALGORITHM:
   - decisionTree: [{question, ifYes, ifNo}]
   - steps: [{stepNumber, instruction, pitfall, check}]
   - timeEstimate: "X-Y minutes"

3. COMMON ERRORS (3-5 examples):
   - symptom: What goes wrong
   - diagnosis: Why it happens
   - fix: How to correct
   - example: LaTeX showing the error

4. WORKED EXAMPLES (3):
   - Easy: Basic from lecture
   - Medium: Standard exam difficulty
   - Hard: Complex/multi-step
   Each: problem, solution[], keyInsight, timeEstimate

5. DRILL SETS:
   - recognitionDrill: {title, questions[]}
   - executionDrill: {title, problems[]}
   - examStyleDrill: {title, problems[]}

6. CHEAT SHEET:
   - oneLiner: Quick summary
   - whenToUse: [scenarios]
   - formula: LaTeX formula
   - quickCheck: Verification method

7. MASTERY CRITERIA:
   - recognitionSpeed: "X seconds"
   - executionSpeed: "X minutes"
   - accuracyTarget: "Y%"
   - selfCheckQuestions: [questions]

GROUNDING REQUIREMENTS:
- All examples must reference source (Lecture X, Exam Y)
- Common errors should reflect actual mistakes in exam solutions
- Time estimates based on exam point values
```

### Topic Analysis (CODEX 14-Element)

```
Generate CODEX 14-element topic briefing for: {topic_name}

DATA INPUT:
- Topic questions: [paste all questions for this topic]
- Related patterns: [paste patterns identified]
- Technique breakdown: [paste techniques used]
- Exam years covered: 2015-2025

OUTPUT JSON with 14 elements:

1. overview: Topic summary and context
2. exam_frequency: How often this appears (% of exams)
3. recency_weighting: Recent trend (increasing/stable/decreasing)
4. pattern_clusters: Groups of related patterns
5. typical_question_types: [list of common formats]
6. difficulty_distribution: {easy: %, medium: %, hard: %}
7. time_expectations: Average minutes per question
8. common_tricks: [list of professor tricks]
9. technique_breakdown: Map of technique → frequency
10. representative_examples: [3 question IDs]
11. study_strategy: Recommended approach
12. practice_recommendations: [specific advice]
13. confidence_checklist: [self-assessment questions]
14. cross_topic_links: [related topics]

ANALYSIS RULES:
- Base frequency on actual question counts
- Derive difficulty from point values and complexity
- Identify patterns from canonical forms
- Cross-topic links based on shared techniques
```

## Model Selection

| Stage | Model | Tokens | Cost/1K |
|-------|-------|--------|---------|
| PDF extraction | Claude Haiku | 4K | $0.00025 |
| Questions | Claude Sonnet | 8K | $0.003 |
| Patterns | Claude Sonnet | 16K | $0.003 |
| Techniques | Claude Sonnet | 8K | $0.003 |
| Analysis | Claude Sonnet | 8K | $0.003 |

**Estimated cost per course**: $5-15 depending on content volume

## Validation Pipeline

```python
# validate_content.py
def validate_question(q: dict) -> list[str]:
    errors = []

    # Required fields
    required = ['question_text', 'solution_steps', 'answer',
                'topic_id', 'section', 'techniques']
    for field in required:
        if field not in q:
            errors.append(f"Missing: {field}")

    # LaTeX checks
    if not balanced_delimiters(q.get('question_text', '')):
        errors.append("Unbalanced delimiters")

    if not escaped_functions(q.get('solution_steps', '')):
        errors.append("Unescaped math functions")

    # Schema validation
    if q.get('difficulty') not in range(1, 6):
        errors.append("Invalid difficulty")

    return errors

def validate_technique(t: dict) -> list[str]:
    errors = []

    # Structure
    required = ['recognition', 'algorithm', 'workedExamples',
                'drillSets', 'cheatSheet']
    for section in required:
        if section not in t:
            errors.append(f"Missing: {section}")

    # Examples
    difficulties = [e.get('difficulty') for e in t.get('workedExamples', [])]
    if set(difficulties) != {'Easy', 'Medium', 'Hard'}:
        errors.append("Need Easy, Medium, Hard examples")

    # Drills
    drills = t.get('drillSets', {})
    for drill in ['recognitionDrill', 'executionDrill', 'examStyleDrill']:
        if drill not in drills:
            errors.append(f"Missing drill: {drill}")

    return errors
```

## Human Review Checkpoints

```
Stage 1: Extract
    → [AUTO] PDF → text
    → [REVIEW] Check extraction quality
    → [APPROVE] Continue

Stage 2: Questions
    → [AUTO] Generate structured questions
    → [REVIEW] Verify 20% sample, fix LaTeX
    → [APPROVE] Continue

Stage 3: Patterns
    → [AUTO] Cluster and identify
    → [REVIEW] Name patterns, verify real
    → [APPROVE] Continue

Stage 4: Techniques
    → [AUTO] Generate technique content
    → [REVIEW] Check worked examples
    → [APPROVE] Continue

Stage 5: Analysis
    → [AUTO] Generate CODEX briefings
    → [REVIEW] Final check
    → [APPROVE] Continue

Stage 6: Export
    → [AUTO] Validate, generate SQL, import
    → [DONE]
```

## Execution

```bash
# Full pipeline
python scripts/generate-content.py \
  --course courses/pcs125/manifest.json \
  --llm claude \
  --model sonnet \
  --stages all

# Step by step with review
python scripts/generate-content.py --stage extract --wait-for-approval
python scripts/generate-content.py --stage questions --wait-for-approval
python scripts/generate-content.py --stage patterns --wait-for-approval
python scripts/generate-content.py --stage techniques --wait-for-approval
python scripts/generate-content.py --stage analysis --wait-for-approval
python scripts/generate-content.py --stage export
```

## Comparison with Perplexity Approach

| Aspect | Standard LLM | Perplexity API |
|--------|--------------|----------------|
| Cost | Lower ($5-15) | Higher ($15-30) |
| Speed | Faster | Slower (search) |
| Verification | Manual | Auto with citations |
| Accuracy | Good | Better |
| Source grounding | Via prompting | Built-in search |
| Human review | Critical | Still needed |
| Best for | Iterative development | Production content |

## Benefits

1. **Lower cost**: No search API overhead
2. **Faster iteration**: No network latency
3. **Simple pipeline**: No citation management
4. **Full control**: Review everything before import
5. **Proven approach**: Similar to current manual workflow

## When to Use

**Use Standard LLM when:**
- Budget is constrained
- You want full control over citations
- Speed matters more than auto-verification
- You're iterating on content structure
- You have domain expertise to verify

**Consider Perplexity when:**
- Content accuracy is critical
- You want automatic fact-checking
- You're unfamiliar with the subject matter
- You need academic rigor with citations
