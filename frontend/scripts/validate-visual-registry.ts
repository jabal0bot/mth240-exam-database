import { getAllVisualStates } from '../automated-tests/visual/state-registry';

const states = getAllVisualStates('full');

if (states.length === 0) {
  throw new Error('Visual registry is empty.');
}

const seenIds = new Set<string>();
const seenSequences = new Set<number>();

for (const state of states) {
  if (seenIds.has(state.capture_id)) {
    throw new Error(`Duplicate capture_id: ${state.capture_id}`);
  }
  if (seenSequences.has(state.sequence)) {
    throw new Error(`Duplicate sequence number: ${state.sequence}`);
  }
  seenIds.add(state.capture_id);
  seenSequences.add(state.sequence);
}

const suites = new Set(states.map((state) => state.suite));
const requiredSuites = [
  'auth',
  'dashboard',
  'course',
  'archive',
  'midterm-review',
  'mock-midterm-analysis',
  'pattern-workbench',
  'technique-mastery',
  'question-library',
] as const;

for (const suite of requiredSuites) {
  if (!suites.has(suite)) {
    throw new Error(`Missing suite coverage in registry: ${suite}`);
  }
}

console.log(`Visual registry valid: ${states.length} captures across ${suites.size} suites.`);
