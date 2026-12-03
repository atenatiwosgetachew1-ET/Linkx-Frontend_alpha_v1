import { describe, expect, it, vi } from 'vitest';
import { JOB_POLL_MISSES, pollJob } from './jobs.js';

const failing = (status) => Object.assign(new Error('no'), { status });
const done = { status: 'succeeded', results: { ok: true } };

describe('pollJob and a poll that does not get through (audit F-027)', () => {
  it('asks again after a missed poll and returns the result', async () => {
    const apiFetch = vi.fn()
      .mockRejectedValueOnce(failing(0))
      .mockRejectedValueOnce(failing(502))
      .mockResolvedValue(done);
    await expect(pollJob(apiFetch, 'j1', { intervalMs: 1 })).resolves.toBeDefined();
    expect(apiFetch).toHaveBeenCalledTimes(3);
  });

  it('gives up after too many misses in a row', async () => {
    const apiFetch = vi.fn().mockRejectedValue(failing(503));
    await expect(pollJob(apiFetch, 'j1', { intervalMs: 1 })).rejects.toThrow('no');
    expect(apiFetch).toHaveBeenCalledTimes(JOB_POLL_MISSES + 1);
  });

  it('ends at once on a refusal', async () => {
    const apiFetch = vi.fn().mockRejectedValue(failing(404));
    await expect(pollJob(apiFetch, 'j1', { intervalMs: 1 })).rejects.toThrow('no');
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
});
