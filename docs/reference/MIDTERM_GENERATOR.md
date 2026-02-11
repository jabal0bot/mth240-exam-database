---
title: "Midterm Generator Documentation"
description: "> **Last Updated:** February 8, 2026  "
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Midterm Generator Documentation

> **Last Updated:** February 8, 2026  
> **Cost:** 2-4 credits (depends on preset)  
> **Status:** Implemented

---

## Overview

The Midterm Generator creates customized practice exams that simulate real midterm conditions. It uses a sophisticated scoring algorithm to select questions based on recency, repetition, coverage, and difficulty.

---

## Features

### 1. Preset Configurations
Three difficulty levels with different question counts and distributions.

### 2. Configurable Weights
Adjust importance of recency, repetition, coverage, and difficulty.

### 3. Section Filtering
Focus on specific textbook sections.

### 4. Technique Filtering
Target specific techniques for practice.

### 5. Difficulty Distribution
Control the mix of easy, medium, and hard questions.

### 6. Realistic Simulation
Mimics actual exam format, length, and point distribution.

---

## Preset Configurations

### Balanced Midterm (2 credits)

```typescript
{
  id: 'balanced',
  name: 'Balanced Midterm',
  description: 'Well-rounded exam covering all topics evenly',
  credits: 2,
  questionCount: 6,
  estimatedTime: 40,
  difficultyDistribution: {
    easy: 0.33,    // 33% easy (difficulty 1-2)
    medium: 0.34,  // 34% medium (difficulty 3)
    hard: 0.33     // 33% hard (difficulty 4-5)
  },
  weights: {
    recency: 0.25,
    repetition: 0.25,
    coverage: 0.25,
    difficulty: 0.25
  }
}
```

**Typical Output:**
- 2 easy questions (difficulty 1-2)
- 2 medium questions (difficulty 3)
- 2 hard questions (difficulty 4-5)
- Total: ~50 points
- Time: 40 minutes

---

### Cram Session (2 credits)

```typescript
{
  id: 'cram',
  name: 'Cram Session',
  description: 'Quick practice with high-frequency questions',
  credits: 2,
  questionCount: 5,
  estimatedTime: 30,
  difficultyDistribution: {
    easy: 0.4,    // 40% easy
    medium: 0.4,  // 40% medium
    hard: 0.2     // 20% hard
  },
  weights: {
    recency: 0.4,
    repetition: 0.3,
    coverage: 0.2,
    difficulty: 0.1
  }
}
```

**Typical Output:**
- 2 easy questions
- 2 medium questions
- 1 hard question
- Total: ~40 points
- Time: 30 minutes

---

### Weakness Targeting (3 credits)

```typescript
{
  id: 'weakness',
  name: 'Weakness Targeting',
  description: 'Focus on difficult topics you struggle with',
  credits: 3,
  questionCount: 7,
  estimatedTime: 50,
  difficultyDistribution: {
    easy: 0.2,    // 20% easy
    medium: 0.3,  // 30% medium
    hard: 0.5     // 50% hard
  },
  weights: {
    recency: 0.2,
    repetition: 0.2,
    coverage: 0.2,
    difficulty: 0.4
  }
}
```

**Typical Output:**
- 1-2 easy questions
- 2 medium questions
- 3-4 hard questions
- Total: ~70 points
- Time: 50 minutes

---

### Technique Mastery (3 credits)

```typescript
{
  id: 'technique',
  name: 'Technique Mastery',
  description: 'Deep dive into specific techniques',
  credits: 3,
  questionCount: 8,
  estimatedTime: 55,
  difficultyDistribution: {
    easy: 0.25,   // 25% easy
    medium: 0.5,  // 50% medium
    hard: 0.25    // 25% hard
  },
  weights: {
    recency: 0.2,
    repetition: 0.4,
    coverage: 0.2,
    difficulty: 0.2
  }
}
```

**Typical Output:**
- 2 easy questions
- 4 medium questions
- 2 hard questions
- Total: ~75 points
- Time: 55 minutes

---

### Exam Simulation (4 credits)

```typescript
{
  id: 'exam',
  name: 'Exam Simulation',
  description: 'Realistic full-length exam experience',
  credits: 4,
  questionCount: 10,
  estimatedTime: 70,
  difficultyDistribution: {
    easy: 0.3,    // 30% easy
    medium: 0.4,  // 40% medium
    hard: 0.3     // 30% hard
  },
  weights: {
    recency: 0.3,
    repetition: 0.2,
    coverage: 0.3,
    difficulty: 0.2
  }
}
```

**Typical Output:**
- 3 easy questions
- 4 medium questions
- 3 hard questions
- Total: ~95 points
- Time: 70 minutes

---

### Comprehensive Review (4 credits)

