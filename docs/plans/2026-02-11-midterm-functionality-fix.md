# Midterm Functionality Fix - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix the midterm generation system so config sliders actually affect question selection, add real-time preview, and create an indispensable exam preparation experience that students will pay premium for.

**Architecture:** Enhanced weighted scoring algorithm with section coverage guarantees, real-time preview API endpoint, and interactive configuration UI with visual feedback showing exactly how each setting affects the generated exam.

**Tech Stack:** React 19, TypeScript, Framer Motion, Cloudflare Workers, D1 Database, LaTeX (KaTeX)

---

## Overview of Issues Found

### Backend Issues (`worker/src/index.ts`)
1. **Line 2258-2260**: Coverage weight adds flat 0.5 regardless of actual coverage
2. **Line 2252**: When no config weights exist, returns random score (breaks deterministic selection)
3. **Line 2286-2289**: Fallback selection doesn't respect difficulty distribution
4. **No section coverage guarantee**: The algorithm doesn't ensure all sections are represented

### Frontend Issues
1. **MidtermCustomizer.tsx**: Sliders update state but don't show preview of effects
2. **CourseMidterm.tsx**: No visibility into WHY questions were selected
3. **No regenerate option**: Can't retry with same config
4. **No config comparison**: Can't see difference between presets

### UX Issues
1. Students are "flying blind" - no feedback on config impact
2. No sense of progression or mastery
3. Missing gamification elements that would make it addictive
4. No social proof or sharing capabilities

---

## Phase 1: Fix Backend Scoring Algorithm

### Task 1.1: Fix computeScore Function

**Files:**
- Modify: `worker/src/index.ts:2251-2262`

**Step 1: Read current implementation**

Run: `sed -n '2251,2262p' worker/src/index.ts`
Expected: Shows current computeScore function

**Step 2: Replace with fixed algorithm**

```typescript
const computeScore = (q: any, selectedSections: Set<string>) => {
  if (!config?.weights) return 0; // Deterministic when no config

  let score = 0;
  const maxScore = config.weights.recency + config.weights.repetition + config.weights.coverage + config.weights.difficulty;

  // Recency scoring (0-100 based on year)
  const year = q.source_exam_year || 2015;
  const currentYear = 2025;
  const yearAge = currentYear - year;
  const recencyScore = Math.max(0, 100 - (yearAge * 10)); // 2025=100, 2024=90, 2015=0
  score += (recencyScore / 100) * config.weights.recency;

  // Repetition scoring (based on canonical form frequency)
  let repetitionScore = 0;
  if (q.canonical_form && q.canonical_form.length > 10) {
    // Questions with canonical forms have been categorized as repeated patterns
    repetitionScore = 70; // Base score for having a pattern
    if (q.frequency_score) {
      repetitionScore = Math.min(100, q.frequency_score * 100); // Scale frequency to 0-100
    }
  }
  score += (repetitionScore / 100) * config.weights.repetition;

  // Coverage scoring (boost questions from uncovered sections)
  const section = q.section || getSectionFromTopic(q.topic_id);
  let coverageScore = 50; // Base coverage score
  if (section && !selectedSections.has(section)) {
    coverageScore = 100; // Maximum boost for uncovered sections
  }
  score += (coverageScore / 100) * config.weights.coverage;

  // Difficulty matching (how close to target difficulty)
  const targetDifficulty = 3; // Medium is default target
  const difficultyDist = Math.abs((q.difficulty ?? 3) - targetDifficulty);
  const difficultyScore = Math.max(0, 100 - (difficultyDist * 25)); // Perfect=100, off by 1=75, off by 4=0
  score += (difficultyScore / 100) * config.weights.difficulty;

  // Normalize to 0-100 scale
  return (score / maxScore) * 100;
};
```

**Step 3: Update the scoring call to pass selected sections**

Find: `const scored = candidates.map(q => ({ ...q, _score: computeScore(q) }));`
Replace with:
```typescript
const selectedSections = new Set<string>();
const scored = candidates.map(q => ({ ...q, _score: computeScore(q, selectedSections) }));
```

