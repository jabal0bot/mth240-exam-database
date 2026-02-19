// TopicPatternTab.tsx - Type detail with canonical forms, timeline, efficiency tricks
import { useState } from 'react';
import { AlertTriangle, Zap, ChevronDown, Info, ExternalLink, FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TopicPattern, ColorScheme } from './types';
import LatexRenderer, { LatexDisplay } from '../LatexRenderer';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';

interface TopicPatternTabProps {
  pattern: TopicPattern;
  colorScheme: ColorScheme;
  courseId?: string;
}

// Canonical Forms Display
function CanonicalForms({ forms }: { forms: string[] }) {
  return (
    <div className="bg-white border border-pencil-gray/20 rounded-sm p-5 relative overflow-hidden">
      {/* Corner marks */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-blueprint-navy/30" />
      <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-blueprint-navy/30" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-blueprint-navy/30" />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-blueprint-navy/30" />

      <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-4">
        Canonical Forms
      </h3>
      <div className="space-y-3">
        {forms.map((form, idx) => (
          <div
            key={idx}
            className="p-4 bg-paper-cream rounded-sm border border-pencil-gray/20 text-center formula-reveal"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <LatexDisplay tex={`$$${form}$$`} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Efficiency Trick Section
function EfficiencyTrick({
  trick,
  colorScheme,
}: {
  trick: NonNullable<TopicPattern['efficiency_trick']>;
  colorScheme: ColorScheme;
}) {
  const [expandedToolbox, setExpandedToolbox] = useState(false);

  return (
    <div className={`bg-white border border-pencil-gray/20 ${colorScheme.borderColor} border-l-4 rounded-sm p-5 sparkle-effect relative`}>
      <div className="flex items-center gap-2 mb-3">
        <Zap className={`w-5 h-5 ${colorScheme.color}`} />
        <h3 className={`font-condensed text-sm uppercase tracking-wide ${colorScheme.color}`}>
          Efficiency Trick: {trick.name}
        </h3>
      </div>

      {trick.trigger && (
        <div className="mb-3">
          <span className="inline-block px-2 py-1 bg-paper-cream border border-pencil-gray/20 rounded-sm font-mono text-xs text-pencil-gray">
            Trigger: <LatexRenderer tex={trick.trigger} />
          </span>
        </div>
      )}

      {trick.description && (
        <>
          <p className="font-sans text-sm text-ink-black mb-2">
            <LatexRenderer tex={trick.description} />
          </p>
          <p className="font-sans text-xs text-pencil-gray mb-4">
            {toTeachingLine(
              'Teaching note',
              trick.description,
              'Teaching note: use this shortcut only after confirming the pattern.'
            )}
          </p>
        </>
      )}

      {trick.steps && (
        <ol className="space-y-2 mb-4">
          {trick.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className={`font-mono text-sm ${colorScheme.color} font-bold flex-shrink-0`}>
                {idx + 1}.
              </span>
              <span className="font-sans text-sm text-ink-black"><LatexRenderer tex={step} /></span>
            </li>
          ))}
        </ol>
      )}

      {trick.manipulation_toolbox && trick.manipulation_toolbox.length > 0 && (
        <div className="pt-4 border-t border-pencil-gray/10">
          <button
            onClick={() => setExpandedToolbox(!expandedToolbox)}
            className="flex items-center gap-2 text-sm font-mono text-blueprint-navy hover:text-ink-black transition-colors"
          >
            <span className={`chevron-icon ${expandedToolbox ? 'expanded' : ''}`}>
              <ChevronDown className="w-4 h-4" />
            </span>
            Manipulation Toolbox ({trick.manipulation_toolbox.length} tools)
          </button>
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 overflow-hidden transition-all duration-300 ${
              expandedToolbox ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            {trick.manipulation_toolbox.map((tool, idx) => {
              const [title, ...rest] = tool.split(':');
              return (
                <div
                  key={idx}
                  className="p-3 bg-paper-cream rounded-sm border border-pencil-gray/20"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                    {title}
                  </p>
                  <p className="font-sans text-xs text-pencil-gray">
                    {toTeachingSentence(rest.join(':').trim(), 'Use this tool when the expression matches its trigger.')}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Related Questions Section
function RelatedQuestions({
  questions,
  colorScheme,
  courseId,
}: {
  questions: NonNullable<TopicPattern['related_questions']>;
  colorScheme: ColorScheme;
  courseId: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const displayedQuestions = showAll ? questions : questions.slice(0, 3);

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return 'Easy';
      case 2:
        return 'Medium';
      case 3:
        return 'Hard';
      case 4:
      case 5:
        return 'Very Hard';
      default:
        return 'Medium';
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return 'text-green-600 bg-green-50';
      case 2:
        return 'text-blue-600 bg-blue-50';
      case 3:
        return 'text-yellow-600 bg-yellow-50';
      case 4:
      case 5:
        return 'text-stamp-red bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="bg-white border border-pencil-gray/20 rounded-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <FileQuestion className={`w-5 h-5 ${colorScheme.color}`} />
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy">
          Related Exam Questions
        </h3>
        <span className="ml-auto font-mono text-xs text-pencil-gray/60">
          {questions.length} question{questions.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-3">
        {displayedQuestions.map((question) => (
          <Link
            key={question.question_id}
            to={`/course/${courseId}/question/${question.question_id}`}
            className="block p-4 bg-paper-cream rounded-sm border border-pencil-gray/20 hover:border-blueprint-navy/30 hover:shadow-sm transition-all group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-xs text-pencil-gray">
                    {question.exam_year} • Q{question.question_number}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${getDifficultyColor(
                      question.difficulty
                    )}`}
                  >
                    {getDifficultyLabel(question.difficulty)}
                  </span>
                </div>
                <div className="text-sm text-ink-black line-clamp-2">
                  <LatexDisplay tex={`$$${question.preview_latex}$$`} />
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-pencil-gray/40 group-hover:text-blueprint-navy flex-shrink-0 transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      {questions.length > 3 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full mt-4 py-2 text-center font-condensed text-xs uppercase tracking-wider text-blueprint-navy hover:text-ink-black transition-colors border-t border-pencil-gray/10"
        >
          {showAll ? 'Show Less' : `Show ${questions.length - 3} More`}
        </button>
      )}
    </div>
  );
}

// Pitfalls Section - uses normalized pitfalls from schema
function Pitfalls({ pitfalls }: { pitfalls?: TopicPattern['pitfalls'] }) {
  // Pitfalls are already normalized by normalizePattern() in schemas.ts
  const items = pitfalls ?? [];

  if (items.length === 0) return null;

  return (
    <div className="bg-red-50/30 border border-stamp-red/20 rounded-sm p-5 warning-shake">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-5 h-5 text-stamp-red" />
        <h3 className="font-condensed text-xs uppercase tracking-wide text-stamp-red">
          Common Pitfalls
        </h3>
      </div>
      <ul className="space-y-3">
        {items.map((pitfall, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 p-3 bg-white rounded-sm border border-stamp-red/20"
          >
            <span className="font-mono text-stamp-red text-sm font-bold flex-shrink-0">!</span>
            <div>
              <p className="font-sans font-semibold text-sm text-ink-black mb-1">
                {pitfall.name}
              </p>
              <p className="font-sans text-sm text-pencil-gray">
                <LatexRenderer tex={pitfall.description} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Worked Example with Progressive Disclosure
function WorkedExample({
  example,
  colorScheme,
}: {
  example: NonNullable<TopicPattern['worked_example']>;
  colorScheme: ColorScheme;
}) {
  const [visibleSteps, setVisibleSteps] = useState(0);

  const totalSteps = example.solution_steps.length;
  const hasMoreSteps = visibleSteps < totalSteps;

  const showNextStep = () => {
    if (visibleSteps < totalSteps) {
      setVisibleSteps(prev => prev + 1);
    }
  };

  const showAllSteps = () => {
    setVisibleSteps(totalSteps);
  };

  const resetSteps = () => {
    setVisibleSteps(0);
  };

  // Get background color for step indicators
  const getStepColor = () => {
    switch (colorScheme.id) {
      case 'red':
        return '#C53030';
      case 'navy':
        return '#1E3A5F';
      case 'yellow':
        return '#B7791F';
      case 'purple':
        return '#7C3AED';
      default:
        return '#1E3A5F';
    }
  };

  return (
    <div className="bg-paper-cream border border-pencil-gray/20 rounded-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-pencil-gray/10">
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-1">
          Worked Example
        </h3>
        <p className="font-serif font-semibold text-lg text-ink-black">{example.title}</p>
      </div>

      <div className="p-5">
        {/* Problem - Always Visible */}
        <div className="p-4 bg-white rounded-sm border border-pencil-gray/20 mb-5 text-center">
          <p className="font-condensed text-xs uppercase text-pencil-gray mb-2">Problem</p>
          <LatexDisplay tex={`$$${example.problem_latex}$$`} />
        </div>

        {/* Solution Steps - Progressive Disclosure */}
        {visibleSteps > 0 && (
          <div className="space-y-0 mb-5">
            {example.solution_steps.slice(0, visibleSteps).map((step, idx) => (
              <div key={idx} className="timeline-step flex gap-4">
                {/* Step indicator and connector */}
                <div className="flex flex-col items-center">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm text-white flex-shrink-0"
                    style={{ backgroundColor: getStepColor() }}
                  >
                    {idx + 1}
                  </div>
                  {idx < visibleSteps - 1 && (
                    <div className="w-px flex-1 bg-pencil-gray/20 my-2 min-h-[40px]" />
                  )}
                </div>

                {/* Step content */}
                <div className={`flex-1 ${idx < visibleSteps - 1 ? 'pb-5' : ''}`}>
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-2">
                    {step.action}
                  </p>
                  {step.reasoning && (
                    <p className="font-sans text-xs text-pencil-gray mb-2">
                      <LatexRenderer
                        tex={toTeachingLine(
                          'Reasoning',
                          step.reasoning,
                          'Reasoning: connect this algebra move to the pattern signal.'
                        )}
                      />
                    </p>
                  )}
                  <div className="p-3 bg-white rounded-sm border border-pencil-gray/20">
                    <LatexDisplay tex={`$$${step.latex}$$`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Progress indicator */}
        {visibleSteps > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-1 bg-pencil-gray/20 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${(visibleSteps / totalSteps) * 100}%`,
                  backgroundColor: getStepColor(),
                }}
              />
            </div>
            <span className="font-mono text-xs text-pencil-gray">
              {visibleSteps}/{totalSteps}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {hasMoreSteps ? (
            <>
              <button
                onClick={showNextStep}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-wider rounded-sm hover:bg-blueprint-navy/90 transition-colors"
              >
                {visibleSteps === 0 ? 'Start Solution' : 'Next Step'}
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </button>
              {visibleSteps > 0 && (
                <button
                  onClick={showAllSteps}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-blueprint-navy text-blueprint-navy font-condensed text-xs uppercase tracking-wider rounded-sm hover:bg-blueprint-navy/5 transition-colors"
                >
                  Show All Steps
                </button>
              )}
            </>
          ) : visibleSteps > 0 ? (
            <button
              onClick={resetSteps}
              className="inline-flex items-center gap-2 px-4 py-2 border border-pencil-gray/30 text-pencil-gray font-condensed text-xs uppercase tracking-wider rounded-sm hover:border-pencil-gray hover:text-ink-black transition-colors"
            >
              Reset Solution
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function TopicPatternTab({ pattern, colorScheme, courseId }: TopicPatternTabProps) {
  return (
    <div className="space-y-8 tab-content">
      {/* Pattern Header */}
      <div className="border-b-2 border-pencil-gray/10 pb-6">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-xl flex items-center justify-center ${colorScheme.bgLight} border-2 ${colorScheme.borderColor}`}
          >
            <span className={`font-mono text-2xl font-bold ${colorScheme.color}`}>#</span>
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl md:text-3xl text-ink-black">
              {pattern.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Recognition Signal */}
      <div
        className={`p-5 rounded-sm border-l-4 ${colorScheme.borderColor}`}
        style={{ backgroundColor: colorScheme.id === 'red' ? 'rgba(197, 48, 48, 0.06)' : colorScheme.id === 'navy' ? 'rgba(30, 58, 95, 0.06)' : colorScheme.id === 'yellow' ? 'rgba(183, 121, 31, 0.06)' : 'rgba(124, 58, 237, 0.06)' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-8 h-8 rounded-full ${colorScheme.bgLight} flex items-center justify-center`}>
            <Info className={`w-4 h-4 ${colorScheme.color}`} />
          </div>
          <h2 className="font-condensed text-sm uppercase tracking-wide text-blueprint-navy">
            Recognition Signal
          </h2>
        </div>
        <p className="font-sans text-lg text-ink-black">
          <LatexRenderer tex={pattern.recognition_signal} />
        </p>
        <p className="font-sans text-xs text-pencil-gray mt-2">
          {toTeachingLine(
            'Recognition signal',
            pattern.recognition_signal,
            'Recognition signal: identify the visual structure before computing.'
          )}
        </p>
      </div>

      {/* Canonical Forms */}
      <CanonicalForms forms={pattern.canonical_forms} />

      {/* The Logic */}
      <div className="bg-paper-cream border border-pencil-gray/20 rounded-sm p-5">
        <h2 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-3">
          The Logic
        </h2>
        <p className="font-sans text-lg text-ink-black leading-relaxed">
          <LatexRenderer tex={pattern.logic} />
        </p>
        <p className="font-sans text-xs text-pencil-gray mt-2">
          {toTeachingLine(
            'Core logic',
            pattern.logic,
            'Core logic: this pattern works because each rewrite preserves structure.'
          )}
        </p>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <EfficiencyTrick trick={pattern.efficiency_trick} colorScheme={colorScheme} />
      )}

      {/* Pitfalls - normalized by schema */}
      <Pitfalls pitfalls={pattern.pitfalls} />

      {/* Worked Example */}
      {pattern.worked_example && (
        <WorkedExample example={pattern.worked_example} colorScheme={colorScheme} />
      )}

      {/* Related Questions */}
      {pattern.related_questions && pattern.related_questions.length > 0 && courseId && (
        <RelatedQuestions
          questions={pattern.related_questions}
          colorScheme={colorScheme}
          courseId={courseId}
        />
      )}
    </div>
  );
}
