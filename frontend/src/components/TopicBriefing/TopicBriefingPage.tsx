// TopicBriefingPage.tsx - Main container for topic briefing with Engineering Binder aesthetic
// JSON-driven version that works for all topics (not just IBP)
import { useState } from 'react';
import type { TopicContent } from './types';
import { getColorScheme } from './types';
import TopicHero from './TopicHero';
import TopicTabNavigation from './TopicTabNavigation';
import TopicOverviewTab from './TopicOverviewTab';
import TopicPatternTab from './TopicPatternTab';
import TopicDecisionTreeTab from './TopicDecisionTreeTab';

// Import animation styles from IBP
import '../IBP/styles/ibp-animations.css';

interface TopicBriefingPageProps {
  content: TopicContent;
  courseId: string;
}

export default function TopicBriefingPage({ content, courseId }: TopicBriefingPageProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePatternSelect = (patternId: string) => {
    setActiveTab(patternId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPatternById = (patternId: string) => {
    return content.patterns.find(p => p.id === patternId);
  };

  const getPatternIndex = (patternId: string) => {
    return content.patterns.findIndex(p => p.id === patternId);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <TopicOverviewTab content={content} onPatternSelect={handlePatternSelect} />;
      case 'decision-tree':
        return (
          <TopicDecisionTreeTab
            decisionTree={content.study_strategy?.decision_tree}
            professorTips={content.study_strategy?.professor_tips}
            patterns={content.patterns.map(p => ({ id: p.id, name: p.name }))}
            onPatternSelect={handlePatternSelect}
          />
        );
      default: {
        // Check if it's a pattern tab
        const pattern = getPatternById(activeTab);
        if (pattern) {
          const colorScheme = getColorScheme(getPatternIndex(activeTab));
          return <TopicPatternTab pattern={pattern} colorScheme={colorScheme} courseId={courseId} />;
        }
        return <TopicOverviewTab content={content} onPatternSelect={handlePatternSelect} />;
      }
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
      <TopicHero meta={content.meta} courseId={courseId} topicId={content.topic_id} />

      {/* Tab Navigation */}
      <TopicTabNavigation
        patterns={content.patterns}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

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
              <span>DOC-ID: {content.topic_id.toUpperCase()}-{courseId.toUpperCase()}-2024-001</span>
              <span className="text-pencil-gray/30">|</span>
              <span>Rev. A</span>
            </div>
            <div>Engineering Library Archive</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
