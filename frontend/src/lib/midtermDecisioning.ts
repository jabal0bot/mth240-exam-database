import { MIDTERM_DECISION_BANK_BY_COURSE, type MidtermDecisionItem } from '../data/midtermDecisionBank';
import { getSectionFromTopic } from '../types/midterm';

export interface MidtermDecisionQuestion {
  readonly topic_id?: string;
}

const getDecisionBank = (courseId?: string): readonly MidtermDecisionItem[] => {
  if (!courseId) return MIDTERM_DECISION_BANK_BY_COURSE.calc2;
  return MIDTERM_DECISION_BANK_BY_COURSE[courseId] || MIDTERM_DECISION_BANK_BY_COURSE.calc2;
};

export function resolveDecisionItem(courseId: string | undefined, question: MidtermDecisionQuestion): MidtermDecisionItem | null {
  const decisionBank = getDecisionBank(courseId);
  const topicId = question.topic_id;
  if (topicId) {
    const direct = decisionBank.find((entry) => entry.topicId === topicId);
    if (direct) return direct;

    const section = getSectionFromTopic(topicId);
    if (section) {
      const sectionMatch = decisionBank.find((entry) => entry.section === section);
      if (sectionMatch) return sectionMatch;
    }
  }

  return null;
}
