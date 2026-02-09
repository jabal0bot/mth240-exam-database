// TopicBriefing component suite - JSON-driven topic briefing pages
// Matches IBP design aesthetic while supporting dynamic content

export type {
  TopicContent,
  TopicMeta,
  TopicPattern,
  DecisionTreeStep,
  ColorScheme,
} from './types';
export { COLOR_SCHEMES, getColorScheme } from './types';

export { default as TopicBriefingPage } from './TopicBriefingPage';
export { default as TopicHero } from './TopicHero';
export { default as TopicTabNavigation } from './TopicTabNavigation';
export { default as TopicOverviewTab } from './TopicOverviewTab';
export { default as TopicPatternTab } from './TopicPatternTab';
export { default as TopicDecisionTreeTab } from './TopicDecisionTreeTab';
