import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { CheckCircle2, Link2 } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import type { WorkedExample, SolutionStep } from '../../types/midtermReview';
import type { ActivityProgress } from '../../lib/midtermProgress';
import { resolveMidtermTopicRoute } from './topicRouteMap';

interface QuestionDetailProps {
  activity: WorkedExample;
  courseSlug?: string;
  progress?: ActivityProgress;
  trapLatex?: string;
  onToggleMastered?: (mastered: boolean) => void;
}

const normalizeSentence = (value: string): string => {
  const compact = value.trim().replace(/\s+/g, ' ');
  if (!compact) return '';
  return /[.!?]$/.test(compact) ? compact : `${compact}.`;
};

const INTERNAL_TOPIC_PREFIXES = ['tech:', 'pattern:'];

const isDisplayTopic = (topic: string): boolean => {
  const normalized = topic.trim().toLowerCase();
  return normalized.length > 0 && !INTERNAL_TOPIC_PREFIXES.some((prefix) => normalized.startsWith(prefix));
};

const normalizeTitleText = (value: string): string => {
  return value.replace(/\*\*/g, '').trim();
};

const toTeachingSentence = (lead: string, value: string, fallback: string): string => {
  const normalized = normalizeSentence(value);
  if (!normalized) return fallback;
  return `${lead} ${normalized}`;
};

function formatActivityNumber(activity: WorkedExample): string {
  if (activity.part) {
    return `${activity.activityNumber}${activity.part}`;
  }
  return String(activity.activityNumber);
}

function TopicBadgeLink({
  topic,
  courseSlug,
}: {
  topic: string;
  courseSlug?: string;
}) {
  const topicRoute = resolveMidtermTopicRoute(topic);

  if (!courseSlug || !topicRoute) {
    return <span className="topic-tag">{topic}</span>;
  }

  return (
    <RouterLink
      to={`/course/${courseSlug}/analysis/${topicRoute}`}
      className="topic-tag hover:bg-blueprint-navy hover:text-paper-cream transition-colors cursor-pointer inline-flex items-center gap-1"
    >
      {topic}
      <Link2 className="w-3 h-3 opacity-60" />
    </RouterLink>
  );
}

function DrawerToggle({
  isOpen,
  onToggle,
  showLabel,
  hideLabel,
  testId,
}: {
  isOpen: boolean;
  onToggle: () => void;
  showLabel: string;
  hideLabel: string;
  testId: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="font-mono text-xs uppercase tracking-widest text-blueprint-navy hover:underline"
      data-testid={testId}
    >
      {isOpen ? hideLabel : showLabel}
    </button>
  );
}

