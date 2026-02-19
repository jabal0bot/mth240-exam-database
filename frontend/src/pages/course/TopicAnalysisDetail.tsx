import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, Lightbulb, Target, Clock, BarChart3,
  ChevronRight, CheckCircle2, Link2, TrendingUp, Layers, Zap, Activity
} from 'lucide-react';
import { apiGet } from '../../lib/api';
import { markTopicBriefingRead } from '../../lib/studyProgress';
import LatexRenderer from '../../components/LatexRenderer';
import { humanizeIdentifier, toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';
import { type IBPTypeContent as IBPTypeContentData, type IBPTypePattern } from '../../data/ibpTypes';
import IBPBriefingPage from '../../components/IBP/IBPBriefingPage';
import TopicBriefingPage from '../../components/TopicBriefing/TopicBriefingPage';
import type { TopicContent } from '../../components/TopicBriefing/types';
import { validateTopicContent, normalizeTopicContent } from '../../components/TopicBriefing/schemas';
import IBP_CONTENT_JSON from '../../../../topic analysis data/ibp.json' with { type: 'json' };
import {
  EASING,
  DURATION,
  STAGGER,
  staggerContainer,
} from '../../lib/animations';

// Import topic JSON content files
import IMPROPER_INTEGRALS_JSON from '../../../../topic analysis data/improper_integrals.json' with { type: 'json' };
import TRIG_INTEGRALS_JSON from '../../../../topic analysis data/trig_integration.json' with { type: 'json' };
import TRIG_SUB_JSON from '../../../../topic analysis data/trig_sub.json' with { type: 'json' };
import PARTIAL_FRACTIONS_JSON from '../../../../topic analysis data/partial_fractions.json' with { type: 'json' };
import SEPARABLE_DE_JSON from '../../../../topic analysis data/separable_DE.json' with { type: 'json' };
import LINEAR_DE_JSON from '../../../../topic analysis data/linear_DE.json' with { type: 'json' };

// URL topic ID to database topic ID mapping
// Section IDs from analysis chapter come from section names: "Separable DEs" → separable_des (etc.)
const URL_TO_DB_TOPIC_MAP: Record<string, string> = {
  'trigonometric_substitution': 'trig_substitution',
  'trigonometric_integrals': 'trig_integrals',
  'separable_differential_equations': 'separable_de',
  'first_order_linear_differential_equations': 'first_order_linear_de',
  // Section IDs from CourseAnalysisChapter (sectionName → id: lowercase, spaces→_, strip non a-z_)
  'directly_integrable_des': 'directly_integrable_de',
  'separable_des': 'separable_de',
  'first_order_linear_des': 'first_order_linear_de',
  'integration_by_parts': 'integration_by_parts',
  'partial_fractions': 'partial_fractions',
  'improper_integrals': 'improper_integrals',
  // Chapter id when linked as topic (fallback to first DE section)
  'differential_equations': 'separable_de',
  'differentials': 'separable_de',
  // Canonical topic IDs (pass-through)
  'trig_substitution': 'trig_substitution',
  'trig_integrals': 'trig_integrals',
  'separable_de': 'separable_de',
  'first_order_linear_de': 'first_order_linear_de',
  'directly_integrable_de': 'directly_integrable_de',
};

// Validate and normalize topic JSON content at load time
function loadTopicContent(json: unknown): TopicContent {
  const validated = validateTopicContent(json);
  return normalizeTopicContent(validated);
}

// Map topic IDs to their validated JSON content
const TOPIC_CONTENT_MAP: Record<string, TopicContent> = {
  'improper_integrals': loadTopicContent(IMPROPER_INTEGRALS_JSON),
  'trig_integrals': loadTopicContent(TRIG_INTEGRALS_JSON),
  'trig_substitution': loadTopicContent(TRIG_SUB_JSON),
  'partial_fractions': loadTopicContent(PARTIAL_FRACTIONS_JSON),
  'separable_de': loadTopicContent(SEPARABLE_DE_JSON),
  'first_order_linear_de': loadTopicContent(LINEAR_DE_JSON),
};

interface RawIbpPitfall {
  readonly name: string;
  readonly description: string;
}

interface RawIbpPattern {
  readonly id: string;
  readonly name: string;
  readonly recognition_signal: string;
  readonly canonical_forms: readonly string[];
  readonly logic: string;
  readonly efficiency_trick?: {
    readonly name: string;
    readonly trigger: string;
    readonly steps?: readonly string[];
    readonly description?: string;
    readonly manipulation_toolbox?: readonly string[];
  };
  readonly pitfalls?: readonly RawIbpPitfall[];
  readonly common_pitfalls?: readonly RawIbpPitfall[];
  readonly worked_example?: {
    readonly title: string;
    readonly problem_latex: string;
    readonly solution_steps: readonly {
      readonly action: string;
      readonly latex: string;
    }[];
  };
}

interface RawIbpContent {
  readonly topic_id: string;
  readonly meta: {
    readonly display_name: string;
    readonly course_context: string;
    readonly professor_methodology: string;
    readonly core_formula: string;
    readonly description: string;
  };
  readonly patterns: readonly RawIbpPattern[];
  readonly study_strategy:
    | readonly string[]
    | {
      readonly decision_tree?: readonly {
        readonly step?: number;
        readonly question: string;
        readonly yes: string;
        readonly no: string;
      }[];
      readonly professor_tips?: readonly string[];
    };
  readonly confidence_checklist: readonly string[];
}

function normalizeIbpContent(content: RawIbpContent): IBPTypeContentData {
  const rawStudyStrategy = content.study_strategy;
  const studyStrategy: string[] = [];
  if (Array.isArray(rawStudyStrategy)) {
    studyStrategy.push(...rawStudyStrategy);
  } else {
    const strategyObject = rawStudyStrategy as Exclude<RawIbpContent['study_strategy'], readonly string[]>;
    studyStrategy.push(
      ...((strategyObject.decision_tree ?? []).map((entry: {
        readonly step?: number;
        readonly question: string;
        readonly yes: string;
        readonly no: string;
      }) => {
        const stepLabel = typeof entry.step === 'number' ? `Step ${entry.step}` : 'Step';
        return `${stepLabel}: ${entry.question} Yes: ${entry.yes} No: ${entry.no}`;
      })),
    );
    studyStrategy.push(
      ...((strategyObject.professor_tips ?? []).map((tip: string) => `Tip: ${tip}`)),
    );
  }

  const patterns: IBPTypePattern[] = content.patterns.map((pattern) => ({
    id: pattern.id,
    name: pattern.name,
    recognition_signal: pattern.recognition_signal,
    canonical_forms: [...pattern.canonical_forms],
    logic: pattern.logic,
    efficiency_trick: pattern.efficiency_trick
      ? {
        name: pattern.efficiency_trick.name,
        trigger: pattern.efficiency_trick.trigger,
        steps: pattern.efficiency_trick.steps ? [...pattern.efficiency_trick.steps] : undefined,
        description: pattern.efficiency_trick.description,
        manipulation_toolbox: pattern.efficiency_trick.manipulation_toolbox
          ? [...pattern.efficiency_trick.manipulation_toolbox]
          : undefined,
      }
      : undefined,
    pitfalls: [...(pattern.pitfalls ?? pattern.common_pitfalls ?? [])].map((pitfall) => ({
      name: pitfall.name,
      description: pitfall.description,
    })),
    worked_example: pattern.worked_example
      ? {
        title: pattern.worked_example.title,
        problem_latex: pattern.worked_example.problem_latex,
        solution_steps: pattern.worked_example.solution_steps.map((step) => ({
          action: step.action,
          latex: step.latex,
        })),
      }
      : undefined,
  }));

  return {
    topic_id: content.topic_id,
    meta: content.meta,
    patterns,
    study_strategy: studyStrategy,
    confidence_checklist: [...content.confidence_checklist],
  };
}

const NORMALIZED_IBP_CONTENT = normalizeIbpContent(IBP_CONTENT_JSON as RawIbpContent);

interface Pattern {
  readonly pattern_id: string;
  readonly name: string;
  readonly canonical_form: string;
  readonly appearance_count: number;
  readonly appearance_rate: number;
  readonly example_question_ids: readonly string[];
}

interface Technique {
  readonly id: string;
  readonly count: number;
}

interface Example {
  readonly id: string;
  readonly question_text: string;
  readonly difficulty: number;
  readonly points: number;
  readonly exam: {
    readonly year: number;
    readonly semester: string;
    readonly type: string;
  };
}

interface CrossTopicLink {
  readonly topic_id: string;
  readonly coappear_rate: number;
}

interface PracticeRecommendation {
  readonly target_questions: number;
  readonly focus: readonly string[];
  readonly estimated_time_total: number;
}

interface TopicBriefing {
  readonly topic: {
    readonly id: string;
    readonly name: string;
    readonly section: string;
    readonly course_id: string;
    readonly category: string;
    readonly description: string;
  };
  readonly stats: {
    readonly appearance_count: number;
    readonly appearance_rate: number;
    readonly last_seen_year: number;
    readonly recency_score: number;
    readonly avg_difficulty: number;
    readonly difficulty_distribution: Record<string, number>;
    readonly avg_points: number;
    readonly avg_time_minutes: number;
  };
  readonly patterns: readonly Pattern[];
  readonly question_types: readonly string[];
  readonly techniques: readonly Technique[];
  readonly pitfalls: readonly string[];
  readonly examples: readonly Example[];
  readonly cross_topic_links: readonly CrossTopicLink[];
  readonly study_strategy: readonly string[];
  readonly practice_recommendation: PracticeRecommendation;
  readonly confidence_checklist: readonly string[];
}

// Animation variants (vercel-react-best-practices: hoisted constants)
const tabContentVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.normal, ease: EASING.entrance },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: DURATION.fast, ease: EASING.exit },
  },
};

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: DURATION.slow, ease: EASING.entrance },
  },
};

const headerVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.normal, ease: EASING.entrance },
  },
};

export default function TopicAnalysisDetail() {
  const { slug, topicId: urlTopicId } = useParams<{ slug: string; topicId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [briefing, setBriefing] = useState<TopicBriefing | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'practice'>('overview');

  // Convert URL topic ID to database topic ID
  const topicId = urlTopicId ? (URL_TO_DB_TOPIC_MAP[urlTopicId] || urlTopicId) : undefined;

  useEffect(() => {
    if (!slug || !topicId) return;
    markTopicBriefingRead(slug, topicId);

    // Save last viewed topic for "Continue" button on dashboard
    const saveLastViewedTopic = () => {
      if (typeof window === 'undefined' || !briefing?.topic) return;
      try {
        const key = `arkived:last-topic:${slug}`;
        const data = {
          id: urlTopicId || topicId,
          name: briefing.topic.name,
          sectionNum: briefing.topic.section,
        };
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        // Ignore localStorage errors
      }
    };
    saveLastViewedTopic();
  }, [slug, topicId, urlTopicId, briefing?.topic]);

  useEffect(() => {
    const load = async () => {
      if (!topicId) {
        setError('load');
        setLoading(false);
        return;
      }

      const localTopicContentAvailable = topicId === 'integration_by_parts' || !!TOPIC_CONTENT_MAP[topicId];
      if (localTopicContentAvailable) {
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await apiGet<TopicBriefing>(`/api/courses/${slug}/topics/${topicId}`);
        setBriefing(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('load');
        setLoading(false);
      }
    };
    load();
  }, [slug, topicId]);

  const getDifficultyColor = (diff: number) => {
    if (diff <= 2) return 'border-green-500 text-green-600 bg-green-50';
    if (diff <= 3) return 'border-yellow-500 text-yellow-600 bg-yellow-50';
    return 'border-stamp-red text-stamp-red bg-red-50';
  };

  const getDifficultyLabel = (diff: number) => {
    if (diff <= 2) return 'Easy';
    if (diff <= 3) return 'Medium';
    return 'Hard';
  };

  const getRecencyLabel = (score: number) => {
    if (score >= 0.9) return { label: 'Current', color: 'text-green-600' };
    if (score >= 0.7) return { label: 'Recent', color: 'text-yellow-600' };
    return { label: 'Historical', color: 'text-pencil-gray' };
  };

  if (loading) {
    return (
      <div className="p-8 lg:p-12">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-pencil-gray/20 w-32"></div>
          <div className="h-8 bg-pencil-gray/20 w-2/3"></div>
          <div className="h-64 bg-pencil-gray/20 mt-8"></div>
        </div>
      </div>
    );
  }

  // Special handling for Integration by Parts - use premium IBP Briefing Page (golden reference)
  if (topicId === 'integration_by_parts') {
    return (
      <IBPBriefingPage
        content={NORMALIZED_IBP_CONTENT}
        courseId={slug || 'calc2'}
      />
    );
  }

  // Use TopicBriefingPage for topics with JSON content
  if (topicId && TOPIC_CONTENT_MAP[topicId]) {
    return (
      <TopicBriefingPage
        content={TOPIC_CONTENT_MAP[topicId]}
        courseId={slug || 'calc2'}
      />
    );
  }

  if (error || !briefing) {
    return (
      <div className="p-8 lg:p-12">
        <div className="text-center py-16">
          <p className="font-sans text-pencil-gray">Failed to load topic briefing.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-blueprint-navy hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { topic, stats, patterns, techniques, pitfalls, examples, study_strategy, confidence_checklist, practice_recommendation, cross_topic_links, question_types } = briefing;
  const frequencyPercentage = Math.round(stats.appearance_rate * 100);
  const recency = getRecencyLabel(stats.recency_score);

  return (
    <motion.div
      className="p-8 lg:p-12 max-w-6xl mx-auto"
      initial="hidden"
      animate="visible"
      variants={staggerContainer(STAGGER.normal)}
    >
      {/* Breadcrumb */}
      <motion.div variants={headerVariants}>
        <Link
          to={`/course/${slug}/analysis`}
          className="inline-flex items-center gap-2 text-pencil-gray hover:text-ink-black mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-sans text-sm">Back to Analysis</span>
        </Link>
      </motion.div>

      {/* Header */}
      <motion.div className="mb-8" variants={headerVariants}>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="date-stamp">{topic.category}</span>
          {topic.section && (
            <span className="font-mono text-xs text-pencil-gray">Section {topic.section}</span>
          )}
          <span className={`date-stamp ${getDifficultyColor(stats.avg_difficulty)}`}>
            {getDifficultyLabel(stats.avg_difficulty)}
          </span>
          <span className={`font-mono text-xs ${recency.color}`}>
            • {recency.label} (last seen {stats.last_seen_year})
          </span>
        </div>
        <h1 className="font-serif font-semibold text-ink-black text-3xl lg:text-4xl mb-3">
          {topic.name}
        </h1>
        <p className="font-sans text-pencil-gray max-w-2xl">
          {toTeachingSentence(topic.description, 'Review this topic through structure-first exam reasoning.')}
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        role="tablist"
        className="flex gap-1 mb-8 border-b border-pencil-gray/20"
        variants={headerVariants}
      >
        {[
          { id: 'overview', label: 'Overview', icon: Layers },
          { id: 'patterns', label: 'Patterns & Types', icon: Activity },
          { id: 'practice', label: 'Practice Plan', icon: Target },
        ].map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-3 font-condensed text-xs uppercase tracking-widest transition-colors ${activeTab === tab.id
              ? 'text-blueprint-navy border-b-2 border-blueprint-navy -mb-px'
              : 'text-pencil-gray hover:text-ink-black'
              }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Overview Tab */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            id="panel-overview"
            role="tabpanel"
            aria-labelledby="tab-overview"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={tabContentVariants}
          >
            {/* Stats Grid */}
            <motion.div
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
              initial="hidden"
              animate="visible"
              variants={staggerContainer(STAGGER.tight)}
            >
              <motion.div className="index-card p-5" variants={statCardVariants}>
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Frequency</span>
                </div>
                <p className="font-mono text-2xl text-ink-black">{frequencyPercentage}%</p>
                <p className="font-sans text-pencil-gray/60 text-xs mt-1">
                  {stats.appearance_count} questions in archive
                </p>
              </motion.div>

              <motion.div className="index-card p-5" variants={statCardVariants}>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Avg Points</span>
                </div>
                <p className="font-mono text-2xl text-ink-black">{stats.avg_points}</p>
                <p className="font-sans text-pencil-gray/60 text-xs mt-1">points per question</p>
              </motion.div>

              <motion.div className="index-card p-5" variants={statCardVariants}>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Time Target</span>
                </div>
                <p className="font-mono text-2xl text-ink-black">{stats.avg_time_minutes}</p>
                <p className="font-sans text-pencil-gray/60 text-xs mt-1">minutes per problem</p>
              </motion.div>

              <motion.div className="index-card p-5" variants={statCardVariants}>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Trend</span>
                </div>
                <p className={`font-mono text-2xl ${recency.color}`}>{recency.label}</p>
                <p className="font-sans text-pencil-gray/60 text-xs mt-1">last seen {stats.last_seen_year}</p>
              </motion.div>
            </motion.div>

          {/* Difficulty Distribution */}
          <div className="index-card p-6 mb-8">
            <h3 className="font-condensed text-ink-black text-xs uppercase tracking-widest mb-4">
              Difficulty Distribution
            </h3>
            <div className="flex items-end gap-2 h-24">
              {Object.entries(stats.difficulty_distribution).map(([level, count]) => {
                const maxCount = Math.max(...Object.values(stats.difficulty_distribution));
                const height = maxCount > 0 ? ((count as number) / maxCount) * 100 : 0;
                const colors = ['bg-green-500', 'bg-green-400', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];
                return (
                  <div key={level} className="flex-1 flex flex-col items-center">
                    <div
                      className={`w-full ${colors[parseInt(level) - 1]} rounded-t transition-all`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                    />
                    <span className="font-mono text-xs text-pencil-gray mt-2">{level}</span>
                    <span className="font-mono text-xs text-ink-black">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {/* Common Pitfalls */}
            <div className="index-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-stamp-red/10 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-stamp-red" />
                </div>
                <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                  Common Traps & Pitfalls
                </h2>
              </div>
              <ul className="space-y-3">
                {pitfalls.map((pitfall: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-stamp-red text-xs mt-0.5">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="font-sans text-ink-black text-sm">
                      {toTeachingLine('Avoid this trap', pitfall, 'Avoid this trap: verify your setup before continuing.')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Study Strategy */}
            <div className="index-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-blueprint-navy/10 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-blueprint-navy" />
                </div>
                <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                  Study Strategy
                </h2>
              </div>
              <ul className="space-y-3">
                {study_strategy.map((tip: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-blueprint-navy text-xs mt-0.5">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="font-sans text-ink-black text-sm">
                      {toTeachingLine('Lab move', tip, 'Lab move: classify the form before committing to a technique.')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Technique Breakdown */}
          {techniques.length > 0 && (
            <div className="index-card p-6 mb-8">
              <div className="flex items-center gap-3 mb-5">
                <Zap className="w-4 h-4 text-blueprint-navy" />
                <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                  Technique Breakdown
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {techniques.slice(0, 8).map((tech: Technique) => (
                  <Link
                    key={tech.id}
                    to={`/course/${slug}/practice?technique=${tech.id}`}
                    className="flex items-center justify-between p-3 bg-paper-aged hover:bg-blueprint-navy/5 transition-colors rounded"
                  >
                    <span className="font-sans text-sm text-ink-black truncate">
                      {humanizeIdentifier(tech.id)}
                    </span>
                    <span className="font-mono text-xs text-blueprint-navy ml-2">{tech.count}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Topic Links */}
          {cross_topic_links.length > 0 && (
            <div className="index-card p-6 mb-8">
              <div className="flex items-center gap-3 mb-5">
                <Link2 className="w-4 h-4 text-blueprint-navy" />
                <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                  Often Appears With
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {cross_topic_links.map((link: CrossTopicLink) => (
                  <Link
                    key={link.topic_id}
                    to={`/course/${slug}/analysis/${link.topic_id}`}
                    className="topic-tag hover:bg-blueprint-navy hover:text-paper-cream transition-colors"
                  >
                    {humanizeIdentifier(link.topic_id)} ({Math.round(link.coappear_rate * 100)}%)
                  </Link>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>

      {/* Patterns Tab */}
      {activeTab === 'patterns' && (
        <div id="panel-patterns" role="tabpanel" aria-labelledby="tab-patterns">
          {/* Question Types */}
          <div className="index-card p-6 mb-8">
            <h3 className="font-condensed text-ink-black text-xs uppercase tracking-widest mb-4">
              Typical Question Types
            </h3>
            <ul className="space-y-2">
              {question_types.map((type: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3 p-3 bg-paper-aged rounded">
                  <span className="font-mono text-blueprint-navy text-xs">{idx + 1}.</span>
                  <span className="font-mono text-ink-black text-sm">
                    {toTeachingSentence(type, 'Classify the stem before selecting a method.')}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pattern Clusters */}
          {patterns.length > 0 && (
            <div className="space-y-4 mb-8">
              <h3 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                Question Pattern Archetypes
              </h3>
              {patterns.map((pattern: Pattern) => (
                <div key={pattern.pattern_id} className="index-card p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-serif text-lg text-ink-black">{pattern.name}</h4>
                      <p className="font-mono text-sm text-pencil-gray">
                        {toTeachingLine('Canonical form', pattern.canonical_form, 'Canonical form: match the stem to this structure first.')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-2xl text-blueprint-navy">{pattern.appearance_count}</span>
                      <p className="font-sans text-xs text-pencil-gray">appearances</p>
                    </div>
                  </div>
                  <div className="w-full bg-pencil-gray/20 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blueprint-navy rounded-full"
                      style={{ width: `${Math.min(pattern.appearance_rate * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sample Questions */}
          <div className="mb-10">
            <h3 className="font-condensed text-pencil-gray text-xs uppercase tracking-widest mb-4">
              Representative Examples
            </h3>
            <div className="space-y-4">
              {examples.map((question: Example, idx: number) => (
                <div key={question.id} className="index-card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-pencil-gray text-xs">Q{idx + 1}</span>
                      <span className={`date-stamp text-[9px] ${getDifficultyColor(question.difficulty)}`}>
                        {getDifficultyLabel(question.difficulty)}
                      </span>
                      <span className="font-mono text-pencil-gray/60 text-xs">
                        {question.points} pts
                      </span>
                    </div>
                    <span className="font-sans text-pencil-gray/50 text-xs">
                      {question.exam.semester} {question.exam.year}
                    </span>
                  </div>
                  <div className="font-serif text-ink-black text-sm leading-relaxed line-clamp-3">
                    <LatexRenderer tex={question.question_text} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Practice Tab */}
      {activeTab === 'practice' && (
        <div id="panel-practice" role="tabpanel" aria-labelledby="tab-practice">
          {/* Practice Recommendation */}
          <div className="index-card p-6 mb-8 bg-blueprint-navy/5 border-l-4 border-l-blueprint-navy">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-5 h-5 text-blueprint-navy" />
              <h3 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                Recommended Practice
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-6 mb-4">
              <div>
                <p className="font-mono text-3xl text-blueprint-navy">{practice_recommendation.target_questions}</p>
                <p className="font-sans text-xs text-pencil-gray">questions to master</p>
              </div>
              <div>
                <p className="font-mono text-3xl text-blueprint-navy">{practice_recommendation.estimated_time_total}</p>
                <p className="font-sans text-xs text-pencil-gray">minutes total</p>
              </div>
              <div>
                <p className="font-mono text-3xl text-blueprint-navy">{techniques.length}</p>
                <p className="font-sans text-xs text-pencil-gray">techniques to know</p>
              </div>
            </div>
            {practice_recommendation.focus.length > 0 && (
              <div className="mt-4">
                <p className="font-sans text-sm text-pencil-gray mb-2">Focus areas:</p>
                <div className="flex flex-wrap gap-2">
                  {practice_recommendation.focus.map((f: string, i: number) => (
                    <span key={i} className="topic-tag">{f}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Confidence Checklist */}
          <div className="index-card p-6 mb-8">
            <div className="flex items-center gap-3 mb-5">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                Confidence Checklist
              </h2>
            </div>
            <p className="font-sans text-pencil-gray text-sm mb-4">
              Before moving on, you should be able to:
            </p>
            <ul className="space-y-3">
              {confidence_checklist.map((item: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 border border-pencil-gray/30 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3 h-3 text-pencil-gray/30" />
                  </div>
                  <span className="font-sans text-ink-black text-sm">
                    {toTeachingLine('Confidence check', item, 'Confidence check: explain your setup before computing.')}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA Card */}
          <div className="index-card p-8 bg-blueprint-navy text-paper-cream">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h3 className="font-serif font-semibold text-xl mb-2">
                  Ready to practice {topic.name}?
                </h3>
                <p className="font-sans text-paper-cream/70 text-sm">
                  {toTeachingSentence(
                    `start with ${practice_recommendation.target_questions} targeted questions that cover the most common patterns`,
                    'Start with targeted questions that cover the highest-yield patterns.'
                  )}
                </p>
              </div>
              <button
                onClick={() => navigate(`/course/${slug}/practice?topic=${topicId}`)}
                className="flex-shrink-0 bg-highlighter-yellow text-blueprint-navy font-condensed text-xs uppercase tracking-widest px-6 py-3 hover:bg-paper-cream transition-colors flex items-center gap-2"
              >
                Start Practice Session
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