```typescript
{
  id: 'comprehensive',
  name: 'Comprehensive Review',
  description: 'Exhaustive coverage of all material',
  credits: 4,
  questionCount: 12,
  estimatedTime: 85,
  difficultyDistribution: {
    easy: 0.25,   // 25% easy
    medium: 0.5,  // 50% medium
    hard: 0.25    // 25% hard
  },
  weights: {
    recency: 0.2,
    repetition: 0.2,
    coverage: 0.4,
    difficulty: 0.2
  }
}
```

**Typical Output:**
- 3 easy questions
- 6 medium questions
- 3 hard questions
- Total: ~110 points
- Time: 85 minutes

---

## Scoring Algorithm

### Overview

Each question receives a score based on four weighted factors:

```
Total Score = (recency × W_r) + (repetition × W_rep) + (coverage × W_c) + (difficulty × W_d)
```

Where:
- `W_r` = recency weight (default: 0.3)
- `W_rep` = repetition weight (default: 0.2)
- `W_c` = coverage weight (default: 0.3)
- `W_d` = difficulty weight (default: 0.2)

---

### 1. Recency Score

Prioritizes questions from recent exams.

```typescript
const calculateRecencyScore = (year: number): number => {
  const currentYear = 2025;
  const age = currentYear - year;
  
  // Exponential decay: recent exams score higher
  return Math.exp(-age / 5);
};

// Examples:
// 2025: 1.00 (most recent)
// 2023: 0.67
// 2020: 0.37
// 2015: 0.14 (oldest)
```

**Rationale:** Recent exams better reflect current curriculum and professor preferences.

---

### 2. Repetition Score

Prioritizes questions from patterns that appear frequently.

```typescript
const calculateRepetitionScore = (question: Question): number => {
  // Count how many times this canonical form appears
  const patternCount = questions.filter(q => 
    q.canonical_form === question.canonical_form
  ).length;
  
  // Normalize to 0-1 scale
  const maxPatternCount = Math.max(...allPatternCounts);
  return patternCount / maxPatternCount;
};

// Examples:
// Pattern appears 6 times: 6/8 = 0.75
// Pattern appears 3 times: 3/8 = 0.38
// Pattern appears 1 time: 1/8 = 0.13
```

**Rationale:** Frequently repeated patterns are more likely to appear on future exams.

---

### 3. Coverage Score

Ensures diverse topic coverage across the exam.

```typescript
const calculateCoverageScore = (
  question: Question,
  selectedQuestions: Question[]
): number => {
  // Count how many questions from this topic are already selected
  const topicCount = selectedQuestions.filter(q => 
    q.topic_id === question.topic_id
  ).length;
  
  // Penalize over-representation
  return 1 / (1 + topicCount);
};

// Examples:
// 0 questions from topic: 1.00 (highest priority)
// 1 question from topic: 0.50
// 2 questions from topic: 0.33
// 3 questions from topic: 0.25
```

**Rationale:** Exams typically cover multiple topics, not just one.

---

### 4. Difficulty Score

Matches questions to target difficulty distribution.

```typescript
const calculateDifficultyScore = (
  question: Question,
  targetDifficulty: 'easy' | 'medium' | 'hard',
  selectedQuestions: Question[]
): number => {
  // Map difficulty to category
  const category = 
    question.difficulty <= 2 ? 'easy' :
    question.difficulty === 3 ? 'medium' : 'hard';
  
  // Check if we need more of this difficulty
  const currentCount = selectedQuestions.filter(q => 
    getDifficultyCategory(q) === category
  ).length;
  
  const targetCount = Math.round(
    totalQuestions * difficultyDistribution[category]
  );
  
  // Score higher if we need more of this difficulty
  return category === targetDifficulty && currentCount < targetCount ? 1.0 : 0.5;
};
```

**Rationale:** Maintains desired difficulty distribution (e.g., 30% easy, 50% medium, 20% hard).

---

## Selection Algorithm

### Step-by-Step Process

