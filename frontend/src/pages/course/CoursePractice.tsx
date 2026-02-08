import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ArrowRight, AlertCircle, X, Sparkles, BookOpen, Calculator, Layers, Zap, Filter } from 'lucide-react';
import { apiGet, apiPost } from '../../lib/api';
import { getTechniqueMetadata } from '../../data/techniqueMetadata';

interface Topic {
  id: string;
  name: string;
  questionCount: number;
  section?: string;
}

const topicIcons: Record<string, React.ReactNode> = {
  integration_by_parts: <Calculator className="w-5 h-5" />,
  trig_integrals: <Layers className="w-5 h-5" />,
  trig_substitution: <ArrowRight className="w-5 h-5" />,
  partial_fractions: <BookOpen className="w-5 h-5" />,
  improper_integrals: <Zap className="w-5 h-5" />,
  separable_de: <Sparkles className="w-5 h-5" />,
  first_order_linear_de: <Calculator className="w-5 h-5" />,
};


export default function CoursePractice() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const techniqueParam = searchParams.get('technique');

  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedTechnique, setSelectedTechnique] = useState<string | null>(techniqueParam);
  const [userCredits, setUserCredits] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredTopic, setHoveredTopic] = useState<string | null>(null);

  const defaultTopics: Topic[] = [
    { id: 'integration_by_parts', name: 'Integration by Parts', questionCount: 12, section: '3.1' },
    { id: 'trig_integrals', name: 'Trigonometric Integrals', questionCount: 8, section: '3.2' },
    { id: 'trig_substitution', name: 'Trigonometric Substitution', questionCount: 8, section: '3.3' },
    { id: 'partial_fractions', name: 'Partial Fractions', questionCount: 8, section: '3.4' },
    { id: 'improper_integrals', name: 'Improper Integrals', questionCount: 6, section: '3.7' },
    { id: 'separable_de', name: 'Separable Differential Equations', questionCount: 6, section: '4.2' },
    { id: 'first_order_linear_de', name: 'First-Order Linear DE', questionCount: 4, section: '4.5' },
  ];
  const [topics, setTopics] = useState<Topic[]>(defaultTopics);
  const [techniqueQuestionCount, setTechniqueQuestionCount] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const balance = await apiGet<{ credits: number }>('/api/credits/balance');
        setUserCredits(balance.credits);
        const resp = await apiGet<{ topics: any[] }>(`/api/courses/${slug}/topics`);
        let incoming = (resp.topics ?? []).map((t) => ({
          id: t.id,
          name: t.name,
          questionCount: t.total_appearances ?? 0,
          section: t.section,
        }));

        // Filter out integral_test completely
        incoming = incoming.filter(t => t.id !== 'integral_test');

        // Filter out topics with 0 questions (except directly_integrable_de which we handle specially)
        incoming = incoming.filter(t => t.questionCount > 0 || t.id === 'directly_integrable_de');

        if (incoming.length > 0) setTopics(incoming);

        if (techniqueParam) {
          const countResp = await apiGet<{ count: number }>(`/api/courses/${slug}/techniques/${techniqueParam}/count`);
          setTechniqueQuestionCount(countResp.count ?? 0);
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [slug, techniqueParam]);

  const toggleTopic = (id: string) => {
    setSelectedTopics(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const clearTechniqueFilter = () => {
    setSelectedTechnique(null);
    setSearchParams({});
  };

  const estimatedQuestions = selectedTechnique
    ? Math.min(techniqueQuestionCount ?? 3, 5)
    : selectedTopics.length * 3;
  const cost = estimatedQuestions;
  const canAfford = userCredits >= cost;
  const hasSelection = selectedTopics.length > 0 || selectedTechnique;

  const handleStartPractice = async () => {
    if (!canAfford || isLoading) return;
    setIsLoading(true);
    try {
      const resp = await apiPost<{ questions: any[] }>('/api/questions/practice', {
        course_id: slug,
        topic_ids: selectedTopics.length > 0 ? selectedTopics : undefined,
        technique: selectedTechnique ?? undefined,
        count: estimatedQuestions,
      });
      sessionStorage.setItem('question_set', JSON.stringify(resp.questions ?? []));
      navigate(`/course/${slug}/question/1?i=0`);
    } catch (err) {
      console.error(err);
      navigate('/upgrade');
    } finally {
      setIsLoading(false);
    }
  };

  const techniqueMetadata = selectedTechnique ? getTechniqueMetadata(selectedTechnique) : null;

  const selectionProgress = useMemo(() => {
    if (selectedTechnique) return 100;
    const maxTopics = 3;
    return Math.min((selectedTopics.length / maxTopics) * 100, 100);
  }, [selectedTopics.length, selectedTechnique]);

  return (
    <div className="min-h-screen bg-paper-cream relative overflow-hidden">
      {/* Graph Paper Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #1E3A5F 1px, transparent 1px),
            linear-gradient(to bottom, #1E3A5F 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Decorative Corner Marks */}
      <div className="absolute top-8 left-8 w-16 h-16 pointer-events-none">
        <div className="absolute top-0 left-0 w-6 h-px bg-blueprint-navy/20" />
        <div className="absolute top-0 left-0 w-px h-6 bg-blueprint-navy/20" />
      </div>
      <div className="absolute top-8 right-8 w-16 h-16 pointer-events-none">
        <div className="absolute top-0 right-0 w-6 h-px bg-blueprint-navy/20" />
        <div className="absolute top-0 right-0 w-px h-6 bg-blueprint-navy/20" />
      </div>

      <div className="relative z-10 p-6 lg:p-12 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blueprint-navy flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-paper-cream" />
            </div>
            <span className="font-mono text-xs text-pencil-gray uppercase tracking-widest">
              Study Mode
            </span>
          </div>
          <h1 className="font-serif font-semibold text-ink-black text-4xl lg:text-5xl mb-3">
            Practice Problems
          </h1>
          <p className="font-sans text-pencil-gray text-lg max-w-2xl">
            {selectedTechnique
              ? `Focusing on ${techniqueMetadata?.displayName ?? 'selected technique'}. Select topics to customize your practice session.`
              : 'Choose topics to build your custom practice set. Each question costs 1 credit.'}
          </p>
        </div>

        {/* Credit Status Bar */}
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <div className="index-card px-4 py-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blueprint-navy" />
            </div>
            <div>
              <p className="font-mono text-xs text-pencil-gray uppercase">Credits Available</p>
              <p className="font-serif text-xl text-ink-black">{userCredits}</p>
            </div>
          </div>

          {hasSelection && (
            <div className="index-card px-4 py-2 flex items-center gap-3 border-l-4 border-l-blueprint-navy">
              <div className="w-8 h-8 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
                <Calculator className="w-4 h-4 text-blueprint-navy" />
              </div>
              <div>
                <p className="font-mono text-xs text-pencil-gray uppercase">Estimated Cost</p>
                <p className="font-serif text-xl text-blueprint-navy">{cost} credits</p>
              </div>
            </div>
          )}

          {userCredits < 3 && (
            <div className="index-card px-4 py-2 flex items-center gap-3 bg-stamp-red/5 border-stamp-red/20">
              <AlertCircle className="w-5 h-5 text-stamp-red" />
              <p className="font-sans text-sm text-stamp-red">
                Low credits. <a href="/upgrade" className="underline font-medium">Get more</a>
              </p>
            </div>
          )}
        </div>

        {/* Technique Filter Banner */}
        {selectedTechnique && (
          <div className="mb-8 index-card p-5 bg-gradient-to-r from-blueprint-navy/5 to-transparent border-l-4 border-l-blueprint-navy">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blueprint-navy flex items-center justify-center">
                  <Filter className="w-6 h-6 text-paper-cream" />
                </div>
                <div>
                  <p className="font-condensed text-pencil-gray text-xs uppercase tracking-widest mb-1">
                    Technique Filter Active
                  </p>
                  <p className="font-serif text-xl text-ink-black">
                    {techniqueMetadata?.displayName}
                  </p>
                  <p className="font-sans text-pencil-gray text-sm">
                    {techniqueQuestionCount ?? '?'} questions available
                  </p>
                </div>
              </div>
              <button
                onClick={clearTechniqueFilter}
                className="group flex items-center gap-2 px-4 py-2 bg-paper-cream border border-pencil-gray/20 hover:border-stamp-red hover:bg-stamp-red/5 transition-all"
              >
                <X className="w-4 h-4 text-pencil-gray group-hover:text-stamp-red transition-colors" />
                <span className="font-sans text-sm text-pencil-gray group-hover:text-stamp-red transition-colors">Clear</span>
              </button>
            </div>
          </div>
        )}

        {/* Selection Progress */}
        {!selectedTechnique && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-condensed text-pencil-gray text-xs uppercase tracking-widest">
                Selection Progress
              </span>
              <span className="font-mono text-sm text-pencil-gray">
                {selectedTopics.length} topic{selectedTopics.length !== 1 ? 's' : ''} selected
              </span>
            </div>
            <div className="h-1 bg-paper-aged rounded-full overflow-hidden">
              <div
                className="h-full bg-blueprint-navy transition-all duration-500 ease-out"
                style={{ width: `${selectionProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Topic Selection Grid */}
        {!selectedTechnique && (
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.map((topic, index) => {
                const isSelected = selectedTopics.includes(topic.id);
                const isHovered = hoveredTopic === topic.id;

                // Special handling for directly_integrable_de
                if (topic.id === 'directly_integrable_de') {
                  return (
                    <div
                      key={topic.id}
                      className="relative group text-left"
                      style={{ transform: `rotate(${index % 2 === 0 ? -0.5 : 0.5}deg)` }}
                    >
                      <div className="relative p-5 bg-paper-aged border-2 border-pencil-gray/20 opacity-60">
                        {/* Card Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-paper-cream text-pencil-gray">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          {topic.section && (
                            <span className="font-mono text-xs text-pencil-gray/60">§{topic.section}</span>
                          )}
                        </div>

                        {/* Crossed out Topic Name */}
                        <h3 className="font-serif text-lg mb-2 text-pencil-gray line-through decoration-stamp-red decoration-2">
                          {topic.name}
                        </h3>

                        {/* Note */}
                        <p className="font-sans text-xs text-stamp-red/70">
                          Practice integration first
                        </p>

                        {/* Disabled Stamp */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-stamp-red/30 px-3 py-1 rotate-[-12deg]">
                          <span className="font-mono text-[10px] text-stamp-red/50 uppercase tracking-widest">Disabled</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={topic.id}
                    onClick={() => toggleTopic(topic.id)}
                    onMouseEnter={() => setHoveredTopic(topic.id)}
                    onMouseLeave={() => setHoveredTopic(null)}
                    className={`
                      relative group text-left transition-all duration-300 ease-out
                      ${isSelected ? 'z-10' : 'z-0'}
                    `}
                    style={{
                      transform: isHovered && !isSelected
                        ? 'translateY(-4px) rotate(-1deg)'
                        : isSelected
                          ? 'translateY(-8px) rotate(-2deg)'
                          : `rotate(${index % 2 === 0 ? -0.5 : 0.5}deg)`,
                    }}
                  >
                    {/* Index Card */}
                    <div
                      className={`
                        relative p-5 bg-paper-cream border-2 transition-all duration-300
                        ${isSelected
                          ? 'border-blueprint-navy shadow-lg shadow-blueprint-navy/10'
                          : 'border-pencil-gray/20 shadow-sm hover:shadow-md hover:border-pencil-gray/40'
                        }
                      `}
                    >
                      {/* Selection Stamp */}
                      {isSelected && (
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-blueprint-navy rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-200">
                          <Check className="w-4 h-4 text-paper-cream" />
                        </div>
                      )}

                      {/* Card Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className={`
                            w-10 h-10 rounded-lg flex items-center justify-center transition-colors
                            ${isSelected ? 'bg-blueprint-navy text-paper-cream' : 'bg-paper-aged text-pencil-gray'}
                          `}
                        >
                          {topicIcons[topic.id] || <BookOpen className="w-5 h-5" />}
                        </div>
                        {topic.section && (
                          <span className="font-mono text-xs text-pencil-gray/60">
                            §{topic.section}
                          </span>
                        )}
                      </div>

                      {/* Topic Name */}
                      <h3 className={`
                        font-serif text-lg mb-2 transition-colors
                        ${isSelected ? 'text-blueprint-navy' : 'text-ink-black'}
                      `}>
                        {topic.name}
                      </h3>

                      {/* Question Count */}
                      <div className="flex items-center gap-2">
                        <span className={`
                          font-mono text-sm
                          ${isSelected ? 'text-blueprint-navy/70' : 'text-pencil-gray'}
                        `}>
                          {topic.questionCount} questions
                        </span>
                      </div>

                      {/* Selection Indicator Line */}
                      <div
                        className={`
                          absolute bottom-0 left-0 h-1 bg-blueprint-navy transition-all duration-300
                          ${isSelected ? 'w-full' : 'w-0'}
                        `}
                      />
                    </div>

                    {/* Shadow Layer for Depth */}
                    <div
                      className={`
                        absolute inset-0 bg-blueprint-navy/5 -z-10 transition-all duration-300
                        ${isSelected ? 'translate-x-2 translate-y-2' : 'translate-x-1 translate-y-1'}
                      `}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!hasSelection && (
          <div className="text-center py-16 bg-paper-aged/20 border-2 border-dashed border-pencil-gray/20">
            <div className="w-16 h-16 mx-auto mb-4 bg-paper-cream rounded-full flex items-center justify-center">
              <Layers className="w-8 h-8 text-pencil-gray/40" />
            </div>
            <p className="font-serif text-xl text-pencil-gray mb-2">
              Select topics to begin
            </p>
            <p className="font-sans text-pencil-gray/60 max-w-md mx-auto">
              Choose one or more topics above to generate a personalized practice set
            </p>
          </div>
        )}

        {/* Start Practice Action Card */}
        {hasSelection && (
          <div className="sticky bottom-6 z-20">
            <div className="index-card p-6 bg-paper-cream border-2 border-blueprint-navy shadow-xl shadow-blueprint-navy/10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Session Summary */}
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-blueprint-navy flex items-center justify-center">
                    <Calculator className="w-8 h-8 text-paper-cream" />
                  </div>
                  <div>
                    <p className="font-condensed text-pencil-gray text-xs uppercase tracking-widest mb-1">
                      Practice Session Ready
                    </p>
                    <div className="flex items-baseline gap-3">
                      <span className="font-serif text-3xl text-ink-black">{estimatedQuestions}</span>
                      <span className="font-sans text-pencil-gray">questions</span>
                    </div>
                    <p className="font-sans text-sm text-pencil-gray">
                      Estimated time: {estimatedQuestions * 8}-{estimatedQuestions * 12} minutes
                    </p>
                  </div>
                </div>

                {/* Cost & Action */}
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-mono text-xs text-pencil-gray uppercase mb-1">Total Cost</p>
                    <p className={`font-serif text-3xl ${canAfford ? 'text-blueprint-navy' : 'text-stamp-red'}`}>
                      {cost} <span className="text-lg">credits</span>
                    </p>
                    {!canAfford && (
                      <p className="font-sans text-sm text-stamp-red">
                        Need {cost - userCredits} more
                      </p>
                    )}
                  </div>

                  <button
                    onClick={handleStartPractice}
                    disabled={!canAfford || isLoading}
                    className={`
                      group relative px-8 py-4 font-condensed text-sm uppercase tracking-widest
                      transition-all duration-300 overflow-hidden
                      ${canAfford
                        ? 'bg-blueprint-navy text-paper-cream hover:bg-ink-black'
                        : 'bg-pencil-gray/20 text-pencil-gray cursor-not-allowed'
                      }
                    `}
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-paper-cream/30 border-t-paper-cream rounded-full animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          Start Practice
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