function StepCard({ step, index }: { step: SolutionStep; index: number }) {
  const stepAction = normalizeTitleText(step.action);
  const combinedGuidance = `Why this step works: ${step.keyConcept}\n\nWatch out for: ${step.watchOutFor}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="relative pl-8 pb-6 last:pb-0"
    >
      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-blueprint-navy text-paper-cream flex items-center justify-center font-mono text-xs font-bold">
        {step.stepNumber}
      </div>
      <div className="bg-white border border-pencil-gray/25 rounded-sm p-4">
        <h4 className="font-serif text-base font-semibold text-ink-black mb-2">{stepAction}</h4>
        <div className="bg-paper-cream/60 p-3 rounded-sm mb-3 overflow-x-auto">
          <WorkbenchTextBlock text={step.latex} className="text-ink-black" />
        </div>
        <WorkbenchTextBlock text={step.explanation} className="font-sans text-sm text-pencil-gray leading-relaxed mb-2 space-y-2" />
        <div className="rounded-sm border border-blueprint-navy/20 bg-blueprint-navy/5 p-2">
          <WorkbenchTextBlock text={combinedGuidance} className="font-sans text-xs text-blueprint-navy/90 leading-relaxed space-y-1" />
        </div>
      </div>
    </motion.div>
  );
}

export default function QuestionDetail({
  activity,
  courseSlug,
  progress,
  trapLatex,
  onToggleMastered,
}: QuestionDetailProps) {
  const [showSteps, setShowSteps] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);
  const [showProfessorMethod, setShowProfessorMethod] = useState(false);
  const [showSpeedTricks, setShowSpeedTricks] = useState(false);
  const [showPitfalls, setShowPitfalls] = useState(false);
  const [showWhyNot, setShowWhyNot] = useState(false);
  const activityNum = formatActivityNumber(activity);
  const completionStatus = progress?.completionStatus ?? 'NEW';
  const isMastered = progress?.markedMastered ?? false;
  const displayTopics = useMemo(() => {
    const filtered = activity.topics.filter(isDisplayTopic);
    return filtered.length > 0 ? filtered : activity.topics;
  }, [activity.topics]);
  const firstTopic = displayTopics[0]?.toLowerCase() ?? activity.topics[0]?.toLowerCase() ?? 'this pattern';
  const firstStep = activity.steps[0];
  const secondStep = activity.steps[1];
  const lastStep = activity.steps[activity.steps.length - 1];

  const decisionRule = useMemo(() => {
    const openingAction = firstStep?.action?.toLowerCase() ?? 'set up the first valid step';
    const conceptReason = secondStep?.keyConcept?.toLowerCase() ?? 'the core calculus condition stays true';
    return `If you see ${firstTopic}, ${openingAction} because ${conceptReason}.`;
  }, [firstStep?.action, firstTopic, secondStep?.keyConcept]);

  const fastCheckLine = useMemo(() => {
    const quickGate = lastStep?.keyConcept ?? secondStep?.keyConcept ?? firstStep?.keyConcept;
    if (quickGate) {
      return `Run a 5-10 second check on ${quickGate.toLowerCase()} before finalizing the result.`;
    }
    return 'Run a short consistency check before committing your final expression.';
  }, [firstStep?.keyConcept, lastStep?.keyConcept, secondStep?.keyConcept]);

  const canonicalForm = activity.patternHint?.katex ?? activity.questionLatex;
  const questionNarrative =
    activity.questionText?.trim() ||
    activity.prompt?.trim() ||
    activity.stem?.trim() ||
    activity.title?.trim() ||
    'Not available';
  const questionExpression = activity.questionLatex?.trim() || '';
  const keyInsight = useMemo(() => {
    const primary = secondStep?.keyConcept ?? firstStep?.keyConcept ?? 'the first structural check';
    return `The key insight is to anchor the method to ${primary.toLowerCase()} before doing heavy algebra.`;
  }, [firstStep?.keyConcept, secondStep?.keyConcept]);
  const strategySpine = useMemo(
    () =>
      toTeachingSentence(
        'Strategy spine:',
        activity.solutionStrategy,
        'Strategy spine: start with the identifying pattern, then commit to one consistent method.'
      ),
    [activity.solutionStrategy]
  );
  const misconceptionLine = useMemo(
    () =>
      toTeachingSentence(
        'Common misconception:',
        activity.educationalNotes.commonMisconception,
        'Common misconception: skipping a domain or setup check leads to invalid algebra later.'
      ),
    [activity.educationalNotes.commonMisconception]
  );
  const whyItWorks = useMemo(() => {
    const firstConcept = firstStep?.keyConcept?.toLowerCase() ?? 'the setup condition';
    const secondConcept = secondStep?.keyConcept?.toLowerCase() ?? 'the transformation rule';
    const finalConcept = lastStep?.keyConcept?.toLowerCase() ?? 'the final consistency check';
    return `This method works because it protects ${firstConcept} first, then applies ${secondConcept} in a controlled sequence. It finishes by checking ${finalConcept} so the final line stays consistent with the original prompt.`;
  }, [firstStep?.keyConcept, lastStep?.keyConcept, secondStep?.keyConcept]);
  const connection = `Connection: this activity links to ${displayTopics.slice(0, 2).join(' and ')}. Reuse the same recognition pattern when those topics appear again in quiz problems.`;
  const misconceptionTrap = useMemo(() => {
    const watchOut = firstStep?.watchOutFor?.toLowerCase() ?? 'skipping the setup condition';
    return `A frequent error is ${watchOut}. That pushes the work toward a plausible-looking but invalid final form.`;
  }, [firstStep?.watchOutFor]);
  const whyNotLine = useMemo(() => {
    const pitfall = activity.commonPitfalls[0] ?? activity.educationalNotes.commonMisconception;
    return toTeachingSentence(
      'Why not use a shortcut immediately?',
      pitfall,
      'Why not use a shortcut immediately? Because skipping the setup check hides structural errors until the final line.'
    );
  }, [activity.commonPitfalls, activity.educationalNotes.commonMisconception]);
  const condensedSteps = useMemo(() => {
    return activity.steps.slice(0, 4).map((step, index) => ({
      n: index + 1,
      latex: step.latex,
      why: step.keyConcept || 'Keep this step tied to the governing structure.',
      trap: step.watchOutFor || 'Check algebra consistency before moving on.',
    }));
  }, [activity.steps]);
  const reasoningBlock = [
    toTeachingSentence('Concept focus:', activity.educationalNotes.conceptDemonstrated, 'Concept focus: verify the defining condition before computation.'),
    toTeachingSentence('In practice,', activity.educationalNotes.keyInsight, 'In practice, keep each algebra move tied to one known identity.'),
    strategySpine,
    whyItWorks,
    misconceptionLine,
    connection,
    toTeachingSentence('Instructor emphasis:', activity.educationalNotes.professorEmphasis, 'Instructor emphasis: checkpoint the result against the original integrand before moving on.'),
  ].join('\n\n');

  return (
    <div className="p-6 lg:p-8 border border-pencil-gray/20 rounded-sm bg-paper-aged/20" data-testid={`worked-activity-${activity.id}`}>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="font-mono text-sm text-blueprint-navy bg-blueprint-navy/10 px-3 py-1 rounded-sm">
          Activity {activityNum}
        </span>
        <span
          className={`
            px-2 py-1 rounded-sm font-mono text-[10px] uppercase tracking-widest
            ${completionStatus === 'MASTERED' ? 'bg-green-100 text-green-700' : ''}
            ${completionStatus === 'IN_PROGRESS' ? 'bg-blueprint-navy/10 text-blueprint-navy' : ''}
            ${completionStatus === 'NEW' ? 'bg-paper-cream text-pencil-gray' : ''}
          `}
        >
          {completionStatus.replace('_', ' ')}
        </span>
        <button
          type="button"
          onClick={() => onToggleMastered?.(!isMastered)}
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-green-700 hover:underline"
          data-testid={`activity-mastered-toggle-${activity.id}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {isMastered ? 'Mark in progress' : 'Mark mastered'}
        </button>
      </div>

      <h2 className="font-serif text-2xl lg:text-3xl font-bold text-ink-black mb-3">{activity.title}</h2>

      <div className="flex flex-wrap gap-2 mb-4">
        {displayTopics.map((topic, idx) => (
          <TopicBadgeLink key={idx} topic={topic} courseSlug={courseSlug} />
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 mb-4">
        <div className="p-3 border border-ink-black/15 bg-white rounded-sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Canonical Form Stamp</p>
          <LatexRenderer tex={canonicalForm} />
        </div>
        <div className="p-3 border border-ink-black/15 bg-white rounded-sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Decision Rule</p>
          <p className="font-sans text-sm text-ink-black leading-relaxed">{decisionRule}</p>
        </div>
        <div className="p-3 border border-stamp-red/25 bg-stamp-red/5 rounded-sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stamp-red mb-2">Misconception Trap</p>
          <p className="font-sans text-sm text-ink-black leading-relaxed">{misconceptionTrap}</p>
          {trapLatex && (
            <div className="mt-2 rounded-sm border border-stamp-red/20 bg-white p-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-stamp-red mb-1">Wrong-answer shape</p>
              <LatexRenderer tex={trapLatex} />
            </div>
          )}
        </div>
        <div className="p-3 border border-blueprint-navy/20 bg-blueprint-navy/5 rounded-sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-blueprint-navy mb-2">Fast Check</p>
          <p className="font-sans text-sm text-ink-black leading-relaxed">{fastCheckLine}</p>
        </div>
        <div className="p-3 border border-ink-black/15 bg-white rounded-sm md:col-span-2">
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Summary Lines</p>
          <p className="font-sans text-sm text-ink-black leading-relaxed">{keyInsight}</p>
          <p className="font-sans text-sm text-ink-black leading-relaxed mt-2">{strategySpine}</p>
        </div>
        <div className="p-3 border border-ink-black/15 bg-white rounded-sm md:col-span-2" data-testid={`activity-condensed-steps-${activity.id}`}>
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Condensed Steps (4-step spine)</p>
          <div className="space-y-3">
            {condensedSteps.map((step) => (
              <div key={`${activity.id}-condensed-${step.n}`} className="border border-pencil-gray/20 rounded-sm p-2 bg-paper-cream/40">
                <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-1">Step {step.n}</p>
                <LatexRenderer tex={step.latex} />
                <WorkbenchTextBlock text={`Why: ${step.why}`} className="font-sans text-xs text-ink-black leading-relaxed mt-1" />
                <WorkbenchTextBlock text={`Trap: ${step.trap}`} className="font-sans text-xs text-pencil-gray leading-relaxed mt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-paper-cream/60 p-5 rounded-sm border border-pencil-gray/25 mb-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Prompt</p>
        <WorkbenchTextBlock text={questionNarrative} className="font-sans text-sm text-ink-black leading-relaxed mb-3 space-y-2" />
        {questionExpression ? (
          <LatexRenderer tex={questionExpression} className="text-lg" />
        ) : (
          <WorkbenchTextBlock text="Not available" className="font-sans text-sm text-pencil-gray" />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-3">
        <DrawerToggle
          isOpen={showSteps}
          onToggle={() => setShowSteps((prev) => !prev)}
          showLabel="Show step-by-step solution"
          hideLabel="Hide step-by-step solution"
          testId={`activity-show-steps-${activity.id}`}
        />
        <DrawerToggle
          isOpen={showReasoning}
          onToggle={() => setShowReasoning((prev) => !prev)}
          showLabel="Show reasoning chain"
          hideLabel="Hide reasoning chain"
          testId={`activity-show-reasoning-${activity.id}`}
        />
        <DrawerToggle
          isOpen={showProfessorMethod}
          onToggle={() => setShowProfessorMethod((prev) => !prev)}
          showLabel="Show professor's walkthrough"
          hideLabel="Hide professor's walkthrough"
          testId={`activity-show-professor-${activity.id}`}
        />
        <DrawerToggle
          isOpen={showSpeedTricks}
          onToggle={() => setShowSpeedTricks((prev) => !prev)}
          showLabel="Show exam speed tricks"
          hideLabel="Hide exam speed tricks"
          testId={`activity-show-speed-${activity.id}`}
        />
        <DrawerToggle
          isOpen={showPitfalls}
          onToggle={() => setShowPitfalls((prev) => !prev)}
          showLabel="Show common pitfalls"
          hideLabel="Hide common pitfalls"
          testId={`activity-show-pitfalls-${activity.id}`}
        />
        <DrawerToggle
          isOpen={showWhyNot}
          onToggle={() => setShowWhyNot((prev) => !prev)}
          showLabel="Show why shortcuts fail"
          hideLabel="Hide why shortcuts fail"
          testId={`activity-show-why-not-${activity.id}`}
        />
      </div>

      {showReasoning && (
        <div className="mb-5 p-4 bg-blueprint-navy/5 border border-blueprint-navy/20 rounded-sm" data-testid={`activity-reasoning-${activity.id}`}>
          <WorkbenchTextBlock text={reasoningBlock} className="font-sans text-sm text-ink-black leading-relaxed space-y-2" />
        </div>
      )}

      {showSteps && (
        <div className="mb-5" data-testid={`activity-steps-${activity.id}`}>
          {activity.steps.map((step, index) => (
            <StepCard key={step.stepNumber} step={step} index={index} />
          ))}
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-green-700 mb-2">Final Answer</p>
            <WorkbenchTextBlock text={activity.finalAnswerLatex} className="text-ink-black" />
          </div>
        </div>
      )}

      {showProfessorMethod && (
        <div className="mb-5 p-4 border border-ink-black/15 bg-white rounded-sm" data-testid={`activity-professor-${activity.id}`}>
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Professor Method</p>
          <WorkbenchTextBlock
            text={toTeachingSentence('Instructor walkthrough:', activity.professorSolution, 'Instructor walkthrough: complete setup, execute the method, then verify the final form.')}
            className="font-sans text-sm text-ink-black leading-relaxed"
          />
        </div>
      )}

      {showSpeedTricks && (
        <div className="mb-5 p-4 border border-highlighter-yellow/45 bg-highlighter-yellow/15 rounded-sm" data-testid={`activity-speed-${activity.id}`}>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-black/70 mb-2">Speed Tricks</p>
          <ul className="space-y-2">
            {activity.tricksToMakeItFaster.map((tip, index) => (
              <li key={`${activity.id}-tip-${index}`} className="font-sans text-sm text-ink-black leading-relaxed">
                <WorkbenchTextBlock
                  text={toTeachingSentence('Fast move:', tip, 'Fast move: simplify structure before integrating.')}
                  className="space-y-1"
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {showPitfalls && (
        <div className="p-4 border border-stamp-red/25 bg-stamp-red/5 rounded-sm" data-testid={`activity-pitfalls-${activity.id}`}>
          <p className="font-mono text-[10px] uppercase tracking-widest text-stamp-red mb-2">Common Pitfalls</p>
          <ul className="space-y-2">
            {activity.commonPitfalls.map((pitfall, index) => (
              <li key={`${activity.id}-pitfall-${index}`} className="font-sans text-sm text-ink-black leading-relaxed">
                <WorkbenchTextBlock
                  text={toTeachingSentence('Avoid this error:', pitfall, 'Avoid this error: confirm prerequisites before applying formulas.')}
                  className="space-y-1"
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {showWhyNot && (
        <div className="mt-5 p-4 border border-ink-black/20 bg-paper-cream rounded-sm" data-testid={`activity-why-not-${activity.id}`}>
          <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Why Not?</p>
          <WorkbenchTextBlock text={whyNotLine} className="font-sans text-sm text-ink-black leading-relaxed" />
        </div>
      )}
    </div>
  );
}
