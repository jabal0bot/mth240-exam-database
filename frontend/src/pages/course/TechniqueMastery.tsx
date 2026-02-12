/**
 * TechniqueMastery Page (Redesigned)
 *
 * 4-phase gated learning flow:
 * 1. RECOGNIZE - Learn visual patterns through flashcards and spot-it game
 * 2. UNDERSTAND - Master algorithm with proactive error guidance
 * 3. MASTER - Practice 5 progressive problems with unlock gating
 * 4. CERTIFIED - Celebrate with animated stamp and stats
 */

import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TechniqueMasteryContainer } from '../../components/technique-mastery';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';
import type { TechniqueContent, TechniqueProgress } from '../../types/technique';
import {
  loadTechniqueContent,
  getTechniqueProgress,
  saveTechniqueProgress,
  type TechniqueId,
} from '../../data/techniques';

// =============================================================================
// DATA TRANSFORMATION HELPERS
// =============================================================================

/**
 * Transform existing TechniqueContent to new format for TechniqueMasteryContainer
 */
function transformContentToNewFormat(content: TechniqueContent) {
  // Transform flashcards from visual signals
  const flashcards = content.recognition.visualSignals.slice(0, 5).map((signal, i) => ({
    id: `flash-${i}`,
    front: signal,
    back: content.recognition.verbalTriggers[i] || `Look for this pattern to identify ${content.displayName}`,
  }));

  // Transform spot-it items from visual signals and non-examples
  const spotItItems = [
    ...content.recognition.visualSignals.slice(0, 3).map((signal, i) => ({
      id: `spot-yes-${i}`,
      latex: signal,
      isMatch: true,
    })),
    ...content.recognition.nonExamples.slice(0, 3).map((example, i) => ({
      id: `spot-no-${i}`,
      latex: example,
      isMatch: false,
    })),
  ].sort(() => Math.random() - 0.5); // Shuffle

  // Transform recognition quiz from drill questions
  const recognitionQuiz = content.drillSets.recognitionDrill.questions.slice(0, 3).map((q, i) => ({
    id: `quiz-${i}`,
    question: `Which technique should you use for: $${q.integral}$?`,
    options: q.options,
    correctIndex: q.correctAnswer,
    explanation: q.explanation,
  }));

  // Transform algorithm steps
  const algorithmSteps = content.algorithm.steps.map((step) => ({
    id: step.stepNumber,
    title: `Step ${step.stepNumber}`,
    instruction: step.instruction,
    latexContent: step.stepNumber === 1 ? content.cheatSheet.formula : undefined,
    commonError: {
      title: step.pitfall ? 'Common Mistake' : 'Watch Out',
      description: step.pitfall || 'Be careful with signs and coefficients',
      latexExample: content.commonErrors[step.stepNumber - 1]?.example,
    },
    verification: step.check,
  }));

  // Transform comprehension questions from self-check questions
  const comprehensionQuiz = content.masteryCriteria.selfCheckQuestions.slice(0, 3).map((q, i) => ({
    id: `comp-${i}`,
    question: q,
    options: [
      'Yes, this is correct',
      'No, I need to review',
      "I'm not sure",
    ],
    correctIndex: 0,
    explanation: 'Review the algorithm steps if unsure.',
    insight: content.cheatSheet.oneLiner,
  }));

  // Transform practice problems from worked examples and drills
  const practiceProblems = [
    ...content.workedExamples.map((ex, i) => ({
      level: ex.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
      status: (i === 0 ? 'available' : 'locked') as 'locked' | 'available' | 'completed',
      problem: {
        id: `prob-${i}`,
        latex: ex.problem,
        difficulty: ex.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
        solution: ex.solution.map((s) => ({
          step: s.step,
          content: s.explanation,
          latex: s.math,
        })),
        finalAnswer: ex.solution[ex.solution.length - 1]?.math || ex.problem,
      },
    })),
    ...content.drillSets.examStyleDrill.problems.slice(0, 2).map((p, i) => ({
      level: (i === 0 ? 'Tricky' : 'Exam-Style') as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
      status: 'locked' as 'locked' | 'available' | 'completed',
      problem: {
        id: `exam-${i}`,
        latex: p.problem,
        difficulty: (i === 0 ? 'Tricky' : 'Exam-Style') as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
        solution: [
          {
            step: 1,
            content: p.context,
            latex: p.problem,
          },
          {
            step: 2,
            content: 'Apply the technique carefully',
            latex: '\\text{Solution steps...}',
          },
        ],
        finalAnswer: '\\text{See detailed solution}',
      },
    })),
  ];

  // Transform related techniques from pattern connections
  const relatedTechniques = content.patternConnections.slice(0, 2).map((conn, i) => ({
    id: `related-${i}`,
    name: conn,
    description: `Related pattern for ${content.displayName}`,
  }));

  return {
    techniqueId: content.id,
    techniqueName: content.displayName,
    description: content.cheatSheet.oneLiner,
    flashcards,
    spotItItems,
    recognitionQuiz,
    algorithmSteps,
    comprehensionQuiz,
    practiceProblems,
    relatedTechniques,
  };
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function TechniqueMastery() {
  const { slug, techniqueId } = useParams<{ slug: string; techniqueId: string }>();
  const navigate = useNavigate();

  // State
  const [content, setContent] = useState<TechniqueContent | null>(null);
  const [transformedData, setTransformedData] = useState<ReturnType<typeof transformContentToNewFormat> | null>(null);
  const [progress, setProgress] = useState<TechniqueProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load content and progress
  useEffect(() => {
    const loadData = async () => {
      if (!techniqueId) return;

      setIsLoading(true);
      setError(null);

      try {
        // Load technique content
        const techniqueContent = await loadTechniqueContent(techniqueId as TechniqueId);
        setContent(techniqueContent);

        // Transform to new format
        const transformed = transformContentToNewFormat(techniqueContent);
        setTransformedData(transformed);

        // Load user progress
        const techniqueProgress = getTechniqueProgress(techniqueId);
        setProgress(techniqueProgress);
      } catch (err) {
        console.error('Failed to load technique:', err);
        setError('Failed to load technique content. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [techniqueId]);

  // Handle mastery completion
  const handleMasteryComplete = useCallback(async (
    id: string,
    stats: { recognition: number; understanding: number; mastery: number }
  ) => {
    if (!progress) return;

    // Calculate overall score
    const overallScore = Math.round((stats.recognition + stats.understanding + stats.mastery) / 3);

    // Update progress
    const updatedProgress: TechniqueProgress = {
      ...progress,
      recognitionDrillCompleted: true,
      recognitionDrillScore: Math.round((stats.recognition / 100) * 10),
      executionDrillCompleted: true,
      executionDrillScore: Math.round((stats.mastery / 100) * 10),
      examStyleDrillCompleted: true,
      examStyleDrillScore: Math.round((stats.understanding / 100) * 10),
      workedExamplesViewed: ['Easy', 'Medium', 'Hard'],
      cheatSheetViewed: true,
      lastPracticedAt: new Date().toISOString(),
      masteryLevel: overallScore >= 75 ? 'mastered' : 'practicing',
    };

    saveTechniqueProgress(updatedProgress);
    setProgress(updatedProgress);

    // Call API to save mastery status
    try {
      const response = await fetch('/api/user/technique-mastered', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          techniqueId: id,
          techniqueName: content?.displayName,
          masteryStatus: overallScore >= 75,
          stats: {
            recognitionScore: stats.recognition,
            algorithmScore: stats.understanding,
            practiceAccuracy: stats.mastery,
            overallScore,
            timeSpentMinutes: 0, // Calculated on server
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save mastery status');
      }
    } catch (err) {
      console.error('Failed to save mastery to server:', err);
      // Progress is already saved locally, so user won't lose progress
    }
  }, [progress, content]);

  // Loading state
  if (isLoading) {
    return <LoadingState message="Loading technique mastery content..." />;
  }

  // Error state
  if (error || !content || !transformedData) {
    return (
      <ErrorApology
        title="Couldn't load technique"
        message={error || 'Technique content not found.'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <TechniqueMasteryContainer
      {...transformedData}
      onBack={() => navigate(`/course/${slug}/archive`)}
      onDashboardClick={() => navigate('/dashboard')}
      onWorkbenchClick={() => navigate('/workbench')}
      onTechniqueClick={(id) => navigate(`/course/${slug}/technique/${id}`)}
      onMasteryComplete={handleMasteryComplete}
    />
  );
}
