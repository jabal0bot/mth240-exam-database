// TopicBriefingPage.tsx - Main container for topic briefing with Engineering Binder aesthetic
// JSON-driven version that works for all topics (not just IBP)
import { useState, useEffect, useCallback } from 'react';
import type { TopicContent } from './types';
import { getColorScheme } from './types';
import TopicHero from './TopicHero';
import TopicTabNavigation from './TopicTabNavigation';
import TopicOverviewTab from './TopicOverviewTab';
import TopicPatternTab from './TopicPatternTab';
import TopicDecisionTreeTab from './TopicDecisionTreeTab';
import TopicTOC from './TopicTOC';
import ErrorApology from '../ErrorApology';
import { Printer, Bookmark, CheckCircle2 } from 'lucide-react';

// Import animation styles from IBP
import '../IBP/styles/ibp-animations.css';

// Safe localStorage helper for Safari private mode
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
};

interface TopicBriefingPageProps {
  content: TopicContent;
  courseId: string;
}

export default function TopicBriefingPage({ content, courseId }: TopicBriefingPageProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [showTOC, setShowTOC] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load bookmark status on mount
  useEffect(() => {
    try {
      const stored = safeStorage.getItem('arkived-topic-bookmarks');
      const bookmarks = stored ? JSON.parse(stored) : [];
      setIsBookmarked(bookmarks.includes(content.topic_id));
    } catch {
      // Ignore localStorage errors in private mode
      setIsBookmarked(false);
    }
  }, [content.topic_id]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePatternSelect = useCallback((patternId: string) => {
    setActiveTab(patternId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleBookmark = () => {
    try {
      const stored = safeStorage.getItem('arkived-topic-bookmarks');
      const bookmarks = stored ? JSON.parse(stored) : [];
      let newBookmarks;
      if (isBookmarked) {
        newBookmarks = bookmarks.filter((id: string) => id !== content.topic_id);
      } else {
        newBookmarks = [...bookmarks, content.topic_id];
      }
      safeStorage.setItem('arkived-topic-bookmarks', JSON.stringify(newBookmarks));
      setIsBookmarked(!isBookmarked);
    } catch {
      // Silent fail in private mode - still toggle UI state
      setIsBookmarked(!isBookmarked);
    }
  };

  const handleRetry = () => {
    setError(null);
    window.location.reload();
  };

  const handlePrint = () => {
    window.print();
  };

  // Generate TOC sections based on current tab
  const getTocSections = () => {
    const sections: Array<{ id: string; title: string; level: number }> = [];

    // Always include overview
    sections.push({ id: 'overview', title: 'Overview', level: 1 });

    // Add patterns
    content.patterns.forEach((pattern) => {
      sections.push({ id: pattern.id, title: pattern.name, level: 1 });
    });

    // Add decision tree if available
    if (content.study_strategy?.decision_tree) {
      sections.push({ id: 'decision-tree', title: 'Decision Tree', level: 1 });
    }

    return sections;
  };

  const getPatternById = (patternId: string) => {
    return content.patterns.find(p => p.id === patternId);
  };

  const getPatternIndex = (patternId: string) => {
    return content.patterns.findIndex(p => p.id === patternId);
  };

  const renderTab = () => {
    try {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render tab content');
      return (
        <ErrorApology
          title="Failed to load content"
          message="There was an error displaying this section. Please try again."
          errorDetails={err instanceof Error ? err.message : undefined}
          onRetry={handleRetry}
        />
      );
    }
  };

  return (
    <div className="min-h-screen bg-paper-cream relative paper-texture print:bg-white">
      {/* Print Styles */}
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:w-full { width: 100% !important; }
          .print\\:m-0 { margin: 0 !important; }
          .print\\:p-0 { padding: 0 !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:border-none { border: none !important; }
          .print\\:bg-white { background: white !important; }
          .print\\:text-black { color: black !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Graph paper background - hidden in print */}
      <div
        className="fixed inset-0 pointer-events-none print:hidden"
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

      {/* Action Bar - Print/Bookmark */}
      <div className="relative z-10 bg-paper-aged border-b border-pencil-gray/10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowTOC(!showTOC)}
                className={`font-condensed text-xs uppercase tracking-wider px-3 py-1.5 rounded transition-colors ${
                  showTOC
                    ? 'bg-blueprint-navy text-white'
                    : 'text-pencil-gray hover:text-ink-black'
                }`}
              >
                Contents
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleBookmark}
                className={`flex items-center gap-1.5 font-condensed text-xs uppercase tracking-wider px-3 py-1.5 rounded transition-colors ${
                  isBookmarked
                    ? 'bg-stamp-red/10 text-stamp-red'
                    : 'text-pencil-gray hover:text-ink-black'
                }`}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark this topic'}
              >
                {isBookmarked ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Bookmark</span>
                  </>
                )}
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 font-condensed text-xs uppercase tracking-wider px-3 py-1.5 rounded text-pencil-gray hover:text-ink-black transition-colors"
                title="Print this topic briefing"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="print:hidden">
        <TopicTabNavigation
          patterns={content.patterns}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>

      {/* Main Content with optional TOC Sidebar */}
      <div className="relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex gap-8">
            {/* TOC Sidebar */}
            {showTOC && (
              <div className="hidden lg:block w-64 flex-shrink-0 print:hidden">
                <div className="sticky top-4">
                  <TopicTOC
                    sections={getTocSections()}
                    activeSection={activeTab}
                    onSectionClick={handleTabChange}
                  />
                </div>
              </div>
            )}

            {/* Tab Content */}
            <div className="flex-1 min-w-0">
              <div key={activeTab} className="tab-content">
                {renderTab()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Footer */}
      <footer className="relative z-10 border-t border-pencil-gray/10 py-8 print:border-t print:border-gray-300">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-pencil-gray/60 print:text-gray-500">
            <div className="flex items-center gap-4">
              <span>DOC-ID: {content.topic_id.toUpperCase()}-{courseId.toUpperCase()}-2024-001</span>
              <span className="text-pencil-gray/30 print:text-gray-400">|</span>
              <span>Rev. A</span>
            </div>
            <div>Engineering Library Archive - arkived.org</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
