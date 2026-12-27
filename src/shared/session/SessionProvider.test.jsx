// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

const notify = vi.fn();
vi.mock('../notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify }) }));
vi.mock('../socket/createSocket.js', () => ({
  createBackendSocket: () => ({ on: vi.fn(), off: vi.fn(), emit: vi.fn(), disconnect: vi.fn(), connected: true, id: 'sock' }),
  waitForSocketId: async () => 'sock',
}));

import { SessionProvider } from './SessionProvider.jsx';
import { useSession } from './useSession.js';

const jwt = (name, seconds = 3600, sub = '1') => `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds, sub, name }))}.s${name}`;
const answer = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), text: async () => JSON.stringify(body) });

let inits;
let nextSession;
let seen;
let current;
let sent;
let initAnswer;
function Probe() {
  const session = useSession();
  current = session;
  seen.push(session.isSessionReady);
  return <p>{session.isSessionReady ? `ready:${session.mainSessionId}` : 'waiting'}|{session.sessionError}</p>;
}
const onSignInEnded = vi.fn();
const element = (token) => <SessionProvider apiUrl="http://s" token={token} onSignInEnded={onSignInEnded}><Probe /></SessionProvider>;

beforeEach(() => {
  localStorage.clear();
  notify.mockClear();
  onSignInEnded.mockClear();
  inits = [];
  sent = [];
  initAnswer = {};
  seen = [];
  nextSession = '961376';
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    sent.push([String(url).replace('http://s', ''), body]);
    if (String(url).endsWith('/init')) {
      inits.push(body.existing_session);
      return answer({ results: { session_id: nextSession, reused_existing_session: body.existing_session === nextSession, configuration: { active_domain: 'bank' }, ...initAnswer } });
    }
    if (String(url).endsWith('/dead')) return answer({ code: 'token_expired', message: 'unauthorized' }, 401);
    if (String(url).endsWith('/ended')) return answer({ code: 'session_ended', reason: 'signed_out', session_id: body.session_id }, 409);
    return answer({ results: {} });
  });
});
afterEach(cleanup);

describe('the main session across a token renewal', () => {
  it('a renewed token of the same user goes on in the confirmed session, which stays ready', async () => {
    const view = render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    // Another tab signed out meanwhile: the stored id is gone.
    localStorage.removeItem('session');
    seen = [];
    view.rerender(element(jwt('b')));
    await waitFor(() => expect(inits).toHaveLength(2));
    expect(inits[1]).toBe('961376');
    expect(seen.every(Boolean)).toBe(true);
    expect(notify).not.toHaveBeenCalled();
  });

  it('another user waits for a session of their own', async () => {
    const view = render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    localStorage.removeItem('session');
    nextSession = '222';
    seen = [];
    view.rerender(element(jwt('other', 3600, '2')));
    await screen.findByText('ready:222|');
    expect(inits[1]).toBeNull();
    expect(seen).toContain(false);
    expect(notify).not.toHaveBeenCalled();
  });

  it('says so when the Service goes on with another session than the one in use', async () => {
    const view = render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    nextSession = '585532';
    view.rerender(element(jwt('b')));
    await screen.findByText('ready:585532|');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'New session', level: 'warning' }));
  });

  it('never asks for a session with a token past its time', async () => {
    render(element(jwt('dead', -60)));
    await waitFor(() => expect(onSignInEnded).toHaveBeenCalledTimes(1));
    expect(inits).toHaveLength(0);
    expect(localStorage.getItem('session')).toBeNull();
  });
});