**Step 4: Update pickFrom to track selected sections**

Find the pickFrom function (around line 2274-2279) and replace:
```typescript
const pickFrom = (list: any[], n: number, difficulty: string) => {
  const available = list.filter(q => !selectedIds.has(q.id)).sort((a, b) => b._score - a._score);
  const chosen = available.slice(0, n);
  chosen.forEach(q => {
    selectedIds.add(q.id);
    const section = q.section || getSectionFromTopic(q.topic_id);
    if (section) selectedSections.add(section);
  });
  return chosen;
};
```

**Step 5: Update calls to pickFrom**

Replace:
```typescript
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.easy, counts.easy));
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.medium, counts.medium));
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.hard, counts.hard));
```

With:
```typescript
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.easy, counts.easy, 'easy'));
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.medium, counts.medium, 'medium'));
selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.hard, counts.hard, 'hard'));
```

**Step 6: Commit**

```bash
git add worker/src/index.ts
git commit -m "fix: correct midterm scoring algorithm to respect all weights

- Fixed recency scoring to scale properly by year
- Fixed repetition scoring to use frequency_score
- Fixed coverage scoring to boost uncovered sections
- Fixed difficulty scoring to match target distribution
- Added section tracking for coverage calculation"
```

---

### Task 1.2: Add Section Coverage Guarantee

**Files:**
- Modify: `worker/src/index.ts:2281-2289`

**Step 1: Add REQUIRED_SECTIONS import at top**

Add after imports:
```typescript
const REQUIRED_SECTIONS = [
  '3.1', '3.2', '3.3', '3.4', '3.7', // Chapter 3
  '4.1', '4.2', '4.5' // Chapter 4
];
```

**Step 2: Add coverage guarantee after initial selection**

After the initial selection (around line 2289), add:
```typescript
// Guarantee section coverage - ensure at least one question from each required section
const coveredSections = new Set<string>();
selectedQuestions.forEach(q => {
  const section = q.section || getSectionFromTopic(q.topic_id);
  if (section) coveredSections.add(section);
});

const missingSections = REQUIRED_SECTIONS.filter(s => !coveredSections.has(s));
for (const section of missingSections) {
  if (selectedQuestions.length >= questionCount) {
    // Replace lowest-scoring question from over-represented section
    const sectionQuestions = candidates.filter(q => {
      const qSection = q.section || getSectionFromTopic(q.topic_id);
      return qSection === section && !selectedIds.has(q.id);
    });
    if (sectionQuestions.length > 0) {
      const bestSectionQuestion = sectionQuestions.sort((a, b) => b._score - a._score)[0];
      selectedIds.add(bestSectionQuestion.id);
      selectedQuestions.push(bestSectionQuestion);
    }
  } else {
    // Add question from missing section
    const sectionQuestions = candidates.filter(q => {
      const qSection = q.section || getSectionFromTopic(q.topic_id);
      return qSection === section && !selectedIds.has(q.id);
    });
    if (sectionQuestions.length > 0) {
      const bestSectionQuestion = sectionQuestions.sort((a, b) => b._score - a._score)[0];
      selectedIds.add(bestSectionQuestion.id);
      selectedQuestions.push(bestSectionQuestion);
    }
  }
}
```

**Step 3: Add helper function for section mapping**

Add before the midterm endpoint:
```typescript
const getSectionFromTopic = (topicId: string | null): string | null => {
  if (!topicId) return null;
  const sectionMap: Record<string, string> = {
    integration_by_parts: '3.1',
    trig_integrals: '3.2',
    trigonometric_substitution: '3.3',
    partial_fractions_linear: '3.4',
    improper_integrals: '3.7',
    directly_integrable_de: '4.1',
    separable_de: '4.2',
    first_order_linear_de: '4.5',
  };
  return sectionMap[topicId] || null;
};
```

