/**
 * TechniqueGrid Component
 *
 * Grid layout for Technique Mastery mode.
 * Displays all available techniques in a responsive grid with staggered animations.
 *
 * Design Reference: docs/plans/2026-02-08-archive-visual-design-spec.md Section 3
 */

import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';
import { TechniqueCard } from './TechniqueCard';
import {
  getTechniquesForMastery,
  type TechniqueMasteryItem
} from '../../data/techniqueMetadata';

// =============================================================================
// TYPES
// =============================================================================

export interface TechniqueGridProps {
  onSelectTechnique: (techniqueId: string, techniqueName: string) => void;
}

// =============================================================================
// STAGGER ANIMATION DELAYS (matching ibp-animations.css patterns)
// =============================================================================

const STAGGER_DELAYS = [0, 80, 160, 240, 320, 400, 480, 560, 640, 720];

// =============================================================================
// COMPONENT
// =============================================================================

export function TechniqueGrid({ onSelectTechnique }: TechniqueGridProps) {
  const [techniques, setTechniques] = useState<TechniqueMasteryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());

  // Load techniques on mount
  useEffect(() => {
    const loadTechniques = () => {
      const masteryTechniques = getTechniquesForMastery();
      setTechniques(masteryTechniques);
      setIsLoading(false);
    };

    loadTechniques();
  }, []);

  // Trigger staggered entrance animations
  useEffect(() => {
    if (!isLoading && techniques.length > 0) {
      techniques.forEach((_, index) => {
        const delay = STAGGER_DELAYS[index] || index * 80;
        setTimeout(() => {
          setVisibleCards(prev => new Set([...prev, index]));
        }, delay);
      });
    }
  }, [isLoading, techniques]);

  // Handle technique selection
  const handleTechniqueClick = (techniqueId: string, techniqueName: string) => {
    onSelectTechnique(techniqueId, techniqueName);
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="w-full">
        <div className="h-8 w-64 bg-pencil-gray/20 rounded animate-pulse mb-4" />
        <div className="h-4 w-96 bg-pencil-gray/10 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-48 bg-paper-cream/50 rounded border border-pencil-gray/10 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="w-full">
      {/* Section Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded bg-blueprint-navy/10">
            <GraduationCap className="w-6 h-6 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-ink-black">
            Select a Technique to Master
          </h2>
        </div>
        <p className="text-pencil-gray max-w-2xl leading-relaxed">
          Choose from {techniques.length} integration and differential equation techniques.
          Each card shows your progress and available practice questions.
          Focus on techniques with lower mastery scores for balanced preparation.
        </p>
      </div>

      {/* Technique Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {techniques.map((technique, index) => {
          const isVisible = visibleCards.has(index);

          // Convert TechniqueMasteryItem to TechniqueMetadata format for TechniqueCard
          const techniqueMetadata = {
            id: technique.id,
            displayName: technique.name,
            description: technique.description,
            commonTraps: [],
            studyStrategies: [],
            prerequisites: [],
            difficultyIndicators: [],
            timeEstimate: technique.timeEstimate,
            sectionId: technique.sectionId,
            icon: technique.icon,
            questionCount: technique.questionCount,
            masteryProgress: technique.masteryProgress,
          };

          return (
            <div
              key={technique.id}
              className={`transition-all duration-400 ease-out ${
                isVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-5'
              }`}
              style={{
                transitionTimingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                transitionDelay: `${STAGGER_DELAYS[index] || 0}ms`,
              }}
            >
              <TechniqueCard
                technique={techniqueMetadata}
                progress={technique.masteryProgress}
                onClick={() => handleTechniqueClick(technique.id, technique.name)}
              />
            </div>
          );
        })}
      </div>

      {/* Empty State (if no techniques) */}
      {techniques.length === 0 && (
        <div className="text-center py-16 bg-paper-aged/50 rounded-lg border border-pencil-gray/10">
          <BookOpen className="w-12 h-12 text-pencil-gray/40 mx-auto mb-4" />
          <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
            No Techniques Available
          </h3>
          <p className="text-pencil-gray">
            Check back later for new technique content.
          </p>
        </div>
      )}

      {/* Study Tips Footer */}
      <div className="mt-12 p-6 bg-paper-cream rounded-lg border border-pencil-gray/20">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-full bg-blueprint-navy/10 flex-shrink-0">
            <BookOpen className="w-5 h-5 text-blueprint-navy" />
          </div>
          <div>
            <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
              Study Strategy Tip
            </h4>
            <p className="text-sm text-pencil-gray leading-relaxed">
              Start with techniques showing lower mastery progress. Complete at least
              3 questions per technique to build muscle memory. Review common traps
              before attempting difficult problems.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TechniqueGrid;
