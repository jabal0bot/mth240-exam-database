import { getDuahPatternContent, getDuahTutorDataset } from './providers/duahProvider';
import { getSupplementalByPattern } from './providers/supplementalProvider';

export function loadPatternTutorContent(courseId: string, patternId: string) {
  const duah = getDuahPatternContent(patternId, courseId);
  const supplemental = getSupplementalByPattern(patternId, courseId);
  return { duah, supplemental };
}

export function listSupportedPatternIds(courseId = 'calc2'): string[] {
  return getDuahTutorDataset(courseId).patterns.map((pattern) => pattern.pattern_id);
}
