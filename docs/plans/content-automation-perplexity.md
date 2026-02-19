# Automated Content Generation Pipeline (Perplexity API)

## Goal

Create a system where you can say:
> "Generate all content for [course]"

And it automatically extracts questions, creates solutions, generates techniques, and discovers patterns - all grounded in your source materials with citations.

## Why Perplexity API

**Key Advantages:**
- **Built-in search**: Verifies patterns against real calculus resources
- **Citations**: Every claim backed by [^1^], [^2^] references
- **Source grounding**: Searches confirm teaching approaches are standard
- **Error validation**: Common mistakes verified against actual student data

## Pipeline Architecture

```
Course Manifest + Source PDFs
    ↓
┌─────────────────────────────────────────┐
│ Stage 1: Source Ingestion                │
│ - PDF text extraction                    │
│ - Chunk into processable sections        │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 2: Question Extraction             │
│ Perplexity sonar-pro                     │
│ - Extract with LaTeX preservation        │
│ - Cite source page/line                  │
│ - Tag techniques                         │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 3: Pattern Discovery               │
│ Perplexity sonar-reasoning-pro           │
│ - Search verifies patterns exist         │
│ - Citations to textbooks/exams           │
│ - Canonical form abstraction             │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 4: Technique Generation            │
│ Perplexity sonar-reasoning-pro           │
│ - Search common student errors           │
│ - Verify teaching approaches             │
│ - Ground examples in sources             │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 5: Topic Analysis                  │
│ - Frequency analysis                     │
│ - Pattern clustering                     │
│ - Study strategy formulation             │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Stage 6: Export                          │
│ - JSON validation                        │
│ - SQL generation                         │
│ - Database import                        │
└─────────────────────────────────────────┘
```

## Prompts

### Question Extraction

```
You are extracting exam questions from calculus exam PDFs. Ground everything in the source text.

SOURCE MATERIAL (MTH240 Winter 2024 Midterm, pages 2-8):
[paste PDF text here]

EXTRACT each question with:
- question_text: Full LaTeX problem
- solution_steps: Array of {step_number, math, explanation}
- answer: Final LaTeX answer
- question_number: "1", "2a", etc.
- points: Point value
- section: "3.1", "3.2", etc.
- techniques: Array of technique IDs visible in solution
- source_citation: "Winter 2024 Midterm, page X, question Y"

RULES:
- Preserve LaTeX exactly as shown in source
- Include ALL solution steps
- Cite source location for each

OUTPUT: JSON array
```

### Pattern Discovery

```
Analyze these similar exam questions to identify a recurring pattern. Use search to verify.

QUESTIONS:
[paste 3-5 similar questions]

SEARCH TASKS:
- Search: "calculus pattern [description]"
- Verify this appears in standard curricula
- Find common teaching approaches

OUTPUT:
- name: "The 'X' Pattern"
- canonical_form_latex: Abstract with variables
- identification_signal: How to recognize
- strategy: 3-4 steps with citations
- exam_references: ["Winter 2024 Q3", "Fall 2023 Q1"]
- search_citations: Perplexity [^1^], [^2^]
```

### Technique Generation

```
Create technique content for {technique_name}.

SOURCE MATERIALS:
- Lecture PDF: [paste relevant sections]
- Exam questions using this: [paste 3 examples]

SEARCH TASKS:
- Search "common mistakes {technique} calculus"
- Search "how to teach {technique}"
- Verify algorithm against standard methods

GENERATE:
1. Recognition signals (visual/verbal)
2. Algorithm with step-by-step flow
3. Common errors (symptom, diagnosis, fix)
4. Worked examples (Easy, Medium, Hard) with source citations
5. Drill sets
6. Cheat sheet

CITATIONS: Use [^1^], [^2^] for search results
GROUNDING: All examples cite "Lecture X, page Y" or "Exam Z, question W"
```

## Model Selection

| Stage | Model | Tokens | Cost/1K |
|-------|-------|--------|---------|
| PDF extraction | sonar-pro | 4K | $0.001 |
| Questions | sonar-pro | 8K | $0.001 |
| Patterns | sonar-reasoning-pro | 8K | $0.002 |
| Techniques | sonar-reasoning-pro | 8K | $0.002 |
| Analysis | sonar-reasoning-pro | 4K | $0.002 |

**Estimated cost per course**: $15-30 depending on content volume

## Citation Handling

Perplexity returns citations in format `[^1^]`, `[^2^]` etc.

**Pipeline stores:**
```json
{
  "content": "...",
  "perplexity_citations": ["[^1^]", "[^2^]"],
  "arkived_sources": [
    "Duah Lecture 3, page 12",
    "Winter 2024 Midterm, Q3"
  ]
}
```

## Human Review Checkpoints

```
Stage 1: PDF extracted
    → [REVIEW] Check 2-3 pages for extraction quality

Stage 2: Questions generated
    → [REVIEW] Verify 10% sample, check LaTeX

Stage 3: Patterns discovered
    → [REVIEW] Name patterns, verify they exist

Stage 4: Techniques created
    → [REVIEW] Check worked examples for accuracy

Stage 5: Analysis complete
    → [REVIEW] Final sanity check

Stage 6: Import to DB
    → [DONE]
```

## Execution

```bash
# Full pipeline
python scripts/generate-content.py \
  --course courses/pcs125/manifest.json \
  --llm perplexity \
  --stages all

# Step by step
python scripts/generate-content.py --stage extract
python scripts/generate-content.py --stage questions
python scripts/generate-content.py --stage patterns
python scripts/generate-content.py --stage techniques
python scripts/generate-content.py --stage analysis
python scripts/generate-content.py --stage export
```

## Benefits

1. **Verified content**: Every pattern backed by search
2. **Proper citations**: Academic rigor in technique descriptions
3. **Real student errors**: Search finds actual common mistakes
4. **Standard methods**: Teaching approaches verified against pedagogy
