// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { activityOwnerId, onSharedActivity, shareActivity } from './activityShare.js';

describe('activity shared between tabs (owner, 2026-12-26)', () => {
  it('carries the user id and a time, nothing else', async () => {
    const other = new BroadcastChannel('linkx-activity');
    const got = new Promise((resolve) => { other.onmessage = (event) => resolve(event.data); });
    shareActivity('42', 1000);
    expect(await got).toEqual({ type: 'activity', owner: '42', at: 1000 });
    other.close();
  });

  it('hears another tab', async () => {
    const heard = new Promise((resolve) => { const leave = onSharedActivity((message) => { leave(); resolve(message); }); });
    const other = new BroadcastChannel('linkx-activity');
    other.postMessage({ type: 'activity', owner: '42', at: 5, token: 'never-read' });
    expect(await heard).toEqual({ owner: '42', at: 5 });
    other.close();
  });

  it('the id of an account', () => {
    expect(activityOwnerId({ id: 3, username: 'ana' })).toBe('3');
    expect(activityOwnerId({ client_id: 'svc' })).toBe('svc');
    expect(activityOwnerId(null)).toBe('');
  });
});
