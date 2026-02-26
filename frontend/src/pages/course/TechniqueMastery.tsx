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
import { apiGet, apiPost } from '../../lib/api';
import { getEntitlementError, buildInsufficientCreditsMessage } from '../../lib/entitlements';
import type { TechniqueContent, TechniqueProgress } from '../../types/technique';
import { buildCoverageMap } from '../../features/technique-mastery/qualityGate';
import {
  buildPracticeDifficultiesFromQuestions,
  type TechniquePracticeQuestionApi,
} from '../../features/technique-mastery/practiceQuestions';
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
function wrapMathExpression(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || /^\$.*\$$/.test(trimmed)) return trimmed;
  const proseWordCount = trimmed
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;
  const hasMathSignal =
    /\\[A-Za-z]+|∫|\\int|\\frac|\\sqrt|[=^_{}]|(?:\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b)|\b[PQRFxy]\(\s*[A-Za-z]\s*\)/.test(trimmed);
  if (!hasMathSignal) return trimmed;
  if (proseWordCount >= 6 && !trimmed.includes('$')) return trimmed;
  return `$${trimmed}$`;
}

function stripWrappingQuotes(value: string): string {
  let text = value.trim();
  while (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    text = text.slice(1, -1).trim();
  }
  return text;
}

function normalizeMathPayload(raw: string): string {
  const normalized = normalizeWhitespace(stripWrappingQuotes(raw))
    .replace(/\\\\/g, '\\')
    .replace(/\\imes\b/g, '\\times') // Fix \imes -> \times (missing 't')
    .replace(/\\rac\{/g, '\\frac{') // Fix \rac -> \frac (missing 'f')
    .replace(/^`+|`+$/g, '');
  return normalized;
}

function forceWrapMathExpression(raw: string): string {
  const normalized = normalizeMathPayload(raw);
  if (!normalized) return normalized;
  return wrapMathExpression(normalized);
}

function formatHintText(hint: string): string {
  const colonIndex = hint.lastIndexOf(':');
  if (colonIndex === -1) return hint;

  const prefix = hint.slice(0, colonIndex + 1);
  const suffix = hint.slice(colonIndex + 1).trim();
  if (!suffix || suffix.includes('$')) return hint;
  if (!/[\\^_{}]/.test(suffix) && !suffix.includes('∫')) return hint;

  return `${prefix} ${wrapMathExpression(suffix)}`;
}

function formatTechniqueSnippet(raw: string): string {
  const text = raw.trim();
  if (!text || text.includes('$')) return text;

  // Pattern: "<math expression> (hint/explanation)"
  const hintStart = text.lastIndexOf(' (');
  if (hintStart > -1 && text.endsWith(')')) {
    const mathPart = text.slice(0, hintStart).trim();
    const hintPart = text.slice(hintStart + 2, -1).trim();
    const wrappedMath = wrapMathExpression(mathPart);
    const formattedHint = formatHintText(hintPart);
    return `${wrappedMath} (${formattedHint})`;
  }

  // Pattern: "Label: <latex expression>"
  const colonIndex = text.indexOf(':');
  if (colonIndex > -1) {
    const label = text.slice(0, colonIndex + 1);
    const remainder = text.slice(colonIndex + 1).trim();
    if (/[\\^_{}]/.test(remainder) || remainder.includes('∫')) {
      return `${label} ${wrapMathExpression(remainder)}`;
    }
  }

  return text;
}

function extractFirstDelimitedMath(raw: string): string | null {
  const match = raw.match(/\$\$?([^$]+)\$\$?/);
  if (!match || !match[1]) return null;
  return wrapMathExpression(match[1].trim());
}

function extractPrimaryMathExpression(raw: string): string {
  const normalizedRaw = normalizeWhitespace(stripWrappingQuotes(raw));
  if (!normalizedRaw) return '';

  const delimited = extractFirstDelimitedMath(normalizedRaw);
  if (delimited) return delimited;

  const withoutDelimiters = normalizedRaw.replace(/\$/g, '').trim();
  const integralMatch = withoutDelimiters.match(/(\\int[\s\S]*|∫[\s\S]*)$/);
  if (integralMatch?.[1]) {
    return wrapMathExpression(integralMatch[1].trim());
  }

  const proseWordCount = withoutDelimiters
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;

  if (proseWordCount <= 4) {
    return wrapMathExpression(withoutDelimiters);
  }

  return '';
}

function toRecognitionExpression(raw: string): string | null {
  const original = normalizeWhitespace(stripWrappingQuotes(raw));
  if (!original) return null;

  const delimited = extractFirstDelimitedMath(original);
  if (delimited) return delimited;

  const text = original.replace(/\$/g, '');
  if (!text) return null;

  // Strip purely informational hints (contain "example" or "hint") from recognition cards.
  const hintMatch = text.match(/\s*\(([^)]*)\)\s*$/);
  let withoutHint = text;
  if (hintMatch && /example|hint|e\.g\./i.test(hintMatch[1] ?? '')) {
    withoutHint = text.slice(0, -hintMatch[0].length).trim();
  }
  if (!withoutHint) return null;

  const fromIntegral = withoutHint.match(/(\\int[\s\S]*)$/);
  if (fromIntegral) {
    return wrapMathExpression(fromIntegral[1].trim());
  }

  const unicodeIntegral = withoutHint.match(/(∫[\s\S]*)$/);
  if (unicodeIntegral) {
    return wrapMathExpression(unicodeIntegral[1].trim());
  }

  if (/[\\^_{}]/.test(withoutHint) || /\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b/.test(withoutHint)) {
    const proseWordCount = withoutHint
      .replace(/\\[A-Za-z]+/g, ' ')
      .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
      .split(/\s+/)
      .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;
    return proseWordCount > 4 ? null : wrapMathExpression(withoutHint);
  }

  // For Spot-It cards we only want clean math prompts, not prose fragments.
  return null;
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function toSentence(text: string): string {
  const normalized = normalizeWhitespace(text).replace(/\*\*\s*([^*]+?)\s*\*\*/g, '$1');
  if (!normalized) return normalized;
  const withCapital = normalized[0].toUpperCase() + normalized.slice(1);
  return /[.!?]$/.test(withCapital) ? withCapital : `${withCapital}.`;
}

function polishVisualSignal(raw: string): string {
  const text = normalizeWhitespace(raw);
  if (!text) return text;

  if (/^look for\b/i.test(text)) {
    return toSentence(text);
  }

  const colonIndex = text.indexOf(':');
  if (colonIndex > -1) {
    const cue = text
      .slice(0, colonIndex)
      .replace(/^Product of /i, 'a product of ')
      .replace(/^Integrand\b/i, 'the integrand')
      .replace(/^Single\b/i, 'a single')
      .replace(/\bExponential\b/g, 'an exponential term')
      .replace(/\bSine\/Cosine\b/g, 'sine or cosine')
      .replace(/\bSecant and Tangent\b/g, 'secant and tangent terms')
      .replace(/\(Odd\/Odd case\)/gi, 'in the odd-power case');
    const example = forceWrapMathExpression(text.slice(colonIndex + 1));
    return `${toSentence(`Look for an integrand with ${cue}`)} Example: ${example}`;
  }

  if (/^integrand\b/i.test(text)) {
    return toSentence(`Look for cases where ${text.charAt(0).toLowerCase()}${text.slice(1)}`);
  }

  return toSentence(`Look for this cue: ${formatTechniqueSnippet(text)}`);
}

function polishFlashcardBack(trigger: string | undefined, techniqueName: string): string {
  const text = normalizeWhitespace(trigger ?? '');
  const fallback = `This is a strong cue that ${techniqueName} is likely the right move.`;
  if (!text) return fallback;

  const lower = text.toLowerCase();
  if (lower.includes('solve for i')) {
    return 'After the cycle reappears, isolate the original integral I algebraically.';
  }
  if (lower.includes('wrap around') || lower.includes('repeat')) {
    return 'When the original integral returns, rearrange terms and solve for I.';
  }
  if (lower.includes('integral repeats')) {
    return 'The integral loops back to its original form, which confirms the cyclic method.';
  }
  if (text.split(' ').length <= 4) {
    return `${toSentence(text)} Use it as a quick recognition cue.`;
  }

  return toSentence(text);
}

function polishInstruction(raw: string): string {
  let text = normalizeWhitespace(raw);
  if (!text) return text;
  text = text.replace(/\bIBP\b/g, 'integration by parts');
  text = text.replace(/\bu\/dv\b/g, 'u and dv');
  text = text.replace(/\(\s*don't\s+/gi, '(do not ');
  text = text.replace(/\(([^)]+)\)/g, '; $1');
  text = text.replace(/\s+([,;:.!?])/g, '$1');
  return toSentence(text);
}

function deriveStepTitle(stepNumber: number, instruction: string): string {
  const text = instruction.toLowerCase();
  if (text.includes("label") && text.includes("'i'")) return 'Define I Clearly';
  if (text.includes('twice') || text.includes('integration by parts') || text.includes('ibp')) {
    return 'Run the Two-Round Cycle';
  }
  if (text.includes('algebra') || text.includes('solve for i')) return 'Isolate and Solve for I';
  if (text.includes('substitute')) return 'Substitute and Simplify';
  return `Step ${stepNumber}`;
}

function polishVerification(raw: string): string {
  const text = normalizeWhitespace(raw);
  if (!text) return 'Verify signs, constants, and variable substitutions before moving on.';
  if (/^did you/i.test(text)) {
    return toSentence(text.replace(/^did you/i, 'Verify that you'));
  }
  if (/^write /i.test(text)) {
    return toSentence(text.replace(/^write /i, 'Write out '));
  }
  return toSentence(text);
}

function polishErrorDescription(raw: string): string {
  const text = normalizeWhitespace(raw);
  if (!text) return 'Watch signs and constants carefully to avoid algebra slips.';
  return toSentence(text);
}

function polishQuizExplanation(raw: string): string {
  const text = normalizeWhitespace(raw);
  if (!text) return 'Review the identifying pattern before the next question.';
  return toSentence(text);
}

function formatFormulaForDisplay(raw: string, concreteExample?: string): string {
  const text = normalizeWhitespace(raw);
  if (!text || text.includes('$')) return text;

  if (/I\s*=\s*terms\s*-\s*k\*?I/i.test(text)) {
    if (concreteExample) {
      return forceWrapMathExpression(concreteExample);
    }
    return '$I + kI = \\mathrm{known\\ terms} \\Rightarrow I = \\frac{\\mathrm{known\\ terms}}{1+k}$';
  }

  let converted = text
    .replace(/->/g, '\\Rightarrow')
    .replace(/\*/g, ' \\cdot ')
    .replace(/\s{2,}/g, ' ');

  converted = converted.replace(/\b([A-Za-z])\s*\/\s*\(([^)]+)\)/g, '\\frac{$1}{$2}');

  if (/[=\\]|∫/.test(converted)) {
    return `$${converted}$`;
  }

  return toSentence(converted);
}

export function transformContentToNewFormat(content: TechniqueContent) {
  // Transform flashcards from visual signals
  const maxVisualSignals = Math.min(content.recognition.visualSignals.length, 5);
  const seenFronts = new Set<string>();
  const flashcards = content.recognition.visualSignals
    .slice(0, maxVisualSignals)
    .map((signal, i) => ({
      id: `flash-${i}`,
      front: polishVisualSignal(signal),
      back: polishFlashcardBack(
        i < (content.recognition.verbalTriggers?.length ?? 0)
          ? content.recognition.verbalTriggers?.[i]
          : undefined,
        content.displayName
      ),
    }))
    .filter((card) => {
      const key = card.front.toLowerCase();
      if (seenFronts.has(key)) return false;
      seenFronts.add(key);
      return true;
    });

  const positiveSpotIntegrals = [
    ...content.workedExamples.map((example) => toRecognitionExpression(example.problem)),
    ...content.drillSets.recognitionDrill.questions.map((question) => toRecognitionExpression(question.integral)),
  ]
    .filter((item): item is string => Boolean(item))
    .filter((item, index, array) => array.indexOf(item) === index)
    .slice(0, 3);

  const negativeSpotIntegrals = content.recognition.nonExamples
    .map((example) => toRecognitionExpression(example))
    .filter((item): item is string => Boolean(item))
    .slice(0, 3);

  // Transform spot-it items to integral-only cards (no hint text)
  const spotItItems = [
    ...positiveSpotIntegrals.map((integral, i) => ({
      id: `spot-yes-${i}`,
      latex: integral,
      isMatch: true,
    })),
    ...negativeSpotIntegrals.map((integral, i) => ({
      id: `spot-no-${i}`,
      latex: integral,
      isMatch: false,
    })),
  ];

  // Transform recognition quiz from drill questions
  const recognitionQuiz = content.drillSets.recognitionDrill.questions.slice(0, 3).map((q, i) => ({
    id: `quiz-${i}`,
    question: formatTechniqueSnippet(q.integral),
    options: q.options,
    correctIndex: q.correctAnswer,
    explanation: polishQuizExplanation(q.explanation),
  }));

  // Transform algorithm steps
  const algorithmSteps = content.algorithm.steps.map((step, index) => ({
    id: step.stepNumber,
    title: deriveStepTitle(step.stepNumber, step.instruction),
    instruction: polishInstruction(step.instruction),
    latexContent: step.stepNumber === 1
      ? formatFormulaForDisplay(
          content.cheatSheet.formula,
          content.workedExamples?.[0]?.solution?.[0]?.math
        )
      : undefined,
    commonError: {
      title: step.pitfall ? 'Common Mistake' : 'Watch Point',
      description: polishErrorDescription(step.pitfall),
      latexExample: content.commonErrors?.[index]?.example,
    },
    verification: polishVerification(step.check),
  }));

  // Transform comprehension questions from self-check questions
  const comprehensionQuiz = content.masteryCriteria.selfCheckQuestions.slice(0, 3).map((q, i) => ({
    id: `comp-${i}`,
    question: toSentence(q),
    options: [
      'Yes, this is correct',
      'No, I need to review',
      "I'm not sure",
    ],
    correctIndex: 0,
    explanation: 'Review the algorithm steps if unsure.',
    insight: toSentence(content.cheatSheet.oneLiner),
  }));

  // Transform practice problems from worked examples and drills
  const practiceProblems = [
    ...content.workedExamples.map((ex, i) => ({
      id: `worked-${i}`,
      level: ex.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
      status: (i === 0 ? 'available' : 'locked') as 'locked' | 'available' | 'completed',
      problem: {
        id: `prob-${i}`,
        questionText: ex.problem,
        latex: extractPrimaryMathExpression(ex.problem),
        difficulty: ex.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
        solution: ex.solution?.map((s) => ({
          step: s.step,
          content: toSentence(s.explanation),
          latex: extractPrimaryMathExpression(s.math),
        })) ?? [],
        finalAnswer: extractPrimaryMathExpression(
          ex.solution?.[ex.solution.length - 1]?.math ?? ex.problem
        ) || 'Not available',
      },
    })),
    ...content.drillSets.examStyleDrill.problems.slice(0, 2).map((p, i) => ({
      id: `exam-${i}`,
      level: (i === 0 ? 'Tricky' : 'Exam-Style') as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
      status: 'locked' as 'locked' | 'available' | 'completed',
      problem: {
        id: `exam-${i}`,
        questionText: p.problem,
        latex: extractPrimaryMathExpression(p.problem),
        difficulty: (i === 0 ? 'Tricky' : 'Exam-Style') as 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style',
        solution: [
          {
            step: 1,
            content: toSentence(`Interpret the context: ${p.context}`),
            latex: extractPrimaryMathExpression(p.problem),
          },
          {
            step: 2,
            content: `Apply ${content.displayName} and track signs/constants carefully.`,
            latex: '',
          },
        ],
        finalAnswer: 'Use your full worked solution to state the final integral.',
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

export function buildTechniqueCoverageMap(content: TechniqueContent) {
  return buildCoverageMap(content);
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
  const [practiceGate, setPracticeGate] = useState<{
    code: 'FEATURE_LOCKED' | 'INSUFFICIENT_CREDITS';
    message: string;
    upgradePath: string;
  } | null>(null);

  // Load content and progress
  useEffect(() => {
    const loadData = async () => {
      if (!techniqueId) return;

      setIsLoading(true);
      setError(null);
      setPracticeGate(null);

      try {
        await apiPost('/api/usage/track', {
          feature_type: 'technique',
          feature_id: techniqueId,
        }).catch(() => {
          // Ignore usage tracking errors to allow content to load
        });

        // Load technique content
        const techniqueContent = await loadTechniqueContent(techniqueId as TechniqueId);
        setContent(techniqueContent);

        // Transform to new format
        const transformed = transformContentToNewFormat(techniqueContent);
        // Phase 3 problems are always backend-driven.
        transformed.practiceProblems = [];

        // Use backend question instances for Phase 3 when available.
        // This prevents shared template solutions across distinct questions.
        const courseId = slug || 'calc2';
        const loadPracticePreview = async () => {
          const preview = await apiGet<{ questions: TechniquePracticeQuestionApi[] }>(
            `/api/courses/${encodeURIComponent(courseId)}/techniques/${encodeURIComponent(techniqueId)}/practice-preview?limit=4`
          );
          const previewProblems = buildPracticeDifficultiesFromQuestions(preview.questions ?? []);
          if (previewProblems.length > 0) {
            transformed.practiceProblems = previewProblems;
          }
        };

        try {
          const response = await apiGet<{ questions: TechniquePracticeQuestionApi[] }>(
            `/api/courses/${encodeURIComponent(courseId)}/techniques/${encodeURIComponent(techniqueId)}/practice?limit=4`
          );
          const practiceFromApi = buildPracticeDifficultiesFromQuestions(response.questions ?? []);
          if (practiceFromApi.length > 0) {
            transformed.practiceProblems = practiceFromApi;
          } else {
            await loadPracticePreview();
          }
        } catch (apiError) {
          const entitlement = getEntitlementError(apiError);
          if (entitlement?.code === 'FEATURE_LOCKED') {
            setPracticeGate({
              code: 'FEATURE_LOCKED',
              message: entitlement.message || 'Technique practice questions are available on Starter and Unlimited plans.',
              upgradePath: entitlement.upgrade_path || '/upgrade',
            });
          } else if (entitlement?.code === 'INSUFFICIENT_CREDITS') {
            setPracticeGate({
              code: 'INSUFFICIENT_CREDITS',
              message: buildInsufficientCreditsMessage(entitlement, 'You need more credits to load technique practice questions.'),
              upgradePath: entitlement.upgrade_path || '/upgrade',
            });
          } else {
            console.error('Failed to load backend practice questions for technique mastery:', apiError);
          }

          try {
            await loadPracticePreview();
          } catch (previewError) {
            console.error('Failed to load backend practice preview for technique mastery:', previewError);
          }
        }

        setTransformedData(transformed);

        // Load user progress
        const techniqueProgress = getTechniqueProgress(techniqueId);
        setProgress(techniqueProgress);
      } catch (err) {
        const entitlement = getEntitlementError(err);
        if (entitlement?.code === 'FEATURE_LOCKED') {
          setError(entitlement.message || 'You have reached the free technique limit for this month. Upgrade to continue.');
        } else {
          console.error('Failed to load technique:', err);
          setError('Failed to load technique content. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [techniqueId, slug]);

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
      await apiPost('/api/user/technique-mastered', {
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
      });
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
      practiceGate={practiceGate}
      sourceContent={content}
      onBack={() => navigate(`/course/${slug || 'calc2'}/archive?mode=technique`)}
      onDashboardClick={() => navigate('/dashboard')}
      onWorkbenchClick={() => navigate(`/course/${slug || 'calc2'}/archive?mode=patterns`)}
      onTechniqueClick={(id) => navigate(`/course/${slug || 'calc2'}/technique/${id}`)}
      onMasteryComplete={handleMasteryComplete}
    />
  );
}