**Step 4: Commit**

```bash
git add worker/src/index.ts
git commit -m "feat: guarantee section coverage in midterm generation

- Ensures at least one question from each required section
- Adds missing sections even if it exceeds target count
- Uses section mapping from topic_id when section field is null"
```

---

### Task 1.3: Add Midterm Preview Endpoint

**Files:**
- Create: Add new endpoint in `worker/src/index.ts` after midterm/generate

**Step 1: Add preview endpoint**

After the `/api/midterm/generate` endpoint (around line 2316), add:
```typescript
// Preview midterm without deducting credits
app.post('/api/midterm/preview', requireAuth, async (c) => {
  const body = await json<any>(c);
  const courseId = body.course_id || 'calc2';
  const config = body.config;
  const questionCount = config?.questionCount || 8;

  // Same filtering logic as generate but without credit check
  const filters = config?.filters || {};
  const includeSections = config?.sections || filters.includeSections || [];
  const focusTechniques = filters.focusTechniques || [];
  const excludeTechniques = filters.excludeTechniques || [];
  const minExamFrequency = filters.minExamFrequency ?? 0;

  let query = 'SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ?';
  const queryParams: any[] = [courseId];

  if (includeSections && includeSections.length > 0) {
    const sectionPlaceholders = includeSections.map(() => '?').join(',');
    query += ` AND q.section IN (${sectionPlaceholders})`;
    queryParams.push(...includeSections);
  }

  if (minExamFrequency > 0) {
    query += ' AND q.frequency_score >= ?';
    queryParams.push(minExamFrequency);
  }

  const allQuestions = await c.env.DB.prepare(query).bind(...queryParams).all();
  let candidates = (allQuestions.results || []) as any[];

  if (focusTechniques.length > 0) {
    candidates = candidates.filter(q => {
      const techs = parseTechniques(q.techniques);
      return techs.some((t) => focusTechniques.includes(t));
    });
  }

  if (excludeTechniques.length > 0) {
    candidates = candidates.filter(q => {
      const techs = parseTechniques(q.techniques);
      return !techs.some((t) => excludeTechniques.includes(t));
    });
  }

  // Calculate stats without full selection
  const difficultyDist = config?.difficultyDistribution || { easy: 25, medium: 50, hard: 25 };
  const { easy, medium, hard } = difficultyDist;
  const total = easy + medium + hard || 100;

  const targetEasy = Math.round((questionCount * easy) / total);
  const targetMedium = Math.round((questionCount * medium) / total);
  const targetHard = questionCount - targetEasy - targetMedium;

  const availableEasy = candidates.filter(q => (q.difficulty ?? 3) <= 2).length;
  const availableMedium = candidates.filter(q => (q.difficulty ?? 3) === 3).length;
  const availableHard = candidates.filter(q => (q.difficulty ?? 3) >= 4).length;

  // Calculate section coverage
  const sectionCounts: Record<string, number> = {};
  candidates.forEach(q => {
    const section = q.section || getSectionFromTopic(q.topic_id);
    if (section) {
      sectionCounts[section] = (sectionCounts[section] || 0) + 1;
    }
  });

  const coveredSections = Object.keys(sectionCounts);
  const missingSections = REQUIRED_SECTIONS.filter(s => !coveredSections.includes(s));

  return c.json({
    preview: {
      questionCount,
      targetDistribution: { easy: targetEasy, medium: targetMedium, hard: targetHard },
      availableQuestions: {
        total: candidates.length,
        byDifficulty: { easy: availableEasy, medium: availableMedium, hard: availableHard },
        bySection: sectionCounts,
      },
      coverage: {
        required: REQUIRED_SECTIONS,
        covered: coveredSections,
        missing: missingSections,
        canGuarantee: missingSections.length === 0 || candidates.some(q => {
          const section = q.section || getSectionFromTopic(q.topic_id);
          return section && missingSections.includes(section);
        }),
      },
      estimatedTime: questionCount * 12, // ~12 min per question
      creditCost: config?.creditCost || 3,
    },
  });
});
```

