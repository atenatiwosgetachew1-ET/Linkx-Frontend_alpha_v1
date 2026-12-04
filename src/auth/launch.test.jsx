// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LAUNCH_TICKET_MS, dropLaunchTicket, pendingLaunchTicket, resetLaunchTicketForTests, takeLaunchTicket } from './launchTicket.js';
import { isLaunchTicketKept, isWrongLaunchUser, launchFailureMessage, readLaunchTarget, redeemLaunchTicket } from '../services/launchApi.js';
import { SSO_FLOW_MS, beginSsoSignIn, challengeOf, hasSsoFlow, takeSsoFlow } from './ssoPkce.js';

const TICKET = 'tkt_0123456789abcdef0123';
const refusal = (status, code) => Object.assign(new Error(code || 'no'), { status, data: code ? { code } : null });

beforeEach(() => {
  sessionStorage.clear();
  resetLaunchTicketForTests();
  window.history.replaceState(null, '', `/app/?view=1#launch=${TICKET}`);
});

describe('opening evidence from the parent (B-53, as the Service answered)', () => {
  it('takes the ticket from the address at once, once, and only a well-formed one', () => {
    expect(takeLaunchTicket()).toBe(TICKET);
    expect(window.location.hash).toBe('');
    expect(window.location.search).toBe('?view=1');
    expect(takeLaunchTicket()).toBe('');
    resetLaunchTicketForTests();
    window.history.replaceState(null, '', '/#launch=<script>&x=1');
    expect(takeLaunchTicket()).toBe('');
    expect(window.location.hash).toBe('#x=1');
    expect(pendingLaunchTicket()).toBe('');
  });

  it('takes a ticket that arrives later in the same page (only the # changed)', () => {
    expect(takeLaunchTicket()).toBe(TICKET);
    dropLaunchTicket();
    const next = 'tkt_ffffffffffffffffffff';
    window.history.replaceState(null, '', `/#launch=${next}`);
    expect(takeLaunchTicket()).toBe(next);
    expect(pendingLaunchTicket()).toBe(next);
    expect(window.location.hash).toBe('');
  });

  it('keeps it for this tab only, across a sign-in redirect, for 5 minutes at most', () => {
    const now = Date.now();
    takeLaunchTicket(window.location, window.history, now);
    expect(JSON.parse(sessionStorage.getItem('linkx_launch_ticket')).ticket).toBe(TICKET);
    expect(localStorage.getItem('linkx_launch_ticket')).toBeNull();
    expect(pendingLaunchTicket(now + 1000)).toBe(TICKET);
    expect(pendingLaunchTicket(now + LAUNCH_TICKET_MS + 1)).toBe('');
    expect(sessionStorage.getItem('linkx_launch_ticket')).toBeNull();
    takeLaunchTicket(); // already taken by this page: nothing
    resetLaunchTicketForTests();
    window.history.replaceState(null, '', `/#launch=${TICKET}`);
    takeLaunchTicket();
    dropLaunchTicket();
    expect(pendingLaunchTicket()).toBe('');
  });

  it('is redeemed with the signed-in user’s own session, for the record only', async () => {
    const apiFetch = vi.fn(async () => ({ target: { kind: 'evidence', id: 31, trace_id: 'trace-1', external_reference_id: 'EV-1', tab: 'evidence' } }));
    expect(await redeemLaunchTicket(apiFetch, TICKET)).toEqual({ target: { kind: 'evidence', id: '31', traceId: 'trace-1', externalReferenceId: 'EV-1' }, refused: false });
    expect(apiFetch).toHaveBeenCalledWith('/auth/launch/redeem', expect.objectContaining({ method: 'POST', body: { ticket: TICKET, client: 'linkx_frontend' } }));
    const refused = vi.fn(async () => ({ target: null, target_refused: 'not_available' }));
    expect(await redeemLaunchTicket(refused, TICKET)).toEqual({ target: null, refused: true });
  });

  it('says why a ticket failed; made for another user, it is kept to open after signing in as them', () => {
    expect(isWrongLaunchUser(refusal(403, 'launch_wrong_user'))).toBe(true);
    expect(isWrongLaunchUser(refusal(403, 'forbidden'))).toBe(false);
    expect(launchFailureMessage(refusal(403, 'launch_wrong_user'))).toMatch(/made for another user/);
    expect(launchFailureMessage(refusal(400, 'launch_ticket_invalid'))).toMatch(/expired/);
    expect(launchFailureMessage(refusal(404))).toMatch(/not available yet/);
    expect(launchFailureMessage(refusal(429))).toMatch(/Too many attempts/);
    expect(readLaunchTarget({ kind: 'case', id: 1, trace_id: 't' })).toBeNull();
    expect(readLaunchTarget({ kind: 'evidence', id: 1 })).toBeNull();
    // Locked, or too many attempts: not used up, kept for Try again.
    expect(isLaunchTicketKept(refusal(423, 'session_locked'))).toBe(true);
    expect(isLaunchTicketKept(refusal(429, 'rate_limited'))).toBe(true);
    expect(isLaunchTicketKept(refusal(400, 'launch_ticket_invalid'))).toBe(false);
    expect(launchFailureMessage(refusal(423, 'session_locked'))).toMatch(/locked/);
  });

  it('single sign-on: PKCE started here, state checked here, used once', async () => {
    const now = Date.now();
    const address = new URL(await beginSsoSignIn({ authorizeUrl: 'https://parent.example/authorize', clientId: 'linkx', redirectUri: 'https://linkx.example/' }, now));
    const kept = JSON.parse(sessionStorage.getItem('linkx_sso_flow'));
    expect(kept.verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(address.searchParams.get('code_challenge')).toBe(await challengeOf(kept.verifier));
    expect(address.searchParams.get('code_challenge_method')).toBe('S256');
    expect(address.searchParams.get('state')).toBe(kept.state);
    expect(hasSsoFlow(now)).toBe(true);
    expect(takeSsoFlow('another', now)).toBeNull();
    expect(hasSsoFlow(now)).toBe(false); // taken away, even refused
    await beginSsoSignIn({ authorizeUrl: 'https://parent.example/authorize', clientId: 'linkx', redirectUri: 'https://linkx.example/' }, now);
    const { state } = JSON.parse(sessionStorage.getItem('linkx_sso_flow'));
    expect(takeSsoFlow(state, now + SSO_FLOW_MS + 1)).toBeNull();
    await beginSsoSignIn({ authorizeUrl: 'https://parent.example/authorize', clientId: 'linkx', redirectUri: 'https://linkx.example/' }, now);
    const again = JSON.parse(sessionStorage.getItem('linkx_sso_flow'));
    expect(takeSsoFlow(again.state, now)).toEqual({ verifier: again.verifier, redirectUri: 'https://linkx.example/' });
    expect(takeSsoFlow(again.state, now)).toBeNull();
  });
});
