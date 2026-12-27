// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';

import { buildWorkspaceCopy, isRememberingWorkspace, planRestore, readTabCopy, readWorkspaceCopy, setRememberingWorkspace, windowOutcome, workspaceOwnerKey, writeTabCopy, writeWorkspaceCopy } from './workspaceCopy.js';
import { resolveSourceDefaults } from '../../features/source/lib/sourceConfig.js';
import { leaveReasons } from './leaveReasons.js';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

const DAY = 24 * 60 * 60 * 1000;
const workspace = (windows) => ({ windows, orientation: 'docked', contextTab: 'info', activeWindowId: windows[0]?.id });
const tasksWindow = { id: 'tasks-1', type: 'tasks' };

describe('what is kept', () => {
  it('never holds secrets, files, searches, filters, rules or graph contents', () => {
    const copy = buildWorkspaceCopy(workspace([
      {
        id: 'source-1', type: 'source', customTitle: 'Bole', sourceSessionId: '1_9', metadata: { windowPosition: { x: 5, y: 6 }, windowSize: { width: 700, height: 500 } },
        sourceState: {
          mode: 'batch', autofillApplied: true,
          batch: { toolUrl: 'bolt://u:SECRET@host', toolUsername: 'neo', toolPassword: 'SECRET', toolPasswordRef: 'SECRET', brokerAddress: 'host:9092', rule: 'FUND_FLOW', selectedFiles: ['SECRET.csv'], searchQuery: 'SECRET', storageSearchQuery: 'SECRET', storageSearchResults: ['SECRET'], dataframeInfo: { columns: ['SECRET'] }, dataframeFilter: { rows: 'SECRET' }, dataframeStatus: 'ready', streamStatus: 'running' },
        },
      },
      { id: 'graph-2', type: 'graph', metadata: { evidence: { traceId: 't1', reportId: 7, nodes: ['SECRET'] }, graphSearch: { text: 'SECRET' }, graphElementFilters: { a: 'SECRET' }, graphSettings: { showLabels: true, formatting: { rules: ['SECRET'] } } } },
      { id: 'table-3', type: 'table', metadata: { tableGraph: 'graph-2', tableState: { tab: 'links', filter: 'SECRET', columns: { nodes: { hidden: ['Age'] } } } } },
      { id: 'reports-4', type: 'reports', metadata: { reportsUi: { tabId: 'evidence', selectedId: 7, filters: { search: 'SECRET', status: 'all' } } } },
      { id: 'settings-5', type: 'settings', metadata: { settingsUi: { activeTab: 'users', users: { draft: { password: 'SECRET' } } } } },
    ]));
    expect(JSON.stringify(copy)).not.toContain('SECRET');
    const [source, graph, table, reports, settings] = copy.windows;
    expect(source).toMatchObject({ customTitle: 'Bole', metadata: { windowPosition: { x: 5, y: 6 } }, sourceState: { mode: 'batch', batch: { toolUsername: 'neo', brokerAddress: 'host:9092', rule: 'FUND_FLOW' } } });
    expect(source.sourceState.batch).not.toHaveProperty('dataframeStatus');
    expect(source).not.toHaveProperty('sourceSessionId');
    expect(graph).toMatchObject({ graph: 'evidence', metadata: { evidence: { traceId: 't1', reportId: 7 }, graphSettings: { showLabels: true } } });
    expect(table.metadata.tableState).toEqual({ tab: 'links', columns: { nodes: { hidden: ['Age'] } } });
    expect(reports.metadata.reportsUi).toMatchObject({ tabId: 'evidence', selectedId: 7 });
    expect(settings.metadata).toEqual({ settingsUi: { activeTab: 'users' } });
  });

  it('keeps a Source window’s number and main session, and nothing of its dataframe (B-54 round 4)', () => {
    const item = {
      id: 'source-1', type: 'source', backendWindowId: '4', sourceSessionId: '4_9',
      sourceState: { mode: 'batch', batch: { dataframeStatus: 'ready', dataframeDomain: 'bank', dataframeInfo: { columns: ['ACCOUNT', 'AMOUNT'], totalRows: 120, source: 'customers.csv' }, selectedFiles: ['customers.csv'] } },
    };
    const copy = buildWorkspaceCopy(workspace([item]), { mainSessionId: '9' });
    expect(copy.mainSessionId).toBe('9');
    expect(copy.windows[0].windowNumber).toBe(4);
    expect(JSON.stringify(copy)).not.toMatch(/ACCOUNT|customers\.csv|dataframe/);
    // An outline an earlier build kept is dropped when read back.
    const old = { ...copy, windows: [{ ...copy.windows[0], sourceState: { mode: 'batch', batch: { dataframe: { columns: ['ACCOUNT'] } } } }] };
    expect(JSON.stringify(buildWorkspaceCopy(old))).not.toContain('ACCOUNT');
    expect(windowOutcome(copy.windows[0], copy).state).toBe('full');
  });

  it('keeps the analyst’s values, not the defaults of the day', () => {
    const sourceDefaults = resolveSourceDefaults({ active_kafka_adress: 'kafka:9092', active_kafka_topic: 'tx', active_tool_url: 'bolt://t', active_tool_username: 'neo' });
    const kept = (batch) => buildWorkspaceCopy(workspace([{ id: 's', type: 'source', sourceState: { mode: 'batch', batch } }]), { sourceDefaults }).windows[0].sourceState.batch;
    const prefilled = kept({ brokerAddress: 'kafka:9092', topic: 'tx', toolUrl: 'bolt://t', toolUsername: 'neo', sourceStatus: 'connected' });
    ['brokerAddress', 'topic', 'toolUrl', 'toolUsername', 'reconnect'].forEach((key) => expect(prefilled).not.toHaveProperty(key));
    expect(kept({ brokerAddress: 'mine:9092', topic: 'tx', toolUrl: 'bolt://mine', sourceStatus: 'connected' }))
      .toEqual({ brokerAddress: 'mine:9092', topic: 'tx', brokerUseDefault: false, toolUrl: 'bolt://mine', reconnect: true });
    expect(kept({ brokerAddress: 'mine:9092', topic: 'tx', sourceStatus: 'idle' })).not.toHaveProperty('reconnect');
    expect(kept({ brokerAddress: `mine:9092,${'x'.repeat(400)}`, topic: 'tx' })).not.toHaveProperty('brokerAddress');
  });

  it('says what comes back', () => {
    const copy = buildWorkspaceCopy(workspace([
      { id: 'g1', type: 'graph', metadata: { evidence: { traceId: 't' } } },
      { id: 'g2', type: 'graph', metadata: { graphLinkSource: '1_9' } },
      { id: 'g3', type: 'graph', metadata: { graphBlank: true } },
      { id: 'g4', type: 'graph', metadata: {} },
      { id: 't1', type: 'table', metadata: { tableGraph: 'g1' } },
      { id: 't2', type: 'table', metadata: { tableGraph: 'g2' } },
      { id: 's1', type: 'source' },
    ]), { hasNodes: (id) => id === 'g3' });
    expect(copy.windows.map((item) => windowOutcome(item, copy).state)).toEqual(['full', 'lost', 'lost', 'full', 'full', 'partial', 'partial']);
    // Read back, it says the same.
    const again = buildWorkspaceCopy(JSON.parse(JSON.stringify(copy)));
    expect(again.windows.map((item) => item.graph)).toEqual(copy.windows.map((item) => item.graph));
  });
});

