#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export interface MockMidtermQuestionRow {
  exam: string;
  question_num: string;
  text: string;
  solution: string;
  answer: string;
  section: string;
  topic: string;
  techniques?: string[];
  points: number;
  difficulty: string | number;
  tricky?: boolean;
  minutes?: number;
}

interface ParsedArgs {
  dbName: string;
  remote: boolean;
  dryRun: boolean;
  execute: boolean;
  inputPath: string;
}

interface NormalizedTopic {
  id: string;
  name: string;
  slug: string;
  section: string;
  category: string;
  difficulty: number;
}

const DEFAULT_INPUT_PATH = '/Users/muadhsambul/exam-prep-platform/Exam database/mock_midterm_ece_questions_premium.json';
const MOCK_EXAM_ID = '2026_winter_mock_midterm_ece';
const MOCK_EXAM_TYPE = 'Mock Midterm';
const MOCK_EXAM_YEAR = 2026;
const MOCK_SEMESTER = 'Winter';
const MOCK_EXAM_DATE_TS = 1770768000;

const SECTION_MAP: Record<string, string> = {
  'trig integrals': '3.2',
  'ibp (concept)': '3.1',
  'trig substitution': '3.3',
  'partial fractions': '3.4',
  'algebra': '3.4',
  'integration by parts': '3.1',
  'applications of integration': '3.7',
  'improper integrals': '3.7',
  'differential equations': '4.2',
  'integration by parts / exponential-trig': '3.1',
  'exponential-trig integrals': '3.1',
};

function parseArgs(argv: string[]): ParsedArgs {
  const dbNameArg = argv.find((entry) => entry.startsWith('--db='));
  const inputArg = argv.find((entry) => entry.startsWith('--input='));
  const execute = argv.includes('--execute');

  return {
    dbName: dbNameArg ? dbNameArg.slice('--db='.length) : 'testament-db',
    remote: argv.includes('--remote'),
    dryRun: argv.includes('--dry-run') || !execute,
    execute,
    inputPath: inputArg ? inputArg.slice('--input='.length) : DEFAULT_INPUT_PATH,
  };
}

function sqlEscape(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function normalizeDifficulty(raw: string | number): number {
  if (typeof raw === 'number') {
    const bounded = Math.round(raw);
    return Math.max(1, Math.min(5, bounded));
  }

  const normalized = String(raw).trim().toLowerCase();
  if (normalized === 'easy') return 2;
  if (normalized === 'medium') return 3;
  if (normalized === 'hard') return 4;
  if (normalized === 'very hard') return 5;

  const parsed = Number(normalized);
  if (Number.isFinite(parsed)) return Math.max(1, Math.min(5, Math.round(parsed)));
  return 3;
}

function normalizeSectionLabel(rawSection: string): string {
  const key = rawSection.trim().toLowerCase();
  return SECTION_MAP[key] ?? '3.7';
}

function toTopicId(rawTopic: string): string {
  const normalized = rawTopic
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[\/+]/g, '_')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_{2,}/g, '_');

  return normalized.length > 0 ? normalized : 'mock_midterm_topic';
}

