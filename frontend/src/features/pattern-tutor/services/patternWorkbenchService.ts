import { apiGet } from '../../../lib/api';
import type { Pattern } from '../../../types/pattern';

type PatternCatalogResponse = {
  patterns: Pattern[];
};

type PatternResponse = {
  pattern: Pattern;
};

export async function fetchPatternWorkbenchCatalog(courseId: string): Promise<Pattern[]> {
  try {
    const response = await apiGet<PatternCatalogResponse>(
      `/api/pattern-workbench/patterns?course_id=${encodeURIComponent(courseId)}`
    );
    return response.patterns ?? [];
  } catch {
    return [];
  }
}

export async function fetchPatternWorkbenchPattern(courseId: string, patternId: string): Promise<Pattern | null> {
  try {
    const response = await apiGet<PatternResponse>(
      `/api/pattern-workbench/patterns/${encodeURIComponent(patternId)}?course_id=${encodeURIComponent(courseId)}`
    );
    return response.pattern ?? null;
  } catch {
    return null;
  }
}