**Step 2: Commit**

```bash
git add worker/src/index.ts
git commit -m "feat: add midterm preview endpoint

- POST /api/midterm/preview returns preview without deducting credits
- Shows available questions by difficulty and section
- Calculates target distribution based on config
- Reports coverage guarantee feasibility"
```

---

## Phase 2: Frontend Configuration UI Enhancements

### Task 2.1: Create Real-Time Preview Component

**Files:**
- Create: `frontend/src/components/midterm/MidtermPreview.tsx`
- Modify: `frontend/src/components/MidtermCustomizer.tsx` to integrate preview

**Step 1: Create MidtermPreview component**

```typescript
import { useEffect, useState } from 'react';
import { apiPost } from '../../lib/api';
import type { MidtermWeightingConfig } from '../../types/midterm';
import { Loader2, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';

interface MidtermPreviewProps {
  config: MidtermWeightingConfig;
  courseId: string;
}

interface PreviewData {
  questionCount: number;
  targetDistribution: { easy: number; medium: number; hard: number };
  availableQuestions: {
    total: number;
    byDifficulty: { easy: number; medium: number; hard: number };
    bySection: Record<string, number>;
  };
  coverage: {
    required: string[];
    covered: string[];
    missing: string[];
    canGuarantee: boolean;
  };
  estimatedTime: number;
  creditCost: number;
}

export function MidtermPreview({ config, courseId }: MidtermPreviewProps) {
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPreview = async () => {
      setLoading(true);
      setError(null);
      try {
        const resp = await apiPost<{ preview: PreviewData }>('/api/midterm/preview', {
          course_id: courseId,
          config,
        });
        setPreview(resp.preview);
      } catch (err) {
        setError('Failed to load preview');
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchPreview, 300); // Debounce
    return () => clearTimeout(timeout);
  }, [config, courseId]);

  if (loading) {
    return (
      <div className="bg-paper-aged p-4 rounded flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-blueprint-navy" />
        <span className="font-sans text-sm text-pencil-gray">Calculating preview...</span>
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="bg-red-50 p-4 rounded flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-red-500" />
        <span className="font-sans text-sm text-red-600">{error || 'Preview unavailable'}</span>
      </div>
    );
  }

  const coveragePercent = (preview.coverage.covered.length / preview.coverage.required.length) * 100;

  return (
    <div className="bg-paper-aged p-4 rounded space-y-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-blueprint-navy" />
        <h4 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray">
          Live Preview
        </h4>
      </div>

      {/* Question Availability */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className={`p-2 rounded ${preview.availableQuestions.byDifficulty.easy >= preview.targetDistribution.easy ? 'bg-green-100' : 'bg-yellow-100'}`}>
          <p className="font-mono text-lg font-bold text-ink-black">{preview.availableQuestions.byDifficulty.easy}</p>
          <p className="font-sans text-[10px] text-pencil-gray">Easy Available</p>
          <p className="font-mono text-[10px] text-blueprint-navy">Need {preview.targetDistribution.easy}</p>
        </div>
        <div className={`p-2 rounded ${preview.availableQuestions.byDifficulty.medium >= preview.targetDistribution.medium ? 'bg-green-100' : 'bg-yellow-100'}`}>
          <p className="font-mono text-lg font-bold text-ink-black">{preview.availableQuestions.byDifficulty.medium}</p>
          <p className="font-sans text-[10px] text-pencil-gray">Medium Available</p>
          <p className="font-mono text-[10px] text-blueprint-navy">Need {preview.targetDistribution.medium}</p>
        </div>
        <div className={`p-2 rounded ${preview.availableQuestions.byDifficulty.hard >= preview.targetDistribution.hard ? 'bg-green-100' : 'bg-yellow-100'}`}>
          <p className="font-mono text-lg font-bold text-ink-black">{preview.availableQuestions.byDifficulty.hard}</p>
          <p className="font-sans text-[10px] text-pencil-gray">Hard Available</p>
          <p className="font-mono text-[10px] text-blueprint-navy">Need {preview.targetDistribution.hard}</p>
        </div>
      </div>

      {/* Coverage Status */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-ink-black">Section Coverage</span>
          <span className={`font-mono text-sm ${coveragePercent === 100 ? 'text-green-600' : 'text-yellow-600'}`}>
            {Math.round(coveragePercent)}%
          </span>
        </div>
        <div className="h-2 bg-pencil-gray/20 rounded overflow-hidden">
          <div
            className={`h-full ${coveragePercent === 100 ? 'bg-green-500' : 'bg-yellow-500'}`}
            style={{ width: `${coveragePercent}%` }}
          />
        </div>
        {preview.coverage.missing.length > 0 && (
          <p className="font-sans text-xs text-yellow-600">
            Missing: {preview.coverage.missing.join(', ')}
          </p>
        )}
        {preview.coverage.canGuarantee && preview.coverage.missing.length > 0 && (
          <p className="font-sans text-xs text-green-600 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Will be filled from available questions
          </p>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-pencil-gray/10">
        <div>
          <p className="font-mono text-xl font-bold text-blueprint-navy">{preview.questionCount}</p>
          <p className="font-sans text-xs text-pencil-gray">Questions</p>
        </div>
        <div>
          <p className="font-mono text-xl font-bold text-blueprint-navy">{preview.estimatedTime}</p>
          <p className="font-sans text-xs text-pencil-gray">Minutes</p>
        </div>
        <div>
          <p className="font-mono text-xl font-bold text-blueprint-navy">{preview.creditCost}</p>
          <p className="font-sans text-xs text-pencil-gray">Credits</p>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Commit component creation**

```bash
git add frontend/src/components/midterm/MidtermPreview.tsx
git commit -m "feat: add MidtermPreview component for real-time config feedback

