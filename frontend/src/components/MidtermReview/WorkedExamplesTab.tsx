// WorkedExamplesTab.tsx - Main container for worked examples with sidebar navigation
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import QuestionSidebar from './QuestionSidebar';
import WorkedExampleCycler from './WorkedExampleCycler';
import QuestionDetail from './QuestionDetail';
import type { WorkedExample } from '../../types/midtermReview';
import type { MidtermProgressState } from '../../lib/midtermProgress';

interface WorkedExamplesTabProps {
  activities: WorkedExample[];
  mode?: 'legacy' | 'cycler';
  courseSlug?: string;
  progress: MidtermProgressState;
  activityTrapLatexMap?: Record<string, string>;
  onActivityViewed: (activityId: string) => void;
  onMarkMastered?: (activityId: string, mastered: boolean) => void;
}

export default function WorkedExamplesTab({
  activities,
  mode = 'legacy',
  courseSlug,
  progress,
  activityTrapLatexMap = {},
  onActivityViewed,
  onMarkMastered,
}: WorkedExamplesTabProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isScrollingRef = useRef(false);
  const initializedRef = useRef(false);

  // Initialize with first activity
  useEffect(() => {
    if (activities.length > 0 && !initializedRef.current) {
      initializedRef.current = true;
      setActiveId(activities[0].id);
      onActivityViewed(activities[0].id);
    }
  }, [activities, onActivityViewed]);

  useEffect(() => {
    if (!activeId) return;
    onActivityViewed(activeId);
  }, [activeId, onActivityViewed]);

  // Setup IntersectionObserver to track active activity on scroll
  useEffect(() => {
    if (!contentRef.current) return;

    // Cleanup previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        // Skip if we're programmatically scrolling
        if (isScrollingRef.current) return;

        // Find the most visible entry
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          // Get the entry with the highest intersection ratio
          const mostVisible = visibleEntries.reduce((prev, current) =>
            prev.intersectionRatio > current.intersectionRatio ? prev : current
          );

          const activityId = mostVisible.target.getAttribute('data-activity-id');
          if (activityId) {
            setActiveId(activityId);
          }
        }
      },
      {
        root: contentRef.current,
        threshold: [0.25, 0.5, 0.75],
        rootMargin: '-10% 0px -60% 0px',
      }
    );

    // Observe all activity sections
    const sections = contentRef.current.querySelectorAll('[data-activity-id]');
    sections.forEach((section) => {
      observerRef.current?.observe(section);
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [activities]);

  // Handle sidebar item click - smooth scroll to activity
  const handleSelectActivity = useCallback((id: string) => {
    setActiveId(id);
    isScrollingRef.current = true;

    const element = document.querySelector(`[data-activity-id="${id}"]`);
    if (element && contentRef.current) {
      const containerRect = contentRef.current.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const scrollTop =
        elementRect.top -
        containerRect.top +
        contentRef.current.scrollTop -
        20; // Small offset for visual comfort

      contentRef.current.scrollTo({
        top: scrollTop,
        behavior: 'smooth',
      });

      // Reset scrolling flag after animation
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 500);
    }
  }, []);

  return (
    <div
      className="flex h-[calc(100vh-200px)] min-h-[600px] bg-paper-cream rounded-sm border border-pencil-gray/20 overflow-hidden"
      data-testid="worked-examples-tab"
    >
      {/* Left Sidebar */}
      <QuestionSidebar
        activities={activities}
        activeId={activeId}
        onSelect={handleSelectActivity}
        progress={progress}
      />

      {/* Right Content Area */}
      <div
        ref={contentRef}
        className="flex-1 overflow-y-auto scroll-smooth"
        style={{ scrollBehavior: 'smooth' }}
        data-testid="worked-examples-content"
      >
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-paper-cream/95 backdrop-blur-sm border-b border-pencil-gray/20 p-6 mb-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-blueprint-navy flex items-center justify-center">
                <span className="text-paper-cream text-lg">∫</span>
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-ink-black">
                  Worked Examples
                </h2>
                <p className="font-mono text-xs text-pencil-gray">
                  {activities.length} exam-style activities — expand each step to see the reasoning, then test yourself before revealing
                </p>
              </div>
            </div>
          </div>

          {/* Activity Sections */}
          <div className="space-y-12 pb-12">
            {activities.map((activity, index) => (
              <motion.section
                key={activity.id}
                data-activity-id={activity.id}
                data-testid={`worked-section-${activity.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="scroll-mt-24"
              >
                {/* Activity anchor for scrolling */}
                <div id={`activity-${activity.id}`} className="scroll-mt-24" />

                {/* Activity content */}
                {mode === 'cycler' ? (
                  <div className="p-4">
                    <WorkedExampleCycler
                      example={activity}
                      activityNumber={activity.activityNumber}
                    />
                  </div>
                ) : (
                  <QuestionDetail
                    activity={activity}
                    courseSlug={courseSlug}
                    progress={progress.activities[activity.id]}
                    trapLatex={activityTrapLatexMap[activity.id]}
                    onToggleMastered={(mastered) => onMarkMastered?.(activity.id, mastered)}
                  />
                )}

                {/* Divider between activities */}
                {index < activities.length - 1 && (
                  <div className="mt-12 pt-8 border-t-2 border-dashed border-pencil-gray/20">
                    <div className="flex items-center justify-center gap-4">
                      <div className="h-px flex-1 bg-pencil-gray/10" />
                      <span className="font-mono text-xs text-pencil-gray/50 uppercase tracking-wider">
                        Next Activity
                      </span>
                      <div className="h-px flex-1 bg-pencil-gray/10" />
                    </div>
                  </div>
                )}
              </motion.section>
            ))}
          </div>

          {/* End of content marker */}
          <div className="py-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-paper-aged rounded-sm">
              <span className="font-mono text-xs text-pencil-gray">
                End of Worked Examples
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
