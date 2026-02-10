import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { PhaseRecognition } from '../../components/codex/PhaseRecognition';
import { PhaseStrategy } from '../../components/codex/PhaseStrategy';
import { PhasePractice } from '../../components/codex/PhasePractice';
import { PhaseMastery } from '../../components/codex/PhaseMastery';
import { getPatternById, updatePatternProgress, getPatternProgress } from '../../data/patternsData';
import type { Pattern, PatternPhase } from '../../types/pattern';
import type { StrategyStep } from '../../components/codex/PhaseStrategy';
import type { ExamReference } from '../../components/codex/PhasePractice';

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Parse exam reference string into structured data
 * Format: "Winter 2025 Midterm, Q1" or "Spring 2024 Midterm, Q4"
 */
function parseExamReferences(references: string[]): ExamReference[] {
  return references.map((ref, index) => {
    // Parse format like "Winter 2025 Midterm, Q1"
    const match = ref.match(/^(\w+)\s+(\d{4})\s+Midterm(?:\s+\d+)?,\s*Q(\d+)$/i);

    if (match) {
      const [, season, year, questionNumber] = match;
      return {
        examId: `${season.toLowerCase()}-${year}`,
        year: parseInt(year, 10),
        questionNumber: parseInt(questionNumber, 10),
        preview: `Question from ${season} ${year} Midterm`,
      };
    }

    // Fallback for unparsable references
    return {
      examId: `exam-${index}`,
      year: 2024,
      questionNumber: index + 1,
      preview: ref,
    };
  });
}

/**
 * Convert pattern strategy to strategy steps
 */
function convertStrategyToSteps(pattern: Pattern): StrategyStep[] {
  const steps: StrategyStep[] = [
    {
      stepNumber: 1,
      title: 'Initial Assessment',
      content: pattern.strategy.step_1,
    },
    {
      stepNumber: 2,
      title: 'Core Approach',
      content: pattern.strategy.step_2,
    },
  ];

  if (pattern.strategy.step_3) {
    steps.push({
      stepNumber: 3,
      title: 'Execution',
      content: pattern.strategy.step_3,
    });
  }

  if (pattern.strategy.step_4) {
    steps.push({
      stepNumber: 4,
      title: 'Finalization',
      content: pattern.strategy.step_4,
    });
  }

  return steps;
}

/**
 * Get a symbol for the pattern based on its name/content
 */
function getPatternSymbol(pattern: Pattern): string {
  const name = pattern.name.toLowerCase();

  if (name.includes('integral') || name.includes('integration')) {
    return '∫';
  }
  if (name.includes('derivative') || name.includes('differential')) {
    return '∂';
  }
  if (name.includes('trig') || name.includes('sin') || name.includes('cos')) {
    return 'θ';
  }
  if (name.includes('log') || name.includes('ln')) {
    return 'ln';
  }
  if (name.includes('fraction')) {
    return '⁄';
  }
  if (name.includes('power') || name.includes('exponent')) {
    return '^';
  }
  if (name.includes('limit')) {
    return 'lim';
  }
  if (name.includes('sum') || name.includes('series')) {
    return 'Σ';
  }

  // Default symbol
  return '∫';
}

// =============================================================================
// PROGRESS INDICATOR COMPONENT
// =============================================================================

interface PhaseProgressIndicatorProps {
  currentPhase: PatternPhase;
}

const phaseOrder: PatternPhase[] = ['recognition', 'strategy', 'practice', 'mastery'];

