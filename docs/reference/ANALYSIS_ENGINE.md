---
title: "Analysis Engine Documentation"
description: "> **Last Updated:** February 9, 2026  "
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Analysis Engine Documentation

> **Last Updated:** February 9, 2026  
> **Cost:** 2 credits  
> **Status:** Implemented

---

## Overview

The Analysis Engine is the core feature that analyzes real past exam questions to identify patterns, frequency, and difficulty distributions. It provides students with data-driven insights to optimize their study strategy.

The engine integrates with the Topic Analysis Data system (7 JSON files) to provide curated pattern recognition content and efficiency tricks for major topics.

---

## Features

### 1. Topic Frequency Analysis
Identifies which topics appear most often across exams.

### 2. Difficulty Distribution
Breaks down questions by difficulty level (1-5 scale).

### 3. High-Value Topics
Identifies topics worth the most points on exams.

### 4. Chapter/Section Organization
Organizes analysis by textbook chapters and sections (midterm topics only).

### 5. Technique Breakdown
Identifies specific techniques within each topic.

### 6. Study Strategy Recommendations
Provides personalized study recommendations based on data.

### 7. 14-Element CODEX Study Briefings
Comprehensive topic briefings with:
1. Topic overview (description)
2. Exam frequency (appearance count + rate)
3. Recency weighting (last seen year + score)
4. Question pattern clusters (regex-detected archetypes)
5. Typical question types
6. Difficulty distribution (histogram 1-5)
7. Time expectations (avg minutes)
8. Common tricks/pitfalls
9. Technique breakdown
10. Representative examples (2-3 questions)
11. Study strategy
12. Practice recommendations
13. Confidence checklist
14. Cross-topic links

---

## Data Sources

### MTH240 Exam Archive
- **Years:** 2015-2025
- **Exams:** 5 midterms
- **Questions:** 33 total
- **Topics:** 8 midterm topics (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5)
- **Techniques:** 25+ specific techniques
- **Patterns:** 8 identified patterns in question_patterns table
- **Scope:** Midterm topics only (series Ch 5-7 excluded, expandable later)
- **Note:** Section 4.1 has 0 questions (acceptable)

### Question Metadata
Each question includes:
- Topic and section
- Difficulty (1-5)
- Points value
- Techniques used
- Solution steps
- Canonical form (pattern)
- Similar questions

---

## CODEX Study Briefing System

### Overview

The CODEX (Comprehensive Organized Data-driven EXam) briefing system provides 14-element study guides for each topic, combining statistical analysis with curated study advice.

### API Endpoint

**GET /api/courses/:id/topics/:topicId**

Returns a comprehensive briefing with all 14 elements.

### Briefing Structure

```typescript
interface TopicBriefing {
  topic: {
    id: string;
    name: string;
    section: string;
    description: string;
  };
  stats: {
    appearance_count: number;
    appearance_rate: number;
    last_seen_year: number;
    recency_score: number;
    avg_difficulty: number;
    difficulty_distribution: Record<string, number>;
    avg_points: number;
    avg_time_minutes: number;
  };
  patterns: Pattern[];
  question_types: string[];
  techniques: Technique[];
  pitfalls: string[];
  examples: Example[];
  cross_topic_links: CrossTopicLink[];
  study_strategy: string[];
  practice_recommendation: PracticeRecommendation;
  confidence_checklist: string[];
}
```

### 14 Elements Explained

#### 1. Topic Overview
Description of what the topic covers and its importance.

#### 2. Exam Frequency
- Appearance count (how many times it appeared)
- Appearance rate (percentage of exams)

#### 3. Recency Weighting
- Last seen year
- Recency score (exponential decay based on age)

#### 4. Question Pattern Clusters
Regex-detected archetypes showing common question structures:
```typescript
{
  pattern_id: "int_poly_exp",
  name: "Polynomial times exponential",
  canonical_form: "\\int v1^{c1} e^{v1} dv1",
  appearance_count: 6,
  appearance_rate: 0.67
}
```

#### 5. Typical Question Types
List of common question formats for this topic.

#### 6. Difficulty Distribution
Histogram showing count of questions at each difficulty level (1-5).

#### 7. Time Expectations
Average time in minutes to solve questions from this topic.

#### 8. Common Tricks/Pitfalls
Curated list of mistakes students commonly make:
- LIATE rule violations
- Forgetting boundary terms
- Sign errors in sqrt expressions

