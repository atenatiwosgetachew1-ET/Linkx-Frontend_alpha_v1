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
    expect(localStorage.getItem('linkx_auth_token')).toBeFalsy();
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
    localStorage.setItem('linkx_auth_token', jwt('su', 3600));
    localStorage.setItem('linkx_auth_method', 'password');
    localStorage.setItem('session', '961376');
    failing(0);
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.isAuthReady).toBe(true));
    expect(localStorage.getItem('linkx_auth_token')).not.toBeNull();
    expect(localStorage.getItem('session')).toBe('961376');
  });

  it('a refusal ends a person’s own sign-in', async () => {
    localStorage.setItem('linkx_auth_token', jwt('su', 3600));
    localStorage.setItem('linkx_auth_method', 'password');
    localStorage.setItem('session', '961376');
    failing(403);
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(auth.isAuthReady).toBe(true));
    expect(localStorage.getItem('linkx_auth_token')).toBeNull();
    expect(localStorage.getItem('session')).toBeNull();
  });

  it('a lapsed auto-login token is renewed in the same session, and is never sent', async () => {
    localStorage.setItem('linkx_auth_token', jwt('admin', -60));
    localStorage.setItem('linkx_auth_method', 'auto');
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
  const stored = (seconds) => {
    localStorage.setItem('linkx_auth_token', jwt('su', seconds));
    localStorage.setItem('linkx_auth_method', 'password');
  };
  const withRefresh = (refresh) => {
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      if (String(url).endsWith('/auth/refresh')) return refresh();
      const sentToken = String(options.headers?.Authorization || '').split('.')[1] || '';
      return answer({ actor: { username: sentToken ? JSON.parse(atob(sentToken)).name : 'nobody' } });
    });
  };

  it('a token near its end is exchanged for a new one; the sign-in goes on', async () => {
    stored(60);
    const before = localStorage.getItem('linkx_auth_token');
    withRefresh(() => answer({ token: jwt('su', 1800), expires_in: 1800, actor: { username: 'su' } }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(localStorage.getItem('linkx_auth_token')).not.toBe(before));
    expect(calls('/auth/refresh')).toBe(1);
    expect(screen.getByText('su|password|no-page')).toBeInTheDocument();
  });

  it('the Service’s refusal (reauth_required) ends it', async () => {
    stored(60);
    withRefresh(() => ({ ok: false, status: 401, text: async () => JSON.stringify({ code: 'reauth_required', message: 'unauthorized' }) }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(localStorage.getItem('linkx_auth_token')).toBeNull());
  });

  it('a Service without the route leaves the sign-in to run out', async () => {
    stored(60);
    withRefresh(() => ({ ok: false, status: 404, text: async () => '' }));
    render(<AuthProvider apiUrl="http://s"><Probe /></AuthProvider>);
    await waitFor(() => expect(calls('/auth/refresh')).toBe(1));
    await screen.findByText('su|password|no-page');
    expect(localStorage.getItem('linkx_auth_token')).not.toBeNull();
  });
});
