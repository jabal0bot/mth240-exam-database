import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Target, Compass, BookOpen, Zap, GraduationCap, LibraryBig } from 'lucide-react';
import InlineTopicStamp from './InlineTopicStamp';
import Calc1ReviewSection from './Calc1ReviewSection';
import Calc1Quiz from './Calc1Quiz';
import type { ConceptMapEntry, MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import type { MidtermProgressState } from '../../lib/midtermProgress';
import LatexRenderer from '../LatexRenderer';

interface OverviewTabProps {
  data: MidtermReviewLecture;
  quiz: MidtermReviewQuiz;
  courseSlug?: string;
  progress: MidtermProgressState;
  onRecordQuizAttempt: (questionId: string, selectedOption: string, isCorrect: boolean) => void;
}

function Disclosure({
  title,
  buttonLabel,
  testId,
  children,
}: {
  title: string;
  buttonLabel: string;
  testId: string;
  children: ReactNode;
}) {
  return (
    <details className="border border-ink-black/12 rounded-sm bg-white" data-testid={testId}>
      <summary className="cursor-pointer list-none p-4 flex items-center justify-between gap-3">
        <h3 className="font-serif text-lg text-ink-black">{title}</h3>
        <span className="font-mono text-[10px] uppercase tracking-widest text-blueprint-navy">{buttonLabel}</span>
      </summary>
      <div className="px-4 pb-4 border-t border-ink-black/10">{children}</div>
    </details>
  );
}

const normalizeTopicLabel = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const normalizeSentence = (value: string): string => {
  const compact = value.trim().replace(/\s+/g, ' ');
  if (!compact) return '';
  return /[.!?]$/.test(compact) ? compact : `${compact}.`;
};

const teachingLine = (lead: string, value: string, fallback: string): string => {
  const normalized = normalizeSentence(value);
  if (!normalized) return fallback;
  return `${lead} ${normalized}`;
};

const buildTopicArtifacts = (title: string, entry: ConceptMapEntry, wrongShapeLatex: string) => {
  const leadPrereq = entry.prerequisites[0] ?? 'the prerequisite check';
  const connectedTopic = entry.connectedTo[0] ?? 'the adjacent activity set';
  const decisionRule = `If you see ${title.toLowerCase()}, do a ${leadPrereq.toLowerCase()} check first because ${entry.whyItMatters.toLowerCase()}`;
  const whyItWorks = teachingLine(
    'Why it works:',
    `${entry.summary} This works because ${entry.whyItMatters.toLowerCase()}`,
    'Why it works: this method starts with structure checks before any heavy computation.'
  );
  const commonTrap = `A common wrong move is skipping the prerequisite gate. That leads to a wrong-answer shape like ${wrongShapeLatex}.`;
  const fastCheck = entry.professorTips[0]
    ? teachingLine('Fast check:', entry.professorTips[0], 'Fast check: confirm the transformed form still matches the original structure.')
    : `Run a ten-second structure check before integrating.`;
  const connection = `Connection: this topic feeds directly into ${connectedTopic}.`;

  return { decisionRule, whyItWorks, commonTrap, fastCheck, connection };
};

export default function OverviewTab({
  data,
  quiz,
  courseSlug = 'mth240',
  progress,
  onRecordQuizAttempt,
}: OverviewTabProps) {
  const { educationalDesign, metadata, examStrategy } = data;
  const { reviewAndPrereqs } = educationalDesign;
  const { preReqWarmupQuiz } = quiz;
  const topicMappings = metadata.topicsCovered.map((topic) => ({ topicName: topic }));
  const conceptMapEntries = Object.entries(educationalDesign.conceptMap);
  const expectedIntegrals = reviewAndPrereqs.prerequisiteKnowledge.calculusOneIntegralsExpected;
  const fallbackWrongShapeLatex = quiz.activitiesQuiz.quiz.questions
    .flatMap((question) => question.options.filter((option) => option.label !== question.correctOption))
    .map((option) => option.latex)
    .find(Boolean) ?? '\\text{See quiz distractor options for wrong-answer shapes.}';
  const conceptWrongShapeByTitle = useMemo(() => {
    return conceptMapEntries.reduce<Record<string, string>>((acc, [title]) => {
      const normalizedTitle = normalizeTopicLabel(title);
      const matchingActivities = data.workedExamples.filter((activity) =>
        activity.topics.some((topic) => {
          const normalizedTopic = normalizeTopicLabel(topic);
          return normalizedTopic.includes(normalizedTitle) || normalizedTitle.includes(normalizedTopic);
        })
      );
      const candidateActivityNumbers = new Set(matchingActivities.map((activity) => activity.activityNumber));
      const relatedQuestions = quiz.activitiesQuiz.quiz.questions.filter((question) =>
        candidateActivityNumbers.has(question.activity)
      );
      const wrongShape =
        relatedQuestions
          .flatMap((question) => question.options.filter((option) => option.label !== question.correctOption))
          .map((option) => option.latex)
          .find(Boolean) ?? fallbackWrongShapeLatex;
      acc[title] = wrongShape;
      return acc;
    }, {});
  }, [conceptMapEntries, data.workedExamples, fallbackWrongShapeLatex, quiz.activitiesQuiz.quiz.questions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="p-6 lg:p-8 space-y-8">
      <motion.section variants={itemVariants} className="border border-ink-black/12 bg-paper-aged/30 p-5 rounded-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-ink-black">Midterm Review Index Card</h2>
            <p className="font-sans text-sm text-pencil-gray mt-2 leading-relaxed">
              Your exam command center. Start with the Calc I warmup quiz below, then work through the 10 activities
              in the Worked Examples tab. Use the concept map drawers to review decision rules and common traps
              before each topic.
            </p>
          </div>
          <LibraryBig className="w-6 h-6 text-blueprint-navy/70" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="bg-white border border-ink-black/10 rounded-sm p-3" data-testid="overview-progress-activities">
            <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray">Activities</p>
            <p className="font-sans text-sm text-ink-black mt-1">
              {progress.totals.viewedActivities} viewed, {progress.totals.masteredActivities} mastered
            </p>
          </div>
          <div className="bg-white border border-ink-black/10 rounded-sm p-3" data-testid="overview-progress-quiz">
            <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray">Quiz Attempts</p>
            <p className="font-sans text-sm text-ink-black mt-1">
              {progress.totals.totalAttempts} total attempts across {progress.totals.attemptedQuestions} questions
            </p>
          </div>
          <div className="bg-white border border-ink-black/10 rounded-sm p-3" data-testid="overview-progress-accuracy">
            <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray">Accuracy</p>
            <p className="font-sans text-sm text-ink-black mt-1">{progress.totals.accuracyPercent}%</p>
          </div>
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-blueprint-navy/10 border border-blueprint-navy/20 rounded-sm">
            <Target className="w-5 h-5 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-xl text-ink-black">Learning Objectives</h2>
        </div>
        <div className="grid gap-3">
          {educationalDesign.learningObjectives.map((objective, index) => (
            <motion.div
              key={`${objective}-${index}`}
              variants={itemVariants}
              className="flex items-start gap-3 p-4 bg-white border border-ink-black/10 rounded-sm"
            >
              <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center font-mono text-xs font-semibold bg-highlighter-yellow/30 text-ink-black rounded-sm">
                {index + 1}
              </span>
              <p className="font-sans text-sm text-ink-black leading-relaxed">
                {teachingLine('Objective:', objective, 'Objective: identify the pattern quickly, then execute the matching method.')}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-blueprint-navy/10 border border-blueprint-navy/20 rounded-sm">
            <Compass className="w-5 h-5 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-xl text-ink-black">Navigation Tips</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-blueprint-navy" />
              <span className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">Worked Examples</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              {metadata.totalActivities} exam-style activities with step-by-step solutions. Each step explains <strong>why</strong> you make that move, not just <em>what</em> to do.
            </p>
          </div>
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-stamp-red" />
              <span className="font-condensed text-xs uppercase tracking-wider text-stamp-red">Algebraic Techniques</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              Every error card shows a symptom → diagnosis → fix pattern so you know <strong>exactly</strong> what went wrong and how to avoid it next time.
            </p>
          </div>
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap className="w-4 h-4 text-green-700" />
              <span className="font-condensed text-xs uppercase tracking-wider text-green-700">Practice Quiz</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              Select your answer, submit, then compare your reasoning against the full solution. Each wrong option explains which common mistake produces it.
            </p>
          </div>
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-pencil-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" strokeWidth="2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6l4 2" />
              </svg>
              <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">Time Estimate</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              {preReqWarmupQuiz.metadata.recommendedTiming} for the Calc I warmup, then budget 8–12 min per worked activity. Target 90 min total review.
            </p>
          </div>
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-blueprint-navy/10 border border-blueprint-navy/20 rounded-sm">
            <svg className="w-5 h-5 text-blueprint-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <h2 className="font-serif text-xl text-ink-black">Topics Covered</h2>
        </div>
        <p className="font-sans text-sm text-pencil-gray">
          Select a topic stamp to open its analysis page and keep the same course flow.
        </p>
        <div className="flex flex-wrap gap-3">
          {topicMappings.map((topic) => (
            <InlineTopicStamp key={topic.topicName} topicName={topic.topicName} courseSlug={courseSlug} />
          ))}
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <Disclosure
          title="Source context and student purpose"
          buttonLabel="Show source context"
          testId="overview-source-context"
        >
          <div className="space-y-4 mt-4">
            <div className="p-3 bg-paper-cream border border-ink-black/10 rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">
                {reviewAndPrereqs.sourceSection.title}
              </p>
              <p className="font-sans text-sm text-ink-black leading-relaxed mb-2">
                The review was assembled from these section names:
              </p>
              <ul className="space-y-1">
                {reviewAndPrereqs.sourceSection.locationInPdf.withoutAnswersPdf.sectionNames.map((name, index) => (
                  <li key={`${name}-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                    {teachingLine('Section focus:', name, 'Section focus: core review material for this midterm.')}
                  </li>
                ))}
              </ul>
              <p className="font-sans text-sm text-ink-black leading-relaxed mt-3 mb-1">
                Page hints that guide quick navigation:
              </p>
              <ul className="space-y-1">
                {reviewAndPrereqs.sourceSection.locationInPdf.withoutAnswersPdf.pageHints.map((hint, index) => (
                  <li key={`${hint}-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                    {teachingLine('Navigation cue:', hint, 'Navigation cue: use these pages for targeted review.')}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-white border border-ink-black/10 rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Student Purpose</p>
              <p className="font-sans text-sm text-ink-black leading-relaxed mb-2">
                {teachingLine('Student purpose:', reviewAndPrereqs.studentPurpose.plainEnglish, 'Student purpose: connect prerequisite skills to exam-style tasks.')}
              </p>
              {reviewAndPrereqs.studentPurpose.whyItMatters.map((line, index) => (
                <p key={`why-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                  {teachingLine('Why this matters:', line, 'Why this matters: early pattern recognition saves time and reduces algebra errors.')}
                </p>
              ))}
              <div className="mt-3">
                <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-1">How to use on Arkived</p>
                {reviewAndPrereqs.studentPurpose.howToUseOnArkived.map((line, index) => (
                  <p key={`how-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                    {teachingLine('Usage move:', line, 'Usage move: start compact, then open the labeled reasoning drawers.')}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Disclosure>
      </motion.section>

      <motion.section variants={itemVariants}>
        <Calc1ReviewSection
          derivativeRecall={reviewAndPrereqs.prerequisiteKnowledge.calculusOneDerivativeRecall}
          integralRecall={reviewAndPrereqs.prerequisiteKnowledge.calculusOneIntegralRecall}
        />
      </motion.section>

      <motion.section variants={itemVariants}>
        <Disclosure
          title="Expected Calculus I integral templates"
          buttonLabel="Show template pack"
          testId="overview-template-pack"
        >
          <div className="grid gap-3 mt-4">
            {expectedIntegrals.map((integral, index) => (
              <div key={`${integral.label}-${index}`} className="p-3 bg-paper-cream border border-ink-black/10 rounded-sm">
                <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-1">{integral.label}</p>
                <LatexRenderer tex={integral.katex} />
                <p className="font-sans text-sm text-pencil-gray leading-relaxed mt-2">{integral.whenStudentsNeedIt}</p>
              </div>
            ))}
          </div>
        </Disclosure>
      </motion.section>

      <motion.section variants={itemVariants}>
        <Disclosure title="Concept map with professor tips" buttonLabel="Show concept map" testId="overview-concept-map">
          <div className="space-y-3 mt-4">
            {conceptMapEntries.map(([title, entry]) => (
              <details key={title} className="border border-ink-black/12 rounded-sm p-3 bg-paper-cream/40">
                <summary className="cursor-pointer font-serif text-base text-ink-black">{title}</summary>
                <div className="pt-3 space-y-2">
                  {(() => {
                    const wrongShapeLatex = conceptWrongShapeByTitle[title] ?? fallbackWrongShapeLatex;
                    const artifacts = buildTopicArtifacts(title, entry, wrongShapeLatex);
                    return (
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-1">Decision Rule</p>
                        <p className="font-sans text-sm text-ink-black leading-relaxed">{artifacts.decisionRule}</p>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Why It Works</p>
                        <p className="font-sans text-sm text-pencil-gray leading-relaxed">{artifacts.whyItWorks}</p>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Common Trap</p>
                        <p className="font-sans text-sm text-ink-black leading-relaxed">{artifacts.commonTrap}</p>
                        <div className="p-2 bg-white border border-stamp-red/20 rounded-sm">
                          <p className="font-mono text-[10px] uppercase tracking-widest text-stamp-red mb-1">Wrong-answer shape</p>
                          <LatexRenderer tex={wrongShapeLatex} />
                        </div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Fast Check</p>
                        <p className="font-sans text-sm text-ink-black leading-relaxed">{artifacts.fastCheck}</p>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Connection</p>
                        <p className="font-sans text-sm text-pencil-gray leading-relaxed">{artifacts.connection}</p>
                      </div>
                    );
                  })()}
                  <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Prerequisites</p>
                  {entry.prerequisites.map((item, index) => (
                    <p key={`${title}-pre-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                      {teachingLine('Prerequisite check:', item, 'Prerequisite check: verify this foundation before solving.')}
                    </p>
                  ))}
                  <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Connected To</p>
                  {entry.connectedTo.map((item, index) => (
                    <p key={`${title}-con-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                      {teachingLine('Connection path:', item, 'Connection path: this idea reappears in later activities.')}
                    </p>
                  ))}
                  <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mt-2">Professor Tips</p>
                  {entry.professorTips.map((item, index) => (
                    <p key={`${title}-tip-${index}`} className="font-sans text-sm text-ink-black leading-relaxed">
                      {teachingLine('Professor tip:', item, 'Professor tip: run a short structure check before finalizing.')}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </Disclosure>
      </motion.section>

      <motion.section variants={itemVariants}>
        <Disclosure title="Exam strategy ledger" buttonLabel="Show exam strategy" testId="overview-exam-strategy">
          <div className="grid gap-3 mt-4 lg:grid-cols-3">
            <div className="p-3 border border-ink-black/10 bg-white rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Time Management</p>
              {examStrategy.timeManagement.map((line, index) => (
                <p key={`tm-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                  {teachingLine('Timing move:', line, 'Timing move: secure solvable points first, then revisit heavier items.')}
                </p>
              ))}
            </div>
            <div className="p-3 border border-ink-black/10 bg-white rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Question Prioritization</p>
              {examStrategy.questionPrioritization.map((line, index) => (
                <p key={`qp-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                  {teachingLine('Priority rule:', line, 'Priority rule: start with patterns you can classify immediately.')}
                </p>
              ))}
            </div>
            <div className="p-3 border border-ink-black/10 bg-white rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-pencil-gray mb-2">Checking Work</p>
              {examStrategy.checkingWork.map((line, index) => (
                <p key={`cw-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                  {teachingLine('Verification pass:', line, 'Verification pass: test the final expression against the original condition.')}
                </p>
              ))}
            </div>
          </div>
        </Disclosure>
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-green-100 border border-green-200 rounded-sm">
            <GraduationCap className="w-5 h-5 text-green-700" />
          </div>
          <div>
            <h2 className="font-serif text-xl text-ink-black">Pre-Req Warmup Quiz</h2>
            <p className="font-sans text-sm text-pencil-gray">
              Quick 5-question check on Calc I foundations. If you can't recall these instantly, review them before tackling the midterm activities — they appear in nearly every solution.
            </p>
          </div>
        </div>
        <Calc1Quiz quiz={preReqWarmupQuiz} onRecordAttempt={onRecordQuizAttempt} />
      </motion.section>

      <motion.section variants={itemVariants}>
        <Disclosure title="Reference sources" buttonLabel="Show references" testId="overview-reference-sources">
          <div className="space-y-2 mt-4">
            {metadata.sources.map((source, index) => (
              <p key={`${source}-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
                {source}
              </p>
            ))}
          </div>
        </Disclosure>
      </motion.section>

      <motion.div variants={itemVariants} className="pt-6 border-t border-ink-black/10">
        <p className="font-mono text-xs text-pencil-gray/70 text-center">
          Document: {metadata.document} | Course: {metadata.course} | Topics: {metadata.topicsCovered.length} |
          Total Activities: {metadata.totalActivities}
        </p>
      </motion.div>
    </motion.div>
  );
}