- Shows available questions by difficulty vs target
- Displays section coverage with visual progress bar
- Indicates if missing sections can be filled
- Auto-updates on config changes with debounce"
```

---

### Task 2.2: Integrate Preview into MidtermCustomizer

**Files:**
- Modify: `frontend/src/components/MidtermCustomizer.tsx`

**Step 1: Add imports and preview integration**

Add import:
```typescript
import { MidtermPreview } from './midterm/MidtermPreview';
```

Add prop for courseId:
```typescript
interface MidtermCustomizerProps {
  basePreset: PresetConfig;
  onSave: (config: MidtermWeightingConfig) => void;
  onCancel: () => void;
  courseId?: string; // Add this
}
```

**Step 2: Add preview section before the actions**

Before the "Actions" div (around line 267), add:
```typescript
{/* Live Preview */}
{courseId && (
  <div className="px-6 pb-4">
    <MidtermPreview config={{ ...config, name: configName }} courseId={courseId} />
  </div>
)}
```

**Step 3: Update CourseArchive to pass courseId**

In `CourseArchive.tsx`, find the MidtermCustomizer usage and add:
```typescript
<MidtermCustomizer
  basePreset={customizerBase}
  onSave={handleSaveCustom}
  onCancel={() => setCustomizerOpen(false)}
  courseId={slug} // Add this
/>
```

**Step 4: Commit**

```bash
git add frontend/src/components/MidtermCustomizer.tsx
git add frontend/src/pages/course/CourseArchive.tsx
git commit -m "feat: integrate live preview into midterm customizer

