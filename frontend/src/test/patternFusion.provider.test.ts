import { describe, expect, it } from 'vitest';
import {
  buildUnifiedPatternCatalog,
  getPatternFusionDiagnostics,
  getUnifiedPatternCatalog,
} from '../features/pattern-tutor/content/providers/unifiedPatternProvider';

describe('unified pattern fusion provider', () => {
  it('merges DB primary + DB batch2 + legacy patterns into a unique id catalog', () => {
    const catalog = getUnifiedPatternCatalog('calc2');

    const ids = new Set(catalog.map((pattern) => pattern.id));
    expect(catalog.length).toBe(ids.size);
    expect(ids.has('pattern_ibp_presub')).toBe(true);
    expect(ids.has('pattern_ibp_half_angle')).toBe(true);
    expect(ids.has('pattern_de_separable_grouping')).toBe(true);
  });

  it('reports full Duah mapping coverage for merged patterns', () => {
    const diagnostics = getPatternFusionDiagnostics('calc2');
    expect(diagnostics.unmappedPatternIds).toEqual([]);
  });

  it('applies precedence: DB identity/frequency over legacy when conflicts exist', () => {
    const merged = buildUnifiedPatternCatalog({
      dbPrimary: [
        {
          id: 'pattern_test',
          name: 'DB Name',
          description: 'DB description',
          canonical_form_latex: 'x',
          identification_signal: 'db-signal',
          frequency: 'Very High',
          strategy: { step_1: 'db step 1', step_2: 'db step 2' },
          exam_references: ['DB Ref'],
          related_techniques: ['db_technique'],
        },
      ],
      dbBatch2: [],
      legacy: [
        {
          id: 'pattern_test',
          name: 'Legacy Name',
          description: 'Legacy description',
          canonical_form_latex: 'y',
          identification_signal: 'legacy-signal',
          frequency: 'Low',
          strategy: { step_1: 'legacy step 1', step_2: 'legacy step 2' },
          exam_references: ['Legacy Ref'],
          related_techniques: ['legacy_technique'],
        },
      ],
      duahById: {},
    });

    expect(merged).toHaveLength(1);
    expect(merged[0]?.name).toBe('DB Name');
    expect(merged[0]?.frequency).toBe('Very High');
    expect(merged[0]?.identification_signal).toBe('db-signal');
    expect([...(merged[0]?.related_techniques ?? [])].sort()).toEqual(['db_technique', 'legacy_technique']);
  });
});
