// ModeSelector.tsx - Archive view mode selector with Engineering Library aesthetic
import { motion } from 'framer-motion';
import { Target, ClipboardList, BookOpen, Sparkles } from 'lucide-react';
import { EASING, DURATION, STAGGER } from '../../lib/animations';

type ModeId = 'technique' | 'exam' | 'library' | 'patterns';

// Readonly interfaces (react:components)
interface ModeSelectorProps {
  readonly activeMode: ModeId;
  readonly onModeChange: (mode: ModeId) => void;
}

interface ModeDef {
  readonly id: ModeId;
  readonly label: string;
  readonly description: string;
  readonly icon: React.ReactNode;
  readonly accentColor: string;
  readonly bgColor: string;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
      staggerChildren: STAGGER.tight,
    },
  },
};

const buttonVariants = {
  inactive: {
    scale: 1,
    y: 0,
    transition: {
      duration: DURATION.micro,
      ease: EASING.smooth,
    },
  },
  active: {
    scale: 1.02,
    y: -1,
    transition: {
      type: 'spring' as const,
      stiffness: 400,
      damping: 25,
    },
  },
};

const indicatorVariants = {
  hidden: { opacity: 0, scale: 0 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 400,
    },
  },
  exit: {
    opacity: 0,
    scale: 0,
    transition: { duration: DURATION.fast },
  },
};

export default function ModeSelector({ activeMode, onModeChange }: ModeSelectorProps) {
  const modes: ModeDef[] = [
    {
      id: 'technique',
      label: 'Technique Mastery',
      description: 'Practice by problem type',
      icon: <Target className="w-5 h-5" />,
      accentColor: '#1E3A5F', // blueprint-navy
      bgColor: 'bg-blueprint-navy',
    },
    {
      id: 'patterns',
      label: 'Pattern Workbench',
      description: 'Master recurring exam patterns',
      icon: <Sparkles className="w-5 h-5" />,
      accentColor: '#D4A017', // highlighter-yellow/gold
      bgColor: 'bg-amber-500',
    },
    {
      id: 'exam',
      label: 'Exam Simulation',
      description: 'Full exam conditions',
      icon: <ClipboardList className="w-5 h-5" />,
      accentColor: '#B85450', // stamp-red
      bgColor: 'bg-stamp-red',
    },
    {
      id: 'library',
      label: 'Question Library',
      description: 'Browse all questions',
      icon: <BookOpen className="w-5 h-5" />,
      accentColor: '#6B7280', // pencil-gray
      bgColor: 'bg-pencil-gray',
    },
  ];

  return (
    <motion.div
      className="w-full"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-0">
        {modes.map((mode, index) => {
          const isActive = activeMode === mode.id;

          return (
            <motion.button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                relative flex-1 flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 sm:py-4
                font-condensed text-xs sm:text-sm uppercase tracking-wide
                transition-colors duration-300 ease-out
                border-2 rounded-lg sm:rounded-none
                ${isActive
                  ? 'bg-amber-500 text-ink-black border-transparent shadow-md'
                  : 'bg-transparent text-pencil-gray border-pencil-gray/30 hover:border-pencil-gray/60 hover:bg-paper-aged/30'
                }
                ${mode.id === 'technique' ? 'sm:rounded-l-lg' : ''}
                ${mode.id === 'library' ? 'sm:rounded-r-lg' : ''}
              `}
              variants={buttonVariants}
              animate={isActive ? 'active' : 'inactive'}
              whileHover={{ scale: isActive ? 1.02 : 1.01 }}
              whileTap={{ scale: 0.98 }}
              custom={index}
            >
              {/* Icon */}
              <motion.span
                className={isActive ? 'opacity-100' : 'opacity-50'}
                animate={{ rotate: isActive ? 0 : 0 }}
                whileHover={{ rotate: isActive ? 0 : 5 }}
              >
                {mode.icon}
              </motion.span>

              {/* Label */}
              <span className={`whitespace-nowrap hidden sm:inline ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                {mode.label}
              </span>
              <span className={`whitespace-nowrap sm:hidden ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                {mode.label.split(' ')[0]}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <motion.span
                  className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-ink-black/30"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={indicatorVariants}
                />
              )}

              {/* Bottom accent line for active mode (mobile only) */}
              {isActive && (
                <motion.span
                  className="absolute bottom-0 left-0 right-0 h-1 sm:hidden"
                  style={{ backgroundColor: mode.accentColor }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: DURATION.micro }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Mode description */}
      <motion.div
        className="mt-3 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        key={activeMode}
      >
        <motion.p
          className="font-mono text-xs text-pencil-gray"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.fast }}
        >
          {modes.find(m => m.id === activeMode)?.description}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

export type { ModeId };
