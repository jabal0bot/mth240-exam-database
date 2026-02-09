/**
 * Archive Components Index
 *
 * Unified exports for all Archive page components.
 * Used in the Exam Archive feature with three modes:
 * - Technique Mastery
 * - Exam Simulation
 * - Question Library
 */

// Mode Selector (default export)
export { default as ModeSelector, type ModeId } from './ModeSelector';

// Technique Mastery Components
export { TechniqueCard, type TechniqueCardProps } from './TechniqueCard';
export { TechniqueGrid, type TechniqueGridProps } from './TechniqueGrid';

// Exam Simulation Components (default exports)
export { default as ExamOptionCard, type ExamOptionCardProps } from './ExamOptionCard';
export { default as WeightProfileSelector, type WeightProfileSelectorProps } from './WeightProfileSelector';
export { SavedConfigDropdown, type SavedConfigDropdownProps } from './SavedConfigDropdown';

// Question Library Components (named exports)
export { QuestionCard, type QuestionCardProps } from './QuestionCard';
export { FilterPills, type FilterPillsProps } from './FilterPills';
export { QuestionLibrary, type QuestionLibraryProps } from './QuestionLibrary';

// Shared Components
export { ArchiveErrorBoundary } from './ArchiveErrorBoundary';
export {
  TechniqueGridSkeleton,
  ExamSimulationSkeleton,
  QuestionLibrarySkeleton,
  ArchivePageSkeleton
} from './ArchiveSkeleton';
