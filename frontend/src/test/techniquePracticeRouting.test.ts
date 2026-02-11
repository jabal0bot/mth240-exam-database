import { describe, expect, it } from 'vitest';
import { buildTechniquePracticeRoute, mapTechniqueToTopicId } from '../data/techniques/routing';

describe('technique practice routing', () => {
  it('maps a technique to its topic filter', () => {
    expect(mapTechniqueToTopicId('completing_the_square')).toBe('trig_substitution');
  });

  it('builds a practice route with library mode and topic sort defaults', () => {
    const route = buildTechniquePracticeRoute('calc2', 'integration_by_parts');
    expect(route).toBe('/course/calc2/practice?topic=integration_by_parts&sort=difficulty&mode=library');
  });
});