#### 9. Technique Breakdown
Count of each technique used in questions:
```typescript
{
  id: "integration_by_parts",
  count: 5
}
```

#### 10. Representative Examples
2-3 actual exam questions demonstrating the topic:
```typescript
{
  id: "q_2023_m1_4",
  question_text: "Evaluate $\\int x e^x \\, dx$",
  difficulty: 3,
  points: 12,
  exam: { year: 2023, semester: "Fall", type: "midterm" }
}
```

#### 11. Study Strategy
Step-by-step advice for mastering the topic:
- Always apply LIATE first
- Check if u-sub simplifies first
- Tabular method for repeated integration

#### 12. Practice Recommendations
Targeted practice plan:
```typescript
{
  target_questions: 5,
  focus: ["Basic integration by parts", "Cyclic patterns"],
  estimated_time_total: 40
}
```

#### 13. Confidence Checklist
Self-assessment items to verify mastery:
- [ ] Can identify when to use integration by parts
- [ ] Can apply LIATE rule correctly
- [ ] Can handle cyclic integration patterns

#### 14. Cross-Topic Links
Related topics that often appear together:
```typescript
{
  topic_id: "trig_substitution",
  coappear_rate: 0.45
}
```

### Frontend Implementation

**Component:** `frontend/src/pages/course/TopicAnalysisDetail.tsx`

The page displays all 14 elements in a structured layout with tabs:
- **Overview Tab:** Elements 1-8 (description, stats, patterns, pitfalls)
- **Patterns Tab:** Elements 4, 9, 10 (patterns, techniques, examples)
- **Practice Tab:** Elements 11-14 (strategy, recommendations, checklist, links)

### Static Content Source

Curated content (pitfalls, strategies, checklists) is stored in `worker/src/index.ts` as a static map:

```typescript
const topicStaticContent: Record<string, any> = {
  integration_by_parts: {
    pitfalls: [
      "LIATE rule violations",
      "Forgetting boundary terms",
      "Cyclical integration loops"
    ],
    study_strategy: [
      "Always apply LIATE first",
      "Check if u-sub simplifies first",
      "Tabular method for repeated integration"
    ],
    confidence_checklist: [
      "Can identify when to use integration by parts",
      "Can apply LIATE rule correctly",
      "Can handle cyclic integration patterns"
    ]
  }
  // ... 7 more topics
};
```

### Access from Analysis Page

Users can access CODEX briefings from the Course Analysis page via "View Full Study Briefing" buttons on each technique card.

---

## Analysis Algorithms

### Topic Frequency Scoring

```typescript
// Calculate frequency score for each topic
const frequencyScore = (topicQuestionCount / totalQuestions);

// Example:
// Integration by Parts: 8 questions / 36 total = 0.22 (22%)
```

### Difficulty Distribution

```typescript
// Group questions by difficulty
const difficultyBreakdown = {
  easy: questions.filter(q => q.difficulty <= 2).length,
  medium: questions.filter(q => q.difficulty === 3).length,
  hard: questions.filter(q => q.difficulty >= 4).length
};

// Calculate percentages
const percentages = {
  easy: (easy / total) * 100,
  medium: (medium / total) * 100,
  hard: (hard / total) * 100
};
```

### High-Value Topic Identification

```typescript
// Calculate total points per topic
const topicValue = topics.map(topic => ({
  name: topic.name,
  totalPoints: questions
    .filter(q => q.topic_id === topic.id)
    .reduce((sum, q) => sum + q.source_points, 0),
  avgPoints: totalPoints / questionCount
}));

// Sort by total points descending
topicValue.sort((a, b) => b.totalPoints - a.totalPoints);
```

### Recency Weighting

```typescript
// Weight recent exams more heavily
const recencyWeight = (year: number) => {
  const currentYear = 2025;
  const age = currentYear - year;
  return Math.exp(-age / 5); // Exponential decay
};

// Example:
// 2025: weight = 1.0
// 2023: weight = 0.67
// 2020: weight = 0.37
// 2015: weight = 0.14
```

---

## API Implementation

### Endpoint: GET /api/courses/:id/analysis-detailed

**Cost:** 2 credits

**Query Flow:**
```typescript
1. Validate user authentication
2. Check credit balance (needs 2 credits)
3. Deduct 2 credits
4. Query all questions for course
5. Group by chapter → section → technique
6. Calculate statistics for each level
7. Identify patterns and recommendations
8. Return structured analysis
```

