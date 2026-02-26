import patternsJson from './patterns.json';
import type { Pattern } from '../types/pattern';
import { canonicalizeTechniqueTag, canonicalizeTechniqueTags } from '../lib/techniqueAliases';

export const PATTERNS: Pattern[] = patternsJson.patterns;

export function getPatternById(id: string): Pattern | undefined {
  return PATTERNS.find(p => p.id === id);
}

export function getPatternsByTechnique(techniqueId: string): Pattern[] {
  const canonicalTechniqueId = canonicalizeTechniqueTag(techniqueId);
  return PATTERNS.filter(p =>
    canonicalizeTechniqueTags(p.related_techniques).includes(canonicalTechniqueId)
  );
}

export function getAllPatterns(): Pattern[] {
  return PATTERNS;
}

export function getFrequencyBadgeColor(frequency: string): string {
  if (frequency.includes('Very High')) return 'bg-stamp-red text-white border border-stamp-red/80';
  if (frequency.includes('High')) return 'bg-[#8b6f3a] text-paper-cream border border-[#5b461f]';
  if (frequency.includes('Medium')) return 'bg-blueprint-navy text-paper-cream border border-blueprint-navy/80';
  return 'bg-pencil-gray text-paper-cream border border-pencil-gray/80';
}

// Local storage keys for progress
const PATTERN_PROGRESS_KEY = 'pattern_progress';

export function getPatternProgress(patternId: string): {
  recognitionAccuracy: number;
  practiceCount: number;
  lastPracticed: string | null;
} {
  const stored = localStorage.getItem(PATTERN_PROGRESS_KEY);
  if (!stored) return { recognitionAccuracy: 0, practiceCount: 0, lastPracticed: null };

  const progress = JSON.parse(stored);
  return progress[patternId] || { recognitionAccuracy: 0, practiceCount: 0, lastPracticed: null };
}

export function updatePatternProgress(
  patternId: string,
  updates: Partial<{ recognitionAccuracy: number; practiceCount: number }>
): void {
  const stored = localStorage.getItem(PATTERN_PROGRESS_KEY);
  const progress = stored ? JSON.parse(stored) : {};

  progress[patternId] = {
    ...progress[patternId],
    ...updates,
    lastPracticed: new Date().toISOString(),
  };

  localStorage.setItem(PATTERN_PROGRESS_KEY, JSON.stringify(progress));
}
