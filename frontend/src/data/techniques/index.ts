/**
 * Technique Content Loader
 *
 * Dynamically loads technique mastery content from JSON files.
 * Content is generated from docs/technique-content-generation/
 */

import type { TechniqueContent, TechniqueProgress } from '../../types/technique';
import { getTechniqueManipulationTools } from './manipulationToolbox';

// =============================================================================
// TECHNIQUE IDS (must match the JSON filenames)
// =============================================================================

export const TECHNIQUE_IDS = [
  // Section 3.1: Integration by Parts (3)
  'manipulation_toolbox',
  'integration_by_parts',
  'cyclic_integration',
  'tabular_integration',

  // Section 3.2: Trigonometric Integrals (4)
  'trig_identity',
  'power_reduction',
  'half_angle',
  'product_to_sum',

  // Section 3.3: Trigonometric Substitution (2) - Note: completing_the_square missing
  'trigonometric_substitution',
  'completing_the_square',
  'inverse_trig',

  // Section 3.4: Partial Fractions (5)
  'partial_fractions_linear',
  'linear_factors',
  'irreducible_quadratics',
  'repeated_roots',
  'polynomial_long_division',

  // Section 3.7: Improper Integrals (4)
  'improper_integral_limit',
  'comparison_test',
  'limit_comparison',
  'p_integrals',

  // Section 4.1: Directly Integrable DEs (2)
  'direct_integration',
  'initial_value_problem',

  // Section 4.2: Separable DEs (3)
  'separation_of_variables',
  'implicit_solution',
  'explicit_solution',

  // Section 4.5: First-Order Linear DEs (3)
  'integrating_factor',
  'standard_form',
  'variation_of_parameters',
] as const;

export type TechniqueId = typeof TECHNIQUE_IDS[number];

// =============================================================================
// SECTION MAPPING
// =============================================================================

export const TECHNIQUE_SECTIONS: Record<TechniqueId, string> = {
  // 3.1
  manipulation_toolbox: '3.1',
  integration_by_parts: '3.1',
  cyclic_integration: '3.1',
  tabular_integration: '3.1',

  // 3.2
  trig_identity: '3.2',
  power_reduction: '3.2',
  half_angle: '3.2',
  product_to_sum: '3.2',

  // 3.3
  trigonometric_substitution: '3.3',
  completing_the_square: '3.3',
  inverse_trig: '3.3',

  // 3.4
  partial_fractions_linear: '3.4',
  linear_factors: '3.4',
  irreducible_quadratics: '3.4',
  repeated_roots: '3.4',
  polynomial_long_division: '3.4',

  // 3.7
  improper_integral_limit: '3.7',
  comparison_test: '3.7',
  limit_comparison: '3.7',
  p_integrals: '3.7',

  // 4.1
  direct_integration: '4.1',
  initial_value_problem: '4.1',

  // 4.2
  separation_of_variables: '4.2',
  implicit_solution: '4.2',
  explicit_solution: '4.2',

  // 4.5
  integrating_factor: '4.5',
  standard_form: '4.5',
  variation_of_parameters: '4.5',
};

// =============================================================================
// TECHNIQUE DISPLAY NAMES
// =============================================================================

export const TECHNIQUE_DISPLAY_NAMES: Record<TechniqueId, string> = {
  manipulation_toolbox: 'Manipulation Toolbox',
  integration_by_parts: 'Integration by Parts',
  cyclic_integration: 'Cyclic Integration',
  tabular_integration: 'Tabular Integration',
  trig_identity: 'Trigonometric Identities',
  power_reduction: 'Power Reduction Formulas',
  half_angle: 'Half-Angle Substitution',
  product_to_sum: 'Product-to-Sum Formulas',
  trigonometric_substitution: 'Trigonometric Substitution',
  completing_the_square: 'Completing the Square',
  inverse_trig: 'Inverse Trigonometric Forms',
  partial_fractions_linear: 'Partial Fractions (Linear)',
  linear_factors: 'Linear Factors',
  irreducible_quadratics: 'Irreducible Quadratics',
  repeated_roots: 'Repeated Roots',
  polynomial_long_division: 'Polynomial Long Division',
  improper_integral_limit: 'Improper Integral Limits',
  comparison_test: 'Comparison Test',
  limit_comparison: 'Limit Comparison Test',
  p_integrals: 'p-Integrals',
  direct_integration: 'Direct Integration',
  initial_value_problem: 'Initial Value Problems',
  separation_of_variables: 'Separation of Variables',
  implicit_solution: 'Implicit Solutions',
  explicit_solution: 'Explicit Solutions',
  integrating_factor: 'Integrating Factor Method',
  standard_form: 'Standard Form',
  variation_of_parameters: 'Variation of Parameters',
};

// =============================================================================
// CACHE FOR LOADED CONTENT
// =============================================================================