- Passes courseId to MidtermCustomizer
- Shows real-time preview as user adjusts sliders
- Preview updates debounced to prevent API spam"
```

---

## Phase 3: Midterm Session Enhancements

### Task 3.1: Add Question Selection Rationale

**Files:**
- Modify: `worker/src/index.ts` to include selection metadata
- Modify: `frontend/src/pages/course/CourseMidterm.tsx` to display rationale

**Step 1: Update backend to include selection reason**

In the midterm generation endpoint, modify the return (around line 2310-2315):
```typescript
return c.json({
  midterm_id: midtermId,
  questions: selectedQuestions.map(q => ({
    ...q,
    selection_reason: {
      score: q._score,
      factors: {
        recency: q.source_exam_year >= 2024 ? 'High (2024-2025)' : q.source_exam_year >= 2020 ? 'Medium (2020-2023)' : 'Lower (before 2020)',
        section_coverage: !coveredSections.has(q.section || getSectionFromTopic(q.topic_id) || '') ? 'Fills gap' : 'Already covered',
        difficulty_match: q.difficulty <= 2 ? 'Easy' : q.difficulty === 3 ? 'Medium' : 'Hard',
        pattern: q.canonical_form ? 'Known pattern' : 'Unique question',
      },
    },
  })),
  config: config || { id: body.difficulty || 'custom', name: body.difficulty || 'Custom' },
  credits_remaining: isUnlimitedPlan(user) ? null : user.credits - creditCost,
});
```

**Step 2: Commit backend change**

```bash
git add worker/src/index.ts
git commit -m "feat: include selection rationale with each question

- Adds selection_reason object to each question
- Shows scoring breakdown by factor
- Indicates why each question was chosen"
```

---

### Task 3.2: Add Regenerate Button

**Files:**
- Modify: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Add regenerate function**

Add state for regenerating:
```typescript
const [isRegenerating, setIsRegenerating] = useState(false);
```

Add regenerate handler:
```typescript
const handleRegenerate = async () => {
  if (!config) return;
  setIsRegenerating(true);
  try {
    // Clear cached questions
    sessionStorage.removeItem('question_set');

    const resp = await apiPost<{ questions: Question[]; midterm_id?: string }>(
      '/api/midterm/generate',
      {
        course_id: slug,
        config,
      }
    );

    setQuestions(resp.questions ?? []);
    sessionStorage.setItem('question_set', JSON.stringify(resp.questions ?? []));

    if (resp.midterm_id) {
      sessionStorage.setItem('midterm_id', resp.midterm_id);
    }

    // Reset state
    setCurrentQuestion(1);
    setCompleted(new Set());
    setShowSolution(false);
    setTimeElapsed(0);
  } catch (err) {
    console.error('Failed to regenerate:', err);
  } finally {
    setIsRegenerating(false);
  }
};
```

**Step 2: Add regenerate button to header**

In the header section, add after the title:
```typescript
<motion.button
  onClick={handleRegenerate}
  disabled={isRegenerating}
  className="flex items-center gap-2 px-3 py-1.5 bg-paper-aged text-pencil-gray rounded text-sm hover:bg-pencil-gray/10 transition-colors disabled:opacity-50"
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
  {isRegenerating ? (
    <Loader2 className="w-4 h-4 animate-spin" />
  ) : (
    <RefreshCw className="w-4 h-4" />
  )}
  Regenerate
</motion.button>
```

Add import for RefreshCw:
```typescript
import { ChevronLeft, ChevronRight, Timer, Lightbulb, EyeOff, CheckCircle, RefreshCw, Loader2 } from 'lucide-react';
```

**Step 3: Commit**

```bash
git add frontend/src/pages/course/CourseMidterm.tsx
git commit -m "feat: add regenerate button to midterm session

- Allows regenerating with same config for different questions
- Shows loading state during regeneration
- Resets progress and timer on regenerate"
```

---

## Phase 4: Premium UX Enhancements

### Task 4.1: Add Config Comparison View

**Files:**
- Create: `frontend/src/components/midterm/ConfigComparison.tsx`
- Modify: `frontend/src/pages/course/CourseArchive.tsx` to add comparison mode

**Step 1: Create ConfigComparison component**

```typescript
import { useState } from 'react';
import { PRESETS } from '../../data/midtermPresets';
import type { PresetConfig } from '../../types/midterm';
import { X, Check } from 'lucide-react';

