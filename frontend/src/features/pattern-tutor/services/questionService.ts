import { apiGet } from '../../../lib/api';

export interface PublicQuestion {
  id: string;
  question_text: string;
  solution_steps: string;
  answer: string;
  difficulty?: number;
  points?: number;
  techniques?: string | string[];
}

function parseTechniques(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === 'string');
  }
  if (typeof raw !== 'string' || raw.length === 0) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // ignore parse errors and continue with comma-split fallback
  }

  return raw.split(',').map((item) => item.trim()).filter(Boolean);
}

export async function getPatternPracticeQuestions(courseId: string, relatedTechniques: string[], limit = 3): Promise<PublicQuestion[]> {
  const response = await apiGet<{ questions: PublicQuestion[] }>(
    `/api/questions/public?course_id=${encodeURIComponent(courseId)}&limit=80`
  );

  const questions = response.questions ?? [];
  if (!questions.length) {
    return [];
  }

  const techniqueSet = new Set(relatedTechniques);
  const matched = questions.filter((question) => {
    if (!techniqueSet.size) {
      return true;
    }

    const techniques = parseTechniques(question.techniques);
    return techniques.some((technique) => techniqueSet.has(technique));
  });

  if (matched.length >= limit) {
    return matched.slice(0, limit);
  }

  return [...matched, ...questions.filter((question) => !matched.includes(question))].slice(0, limit);
}