const contentCache: Map<string, TechniqueContent> = new Map();

// =============================================================================
// LOAD TECHNIQUE CONTENT
// =============================================================================

/**
 * Load technique content from JSON file
 * Falls back to placeholder if file doesn't exist yet
 */
export async function loadTechniqueContent(techniqueId: TechniqueId): Promise<TechniqueContent> {
  // Check cache first
  if (contentCache.has(techniqueId)) {
    return contentCache.get(techniqueId)!;
  }

  try {
    // Dynamic import of JSON file
    const content = await import(`./technique-${techniqueId}.json`);
    const techniqueContent = normalizeTechniqueContent(content.default || content, techniqueId);

    // Validate basic structure
    if (!techniqueContent.id || !techniqueContent.displayName) {
      throw new Error(`Invalid technique content for ${techniqueId}`);
    }

    // Cache and return
    contentCache.set(techniqueId, techniqueContent);
    return techniqueContent;
  } catch (error) {
    console.warn(`Failed to load technique content for ${techniqueId}, using placeholder`, error);
    return getPlaceholderContent(techniqueId);
  }
}

/**
 * Load multiple techniques at once
 */
export async function loadMultipleTechniques(techniqueIds: TechniqueId[]): Promise<Record<string, TechniqueContent>> {
  const results: Record<string, TechniqueContent> = {};

  await Promise.all(
    techniqueIds.map(async (id) => {
      results[id] = await loadTechniqueContent(id);
    })
  );

  return results;
}

/**
 * Load all techniques for a section
 */
export async function loadTechniquesForSection(sectionNum: string): Promise<TechniqueContent[]> {
  const techniqueIds = TECHNIQUE_IDS.filter(
    id => TECHNIQUE_SECTIONS[id] === sectionNum
  );

  const contents = await Promise.all(
    techniqueIds.map(id => loadTechniqueContent(id))
  );

  return contents;
}

/**
 * Get all technique IDs for a section
 */
export function getTechniqueIdsForSection(sectionNum: string): TechniqueId[] {
  return TECHNIQUE_IDS.filter(id => TECHNIQUE_SECTIONS[id] === sectionNum);
}

// =============================================================================
// PLACEHOLDER CONTENT (for development before JSON files are ready)
// =============================================================================

function getPlaceholderContent(techniqueId: TechniqueId): TechniqueContent {
  const displayName = TECHNIQUE_DISPLAY_NAMES[techniqueId];

  return {
    id: techniqueId,
    displayName,
    recognition: {
      visualSignals: ['Content coming soon...'],
      verbalTriggers: ['Content coming soon...'],
      nonExamples: ['Content coming soon...'],
    },
    algorithm: {
      decisionTree: [
        {
          question: 'Is this technique appropriate?',
          ifYes: 'Proceed with technique',
          ifNo: 'Consider a different approach',
        },
      ],
      steps: [
        {
          stepNumber: 1,
          instruction: 'Content will be loaded from generated JSON file',
          pitfall: 'Waiting for content generation',
          check: 'Check back soon',
        },
      ],
      timeEstimate: '5-8 min',
    },
    manipulationToolbox: getTechniqueManipulationTools(techniqueId),
    commonErrors: [
      {
        symptom: 'Content not yet available',
        diagnosis: 'JSON file not generated yet',
        fix: 'Generate content using Gemini prompt',
        example: '\\text{See docs/technique-content-generation/}',
      },
    ],
    workedExamples: [
      {
        difficulty: 'Easy',
        problem: '\\text{Example coming soon}',
        solution: [
          {
            step: 1,
            math: '\\text{Content generation in progress}',
            explanation: 'Use the Gemini prompt to generate technique content',
          },
        ],
        keyInsight: 'Generate content to see full examples',
        timeEstimate: '5 min',
      },
    ],
    drillSets: {
      recognitionDrill: {
        title: 'Recognition Practice',
        questions: [],
      },
      executionDrill: {
        title: 'Execution Practice',
        problems: [],
      },
      examStyleDrill: {
        title: 'Exam-Style Practice',
        problems: [],
      },
    },
    cheatSheet: {
      oneLiner: 'Content coming soon - generate using Gemini prompt',
      whenToUse: ['Waiting for content generation'],
      formula: '\\text{See docs/technique-content-generation/gemini-generation-prompt.md}',
      quickCheck: 'Generate JSON files to see full content',
    },
    patternConnections: [],
    masteryCriteria: {
      recognitionSpeed: 'Generate content to set targets',
      executionSpeed: 'Generate content to set targets',
      accuracyTarget: '8/10 correct',
      selfCheckQuestions: ['Content coming soon...'],
    },
  };
}

