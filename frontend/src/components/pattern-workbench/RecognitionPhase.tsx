import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lock, XCircle } from 'lucide-react';
import type { RecognitionProgress } from '../../hooks/usePatternProgress';
import type { Pattern } from '../../types/pattern';
import type { WorkbenchRecognitionFlashcard, WorkbenchRecognitionQuizItem, WorkbenchSpotItItem } from '../../types/pattern';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';
import WorkbenchTextBlock, { NotAvailable } from './WorkbenchTextBlock';
import {
  computeRecognitionWeightedPercent,
  getRecognitionGating,
  isRecognitionPassed,
  isRecognitionQuizUnlocked,
  percent,
} from './workbenchGating';

interface RecognitionPhaseProps {
  pattern: Pattern;
  currentProgress: RecognitionProgress;
  onProgressChange: (progress: RecognitionProgress) => void;
  onComplete: () => void;
}

function renderFlashcardFront(card: WorkbenchRecognitionFlashcard) {
  const front = card.front;
  if (!front) {
    return <NotAvailable className="text-sm text-pencil-gray" />;
  }

  if (front.latex) {
    return <WorkbenchTextBlock text={`$${front.latex}$`} className="text-base text-ink-black" />;
  }

  return <WorkbenchTextBlock text={front.text} className="text-base text-ink-black" />;
}

function SpotItItemCard({
  item,
  index,
  answer,
  onAnswer,
}: {
  item: WorkbenchSpotItItem;
  index: number;
  answer: boolean | undefined;
  onAnswer: (value: boolean) => void;
}) {
  const isAnswered = typeof answer === 'boolean';
  const isCorrect = isAnswered && answer === Boolean(item.is_match);

  return (
    <div className="border border-pencil-gray/20 bg-paper-cream rounded p-4 space-y-3">
      <div className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Spot-It {index + 1}</div>
      <WorkbenchTextBlock text={item.prompt_latex ? `$${item.prompt_latex}$` : undefined} className="text-ink-black text-base" />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onAnswer(true)}
          className={`px-3 py-1.5 border font-mono text-xs uppercase ${
            answer === true ? 'border-forest-green text-forest-green bg-forest-green/5' : 'border-pencil-gray/30 text-ink-black'
          }`}
        >
          Match
        </button>
        <button
          type="button"
          onClick={() => onAnswer(false)}
          className={`px-3 py-1.5 border font-mono text-xs uppercase ${
            answer === false ? 'border-stamp-red text-stamp-red bg-stamp-red/5' : 'border-pencil-gray/30 text-ink-black'
          }`}
        >
          Not Match
        </button>
      </div>

      {isAnswered && (
        <div className={`p-3 border rounded text-sm ${isCorrect ? 'border-forest-green/40 bg-forest-green/5' : 'border-stamp-red/40 bg-stamp-red/5'}`}>
          <div className="flex items-center gap-2 font-semibold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-forest-green" /> : <XCircle className="w-4 h-4 text-stamp-red" />}
            <span>{isCorrect ? 'Correct' : 'Not correct'}</span>
          </div>
          <div className="mt-2 space-y-1">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray mr-2">Key Cue</span>
              <WorkbenchTextBlock text={item.key_cue} className="text-sm text-ink-black" />
            </div>
            <WorkbenchTextBlock text={item.explanation} className="text-sm text-ink-black" />
          </div>
        </div>
      )}
    </div>
  );
}

