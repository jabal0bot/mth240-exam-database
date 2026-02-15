import { describe, expect, it } from 'vitest';
import cyclicContent from '../data/techniques/technique-cyclic_integration.json';
import { buildTechniqueCoverageMap, transformContentToNewFormat } from '../pages/course/TechniqueMastery';
import { getMissingCoverage, hasClearNextAction } from '../features/technique-mastery/qualityGate';
import type { TechniqueContent } from '../types/technique';

describe('technique mastery quality gate', () => {
  const content = cyclicContent as unknown as TechniqueContent;

  it('maps all required content groups to explicit UI locations', () => {
    const coverage = buildTechniqueCoverageMap(content);
    const missing = getMissingCoverage(coverage);
    expect(missing).toEqual([]);
  });

  it('transforms recognition copy into complete teaching sentences', () => {
    const transformed = transformContentToNewFormat(content);
    expect(transformed.flashcards[0]?.front).toMatch(/Look for an integrand/i);
    expect(transformed.flashcards[0]?.front).toMatch(/Example:/i);
  });

  it('requires an explicit next-action sentence in phase contracts', () => {
    expect(hasClearNextAction('Select matching integrals, then press Check Answers to continue.')).toBe(true);
    expect(hasClearNextAction('Continue')).toBe(false);
  });
});