describe('where it is kept', () => {
  const copy = (savedAt = Date.now()) => buildWorkspaceCopy(workspace([tasksWindow]), { now: savedAt });

  it('belongs to one user, for seven days', () => {
    const ana = workspaceOwnerKey({ id: 1, username: 'ana' });
    writeWorkspaceCopy(ana, copy());
    expect(readWorkspaceCopy(ana).windows).toHaveLength(1);
    expect(readWorkspaceCopy(workspaceOwnerKey({ id: 2, username: 'ben' }))).toBeNull();
    expect(readWorkspaceCopy(ana, Date.now() + 8 * DAY)).toBeNull();
  });

  it('survives damaged storage, and an empty workspace has none', () => {
    localStorage.setItem('linkx.workspace.last.v1', '{broken');
    expect(readWorkspaceCopy('a')).toBeNull();
    writeWorkspaceCopy('a', copy());
    writeWorkspaceCopy('a', buildWorkspaceCopy(workspace([])));
    expect(readWorkspaceCopy('a')).toBeNull();
    expect(buildWorkspaceCopy({ windows: [null, { type: 'evil', id: 'x' }, 3] }).windows).toEqual([]);
  });

  it('the setting turns it off and forgets what was kept', () => {
    expect(isRememberingWorkspace()).toBe(true);
    writeWorkspaceCopy('a', copy());
    writeTabCopy('a', copy());
    setRememberingWorkspace(false);
    expect(localStorage.getItem('linkx.workspace.last.v1')).toBeNull();
    expect(sessionStorage.length).toBe(0);
    writeWorkspaceCopy('a', copy());
    setRememberingWorkspace(true);
    expect(readWorkspaceCopy('a')).toBeNull();
  });

  it('is remembered per account; off forgets only that account’s copy (settings-A G5, G6)', () => {
    localStorage.setItem('linkx_settings_remember_layout', 'false');
    // The first account adopts the browser-wide choice, and it is removed.
    expect(isRememberingWorkspace('a')).toBe(false);
    expect(localStorage.getItem('linkx_settings_remember_layout')).toBeNull();
    expect(isRememberingWorkspace('b')).toBe(true);
    setRememberingWorkspace(true, 'a');
    writeWorkspaceCopy('a', copy());
    writeWorkspaceCopy('b', copy());
    writeTabCopy('b', copy());
    setRememberingWorkspace(false, 'a');
    expect(readWorkspaceCopy('a')).toBeNull();
    expect(readWorkspaceCopy('b').windows).toHaveLength(1);
    expect(readTabCopy('b').windows).toHaveLength(1);
    expect(isRememberingWorkspace('b')).toBe(true);
    setRememberingWorkspace(false, 'b');
    expect(readTabCopy('b')).toBeNull();
    expect(localStorage.getItem('linkx.workspace.last.v1')).toBeNull();
  });

  it('a tab keeps its own, for the same user only', () => {
    writeTabCopy('a', copy());
    expect(readTabCopy('a').windows).toHaveLength(1);
    expect(readTabCopy('b')).toBeNull();
  });
});

