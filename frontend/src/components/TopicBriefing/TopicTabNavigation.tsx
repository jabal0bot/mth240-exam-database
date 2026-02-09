// TopicTabNavigation.tsx - Binder tab navigation with Engineering Binder aesthetic
import { Compass, Target } from 'lucide-react';
import type { TopicPattern } from './types';
import { getColorScheme } from './types';

interface TopicTabNavigationProps {
  patterns: TopicPattern[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface TabDef {
  id: string;
  label: string;
  icon?: React.ReactNode;
  accentColor?: string;
}

export default function TopicTabNavigation({ patterns, activeTab, onTabChange }: TopicTabNavigationProps) {
  const tabs: TabDef[] = [
    { id: 'overview', label: 'Overview', icon: <Compass className="w-4 h-4" /> },
    ...patterns.map((pattern, idx) => {
      const colorScheme = getColorScheme(idx);
      return {
        id: pattern.id,
        label: pattern.name,
        accentColor: colorScheme.borderColor.replace('border-', ''),
      };
    }),
    { id: 'decision-tree', label: 'Decision Tree', icon: <Target className="w-4 h-4" /> },
  ];

  // Map tailwind color classes to hex for inline styles
  const colorMap: Record<string, string> = {
    'stamp-red': '#C53030',
    'blueprint-navy': '#1E3A5F',
    'yellow-600': '#B7791F',
    'purple-600': '#7C3AED',
  };

  return (
    <div className="sticky top-0 z-30 bg-paper-cream border-b border-pencil-gray/20">
      {/* Binder rings decoration */}
      <div className="absolute top-0 left-8 right-8 h-4 flex justify-between pointer-events-none opacity-40">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="w-6 h-6 rounded-full border-2 border-binder-ring bg-gradient-to-b from-gray-300 to-gray-500 shadow-sm"
            style={{ marginTop: '-10px' }}
          />
        ))}
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="flex items-end gap-1 px-6 pt-4 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const isPatternTab = patterns.some(p => p.id === tab.id);
            const accentHex = tab.accentColor ? colorMap[tab.accentColor] : '#1E3A5F';

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`
                  relative flex items-center gap-2 px-5 py-3 font-condensed text-sm uppercase tracking-wide
                  whitespace-nowrap transition-all duration-200 rounded-t-lg
                  ${isActive
                    ? 'bg-paper-cream text-ink-black'
                    : 'bg-paper-aged/50 text-pencil-gray hover:text-ink-black hover:bg-paper-aged'
                  }
                `}
                style={{
                  transform: isActive ? 'translateY(1px)' : 'translateY(4px)',
                  boxShadow: isActive
                    ? '0 -2px 8px rgba(0,0,0,0.05)'
                    : 'inset 0 -2px 4px rgba(0,0,0,0.03)',
                }}
              >
                {/* Pattern accent indicator */}
                {isPatternTab && tab.accentColor && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                )}

                {/* Icon */}
                {tab.icon && <span className="opacity-70">{tab.icon}</span>}

                {/* Label */}
                <span>{tab.label}</span>

                {/* Active indicator line */}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blueprint-navy"
                    style={{
                      backgroundColor: isPatternTab ? accentHex : '#1E3A5F',
                    }}
                  />
                )}

                {/* Top border accent for active pattern tab */}
                {isActive && isPatternTab && (
                  <span
                    className="absolute top-0 left-0 right-0 h-1 rounded-t-lg"
                    style={{ backgroundColor: accentHex }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
