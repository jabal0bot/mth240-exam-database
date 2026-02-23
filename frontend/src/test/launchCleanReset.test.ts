import { describe, expect, it } from 'vitest';
import {
  buildCleanupPlan,
  DEFAULT_PURGE_TABLES,
  DEFAULT_PRESERVE_TABLES,
} from '../../../worker/scripts/launch-clean-reset';

describe('launch-clean-reset planning', () => {
  it('keeps exactly two Muadh users and marks the rest for removal', () => {
    const users = [
      { id: 'u1', email: 'muadh.abdullah.mahmoud@example.com', name: 'Muadh Abdullah Mahmoud', is_admin: 0 },
      { id: 'u2', email: 'muadh.sambul@example.com', name: 'Muadh Sambul', is_admin: 0 },
      { id: 'u3', email: 'other@example.com', name: 'Other User', is_admin: 0 },
    ];

    const plan = buildCleanupPlan(users);

    expect(plan.retainedUsers.map((user) => user.id).sort()).toEqual(['u1', 'u2']);
    expect(plan.removedUsers.map((user) => user.id)).toEqual(['u3']);
    expect(plan.purgeTables).toEqual([...DEFAULT_PURGE_TABLES]);
    expect(plan.preserveTables).toEqual([...DEFAULT_PRESERVE_TABLES]);
  });

  it('supports explicit retain-user-id override', () => {
    const users = [
      { id: 'a', email: 'one@example.com', name: 'One', is_admin: 0 },
      { id: 'b', email: 'two@example.com', name: 'Two', is_admin: 0 },
      { id: 'c', email: 'three@example.com', name: 'Three', is_admin: 0 },
    ];

    const plan = buildCleanupPlan(users, ['a', 'c']);
    expect(plan.retainedUsers.map((user) => user.id).sort()).toEqual(['a', 'c']);
    expect(plan.removedUsers.map((user) => user.id)).toEqual(['b']);
  });

  it('aborts when retained users are not resolved to exactly two', () => {
    const users = [
      { id: 'u1', email: 'muadh.sambul@example.com', name: 'Muadh Sambul', is_admin: 0 },
      { id: 'u2', email: 'other@example.com', name: 'Other', is_admin: 0 },
    ];

    expect(() => buildCleanupPlan(users)).toThrowError('Expected exactly 2 retained users');
  });
});
