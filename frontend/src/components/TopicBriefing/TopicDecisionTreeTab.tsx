// TopicDecisionTreeTab.tsx - Interactive decision tree with flowchart visualization
import { useState } from 'react';
import { RotateCcw, CheckCircle2, Lightbulb, ArrowRight, GitBranch } from 'lucide-react';
import type { DecisionTreeStep } from './types';
import { getColorScheme } from './types';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

interface TopicDecisionTreeTabProps {
  decisionTree?: DecisionTreeStep[];
  professorTips?: string[];
  patterns: { id: string; name: string }[];
  onPatternSelect: (patternId: string) => void;
}

export default function TopicDecisionTreeTab({
  decisionTree,
  professorTips,
  patterns,
  onPatternSelect,
}: TopicDecisionTreeTabProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [path, setPath] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const hasDecisionTree = decisionTree && decisionTree.length > 0;

  const handleAnswer = (answer: 'yes' | 'no') => {
    const newPath = [...path, answer];
    setPath(newPath);

    if (!hasDecisionTree) return;

    const step = decisionTree![currentStep];
    const nextResult = answer === 'yes' ? step.yes : step.no;

    if (nextResult) {
      // Check if result is a pattern reference
      const patternMatch = patterns.find(p =>
        nextResult.toLowerCase().includes(p.name.toLowerCase()) ||
        nextResult.toLowerCase().includes(p.id.toLowerCase().replace(/_/g, ' '))
      );

      if (patternMatch && nextResult.length < 50) {
        setResult(patternMatch.id);
      } else if (currentStep < decisionTree!.length - 1 && nextResult === 'Go to Step 2.') {
        setCurrentStep(currentStep + 1);
      } else {
        setResult(nextResult);
      }
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setPath([]);
    setResult(null);
  };

  const getPatternName = (patternId: string): string => {
    const pattern = patterns.find(p => p.id === patternId);
    return pattern?.name || patternId;
  };

  const getPatternIndex = (patternId: string): number => {
    return patterns.findIndex(p => p.id === patternId);
  };

  return (
    <div className="max-w-3xl mx-auto tab-content space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
            <GitBranch className="w-6 h-6 text-blueprint-navy" />
          </div>
          <h1 className="font-serif font-bold text-3xl text-ink-black">Decision Tree</h1>
        </div>
        <p className="font-sans text-pencil-gray mb-3">
          Follow the decision path to identify the correct pattern for your problem
        </p>
        {hasDecisionTree && (
          <button
            onClick={reset}
            className="text-xs text-blueprint-navy hover:text-ink-black inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Flowchart Visualization */}
      {hasDecisionTree && !result && (
        <div className="bg-paper-aged/30 border border-pencil-gray/20 rounded-sm p-6">
          <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-6">
            Decision Flow
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {decisionTree!.map((step, idx) => {
              const isActive = idx === currentStep;
              const isCompleted = idx < currentStep;

              return (
                <div key={idx} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm transition-all duration-300 ${
                      isCompleted
                        ? 'bg-blueprint-navy text-white'
                        : isActive
                          ? 'bg-blueprint-navy/20 text-blueprint-navy border-2 border-blueprint-navy'
                          : 'bg-pencil-gray/10 text-pencil-gray border-2 border-pencil-gray/20'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step.step}
                  </div>
                  {idx < decisionTree!.length - 1 && (
                    <div
                      className={`w-8 h-0.5 mx-1 transition-all duration-500 ${
                        isCompleted ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Question or Result */}
      {hasDecisionTree ? (
        result ? (
          /* Result View */
          <div className="decision-node bg-paper-cream border-2 border-blueprint-navy rounded-sm p-8 text-center relative overflow-hidden">
            {patterns.some(p => p.id === result) ? (
              /* Pattern Result */
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-sm">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-condensed text-xs uppercase tracking-wide text-green-700">
                    Identified Pattern
                  </span>
                </div>

                <div className="flex items-center justify-center gap-4">
                  {(() => {
                    const patternIdx = getPatternIndex(result);
                    const colorScheme = getColorScheme(patternIdx);
                    return (
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center ${colorScheme.bgLight} border-2 ${colorScheme.borderColor}`}
                      >
                        <span className={`font-mono text-xl font-bold ${colorScheme.color}`}>
                          {patternIdx + 1}
                        </span>
                      </div>
                    );
                  })()}
                  <div className="text-left">
                    <p className="font-serif text-2xl text-ink-black">{getPatternName(result)}</p>
                    <p className="font-condensed text-sm uppercase tracking-wide text-pencil-gray">
                      Pattern Type
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onPatternSelect(result)}
                  className="stamp-button inline-flex items-center gap-2 px-8 py-4 bg-blueprint-navy text-paper-cream font-condensed text-sm uppercase tracking-wide hover:bg-ink-black"
                >
                  Study {getPatternName(result)}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* Text Result (fallback) */
              <div>
                <div className="w-16 h-16 rounded-full bg-blueprint-navy/10 flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="w-8 h-8 text-blueprint-navy" />
                </div>
              <p className="font-serif text-xl text-ink-black mb-2">Result</p>
              <WorkbenchTextBlock text={result} className="font-sans text-pencil-gray mb-6 leading-relaxed" />
              <button
                onClick={reset}
                className="stamp-button inline-flex items-center gap-2 px-6 py-3 border-2 border-pencil-gray/30 text-ink-black font-condensed text-sm uppercase tracking-wide hover:bg-paper-cream"
              >
                  <RotateCcw className="w-4 h-4" />
                  Try Again
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Question View */
          <div className="space-y-6">
            {/* Question Card */}
            <div className="decision-node bg-white border-2 border-blueprint-navy rounded-sm p-8 relative">
              {/* Corner marks */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-blueprint-navy/30" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-blueprint-navy/30" />
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-blueprint-navy/30" />
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-blueprint-navy/30" />

              <div className="font-sans text-xl text-ink-black mb-8 text-center leading-relaxed">
                <WorkbenchTextBlock text={decisionTree![currentStep].question} />
              </div>

              <div className="flex justify-center gap-4">
                <button
                  onClick={() => handleAnswer('yes')}
                  className="stamp-button stamp-button-yes px-10 py-4 bg-blueprint-navy text-paper-cream font-condensed text-sm uppercase tracking-wide"
                  style={{ transform: 'rotate(-1deg)' }}
                >
                  Yes
                </button>
                <button
                  onClick={() => handleAnswer('no')}
                  className="stamp-button stamp-button-no px-10 py-4 border-2 border-pencil-gray/40 text-ink-black font-condensed text-sm uppercase tracking-wide bg-white"
                  style={{ transform: 'rotate(1deg)' }}
                >
                  No
                </button>
              </div>
            </div>

            {/* Path indicator */}
            {path.length > 0 && (
              <div className="flex items-center justify-center gap-2 text-sm text-pencil-gray">
                <span>Path:</span>
                {path.map((answer, idx) => (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded font-mono text-xs ${
                      answer === 'yes' ? 'bg-green-100 text-green-700' : 'bg-stamp-red/10 text-stamp-red'
                    }`}
                  >
                    {answer.toUpperCase()}
                  </span>
                ))}
              </div>
            )}
          </div>
        )
      ) : (
        /* No Decision Tree - Show Pattern Overview */
        <div className="bg-paper-aged/30 border border-pencil-gray/20 rounded-sm p-6 text-center">
          <p className="font-sans text-pencil-gray mb-4">
            No interactive decision tree available for this topic.
          </p>
          <p className="font-sans text-sm text-ink-black mb-6">
            Select a pattern from the tabs above to learn more.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {patterns.map((pattern, idx) => {
              const colorScheme = getColorScheme(idx);
              return (
                <button
                  key={pattern.id}
                  onClick={() => onPatternSelect(pattern.id)}
                  className={`px-4 py-2 rounded-sm border ${colorScheme.borderColor} ${colorScheme.bgLight} ${colorScheme.color} font-condensed text-sm uppercase tracking-wide hover:opacity-80 transition-opacity`}
                >
                  {pattern.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Professor Tips */}
      {professorTips && professorTips.length > 0 && (
        <div className="bg-yellow-50/50 border border-yellow-200/50 rounded-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-yellow-600" />
            <h3 className="font-condensed text-xs uppercase tracking-wide text-yellow-700">
              Professor Tips
            </h3>
          </div>
          <ul className="space-y-3">
            {professorTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono text-yellow-600 text-sm">•</span>
                <WorkbenchTextBlock text={tip} className="font-sans text-sm text-ink-black leading-relaxed" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick Pattern Reference */}
      <div className="bg-paper-aged/30 border border-pencil-gray/20 rounded-sm p-6">
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-4">
          Quick Pattern Reference
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {patterns.map((pattern, idx) => {
            const colorScheme = getColorScheme(idx);
            return (
              <button
                key={pattern.id}
                onClick={() => onPatternSelect(pattern.id)}
                className="flex items-center gap-3 p-3 bg-white rounded-sm border border-pencil-gray/20 hover:border-blueprint-navy/30 transition-colors text-left"
              >
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 ${colorScheme.bgLight}`}
                >
                  <span className={`font-mono text-sm font-bold ${colorScheme.color}`}>{idx + 1}</span>
                </div>
                <WorkbenchTextBlock text={pattern.name} className="font-sans text-sm text-ink-black" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