function toTopicName(rawTopic: string): string {
  const cleaned = rawTopic
    .replace(/[_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Mock Midterm Topic';
  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function toTopicCategory(section: string): string {
  return section.startsWith('4.') ? 'differential_equations' : 'integration';
}

function toQuestionToken(questionNum: string): string {
  const trimmed = questionNum.trim();
  if (/^\d+$/.test(trimmed)) {
    return trimmed.padStart(2, '0');
  }

  const bonusMatch = trimmed.match(/^bonus\s*(\d+)$/i);
  if (bonusMatch) {
    return `bonus_${bonusMatch[1].padStart(2, '0')}`;
  }

  return trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'unknown';
}

export function normalizeMockMidtermRows(rows: MockMidtermQuestionRow[]) {
  const seenIds = new Set<string>();
  const topics = new Map<string, NormalizedTopic>();

  const normalizedQuestions = rows.map((row, index) => {
    const sourceSectionLabel = row.section?.trim() || 'Unknown';
    const sourceTopicLabel = row.topic?.trim() || 'Unknown';
    const sourceDifficultyLabel = String(row.difficulty ?? 'Medium').trim();

    const section = normalizeSectionLabel(sourceSectionLabel);
    const topicId = toTopicId(sourceTopicLabel);
    const topicName = toTopicName(sourceTopicLabel);
    const topicSlug = topicId.replace(/_/g, '-');
    const difficulty = normalizeDifficulty(row.difficulty);

    if (!topics.has(topicId)) {
      topics.set(topicId, {
        id: topicId,
        name: topicName,
        slug: topicSlug,
        section,
        category: toTopicCategory(section),
        difficulty,
      });
    }

    const token = toQuestionToken(row.question_num || String(index + 1));
    let questionId = `q_${MOCK_EXAM_ID}_${token}`;
    let deDupeCounter = 2;
    while (seenIds.has(questionId)) {
      questionId = `q_${MOCK_EXAM_ID}_${token}_${deDupeCounter}`;
      deDupeCounter += 1;
    }
    seenIds.add(questionId);

    return {
      id: questionId,
      examId: MOCK_EXAM_ID,
      courseId: 'calc2',
      questionNumber: row.question_num,
      questionText: row.text,
      solutionSteps: row.solution,
      answer: row.answer,
      topicId,
      section,
      techniques: Array.isArray(row.techniques) ? row.techniques : [],
      points: Number(row.points) || 0,
      difficulty,
      isTricky: row.tricky ? 1 : 0,
      estimatedTime: Number(row.minutes) || 10,
      sourceExamYear: MOCK_EXAM_YEAR,
      sourceExamType: MOCK_EXAM_TYPE,
      sourcePoints: Number(row.points) || 0,
      sourceType: 'exam_archive',
      sourceSectionLabel,
      sourceTopicLabel,
      sourceDifficultyLabel,
    };
  });

  return {
    topics: Array.from(topics.values()),
    questions: normalizedQuestions,
  };
}

function runWrangler(dbName: string, args: string[]): string {
  return execFileSync('npx', ['wrangler', 'd1', 'execute', dbName, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function preflight(dbName: string, remote: boolean): void {
  const args = ['--command', 'SELECT 1 as ok'];
  if (remote) args.push('--remote');
  runWrangler(dbName, args);
}

function buildSql(topics: NormalizedTopic[], questions: ReturnType<typeof normalizeMockMidtermRows>['questions']): string {
  const statements: string[] = [];

  statements.push('BEGIN TRANSACTION;');

  statements.push(`
INSERT INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed)
VALUES (${sqlEscape(MOCK_EXAM_ID)}, 'calc2', 'MTH240', ${MOCK_EXAM_YEAR}, ${sqlEscape(MOCK_SEMESTER)}, ${sqlEscape(MOCK_EXAM_TYPE)}, 100, ${MOCK_EXAM_DATE_TS}, 'hard', 1)
ON CONFLICT(id) DO UPDATE SET
  course_id = excluded.course_id,
  course_code = excluded.course_code,
  year = excluded.year,
  semester = excluded.semester,
  exam_type = excluded.exam_type,
  total_points = excluded.total_points,
  exam_date = excluded.exam_date,
  difficulty_label = excluded.difficulty_label,
  processed = excluded.processed;
`.trim());

  for (const topic of topics) {
    statements.push(`
INSERT INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
VALUES (
  ${sqlEscape(topic.id)},
  'calc2',
  ${sqlEscape(topic.name)},
  ${sqlEscape(topic.slug)},
  ${sqlEscape(topic.category)},
  ${topic.difficulty},
  ${sqlEscape(topic.section)},
  1
)
ON CONFLICT(id) DO UPDATE SET
  course_id = excluded.course_id,
  name = excluded.name,
  slug = excluded.slug,
  category = excluded.category,
  difficulty = excluded.difficulty,
  section = excluded.section;
`.trim());
  }

  for (const question of questions) {
    statements.push(`
INSERT INTO exam_questions (
  id,
  exam_id,
  course_id,
  question_number,
  question_text,
  solution_steps,
  answer,
  topic_id,
  section,
  source_section_label,
  source_topic_label,
  source_difficulty_label,
  techniques,
  points,
  difficulty,
  is_tricky,
  estimated_time,
  has_subparts,
  subparts_json,
  canonical_form,
  similar_to_exams,
  source_exam_year,
  source_exam_type,
  source_points,
  source_type,
  is_generated
) VALUES (
  ${sqlEscape(question.id)},
  ${sqlEscape(question.examId)},
  'calc2',
  ${sqlEscape(question.questionNumber)},
  ${sqlEscape(question.questionText)},
  ${sqlEscape(question.solutionSteps)},
  ${sqlEscape(question.answer)},
  ${sqlEscape(question.topicId)},
  ${sqlEscape(question.section)},
  ${sqlEscape(question.sourceSectionLabel)},
  ${sqlEscape(question.sourceTopicLabel)},
  ${sqlEscape(question.sourceDifficultyLabel)},
  ${sqlEscape(JSON.stringify(question.techniques))},
  ${question.points},
  ${question.difficulty},
  ${question.isTricky},
  ${question.estimatedTime},
  0,
  NULL,
  '',
  '[]',
  ${question.sourceExamYear},
  ${sqlEscape(question.sourceExamType)},
  ${question.sourcePoints},
  ${sqlEscape(question.sourceType)},
  0
)
ON CONFLICT(id) DO UPDATE SET
  exam_id = excluded.exam_id,
  course_id = excluded.course_id,
  question_number = excluded.question_number,
  question_text = excluded.question_text,
  solution_steps = excluded.solution_steps,
  answer = excluded.answer,
  topic_id = excluded.topic_id,
  section = excluded.section,
  source_section_label = excluded.source_section_label,
  source_topic_label = excluded.source_topic_label,
  source_difficulty_label = excluded.source_difficulty_label,
  techniques = excluded.techniques,
  points = excluded.points,
  difficulty = excluded.difficulty,
  is_tricky = excluded.is_tricky,
  estimated_time = excluded.estimated_time,
  source_exam_year = excluded.source_exam_year,
  source_exam_type = excluded.source_exam_type,
  source_points = excluded.source_points,
  source_type = excluded.source_type,
  is_generated = excluded.is_generated;
`.trim());
  }

  statements.push('COMMIT;');
  return `${statements.join('\n\n')}\n`;
}

function printSummary(inputPath: string, topics: NormalizedTopic[], questions: ReturnType<typeof normalizeMockMidtermRows>['questions']): void {
  console.log(`Input: ${inputPath}`);
  console.log(`Exam: ${MOCK_EXAM_ID} (${MOCK_SEMESTER} ${MOCK_EXAM_YEAR} ${MOCK_EXAM_TYPE})`);
  console.log(`Topics: ${topics.length}`);
  console.log(`Questions: ${questions.length}`);
  console.log(`Bonus questions: ${questions.filter((q) => q.questionNumber.toLowerCase().includes('bonus')).length}`);

  const sectionCounts = new Map<string, number>();
  for (const question of questions) {
    sectionCounts.set(question.section, (sectionCounts.get(question.section) ?? 0) + 1);
  }

  console.log('Section distribution:');
  for (const [section, count] of Array.from(sectionCounts.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`- ${section}: ${count}`);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const raw = JSON.parse(readFileSync(args.inputPath, 'utf8')) as MockMidtermQuestionRow[];
  const { topics, questions } = normalizeMockMidtermRows(raw);

  printSummary(args.inputPath, topics, questions);

  if (args.dryRun || !args.execute) {
    console.log('Dry run complete. Re-run with --execute to apply changes.');
    return;
  }

  preflight(args.dbName, args.remote);

  const sql = buildSql(topics, questions);
  const tempDir = mkdtempSync(join(tmpdir(), 'mock-midterm-import-'));
  const sqlFilePath = join(tempDir, 'import-mock-midterm-2026.sql');
  writeFileSync(sqlFilePath, sql, 'utf8');

  try {
    const wranglerArgs = ['--file', sqlFilePath];
    if (args.remote) wranglerArgs.push('--remote');
    runWrangler(args.dbName, wranglerArgs);
    console.log('Import completed successfully.');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