**Database Queries:**

```sql
-- Get all questions with topic info
SELECT 
  q.*,
  t.name as topic_name,
  t.category,
  e.year,
  e.exam_type
FROM questions q
LEFT JOIN topics t ON q.topic_id = t.id
LEFT JOIN exams e ON q.exam_id = e.id
WHERE q.course_id = ?
ORDER BY e.year DESC, q.difficulty ASC;

-- Calculate topic frequency
SELECT 
  t.name,
  COUNT(q.id) as question_count,
  AVG(q.difficulty) as avg_difficulty,
  SUM(q.source_points) as total_points,
  AVG(q.source_points) as avg_points
FROM topics t
LEFT JOIN questions q ON t.id = q.topic_id
WHERE t.course_id = ?
GROUP BY t.id
ORDER BY question_count DESC;

-- Get difficulty distribution
SELECT 
  difficulty,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM questions WHERE course_id = ?), 2) as percentage
FROM questions
WHERE course_id = ?
GROUP BY difficulty
ORDER BY difficulty;
```

---

## Response Structure

### Unified Analysis Hub

```json
{
  "chapters": [
    {
      "chapter": "3",
      "name": "Integration",
      "totalQuestions": 25,
      "examFrequency": 1.0,
      "sections": [
        {
          "section": "3.1",
          "name": "Integration by Parts",
          "questionCount": 8,
          "avgDifficulty": 3.5,
          "avgTime": 8,
          "frequency": 0.8,
          "techniques": [
            {
              "name": "Integration by Parts (Basic)",
              "count": 5,
              "timeEstimate": "6-10 minutes",
              "commonTraps": [
                "LIATE rule violations",
                "Forgetting boundary terms",
                "Cyclical integration loops"
              ],
              "studyStrategies": [
                "Always apply LIATE first",
                "Check if u-sub simplifies first",
                "Tabular method for repeated integration"
              ],
              "sampleQuestions": [
                {
                  "id": "q_2023_m1_4",
                  "text": "Evaluate $\\int x e^x \\, dx$",
                  "year": 2023,
                  "points": 12,
                  "difficulty": 3
                }
              ]
            },
            {
              "name": "Cyclic Integration by Parts",
              "count": 3,
              "timeEstimate": "10-15 minutes",
              "commonTraps": [
                "Not recognizing cyclic pattern",
                "Algebraic manipulation errors"
              ],
              "studyStrategies": [
                "Look for sin/cos or exp combinations",
                "Set up equation and solve for integral"
              ],
              "sampleQuestions": [...]
            }
          ]
        },
        {
          "section": "3.2",
          "name": "Trigonometric Integrals",
          "questionCount": 6,
          "avgDifficulty": 3.2,
          "avgTime": 7,
          "frequency": 0.6,
          "techniques": [...]
        }
      ]
    },
    {
      "chapter": "4",
      "name": "Differential Equations",
      "totalQuestions": 8,
      "examFrequency": 0.8,
      "sections": [...]
    }
  ],
  "studyStrategy": {
    "highFrequency": [
      "Integration by Parts",
      "Trig Substitution",
      "Partial Fractions"
    ],
    "highValue": [
      "Improper Integrals (avg 12 pts)",
      "Series Convergence (avg 15 pts)"
    ],
    "recommendation": "Focus on high-frequency sections first (Integration by Parts, Trig Substitution). These appear in 80% of exams. Then tackle high-value topics (Improper Integrals, Series) for maximum point gain."
  }
}
```

---

## Technique Metadata

### Data Source: `frontend/src/data/techniqueMetadata.ts`

Contains curated information for 25+ techniques:

```typescript
export const techniqueMetadata = {
  "integration_by_parts": {
    name: "Integration by Parts (Basic)",
    commonTraps: [
      "LIATE rule violations",
      "Forgetting boundary terms",
      "Cyclical integration loops"
    ],
    studyStrategies: [
      "Always apply LIATE first",
      "Check if u-sub simplifies first",
      "Tabular method for repeated integration"
    ]
  },
  "trig_substitution": {
    name: "Trigonometric Substitution",
    commonTraps: [
      "Wrong substitution choice",
      "Forgetting to convert back",
      "Sign errors in sqrt expressions"
    ],
    studyStrategies: [
      "Memorize three standard forms",
      "Draw reference triangle",
      "Check domain restrictions"
    ]
  },
  // ... 23 more techniques
};
```

