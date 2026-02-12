import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, ArrowRight, CheckCircle } from 'lucide-react';
import { PhaseCard } from '../shared';
import FlashcardCarousel from './FlashcardCarousel';
import SpotItGrid from './SpotItGrid';
import RecognitionQuiz from './RecognitionQuiz';

interface FlashcardData {
  id: string;
  front: string;
  back: string;
}

interface SpotItem {
  id: string;
  latex: string;
  isMatch: boolean;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RecognizePhaseProps {
  techniqueName: string;
  flashcards: FlashcardData[];
  spotItItems: SpotItem[];
  quizQuestions: QuizQuestion[];
  onComplete: (score: number) => void;
}

export default function RecognizePhase({
  techniqueName,
  flashcards,
  spotItItems,
  quizQuestions,
  onComplete,
}: RecognizePhaseProps) {
  const [activeSection, setActiveSection] = useState<'flashcards' | 'spotit' | 'quiz'>('flashcards');
  const [spotItScore, setSpotItScore] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const handleSpotItComplete = (score: number, total: number) => {
    setSpotItScore(score / total);
  };

  const handleQuizComplete = (score: number, total: number) => {
    const percentage = score / total;
    setQuizScore(percentage);

    // Calculate overall recognition score (weighted: 40% spot-it, 60% quiz)
    const spotItWeighted = spotItScore !== null ? spotItScore * 0.4 : 0;
    const quizWeighted = percentage * 0.6;
    const overallScore = Math.round((spotItWeighted + quizWeighted) * 100);

    if (overallScore >= 60) {
      onComplete(overallScore);
    }
  };

  const canProceedToSpotIt = true;
  const canProceedToQuiz = spotItScore !== null && spotItScore >= 0.5;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blueprint-light/50 rounded-sm mb-4">
          <Eye className="w-4 h-4 text-blueprint-navy" />
          <span className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">
            Phase 1: Recognize
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink-black mb-2">
          Learn to Identify {techniqueName}
        </h2>
        <p className="text-pencil-gray max-w-lg mx-auto">
          Master the visual patterns that signal when to use this technique.
          Flip through the flashcards, test your recognition, then take the quiz.
        </p>
      </div>

      {/* Section Navigation */}
      <div className="flex justify-center gap-2 mb-6">
        {[
          { id: 'flashcards', label: 'Visual Signals', icon: Eye },
          { id: 'spotit', label: 'Spot It', icon: CheckCircle },
          { id: 'quiz', label: 'Quiz', icon: CheckCircle },
        ].map((section, index) => {
          const isActive = activeSection === section.id;
          const isLocked =
            (section.id === 'spotit' && !canProceedToSpotIt) ||
            (section.id === 'quiz' && !canProceedToQuiz);
          const isComplete =
            (section.id === 'spotit' && spotItScore !== null && spotItScore >= 0.5) ||
            (section.id === 'quiz' && quizScore !== null && quizScore >= 0.6);

          return (
            <button
              key={section.id}
              onClick={() => !isLocked && setActiveSection(section.id as typeof activeSection)}
              disabled={isLocked}
              className={`
                px-4 py-2 rounded-sm font-condensed text-xs uppercase tracking-wider
                transition-all duration-200 flex items-center gap-2
                ${isActive
                  ? 'bg-blueprint-navy text-white'
                  : isComplete
                    ? 'bg-forest-green/20 text-forest-green border border-forest-green/30'
                    : isLocked
                      ? 'bg-pencil-gray/10 text-pencil-gray/50 cursor-not-allowed'
                      : 'bg-white text-pencil-gray border border-pencil-gray/20 hover:border-blueprint-navy/40'
                }
              `}
            >
              {isComplete ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px]">
                  {index + 1}
                </span>
              )}
              {section.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <PhaseCard isActive={true}>
        {activeSection === 'flashcards' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <FlashcardCarousel cards={flashcards} />

            <div className="flex justify-center mt-8">
              <button
                onClick={() => setActiveSection('spotit')}
                className="px-6 py-3 bg-blueprint-navy text-white rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-blueprint-navy/90 transition-colors flex items-center gap-2"
              >
                Continue to Spot It
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {activeSection === 'spotit' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <SpotItGrid
              items={spotItItems}
              techniqueName={techniqueName}
              onComplete={handleSpotItComplete}
            />

            {spotItScore !== null && spotItScore >= 0.5 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-center mt-8"
              >
                <button
                  onClick={() => setActiveSection('quiz')}
                  className="px-6 py-3 bg-blueprint-navy text-white rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-blueprint-navy/90 transition-colors flex items-center gap-2"
                >
                  Continue to Quiz
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {activeSection === 'quiz' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <RecognitionQuiz questions={quizQuestions} onComplete={handleQuizComplete} />
          </motion.div>
        )}
      </PhaseCard>

      {/* Progress Summary */}
      {(spotItScore !== null || quizScore !== null) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-paper-aged border border-pencil-gray/20 rounded-sm p-4"
        >
          <h4 className="font-condensed text-xs uppercase tracking-wider text-pencil-gray mb-3">
            Recognition Progress
          </h4>
          <div className="space-y-2">
            {spotItScore !== null && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-ink-black">Spot It Score</span>
                <span
                  className={`text-sm font-medium ${
                    spotItScore >= 0.5 ? 'text-forest-green' : 'text-stamp-red'
                  }`}
                >
                  {Math.round(spotItScore * 100)}%
                </span>
              </div>
            )}
            {quizScore !== null && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-ink-black">Quiz Score</span>
                <span
                  className={`text-sm font-medium ${
                    quizScore >= 0.6 ? 'text-forest-green' : 'text-stamp-red'
                  }`}
                >
                  {Math.round(quizScore * 100)}%
                </span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
