import { BookOpen, FileText, Calculator, FunctionSquare, Sigma, GitBranch, Scale } from 'lucide-react';

/**
 * ArchiveSkeleton - Loading skeleton components for CourseArchive page
 *
 * Provides mode-specific skeletons with shimmer effects that match
 * the Engineering Library aesthetic (paper-cream, blueprint-navy, stamp-red)
 */

// Shimmer animation styles
const shimmerClass = 'animate-pulse bg-paper-aged/60';

/**
 * TechniqueGridSkeleton - Loading state for technique/topic grid
 * Displays 7 technique cards with icon, title, and progress placeholders
 */
export function TechniqueGridSkeleton() {
  const techniqueIcons = [
    Calculator,
    FunctionSquare,
    Sigma,
    GitBranch,
    Scale,
    BookOpen,
    FileText,
  ];

  return (
    <div className="space-y-6">
      {/* Header placeholder */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className={`h-8 w-48 ${shimmerClass} rounded`} />
          <div className={`h-4 w-64 ${shimmerClass} rounded`} />
        </div>
        <div className={`h-10 w-32 ${shimmerClass} rounded`} />
      </div>

      {/* Technique cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {techniqueIcons.map((Icon, index) => (
          <div
            key={index}
            className="index-card p-5"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Icon and credit badge row */}
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 ${shimmerClass} rounded flex items-center justify-center`}>
                <Icon className="w-5 h-5 text-pencil-gray/20" />
              </div>
              <div className={`h-5 w-16 ${shimmerClass} rounded`} />
            </div>

            {/* Title placeholder */}
            <div className={`h-6 w-3/4 ${shimmerClass} rounded mb-2`} />

            {/* Description placeholder */}
            <div className={`h-4 w-full ${shimmerClass} rounded mb-1`} />
            <div className={`h-4 w-2/3 ${shimmerClass} rounded mb-4`} />

            {/* Stats row */}
            <div className="flex items-center gap-4 mb-4">
              <div className={`h-4 w-20 ${shimmerClass} rounded`} />
              <div className={`h-4 w-1 ${shimmerClass} rounded`} />
              <div className={`h-4 w-16 ${shimmerClass} rounded`} />
            </div>

            {/* Action buttons placeholder */}
            <div className="flex gap-2">
              <div className={`flex-1 h-9 ${shimmerClass} rounded`} />
              <div className={`w-10 h-9 ${shimmerClass} rounded`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * ExamSimulationSkeleton - Loading state for exam simulation/midterm section
 * Displays 3 exam option cards with icons, titles, stats, and buttons
 */
export function ExamSimulationSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header placeholder */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className={`h-8 w-56 ${shimmerClass} rounded`} />
          <div className={`h-4 w-72 ${shimmerClass} rounded`} />
        </div>
      </div>

      {/* Exam option cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="index-card p-6"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            {/* Icon placeholder */}
            <div className={`w-12 h-12 ${shimmerClass} rounded mb-4`} />

            {/* Title placeholder */}
            <div className={`h-6 w-3/4 ${shimmerClass} rounded mb-2`} />

            {/* Description placeholder */}
            <div className={`h-4 w-full ${shimmerClass} rounded mb-1`} />
            <div className={`h-4 w-1/2 ${shimmerClass} rounded mb-6`} />

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className={`h-12 ${shimmerClass} rounded`} />
              <div className={`h-12 ${shimmerClass} rounded`} />
              <div className={`h-12 ${shimmerClass} rounded`} />
              <div className={`h-12 ${shimmerClass} rounded`} />
            </div>

            {/* Button placeholder */}
            <div className={`h-10 w-full ${shimmerClass} rounded`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * QuestionLibrarySkeleton - Loading state for question library/browse mode
 * Displays search bar, filter pills, and question cards
 */
export function QuestionLibrarySkeleton() {
  return (
    <div className="space-y-6">
      {/* Search and filter row */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search bar placeholder */}
        <div className={`flex-1 h-12 ${shimmerClass} rounded`} />

        {/* Filter dropdown placeholder */}
        <div className={`h-12 w-48 ${shimmerClass} rounded`} />
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div
            key={index}
            className={`h-8 w-24 ${shimmerClass} rounded`}
            style={{ animationDelay: `${index * 50}ms` }}
          />
        ))}
      </div>

      {/* Question cards */}
      <div className="space-y-4">
        {[0, 1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className="index-card p-6"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                {/* Topic tag and difficulty badge */}
                <div className="flex items-center gap-3">
                  <div className={`h-5 w-24 ${shimmerClass} rounded`} />
                  <div className={`h-5 w-16 ${shimmerClass} rounded`} />
                </div>

                {/* Question text placeholder */}
                <div className={`h-5 w-full ${shimmerClass} rounded`} />
                <div className={`h-5 w-5/6 ${shimmerClass} rounded`} />

                {/* Source info */}
                <div className={`h-3 w-32 ${shimmerClass} rounded`} />
              </div>

              {/* Book icon placeholder */}
              <div className={`w-10 h-10 ${shimmerClass} rounded flex items-center justify-center`}>
                <BookOpen className="w-5 h-5 text-pencil-gray/20" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination placeholder */}
      <div className="flex justify-center gap-2 pt-4">
        {[0, 1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`w-10 h-10 ${shimmerClass} rounded`}
            style={{ animationDelay: `${index * 50}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * ArchivePageSkeleton - Full page loading state
 * Combines all skeleton sections for initial page load
 */
export function ArchivePageSkeleton() {
  return (
    <div className="p-8 lg:p-12 space-y-12">
      {/* Page header */}
      <div className="space-y-2">
        <div className={`h-10 w-48 ${shimmerClass} rounded`} />
        <div className={`h-5 w-96 ${shimmerClass} rounded`} />
      </div>

      {/* Midterm selector section */}
      <TechniqueGridSkeleton />

      {/* Mode tabs */}
      <div className="flex gap-2">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className={`h-10 w-24 ${shimmerClass} rounded`}
            style={{ animationDelay: `${index * 50}ms` }}
          />
        ))}
      </div>

      {/* Question library section */}
      <QuestionLibrarySkeleton />
    </div>
  );
}

/**
 * MiniCardSkeleton - Small card skeleton for compact loading states
 */
export function MiniCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`index-card p-4 ${shimmerClass}`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="h-20" />
        </div>
      ))}
    </div>
  );
}

export default {
  TechniqueGridSkeleton,
  ExamSimulationSkeleton,
  QuestionLibrarySkeleton,
  ArchivePageSkeleton,
  MiniCardSkeleton,
};
