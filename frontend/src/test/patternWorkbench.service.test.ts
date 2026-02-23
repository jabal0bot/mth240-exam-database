import { describe, expect, it, vi } from 'vitest';
import type { Pattern } from '../types/pattern';

vi.mock('../lib/api', () => ({
  apiGet: vi.fn(),
}));

import { apiGet } from '../lib/api';
import { fetchPatternWorkbenchPattern } from '../features/pattern-tutor/services/patternWorkbenchService';

describe('pattern workbench service', () => {
  it('loads pattern by id with full workbench payload', async () => {
    const mockPattern: Pattern = {
      id: 'pattern_ibp_presub',
      name: 'Test Pattern',
      description: 'desc',
      canonical_form_latex: '\\int x\\,dx',
      identification_signal: 'signal',
      frequency: 'High',
      strategy: { step_1: 's1', step_2: 's2' },
      exam_references: [],
      workbench: {
        phase_1_recognition: {
          purpose: 'recognition purpose',
        },
      },
      variant_drills: [{ id: 'drill-1' }],
    };

    vi.mocked(apiGet).mockResolvedValue({ pattern: mockPattern });

    const result = await fetchPatternWorkbenchPattern('calc2', 'pattern_ibp_presub');

    expect(result?.id).toBe('pattern_ibp_presub');
    expect(result?.workbench?.phase_1_recognition?.purpose).toBe('recognition purpose');
    expect(result?.variant_drills?.[0]?.id).toBe('drill-1');
  });
});
