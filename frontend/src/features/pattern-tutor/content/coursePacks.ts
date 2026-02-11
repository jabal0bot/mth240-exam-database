import type { PatternTutorDataset, SupplementalDataset } from '../types';
import duahJson from './duah/patternTutor.duah.json';
import supplementalJson from './supplemental/patternTutor.supplemental.json';

type CourseTutorPack = {
  duah: PatternTutorDataset;
  supplemental: SupplementalDataset;
};

const calc2Pack: CourseTutorPack = {
  duah: duahJson as PatternTutorDataset,
  supplemental: supplementalJson as SupplementalDataset,
};

const FALLBACK_COURSE_ID = 'calc2';

const packs: Record<string, CourseTutorPack> = {
  calc2: calc2Pack,
};

export function getCourseTutorPack(courseId: string): CourseTutorPack {
  return packs[courseId] || packs[FALLBACK_COURSE_ID];
}
