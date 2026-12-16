import { describe, expect, it } from 'vitest';
import { describeOutcome } from './outcome';

describe('describeOutcome', () => {
  it.each([
    [201, 'confirmed', true],
    [402, 'declined', false],
    [404, 'no-account', false],
    [502, 'failed', false],
    [503, 'failed', false],
    [504, 'unknown', false],
    [null, 'offline', false],
  ] as const)('turns %s into %s', (httpStatus, kind, clearCart) => {
    const outcome = describeOutcome({ httpStatus, body: {} });
    expect(outcome.kind).toBe(kind);
    expect(outcome.clearCart).toBe(clearCart);
  });

  it('warns against paying again when the outcome is unknown', () => {
    const outcome = describeOutcome({ httpStatus: 504, body: {} });
    expect(outcome.canRetry).toBe(false);
    expect(outcome.message).toMatch(/check your orders/);
  });
});
