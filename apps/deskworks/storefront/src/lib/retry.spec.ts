import { describe, expect, it, vi } from 'vitest';
import { HttpError, retryWhileStarting } from './retry';

const noWait = () => Promise.resolve();

describe('retryWhileStarting', () => {
  it('returns the first answer that works', async () => {
    const call = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new HttpError('/api/products', 502))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue('catalog');

    await expect(retryWhileStarting(call, { attempts: 5, wait: noWait })).resolves.toBe('catalog');
    expect(call).toHaveBeenCalledTimes(3);
  });

  it('gives up after the last attempt and passes on the last error', async () => {
    const call = vi.fn<() => Promise<string>>().mockRejectedValue(new HttpError('/api/products', 503));

    await expect(retryWhileStarting(call, { attempts: 3, wait: noWait })).rejects.toThrow('/api/products answered 503');
    expect(call).toHaveBeenCalledTimes(3);
  });

  it('does not retry answers that will not change, like a 404', async () => {
    const call = vi.fn<() => Promise<string>>().mockRejectedValue(new HttpError('/api/products/x', 404));

    await expect(retryWhileStarting(call, { attempts: 5, wait: noWait })).rejects.toThrow('404');
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('waits longer between each attempt', async () => {
    const waits: number[] = [];
    const call = vi.fn<() => Promise<string>>().mockRejectedValue(new HttpError('/api/users', 502));

    await retryWhileStarting(call, {
      attempts: 4,
      firstDelayMs: 250,
      wait: async (ms) => {
        waits.push(ms);
      },
    }).catch(() => undefined);
    expect(waits).toEqual([250, 500, 1000]);
  });
});
