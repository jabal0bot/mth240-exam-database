// MasteryPhase.tsx - Completion celebration with stats
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, ArrowRight, Eye, BookOpen, Calculator, CheckCircle2, Clock, Target } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { fadeInUp, staggerContainer, EASING, DURATION } from '../../lib/animations';

interface MasteryPhaseProps {
  pattern: Pattern;
  timeSpentSeconds: number;
  practiceScore: number;
  questionsAnswered: number;
  onPracticeAgain: () => void;
  onNextPattern: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export default function MasteryPhase({
  pattern,
  timeSpentSeconds,
  practiceScore,
  questionsAnswered,
  onPracticeAgain,
  onNextPattern,
}: MasteryPhaseProps) {
  const accuracy = questionsAnswered > 0 ? Math.round((practiceScore / questionsAnswered) * 100) : 0;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-8"
    >
      {/* Success Hero */}
      <motion.div
        variants={fadeInUp}
        className="text-center py-8"
      >
        {/* Animated Trophy */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: 'spring',
            stiffness: 200,
            damping: 15,
            delay: 0.1,
          }}
          className="relative inline-block mb-6"
        >
          {/* Glow effect */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-green-400 rounded-full blur-xl"
          />
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-4 border-white shadow-xl flex items-center justify-center">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          {/* Sparkles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
                x: [0, Math.cos(i * 60 * Math.PI / 180) * 60],
                y: [0, Math.sin(i * 60 * Math.PI / 180) * 60],
              }}
              transition={{
                duration: 1.5,
                delay: 0.5 + i * 0.1,
                repeat: Infinity,
                repeatDelay: 1,
              }}
              className="absolute top-1/2 left-1/2 w-2 h-2 bg-green-400 rounded-full"
            />
          ))}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="font-serif text-3xl font-bold text-ink-black mb-3"
        >
          Pattern Mastered!
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-pencil-gray text-lg max-w-md mx-auto"
        >
          You've completed the workbench for{' '}
          <span className="text-blueprint-navy font-semibold">{pattern.name}</span>.
          <br />
          Keep practicing to maintain your recognition speed.
        </motion.p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={fadeInUp}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {/* Time Stat */}
        <div className="bg-white rounded-lg border-2 border-blueprint-navy/10 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 text-blueprint-navy" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Time Spent
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {formatTime(timeSpentSeconds)}
          </span>
        </div>

        {/* Accuracy Stat */}
        <div className="bg-white rounded-lg border-2 border-green-500/20 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-green-600" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Accuracy
          </span>
          <span className="font-serif text-2xl font-bold text-green-600">
            {accuracy}%
          </span>
        </div>

        {/* Questions Stat */}
        <div className="bg-white rounded-lg border-2 border-blueprint-navy/10 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center mx-auto mb-3">
            <Calculator className="w-6 h-6 text-blueprint-navy" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Questions
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {questionsAnswered}
          </span>
        </div>

        {/* Score Stat */}
        <div className="bg-white rounded-lg border-2 border-green-500/20 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Correct
          </span>
          <span className="font-serif text-2xl font-bold text-green-600">
            {practiceScore}
          </span>
        </div>
      </motion.div>

      {/* Phase Completion Summary */}
      <motion.div
        variants={fadeInUp}
        className="bg-white rounded-lg border-2 border-blueprint-navy/10 p-6"
      >
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-4">
          Completion Summary
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 1
              </span>
              <span className="font-semibold text-green-800">Recognition Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 2
              </span>
              <span className="font-semibold text-green-800">Strategy Mastered</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 3
              </span>
              <span className="font-semibold text-green-800">Practice Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>
        </div>
      </motion.div>

      {/* Pattern Mastery Certificate */}
      <motion.div
        variants={fadeInUp}
        className="relative bg-paper-cream rounded-lg border-2 border-blueprint-navy/20 p-8 overflow-hidden"
      >
        {/* Blueprint corner marks */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-blueprint-navy/30" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-blueprint-navy/30" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-blueprint-navy/30" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-blueprint-navy/30" />

        <div className="text-center">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Engineering Library Archive
          </span>
          <h4 className="font-serif text-xl font-bold text-blueprint-navy mb-1">
            Pattern Mastery Certificate
          </h4>
          <div className="w-16 h-0.5 bg-blueprint-navy/20 mx-auto mb-4" />
          <p className="text-pencil-gray text-sm mb-4">
            This certifies mastery of
          </p>
          <p className="font-serif text-2xl font-bold text-ink-black mb-1">
            {pattern.name}
          </p>
          <p className="font-mono text-xs text-pencil-gray mb-4">
            DOC-ID: P-{pattern.id.toUpperCase().slice(0, 8)}-{new Date().getFullYear()}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-pencil-gray">
            <Clock className="w-4 h-4" />
            <span>Completed on {new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        variants={fadeInUp}
        className="flex flex-col sm:flex-row gap-4"
      >
        <button
          onClick={onPracticeAgain}
          className="flex-1 px-6 py-4 bg-white border-2 border-pencil-gray/20 text-pencil-gray rounded-lg font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/40 transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Review Again
        </button>
        <button
          onClick={onNextPattern}
          className="flex-1 px-6 py-4 bg-blueprint-navy text-white rounded-lg font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2"
        >
          Back to Archive
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </motion.div>
  );
}
