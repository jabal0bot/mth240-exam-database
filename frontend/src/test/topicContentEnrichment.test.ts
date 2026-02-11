import { describe, expect, it } from 'vitest';
import { enrichTopicContent } from '../components/TopicBriefing/enrichTopicContent';
import type { TopicContent } from '../components/TopicBriefing/types';

describe('topic content enrichment', () => {
  it('adds inferred source metadata and manipulation hints', () => {
    const input: TopicContent = {
      topic_id: 'partial_fractions',
      meta: {
        display_name: 'Partial Fractions',
        course_context: 'Context',
        professor_methodology: 'Method',
        core_formula: '\\int f(x)dx',
        description: 'Desc',
      },
      patterns: [
        {
          id: 'case_2_repeated_linear',
          name: 'Repeated Linear',
          recognition_signal: 'signal',
          canonical_forms: ['\\frac{1}{(x-a)^2}'],
          logic: 'logic',
          worked_example: {
            title: 'Example',
            problem_latex: '\\int \\frac{1}{(x-1)^2}\\,dx',
            context_source: 'LN_05 Example',
            solution_steps: [
              {
                action: 'Step',
                latex: '-\\frac{1}{x-1}+C',
              },
            ],
          },
        },
      ],
      confidence_checklist: ['Identify the form'],
    };

    const result = enrichTopicContent(input);
    const pattern = result.patterns[0];

    expect(pattern.manipulation_hint?.reason).toBeTruthy();
    expect(pattern.worked_example?.source).toEqual({
      type: 'prof',
      lecture_ref: 'Lecture 5',
      professor_name: 'Prof. F. K. Duah',
    });
  });
});