describe('aligned to the Service’s answer (B-54)', () => {
  const of = (path) => sent.filter(([url]) => url === path).map(([, body]) => body);

  it('/init carries this browser’s id, the same one every time', async () => {
    const view = render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    view.rerender(element(jwt('b')));
    await waitFor(() => expect(of('/init')).toHaveLength(2));
    const ids = of('/init').map((body) => body.client_id);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_.:-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
    expect(localStorage.getItem('linkx_client_id')).toBe(ids[0]);
  });

  it('lock, unlock, sign-out and idle time-out name this browser’s session', async () => {
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    current.lockBackendSession();
    await current.unlockBackendSession();
    await current.notifyBackendLogout('user_logout');
    await current.notifyIdleTimeout();
    await waitFor(() => expect(of('/auth/lock')).toHaveLength(1));
    ['/auth/lock', '/auth/unlock', '/auth/logout', '/auth/idle-timeout'].forEach((path) => {
      expect(of(path)).toEqual([expect.objectContaining({ session_id: '961376' })]);
    });
    expect(current.hasOwnSession()).toBe(true);
  });

  it('says why a stored session was not continued, and what the new one has of it', async () => {
    localStorage.setItem('session', '500');
    initAnswer = { previous_session: { id: '500', ended_reason: 'idle_cleanup', ended_at: null }, carried: ['configuration'], dropped: ['source_sessions', 'dataframes'] };
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    const notice = notify.mock.calls.map(([item]) => item).find((item) => item.title === 'New session');
    expect(notice.level).toBe('info');
    expect(notice.message).toContain('in place of 500: it was unused for hours');
    expect(notice.message).toContain('Its configuration was kept.');
    expect(notice.message).toContain('Not kept: Source windows, dataframes.');
  });

  it('a session the Service says has ended: /init again, once', async () => {
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    nextSession = '777';
    initAnswer = { previous_session: { id: '961376', ended_reason: 'signed_out', ended_at: null }, carried: ['configuration'], dropped: [] };
    await Promise.all([1, 2].map(() => current.apiFetch('/ended', { method: 'POST', body: { session_id: '1_961376' } }).catch(() => null)));
    await screen.findByText('ready:777|');
    expect(of('/init')).toHaveLength(2);
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'New session', level: 'warning' }));
  });

  it('401 with a token code ends the sign-in, whatever the route', async () => {
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    await current.apiFetch('/dead', { method: 'POST', body: {} }).catch(() => null);
    expect(onSignInEnded).toHaveBeenCalledTimes(1);
    expect(notify).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'Sign-in required' }));
  });

  // Owner's check 2026-12-04: a new tab's first requests went out before the
  // open tab's sign-in arrived; their "no token" answers signed every tab out.
  it('a request made before the sign-in arrived waits for it, and goes with it', async () => {
    const view = render(element(''));
    const early = current.apiFetch('/early');
    expect(sent.some(([url]) => url === '/early')).toBe(false);
    view.rerender(element(jwt('a')));
    await early;
    const call = globalThis.fetch.mock.calls.find(([url]) => String(url).endsWith('/early'));
    expect(call[1].headers.get('Authorization')).toBe(`Bearer ${jwt('a')}`);
    expect(onSignInEnded).not.toHaveBeenCalled();
  });

  it('a refusal of a request sent with a token since renewed leaves the new one alone', async () => {
    let release;
    const base = globalThis.fetch;
    globalThis.fetch = vi.fn((url, options) => (String(url).endsWith('/early')
      ? new Promise((resolve) => { release = () => resolve(answer({ code: 'token_expired', message: 'unauthorized' }, 401)); })
      : base(url, options)));
    const view = render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    const early = current.apiFetch('/early').catch(() => null);
    view.rerender(element(jwt('b')));
    release();
    await early;
    expect(onSignInEnded).not.toHaveBeenCalled();
  });
});

// Coverage D gaps 6-7 (2026-12-26): the Service's raw text is not shown.
describe('refusals and failures are said in the app’s own words', () => {
  it('Not allowed: the Service’s raw message is not shown', async () => {
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    globalThis.fetch.mockImplementationOnce(async () => answer({ message: 'forbidden: role analyst lacks x.y' }, 403));
    await current.apiFetch('/thing', { method: 'POST', body: {} }).catch(() => null);
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Not allowed', message: 'Your account does not have permission for this action.' }));
  });

  it('Not allowed: a coded refusal is worded by the app', async () => {
    render(element(jwt('a')));
    await screen.findByText('ready:961376|');
    globalThis.fetch.mockImplementationOnce(async () => answer({ message: 'forbidden', permission: 'graph:create' }, 403));
    await current.apiFetch('/thing', { method: 'POST', body: {} }).catch(() => null);
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Not allowed', message: 'Your account lacks the “graph:create” permission.' }));
  });

  it('a session that could not start says so plainly', async () => {
    const plain = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url, options) => (String(url).endsWith('/init') ? answer({ message: 'KeyError: session_store' }, 500) : plain(url, options)));
    render(element(jwt('a')));
    await screen.findByText('waiting|Your session could not be started. Refresh the page to try again.');
  });
});
