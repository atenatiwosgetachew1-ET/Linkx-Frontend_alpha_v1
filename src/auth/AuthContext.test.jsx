// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { AuthProvider } from './AuthContext.jsx';
import { useAuth } from './useAuth.js';

// A JWT whose exp is `seconds` from now.
const jwt = (name, seconds = 60) => `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds, name }))}.s`;
let auth;
function Probe() {
  auth = useAuth();
  return <p>{auth.user?.username || 'nobody'}|{auth.authMethod}|{auth.signInRequested ? 'page' : 'no-page'}</p>;
}

// Another open Linkx tab of this browser, holding a sign-in it hands over
// when asked (tokenShare.js). The token is never in browser storage.
const tabs = [];
const otherTab = (held) => {
  const channel = new BroadcastChannel('linkx-auth');
  let holding = held;
  channel.onmessage = (event) => {
    if (event.data?.type === 'signed-out') holding = {};
    if (event.data?.type === 'ask' && holding.token) channel.postMessage({ type: 'token', to: event.data.from, ...holding });
  };
  tabs.push(channel);
  return channel;
};
const stored = () => [localStorage, sessionStorage].flatMap((storage) => Object.keys(storage).map((key) => storage.getItem(key)));
const holdsToken = () => stored().some((value) => /^h\.[^.]+\.s$/.test(String(value)));

const answer = (body) => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    if (String(url).endsWith('/auth/auto-login')) return answer({ token: jwt('admin', 3600), user: { username: 'admin' } });
    if (String(url).endsWith('/auth/login')) return answer({ token: jwt('su', 60), user: { username: 'su', roles: ['superuser'] } });
    // /auth/me: the actor of the token sent.
    const sent = String(options.headers?.Authorization || '').split('.')[1] || '';
    return answer({ actor: { username: sent ? JSON.parse(atob(sent)).name : 'nobody' } });
  });
});
afterEach(() => {
  tabs.splice(0).forEach((channel) => channel.close());
  cleanup();
  vi.useRealTimers();
});

const calls = (path) => globalThis.fetch.mock.calls.filter(([url]) => String(url).endsWith(path)).length;

describe('auth · signing in as another user while auto-login is on (round 4)', () => {
  it('signs out to the sign-in page, not straight back into the default account', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    act(() => auth.logout());
    await screen.findByText('nobody|auto|page');
    expect(calls('/auth/auto-login')).toBe(1);
    act(() => auth.continueWithDefault());
    await screen.findByText('admin|auto|no-page');
    expect(calls('/auth/auto-login')).toBe(2);
  });

  it('stays signed out when a renewal asked for earlier answers after the sign-out', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    // The Service ends the token during the sign-out: the renewal starts,
    // the sign-out lands, then the renewal answers.
    let renewal;
    act(() => { renewal = auth.signInEnded(); });
    act(() => auth.logout());
    await act(async () => { await renewal; });
    await screen.findByText('nobody|auto|page');
    expect(holdsToken()).toBe(false);
  });

  it('keeps a password sign-in: auto-login never renews it', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    act(() => auth.logout());
    await screen.findByText('nobody|auto|page');
    await act(async () => { await auth.login('su', 'secret-pass'); });
    await screen.findByText('su|password|no-page');
    expect(localStorage.getItem('linkx_auth_method')).toBe('password');
    // Its token lapses in a minute: no auto-login renewal is scheduled.
    act(() => window.dispatchEvent(new Event('focus')));
    await new Promise((resolve) => { setTimeout(resolve, 50); });
    expect(calls('/auth/auto-login')).toBe(1);
  });

  it('a reload while on the sign-in page stays there', async () => {
    sessionStorage.setItem('linkx_sign_in_requested', '1');
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.isAuthReady).toBe(true));
    expect(screen.getByText('nobody|auto|page')).toBeInTheDocument();
    expect(calls('/auth/auto-login')).toBe(0);
  });

  it('without auto-login nothing changes', async () => {
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.isAuthReady).toBe(true));
    act(() => auth.logout());
    expect(screen.getByText('nobody|password|no-page')).toBeInTheDocument();
  });
});