function PhaseProgressIndicator({ currentPhase }: PhaseProgressIndicatorProps) {
  const currentIndex = phaseOrder.indexOf(currentPhase);

  // Codex colors
  const colors = {
    brassBase: '#c9a961',
    brassHighlight: '#e8d5a3',
    woodDark: '#2d1f12',
    woodMid: '#3d2817',
  };

  return (
    <div className="flex items-center gap-1">
      {phaseOrder.map((phase, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;
        const isLast = index === phaseOrder.length - 1;

        return (
          <div key={phase} className="flex items-center">
            {/* Phase dot */}
            <div
              className="w-3 h-3 rounded-full transition-all duration-300"
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${colors.brassHighlight}, ${colors.brassBase})`
                  : isCompleted
                    ? colors.brassBase
                    : colors.woodMid,
                boxShadow: isActive
                  ? `0 0 8px ${colors.brassBase}`
                  : isCompleted
                    ? 'none'
                    : 'inset 0 1px 2px rgba(0,0,0,0.3)',
              }}
            />

            {/* Connector line */}
            {!isLast && (
              <div
                className="w-6 h-0.5 mx-1 transition-all duration-300"
                style={{
                  background: isCompleted
                    ? `linear-gradient(90deg, ${colors.brassBase}, ${colors.brassHighlight})`
                    : colors.woodMid,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// =============================================================================
// MAIN WORKBENCH COMPONENT
// =============================================================================

export default function PatternWorkbench() {
  const { slug, patternId } = useParams<{ slug: string; patternId: string }>();
  const navigate = useNavigate();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [phase, setPhase] = useState<PatternPhase>('recognition');
  const [isLoading, setIsLoading] = useState(true);
  const [masteryProgress, setMasteryProgress] = useState(0);

  useEffect(() => {
    if (patternId) {
      const found = getPatternById(patternId);
      if (found) {
        setPattern(found);
        // Get current progress for this pattern
        const progress = getPatternProgress(patternId);
        // Calculate total mastery progress (simplified: count of patterns with progress)
        const allProgress = JSON.parse(localStorage.getItem('pattern_progress') || '{}');
        const masteredCount = Object.values(allProgress).filter(
          (p: unknown) => (p as { practiceCount?: number }).practiceCount && (p as { practiceCount: number }).practiceCount > 0
        ).length;
        setMasteryProgress(masteredCount);
      }
      setIsLoading(false);
    }
  }, [patternId]);

  // Transform pattern data for new components
  const transformedData = useMemo(() => {
    if (!pattern) return null;

    return {
      recognition: {
        id: pattern.id,
        name: pattern.name,
        canonicalForm: pattern.canonical_form_latex,
        recognitionTrigger: pattern.identification_signal,
      },
      strategy: {
        patternName: pattern.name,
        strategySteps: convertStrategyToSteps(pattern),
      },
      practice: {
        patternName: pattern.name,
        examReferences: parseExamReferences(pattern.exam_references),
      },
      mastery: {
        patternName: pattern.name,
        patternSymbol: getPatternSymbol(pattern),
        masteryProgress: masteryProgress + 1, // +1 for current pattern being mastered
        totalPatterns: 8,
      },
    };
  }, [pattern, masteryProgress]);

  // Handlers
  const handleRecognitionComplete = () => {
    setPhase('strategy');
  };

  const handleStrategyComplete = () => {
    setPhase('practice');
  };

  const handleStrategyBack = () => {
    setPhase('recognition');
  };

  const handlePracticeComplete = () => {
    // Update progress when completing practice
    if (patternId) {
      updatePatternProgress(patternId, {
        practiceCount: 1,
        recognitionAccuracy: 100,
      });
    }
    setPhase('mastery');
  };

  const handlePracticeBack = () => {
    setPhase('strategy');
  };

  const handlePracticeAgain = () => {
    setPhase('practice');
  };

  const handleNextPattern = () => {
    navigate(`/course/${slug}/archive`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#2d1f12' }}
      >
        <div
          className="animate-pulse font-serif text-lg"
          style={{ color: '#c9a961' }}
        >
          Loading...
        </div>
      </div>
    );
  }

  // Error state
  if (!pattern || !transformedData) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#2d1f12' }}
      >
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#B85450' }} />
          <h2
            className="font-serif text-xl mb-2"
            style={{ color: '#EDE8DC' }}
          >
            Pattern Not Found
          </h2>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-sm font-condensed text-sm uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #e8d5a3 0%, #c9a961 50%, #8b7355 100%)',
              color: '#1a2332',
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: '#2d1f12',
        backgroundImage: `
          repeating-linear-gradient(
            90deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.05) 2px,
            rgba(0, 0, 0, 0.05) 4px
          )
        `,
      }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 transition-colors mb-4 hover:opacity-80"
            style={{ color: '#c9a961' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back to Techniques</span>
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1
                className="font-serif text-3xl font-bold mb-2"
                style={{ color: '#EDE8DC' }}
              >
                {pattern.name}
              </h1>
              <p
                className="max-w-2xl"
                style={{ color: 'rgba(237, 232, 220, 0.7)' }}
              >
                {pattern.description}
              </p>
            </div>

            {/* Phase Progress Indicator */}
            <div className="hidden md:block">
              <PhaseProgressIndicator currentPhase={phase} />
            </div>
          </div>
        </header>

        {/* Phase Content */}
        <main className="animate-mode-enter">
          {phase === 'recognition' && (
            <PhaseRecognition
              pattern={transformedData.recognition}
              onComplete={handleRecognitionComplete}
              onBack={() => navigate(-1)}
            />
          )}

          {phase === 'strategy' && (
            <PhaseStrategy
              patternName={transformedData.strategy.patternName}
              strategySteps={transformedData.strategy.strategySteps}
              onComplete={handleStrategyComplete}
              onBack={handleStrategyBack}
            />
          )}

          {phase === 'practice' && (
            <PhasePractice
              patternName={transformedData.practice.patternName}
              examReferences={transformedData.practice.examReferences}
              onComplete={handlePracticeComplete}
              onBack={handlePracticeBack}
            />
          )}

          {phase === 'mastery' && (
            <PhaseMastery
              patternName={transformedData.mastery.patternName}
              patternSymbol={transformedData.mastery.patternSymbol}
              masteryProgress={transformedData.mastery.masteryProgress}
              totalPatterns={transformedData.mastery.totalPatterns}
              onPracticeAgain={handlePracticeAgain}
              onNextPattern={handleNextPattern}
            />
          )}
        </main>
      </div>
    </div>
  );
}