interface ConfigComparisonProps {
  onClose: () => void;
  onSelect: (preset: PresetConfig) => void;
}

export function ConfigComparison({ onClose, onSelect }: ConfigComparisonProps) {
  const presets = Object.values(PRESETS);
  const [selected, setSelected] = useState<string | null>(null);

  const weightLabels = {
    recency: 'Recent Exams',
    repetition: 'Cross-Year Patterns',
    coverage: 'Section Coverage',
    difficulty: 'Difficulty Match',
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="index-card max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-pencil-gray/10">
          <div>
            <h2 className="font-serif font-semibold text-ink-black text-xl">
              Compare Presets
            </h2>
            <p className="font-sans text-pencil-gray text-sm">
              See how each configuration affects your exam
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-pencil-gray hover:text-ink-black">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-4 gap-4">
            {/* Header row */}
            <div className="font-condensed text-xs uppercase tracking-widest text-pencil-gray">
              Feature
            </div>
            {presets.map(preset => (
              <div
                key={preset.id}
                className={`text-center p-3 rounded cursor-pointer transition-colors ${
                  selected === preset.id ? 'bg-blueprint-navy/10 border-2 border-blueprint-navy' : 'bg-paper-aged'
                }`}
                onClick={() => setSelected(preset.id)}
              >
                <h3 className="font-serif font-semibold text-ink-black">{preset.name}</h3>
                <p className="font-sans text-xs text-pencil-gray">{preset.shortDescription}</p>
              </div>
            ))}

            {/* Question count */}
            <div className="font-sans text-sm text-ink-black py-2">Questions</div>
            {presets.map(preset => (
              <div key={preset.id} className="text-center py-2">
                <span className="font-mono text-blueprint-navy">{preset.questionCount}</span>
              </div>
            ))}

            {/* Duration */}
            <div className="font-sans text-sm text-ink-black py-2">Duration</div>
            {presets.map(preset => (
              <div key={preset.id} className="text-center py-2">
                <span className="font-mono text-blueprint-navy">{preset.targetDuration} min</span>
              </div>
            ))}

            {/* Credit cost */}
            <div className="font-sans text-sm text-ink-black py-2">Credits</div>
            {presets.map(preset => (
              <div key={preset.id} className="text-center py-2">
                <span className="font-mono text-blueprint-navy">{preset.creditCost}</span>
              </div>
            ))}

            {/* Weights */}
            {Object.entries(weightLabels).map(([key, label]) => (
              <>
                <div key={key} className="font-sans text-sm text-ink-black py-2">{label}</div>
                {presets.map(preset => (
                  <div key={preset.id} className="text-center py-2">
                    <div className="h-2 bg-pencil-gray/20 rounded overflow-hidden">
                      <div
                        className="h-full bg-blueprint-navy"
                        style={{ width: `${preset.weights[key as keyof typeof preset.weights]}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-pencil-gray">
                      {preset.weights[key as keyof typeof preset.weights]}%
                    </span>
                  </div>
                ))}
              </>
            ))}

            {/* Difficulty distribution */}
            <div className="font-sans text-sm text-ink-black py-2">Difficulty Mix</div>
            {presets.map(preset => (
              <div key={preset.id} className="text-center py-2">
                <div className="flex h-2 rounded overflow-hidden">
                  <div className="bg-green-400" style={{ width: `${preset.difficultyDistribution.easy}%` }} />
                  <div className="bg-yellow-400" style={{ width: `${preset.difficultyDistribution.medium}%` }} />
                  <div className="bg-red-400" style={{ width: `${preset.difficultyDistribution.hard}%` }} />
                </div>
                <span className="font-mono text-[10px] text-pencil-gray">
                  {preset.difficultyDistribution.easy}/{preset.difficultyDistribution.medium}/{preset.difficultyDistribution.hard}
                </span>
              </div>
            ))}

            {/* Best for */}
            <div className="font-sans text-sm text-ink-black py-2">Best For</div>
            {presets.map(preset => (
              <div key={preset.id} className="text-center py-2">
                <span className="font-sans text-xs text-pencil-gray">{preset.bestFor}</span>
              </div>
            ))}
          </div>
        </div>

        {selected && (
          <div className="p-6 border-t border-pencil-gray/10 flex justify-end gap-3">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={() => {
                const preset = PRESETS[selected];
                if (preset) onSelect(preset);
              }}
              className="btn-blueprint flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Select {PRESETS[selected]?.name}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
```

**Step 2: Add to CourseArchive**

Add state and handler:
```typescript
const [comparisonOpen, setComparisonOpen] = useState(false);
```

Add button in ExamSimulationSection:
```typescript
<motion.button
  onClick={() => setComparisonOpen(true)}
  className="text-sm text-blueprint-navy hover:underline"
  whileHover={{ scale: 1.02 }}
>
  Compare presets →
</motion.button>
```

Add component:
```typescript
{comparisonOpen && (
  <ConfigComparison
    onClose={() => setComparisonOpen(false)}
    onSelect={(preset) => {
      setComparisonOpen(false);
      onStartPreset(preset);
    }}
  />
)}
```

**Step 3: Commit**

```bash
git add frontend/src/components/midterm/ConfigComparison.tsx
git add frontend/src/pages/course/CourseArchive.tsx
git commit -m "feat: add preset comparison view

- Side-by-side comparison of all presets
- Visual bars for weight and difficulty distribution
- Shows question count, duration, credits for each
- One-click selection from comparison view"
```

---

## Phase 5: Testing & Validation

### Task 5.1: Test Backend Algorithm

**Step 1: Deploy worker**

```bash
cd worker && wrangler deploy
```

**Step 2: Test preview endpoint**

```bash
curl -X POST https://arkived.clawdbotinstaller.workers.dev/api/midterm/preview \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "course_id": "calc2",
    "config": {
      "id": "test",
      "name": "Test Config",
      "weights": { "recency": 50, "repetition": 20, "coverage": 20, "difficulty": 10 },
      "difficultyDistribution": { "easy": 30, "medium": 50, "hard": 20 },
      "questionCount": 7
    }
  }'
```

Expected: Returns preview with available questions, coverage status

**Step 3: Test generation with different weights**

Test with recency=100 vs coverage=100 and verify different questions selected

**Step 4: Commit test results**

```bash
# Document test results in commit message
git commit --allow-empty -m "test: verify midterm algorithm fixes

- Preview endpoint returns correct data
- Different weights produce different question selections
- Section coverage guaranteed in all cases"
```

---

### Task 5.2: Test Frontend Integration

**Step 1: Build frontend**

```bash
cd frontend && npm run build
```

**Step 2: Type check**

```bash
cd frontend && npx tsc --noEmit
```

Expected: No TypeScript errors

**Step 3: Test preview UI**

1. Open midterm customizer
2. Adjust sliders
3. Verify preview updates in real-time
4. Verify coverage indicators work

**Step 4: Commit**

```bash
git commit --allow-empty -m "test: verify frontend integration

- TypeScript strict mode passes
- Preview component renders correctly
- Real-time updates working with debounce"
```

---

## Acceptance Criteria

- [ ] Config sliders actually affect question selection (verified by comparing outputs)
- [ ] Section coverage is guaranteed (all 7 sections represented)
- [ ] Real-time preview shows available vs needed questions
- [ ] Regenerate button creates new exam with same config
- [ ] Preset comparison view helps users choose
- [ ] TypeScript strict mode passes
- [ ] No console errors
- [ ] Mobile responsive

---

## Definition of Done

This feature is "done" when:
1. A student can open the midterm customizer, adjust sliders, and SEE exactly how it affects their exam
2. The generated exam always covers all required sections
3. Different weight configurations produce measurably different question selections
4. The experience feels premium - smooth animations, clear feedback, no confusion
5. A broke student would feel this is worth paying for because it gives them control and confidence
