import { BookOpen } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';

export interface QuestionCardProps {
  question: {
    id: string;
    text: string;
    topicName: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    year: number;
  };
  onClick: () => void;
}

/**
 * QuestionCard - Individual question card for the library
 *
 * Design: Engineering Library aesthetic
 * - LaTeX preview (truncated)
 * - Topic tag
 * - Difficulty badge (colored: green/yellow/red)
 * - Year badge
 * - Hover: translateX(4px), slight shadow
 */
export function QuestionCard({ question, onClick }: QuestionCardProps) {
  // Difficulty color mapping
  const difficultyColors = {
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
  };

  const colors = difficultyColors[question.difficulty];

  // Smart truncate that preserves LaTeX expression boundaries
  const truncateText = (text: string, maxLength: number = 80): string => {
    // Remove display math markers for preview
    const cleanText = text.replace(/\$\$/g, '').trim();
    if (cleanText.length <= maxLength) return cleanText;

    // Find a safe truncation point that doesn't break LaTeX
    let truncateAt = maxLength;
    const textToCheck = cleanText.substring(0, maxLength + 20); // Look ahead a bit

    // Check if we're inside a LaTeX expression ($...$)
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
  };

  return (
    <div
      onClick={onClick}
      className="
        index-card p-6 cursor-pointer
        transition-all duration-250 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]
        hover:translate-x-1 hover:shadow-md hover:bg-paper-cream
        hover:border-blueprint-navy/30
      "
      style={{
        backgroundColor: 'var(--paper-aged)',
      }}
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
        <div className="flex-shrink-0">
          <BookOpen className="w-5 h-5 text-pencil-gray/30" />
        </div>
      </div>
    </div>
  );
}

export default QuestionCard;
