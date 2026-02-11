import { getCourseTutorPack } from '../coursePacks';

export function getSupplementalTutorDataset(courseId = 'calc2') {
  return getCourseTutorPack(courseId).supplemental;
}

export function getSupplementalByPattern(patternId: string, courseId = 'calc2') {
  return getSupplementalTutorDataset(courseId).patterns.find((pattern) => pattern.pattern_id === patternId);
}
