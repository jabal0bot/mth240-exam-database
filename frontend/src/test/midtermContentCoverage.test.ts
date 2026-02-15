import { describe, expect, it } from 'vitest';
import lecture from '../data/midtermReviewLecture.json';
import quizzes from '../data/midtermReviewQuizzes.json';
import {
  MIDTERM_CONTENT_COVERAGE_MAP,
  REQUIRED_MIDTERM_BLOCK_PATHS,
} from '../data/midtermContentCoverageMap';

const hasPath = (root: unknown, path: string): boolean => {
  const tokens = path.split('.');

  const walk = (value: unknown, index: number): boolean => {
    if (index >= tokens.length) {
      return value !== undefined && value !== null;
    }

    const token = tokens[index];
    if (token.endsWith('[]')) {
      const key = token.slice(0, -2);
      if (!value || typeof value !== 'object' || !(key in value)) return false;
      const arrayValue = (value as Record<string, unknown>)[key];
      if (!Array.isArray(arrayValue) || arrayValue.length === 0) return false;
      return arrayValue.some((item) => walk(item, index + 1));
    }

    if (!value || typeof value !== 'object' || !(token in value)) return false;
    return walk((value as Record<string, unknown>)[token], index + 1);
  };

  return walk(root, 0);
};

describe('Midterm content coverage mapping validator', () => {
  const combinedData = {
    ...lecture,
    ...quizzes,
  };

  it('maps every required JSON block to a route and labeled access pattern', () => {
    const mappedPaths = new Set(MIDTERM_CONTENT_COVERAGE_MAP.map((entry) => entry.path));

    REQUIRED_MIDTERM_BLOCK_PATHS.forEach((requiredPath) => {
      expect(mappedPaths.has(requiredPath)).toBe(true);
    });
  });

  it('validates each mapped path exists in source JSONs', () => {
    MIDTERM_CONTENT_COVERAGE_MAP.forEach((entry) => {
      expect(hasPath(combinedData, entry.path)).toBe(true);
    });
  });

  it('enforces complete route/component/access metadata for each mapping', () => {
    MIDTERM_CONTENT_COVERAGE_MAP.forEach((entry) => {
      expect(entry.route.trim().length).toBeGreaterThan(0);
      expect(entry.component.trim().length).toBeGreaterThan(0);
      expect(entry.accessLabel.trim().length).toBeGreaterThan(0);
      expect(entry.visibility === 'default' || entry.visibility === 'toggle').toBe(true);
    });
  });
});
