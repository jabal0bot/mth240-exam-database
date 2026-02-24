// QuestionSidebar.tsx - Sidebar navigation for worked examples
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { WorkedExample } from '../../types/midtermReview';
import type { MidtermProgressState } from '../../lib/midtermProgress';

interface QuestionSidebarProps {
  activities: WorkedExample[];
  activeId: string | null;
  onSelect: (id: string) => void;
  progress: MidtermProgressState;
}

// Format activity number with part suffix (e.g., "9a", "9b")
function formatActivityNumber(activity: WorkedExample): string {
  if (activity.part) {
    return `${activity.activityNumber}${activity.part}`;
  }
  return String(activity.activityNumber);
}

// Topic badge component
function TopicBadge({ topic }: { topic: string }) {
  return (
    <span className="topic-tag text-[10px] py-1 px-2">
      {topic}
    </span>
  );
}

export default function QuestionSidebar({
  activities,
  activeId,
  onSelect,
  progress,
}: QuestionSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (id: string) => {
    onSelect(id);
    setIsOpen(false);
  };

  const sidebarContent = (
    <div className="p-4">
      <div className="mb-4 pb-3 border-b border-pencil-gray/20">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
          Activities
        </h3>
        <p className="font-mono text-xs text-pencil-gray mt-1">
          {activities.length} worked examples
        </p>
      </div>

      <div className="space-y-2">
        {activities.map((activity) => {
          const isActive = activeId === activity.id;
          const activityNum = formatActivityNumber(activity);
          const status = progress.activities[activity.id]?.completionStatus ?? 'NEW';

          return (
            <motion.button
              key={activity.id}
              onClick={() => handleSelect(activity.id)}
              data-testid={`sidebar-activity-${activity.id}`}
              className={`
                w-full text-left p-3 rounded-sm transition-all duration-200
                border-l-[3px]
                ${isActive
                  ? 'bg-blueprint-navy/10 border-l-blueprint-navy'
                  : 'bg-transparent border-l-transparent hover:bg-paper-aged'
                }
              `}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`
                    font-mono text-sm font-semibold
                    ${isActive ? 'text-blueprint-navy' : 'text-pencil-gray'}
                  `}
                >
                  {activityNum}
                </span>
                {activity.patternHint && (
                  <span className="text-[10px] text-stamp-red">★</span>
                )}
                <span
                  className={`
                    ml-auto rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-wider
                    min-w-[44px] text-center
                    ${status === 'MASTERED' ? 'bg-green-100 text-green-700' : ''}
                    ${status === 'IN_PROGRESS' ? 'bg-blueprint-navy/10 text-blueprint-navy' : ''}
                    ${status === 'NEW' ? 'bg-paper-aged text-pencil-gray' : ''}
                  `}
                  data-testid={`activity-status-${activity.id}`}
                >
                  {status.replace('_', ' ')}
                </span>
              </div>

              <p
                className={`
                  font-serif text-sm leading-snug mb-2 line-clamp-2
                  ${isActive ? 'text-ink-black' : 'text-pencil-gray'}
                `}
              >
                {activity.title}
              </p>

              <div className="flex flex-wrap gap-1">
                {activity.topics.slice(0, 2).map((topic, idx) => (
                  <TopicBadge key={idx} topic={topic} />
                ))}
                {activity.topics.length > 2 && (
                  <span className="text-[10px] text-pencil-gray/60 px-1">
                    +{activity.topics.length - 2}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-20 left-4 z-50 w-12 h-12 bg-paper-cream border border-pencil-gray/20 rounded-sm flex items-center justify-center shadow-md"
        aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'}
        data-testid="sidebar-toggle"
      >
        {isOpen ? (
          <X className="w-5 h-5 text-blueprint-navy" />
        ) : (
          <Menu className="w-5 h-5 text-blueprint-navy" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 bg-ink-black/30 z-40"
            onClick={() => setIsOpen(false)}
            data-testid="sidebar-overlay"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="lg:hidden fixed inset-y-0 left-0 z-50 w-[280px] bg-paper-cream border-r border-pencil-gray/20 overflow-y-auto"
            data-testid="worked-sidebar"
          >
            {sidebarContent}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="hidden lg:block w-[280px] flex-shrink-0 bg-paper-cream border-r border-pencil-gray/20 overflow-y-auto"
        data-testid="worked-sidebar"
      >
        {sidebarContent}
      </div>
    </>
  );
}
