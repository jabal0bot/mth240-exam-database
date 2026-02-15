import LatexRenderer from '../../LatexRenderer';
import type { TechniqueContent } from '../../../types/technique';

interface TechniqueContentReferencePanelProps {
  content: TechniqueContent;
}

function looksLikeMath(text: string): boolean {
  return /[$\\∫=^_{}]/.test(text);
}

function getSecondaryTechniques(problem: unknown): string[] {
  const candidate = problem as Record<string, unknown>;
  if (Array.isArray(candidate.secondaryTechniques)) {
    return candidate.secondaryTechniques.filter(
      (item): item is string => typeof item === 'string'
    );
  }
  if (typeof candidate.secondaryTechnique === 'string') {
    return [candidate.secondaryTechnique];
  }
  return [];
}

function renderValue(value: string) {
  if (!value.trim()) return <span className="text-pencil-gray/70">Not provided.</span>;
  return looksLikeMath(value) ? (
    <LatexRenderer tex={value} className="text-sm text-ink-black" showReportButton={false} />
  ) : (
    <span className="text-sm text-ink-black">{value}</span>
  );
}

export default function TechniqueContentReferencePanel({
  content,
}: TechniqueContentReferencePanelProps) {
  return (
    <section className="tm-surface-soft tm-frame mt-8 p-5" data-testid="tm-content-reference">
      <h2 className="mb-2 font-condensed text-xs uppercase tracking-[0.14em] text-blueprint-navy">
        Technique Reference Archive
      </h2>
      <p className="mb-4 text-sm text-pencil-gray">
        Open any section below to review the full source content used for this mastery page.
      </p>

      <div className="space-y-3">
        <details className="tm-choice-card p-3" data-testid="tm-reference-recognition">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Recognition Bank
          </summary>
          <div className="mt-3 space-y-2">
            {content.recognition.visualSignals.map((item, index) => (
              <div key={`signal-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Visual Signal {index + 1}</p>
                {renderValue(item)}
              </div>
            ))}
            {content.recognition.verbalTriggers.map((item, index) => (
              <div key={`trigger-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Verbal Trigger {index + 1}</p>
                {renderValue(item)}
              </div>
            ))}
            {content.recognition.nonExamples.map((item, index) => (
              <div key={`non-example-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Non-Example {index + 1}</p>
                {renderValue(item)}
              </div>
            ))}
          </div>
        </details>

        <details className="tm-choice-card p-3" data-testid="tm-reference-algorithm">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Algorithm + Decision Tree
          </summary>
          <div className="mt-3 space-y-2">
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Time Estimate</p>
              <span className="text-sm text-ink-black">{content.algorithm.timeEstimate}</span>
            </div>
            {content.algorithm.decisionTree.map((node, index) => (
              <div key={`decision-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Decision Node {index + 1}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Question:</span> {node.question}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">If yes:</span> {node.ifYes}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">If no:</span> {node.ifNo}</p>
              </div>
            ))}
            {content.algorithm.steps.map((step) => (
              <div key={`step-${step.stepNumber}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Step {step.stepNumber}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Instruction:</span> {step.instruction}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Pitfall:</span> {step.pitfall}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Check:</span> {step.check}</p>
              </div>
            ))}
          </div>
        </details>

        <details className="tm-choice-card p-3" data-testid="tm-reference-errors">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Common Errors
          </summary>
          <div className="mt-3 space-y-2">
            {content.commonErrors.map((error, index) => (
              <div key={`error-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="text-sm text-ink-black"><span className="font-semibold">Symptom:</span> {error.symptom}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Diagnosis:</span> {error.diagnosis}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Fix:</span> {error.fix}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Example:</span> {renderValue(error.example)}</p>
              </div>
            ))}
          </div>
        </details>

        <details className="tm-choice-card p-3" data-testid="tm-reference-worked-examples">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Worked Examples
          </summary>
          <div className="mt-3 space-y-2">
            {content.workedExamples.map((example, index) => (
              <div key={`worked-${index}`} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
                <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">
                  {example.difficulty} Example • {example.timeEstimate}
                </p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Problem:</span> {renderValue(example.problem)}</p>
                <p className="text-sm text-ink-black"><span className="font-semibold">Key insight:</span> {example.keyInsight}</p>
                {example.solution.map((step) => (
                  <div key={`worked-${index}-step-${step.step}`} className="mt-2 rounded-sm border border-blueprint-navy/10 bg-paper-cream/60 p-2">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Solution Step {step.step}</p>
                    <p className="text-sm text-ink-black">{step.explanation}</p>
                    <div>{renderValue(step.math)}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </details>

        <details className="tm-choice-card p-3" data-testid="tm-reference-drills">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Drill Sets
          </summary>
          <div className="mt-3 space-y-2">
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Recognition Drill • {content.drillSets.recognitionDrill.title}</p>
              {content.drillSets.recognitionDrill.questions.map((question, index) => (
                <div key={`recognition-q-${index}`} className="mt-2 text-sm text-ink-black">
                  <p><span className="font-semibold">Integral:</span> {renderValue(question.integral)}</p>
                  <p><span className="font-semibold">Options:</span> {question.options.join(' | ')}</p>
                  <p><span className="font-semibold">Correct option index:</span> {question.correctAnswer}</p>
                  <p><span className="font-semibold">Explanation:</span> {question.explanation}</p>
                </div>
              ))}
            </div>
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Execution Drill • {content.drillSets.executionDrill.title}</p>
              {content.drillSets.executionDrill.problems.map((problem, index) => (
                <div key={`execution-p-${index}`} className="mt-2 text-sm text-ink-black">
                  <p><span className="font-semibold">Problem:</span> {problem.problem}</p>
                  <p><span className="font-semibold">Answer:</span> {problem.answer}</p>
                  <p><span className="font-semibold">Hint:</span> {problem.hint}</p>
                  <p><span className="font-semibold">Difficulty:</span> {problem.difficulty}</p>
                </div>
              ))}
            </div>
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Exam-Style Drill • {content.drillSets.examStyleDrill.title}</p>
              {content.drillSets.examStyleDrill.problems.map((problem, index) => (
                <div key={`exam-p-${index}`} className="mt-2 text-sm text-ink-black">
                  {(() => {
                    const secondaryList = getSecondaryTechniques(problem);
                    return (
                      <>
                  <p><span className="font-semibold">Problem:</span> {renderValue(problem.problem)}</p>
                  <p><span className="font-semibold">Context:</span> {problem.context}</p>
                  <p><span className="font-semibold">Primary:</span> {problem.primaryTechnique}</p>
                  <p><span className="font-semibold">Secondary:</span> {secondaryList.join(', ') || 'None'}</p>
                      </>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        </details>

        <details className="tm-choice-card p-3" data-testid="tm-reference-cheatsheet">
          <summary className="cursor-pointer font-condensed text-xs uppercase tracking-[0.12em] text-blueprint-navy">
            Cheat Sheet + Mastery Criteria
          </summary>
          <div className="mt-3 space-y-2">
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="text-sm text-ink-black"><span className="font-semibold">One-liner:</span> {content.cheatSheet.oneLiner}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">When to use:</span> {content.cheatSheet.whenToUse.join(' | ')}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">Formula:</span> {renderValue(content.cheatSheet.formula)}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">Quick check:</span> {content.cheatSheet.quickCheck}</p>
            </div>
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="text-sm text-ink-black"><span className="font-semibold">Recognition speed:</span> {content.masteryCriteria.recognitionSpeed}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">Execution speed:</span> {content.masteryCriteria.executionSpeed}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">Accuracy target:</span> {content.masteryCriteria.accuracyTarget}</p>
              <p className="text-sm text-ink-black"><span className="font-semibold">Self-check prompts:</span> {content.masteryCriteria.selfCheckQuestions.join(' | ')}</p>
            </div>
            <div className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-2">
              <p className="text-sm text-ink-black">
                <span className="font-semibold">Pattern connections:</span> {content.patternConnections.join(' | ') || 'None'}
              </p>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
