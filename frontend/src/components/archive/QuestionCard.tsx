import { BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import LatexRenderer from '../LatexRenderer';
import { EASING, DURATION } from '../../lib/animations';

export interface QuestionCardProps {
  readonly question: {
    readonly id: string;
    readonly text: string;
    readonly topicName: string;
    readonly difficulty: 'Easy' | 'Medium' | 'Hard';
    readonly year: number;
  };
  readonly onClick: () => void;
}

// Pre-defined animation constants (vercel-react-best-practices: no inline objects)
const cardVariants = {
  rest: {
    x: 0,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  hover: {
    x: 4,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
    transition: { duration: DURATION.micro, ease: EASING.smooth },
  },
};

const iconVariants = {
  rest: { rotate: 0 },
  hover: { rotate: 10, transition: { type: 'spring' as const, stiffness: 300 } },
};

// Static mapping outside component to prevent re-creation
const DIFFICULTY_COLORS = {
  Easy: {
    border: 'border-green-600',
    text: 'text-green-600',
    bg: 'bg-green-50',
  },
  Medium: {
    border: 'border-yellow-600',
    text: 'text-yellow-700',
    bg: 'bg-yellow-50',
  },
  Hard: {
    border: 'border-stamp-red',
    text: 'text-stamp-red',
    bg: 'bg-red-50',
  },
} as const;

/**
 * Smart truncate that preserves LaTeX expression boundaries
 */
function truncateText(text: string, maxLength: number = 80): string {
  // Remove display math markers for preview
  const cleanText = text.replace(/\$\$/g, '').trim();
  if (cleanText.length <= maxLength) return cleanText;

  // Find a safe truncation point that doesn't break LaTeX
  let truncateAt = maxLength;

  // Check if we're inside a LaTeX expression ($...$)
  const textToCheck = cleanText.substring(0, maxLength + 20);
  const dollarMatches = textToCheck.match(/\$/g);
  const inLatex = dollarMatches && dollarMatches.length % 2 === 1;

  if (inLatex) {
    // Find the last complete LaTeX expression
    const lastDollarIndex = cleanText.lastIndexOf('$', maxLength - 1);
    if (lastDollarIndex > 0) {
      truncateAt = lastDollarIndex;
    }
  }

  // Also check for incomplete commands like \frac{... or \sqrt{...
  const lastBraceOpen = cleanText.lastIndexOf('{', truncateAt - 1);
  const lastBraceClose = cleanText.lastIndexOf('}', truncateAt - 1);
  if (lastBraceOpen > lastBraceClose) {
    // We're inside braces, truncate before the command
    const lastBackslash = cleanText.lastIndexOf('\\', lastBraceOpen);
    if (lastBackslash > 0 && lastBackslash < truncateAt) {
      truncateAt = lastBackslash;
    }
  }

  return cleanText.substring(0, truncateAt).trim() + '...';
}

/**
 * QuestionCard - Individual question card for the library
 *
 * Design: Engineering Library aesthetic
 * - LaTeX preview (truncated safely)
 * - Topic tag
 * - Difficulty badge (colored: green/yellow/red)
 * - Year badge
 * - Hover: translateX(4px), slight shadow with Framer Motion
 */
export function QuestionCard({ question, onClick }: QuestionCardProps) {
  const colors = DIFFICULTY_COLORS[question.difficulty];

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="rest"
      onClick={onClick}
      variants={cardVariants}
      className="
        index-card p-6 cursor-pointer
        bg-paper-aged
        hover:bg-paper-cream
        border border-transparent
        hover:border-blueprint-navy/30
      "
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Header: Topic tag, Difficulty badge, Year badge */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="topic-tag text-[10px]">{question.topicName}</span>

            <span
              className={`
                date-stamp text-[9px]
                ${colors.border} ${colors.text}
              `}
            >
              {question.difficulty}
            </span>

            <span className="font-mono text-[10px] text-pencil-gray/60 bg-paper-cream px-2 py-0.5 border border-pencil-gray/20">
              {question.year}
            </span>
          </div>

          {/* LaTeX preview - truncated */}
          <div className="font-serif text-ink-black text-base mb-2 overflow-hidden">
            <LatexRenderer tex={truncateText(question.text)} />
          </div>

          {/* View indicator */}
          <div className="flex items-center gap-1 text-pencil-gray/50 text-xs font-sans mt-3">
            <span>Click to view</span>
            <span className="text-blueprint-navy">→</span>
          </div>
        </div>

        {/* Book icon */}
        <motion.div className="flex-shrink-0" variants={iconVariants}>
          <BookOpen className="w-5 h-5 text-pencil-gray/30" />
        </motion.div>
      </div>
    </motion.div>
  );
}

export default QuestionCard;