describe('auth · a sign-in that cannot be checked is not a sign-in that ended', () => {
  const failing = (status) => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).endsWith('/auth/auto-login')) return answer({ token: jwt('admin', 3600), user: { username: 'admin' } });
      if (status === 0) throw new TypeError('Failed to fetch');
      return { ok: false, status, text: async () => JSON.stringify({ message: 'forbidden' }) };
    });
  };

  it('no answer from /auth/me keeps the token and the main session', async () => {
    otherTab({ token: jwt('su', 3600), user: { username: 'su' }, method: 'password' });
    localStorage.setItem('session', '961376');
    failing(0);
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.token).toBeTruthy());
    await new Promise((resolve) => { setTimeout(resolve, 50); });
    expect(auth.token).toBeTruthy();
    expect(localStorage.getItem('session')).toBe('961376');
  });

  it('a refusal ends a person’s own sign-in', async () => {
    otherTab({ token: jwt('su', 3600), user: { username: 'su' }, method: 'password' });
    localStorage.setItem('session', '961376');
    failing(403);
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(localStorage.getItem('session')).toBeNull());
    expect(auth.token).toBe('');
  });

  it('a lapsed auto-login token is renewed in the same session, and is never sent', async () => {
    otherTab({ token: jwt('admin', -60), user: { username: 'admin' }, method: 'auto' });
    localStorage.setItem('session', '961376');
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    expect(localStorage.getItem('session')).toBe('961376');
    expect(calls('/auth/auto-login')).toBe(1);
    // The dead token was not shown to the Service (it answers it as its default actor).
    const sentDead = globalThis.fetch.mock.calls.filter(([url, options = {}]) => String(url).endsWith('/auth/me') && JSON.parse(atob(String(options.headers?.Authorization || '').split('.')[1])).exp * 1000 < Date.now());
    expect(sentDead).toHaveLength(0);
  });

  it('a token that ends while the workspace is open: auto-login renews where it stands', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    localStorage.setItem('session', '961376');
    await act(async () => { await auth.signInEnded(); });
    expect(calls('/auth/auto-login')).toBe(2);
    expect(screen.getByText('admin|auto|no-page')).toBeInTheDocument();
    expect(localStorage.getItem('session')).toBe('961376');
  });
});

describe('auth · a person’s own sign-in is renewed by the Service (B-54 E9)', () => {
  let before = '';
  const signedInElsewhere = (seconds) => {
    before = jwt('su', seconds);
    otherTab({ token: before, user: { username: 'su' }, method: 'password' });
  };
  const withRefresh = (refresh) => {
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      if (String(url).endsWith('/auth/refresh')) return refresh();
      const sentToken = String(options.headers?.Authorization || '').split('.')[1] || '';
      return answer({ actor: { username: sentToken ? JSON.parse(atob(sentToken)).name : 'nobody' } });
    });
  };

  it('a token near its end is exchanged for a new one; the sign-in goes on', async () => {
    signedInElsewhere(60);
    withRefresh(() => answer({ token: jwt('su', 1800), expires_in: 1800, actor: { username: 'su' } }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.token && auth.token !== before).toBe(true));
    expect(calls('/auth/refresh')).toBe(1);
    expect(screen.getByText('su|password|no-page')).toBeInTheDocument();
  });

  it('the Service’s refusal (reauth_required) ends it', async () => {
    signedInElsewhere(60);
    withRefresh(() => ({ ok: false, status: 401, text: async () => JSON.stringify({ code: 'reauth_required', message: 'unauthorized' }) }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(calls('/auth/refresh')).toBe(1));
    await waitFor(() => expect(auth.token).toBe(''));
  });

  it('a Service without the route leaves the sign-in to run out', async () => {
    signedInElsewhere(60);
    withRefresh(() => ({ ok: false, status: 404, text: async () => '' }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(calls('/auth/refresh')).toBe(1));
    await screen.findByText('su|password|no-page');
    expect(auth.token).toBe(before);
  });
});

describe('auth · the token is kept in memory only (F-008, owner 2026-12-04)', () => {
  it('is never written to browser storage', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    await act(async () => { await auth.signInEnded(); });
    expect(auth.token).toBeTruthy();
    expect(holdsToken()).toBe(false);
  });

  it('clears a token an earlier build stored, and does not use it', async () => {
    localStorage.setItem('linkx_auth_token', jwt('admin', 3600));
    sessionStorage.setItem('linkx_auth_token', jwt('admin', 3600));
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    expect(localStorage.getItem('linkx_auth_token')).toBeNull();
    expect(sessionStorage.getItem('linkx_auth_token')).toBeNull();
    expect(calls('/auth/auto-login')).toBe(1);
  });

  it('a new tab takes the open tab’s sign-in instead of signing in on its own', async () => {
    otherTab({ token: jwt('su', 3600), user: { username: 'su' }, method: 'password' });
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('su|password|no-page');
    expect(calls('/auth/auto-login')).toBe(0);
  });

  it('a sign-out in another tab signs this one out', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    const tab = otherTab({});
    tab.postMessage({ type: 'signed-out' });
    await screen.findByText('nobody|auto|page');
  });

  it('a sign-in in another tab is followed here', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    const tab = otherTab({});
    tab.postMessage({ type: 'token', token: jwt('su', 1800), user: { username: 'su' }, method: 'password', until: Date.now() + 1800000 });
    await screen.findByText('su|password|no-page');
  });

  it('a reload after a person’s own sign-in, with no other tab open, shows the sign-in page, not the default account', async () => {
    localStorage.setItem('linkx_auth_method', 'password');
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('nobody|password|page');
    expect(calls('/auth/auto-login')).toBe(0);
    act(() => auth.continueWithDefault());
    await screen.findByText('admin|auto|no-page');
  });
});

