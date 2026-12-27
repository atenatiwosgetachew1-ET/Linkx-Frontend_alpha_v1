import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from './apiClient.js';

// reports-C gap 5 (2026-12-25): a caller that says a 403 itself still lets
// the session check for a dead sign-in (B-54), quietly.
describe('apiClient: a refused request (403)', () => {
  const realFetch = globalThis.fetch;
  afterEach(() => { globalThis.fetch = realFetch; });
  const answer = (body) => { globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 403 })); };

  it('tells the session, which may give its general notice', async () => {
    answer({ message: 'forbidden' });
    const onForbidden = vi.fn();
    await expect(createApiClient({ baseUrl: '/b', getToken: () => 't', onForbidden })('/x')).rejects.toMatchObject({ status: 403 });
    expect(onForbidden).toHaveBeenCalledWith(expect.anything(), expect.not.objectContaining({ quiet: true }));
  });

  it('with suppressForbiddenHandler, or a coded refusal, still tells it, marked quiet', async () => {
    const onForbidden = vi.fn();
    const apiFetch = createApiClient({ baseUrl: '/b', getToken: () => 't', onForbidden });
    answer({ message: 'forbidden' });
    await expect(apiFetch('/x', { suppressForbiddenHandler: true })).rejects.toMatchObject({ status: 403 });
    answer({ message: 'forbidden', code: 'forbidden', permission: 'graph:create' });
    await expect(apiFetch('/y')).rejects.toMatchObject({ status: 403 });
    expect(onForbidden).toHaveBeenCalledTimes(2);
    expect(onForbidden.mock.calls.every(([, meta]) => meta.quiet === true && meta.sentToken === 't')).toBe(true);
  });
});
