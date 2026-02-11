import { getCourseTutorPack } from '../coursePacks';

export function getDuahTutorDataset(courseId = 'calc2') {
  return getCourseTutorPack(courseId).duah;
}

export function getDuahPatternContent(patternId: string, courseId = 'calc2') {
  return getDuahTutorDataset(courseId).patterns.find((pattern) => pattern.pattern_id === patternId);
}
