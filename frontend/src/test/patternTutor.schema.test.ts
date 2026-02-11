import { describe, expect, it } from 'vitest';
import { getDuahTutorDataset } from '../features/pattern-tutor/content/providers/duahProvider';
import { getSupplementalTutorDataset } from '../features/pattern-tutor/content/providers/supplementalProvider';
import { getPatternFusionDiagnostics } from '../features/pattern-tutor/content/providers/unifiedPatternProvider';

describe('Pattern Tutor dataset schema', () => {
  it('all Duah records include lecture and at least 3 decision steps with one correct option each', () => {
    const dataset = getDuahTutorDataset();

    expect(dataset.source_policy).toBe('duah-first');
    expect(dataset.patterns.length).toBeGreaterThanOrEqual(10);

    for (const pattern of dataset.patterns) {
      expect(pattern.duah_source.lecture).toMatch(/Lecture/);
      expect(pattern.decision_steps.length).toBeGreaterThanOrEqual(3);

      for (const step of pattern.decision_steps) {
        const correctCount = step.options.filter((option) => option.isCorrect).length;
        expect(correctCount).toBe(1);
      }
    }
  });

  it('all supplemental entries are non-overriding', () => {
    const supplemental = getSupplementalTutorDataset();
    expect(supplemental.source_policy).toBe('duah-first');

    for (const pattern of supplemental.patterns) {
      expect(pattern.role).toBe('supplemental_only');
      expect(pattern.override_allowed).toBe(false);
      expect(pattern.source_url).toMatch(/^https:\/\//);
    }
  });

  it('all merged DB patterns are covered by Duah mappings', () => {
    const diagnostics = getPatternFusionDiagnostics();
    expect(diagnostics.totalPatterns).toBeGreaterThanOrEqual(10);
    expect(diagnostics.unmappedPatternIds).toEqual([]);
  });
});
