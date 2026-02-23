#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

export interface UserCandidate {
  id: string;
  email: string;
  name: string | null;
  is_admin?: number;
}

export interface CleanupPlan {
  retainedUsers: UserCandidate[];
  removedUsers: UserCandidate[];
  candidateUsers: UserCandidate[];
  purgeTables: string[];
  preserveTables: string[];
}

export const DEFAULT_PURGE_TABLES = [
  'sessions',
  'feature_usage',
  'user_midterms',
  'user_technique_mastery',
  'credit_transactions',
  'referrals',
  'contact_submissions',
  'signup_verification_codes',
  'password_reset_tokens',
  'password_change_codes',
  'login_rate_limits',
] as const;

export const DEFAULT_PRESERVE_TABLES = [
  'courses',
  'topics',
  'exams',
  'exam_questions',
  'practice_questions',
  'conceptual_questions',
  'question_patterns',
  'pattern_workbench_patterns',
] as const;

export const DEFAULT_RETAIN_NAMES = [
  'muadh abdullah mahmoud',
  'muadh sambul',
] as const;

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

export function resolveRetainedUsers(
  users: UserCandidate[],
  retainUserIds: string[] = []
): { retainedUsers: UserCandidate[]; candidateUsers: UserCandidate[] } {
  const normalizedIdSet = new Set(retainUserIds.map((entry) => entry.trim()).filter(Boolean));

  if (normalizedIdSet.size > 0) {
    const retained = users.filter((user) => normalizedIdSet.has(user.id));
    return {
      retainedUsers: retained,
      candidateUsers: users,
    };
  }

  const retained = users.filter((user) => {
    const normalizedName = normalizeText(user.name);
    const normalizedEmail = normalizeText(user.email);
    return DEFAULT_RETAIN_NAMES.some((targetName) => {
      if (normalizedName === targetName) return true;
      const noSpaceName = targetName.replace(/\s+/g, '');
      return normalizedEmail.includes(noSpaceName) || normalizedEmail.includes(targetName.replace(/\s+/g, '.'));
    });
  });

  if (retained.length === 2) {
    return {
      retainedUsers: retained,
      candidateUsers: users,
    };
  }

  const keywordFallback = users.filter((user) => {
    const normalizedEmail = normalizeText(user.email);
    return normalizedEmail.includes('muadh') || normalizedEmail.includes('abdullah');
  });

  if (keywordFallback.length === 2) {
    return {
      retainedUsers: keywordFallback,
      candidateUsers: users,
    };
  }

  return {
    retainedUsers: retained,
    candidateUsers: users,
  };
}

export function buildCleanupPlan(
  users: UserCandidate[],
  retainUserIds: string[] = []
): CleanupPlan {
  const { retainedUsers, candidateUsers } = resolveRetainedUsers(users, retainUserIds);

  if (retainedUsers.length !== 2) {
    throw new Error(
      `Expected exactly 2 retained users but resolved ${retainedUsers.length}. Use --retain-user-id to override.`
    );
  }

  const retainedIds = new Set(retainedUsers.map((user) => user.id));
  const removedUsers = users.filter((user) => !retainedIds.has(user.id));

  return {
    retainedUsers,
    removedUsers,
    candidateUsers,
    purgeTables: [...DEFAULT_PURGE_TABLES],
    preserveTables: [...DEFAULT_PRESERVE_TABLES],
  };
}

function parseArgs(argv: string[]) {
  const dryRun = argv.includes('--dry-run') || !argv.includes('--execute');
  const execute = argv.includes('--execute');
  const remote = argv.includes('--remote');

  const dbNameArg = argv.find((entry) => entry.startsWith('--db='));
  const dbName = dbNameArg ? dbNameArg.slice('--db='.length) : 'testament-db';

  const retainUserIds = argv
    .filter((entry) => entry.startsWith('--retain-user-id='))
    .map((entry) => entry.slice('--retain-user-id='.length))
    .filter(Boolean);

  return {
    dryRun,
    execute,
    remote,
    dbName,
    retainUserIds,
  };
}

function runWranglerJson(dbName: string, commandSql: string, remote: boolean) {
  const args = ['wrangler', 'd1', 'execute', dbName, '--json', '--command', commandSql];
  if (remote) args.push('--remote');

  const output = execFileSync('npx', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const parsed = JSON.parse(output) as unknown;
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed[0] as Record<string, unknown>;
  }
  return parsed as Record<string, unknown>;
}

function extractRows<T>(result: Record<string, unknown>): T[] {
  const rows = (result.results as T[] | undefined) ?? [];
  return Array.isArray(rows) ? rows : [];
}

function preflightD1Auth(dbName: string, remote: boolean) {
  runWranglerJson(dbName, 'SELECT 1 as ok', remote);
}

function printPlan(plan: CleanupPlan) {
  console.log('Retained users:');
  for (const user of plan.retainedUsers) {
    console.log(`- ${user.id} | ${user.email} | ${user.name ?? 'no-name'}`);
  }
  console.log('');

  console.log('Users to remove:');
  if (plan.removedUsers.length === 0) {
    console.log('- none');
  } else {
    for (const user of plan.removedUsers) {
      console.log(`- ${user.id} | ${user.email} | ${user.name ?? 'no-name'}`);
    }
  }
  console.log('');

  console.log(`Purge tables (${plan.purgeTables.length}): ${plan.purgeTables.join(', ')}`);
  console.log(`Preserve tables (${plan.preserveTables.length}): ${plan.preserveTables.join(', ')}`);
}

function deleteRows(dbName: string, tableName: string, remote: boolean) {
  runWranglerJson(dbName, `DELETE FROM ${tableName}`, remote);
}

function executeCleanup(dbName: string, remote: boolean, plan: CleanupPlan) {
  const retainedIds = plan.retainedUsers.map((user) => user.id);

  for (const userId of retainedIds) {
    runWranglerJson(dbName, `UPDATE users SET is_admin = 1 WHERE id = '${userId.replace(/'/g, "''")}'`, remote);
  }

  const quotedRetainedIds = retainedIds.map((id) => `'${id.replace(/'/g, "''")}'`).join(', ');
  runWranglerJson(dbName, `DELETE FROM users WHERE id NOT IN (${quotedRetainedIds})`, remote);

  for (const tableName of plan.purgeTables) {
    deleteRows(dbName, tableName, remote);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  try {
    preflightD1Auth(args.dbName, args.remote);
  } catch (error) {
    console.error('T0 preflight failed: D1 auth or access is not available.');
    console.error(error);
    process.exit(1);
  }

  const userResult = runWranglerJson(
    args.dbName,
    'SELECT id, email, name, is_admin FROM users ORDER BY created_at ASC',
    args.remote
  );
  const users = extractRows<UserCandidate>(userResult);

  let plan: CleanupPlan;
  try {
    plan = buildCleanupPlan(users, args.retainUserIds);
  } catch (error) {
    console.error('Unable to build cleanup plan. Candidate users for manual override:');
    for (const user of users) {
      console.error(`- ${user.id} | ${user.email} | ${user.name ?? 'no-name'}`);
    }
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
    return;
  }

  printPlan(plan);

  if (args.dryRun || !args.execute) {
    console.log('Dry run complete. Re-run with --execute to apply changes.');
    return;
  }

  executeCleanup(args.dbName, args.remote, plan);
  console.log('Launch cleanup completed successfully.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void main();
}
