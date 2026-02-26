import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Target, Compass, BookOpen, Zap, GraduationCap, LibraryBig } from 'lucide-react';
import InlineTopicStamp from './InlineTopicStamp';
import Calc1Quiz from './Calc1Quiz';
import ReviewPrereqAccordion from './ReviewPrereqAccordion';
import ConceptMapNavigator from './ConceptMapNavigator';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import type { MidtermProgressState } from '../../lib/midtermProgress';

interface OverviewTabProps {
  data: MidtermReviewLecture;
  quiz: MidtermReviewQuiz;
  courseSlug?: string;
  variant?: 'lecture' | 'mock';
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

export default function OverviewTab({
  data,
  quiz,
  courseSlug = 'mth240',
  variant = 'lecture',
  progress,
  onRecordQuizAttempt,
}: OverviewTabProps) {
  const { educationalDesign, metadata } = data;
  const { reviewAndPrereqs, conceptMap, learningObjectives } = educationalDesign;
  const { preReqWarmupQuiz } = quiz;
  const topicMappings = metadata.topicsCovered.map((topic) => ({ topicName: topic }));
  const formulaRows = reviewAndPrereqs.flatMap((item) =>
    item.whatToKnow
      .filter((entry) => /\\[A-Za-z]+|∫|\$|[=^_]/.test(entry))
      .map((formula) => ({
        topic: item.topic,
        formula,
        whyItMatters: item.whyItMatters,
      }))
  );
  const noteRows = reviewAndPrereqs.flatMap((item) =>
    item.whatToKnow
      .filter((entry) => !/\\[A-Za-z]+|∫|\$|[=^_]/.test(entry))
      .map((note) => ({
        topic: item.topic,
        note,
      }))
  );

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
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
      <motion.section variants={itemVariants} className="border border-ink-black/12 bg-paper-aged/30 p-5 rounded-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-ink-black">
              {variant === 'mock' ? 'Mock Midterm Analysis Index Card' : 'Lecture Midterm Review Index Card'}
            </h2>
            <p className="font-sans text-sm text-pencil-gray mt-2 leading-relaxed">
              {variant === 'mock' ? 'Mock Midterm Analysis' : 'Lecture Midterm Review'} is your exam command center.
              Start with the Calc I warmup quiz below, then work through the {metadata.totalActivities} activities
              in the Worked Examples tab. Use the review prerequisites and concept map to prepare before each topic.
            </p>
          </div>
          <LibraryBig className="w-6 h-6 text-blueprint-navy/70" />
        </div>
        <div className="mt-4 grid gap-3 grid-cols-1 sm:grid-cols-3">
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
          {learningObjectives.map((objective, index) => (
            <motion.div
              key={`${objective}-${index}`}
              variants={itemVariants}
              className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-white border border-ink-black/10 rounded-sm"
            >
              <span className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center font-mono text-[10px] sm:text-xs font-semibold bg-highlighter-yellow/30 text-ink-black rounded-sm">
                {index + 1}
              </span>
              <p className="font-sans text-sm text-ink-black leading-relaxed">{objective}</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-blueprint-navy" />
              <span className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">Worked Examples</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              {metadata.totalActivities} exam-style activities with step-by-step solutions. Each uses 5 cycling cards: Pattern → Insight → Solution → Pitfalls → Verification.
            </p>
          </div>
          <div className="p-4 bg-paper-aged/30 border border-ink-black/10 rounded-sm">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-stamp-red" />
              <span className="font-condensed text-xs uppercase tracking-wider text-stamp-red">Method First</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray">
              Every activity forces pattern recognition before showing the solution. You must identify the method in the first 10 seconds.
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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-amber-100 border border-amber-200 rounded-sm">
            <BookOpen className="w-5 h-5 text-amber-600" />
          </div>
          <h2 className="font-serif text-xl text-ink-black">Review & Prerequisites</h2>
        </div>
        <p className="font-sans text-sm text-pencil-gray">
          Essential formulas and concepts to know before attempting the worked examples. Expand each section to review.
        </p>
        <div className="overflow-x-auto rounded-sm border border-ink-black/12 bg-white">
          <table className="min-w-full divide-y divide-ink-black/10 text-left">
            <thead className="bg-paper-aged/40">
              <tr>
                <th className="px-3 py-2 font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray">Topic</th>
                <th className="px-3 py-2 font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray">Core Formula Cue</th>
                <th className="px-3 py-2 font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray">Why It Matters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-black/8">
              {formulaRows.length > 0 ? (
                formulaRows.map((row, rowIndex) => (
                  <tr key={`prereq-row-${row.topic}-${rowIndex}`}>
                    <td className="px-3 py-2 font-serif text-sm text-ink-black align-top">{row.topic}</td>
                    <td className="px-3 py-2 text-sm text-ink-black align-top">
                      <div className="rounded-sm border border-ink-black/10 bg-paper-cream/45 px-2 py-1.5">
                        <WorkbenchTextBlock text={row.formula} className="text-center text-ink-black" />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-sm text-pencil-gray align-top">
                      <WorkbenchTextBlock text={row.whyItMatters} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-3 py-3 text-sm text-pencil-gray" colSpan={3}>
                    No formula rows detected in source data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {noteRows.length > 0 && (
          <div className="rounded-sm border border-ink-black/12 bg-paper-aged/35 p-3">
            <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-pencil-gray mb-2">Study Notes</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {noteRows.slice(0, 8).map((row, index) => (
                <div key={`note-row-${row.topic}-${index}`} className="rounded-sm border border-ink-black/10 bg-white px-3 py-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-blueprint-navy mb-1">{row.topic}</p>
                  <WorkbenchTextBlock text={row.note} className="text-sm text-ink-black leading-relaxed" />
                </div>
              ))}
            </div>
          </div>
        )}
        <ReviewPrereqAccordion items={reviewAndPrereqs} />
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <ConceptMapNavigator conceptMap={conceptMap} />
      </motion.section>

      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-green-100 border border-green-200 rounded-sm">
            <GraduationCap className="w-5 h-5 text-green-700" />
          </div>
          <div>
            <h2 className="font-serif text-xl text-ink-black">Pre-Req Warmup Quiz</h2>
            <p className="font-sans text-sm text-pencil-gray">
              Quick 5-question check on Calc I foundations. If you can&apos;t recall these instantly, review them before tackling the midterm activities — they appear in nearly every solution.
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