describe('auth · the refresh cookie (B-69, Service answer 2026-12-04)', () => {
  const sent = (path) => globalThis.fetch.mock.calls.filter(([url]) => String(url).endsWith(path)).map(([, options = {}]) => options);
  const withCookie = (refresh) => {
    const base = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url, options = {}) => (String(url).endsWith('/auth/refresh') ? refresh(options) : base(url, options)));
  };
  const refused = (status, code) => ({ ok: false, status, text: async () => JSON.stringify({ code }) });

  it('switched off, nothing new is sent (the Service is not live yet)', async () => {
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    expect(calls('/auth/refresh')).toBe(0);
    globalThis.fetch.mock.calls.forEach(([, options = {}]) => {
      expect(options.headers?.['X-Linkx-Client']).toBeUndefined();
      expect(options.credentials).toBeUndefined();
    });
  });

  it('a reload with no other tab keeps a person’s own sign-in through the cookie', async () => {
    localStorage.setItem('linkx_auth_method', 'password');
    withCookie(() => answer({ token: jwt('su', 900), expires_in: 900, actor: { username: 'su' }, refresh_cookie: true }));
    render(<AuthProvider apiUrl="http://s" autoLogin refreshCookie><Probe /></AuthProvider>);
    await screen.findByText('su|password|no-page');
    expect(calls('/auth/auto-login')).toBe(0);
    const [request] = sent('/auth/refresh');
    expect(request.credentials).toBe('include');
    expect(request.headers['X-Linkx-Client']).toBe('web');
    expect(request.headers.Authorization).toBeUndefined();
  });

  it('no cookie: the default account signs in by auto-login, asking for a cookie', async () => {
    withCookie(() => refused(401, 'refresh_missing'));
    render(<AuthProvider apiUrl="http://s" autoLogin refreshCookie><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    const [autoLogin] = sent('/auth/auto-login');
    expect(autoLogin.method).toBe('POST');
    expect(autoLogin.credentials).toBe('include');
    expect(autoLogin.headers['X-Linkx-Client']).toBe('web');
  });

  it('two tabs refreshing together: retried once', async () => {
    let first = true;
    withCookie(() => {
      if (first) { first = false; return refused(409, 'refresh_raced'); }
      return answer({ token: jwt('admin', 900), actor: { username: 'admin' }, refresh_cookie: true });
    });
    render(<AuthProvider apiUrl="http://s" autoLogin refreshCookie><Probe /></AuthProvider>);
    await screen.findByText('admin|auto|no-page');
    expect(calls('/auth/refresh')).toBe(2);
    expect(calls('/auth/auto-login')).toBe(0);
  });

  it('a person’s sign-in renewed from the cookie; its refusal ends it', async () => {
    localStorage.setItem('linkx_auth_method', 'password');
    let round = 0;
    withCookie(() => {
      round += 1;
      return round === 1 ? answer({ token: jwt('su', 60), actor: { username: 'su' } }) : refused(401, 'reauth_required');
    });
    render(<AuthProvider apiUrl="http://s" autoLogin refreshCookie><Probe /></AuthProvider>);
    await screen.findByText('su|password|no-page');
    await screen.findByText(/nobody\|.*\|page/);
    expect(calls('/auth/refresh')).toBe(2);
    expect(calls('/auth/auto-login')).toBe(0);
  });
});

// Coverage D gaps 11-12 (2026-12-26): stuck or silent sign-in states are said.
describe('auth · what the sign-in could not do is said (AuthNotices)', () => {
  it('a failed auto-login leaves a notice with Try again, never the sign-in page', async () => {
    let fail = true;
    const plain = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url, options) => (String(url).endsWith('/auth/auto-login') && fail ? { ok: false, status: 503, text: async () => '' } : plain(url, options)));
    render(<AuthProvider apiUrl="http://s" autoLogin><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.authNotice).toMatchObject({ title: 'Not signed in', retry: true }));
    expect(screen.getByText('nobody|auto|no-page')).toBeInTheDocument();
    fail = false;
    await act(async () => { await auth.retryAutoLogin(); });
    await screen.findByText('admin|auto|no-page');
  });

  it('a person’s sign-in the Service will not renew is said before the sign-out', async () => {
    const before = jwt('su', 60);
    otherTab({ token: before, user: { username: 'su' }, method: 'password' });
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      if (String(url).endsWith('/auth/refresh')) return { ok: false, status: 401, text: async () => JSON.stringify({ code: 'reauth_required' }) };
      const sentToken = String(options.headers?.Authorization || '').split('.')[1] || '';
      return answer({ actor: { username: sentToken ? JSON.parse(atob(sentToken)).name : 'nobody' } });
    });
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(calls('/auth/refresh')).toBe(1));
    await waitFor(() => expect(auth.token).toBe(''));
    expect(auth.authNotice).toMatchObject({ title: 'Session expired', message: 'Your sign-in ended. Please sign in again.' });
  });
});