```typescript
const generateMidterm = (config: MidtermConfig): Midterm => {
  // 1. Filter questions by section/technique (if specified)
  let candidates = questions;
  if (config.sectionFilter) {
    candidates = candidates.filter(q => 
      config.sectionFilter.includes(q.section)
    );
  }
  if (config.techniqueFilter) {
    candidates = candidates.filter(q => 
      q.techniques.some(t => config.techniqueFilter.includes(t))
    );
  }
  
  // 2. Calculate target counts for each difficulty
  const targets = {
    easy: Math.round(config.questionCount * config.difficultyDistribution.easy),
    medium: Math.round(config.questionCount * config.difficultyDistribution.medium),
    hard: Math.round(config.questionCount * config.difficultyDistribution.hard)
  };
  
  // 3. Select questions iteratively
  const selected: Question[] = [];
  const remaining = [...candidates];
  
  while (selected.length < config.questionCount && remaining.length > 0) {
    // Determine which difficulty we need next
    const currentCounts = {
      easy: selected.filter(q => q.difficulty <= 2).length,
      medium: selected.filter(q => q.difficulty === 3).length,
      hard: selected.filter(q => q.difficulty >= 4).length
    };
    
    const targetDifficulty = 
      currentCounts.easy < targets.easy ? 'easy' :
      currentCounts.medium < targets.medium ? 'medium' : 'hard';
    
    // Score all remaining questions
    const scored = remaining.map(q => ({
      question: q,
      score: calculateTotalScore(q, selected, targetDifficulty, config.weights)
    }));
    
    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);
    
    // Select top-scoring question
    const best = scored[0];
    selected.push(best.question);
    remaining.splice(remaining.indexOf(best.question), 1);
  }
  
  return {
    questions: selected,
    totalPoints: selected.reduce((sum, q) => sum + q.source_points, 0),
    estimatedTime: selected.reduce((sum, q) => sum + q.estimated_time, 0),
    difficultyBreakdown: calculateBreakdown(selected)
  };
};
```

---

## API Implementation

### Endpoint: POST /api/midterm/generate

**Request Body:**
```json
{
  "preset": "sample",
  "courseId": "calc2",
  "weights": {
    "recency": 0.3,
    "repetition": 0.2,
    "coverage": 0.3,
    "difficulty": 0.2
  },
  "sectionFilter": ["3.1", "3.2", "3.3"],
  "techniqueFilter": ["integration_by_parts", "trig_substitution"]
}
```

**Response:**
```json
{
  "midterm": {
    "id": "midterm_abc123",
    "preset": "sample",
    "questionCount": 8,
    "totalPoints": 80,
    "estimatedTime": 60,
    "questions": [
      {
        "id": "q_2023_m1_4",
        "question_text": "Evaluate $\\int x e^x \\, dx$",
        "difficulty": 3,
        "points": 12,
        "topic_name": "Integration by Parts",
        "estimated_time": 8
      }
    ],
    "difficultyBreakdown": {
      "easy": 2,
      "medium": 4,
      "hard": 2
    },
    "topicCoverage": [
      { "topic": "Integration by Parts", "count": 3 },
      { "topic": "Trig Substitution", "count": 2 },
      { "topic": "Partial Fractions", "count": 2 },
      { "topic": "Improper Integrals", "count": 1 }
    ]
  },
  "credits_remaining": 1
}
```

---

## Database Queries

### Get Candidate Questions

```sql
SELECT 
  q.*,
  t.name as topic_name,
  e.year,
  e.exam_type
FROM questions q
LEFT JOIN topics t ON q.topic_id = t.id
LEFT JOIN exams e ON q.exam_id = e.id
WHERE q.course_id = ?
  AND (? IS NULL OR q.section IN (?))
  AND (? IS NULL OR q.techniques LIKE ?)
ORDER BY e.year DESC;
```

### Count Pattern Occurrences

```sql
SELECT 
  canonical_form,
  COUNT(*) as occurrence_count
FROM questions
WHERE course_id = ?
GROUP BY canonical_form;
```

---

## Frontend Integration

### Midterm Customizer Component

```typescript
// frontend/src/components/MidtermCustomizer.tsx

const MidtermCustomizer = () => {
  const [preset, setPreset] = useState('sample');
  const [weights, setWeights] = useState({
    recency: 0.3,
    repetition: 0.2,
    coverage: 0.3,
    difficulty: 0.2
  });
  const [sectionFilter, setSectionFilter] = useState([]);
  const [techniqueFilter, setTechniqueFilter] = useState([]);

  const generateMidterm = async () => {
    try {
      const midterm = await apiPost('/api/midterm/generate', {
        preset,
        courseId: 'calc2',
        weights,
        sectionFilter,
        techniqueFilter
      });
      
      // Store in session storage
      sessionStorage.setItem('current_midterm', JSON.stringify(midterm));
      
      // Navigate to first question
      navigate(`/course/calc2/archive/midterm/${preset}`);
    } catch (error) {
      if (error.status === 402) {
        navigate('/upgrade');
      }
    }
  };

  return (
    <div>
      <PresetSelector value={preset} onChange={setPreset} />
      <WeightSliders weights={weights} onChange={setWeights} />
      <SectionFilter selected={sectionFilter} onChange={setSectionFilter} />
      <TechniqueFilter selected={techniqueFilter} onChange={setTechniqueFilter} />
      <Button onClick={generateMidterm}>Generate Midterm</Button>
    </div>
  );
};
```

### Midterm Session Component

