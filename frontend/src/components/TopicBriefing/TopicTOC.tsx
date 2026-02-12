// TopicTOC.tsx - Table of Contents sidebar for topic briefings
import { List, ChevronRight } from 'lucide-react';

interface TOCSection {
  id: string;
  title: string;
  level: number;
}

interface TopicTOCProps {
  sections: TOCSection[];
  activeSection: string;
  onSectionClick: (sectionId: string) => void;
}

export default function TopicTOC({ sections, activeSection, onSectionClick }: TopicTOCProps) {
  return (
    <div className="bg-white border border-pencil-gray/10 rounded-sm overflow-hidden">
      {/* Header */}
      <div className="bg-paper-aged/50 border-b border-pencil-gray/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <List className="w-4 h-4 text-blueprint-navy" />
          <span className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">
            Contents
          </span>
        </div>
      </div>

      {/* Section List */}
      <nav className="p-2">
        <ul className="space-y-0.5">
          {sections.map((section) => (
            <li key={section.id}>
              <button
                onClick={() => onSectionClick(section.id)}
                className={`w-full text-left px-3 py-2 rounded text-sm transition-all duration-200 flex items-center gap-2 ${
                  activeSection === section.id
                    ? 'bg-blueprint-navy/10 text-blueprint-navy font-medium'
                    : 'text-pencil-gray hover:bg-paper-aged/50 hover:text-ink-black'
                }`}
              >
                <ChevronRight
                  className={`w-3 h-3 transition-transform duration-200 ${
                    activeSection === section.id ? 'rotate-90' : ''
                  }`}
                />
                <span className="line-clamp-2">{section.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom decoration */}
      <div className="border-t border-pencil-gray/10 px-4 py-2">
        <div className="flex items-center justify-between font-mono text-[10px] text-pencil-gray/40">
          <span>{sections.length} sections</span>
          <span>Scroll to navigate</span>
        </div>
      </div>
    </div>
  );
}