it('a finished run’s kept graph comes back by its id (B-37)', () => {
  const copy = buildWorkspaceCopy({ windows: [{ id: 'g', type: 'graph', metadata: { graphTaskId: 'T5', taskId: 'local' } }, { id: 't', type: 'table', metadata: { tableGraph: 'g' } }], activeWindowId: 'g' }, { hasNodes: () => true });
  expect(copy.windows[0]).toMatchObject({ graph: 'run', metadata: { graphTaskId: 'T5' } });
  expect(copy.windows[0].metadata).not.toHaveProperty('taskId');
  expect(copy.windows.map((item) => windowOutcome(item, copy).state)).toEqual(['full', 'full']);
});

describe('leaveReasons', () => {
  const task = (fields) => ({ origin: 'source', status: 'completed', ...fields });
  it('lists what would be lost, and nothing else', () => {
    expect(leaveReasons({ tasks: [task({ remote: true, status: 'running' }), task({ origin: 'parent', status: 'running' }), task({ foreign: true, heldSession: true })] })).toEqual([]);
    const reasons = leaveReasons({
      tasks: [task({ status: 'running' }), task({ status: 'starting' }), task({ status: 'running', unattended: true }), task({ heldSession: true })],
      windows: [{ id: 'g', type: 'graph' }],
      graphChanged: () => true,
    });
    expect(reasons).toEqual([
      '2 running analyses will be stopped.',
      '1 running analysis keeps running (it has a seat).',
      '1 finished background run keeps its session: its graph will be lost.',
      '1 graph was drawn or changed here: those changes will be lost.',
    ]);
  });
});

// table-A gap 9 (2026-12-25): the last workspace keeps a Table window's own
// title (as for every window) but never its typed filter.
it('a Table window keeps its title, not its typed filter', () => {
  const copy = buildWorkspaceCopy({ windows: [{ id: 'table-1', type: 'table', customTitle: 'Hub links', metadata: { tableGraph: 'graph-1', tableState: { tab: 'links', filter: '1000123456' } } }] });
  expect(copy.windows[0]).toMatchObject({ customTitle: 'Hub links', metadata: { tableGraph: 'graph-1', tableState: { tab: 'links' } } });
  expect(JSON.stringify(copy)).not.toContain('1000123456');
});

// alerts-B gap 15 (2026-12-25): an alert's Graph window keeps its alert link
// only beside the evidence it reloads from. One drawn from the run's session
// comes back empty ("session has ended") and unbound, so the alert's Open
// graph opens its graph again instead of focusing an empty window.
it("an alert graph keeps its alert with its evidence, not when it showed the run's session", () => {
  // Its id only: the alert's reference is not kept (workspace B gap 15, 2026-12-26).
  const alert = { id: 'ALERT-1' };
  const copy = buildWorkspaceCopy(workspace([
    { id: 'g-evidence', type: 'graph', customTitle: 'STR STR-0001', metadata: { evidence: { traceId: 't1' }, alert: { id: 'ALERT-1', reference: 'STR-0001' } } },
    { id: 'g-session', type: 'graph', customTitle: 'STR STR-0002', metadata: { graphLinkSource: '1_9', graphFinishedRun: true, alert: { id: 'ALERT-2', reference: 'STR-0002' } } },
  ]));
  const [evidence, session] = copy.windows;
  expect(evidence.metadata.alert).toEqual(alert);
  expect(session.graph).toBe('session');
  expect(session.metadata).not.toHaveProperty('alert');
  expect(session.metadata).not.toHaveProperty('graphLinkSource');
  expect(windowOutcome(session, copy).state).toBe('lost');
  // Read back, the same.
  expect(buildWorkspaceCopy(JSON.parse(JSON.stringify(copy))).windows.map((item) => item.metadata.alert)).toEqual([alert, undefined]);
});


