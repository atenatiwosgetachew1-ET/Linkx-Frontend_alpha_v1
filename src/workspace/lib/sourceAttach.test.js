import { describe, expect, it, vi } from 'vitest';

import { attachedSourceState, attachedSummary, freshSourceState } from './sourceAttach.js';
import { attachSourceWindow, readSessionStatus, windowNumberOf } from '../../services/sourceApi.js';

const kept = {
  mode: 'batch',
  batch: { selectedConnectionType: 'storage', rule: 'FUND_FLOW', reconnect: true, dataframe: { columns: ['ACCOUNT', 'AMOUNT'], totalColumns: 2, totalRows: 120, rules: ['FUND_FLOW'], actions: ['Link Analysis'], domain: 'bank' } },
};

describe('an attached Source window (B-54 round 4)', () => {
  it('shows only what the Service still holds; a kept outline is never used', () => {
    const state = attachedSourceState(kept, { sourceConnected: true, toolConnected: true, dataframeReady: true, dataframe: null });
    expect(state.batch).toMatchObject({ sourceStatus: 'connected', toolStatus: 'connected', reconnect: false });
    expect(state.batch).not.toHaveProperty('dataframe');
    expect(state.batch).not.toHaveProperty('dataframeStatus');
    // Unknown status: nothing claimed.
    expect(attachedSourceState(kept, null).batch).toEqual({ selectedConnectionType: 'storage', rule: 'FUND_FLOW', reconnect: true });
    expect(attachedSummary({ sourceConnected: true, dataframeReady: true, toolConnected: false })).toBe('source connected, dataframe ready');
  });

  it('takes the dataframe’s outline from the Service’s status when it has one (93e3b4a)', () => {
    const fromService = { columns: ['accountno', 'amount'], totalColumns: 2, totalRows: 1200, rules: ['bank transactions'], actions: ['Link Analysis'], domain: 'insurance' };
    const state = attachedSourceState(kept, { sourceConnected: true, dataframeReady: true, dataframe: fromService });
    expect(state.batch).toMatchObject({ dataframeStatus: 'ready', dataframeDomain: 'insurance', dataframeInfo: { columns: ['accountno', 'amount'], totalRows: 1200, rules: ['bank transactions'] } });
  });

  it('a window opened new keeps its setup only', () => {
    expect(freshSourceState(kept).batch).toEqual({ selectedConnectionType: 'storage', rule: 'FUND_FLOW', reconnect: true });
  });

  it('asks to attach with the number, and reads the answer and the status', async () => {
    const apiFetch = vi.fn(async (path) => (path === '/init_source'
      ? { message: 'success', results: { source_id: '2_500100', window_id: 2, session_id: '500100', already_open: true, attached: true, run: 'live' } }
      : { session_id: '500100', exists: true, ended: false, source_sessions: [{ id: '2_500100', status: 'active', source_connected: true, dataframe_ready: true, tool_connected: false, run: 'live', dataframe: { dataframe_id: 'x', kind: 'search', domain: 'bank', columns: ['accountno'], num_columns: 1, num_rows: 12, rules: ['bank transactions'], actions: ['Store data'] } }] }));
    await expect(attachSourceWindow(apiFetch, { sessionId: '500100', windowId: 2 })).resolves.toMatchObject({ sourceSessionId: '2_500100', windowId: '2', attached: true, run: 'live' });
    expect(apiFetch).toHaveBeenCalledWith('/init_source', expect.objectContaining({ body: { id: 'source_window', session_id: '500100', window_id: 2, attach: true } }));
    const status = await readSessionStatus(apiFetch, '500100');
    expect(apiFetch).toHaveBeenLastCalledWith('/session/500100/status', expect.objectContaining({ method: 'GET' }));
    expect(status.sourceSessions).toEqual([{ id: '2_500100', status: 'active', sourceConnected: true, sourceType: '', dataframeReady: true, toolConnected: false, toolCredentials: false, run: 'live', dataframe: { columns: ['accountno'], totalColumns: 1, totalRows: 12, rules: ['bank transactions'], actions: ['Store data'], domain: 'bank' } }]);
    expect(windowNumberOf('2_500100', '500100')).toBe('2');
    await expect(attachSourceWindow(apiFetch, { sessionId: '500100', windowId: 0 })).rejects.toThrow(/No window number/);
  });

  it('an answer that did not attach is not taken for one', async () => {
    const apiFetch = vi.fn(async () => ({ results: { source_id: '3_500100', window_id: 3, chosen_by_service: true } }));
    await expect(attachSourceWindow(apiFetch, { sessionId: '500100', windowId: 2 })).rejects.toThrow(/did not attach/);
  });
});
