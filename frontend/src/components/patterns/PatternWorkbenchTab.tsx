/**
 * PatternWorkbenchTab Component
 *
 * Displays all 8 recurring exam patterns in a grid.
 * Each pattern shows frequency badge, description, and canonical form.
 * Clicking a pattern opens the Pattern Workbench for that pattern.
 */

import { useEffect, useState } from 'react';
import { Sparkles, Filter, Lightbulb } from 'lucide-react';
import { getAllPatterns, getPatternProgress } from '../../data/patternsData';
import { PatternCard } from './PatternCard';
import type { Pattern } from '../../types/pattern';

type FrequencyFilter = 'all' | 'Very High' | 'High' | 'Medium' | 'Low';

interface PatternWorkbenchTabProps {
  onSelectPattern: (patternId: string) => void;
}

export function PatternWorkbenchTab({ onSelectPattern }: PatternWorkbenchTabProps) {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [filteredPatterns, setFilteredPatterns] = useState<Pattern[]>([]);
  const [activeFilter, setActiveFilter] = useState<FrequencyFilter>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPatterns = () => {
      const allPatterns = getAllPatterns();
      setPatterns(allPatterns);
      setFilteredPatterns(allPatterns);
      setIsLoading(false);
    };

    loadPatterns();
  }, []);

  useEffect(() => {
    if (activeFilter === 'all') {
      setFilteredPatterns(patterns);
    } else {
      setFilteredPatterns(patterns.filter(p => p.frequency.includes(activeFilter)));
    }
  }, [activeFilter, patterns]);

  const getPatternStats = () => {
    const total = patterns.length;
    const practiced = patterns.filter(p => getPatternProgress(p.id).practiceCount > 0).length;
    return { total, practiced };
  };

  const stats = getPatternStats();

  const filters: { id: FrequencyFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: patterns.length },
    { id: 'Very High', label: '★ Very High', count: patterns.filter(p => p.frequency.includes('Very High')).length },
    { id: 'High', label: 'High', count: patterns.filter(p => p.frequency.includes('High') && !p.frequency.includes('Very')).length },
    { id: 'Medium', label: 'Medium', count: patterns.filter(p => p.frequency.includes('Medium')).length },
    { id: 'Low', label: 'Low', count: patterns.filter(p => p.frequency.includes('Low')).length },
  ];

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 bg-paper-cream/50 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded bg-amber-500/10">
            <Sparkles className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink-black">
              Pattern Workbench
            </h2>
            <p className="font-mono text-sm text-pencil-gray">
              Master {stats.total} recurring exam archetypes
            </p>
          </div>
        </div>
        <p className="text-pencil-gray max-w-2xl leading-relaxed">
          These patterns appear repeatedly across MTH240 exams. Each pattern combines multiple techniques
          in predictable ways. Master them to recognize and solve exam questions faster.
        </p>
      </div>

      {/* Progress Summary */}
      <div className="flex items-center gap-4 p-4 bg-paper-cream rounded-lg border border-pencil-gray/20">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-sm text-pencil-gray">Patterns Mastered</span>
            <span className="font-mono text-sm font-semibold text-stamp-red">
              {stats.practiced} / {stats.total}
            </span>
          </div>
          <div className="h-2 bg-pencil-gray/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-stamp-red rounded-full transition-all duration-500"
              style={{ width: `${(stats.practiced / stats.total) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Filter className="w-4 h-4 text-pencil-gray mr-1" />
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`
              min-h-9 px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider
              transition-all duration-200
              ${activeFilter === filter.id
                ? 'bg-stamp-red text-white shadow-sm border border-stamp-red'
                : 'bg-paper-aged text-pencil-gray hover:bg-paper-cream border border-pencil-gray/20'
              }
            `}
          >
            {filter.label}
            <span className="ml-1.5 opacity-70">({filter.count})</span>
          </button>
        ))}
      </div>

      {/* Patterns Grid */}
      {filteredPatterns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
          {filteredPatterns.map((pattern, index) => (
            <div
              key={pattern.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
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
          <p className="text-pencil-gray">No patterns match this filter.</p>
        </div>
      )}

      {/* Study Tip */}
      <div className="p-6 bg-highlighter-yellow/10 rounded-lg border border-highlighter-yellow/30">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-serif text-base font-semibold text-ink-black mb-1">
              Study Strategy
            </h4>
            <p className="text-sm text-pencil-gray leading-relaxed">
              Start with <strong>★ Very High</strong> frequency patterns first - these have appeared repeatedly on past exams.
              Practice recognition until you can identify the pattern within 5 seconds of reading the question.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatternWorkbenchTab;
