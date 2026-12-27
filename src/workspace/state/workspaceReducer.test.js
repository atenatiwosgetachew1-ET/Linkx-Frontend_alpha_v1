import { describe, expect, it } from 'vitest';

import { WORKSPACE_ACTIONS, WORKSPACE_WINDOW_TYPES } from './workspaceTypes.js';
import { initialWorkspaceState, workspaceReducer } from './workspaceReducer.js';

const open = (state, type, payload = {}) => workspaceReducer(state, { type: WORKSPACE_ACTIONS.OPEN_WINDOW, payload: { type, ...payload } });

describe('workspaceReducer: single windows', () => {
  it('focuses an open single window and merges the new request metadata', () => {
    let state = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'parent', keep: 1 } });
    state = open(state, WORKSPACE_WINDOW_TYPES.SETTINGS);
    state = open(state, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'xvigilance', openSeq: 2 } });
    const reports = state.windows.filter((windowItem) => windowItem.type === WORKSPACE_WINDOW_TYPES.REPORTS);
    expect(reports).toHaveLength(1);
    expect(state.activeWindowId).toBe(reports[0].id);
    expect(reports[0].metadata).toMatchObject({ reportsTab: 'xvigilance', openSeq: 2, keep: 1 });
  });

  it('leaves the window untouched when no metadata is passed', () => {
    const first = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'parent' } });
    const again = open(first, WORKSPACE_WINDOW_TYPES.REPORTS);
    expect(again.windows).toBe(first.windows);
  });

  it('Reports: a new request replaces the last one\'s run, record and requester (absent = cleared; 2026-12-25)', () => {
    let state = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'xvigilance', vigilanceRun: { run_id: 'r1' }, reportsSelect: 5, reportsRequester: 'analyst', openSeq: 1, reportsUi: { tabId: 'x' } } });
    state = open(state, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'evidence', reportsSelect: 9, openSeq: 2 } });
    const [reports] = state.windows;
    expect(reports.metadata).toMatchObject({ reportsTab: 'evidence', reportsSelect: 9, openSeq: 2, reportsUi: { tabId: 'x' } });
    expect(reports.metadata).not.toHaveProperty('vigilanceRun');
    expect(reports.metadata).not.toHaveProperty('reportsRequester');
  });

  it('Reports: a request\'s title is taken when given, and goes with the next request that gives none; a name the user gave stays', () => {
    let state = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'evidence', openSeq: 1 } });
    state = open(state, WORKSPACE_WINDOW_TYPES.REPORTS, { customTitle: 'Vigilance findings', metadata: { reportsTab: 'xvigilance', openSeq: 2 } });
    expect(state.windows[0].customTitle).toBe('Vigilance findings');
    state = open(state, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'evidence', openSeq: 3 } });
    expect(state.windows[0].customTitle).toBe('');
    // Opened with the title at once, then renamed by the user: kept.
    let named = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS, { customTitle: 'Vigilance findings', metadata: { reportsTab: 'xvigilance', openSeq: 1 } });
    expect(named.windows[0].customTitle).toBe('Vigilance findings');
    named = workspaceReducer(named, { type: WORKSPACE_ACTIONS.UPDATE_WINDOW_CUSTOM_TITLE, payload: { id: named.windows[0].id, customTitle: 'My findings' } });
    named = open(named, WORKSPACE_WINDOW_TYPES.REPORTS, { metadata: { reportsTab: 'evidence', openSeq: 2 } });
    expect(named.windows[0].customTitle).toBe('My findings');
  });

  it('opens a window with an empty custom title unless one is given', () => {
    const state = open(open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS), WORKSPACE_WINDOW_TYPES.SETTINGS, { customTitle: 'Mine' });
    expect(state.windows.map((windowItem) => windowItem.customTitle)).toEqual(['', 'Mine']);
  });
});

describe('workspaceReducer: minimize all (Ctrl+`)', () => {
  const toggle = (state) => workspaceReducer(state, { type: WORKSPACE_ACTIONS.TOGGLE_MINIMIZE_ALL });
  const focus = (state, id) => workspaceReducer(state, { type: WORKSPACE_ACTIONS.FOCUS_WINDOW, payload: { id } });
  const minimized = (state) => state.windows.map((windowItem) => Boolean(windowItem.minimized));

  it('minimizes every window, and brings them all back when pressed again', () => {
    let state = open(open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS), WORKSPACE_WINDOW_TYPES.SETTINGS);
    state = toggle(state);
    expect(minimized(state)).toEqual([true, true]);
    state = toggle(state);
    expect(minimized(state)).toEqual([false, false]);
  });

  it('brings back only the window switched to, even the one that was active', () => {
    let state = open(open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.REPORTS), WORKSPACE_WINDOW_TYPES.SETTINGS);
    const [reports, settings] = state.windows.map((windowItem) => windowItem.id);
    state = toggle(state);
    state = focus(state, settings);
    expect(minimized(state)).toEqual([true, false]);
    // Not all minimized now: Ctrl+` minimizes again.
    expect(minimized(toggle(state))).toEqual([true, true]);
    state = open(state, WORKSPACE_WINDOW_TYPES.REPORTS);
    expect(state.activeWindowId).toBe(reports);
    expect(minimized(state)).toEqual([false, false]);
  });
});

describe('workspaceReducer: closing the active window', () => {
  it('shows the window viewed before it, not the one beside it', () => {
    let state = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.GRAPH);
    state = open(state, WORKSPACE_WINDOW_TYPES.TABLE);
    state = open(state, WORKSPACE_WINDOW_TYPES.CHART);
    const [graph, table, chart] = state.windows.map((windowItem) => windowItem.id);
    state = workspaceReducer(state, { type: WORKSPACE_ACTIONS.FOCUS_WINDOW, payload: { id: graph } });
    state = workspaceReducer(state, { type: WORKSPACE_ACTIONS.FOCUS_WINDOW, payload: { id: table } });
    // Viewed: chart, graph, table. Closing table shows graph (not chart, the last tab).
    state = workspaceReducer(state, { type: WORKSPACE_ACTIONS.CLOSE_WINDOW, payload: { id: table } });
    expect(state.activeWindowId).toBe(graph);
    state = workspaceReducer(state, { type: WORKSPACE_ACTIONS.CLOSE_WINDOW, payload: { id: graph } });
    expect(state.activeWindowId).toBe(chart);
    expect(state.focusOrder).toEqual([chart]);
  });

  it('closing another window keeps the active one', () => {
    let state = open(initialWorkspaceState, WORKSPACE_WINDOW_TYPES.GRAPH);
    state = open(state, WORKSPACE_WINDOW_TYPES.TABLE);
    const [graph, table] = state.windows.map((windowItem) => windowItem.id);
    state = workspaceReducer(state, { type: WORKSPACE_ACTIONS.CLOSE_WINDOW, payload: { id: graph } });
    expect(state.activeWindowId).toBe(table);
  });
});
