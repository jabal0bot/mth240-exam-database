import { useEffect, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { getPatternsByTechnique } from '../../data/patternsData';
import { PatternCard } from './PatternCard';
import type { Pattern } from '../../types/pattern';

export interface PatternGridProps {
  techniqueId: string;
  techniqueName: string;
  onSelectPattern: (patternId: string) => void;
  onBack: () => void;
}

export function PatternGrid({ techniqueId, techniqueName, onSelectPattern, onBack }: PatternGridProps) {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPatterns = () => {
      const techniquePatterns = getPatternsByTechnique(techniqueId);
      setPatterns(techniquePatterns);
      setIsLoading(false);
    };

    loadPatterns();
  }, [techniqueId]);

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 bg-paper-cream/50 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-mono text-sm">Back to All Techniques</span>
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded bg-blueprint-navy/10">
            <Sparkles className="w-6 h-6 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-ink-black">
            {techniqueName} Patterns
          </h2>
        </div>

        <p className="text-pencil-gray max-w-2xl">
          Master these {patterns.length} recurring patterns that appear on exams.
          Each pattern has a unique identification signal and step-by-step strategy.
        </p>
      </div>

      {/* Patterns Grid */}
      {patterns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
          {patterns.map((pattern, index) => (
            <div
              key={pattern.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <PatternCard
                pattern={pattern}
                onClick={() => onSelectPattern(pattern.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-paper-aged/50 rounded-lg border border-pencil-gray/10">
          <p className="text-pencil-gray">
            No patterns available for this technique yet.
          </p>
        </div>
      )}

      {/* Study Tip */}
      <div className="mt-12 p-6 bg-paper-cream rounded-lg border border-pencil-gray/20">
        <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
          Pattern Recognition Tip
        </h4>
        <p className="text-sm text-pencil-gray leading-relaxed">
          Start with "Very High" and "High" frequency patterns first.
          The identification signal is your key to recognizing the pattern quickly on exams.
          Practice until you can identify the pattern within 10 seconds of reading the question.
        </p>
      </div>
    </div>
  );
}

export default PatternGrid;
