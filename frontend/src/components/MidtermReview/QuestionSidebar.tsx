// QuestionSidebar.tsx - Sidebar navigation for worked examples
import { motion } from 'framer-motion';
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
  return (
    <div
      className="w-[280px] flex-shrink-0 bg-paper-cream border-r border-pencil-gray/20 overflow-y-auto"
      data-testid="worked-sidebar"
    >
      <div className="p-4">
        {/* Header */}
        <div className="mb-4 pb-3 border-b border-pencil-gray/20">
          <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
            Activities
          </h3>
          <p className="font-mono text-xs text-pencil-gray mt-1">
            {activities.length} worked examples
          </p>
        </div>

        {/* Activity List */}
        <div className="space-y-2">
          {activities.map((activity) => {
            const isActive = activeId === activity.id;
            const activityNum = formatActivityNumber(activity);
            const status = progress.activities[activity.id]?.completionStatus ?? 'NEW';

            return (
              <motion.button
                key={activity.id}
                onClick={() => onSelect(activity.id)}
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
                {/* Activity Number */}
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
                      ml-auto rounded-sm px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider
                      ${status === 'MASTERED' ? 'bg-green-100 text-green-700' : ''}
                      ${status === 'IN_PROGRESS' ? 'bg-blueprint-navy/10 text-blueprint-navy' : ''}
                      ${status === 'NEW' ? 'bg-paper-aged text-pencil-gray' : ''}
                    `}
                    data-testid={`activity-status-${activity.id}`}
                  >
                    {status.replace('_', ' ')}
                  </span>
                </div>

                {/* Activity Title */}
                <p
                  className={`
                    font-serif text-sm leading-snug mb-2 line-clamp-2
                    ${isActive ? 'text-ink-black' : 'text-pencil-gray'}
                  `}
                >
                  {activity.title}
                </p>

                {/* Topic Tags */}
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
    </div>
  );
}
