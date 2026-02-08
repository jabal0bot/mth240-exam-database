// IBPTabNavigation.tsx - Binder tab navigation with Engineering Binder aesthetic
import type { IBPTypeId } from '../../data/ibpTypes';
import { Compass, Target } from 'lucide-react';

type TabId = 'overview' | IBPTypeId | 'finder';

interface IBPTabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

interface TabDef {
  id: TabId;
  label: string;
  icon?: React.ReactNode;
  accentColor?: string;
}

// Type color mapping
const typeColors: Record<IBPTypeId, string> = {
  type_1_reduction: '#C53030', // stamp-red
  type_2_creation: '#1E3A5F', // blueprint-navy
  type_3_cyclic: '#B7791F', // dark gold
};

export default function IBPTabNavigation({ activeTab, onTabChange }: IBPTabNavigationProps) {
  const tabs: TabDef[] = [
    { id: 'overview', label: 'Overview', icon: <Compass className="w-4 h-4" /> },
    { id: 'type_1_reduction', label: 'Type 1', accentColor: typeColors.type_1_reduction },
    { id: 'type_2_creation', label: 'Type 2', accentColor: typeColors.type_2_creation },
    { id: 'type_3_cyclic', label: 'Type 3', accentColor: typeColors.type_3_cyclic },
    { id: 'finder', label: 'Finder', icon: <Target className="w-4 h-4" /> },
  ];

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
            const isTypeTab = tab.id.startsWith('type_');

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
                {/* Type accent indicator */}
                {isTypeTab && tab.accentColor && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: tab.accentColor }}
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
                      backgroundColor: isTypeTab ? tab.accentColor : '#1E3A5F',
                    }}
                  />
                )}

                {/* Top border accent for active tab */}
                {isActive && isTypeTab && (
                  <span
                    className="absolute top-0 left-0 right-0 h-1 rounded-t-lg"
                    style={{ backgroundColor: tab.accentColor }}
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

export type { TabId };
