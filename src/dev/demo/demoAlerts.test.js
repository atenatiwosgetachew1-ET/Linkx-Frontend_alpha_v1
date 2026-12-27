// @vitest-environment jsdom
// The demo Service's STR alerts (alerts-B gap 18, 2026-12-25): an unknown
// alert is not found, the failure paths on request (&alerts=fail|lost|
// too_large), the run's progress lines, the assignment event after the
// start, and results_modified on the records (B-68). Invented data only.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { DEMO_ASSIGN_MS, createDemoSocket, installDemoService } from './demoService.js';
import { createLiveAlertService } from '../../features/alerts/lib/alertService.js';
import { toAlertRecord } from '../../features/alerts/lib/alertModel.js';
import { getServiceRefusalCode } from '../../services/apiErrors.js';

let realFetch;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => { window.fetch = realFetch; });

const apiFetch = async (path, { method = 'GET', body } = {}) => {
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data?.message || 'refused'), { status: response.status, data });
  return data;
};
const address = (query) => window.history.replaceState(null, '', `/?demo=analyst${query}`);
afterEach(() => {
  address('');
  vi.useRealTimers();
});

describe('demo Service: STR alerts', () => {
  it('an unknown alert answers 404 not_found, for the analysis and the feedback', async () => {
    const service = createLiveAlertService({ apiFetch });
    for (const call of [() => service.startAnalysis('ALERT-0000'), () => service.sendFeedback('ALERT-0000', { verdict: 'clean' })]) {
      await expect(call()).rejects.toMatchObject({ status: 404, data: { code: 'not_found' } });
    }
  });

  it('records carry results_modified (B-68): null until delivered, true / false once delivered', async () => {
    const rows = await createLiveAlertService({ apiFetch }).list({ assignee: 'me' });
    const byStatus = Object.fromEntries(rows.map((row) => [row.response_status, row]));
    rows.forEach((row) => expect(row).toHaveProperty('results_modified'));
    expect(byStatus.awaiting_analysis.results_modified).toBeNull();
    expect(byStatus.feedback_failed.results_modified).toBeNull();
    expect(byStatus.feedback_sent.results_modified).toBe(true);
    expect(byStatus.acknowledged.results_modified).toBe(false);
    // So the app sends the field (alertModel.js takesResultsModified).
    expect(toAlertRecord(byStatus.analysed, { username: 'demo.analyst' }).takesResultsModified).toBe(true);
  });

  it('the analysis: 202, progress lines, then analysed and completed', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const socket = createDemoSocket();
    const events = [];
    socket.on('parent_alert_analysis', (payload) => events.push(payload));
    socket.on('parent_alert_updated', (payload) => events.push({ updated: payload.alert.response_status }));
    const answer = await apiFetch('/api/v1/reports/parent/ALERT-5100/analysis', { method: 'POST' });
    expect(answer).toMatchObject({ task: { task_id: 'demo-alert-task-0' }, alert: { alert_id: 'ALERT-5100', response_status: 'analysing' } });
    vi.advanceTimersByTime(10000);
    const progress = events.filter((event) => event.phase === 'progress');
    expect(progress.length).toBeGreaterThanOrEqual(3);
    progress.forEach((event) => expect(event).toMatchObject({ alert_id: 'ALERT-5100', task_id: 'demo-alert-task-0', line: expect.stringMatching(/^\[Info\] /) }));
    expect(events.at(-2)).toEqual({ updated: 'analysed' });
    expect(events.at(-1)).toMatchObject({ phase: 'completed', alert_id: 'ALERT-5100', flags: { FUND_FLOW: 4 } });
  });

  it('&alerts=too_large: the analysis is refused with alert_too_large', async () => {
    address('&alerts=too_large');
    const error = await createLiveAlertService({ apiFetch }).startAnalysis('ALERT-5100').catch((caught) => caught);
    expect(error).toMatchObject({ status: 422 });
    expect(getServiceRefusalCode(error)).toBe('alert_too_large');
  });

  it('the feedback: delivered with what it said of its results, then acknowledged', async () => {
    const answer = await createLiveAlertService({ apiFetch }).sendFeedback('ALERT-5101', { verdict: 'suspicious', results_modified: true });
    expect(answer).toMatchObject({ outcome: 'delivered', alert: { alert_id: 'ALERT-5101', response_status: 'feedback_sent', results_modified: true } });
  });

  it('&alerts=fail: the feedback is refused, 502 delivery_failed with the alert as recorded', async () => {
    address('&alerts=fail');
    const error = await createLiveAlertService({ apiFetch }).sendFeedback('ALERT-5101', { verdict: 'suspicious' }).catch((caught) => caught);
    expect(error).toMatchObject({ status: 502, data: { retrying: false, alert: { alert_id: 'ALERT-5101', response_status: 'feedback_failed', response_note: expect.any(String) } } });
    expect(getServiceRefusalCode(error)).toBe('delivery_failed');
  });

  it('&alerts=lost: the feedback call gets no answer (a network failure)', async () => {
    address('&alerts=lost');
    await expect(createLiveAlertService({ apiFetch }).sendFeedback('ALERT-5101', { verdict: 'suspicious' })).rejects.toBeInstanceOf(TypeError);
    // The analysis is not affected.
    await expect(apiFetch('/api/v1/reports/parent/ALERT-5100/analysis', { method: 'POST' })).resolves.toMatchObject({ task: { task_id: 'demo-alert-task-0' } });
  });
});

// Kept last: once the alert has arrived it stays listed while the page lives.
describe('demo Service: an alert assigned after the start', () => {
  it('without &alerts=assign: none arrives', () => {
    address('');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const socket = createDemoSocket();
    const arrived = vi.fn();
    socket.on('parent_alert_assigned', arrived);
    vi.advanceTimersByTime(DEMO_ASSIGN_MS * 2);
    expect(arrived).not.toHaveBeenCalled();
  });

  it('&alerts=assign: parent_alert_assigned { alert } to the analyst, a new alert of theirs, listed from then on', async () => {
    address('&alerts=assign');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const socket = createDemoSocket();
    const arrived = [];
    socket.on('parent_alert_assigned', (payload) => arrived.push(payload.alert));
    const before = await createLiveAlertService({ apiFetch }).list({ assignee: 'me' });
    vi.advanceTimersByTime(DEMO_ASSIGN_MS - 1);
    expect(arrived).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(arrived).toHaveLength(1);
    const [alert] = arrived;
    expect(alert).toMatchObject({ assignee_username: 'demo.analyst', response_status: 'awaiting_analysis', intake_status: 'complete', results_modified: null });
    expect(before.map((row) => row.alert_id)).not.toContain(alert.alert_id);
    expect(toAlertRecord(alert, { username: 'demo.analyst' })).toMatchObject({ mine: true, isAlert: true });
    const after = await createLiveAlertService({ apiFetch }).list({ assignee: 'me' });
    expect(after.map((row) => row.alert_id)).toContain(alert.alert_id);
    expect(after.total).toBe(before.total + 1);
    // Its analysis is answered like any other alert's.
    await expect(apiFetch(`/api/v1/reports/parent/${alert.alert_id}/analysis`, { method: 'POST' })).resolves.toMatchObject({ alert: { alert_id: alert.alert_id } });
    // Arrived once: a new socket does not send it again.
    createDemoSocket().on('parent_alert_assigned', (payload) => arrived.push(payload.alert));
    vi.advanceTimersByTime(DEMO_ASSIGN_MS * 2);
    expect(arrived).toHaveLength(1);
  });
});
