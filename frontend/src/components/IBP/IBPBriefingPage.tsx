// IBPBriefingPage.tsx - Main container for IBP briefing with Engineering Binder aesthetic
import { useState } from 'react';
import { type IBPTypeContent, type IBPTypeId } from '../../data/ibpTypes';
import IBPHero from './IBPHero';
import IBPTabNavigation, { type TabId } from './IBPTabNavigation';
import IBPOverviewTab from './IBPOverviewTab';
import IBPTypeTab from './IBPTypeTab';
import IBPFinderTab from './IBPFinderTab';

// Import animation styles
import './styles/ibp-animations.css';

interface IBPBriefingPageProps {
  content: IBPTypeContent;
  courseId: string;
}

export default function IBPBriefingPage({ content, courseId }: IBPBriefingPageProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTypeSelect = (typeId: IBPTypeId) => {
    setActiveTab(typeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPatternByTypeId = (typeId: IBPTypeId) => {
    return content.patterns.find(p => p.id === typeId);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <IBPOverviewTab content={content} onTypeSelect={handleTypeSelect} />;
      case 'type_1_reduction':
      case 'type_2_creation':
      case 'type_3_cyclic': {
        const pattern = getPatternByTypeId(activeTab);
        if (!pattern) return null;
        return <IBPTypeTab typeId={activeTab} pattern={pattern} />;
      }
      case 'finder':
        return <IBPFinderTab onTypeSelect={handleTypeSelect} />;
      default:
        return <IBPOverviewTab content={content} onTypeSelect={handleTypeSelect} />;
    }
  };

  return (
    <div className="min-h-screen bg-paper-cream relative paper-texture">
      {/* Graph paper background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(30, 58, 95, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 58, 95, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Hero Section */}
      <IBPHero content={content} courseId={courseId} />

      {/* Tab Navigation */}
      <IBPTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Tab Content */}
      <div className="relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div key={activeTab} className="tab-content">
            {renderTab()}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <footer className="relative z-10 border-t border-pencil-gray/10 py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-pencil-gray/60">
            <div className="flex items-center gap-4">
              <span>DOC-ID: IBP-{courseId.toUpperCase()}-2024-001</span>
              <span className="text-pencil-gray/30">|</span>
              <span>Rev. B</span>
            </div>
            <div>
              Engineering Library Archive
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
