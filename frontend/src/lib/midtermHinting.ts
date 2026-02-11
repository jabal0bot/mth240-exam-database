import { DUAH_HINT_BANK_BY_COURSE, type DuahHintEntry } from '../data/duahHintBank';
import { getSectionFromTopic } from '../types/midterm';

export interface MidtermHintableQuestion {
  readonly topic_id?: string;
  readonly topic_name?: string;
  readonly question_text?: string;
}

export interface MidtermLearningLinks {
  readonly topicAnalysisPath?: string;
  readonly patternPath?: string;
}

const getHintBank = (courseId?: string): readonly DuahHintEntry[] => {
  if (!courseId) return DUAH_HINT_BANK_BY_COURSE.calc2;
  return DUAH_HINT_BANK_BY_COURSE[courseId] || DUAH_HINT_BANK_BY_COURSE.calc2;
};

export const TOPIC_TO_PATTERN: Record<string, string> = {
  integration_by_parts: 'pattern_ibp_presub',
  trig_integrals: 'pattern_trig_reduction',
  trigonometric_substitution: 'pattern_trig_sub_complete_square',
  partial_fractions_linear: 'pattern_pfd_form_only',
  improper_integrals: 'pattern_improper_log_power',
  directly_integrable_de: 'pattern_de_hidden_linear',
  separable_de: 'pattern_de_separable_grouping',
  first_order_linear_de: 'pattern_de_hidden_linear',
};

const SECTION_FALLBACK_TOPIC: Record<string, string> = {
  '3.1': 'integration_by_parts',
  '3.2': 'trig_integrals',
  '3.3': 'trigonometric_substitution',
  '3.4': 'partial_fractions_linear',
  '3.7': 'improper_integrals',
  '4.1': 'directly_integrable_de',
  '4.2': 'separable_de',
  '4.5': 'first_order_linear_de',
};

export function resolveDuahHintEntry(courseId: string | undefined, question: MidtermHintableQuestion): DuahHintEntry | null {
  const hintBank = getHintBank(courseId);
  const topicId = question.topic_id;
  if (topicId) {
    const direct = hintBank.find((entry) => entry.topicId === topicId);
    if (direct) return direct;

    const section = getSectionFromTopic(topicId);
    if (section) {
      const viaSection = hintBank.find((entry) => entry.section === section);
      if (viaSection) return viaSection;
    }
  }

  const text = (question.question_text || '').toLowerCase();
  if (text.includes('integrating factor') || text.includes("y' +") || text.includes('dy/dx +')) {
    return hintBank.find((entry) => entry.topicId === 'first_order_linear_de') || null;
  }

  return null;
}

export function getMidtermLearningLinks(courseId: string | undefined, question: MidtermHintableQuestion): MidtermLearningLinks {
  if (!courseId) return {};

  const topicId = question.topic_id;
  const entry = resolveDuahHintEntry(courseId, question);
  const fallbackTopic = entry ? SECTION_FALLBACK_TOPIC[entry.section] : undefined;
  const linkedTopic = topicId || fallbackTopic;

  const topicAnalysisPath = linkedTopic ? `/course/${courseId}/analysis/${linkedTopic}` : undefined;

  const patternKey = linkedTopic ? TOPIC_TO_PATTERN[linkedTopic] : undefined;
  const patternPath = patternKey ? `/course/${courseId}/pattern/${patternKey}` : undefined;

  return { topicAnalysisPath, patternPath };
}
