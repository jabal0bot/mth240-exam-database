// frontend/src/components/DecisionTree.tsx
import { useState } from 'react';
import { ChevronRight, Target, RotateCcw } from 'lucide-react';

interface DecisionTreeProps {
  onResult: (typeId: 'type_1_reduction' | 'type_2_creation' | 'type_3_cyclic') => void;
}

export default function DecisionTree({ onResult }: DecisionTreeProps) {
  const [step, setStep] = useState(0);
  const [userPath, setUserPath] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const questions = [
    {
      id: 1,
      text: "Is there a Logarithm (ln x) or Inverse Trig (arctan, arcsin) function?",
      yesResult: 'type_2_creation',
    },
    {
      id: 2,
      text: "Is there a Polynomial xⁿ (where n ≥ 1)?",
      yesResult: 'type_1_reduction',
    },
    {
      id: 3,
      text: "Is it eˣ times sin or cos?",
      yesResult: 'type_3_cyclic',
      noResult: 'other',
    },
  ];

  const currentQuestion = questions[step];
  const isLastQuestion = step === 2 && userPath[1] === 'no';
  const showResult = result || (isLastQuestion && userPath[2] === 'no');

  const handleAnswer = (answer: 'yes' | 'no') => {
    const newPath = [...userPath, answer];
    setUserPath(newPath);

    if (step === 0 && answer === 'yes') {
      setResult('type_2_creation');
      onResult('type_2_creation');
    } else if (step === 1 && answer === 'yes') {
      setResult('type_1_reduction');
      onResult('type_1_reduction');
    } else if (step === 2) {
      if (answer === 'yes') {
        setResult('type_3_cyclic');
        onResult('type_3_cyclic');
      } else {
        setResult('other');
      }
    } else {
      setStep(step + 1);
    }
  };

  const reset = () => {
    setStep(0);
    setUserPath([]);
    setResult(null);
  };

  return (
    <div className="index-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Target className="w-5 h-5 text-blueprint-navy" />
        <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
          Which IBP Type Are You?
        </h2>
        <button
          onClick={reset}
          className="ml-auto text-xs text-blueprint-navy hover:underline flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {result ? (
        <div className={`p-4 text-center ${result === 'other' ? 'bg-paper-cream' : ''}`}>
          {result === 'other' ? (
            <div>
              <p className="font-serif text-lg text-ink-black mb-2">Other Technique</p>
              <p className="font-sans text-sm text-pencil-gray">
                Check for simple U-Substitution or other techniques.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy">
                Identified Type
              </p>
              <p className="font-serif text-xl text-ink-black">
                {questions[0].yesResult === result && "Type 2: Algebraic Creation"}
                {questions[1].yesResult === result && "Type 1: Power Reduction"}
                {questions[2].yesResult === result && "Type 3: Cyclic"}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress indicator */}
          <div className="flex gap-2">
            {[0, 1, 2].map((qIdx) => (
              <div
                key={qIdx}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  qIdx < step ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'
                }`}
              />
            ))}
          </div>

          {/* Question */}
          <div className="text-center">
            <p className="font-sans text-lg text-ink-black mb-4">
              {currentQuestion.text}
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => handleAnswer('yes')}
                className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer('no')}
                className="px-6 py-2 border-2 border-pencil-gray/30 text-ink-black font-condensed text-xs uppercase tracking-widest hover:bg-pencil-cream transition-colors"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
