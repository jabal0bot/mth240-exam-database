import { describe, expect, it } from 'vitest';
import {
  buildPracticeDifficultiesFromQuestions,
  hasSolutionQuestionMismatch,
  parseSolutionSteps,
} from '../features/technique-mastery/practiceQuestions';

describe('technique practice question mapping', () => {
  it('parses multi-line solutions and tags every step with question id', () => {
    const steps = parseSolutionSteps('Step 1: Factor\\nStep 2: Integrate', 'q-101');
    expect(steps).toHaveLength(2);
    expect(steps[0].content).toBe('Factor');
    expect(steps[1].content).toBe('Integrate');
    expect(steps.every((step) => step.questionId === 'q-101')).toBe(true);
  });

  it('builds distinct problems from distinct question instances', () => {
    const mapped = buildPracticeDifficultiesFromQuestions([
      {
        id: 'q-alpha',
        question_text: '\\int x\\sin(x)dx',
        solution_steps: 'Step 1: choose u=x\\nStep 2: integrate dv=sin(x)dx',
        answer: '-x\\cos(x)+\\sin(x)+C',
        difficulty: 2,
      },
      {
        id: 'q-beta',
        question_text: '\\int \\ln(x)dx',
        solution_steps: 'Step 1: rewrite as ln(x)·1\\nStep 2: apply IBP',
        answer: 'x\\ln(x)-x+C',
        difficulty: 3,
      },
    ]);

    expect(mapped).toHaveLength(2);
    expect(mapped[0].problem.id).toBe('q-alpha');
    expect(mapped[1].problem.id).toBe('q-beta');
    expect(mapped[0].problem.solution[0].content).not.toBe(mapped[1].problem.solution[0].content);
    expect(mapped[0].problem.finalAnswer).not.toBe(mapped[1].problem.finalAnswer);
  });

  it('deduplicates repeated prompt+answer pairs even when ids differ', () => {
    const mapped = buildPracticeDifficultiesFromQuestions([
      {
        id: 'q-dup-a',
        question_text: '\\int_1^\\infty \\frac{\\ln(x)}{x^3}dx',
        solution_steps: 'Step 1: Limit\\nStep 2: Integrate',
        answer: '\\frac{1}{4}',
      },
      {
        id: 'q-dup-b',
        question_text: '\\int_1^\\infty \\frac{\\ln(x)}{x^3}dx',
        solution_steps: 'Step 1: Same prompt, different id',
        answer: '\\frac{1}{4}',
      },
    ]);

    expect(mapped).toHaveLength(1);
    expect(mapped[0].problem.id).toBe('q-dup-a');
  });

  it('detects solution-to-question mismatches', () => {
    const mapped = buildPracticeDifficultiesFromQuestions([
      {
        id: 'q-gamma',
        question_text: '\\int x^2 dx',
        solution_steps: 'Step 1: apply power rule',
        answer: '\\frac{x^3}{3}+C',
      },
    ]);

    const problem = mapped[0].problem;
    expect(hasSolutionQuestionMismatch(problem)).toBe(false);

    const tampered = {
      ...problem,
      solution: [{ ...problem.solution[0], questionId: 'wrong-question-id' }],
    };
    expect(hasSolutionQuestionMismatch(tampered)).toBe(true);
  });
});
