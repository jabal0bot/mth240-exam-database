import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, XCircle } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import type { PracticeProgress } from '../../hooks/usePatternProgress';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';
import WorkbenchTextBlock, { NotAvailable } from './WorkbenchTextBlock';
import { getPracticeCorrectRequired, isPracticePassed } from './workbenchGating';

interface PracticePhaseProps {
  pattern: Pattern;
  currentProgress: PracticeProgress;
  onProgressChange: (progress: PracticeProgress) => void;
  onComplete: () => void;
  onBack: () => void;
}

type PracticeCard = {
  id: string;
  difficulty: string;
  task?: string;
  promptLatex?: string;
  source?: string;
  solutionSteps?: string[];
  finalAnswerLatex?: string;
  verification?: string;
  isVariantDrill?: boolean;
  variantNote?: string;
};

function toDisplayMath(value?: string): string | undefined {
  if (!value || value.trim().length === 0) return undefined;
  const trimmed = value.trim();
  if (trimmed.includes('$') || trimmed.includes('\\(') || trimmed.includes('\\[')) {
    return trimmed;
  }
  return `$$${trimmed}$$`;
}

function toVariantCards(pattern: Pattern): PracticeCard[] {
  const cards: PracticeCard[] = [];
  for (const drill of pattern.variant_drills ?? []) {
    const baseId = drill.id ?? 'variant-drill';
    if (drill.question_variant_1) {
      cards.push({
        id: `${baseId}-a`,
        difficulty: 'Exam-Style',
        task: 'Variant Drill A',
        promptLatex: drill.question_variant_1,
        source: 'variant_drill',
        solutionSteps: [drill.significance ?? '', drill.action_item ?? ''],
        verification: drill.workbench_drill_plan?.student_check,
        isVariantDrill: true,
        variantNote: drill.workbench_drill_plan?.use_in_phase_3_practice,
      });
    }
    if (drill.question_variant_2) {
      cards.push({
        id: `${baseId}-b`,
        difficulty: 'Exam-Style',
        task: 'Variant Drill B',
        promptLatex: drill.question_variant_2,
        source: 'variant_drill',
        solutionSteps: [drill.significance ?? '', drill.action_item ?? ''],
        verification: drill.workbench_drill_plan?.student_check,
        isVariantDrill: true,
        variantNote: drill.workbench_drill_plan?.use_in_phase_3_practice,
      });
    }
  }
  return cards;
}

function getUnlockIndex(
  difficultyOrder: string[],
  cards: PracticeCard[],
  answersByCard: Record<string, boolean>,
  progressiveUnlock: boolean
): number {
  if (!progressiveUnlock) {
    return Math.max(0, difficultyOrder.length - 1);
  }

  let index = 0;
  for (let i = 0; i < difficultyOrder.length; i += 1) {
    const level = difficultyOrder[i];
    const cardsAtLevel = cards.filter((card) => card.difficulty === level);
    if (cardsAtLevel.length === 0) {
      index = i;
      continue;
    }

    const allAnswered = cardsAtLevel.every((card) => typeof answersByCard[card.id] === 'boolean');
    if (!allAnswered) {
      return i;
    }
    index = i + 1;
  }

  return Math.min(index, Math.max(0, difficultyOrder.length - 1));
}

