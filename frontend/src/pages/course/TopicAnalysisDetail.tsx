import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, Lightbulb, Target, Clock, BarChart3,
  ChevronRight, CheckCircle2, Link2, TrendingUp, Layers, Zap, Activity
} from 'lucide-react';
import { apiGet } from '../../lib/api';
import LatexRenderer from '../../components/LatexRenderer';
import { type IBPTypeId, type IBPTypeContent as IBPTypeContentData } from '../../data/ibpTypes';
import IBPTypeSelector from '../../components/IBPTypeSelector';
import IBPTypeContent from '../../components/IBPTypeContent';
import DecisionTree from '../../components/DecisionTree';
import IBP_CONTENT_JSON from '../../../../topic analysis data/ibp.json' with { type: 'json' };

interface Pattern {
  pattern_id: string;
  name: string;
  canonical_form: string;
  appearance_count: number;
  appearance_rate: number;
  example_question_ids: string[];
}

interface Technique {
  id: string;
  count: number;
}

interface Example {
  id: string;
  question_text: string;
  difficulty: number;
  points: number;
  exam: {
    year: number;
    semester: string;
    type: string;
  };
}

interface CrossTopicLink {
  topic_id: string;
  coappear_rate: number;
}

interface PracticeRecommendation {
  target_questions: number;
  focus: string[];
  estimated_time_total: number;
}

interface TopicBriefing {
  topic: {
    id: string;
    name: string;
    section: string;
    course_id: string;
    category: string;
    description: string;
  };
  stats: {
    appearance_count: number;
    appearance_rate: number;
    last_seen_year: number;
    recency_score: number;
    avg_difficulty: number;
    difficulty_distribution: Record<string, number>;
    avg_points: number;
    avg_time_minutes: number;
  };
  patterns: Pattern[];
  question_types: string[];
  techniques: Technique[];
  pitfalls: string[];
  examples: Example[];
  cross_topic_links: CrossTopicLink[];
  study_strategy: string[];
  practice_recommendation: PracticeRecommendation;
  confidence_checklist: string[];
}

export default function TopicAnalysisDetail() {
  const { slug, topicId } = useParams<{ slug: string; topicId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [briefing, setBriefing] = useState<TopicBriefing | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'practice'>('overview');
  const [ibpActiveType, setIbpActiveType] = useState<IBPTypeId>('type_1_reduction');

  useEffect(() => {
    const load = async () => {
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
    <div className="p-8 lg:p-12 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <Link
        to={`/course/${slug}/analysis`}
        className="inline-flex items-center gap-2 text-pencil-gray hover:text-ink-black mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="font-sans text-sm">Back to Analysis</span>
      </Link>

      {/* Header */}
      <div className="mb-8">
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
          {topic.description}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-8 border-b border-pencil-gray/20">
        {[
          { id: 'overview', label: 'Overview', icon: Layers },
          { id: 'patterns', label: 'Patterns & Types', icon: Activity },
          { id: 'practice', label: 'Practice Plan', icon: Target },
        ].map((tab) => (
          <button
            key={tab.id}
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
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="index-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-blueprint-navy" />
                <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Frequency</span>
              </div>
              <p className="font-mono text-2xl text-ink-black">{frequencyPercentage}%</p>
              <p className="font-sans text-pencil-gray/60 text-xs mt-1">
                {stats.appearance_count} questions in archive
              </p>
            </div>

            <div className="index-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-blueprint-navy" />
                <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Avg Points</span>
              </div>
              <p className="font-mono text-2xl text-ink-black">{stats.avg_points}</p>
              <p className="font-sans text-pencil-gray/60 text-xs mt-1">points per question</p>
            </div>

            <div className="index-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-blueprint-navy" />
                <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Time Target</span>
              </div>
              <p className="font-mono text-2xl text-ink-black">{stats.avg_time_minutes}</p>
              <p className="font-sans text-pencil-gray/60 text-xs mt-1">minutes per problem</p>
            </div>

            <div className="index-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-blueprint-navy" />
                <span className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest">Trend</span>
              </div>
              <p className={`font-mono text-2xl ${recency.color}`}>{recency.label}</p>
              <p className="font-sans text-pencil-gray/60 text-xs mt-1">last seen {stats.last_seen_year}</p>
            </div>
          </div>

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
                    <span className="font-sans text-ink-black text-sm">{pitfall}</span>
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
                    <span className="font-sans text-ink-black text-sm">{tip}</span>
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
                      {tech.id.replace(/_/g, ' ')}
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
                    {link.topic_id.replace(/_/g, ' ')} ({Math.round(link.coappear_rate * 100)}%)
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Patterns Tab */}
      {activeTab === 'patterns' && (
        <>
          {/* Question Types */}
          <div className="index-card p-6 mb-8">
            <h3 className="font-condensed text-ink-black text-xs uppercase tracking-widest mb-4">
              Typical Question Types
            </h3>
            <ul className="space-y-2">
              {question_types.map((type: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3 p-3 bg-paper-aged rounded">
                  <span className="font-mono text-blueprint-navy text-xs">{idx + 1}.</span>
                  <span className="font-mono text-ink-black text-sm">{type}</span>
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
                      <p className="font-mono text-sm text-pencil-gray">{pattern.canonical_form}</p>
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
        </>
      )}

      {/* Practice Tab */}
      {activeTab === 'practice' && (
        <>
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
                  <span className="font-sans text-ink-black text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* IBP 3-Type System - only for integration_by_parts */}
          {topicId === 'integration_by_parts' && (
            <div className="space-y-6 mb-10">
              <div className="index-card p-6 border-l-4 border-blueprint-navy">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="w-5 h-5 text-blueprint-navy" />
                  <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                    The 3-Type System
                  </h2>
                </div>

                <IBPTypeSelector
                  activeType={ibpActiveType}
                  onTypeChange={setIbpActiveType}
                />

                <IBPTypeContent
                  typeId={ibpActiveType}
                  pattern={(IBP_CONTENT_JSON as IBPTypeContentData).patterns.find(p => p.id === ibpActiveType)!}
                />

                <DecisionTree onResult={(typeId) => {
                  setIbpActiveType(typeId);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }} />

                {/* Study Strategy from JSON */}
                <div className="index-card p-6 mt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Lightbulb className="w-4 h-4 text-blueprint-navy" />
                    <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                      Study Strategy
                    </h2>
                  </div>
                  <ul className="space-y-2">
                    {(IBP_CONTENT_JSON as IBPTypeContentData).study_strategy.map((tip: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="font-mono text-blueprint-navy text-xs mt-0.5">{String(idx + 1)}.</span>
                        <span className="font-sans text-ink-black text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Confidence Checklist from JSON */}
                <div className="index-card p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
                      Confidence Checklist
                    </h2>
                  </div>
                  <p className="font-sans text-pencil-gray text-sm mb-4">
                    Before moving on, verify you can:
                  </p>
                  <ul className="space-y-3">
                    {(IBP_CONTENT_JSON as IBPTypeContentData).confidence_checklist.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3">
                        <input type="checkbox" className="mt-1" />
                        <span className="font-sans text-ink-black text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* CTA Card */}
          <div className="index-card p-8 bg-blueprint-navy text-paper-cream">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h3 className="font-serif font-semibold text-xl mb-2">
                  Ready to practice {topic.name}?
                </h3>
                <p className="font-sans text-paper-cream/70 text-sm">
                  Start with {practice_recommendation.target_questions} targeted questions covering
                  the most common patterns.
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
        </>
      )}
    </div>
  );
}
