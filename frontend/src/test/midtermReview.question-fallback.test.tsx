import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import QuizQuestion from '../components/MidtermReview/QuizQuestion';
import WorkedExampleCycler from '../components/MidtermReview/WorkedExampleCycler';
import type { ActivityQuizQuestion, WorkedExample } from '../types/midtermReview';

describe('midterm review question fallback rendering', () => {
  it('shows explicit fallback when quiz question stem fields are missing', () => {
    const question: ActivityQuizQuestion = {
      id: 'q-fallback',
      activity: 1,
      questionType: 'Multiple Choice',
      prompt: '',
      promptLatex: '',
      options: [
        { label: 'A', latex: '1' },
        { label: 'B', latex: '2' },
      ],
      correctOption: 'A',
      solutionSteps: [{ step: 1, latex: '1', explanation: 'Because.' }],
      finalAnswerLatex: '1',
    };

    render(
      <QuizQuestion
        question={question}
        selectedOption={null}
        hasSubmitted={false}
        onSelectOption={() => {}}
        onSubmit={() => {}}
        onNext={() => {}}
        onResetQuestion={() => {}}
        isLastQuestion={false}
        questionNumber={1}
      />
    );

    expect(screen.getAllByText('Not available').length).toBeGreaterThan(0);
  });

  it('renders title context when worked-example question latex is missing', () => {
    const example: WorkedExample = {
      id: 'we-fallback',
      activityNumber: 99,
      title: 'Mock Midterm ECE - Question 99',
      topics: ['Mock'],
      questionLatex: '',
      educationalNotes: {
        conceptDemonstrated: 'Concept',
        keyInsight: 'Insight',
        commonMisconception: 'Misconception',
        professorEmphasis: 'Emphasis',
      },
      solutionStrategy: 'Strategy',
      steps: [
        {
          stepNumber: 1,
          action: 'Step',
          latex: 'x+1',
          explanation: 'Step explanation',
          keyConcept: 'Key concept',
          watchOutFor: 'Watch out',
        },
      ],
      finalAnswerLatex: 'x+1',
      commonPitfalls: ['Pitfall'],
      professorSolution: 'Professor note',
      tricksToMakeItFaster: ['Tip'],
    };

    render(<WorkedExampleCycler example={example} activityNumber={99} />);

    expect(screen.getByText(/Mock Midterm ECE - Question 99/i)).toBeInTheDocument();
    expect(screen.getAllByText('Not available').length).toBeGreaterThan(0);
  });
});
