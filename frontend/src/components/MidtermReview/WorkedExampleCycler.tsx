import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lightbulb, AlertCircle, CheckCircle2, Zap, BookOpen } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import type { WorkedExample } from '../../types/midtermReview';

interface WorkedExampleCyclerProps {
  example: WorkedExample;
  activityNumber: number;
}

type CardType = 'pattern' | 'insight' | 'solution' | 'pitfalls' | 'verification';

export default function WorkedExampleCycler({ example, activityNumber }: WorkedExampleCyclerProps) {
  const [currentCard, setCurrentCard] = useState<CardType>('pattern');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const questionNarrative =
    example.questionText?.trim() ||
    example.prompt?.trim() ||
    example.stem?.trim() ||
    example.title?.trim() ||
    'Not available';
  const questionExpression = example.questionLatex?.trim() || '';

  const cards: CardType[] = ['pattern', 'insight', 'solution', 'pitfalls', 'verification'];
  const currentIndex = cards.indexOf(currentCard);

  const nextCard = () => {
    if (currentCard === 'solution' && currentStepIndex < example.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else if (currentIndex < cards.length - 1) {
      setCurrentCard(cards[currentIndex + 1]);
      setCurrentStepIndex(0);
    }
  };

  const prevCard = () => {
    if (currentCard === 'solution' && currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    } else if (currentIndex > 0) {
      setCurrentCard(cards[currentIndex - 1]);
      if (cards[currentIndex - 1] === 'solution') {
        setCurrentStepIndex(example.steps.length - 1);
      }
    }
  };

  // CARD 1: Pattern Recognition (The "First 10 Seconds")
  const PatternCard = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
          <Lightbulb className="w-6 h-6 text-blueprint-navy" />
        </div>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy">First 10 Seconds</span>
          <h3 className="font-serif text-lg text-ink-black">Pattern Recognition</h3>
        </div>
      </div>

      {example.patternHint && (
        <div className="bg-blueprint-navy/5 border-2 border-blueprint-navy/20 rounded-sm p-6">
          <h4 className="font-serif text-base font-semibold text-blueprint-navy mb-3">
            {example.patternHint.title}
          </h4>
          <div className="text-blueprint-navy">
            <LatexRenderer tex={example.patternHint.katex} />
          </div>
        </div>
      )}

      <div className="bg-blueprint-navy/5 border-l-4 border-blueprint-navy/40 p-4">
        <p className="font-sans text-sm text-blueprint-navy">
          <strong>Before looking at the solution:</strong> Can you identify the method just from the structure?
        </p>
      </div>
    </div>
  );

  // CARD 2: Key Insight
  const InsightCard = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
          <BookOpen className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-amber-600">Understanding</span>
          <h3 className="font-serif text-lg text-ink-black">Key Insight</h3>
        </div>
      </div>

      {example.educationalNotes && (
        <div className="space-y-4">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-sm p-5">
            <h4 className="font-serif text-base font-semibold text-amber-900 mb-2">What to Recognize</h4>
            <WorkbenchTextBlock text={example.educationalNotes.keyInsight} className="font-sans text-sm text-amber-800 leading-relaxed space-y-1" />
          </div>

          <div className="bg-white border border-ink-black/10 rounded-sm p-5">
            <h4 className="font-condensed text-[10px] uppercase tracking-[0.2em] text-pencil-gray mb-2">Concept Demonstrated</h4>
            <WorkbenchTextBlock text={example.educationalNotes.conceptDemonstrated} className="font-sans text-sm text-ink-black leading-relaxed space-y-1" />
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-sm p-5">
            <h4 className="font-serif text-base font-semibold text-red-900 mb-2">Common Misconception</h4>
            <WorkbenchTextBlock text={example.educationalNotes.commonMisconception} className="font-sans text-sm text-red-800 leading-relaxed space-y-1" />
          </div>
        </div>
      )}
    </div>
  );

  // CARD 3: Solution Steps (cycling through each step)
  const SolutionCard = () => {
    const step = example.steps[currentStepIndex];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blueprint-navy flex items-center justify-center text-paper-cream font-mono font-bold">
              {step.stepNumber}
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
                Step {currentStepIndex + 1} of {example.steps.length}
              </span>
              <h3 className="font-serif text-lg text-ink-black">Solution</h3>
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-ink-black/10 rounded-sm p-5">
          <h4 className="font-serif text-base font-semibold text-ink-black mb-3">{step.action}</h4>

          {step.latex && (
            <div className="bg-paper-cream border border-ink-black/5 rounded-sm p-4 mb-4 overflow-x-auto">
              <LatexRenderer tex={step.latex} />
            </div>
          )}

          <WorkbenchTextBlock
            text={step.explanation}
            className="font-sans text-sm text-ink-black leading-relaxed space-y-2"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-green-50 border border-green-200 rounded-sm p-3">
            <span className="font-condensed text-[10px] uppercase tracking-wider text-green-700 block mb-1">Key Concept</span>
            <WorkbenchTextBlock text={step.keyConcept} className="font-sans text-xs text-green-800 leading-relaxed" />
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-sm p-3">
            <span className="font-condensed text-[10px] uppercase tracking-wider text-amber-700 block mb-1">Watch Out For</span>
            <WorkbenchTextBlock text={step.watchOutFor} className="font-sans text-xs text-amber-800 leading-relaxed" />
          </div>
        </div>
      </div>
    );
  };

  // CARD 4: Pitfalls & Professor Tips
  const PitfallsCard = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-red-600">Exam Success</span>
          <h3 className="font-serif text-lg text-ink-black">Common Pitfalls</h3>
        </div>
      </div>

      <div className="space-y-3">
        {example.commonPitfalls.map((pitfall, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-sm p-3"
          >
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center font-mono text-xs">
              {index + 1}
            </span>
            <WorkbenchTextBlock text={pitfall} className="font-sans text-sm text-red-800 leading-relaxed" />
          </motion.div>
        ))}
      </div>

      <div className="bg-blueprint-navy/5 border-2 border-blueprint-navy/20 rounded-sm p-5">
        <h4 className="font-serif text-base font-semibold text-blueprint-navy mb-2">Professor&apos;s Emphasis</h4>
        <WorkbenchTextBlock text={example.educationalNotes?.professorEmphasis} className="font-sans text-sm text-ink-black leading-relaxed space-y-1" />
      </div>
    </div>
  );

  // CARD 5: Verification & Final Answer
  const VerificationCard = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-green-600">Final</span>
          <h3 className="font-serif text-lg text-ink-black">Answer & Verification</h3>
        </div>
      </div>

      <div className="bg-green-50 border-2 border-green-200 rounded-sm p-6 text-center">
        <span className="font-condensed text-[10px] uppercase tracking-[0.2em] text-green-700 block mb-2">Final Answer</span>
        <div className="text-green-900">
          <LatexRenderer tex={example.finalAnswerLatex} />
        </div>
      </div>

      <div className="bg-white border border-ink-black/10 rounded-sm p-5">
        <h4 className="font-serif text-base font-semibold text-ink-black mb-2">Verification</h4>
        <WorkbenchTextBlock text={example.professorSolution} className="font-sans text-sm text-pencil-gray mb-3 leading-relaxed space-y-1" />
      </div>

      {example.tricksToMakeItFaster.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-serif text-base font-semibold text-ink-black flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            Speed Tips
          </h4>
          {example.tricksToMakeItFaster.map((tip, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-sm p-3"
            >
              <span className="text-amber-500 font-mono text-xs">▸</span>
              <WorkbenchTextBlock text={tip} className="font-sans text-sm text-amber-800 leading-relaxed" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const cardComponents = {
    pattern: PatternCard,
    insight: InsightCard,
    solution: SolutionCard,
    pitfalls: PitfallsCard,
    verification: VerificationCard,
  };

  const CurrentCard = cardComponents[currentCard];

  return (
    <div className="bg-white rounded-sm border-2 border-ink-black/10 overflow-hidden">
      {/* Progress Header */}
      <div className="bg-paper-cream border-b border-ink-black/10 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
            Activity {activityNumber}
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>
        <div className="h-2 bg-paper-aged rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-blueprint-navy rounded-full"
            initial={false}
            animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <div className="px-6 pt-6">
        <div
          className="bg-paper-cream border border-ink-black/10 rounded-sm p-4 lg:p-5"
          data-testid={`worked-example-question-${example.activityNumber}`}
        >
          <p className="font-condensed text-[10px] uppercase tracking-[0.2em] text-pencil-gray">Full Problem Statement</p>
          <WorkbenchTextBlock text={questionNarrative} className="mt-2 font-sans text-sm text-ink-black leading-relaxed space-y-2" />
          <div className="mt-3 overflow-x-auto text-ink-black rounded-sm border border-ink-black/10 bg-white p-3 lg:p-4">
            {questionExpression ? <LatexRenderer tex={questionExpression} /> : <WorkbenchTextBlock text="Not available" className="font-sans text-sm text-pencil-gray" />}
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentCard}-${currentStepIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <CurrentCard />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="border-t border-ink-black/10 p-4 flex items-center justify-between">
        <button
          type="button"
          onClick={prevCard}
          disabled={currentIndex === 0 && currentStepIndex === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-sm font-mono text-sm uppercase tracking-wider transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-paper-aged"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex gap-2">
          {cards.map((card, index) => (
            <button
              key={card}
              type="button"
              onClick={() => {
                setCurrentCard(card);
                setCurrentStepIndex(0);
              }}
              className={`
                w-2 h-2 rounded-full transition-colors
                ${index === currentIndex ? 'bg-blueprint-navy' : 'bg-pencil-gray/30'}
              `}
              aria-label={`Go to card ${index + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextCard}
          disabled={currentIndex === cards.length - 1 && currentStepIndex === example.steps.length - 1}
          className="flex items-center gap-2 px-4 py-2 rounded-sm bg-blueprint-navy text-paper-cream font-mono text-sm uppercase tracking-wider transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-blueprint-navy/90"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