export default function PracticePhase({
  pattern,
  currentProgress,
  onProgressChange,
  onComplete,
  onBack,
}: PracticePhaseProps) {
  const practice = pattern.workbench?.phase_3_practice;
  const correctRequired = getPracticeCorrectRequired(practice);
  const progressiveUnlock = Boolean(practice?.pass_rule?.unlock_progressive);

  const baseCards = useMemo<PracticeCard[]>(() => {
    return (practice?.problem_cards ?? []).map((card, index) => ({
      id: card.id ?? `problem-${index}`,
      difficulty: card.difficulty ?? 'Easy',
      task: card.task,
      promptLatex: card.prompt_latex,
      source: card.source,
      solutionSteps: card.solution?.steps ?? [],
      finalAnswerLatex: card.solution?.final_answer_latex,
      verification: card.solution?.verification,
      isVariantDrill: false,
    }));
  }, [practice?.problem_cards]);

  const cards = useMemo(() => [...baseCards, ...toVariantCards(pattern)], [baseCards, pattern]);

  const [answersByCard, setAnswersByCard] = useState<Record<string, boolean>>(currentProgress.answersByCard ?? {});
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const difficultyOrder = useMemo(() => {
    const declared = practice?.difficulty_order ?? [];
    const observed = cards.map((card) => card.difficulty);
    const merged = [...declared, ...observed];
    return [...new Set(merged)];
  }, [cards, practice?.difficulty_order]);

  const answered = useMemo(
    () => Object.values(answersByCard).filter((value) => typeof value === 'boolean').length,
    [answersByCard]
  );
  const correct = useMemo(
    () => Object.values(answersByCard).filter((value) => value === true).length,
    [answersByCard]
  );

  const unlockIndex = useMemo(
    () => getUnlockIndex(difficultyOrder, cards, answersByCard, progressiveUnlock),
    [answersByCard, cards, difficultyOrder, progressiveUnlock]
  );

  const passed = isPracticePassed(correct, practice);

  useEffect(() => {
    onProgressChange({
      answersByCard,
      answered,
      correct,
      correctRequired,
      unlockedDifficultyIndex: unlockIndex,
      passed,
    });
  }, [answersByCard, answered, correct, correctRequired, onProgressChange, passed, unlockIndex]);

  const total = cards.length;
  const nextAction = passed
    ? 'Practice pass rule complete. Continue to Mastery.'
    : `Mark each problem after attempting it. You need ${correctRequired} correct to unlock Mastery.`;

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card p-6 space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">What To Do Now</p>
        <WorkbenchTextBlock text={nextAction} className="text-ink-black font-semibold" />
        <WorkbenchTextBlock text={practice?.purpose} className="text-sm text-pencil-gray" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Answered</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{answered}/{total}</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Correct</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{correct}</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Required</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{correctRequired}</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Unlock</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{progressiveUnlock ? 'Progressive' : 'All Open'}</p>
          </div>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="workbench-card p-6">
          <NotAvailable className="text-pencil-gray" />
        </div>
      ) : (
        <div className="space-y-4">
          {difficultyOrder.map((difficulty, levelIndex) => {
            const levelCards = cards.filter((card) => card.difficulty === difficulty);
            if (levelCards.length === 0) return null;

            const unlocked = !progressiveUnlock || levelIndex <= unlockIndex;

            return (
              <div key={difficulty} className="workbench-card p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg text-ink-black">{difficulty}</h3>
                  {!unlocked && (
                    <span className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Locked</span>
                  )}
                </div>

                {!unlocked ? (
                  <p className="text-sm text-pencil-gray">Complete all cards in the current difficulty to unlock this level.</p>
                ) : (
                  <div className="space-y-3">
                    {levelCards.map((card, index) => {
                      const answer = answersByCard[card.id];
                      const isAnswered = typeof answer === 'boolean';
                      const isCorrect = answer === true;
                      const prompt = toDisplayMath(card.promptLatex);

                      return (
                        <div key={card.id} className="border border-pencil-gray/20 rounded p-4 bg-paper-cream space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">
                                {card.task ?? 'Task'} {index + 1}
                              </p>
                              {card.isVariantDrill && (
                                <p className="font-mono text-[10px] uppercase tracking-wide text-blueprint-navy">Variant Drill</p>
                              )}
                            </div>
                            <span className="library-stamp text-[9px]" title="Question source">
                              {card.source ?? 'Not available'}
                            </span>
                          </div>

                          <div className="rounded-sm border border-blueprint-navy/15 bg-paper-aged/70 p-3 space-y-2">
                            <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Question</p>
                            {card.task ? (
                              <WorkbenchTextBlock text={card.task} className="text-sm font-medium text-ink-black leading-relaxed space-y-1" />
                            ) : null}
                            <WorkbenchTextBlock text={prompt} className="text-base text-ink-black leading-relaxed space-y-1" />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setAnswersByCard((previous) => ({ ...previous, [card.id]: true }))}
                              className={`px-3 py-1.5 border font-mono text-xs uppercase ${
                                answer === true ? 'border-forest-green text-forest-green bg-forest-green/5' : 'border-pencil-gray/30 text-ink-black'
                              }`}
                            >
                              Solved Correctly
                            </button>
                            <button
                              type="button"
                              onClick={() => setAnswersByCard((previous) => ({ ...previous, [card.id]: false }))}
                              className={`px-3 py-1.5 border font-mono text-xs uppercase ${
                                answer === false ? 'border-stamp-red text-stamp-red bg-stamp-red/5' : 'border-pencil-gray/30 text-ink-black'
                              }`}
                            >
                              Need Review
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedSolutions((previous) => ({ ...previous, [card.id]: !previous[card.id] }))}
                              className="px-3 py-1.5 border border-pencil-gray/30 font-mono text-xs uppercase inline-flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {expandedSolutions[card.id] ? 'Hide Solution' : 'View Solution'}
                            </button>
                          </div>

                          {isAnswered && (
                            <div className={`p-3 border rounded text-sm ${isCorrect ? 'border-forest-green/40 bg-forest-green/5' : 'border-stamp-red/40 bg-stamp-red/5'}`}>
                              <div className="flex items-center gap-2 font-semibold">
                                {isCorrect ? <CheckCircle2 className="w-4 h-4 text-forest-green" /> : <XCircle className="w-4 h-4 text-stamp-red" />}
                                <span>{isCorrect ? 'Great. Keep momentum.' : 'Review now, then retry this family.'}</span>
                              </div>
                            </div>
                          )}

                          {expandedSolutions[card.id] && (
                            <div className="border border-pencil-gray/20 rounded p-3 bg-white space-y-2 text-sm">
                              <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Solution Steps</p>
                              {card.solutionSteps && card.solutionSteps.length > 0 ? (
                                <div className="space-y-2">
                                  {card.solutionSteps.map((step, stepIndex) => (
                                    <div
                                      key={`${card.id}-step-${stepIndex}`}
                                      className="relative rounded-sm border border-blueprint-navy/12 bg-paper-cream/75 py-2 pl-10 pr-3"
                                    >
                                      <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-blueprint-navy text-[11px] font-semibold text-paper-cream">
                                        {stepIndex + 1}
                                      </span>
                                      <WorkbenchTextBlock text={step} className="text-ink-black leading-relaxed space-y-1" />
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <NotAvailable className="text-pencil-gray" />
                              )}

                              <div>
                                <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Final Answer</p>
                                <WorkbenchTextBlock
                                  text={toDisplayMath(card.finalAnswerLatex)}
                                  className="text-ink-black"
                                />
                              </div>

                              <div>
                                <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Verification</p>
                                <WorkbenchTextBlock text={card.verification} className="text-ink-black" />
                              </div>

                              {card.variantNote && (
                                <div>
                                  <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Variant Note</p>
                                  <WorkbenchTextBlock text={card.variantNote} className="text-ink-black" />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="workbench-card p-6">
        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray mb-1">Generated Content Notice</p>
        <WorkbenchTextBlock text={pattern.workbench?.generated_content_notice} className="text-sm text-pencil-gray" />
      </div>

      <div className="flex gap-3">
        <ContinueButton label="Back" onClick={onBack} variant="practice" icon={<ArrowLeft className="w-4 h-4" />} />
        {passed ? (
          <ContinueButtonContainer variant="success">
            <ContinueButton label="Continue to Mastery" onClick={onComplete} variant="practice" isFinal />
          </ContinueButtonContainer>
        ) : (
          <ContinueButton label="Need More Correct" onClick={() => {}} variant="practice" disabled />
        )}
      </div>
    </div>
  );
}