function normalizeTechniqueContent(rawContent: TechniqueContent, techniqueId: TechniqueId): TechniqueContent {
  type LegacyExamStyleProblem = TechniqueContent['drillSets']['examStyleDrill']['problems'][number] & {
    secondaryTechnique?: string | string[];
  };

  const content = rawContent as TechniqueContent & {
    drillSets?: TechniqueContent['drillSets'] & {
      examStyleDrill?: {
        problems?: LegacyExamStyleProblem[];
      };
    };
    manipulationToolbox?: TechniqueContent['manipulationToolbox'];
  };

  const fallbackDrillSets: TechniqueContent['drillSets'] = {
    recognitionDrill: {
      title: 'Recognition Practice',
      questions: [],
    },
    executionDrill: {
      title: 'Execution Practice',
      problems: [],
    },
    examStyleDrill: {
      title: 'Exam-Style Practice',
      problems: [],
    },
  };
  const drillSets = content.drillSets ?? fallbackDrillSets;
  const examStyleDrill = drillSets.examStyleDrill ?? fallbackDrillSets.examStyleDrill;
  const rawProblems = (examStyleDrill.problems ?? []) as LegacyExamStyleProblem[];
  const normalizedProblems = rawProblems.map((problem) => {
    const legacySecondary = problem.secondaryTechnique;
    const normalizedSecondary = Array.isArray(problem.secondaryTechniques)
      ? problem.secondaryTechniques
      : Array.isArray(legacySecondary)
        ? legacySecondary
        : typeof legacySecondary === 'string' && legacySecondary.length > 0
          ? [legacySecondary]
          : [];

    return {
      ...problem,
      secondaryTechniques: normalizedSecondary,
    };
  });

  return {
    ...content,
    drillSets: {
      ...drillSets,
      examStyleDrill: {
        ...examStyleDrill,
        problems: normalizedProblems,
      },
    },
    manipulationToolbox: (content.manipulationToolbox && content.manipulationToolbox.length > 0)
      ? content.manipulationToolbox
      : getTechniqueManipulationTools(techniqueId),
  };
}

// =============================================================================
// PROGRESS TRACKING (localStorage)
// =============================================================================

const PROGRESS_KEY = 'epp_technique_progress';

export function getTechniqueProgress(techniqueId: string): TechniqueProgress {
  const defaults = createDefaultProgress(techniqueId);

  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    if (!stored) return defaults;

    const allProgress: Record<string, TechniqueProgress> = JSON.parse(stored);
    const existing = allProgress[techniqueId];
    if (!existing) return defaults;

    // Merge to support schema evolution for persisted progress.
    return {
      ...defaults,
      ...existing,
      techniqueId,
    };
  } catch {
    return defaults;
  }
}

export function saveTechniqueProgress(progress: TechniqueProgress): void {
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    const allProgress: Record<string, TechniqueProgress> = stored
      ? JSON.parse(stored)
      : {};

    allProgress[progress.techniqueId] = progress;
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(allProgress));
  } catch (error) {
    console.error('Failed to save technique progress:', error);
  }
}

export function getAllTechniqueProgress(): Record<string, TechniqueProgress> {
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function createDefaultProgress(techniqueId: string): TechniqueProgress {
  return {
    techniqueId,
    recognitionDrillCompleted: false,
    recognitionDrillScore: 0,
    executionDrillCompleted: false,
    executionDrillScore: 0,
    examStyleDrillCompleted: false,
    examStyleDrillScore: 0,
    workedExamplesViewed: [],
    cheatSheetViewed: false,
    lastPracticedAt: null,
    masteryLevel: 'not-started',
  };
}

// =============================================================================
// MASTERY CALCULATION
// =============================================================================

export function calculateMasteryLevel(progress: TechniqueProgress): TechniqueProgress['masteryLevel'] {
  const {
    recognitionDrillCompleted,
    executionDrillCompleted,
    examStyleDrillCompleted,
    workedExamplesViewed,
    cheatSheetViewed,
  } = progress;

  if (
    recognitionDrillCompleted &&
    executionDrillCompleted &&
    examStyleDrillCompleted &&
    workedExamplesViewed.length >= 2
  ) {
    return 'mastered';
  }

  if (recognitionDrillCompleted || executionDrillCompleted || examStyleDrillCompleted) {
    return 'practicing';
  }

  if (workedExamplesViewed.length > 0 || cheatSheetViewed) {
    return 'learning';
  }

  return 'not-started';
}

export function getMasteryStats() {
  const allProgress = getAllTechniqueProgress();
  const techniques = TECHNIQUE_IDS;

  const stats = {
    total: techniques.length,
    notStarted: 0,
    learning: 0,
    practicing: 0,
    mastered: 0,
  };

  techniques.forEach(id => {
    const progress = allProgress[id] || createDefaultProgress(id);
    const level = calculateMasteryLevel(progress);
    stats[level === 'not-started' ? 'notStarted' : level]++;
  });

  return stats;
}