---

## Topic Analysis Data Integration

### Overview

The Analysis Engine integrates with the Topic Analysis Data system to provide curated pattern recognition content for 7 major topics. These JSON files contain meta information, patterns, recognition signals, efficiency tricks, and worked examples.

**Location:** `topic analysis data/` (root directory)

**7 Topic Files:**
1. **ibp.json** - Integration by Parts (3 types)
2. **trig_integration.json** - Trigonometric Integrals
3. **trig_sub.json** - Trigonometric Substitution
4. **partial_fractions.json** - Partial Fractions
5. **separable_DE.json** - Separable Differential Equations
6. **linear_DE.json** - Linear First-Order DEs
7. **improper_integrals.json** - Improper Integrals

### Data Structure

```typescript
interface TopicAnalysis {
  meta: {
    displayName: string;
    courseContext: string;
    professorMethodology: string;
    coreFormula: string;
  };
  patterns: Pattern[];
}

interface Pattern {
  patternName: string;
  recognitionSignals: string[];
  canonicalForm: string;
  efficiencyTricks: string[];
  commonPitfalls: string[];
  workedExamples: WorkedExample[];
}
```

### Integration with Analysis Engine

When generating topic briefings, the Analysis Engine:

1. **Loads topic analysis data** from JSON files
2. **Merges with database statistics** (frequency, difficulty, recency)
3. **Enriches patterns** with exam-specific examples
4. **Generates study strategies** based on pattern frequency
5. **Provides efficiency tricks** from curated content

**Example Integration:**

```typescript
async function generateTopicBriefing(topicId: string) {
  // Load database statistics
  const stats = await getTopicStats(topicId);
  
  // Load curated analysis data
  const analysisData = await loadTopicAnalysis(topicId);
  
  // Merge data
  const briefing = {
    topic: stats.topic,
    stats: stats,
    patterns: analysisData.patterns.map(pattern => ({
      ...pattern,
      examExamples: findExamExamples(pattern.canonicalForm),
      frequency: calculatePatternFrequency(pattern.canonicalForm)
    })),
    studyStrategy: generateStrategy(stats, analysisData),
    efficiencyTricks: analysisData.patterns.flatMap(p => p.efficiencyTricks)
  };
  
  return briefing;
}
```

### Pattern Recognition Using Topic Analysis

The topic analysis files provide canonical forms and recognition signals that help students identify which technique to use:

**Example from ibp.json:**

```json
{
  "patterns": [
    {
      "patternName": "Type 1: Polynomial × Exponential",
      "recognitionSignals": [
        "Product of polynomial and e^x",
        "Polynomial degree decreases with each application",
        "Exponential stays constant"
      ],
      "canonicalForm": "∫ x^n e^x dx",
      "efficiencyTricks": [
        "Use tabular method for n ≥ 2",
        "Always choose polynomial as u",
        "Factor out e^x at the end"
      ]
    }
  ]
}
```

This pattern data is displayed in the CODEX briefing alongside database-derived statistics.

---

## Technique Metadata

## Pattern Detection

### Canonical Forms

Questions are normalized to canonical forms to detect patterns:

```typescript
// Original: ∫ x e^x dx
// Canonical: ∫ v1 e^v1 dv1

// Original: ∫ x^2 sin(x) dx
// Canonical: ∫ v1^c1 sin(v1) dv1

// Original: ∫ (3x+2)/(x^2+1) dx
// Canonical: ∫ (c1*v1 + c2)/(v1^2 + c3) dv1
```

### Pattern Matching

```typescript
// Find similar questions
const findSimilarQuestions = (question: Question) => {
  return questions.filter(q => 
    q.canonical_form === question.canonical_form &&
    q.id !== question.id
  );
};

// Example:
// Question: ∫ x e^x dx (2023)
// Similar: ∫ x e^x dx (2021), ∫ 2x e^x dx (2019)
```

---

## Study Strategy Generation

### Algorithm

