import { describe, expect, it } from 'vitest';
import { formatDateForUi, parseUnixOrIsoTimestamp } from '../lib/dateTime';

describe('dateTime helpers', () => {
  it('parses unix-seconds timestamps correctly', () => {
    const parsed = parseUnixOrIsoTimestamp(1772200442);
    expect(parsed?.getUTCFullYear()).toBe(2026);
  });

  it('parses unix-milliseconds timestamps correctly', () => {
    const parsed = parseUnixOrIsoTimestamp(1772200442000);
    expect(parsed?.getUTCFullYear()).toBe(2026);
  });

  it('parses ISO timestamps correctly', () => {
    const parsed = parseUnixOrIsoTimestamp('2026-02-27T13:54:02.000Z');
    expect(parsed?.getUTCFullYear()).toBe(2026);
  });

  it('returns Unknown for invalid values', () => {
    expect(formatDateForUi('not-a-date')).toBe('Unknown');
  });
});
