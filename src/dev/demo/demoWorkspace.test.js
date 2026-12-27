// @vitest-environment jsdom
// The demo Service for the workspace areas (2026-12-26; coverage sheet
// manual/coverage/workspace.md parts A, C and D): permission checks as the
// app expects them, the parent link, the Analyst note kept per user, quick
// runs, and the flags for the lock and session notices. Invented data only.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { installDemoService } from './demoService.js';
import { fetchTaskSummary } from '../../services/tasksApi.js';
import { redeemLaunchTicket } from '../../services/launchApi.js';
import { deleteAnalystNote, fetchAnalystNote, isNoteRouteMissing, noteConflictOf, saveAnalystNote } from '../../services/analystNoteApi.js';
import { initializeMainSession } from '../../services/sessionApi.js';

let realFetch;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => { window.fetch = realFetch; });
afterEach(() => { window.history.replaceState(null, '', '/'); });

const as = (search) => window.history.replaceState(null, '', `/${search}`);
const apiFetch = async (path, { method = 'GET', body } = {}) => {
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
  return data;
};

describe('demo Service, workspace', () => {
  it('everyone’s task counts need tasks:read_all', async () => {
    as('?demo=analyst');
    await expect(fetchTaskSummary(apiFetch, { scope: 'all' })).rejects.toMatchObject({ status: 403, data: { permission: 'tasks:read_all' } });
    expect((await fetchTaskSummary(apiFetch, { scope: 'mine' })).days.length).toBeGreaterThan(0);
    as('?demo=manager');
    expect((await fetchTaskSummary(apiFetch, { scope: 'all' })).days.length).toBeGreaterThan(0);
  });

  it('the engine’s health is refused to a viewer; seats to an account that cannot start runs', async () => {
    as('?demo=analyst');
    expect(await apiFetch('/api/v1/reports/xvigilance/health?limit=50')).toMatchObject({ success: true });
    expect(await apiFetch('/api/v1/unattended-seats')).toMatchObject({ seats: { total: 2 } });
    as('?demo=viewer');
    await expect(apiFetch('/api/v1/reports/xvigilance/health?limit=50')).rejects.toMatchObject({ status: 403, data: { code: 'forbidden', permission: 'reports:read' } });
    await expect(apiFetch('/api/v1/unattended-seats')).rejects.toMatchObject({ status: 403, data: { code: 'forbidden', permission: 'analysis:run' } });
  });

  it('POST /auth/launch/redeem: an invented ticket opens an evidence record, once; the refusals', async () => {
    as('?demo=analyst');
    const opened = await redeemLaunchTicket(apiFetch, 'demo-ticket');
    expect(opened.target).toMatchObject({ kind: 'evidence', id: expect.stringMatching(/^demo-evidence-/), traceId: expect.stringMatching(/^demo-trace-/) });
    await expect(redeemLaunchTicket(apiFetch, 'demo-ticket')).rejects.toMatchObject({ status: 400, data: { code: 'launch_ticket_invalid' } });
    expect(await redeemLaunchTicket(apiFetch, 'demo-ticket-used')).toEqual({ target: null, refused: true });
    await expect(redeemLaunchTicket(apiFetch, 'demo-ticket-other-user')).rejects.toMatchObject({ status: 403, data: { code: 'launch_wrong_user' } });
    await expect(redeemLaunchTicket(apiFetch, 'demo-ticket-locked')).rejects.toMatchObject({ status: 423 });
    await expect(redeemLaunchTicket(apiFetch, 'demo-ticket-busy')).rejects.toMatchObject({ status: 429 });
  });

  it('the Analyst note keeps what was typed, per demo user; a stale version is refused', async () => {
    as('?demo=analyst');
    const first = await fetchAnalystNote(apiFetch);
    expect(first.text).toContain('DEMO-0100200');
    const saved = await saveAnalystNote(apiFetch, { text: 'Typed in the demo.', version: first.version });
    expect(saved.version).toBe(first.version + 1);
    expect((await fetchAnalystNote(apiFetch)).text).toBe('Typed in the demo.');
    const stale = await saveAnalystNote(apiFetch, { text: 'Old', version: first.version }).catch((error) => error);
    expect(noteConflictOf(stale)).toMatchObject({ text: 'Typed in the demo.' });
    // Another demo user has their own.
    as('?demo=admin');
    expect((await fetchAnalystNote(apiFetch)).text).not.toBe('Typed in the demo.');
    as('?demo=analyst');
    expect((await deleteAnalystNote(apiFetch, { version: saved.version })).text).toBe('');
    expect((await fetchAnalystNote(apiFetch)).text).toBe('');
  });

  it('&note=unavailable: 403 note_not_available (kept in this tab only); &note=conflict: the first save meets a newer note', async () => {
    as('?demo=manager&note=unavailable');
    expect(isNoteRouteMissing(await fetchAnalystNote(apiFetch).catch((error) => error))).toBe(true);
    as('?demo=manager&note=conflict');
    const note = await fetchAnalystNote(apiFetch);
    const refused = await saveAnalystNote(apiFetch, { text: 'Mine', version: note.version }).catch((error) => error);
    expect(noteConflictOf(refused)).toMatchObject({ text: expect.stringContaining('another tab'), version: note.version + 1 });
  });

  it('a quick run’s task says quick: true, and is never clean', async () => {
    as('?demo=analyst');
    await apiFetch('/live_batch_files', { method: 'POST', body: { id: 'stream', value: { quick: true, listen_realtime: true } } });
    const { data } = await apiFetch('/api/v1/tasks?scope=mine');
    expect(data.find((task) => task.task_id === 'demo-task-new')).toMatchObject({ quick: true, mode: 'realtime' });
    await apiFetch('/live_batch_files', { method: 'POST', body: { id: 'stream', value: {} } });
    expect((await apiFetch('/api/v1/tasks?scope=mine')).data.find((task) => task.task_id === 'demo-task-new')).toMatchObject({ quick: false });
  });

  it('&unlockfail refuses Unlock; &servicelock answers 423 until Unlock', async () => {
    as('?demo=analyst&unlockfail');
    await expect(apiFetch('/auth/unlock', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 401 });
    as('?demo=analyst&servicelock=0');
    await expect(apiFetch('/api/v1/me')).rejects.toMatchObject({ status: 423, data: { code: 'session_locked' } });
    await apiFetch('/auth/unlock', { method: 'POST', body: {} });
    expect(await apiFetch('/api/v1/me')).toMatchObject({ username: expect.any(String) });
  });

  it('&newsession: the first /init names the ended session, what was kept and what was not', async () => {
    as('?demo=analyst&newsession');
    const first = await initializeMainSession(apiFetch, {});
    expect(first).toMatchObject({ reused: false, previous: { id: 'demo-session-earlier', reason: 'idle_timeout' }, carried: ['configuration'], dropped: ['source_sessions', 'dataframes'] });
    expect((await initializeMainSession(apiFetch, {})).reused).toBe(true);
  });

  it('&expire: the sign-in is refused once expired, until renewed; &renewfail refuses the renewal', async () => {
    as('?demo=analyst&expire=0&renewfail');
    await expect(apiFetch('/auth/me')).rejects.toMatchObject({ status: 401, data: { code: 'token_expired' } });
    await expect(apiFetch('/auth/refresh', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 401, data: { code: 'reauth_required' } });
    as('?demo=analyst');
    await apiFetch('/auth/refresh', { method: 'POST', body: {} });
    expect(await apiFetch('/auth/me')).toMatchObject({ token: 'demo-token' });
  });
});