```typescript
const generateStudyStrategy = (analysis: Analysis) => {
  // 1. Identify high-frequency topics (appear in 60%+ of exams)
  const highFrequency = analysis.topics
    .filter(t => t.frequency >= 0.6)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 3);

  // 2. Identify high-value topics (avg 12+ points)
  const highValue = analysis.topics
    .filter(t => t.avgPoints >= 12)
    .sort((a, b) => b.avgPoints - a.avgPoints)
    .slice(0, 3);

  // 3. Generate recommendation
  const recommendation = `
    Focus on high-frequency sections first (${highFrequency.map(t => t.name).join(', ')}). 
    These appear in ${Math.round(highFrequency[0].frequency * 100)}% of exams. 
    Then tackle high-value topics (${highValue.map(t => t.name).join(', ')}) 
    for maximum point gain.
  `;

  return { highFrequency, highValue, recommendation };
};
```

---

## Frontend Integration

### Analysis Page Component

```typescript
// frontend/src/pages/course/CourseAnalysis.tsx

const CourseAnalysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        // Costs 2 credits
        const data = await apiGet(`/api/courses/calc2/analysis-detailed`);
        setAnalysis(data);
      } catch (error) {
        if (error.status === 402) {
          // Insufficient credits
          navigate('/upgrade');
        }
      } finally {
        setLoading(false);
      }
    };
    loadAnalysis();
  }, []);

  return (
    <div>
      {analysis.chapters.map(chapter => (
        <ChapterCard key={chapter.chapter} chapter={chapter} />
      ))}
    </div>
  );
};
```

### Chapter Card Component

```typescript
// frontend/src/components/analysis/ChapterCard.tsx

const ChapterCard = ({ chapter }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border rounded-lg p-4">
      <div onClick={() => setExpanded(!expanded)}>
        <h3>Chapter {chapter.chapter}: {chapter.name}</h3>
        <p>{chapter.totalQuestions} questions</p>
      </div>
      
      {expanded && (
        <div>
          {chapter.sections.map(section => (
            <SectionCard key={section.section} section={section} />
          ))}
        </div>
      )}
    </div>
  );
};
```

---

## Performance Considerations

### Caching Strategy

```typescript
// Cache analysis results for 24 hours
const CACHE_TTL = 24 * 60 * 60; // seconds

// Store in KV (planned)
await env.CACHE.put(
  `analysis:${courseId}`,
  JSON.stringify(analysis),
  { expirationTtl: CACHE_TTL }
);

// Retrieve from cache
const cached = await env.CACHE.get(`analysis:${courseId}`);
if (cached) return JSON.parse(cached);
```

### Query Optimization

```sql
-- Use indexes for fast lookups
CREATE INDEX idx_questions_course ON questions(course_id);
CREATE INDEX idx_questions_topic ON questions(topic_id);

-- Limit result sets
SELECT * FROM questions WHERE course_id = ? LIMIT 100;

-- Use aggregation instead of fetching all rows
SELECT COUNT(*) FROM questions WHERE course_id = ?;
```

---

## Testing

### Test Data

```typescript
// Create test questions with known patterns
const testQuestions = [
  {
    id: 'test_1',
    topic_id: 'integration_by_parts',
    difficulty: 3,
    source_points: 12,
    canonical_form: 'int_x_exp'
  },
  // ... more test questions
];
```

### Unit Tests

```typescript
describe('Analysis Engine', () => {
  it('calculates frequency correctly', () => {
    const frequency = calculateFrequency(8, 33);
    expect(frequency).toBeCloseTo(0.24);
  });

  it('identifies high-value topics', () => {
    const topics = identifyHighValueTopics(questions);
    expect(topics[0].avgPoints).toBeGreaterThan(12);
  });

  it('generates study strategy', () => {
    const strategy = generateStudyStrategy(analysis);
    expect(strategy.highFrequency).toHaveLength(3);
    expect(strategy.recommendation).toContain('Focus on');
  });
});
```

---

## Future Enhancements

### 1. Machine Learning
- Predict exam difficulty based on historical patterns
- Recommend personalized study paths based on user performance

### 2. Real-Time Updates
- Update analysis as new exams are added
- Track trending topics across semesters

### 3. Comparative Analysis
- Compare user performance to class average
- Identify personal weak areas

### 4. Advanced Filtering
- Filter by professor
- Filter by semester (Fall vs Spring)
- Filter by exam type (midterm vs final)

---

## Related Documentation

- [API_REFERENCE.md](./API_REFERENCE.md) - Analysis API endpoints
- [DATABASE.md](./DATABASE.md) - Question and topic schema
- [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md) - Analysis UI components
- [CREDIT_SYSTEM.md](./CREDIT_SYSTEM.md) - Credit deduction for analysis
