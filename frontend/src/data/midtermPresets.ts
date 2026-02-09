/**
 * Preset configurations for midterm generation
 * Based on analysis of 33 questions from 5 exams (2015-2025)
 *
 * MIDTERM TOPIC COVERAGE (8 sections):
 * Chapter 3 - Techniques of Integration:
 *   3.1 Integration by Parts
 *   3.2 Trigonometric Integrals
 *   3.3 Trigonometric Substitution
 *   3.4 Integration of Rational Functions by Partial Fractions
 *   3.7 Improper Integrals
 * Chapter 4 - Differential Equations:
 *   4.1 Directly Integrable Differential Equations
 *   4.2 Separable Differential Equations
 *   4.5 First-order Linear Differential Equations
 */

import type { PresetConfig } from '../types/midterm';

/**
 * Built-in preset configurations - Simplified to 3 focused options
 * Each preset is optimized for a different study goal
 */
export const PRESETS: Record<string, PresetConfig> = {
  /**
   * Quick Review
   * Short session focusing on recent exam questions
   * Best for: Last-minute review, maintaining momentum
   */
  quick: {
    id: 'quick',
    name: 'Quick Review',
    description: 'Short session with recent exam questions. Perfect for daily practice or last-minute review.',
    shortDescription: 'Recent questions, quick session',
    bestFor: 'Daily practice, last-minute prep',
    icon: 'Zap',
    color: 'bg-yellow-600',
    accentColor: 'yellow',
    weights: {
      recency: 60,      // Heavy weight on recent exams
      repetition: 10,   // Less focus on repetition
      coverage: 10,     // Minimal coverage requirement
      difficulty: 20,   // Balance difficulty for quick wins
    },
    difficultyDistribution: {
      easy: 40,
      medium: 40,
      hard: 20,
    },
    filters: {
      includeSections: [],
      focusTechniques: [],
      excludeTechniques: [],
      minExamFrequency: 0.1,
    },
    questionCount: 5,
    targetDuration: 45,
    creditCost: 2,
  },

  /**
   * Standard Exam
   * Balanced coverage across all topics - mimics real midterm
   * Best for: Realistic exam practice
   */
  standard: {
    id: 'standard',
    name: 'Standard Exam',
    description: 'Balanced coverage across all 7 midterm topics. Mimics the structure and difficulty of an actual exam.',
    shortDescription: 'Balanced coverage, exam-like',
    bestFor: 'Realistic exam practice',
    icon: 'ClipboardCheck',
    color: 'bg-blueprint-navy',
    accentColor: 'navy',
    weights: {
      recency: 25,      // Some recent questions
      repetition: 15,   // Some repeated patterns
      coverage: 40,     // Heavy coverage - all sections
      difficulty: 20,   // Match exam difficulty
    },
    difficultyDistribution: {
      easy: 25,
      medium: 50,
      hard: 25,
    },
    filters: {
      includeSections: [],
      focusTechniques: [],
      excludeTechniques: [],
      minExamFrequency: 0.05,
    },
    questionCount: 7,
    targetDuration: 90,
    creditCost: 3,
  },

  /**
   * Deep Dive
   * Comprehensive session with harder questions
   * Best for: Deep learning, thorough preparation
   */
  deep: {
    id: 'deep',
    name: 'Deep Dive',
    description: 'Comprehensive session with challenging questions. Best for thorough preparation and mastering difficult concepts.',
    shortDescription: 'Comprehensive, challenging',
    bestFor: 'Deep learning, mastery',
    icon: 'BookOpen',
    color: 'bg-stamp-red',
    accentColor: 'red',
    weights: {
      recency: 15,      // Balanced recency
      repetition: 15,   // Balanced repetition
      coverage: 35,     // Heavy coverage focus
      difficulty: 35,   // Significant difficulty weight
    },
    difficultyDistribution: {
      easy: 15,
      medium: 45,
      hard: 40,
    },
    filters: {
      includeSections: [],
      focusTechniques: [],
      excludeTechniques: [],
      minExamFrequency: 0,
    },
    questionCount: 10,
    targetDuration: 120,
    creditCost: 4,
  },
};

/**
 * Get preset by ID
 */
export function getPreset(id: string): PresetConfig | undefined {
  return PRESETS[id];
}

/**
 * Get all presets as array
 */
export function getAllPresets(): PresetConfig[] {
  return Object.values(PRESETS);
}

/**
 * Get default preset (Standard Exam)
 */
export function getDefaultPreset(): PresetConfig {
  return PRESETS.standard;
}

/**
 * Get credit cost for a preset
 */
export function getPresetCreditCost(presetId: string): number {
  return PRESETS[presetId]?.creditCost || 3;
}

/**
 * @deprecated Use PRESETS directly - metadata now merged into preset objects
 * Maintained for backward compatibility during transition
 */
export const PRESET_METADATA: Record<string, { shortDescription: string; bestFor: string }> = {
  quick: {
    shortDescription: PRESETS.quick.shortDescription,
    bestFor: PRESETS.quick.bestFor,
  },
  standard: {
    shortDescription: PRESETS.standard.shortDescription,
    bestFor: PRESETS.standard.bestFor,
  },
  deep: {
    shortDescription: PRESETS.deep.shortDescription,
    bestFor: PRESETS.deep.bestFor,
  },
};
