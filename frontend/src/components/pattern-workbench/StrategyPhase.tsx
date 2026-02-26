import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, XCircle } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { canAccessStrategyStep } from './workbenchGating';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';
import WorkbenchTextBlock, { NotAvailable, WorkbenchList } from './WorkbenchTextBlock';

interface StrategyPhaseProps {
  pattern: Pattern;
  completedStepIds: string[];
  onCompleteStep: (stepId: string) => void;
  onComplete: () => void;
  onBack: () => void;
}

function normalizeAnswer(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function checkpointPasses(userAnswer: string, expectedAnswer: string): boolean {
  const normalizedUser = normalizeAnswer(userAnswer);
  const normalizedExpected = normalizeAnswer(expectedAnswer);

  if (!normalizedUser || !normalizedExpected) return false;
  if (normalizedUser === normalizedExpected) return true;
  if (normalizedUser.includes(normalizedExpected)) return true;
  if (normalizedExpected.includes(normalizedUser)) return true;

  const expectedTokens = normalizedExpected.split(' ').filter(Boolean);
  const userTokens = new Set(normalizedUser.split(' ').filter(Boolean));
  const overlap = expectedTokens.filter((token) => userTokens.has(token)).length;

  return overlap >= Math.max(1, Math.floor(expectedTokens.length * 0.6));
}

export default function StrategyPhase({
  pattern,
  completedStepIds,
  onCompleteStep,
  onComplete,
  onBack,
}: StrategyPhaseProps) {
  const strategy = pattern.workbench?.phase_2_strategy;
  const steps = strategy?.steps ?? [];
  const firstPracticeCard = pattern.workbench?.phase_3_practice?.problem_cards?.[0];
  const targetProblemText = firstPracticeCard?.task || '';
  const targetProblemLatex = firstPracticeCard?.prompt_latex || pattern.canonical_form_latex;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, { passed: boolean; message: string }>>({});

  const allComplete = useMemo(
    () => steps.length > 0 && steps.every((_, index) => completedStepIds.includes(`step-${index}`)),
    [completedStepIds, steps]
  );

  const nextAction = allComplete
    ? 'All Strategy checkpoints are complete. Continue to Practice.'
    : 'You are preparing for one concrete exam-style question below. Complete each checkpoint in order, then apply the method in Practice.';

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card p-6 space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">What To Do Now</p>
        <WorkbenchTextBlock text={nextAction} className="text-ink-black font-semibold" />
        <WorkbenchTextBlock text={strategy?.purpose} className="text-sm text-pencil-gray" />
        <div className="border border-blueprint-navy/20 bg-blueprint-navy/5 rounded p-4 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-wide text-blueprint-navy">Target Exam Question</p>
          {targetProblemText ? (
            <WorkbenchTextBlock text={targetProblemText} className="text-sm text-ink-black leading-relaxed" />
          ) : (
            <p className="text-sm text-pencil-gray">Not available</p>
          )}
          <WorkbenchTextBlock text={targetProblemLatex ? `$$${targetProblemLatex}$$` : 'Not available'} className="text-sm text-ink-black" />
        </div>
      </div>

      {steps.length === 0 ? (
        <div className="workbench-card p-6">
          <NotAvailable className="text-pencil-gray" />
        </div>
      ) : (
        <div className="space-y-4">
          {steps.map((step, index) => {
            const stepId = `step-${index}`;
            const unlocked = canAccessStrategyStep(index, completedStepIds.length);
            const completed = completedStepIds.includes(stepId);
            const checkpointQuestion = step.checkpoint?.question ?? '';
            const checkpointAnswer = step.checkpoint?.answer ?? '';
            const currentFeedback = feedback[stepId];

            return (
              <div key={stepId} className={`workbench-card border ${completed ? 'border-forest-green/40' : 'border-pencil-gray/20'}`}>
                {!unlocked ? (
                  <div className="p-5 bg-paper-aged/40 text-sm text-pencil-gray flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Step locked. Pass the previous checkpoint to unlock this step.
                  </div>
                ) : (
                  <div className="p-6 space-y-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Step {index + 1}</p>
                      <h3 className="font-serif text-lg text-ink-black">{step.title ?? 'Not available'}</h3>
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Instruction</p>
                      <WorkbenchTextBlock text={step.instruction} className="text-ink-black" />
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Why</p>
                      <WorkbenchTextBlock text={step.why} className="text-sm text-ink-black" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray mb-2">How To</p>
                        <WorkbenchList items={step.how_to} className="list-disc pl-5 space-y-1 text-sm text-ink-black" />
                      </div>
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray mb-2">Common Errors</p>
                        <WorkbenchList items={step.common_errors} className="list-disc pl-5 space-y-1 text-sm text-ink-black" />
                      </div>
                    </div>

                    <div className="border border-pencil-gray/20 rounded p-4 bg-paper-aged/40 space-y-3">
                      <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Checkpoint</p>
                      <WorkbenchTextBlock text={checkpointQuestion} className="text-ink-black font-semibold" />

                      <textarea
                        value={answers[stepId] ?? ''}
                        onChange={(event) => setAnswers((previous) => ({ ...previous, [stepId]: event.target.value }))}
                        placeholder="Type your answer"
                        className="w-full min-h-20 border border-pencil-gray/30 bg-white p-3 text-sm text-ink-black focus:outline-none focus:border-blueprint-navy"
                        disabled={completed}
                      />

                      {!completed && (
                        <button
                          type="button"
                          onClick={() => {
                            const userAnswer = answers[stepId] ?? '';
                            const passed = checkpointPasses(userAnswer, checkpointAnswer);
                            setAttempts((previous) => ({ ...previous, [stepId]: (previous[stepId] ?? 0) + 1 }));
                            setFeedback((previous) => ({
                              ...previous,
                              [stepId]: {
                                passed,
                                message: passed
                                  ? 'Checkpoint passed. Next step unlocked.'
                                  : 'Checkpoint not passed. Review the expected answer and retry.',
                              },
                            }));
                            if (passed) {
                              onCompleteStep(stepId);
                            }
                          }}
                          className="px-4 py-2 border border-blueprint-navy/30 bg-blueprint-navy/5 text-blueprint-navy font-mono text-xs uppercase"
                        >
                          Checkpoint Check
                        </button>
                      )}

                      {currentFeedback && (
                        <div className={`p-3 border rounded ${currentFeedback.passed ? 'border-forest-green/40 bg-forest-green/5' : 'border-stamp-red/40 bg-stamp-red/5'}`}>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            {currentFeedback.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-forest-green" />
                            ) : (
                              <XCircle className="w-4 h-4 text-stamp-red" />
                            )}
                            <span>{currentFeedback.message}</span>
                          </div>
                          <div className="mt-2 text-sm text-ink-black">
                            <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Expected Answer</p>
                            <WorkbenchTextBlock text={checkpointAnswer} />
                          </div>
                          <div className="mt-2 text-sm text-ink-black">
                            <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Explanation</p>
                            <WorkbenchTextBlock text={step.checkpoint?.explanation} />
                          </div>
                          <p className="mt-2 text-xs text-pencil-gray">Attempts: {attempts[stepId] ?? 1}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-3">
        <ContinueButton label="Back" onClick={onBack} variant="strategy" icon={<ArrowLeft className="w-4 h-4" />} />
        {allComplete ? (
          <ContinueButtonContainer variant="success">
            <ContinueButton label="Continue to Practice" onClick={onComplete} variant="strategy" isFinal />
          </ContinueButtonContainer>
        ) : (
          <ContinueButton label="Complete All Checkpoints" onClick={() => {}} variant="strategy" disabled />
        )}
      </div>
    </div>
  );
}