// Workspace B gap 15 (2026-12-26): no typed filter text, no record details.
describe('what is kept of records', () => {
  it('Reports keeps its list choices, page and selected record, never typed text', () => {
    const copy = buildWorkspaceCopy(workspace([{
      id: 'reports-1', type: 'reports',
      metadata: { reportsUi: { tabId: 'evidence', offset: 50, selectedId: 'r-9', filters: { search: 'ACC-1000123', from: '2026-12-01T10:00', to: '2026-12-02T10:00', requester: 'analyst', status: 'open', band: 'fatal', sort: 'newest', alertStatus: '<b>ACC-1000123</b> and a very long text that is no choice at all' } } },
    }]));
    const { reportsUi } = copy.windows[0].metadata;
    expect(reportsUi).toMatchObject({ tabId: 'evidence', offset: 50, selectedId: 'r-9' });
    expect(reportsUi.filters).toEqual({ requester: 'analyst', status: 'open', band: 'fatal', sort: 'newest' });
    expect(JSON.stringify(copy)).not.toMatch(/ACC-1000123|2026-12-0/);
  });

  it('an evidence graph keeps only the ids it is read again with: no reference, score, cover data or alert text', () => {
    const copy = buildWorkspaceCopy(workspace([{
      id: 'graph-1', type: 'graph',
      metadata: {
        evidence: { traceId: 't1', reportId: 7, versioned: true, externalReferenceId: 'EXT-555', domain: 'banking', domainDistribution: [{ domain: 'banking', share: 1 }], score: { value: 93 }, systemRules: ['FUND_FLOW'] },
        alert: { id: 'A-1', reference: 'STR-555' },
      },
    }]));
    expect(copy.windows[0].metadata.evidence).toEqual({ traceId: 't1', reportId: 7, versioned: true });
    expect(copy.windows[0].metadata.alert).toEqual({ id: 'A-1' });
    // The score as a value (":93"), not any 93 in the time it was saved.
    expect(JSON.stringify(copy)).not.toMatch(/EXT-555|STR-555|banking|:93\b|FUND_FLOW/);
  });
});

// Workspace B gap 14 (2026-12-26).
it('a maximized window is kept maximized, with the layout it had before', () => {
  const copy = buildWorkspaceCopy(workspace([
    { id: 'graph-1', type: 'graph', metadata: { windowPosition: { x: 0, y: 0 }, windowSize: { width: 1600, height: 900 }, windowMaximized: true, windowRestoreLayout: { position: { x: 40, y: 30 }, size: { width: 900, height: 600 } } } },
    { id: 'graph-2', type: 'graph', metadata: { windowMaximized: false, windowRestoreLayout: { position: { x: 1, y: 1 }, size: { width: 1, height: 1 } } } },
  ]));
  expect(copy.windows[0].metadata).toMatchObject({ windowMaximized: true, windowRestoreLayout: { position: { x: 40, y: 30 }, size: { width: 900, height: 600 } } });
  expect(copy.windows[1].metadata).toEqual({});
  expect(buildWorkspaceCopy(JSON.parse(JSON.stringify(copy))).windows[0].metadata.windowMaximized).toBe(true);
});

// Workspace B gaps 6 and 7 (2026-12-26): what will open, and why not.
describe('planRestore', () => {
  const copy = { windows: [
    { id: 's1', type: 'source' }, { id: 's2', type: 'source' },
    { id: 'c1', type: 'configuration' },
    { id: 'g1', type: 'graph' }, { id: 'g2', type: 'graph' },
    { id: 't1', type: 'tasks' },
  ] };
  it('opens everything the account may, while sessions and limits allow', () => {
    const { opens, refused } = planRestore(copy);
    expect(opens.map((item) => item.id)).toEqual(['s1', 's2', 'c1', 'g1', 'g2', 't1']);
    expect(refused).toEqual([]);
  });
  it('lists apart, with the reason, what has no permission, no free session or is over a limit', () => {
    const open = [{ type: 'graph' }, { type: 'graph' }, { type: 'chart' }, { type: 'table' }];
    const { opens, refused } = planRestore(copy, { canOpen: (type) => type !== 'configuration', sessionsAvailable: 1, openWindows: open });
    expect(opens.map((item) => item.id)).toEqual(['s1', 'g1', 't1']);
    expect(refused.map(({ item, reason }) => [item.id, reason])).toEqual([
      ['s2', 'All analysis sessions are in use.'],
      ['c1', 'Your account cannot open this window now.'],
      ['g2', 'Over the limit: up to 5 Graph, Chart and Table windows can be open at a time.'],
    ]);
  });
});