function QuizItemCard({
  item,
  index,
  selectedIndex,
  onSelect,
}: {
  item: WorkbenchRecognitionQuizItem;
  index: number;
  selectedIndex: number | undefined;
  onSelect: (value: number) => void;
}) {
  const isAnswered = typeof selectedIndex === 'number';
  const isCorrect = isAnswered && selectedIndex === item.answer_index;

  return (
    <div className="border border-pencil-gray/20 bg-paper-cream rounded p-4 space-y-3">
      <div className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">Quiz {index + 1}</div>
      <WorkbenchTextBlock text={item.question} className="text-ink-black font-semibold" />

      <div className="space-y-2">
        {(item.choices ?? []).map((choice, choiceIndex) => {
          const selected = selectedIndex === choiceIndex;
          return (
            <button
              key={`${index}-${choiceIndex}`}
              type="button"
              onClick={() => onSelect(choiceIndex)}
              className={`w-full text-left border rounded p-3 text-sm ${
                selected
                  ? isAnswered && choiceIndex === item.answer_index
                    ? 'border-forest-green/40 bg-forest-green/5'
                    : 'border-stamp-red/40 bg-stamp-red/5'
                  : 'border-pencil-gray/20 bg-white'
              }`}
            >
              <WorkbenchTextBlock text={choice} className="text-ink-black" />
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className={`p-3 border rounded text-sm ${isCorrect ? 'border-forest-green/40 bg-forest-green/5' : 'border-stamp-red/40 bg-stamp-red/5'}`}>
          <div className="flex items-center gap-2 font-semibold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-forest-green" /> : <XCircle className="w-4 h-4 text-stamp-red" />}
            <span>{isCorrect ? 'Correct' : 'Not correct'}</span>
          </div>
          <WorkbenchTextBlock text={item.explanation} className="mt-2 text-sm text-ink-black" />
        </div>
      )}
    </div>
  );
}

export default function RecognitionPhase({
  pattern,
  currentProgress,
  onProgressChange,
  onComplete,
}: RecognitionPhaseProps) {
  const recognition = pattern.workbench?.phase_1_recognition;
  const flashcards = recognition?.flashcards ?? [];
  const spotItems = recognition?.spot_it?.items ?? [];
  const quizItems = recognition?.recognition_quiz?.items ?? [];

  const [revealedFlashcards, setRevealedFlashcards] = useState<Record<number, boolean>>({});
  const [spotAnswers, setSpotAnswers] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const gating = getRecognitionGating(recognition);

  const spotCorrect = useMemo(
    () => Object.entries(spotAnswers).filter(([idx, answer]) => answer === Boolean(spotItems[Number(idx)]?.is_match)).length,
    [spotAnswers, spotItems]
  );
  const quizCorrect = useMemo(
    () => Object.entries(quizAnswers).filter(([idx, answer]) => answer === (quizItems[Number(idx)]?.answer_index ?? -1)).length,
    [quizAnswers, quizItems]
  );

  const spotPercent = percent(spotCorrect, spotItems.length);
  const quizPercent = percent(quizCorrect, quizItems.length);
  const quizUnlocked = isRecognitionQuizUnlocked(spotPercent, recognition);
  const weightedPercent = computeRecognitionWeightedPercent(spotPercent, quizPercent, recognition);
  const passed = isRecognitionPassed(spotPercent, quizPercent, recognition);

  useEffect(() => {
    onProgressChange({
      spotItPercent: spotPercent,
      quizPercent,
      weightedPercent,
      quizUnlocked,
      passed,
    });
  }, [onProgressChange, passed, quizPercent, quizUnlocked, spotPercent, weightedPercent]);

  const nextAction = !quizUnlocked
    ? `Answer Spot-It cards until you reach ${gating.spot_it_min_percent_to_unlock_quiz}% to unlock the quiz.`
    : !passed
      ? `Raise your weighted score to ${gating.pass_min_percent}% to unlock Strategy.`
      : 'Recognition pass achieved. Continue to Strategy.';

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card p-6 space-y-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">What To Do Now</p>
          <WorkbenchTextBlock text={nextAction} className="text-ink-black font-semibold mt-1" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Spot-It</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{spotPercent}%</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Quiz</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{quizPercent}%</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Weighted</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{weightedPercent}%</p>
          </div>
          <div className="border border-pencil-gray/20 p-3 rounded bg-paper-aged/60">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Pass Gate</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{gating.pass_min_percent}%</p>
          </div>
        </div>

        <div className="text-sm text-pencil-gray">
          <WorkbenchTextBlock text={recognition?.purpose} />
        </div>
      </div>

      <div className="workbench-card p-6 space-y-4">
        <h3 className="font-serif text-lg text-ink-black">Flashcards</h3>
        {flashcards.length === 0 ? (
          <NotAvailable className="text-pencil-gray" />
        ) : (
          <div className="grid gap-3">
            {flashcards.map((card, index) => {
              const revealed = Boolean(revealedFlashcards[index]);
              return (
                <div key={`flash-${index}`} className="border border-pencil-gray/20 rounded p-4 bg-paper-cream">
                  <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray mb-2">Card {index + 1}</p>
                  {renderFlashcardFront(card)}
                  <button
                    type="button"
                    onClick={() => setRevealedFlashcards((previous) => ({ ...previous, [index]: !previous[index] }))}
                    className="mt-3 px-3 py-1.5 border border-pencil-gray/30 font-mono text-xs uppercase"
                  >
                    {revealed ? 'Hide Back' : 'Reveal Back'}
                  </button>
                  {revealed && (
                    <div className="mt-3 border-t border-pencil-gray/15 pt-3 space-y-1">
                      <p className="font-semibold text-ink-black text-sm">{card.back?.title ?? 'Not available'}</p>
                      <WorkbenchTextBlock text={card.back?.explanation} className="text-sm text-ink-black" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="workbench-card p-6 space-y-4">
        <h3 className="font-serif text-lg text-ink-black">Spot-It</h3>
        <WorkbenchTextBlock text={recognition?.spot_it?.instructions} className="text-sm text-pencil-gray" />
        {spotItems.length === 0 ? (
          <NotAvailable className="text-pencil-gray" />
        ) : (
          <div className="space-y-3">
            {spotItems.map((item, index) => (
              <SpotItItemCard
                key={`spot-${index}`}
                item={item}
                index={index}
                answer={spotAnswers[index]}
                onAnswer={(value) => setSpotAnswers((previous) => ({ ...previous, [index]: value }))}
              />
            ))}
          </div>
        )}
      </div>

      <div className="workbench-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-lg text-ink-black">Recognition Quiz</h3>
          {!quizUnlocked && (
            <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide font-mono text-pencil-gray">
              <Lock className="w-3.5 h-3.5" /> Locked
            </span>
          )}
        </div>

        {!quizUnlocked ? (
          <p className="text-sm text-pencil-gray">
            Quiz unlocks at {gating.spot_it_min_percent_to_unlock_quiz}% Spot-It. Current: {spotPercent}%.
          </p>
        ) : (
          <>
            <WorkbenchTextBlock text={recognition?.recognition_quiz?.instructions} className="text-sm text-pencil-gray" />
            {quizItems.length === 0 ? (
              <NotAvailable className="text-pencil-gray" />
            ) : (
              <div className="space-y-3">
                {quizItems.map((item, index) => (
                  <QuizItemCard
                    key={`quiz-${index}`}
                    item={item}
                    index={index}
                    selectedIndex={quizAnswers[index]}
                    onSelect={(value) => setQuizAnswers((previous) => ({ ...previous, [index]: value }))}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {passed && (
        <ContinueButtonContainer title="Recognition Complete" variant="success">
          <ContinueButton
            label="Continue to Strategy"
            onClick={onComplete}
            variant="recognition"
            isFinal
          />
        </ContinueButtonContainer>
      )}

      {!passed && currentProgress.passed && (
        <p className="text-xs text-pencil-gray">Recognition was previously passed for this pattern.</p>
      )}
    </div>
  );
}
