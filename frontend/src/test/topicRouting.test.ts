import { describe, expect, it } from 'vitest';
import { normalizeLibrarySort, resolveTopicFilter } from '../lib/topic-routing';

describe('topic routing helpers', () => {
  it('defaults to difficulty sort when a topic filter is present', () => {
    expect(normalizeLibrarySort(null, true)).toBe('difficulty');
  });

  it('defaults to newest sort when no topic filter is present', () => {
    expect(normalizeLibrarySort(undefined, false)).toBe('newest');
  });

  it('resolves alias topic IDs against available options', () => {
    const resolved = resolveTopicFilter('trigonometric_substitution', [
      'integration_by_parts',
      'trig_substitution',
      'partial_fractions',
    ]);

    expect(resolved).toBe('trig_substitution');
  });
});

