import type { QuestionSource } from './types';

export interface SourceBadgeData {
  label: string;
  kind: 'midterm' | 'prof' | 'generated';
}

const DEFAULT_DUAH_NAME = 'Prof. F. K. Duah';

function parseLectureFromContext(contextSource: string): string | null {
  const lnMatch = contextSource.match(/LN[_\s-]?(\d{1,2})/i);
  if (lnMatch) {
    return `Lecture ${parseInt(lnMatch[1], 10)}`;
  }

  const lectureMatch = contextSource.match(/lecture\s*(\d{1,2})/i);
  if (lectureMatch) {
    return `Lecture ${parseInt(lectureMatch[1], 10)}`;
  }

  return null;
}

export function inferSourceFromContext(contextSource?: string): QuestionSource {
  if (!contextSource) {
    return { type: 'generated' };
  }

  if (/(midterm|winter|spring|summer|fall)\s*\d{0,4}/i.test(contextSource)) {
    return { type: 'midterm', exam_ref: contextSource };
  }

  const lectureRef = parseLectureFromContext(contextSource);
  if (lectureRef) {
    const isKim = /kim/i.test(contextSource);
    return {
      type: 'prof',
      lecture_ref: lectureRef,
      professor_name: isKim ? 'Prof. Kim' : DEFAULT_DUAH_NAME,
    };
  }

  if (/prof/i.test(contextSource)) {
    return {
      type: 'prof',
      lecture_ref: 'Lecture Notes',
      professor_name: /kim/i.test(contextSource) ? 'Prof. Kim' : DEFAULT_DUAH_NAME,
    };
  }

  return { type: 'generated' };
}

export function resolveQuestionSource(
  source?: QuestionSource,
  contextSource?: string,
): SourceBadgeData {
  const resolved = source ?? inferSourceFromContext(contextSource);

  if (resolved.type === 'midterm') {
    return {
      kind: 'midterm',
      label: resolved.exam_ref?.trim() || 'Midterm',
    };
  }

  if (resolved.type === 'prof') {
    const lecture = resolved.lecture_ref?.trim() || 'Lecture Notes';
    const professor = resolved.professor_name?.trim() || DEFAULT_DUAH_NAME;
    return {
      kind: 'prof',
      label: `${lecture} · ${professor}`,
    };
  }

  return {
    kind: 'generated',
    label: 'Practice Question',
  };
}
