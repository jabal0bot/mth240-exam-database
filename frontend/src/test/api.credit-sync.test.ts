import { describe, expect, it, vi } from 'vitest';
import { CREDITS_UPDATED_EVENT, publishCreditBalance } from '../lib/api';

describe('publishCreditBalance', () => {
  it('dispatches the credits-updated event when credits are valid', () => {
    const handler = vi.fn((event: Event) => {
      const custom = event as CustomEvent<{ credits: number }>;
      return custom.detail.credits;
    });
    window.addEventListener(CREDITS_UPDATED_EVENT, handler as EventListener);

    publishCreditBalance(9);

    expect(handler).toHaveBeenCalledTimes(1);
    const event = handler.mock.calls[0][0] as CustomEvent<{ credits: number }>;
    expect(event.detail.credits).toBe(9);

    window.removeEventListener(CREDITS_UPDATED_EVENT, handler as EventListener);
  });

  it('does not dispatch when credits are null or invalid', () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent');

    publishCreditBalance(null);
    publishCreditBalance(undefined);
    publishCreditBalance(Number.NaN);

    expect(dispatchSpy).not.toHaveBeenCalled();
    dispatchSpy.mockRestore();
  });
});