```typescript
// frontend/src/pages/course/CourseMidterm.tsx

const CourseMidterm = () => {
  const [midterm, setMidterm] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const stored = sessionStorage.getItem('current_midterm');
    if (stored) {
      setMidterm(JSON.parse(stored));
    }
  }, []);

  const currentQuestion = midterm?.questions[currentIndex];

  return (
    <div>
      <div className="progress">
        Question {currentIndex + 1} of {midterm?.questionCount}
      </div>
      
      <QuestionDisplay question={currentQuestion} />
      
      <div className="navigation">
        <Button 
          onClick={() => setCurrentIndex(i => i - 1)}
          disabled={currentIndex === 0}
        >
          Previous
        </Button>
        <Button 
          onClick={() => setCurrentIndex(i => i + 1)}
          disabled={currentIndex === midterm?.questionCount - 1}
        >
          Next
        </Button>
      </div>
    </div>
  );
};
```

---

## Weight Tuning

### Recommended Configurations

**For Comprehensive Review:**
```json
{
  "recency": 0.2,
  "repetition": 0.3,
  "coverage": 0.4,
  "difficulty": 0.1
}
```
Prioritizes broad topic coverage and common patterns.

**For Recent Exam Prep:**
```json
{
  "recency": 0.5,
  "repetition": 0.2,
  "coverage": 0.2,
  "difficulty": 0.1
}
```
Focuses on most recent exam questions.

**For Weak Area Practice:**
```json
{
  "recency": 0.1,
  "repetition": 0.1,
  "coverage": 0.2,
  "difficulty": 0.6
}
```
Targets specific difficulty level (use with section/technique filters).

---

## Performance Optimization

### Caching

```typescript
// Cache generated midterms for 1 hour
const cacheKey = `midterm:${userId}:${preset}:${hash(config)}`;
const cached = await env.CACHE.get(cacheKey);
if (cached) return JSON.parse(cached);

// Generate and cache
const midterm = generateMidterm(config);
await env.CACHE.put(cacheKey, JSON.stringify(midterm), {
  expirationTtl: 3600
});
```

### Precomputation

```typescript
// Precompute pattern counts on database seed
const patternCounts = {};
for (const question of questions) {
  const form = question.canonical_form;
  patternCounts[form] = (patternCounts[form] || 0) + 1;
}

// Store in database
await db.prepare(`
  UPDATE questions 
  SET pattern_count = ? 
  WHERE canonical_form = ?
`).bind(patternCounts[form], form).run();
```

---

## Testing

### Unit Tests

```typescript
describe('Midterm Generator', () => {
  it('generates correct number of questions', () => {
    const midterm = generateMidterm({ questionCount: 8, ... });
    expect(midterm.questions).toHaveLength(8);
  });

  it('respects difficulty distribution', () => {
    const midterm = generateMidterm({
      questionCount: 10,
      difficultyDistribution: { easy: 0.3, medium: 0.5, hard: 0.2 }
    });
    
    const easy = midterm.questions.filter(q => q.difficulty <= 2).length;
    const medium = midterm.questions.filter(q => q.difficulty === 3).length;
    const hard = midterm.questions.filter(q => q.difficulty >= 4).length;
    
    expect(easy).toBeCloseTo(3, 1);
    expect(medium).toBeCloseTo(5, 1);
    expect(hard).toBeCloseTo(2, 1);
  });

  it('applies section filter correctly', () => {
    const midterm = generateMidterm({
      sectionFilter: ['3.1', '3.2']
    });
    
    midterm.questions.forEach(q => {
      expect(['3.1', '3.2']).toContain(q.section);
    });
  });

  it('calculates scores correctly', () => {
    const score = calculateTotalScore(question, [], 'medium', {
      recency: 0.3,
      repetition: 0.2,
      coverage: 0.3,
      difficulty: 0.2
    });
    
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});
```

---

## Future Enhancements

### 1. Adaptive Difficulty
Adjust difficulty based on user performance history.

### 2. Time-Based Mode
Generate exams that fit specific time constraints (30 min, 45 min, 60 min).

### 3. Professor-Specific
Filter questions by professor to match their style.

### 4. Custom Presets
Allow users to save custom weight configurations.

### 5. Collaborative Midterms
Generate group study exams with shared results.

### 6. Performance Analytics
Track which question types users struggle with most.

---

## Related Documentation

- [API_REFERENCE.md](./API_REFERENCE.md) - Midterm generation API
- [DATABASE.md](./DATABASE.md) - Question schema
- [ANALYSIS_ENGINE.md](./ANALYSIS_ENGINE.md) - Pattern detection
- [CREDIT_SYSTEM.md](./CREDIT_SYSTEM.md) - Credit costs
- [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md) - Midterm UI components
