// ModeSelector.tsx - Archive view mode selector with Engineering Library aesthetic
import { Target, ClipboardList, BookOpen, Sparkles } from 'lucide-react';

type ModeId = 'technique' | 'exam' | 'library' | 'patterns';

interface ModeSelectorProps {
  activeMode: ModeId;
  onModeChange: (mode: ModeId) => void;
}

interface ModeDef {
  id: ModeId;
  label: string;
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  bgColor: string;
}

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
    <div className="w-full">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
        {modes.map((mode) => {
          const isActive = activeMode === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                relative flex-1 flex items-center justify-center gap-3 px-4 py-4
                font-condensed text-sm uppercase tracking-wide
                transition-all duration-300 ease-out
                border-2
                ${isActive
                  ? 'bg-amber-500 text-ink-black border-transparent shadow-md'
                  : 'bg-transparent text-pencil-gray border-pencil-gray/30 hover:border-pencil-gray/60 hover:bg-paper-aged/30'
                }
                ${mode.id === 'technique' ? 'sm:rounded-l-lg' : ''}
                ${mode.id === 'library' ? 'sm:rounded-r-lg' : ''}
              `}
              style={{
                transform: isActive ? 'translateY(-1px)' : 'translateY(0)',
              }}
            >
              {/* Icon */}
              <span className={isActive ? 'opacity-100' : 'opacity-50'}>
                {mode.icon}
              </span>

              {/* Label */}
              <span className={`whitespace-nowrap ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                {mode.label}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-ink-black/30" />
              )}

              {/* Bottom accent line for active mode (mobile only) */}
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-1 sm:hidden"
                  style={{ backgroundColor: mode.accentColor }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Mode description */}
      <div className="mt-3 text-center">
        <p className="font-mono text-xs text-pencil-gray">
          {modes.find(m => m.id === activeMode)?.description}
        </p>
      </div>
    </div>
  );
}

export type { ModeId };
