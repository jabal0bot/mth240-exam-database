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
    readonly source: string;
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
 * Build a short preview without cutting inside a LaTeX expression.
 */
function truncateText(text: string, maxLength: number = 140): string {
  const cleanText = text.replace(/\$\$/g, '$').replace(/\s+/g, ' ').trim();
  if (cleanText.length <= maxLength) return cleanText;

  const parts: Array<{ type: 'text' | 'latex'; value: string }> = [];
  const regex = /(?<!\\)\$[^$]*(?<!\\)\$/g;
  let cursor = 0;
  let match: RegExpExecArray | null = null;

  while ((match = regex.exec(cleanText)) !== null) {
    if (match.index > cursor) {
      parts.push({ type: 'text', value: cleanText.slice(cursor, match.index) });
    }
    parts.push({ type: 'latex', value: match[0] });
    cursor = match.index + match[0].length;
  }
  if (cursor < cleanText.length) {
    parts.push({ type: 'text', value: cleanText.slice(cursor) });
  }

  let out = '';
  let used = 0;
  let truncated = false;

  for (const part of parts) {
    if (part.type === 'latex') {
      const latexContentLen = part.value.replace(/\$/g, '').length;
      if (used === 0 || used + latexContentLen <= maxLength) {
        out += part.value;
        used += latexContentLen;
      } else {
        truncated = true;
        break;
      }
      continue;
    }

    const remaining = maxLength - used;
    if (remaining <= 0) {
      truncated = true;
      break;
    }

    if (part.value.length <= remaining) {
      out += part.value;
      used += part.value.length;
      continue;
    }

    let snippet = part.value.slice(0, remaining);
    const lastSpace = snippet.lastIndexOf(' ');
    if (lastSpace > 20) {
      snippet = snippet.slice(0, lastSpace);
    }
    out += snippet.trimEnd();
    truncated = true;
    break;
  }

  return (truncated ? `${out.trimEnd()}...` : out).trim();
}

function formatExamStamp(source: string, year: number): string {
  const cleanSource = source.trim() || 'Exam';
  if (year > 0) {
    return `${cleanSource} ${year}`;
  }
  return cleanSource;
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
      data-testid="question-card"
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

            <span className="library-stamp text-[9px]" title="Question source exam">
              {formatExamStamp(question.source, question.year)}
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
