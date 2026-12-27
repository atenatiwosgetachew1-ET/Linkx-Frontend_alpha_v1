// @vitest-environment jsdom
// Every greyed control of the Source window says why (owner's rule): a
// disabled button, select, input or checkbox carries its reason in a tooltip
// (data-tooltip, on the control or its linkx_tooltip_anchor wrapper), a title,
// an aria-describedby pointing to text, or an aria-label that states a reason.
// This renders the whole window (as runIntegrity.test.jsx does) in the states
// where controls are greyed and checks every disabled control in it, so a new
// greyed control without a reason fails here. The Graph window's right-click
// menu has the same check ('every greyed item says why' in
// src/features/graph/lib/graphContextMenu.test.js).
import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import SourceWindowBody from './SourceWindowBody.jsx';
import { AuthContext } from '../../../auth/authContext.js';
import { SessionContext } from '../../../shared/session/sessionContext.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { disposeAllSourceRuntimes } from '../lib/sourceRuntime.js';
import { disposeAllStreamLogs } from '../lib/streamLogs.js';
import { resetTasks } from '../../tasks/lib/taskRegistry.js';
import { resetSeats } from '../../tasks/lib/unattendedSeats.js';

globalThis.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
afterEach(() => {
  cleanup();
  disposeAllSourceRuntimes();
  resetTasks();
  resetSeats();
  disposeAllStreamLogs();
});

// ---- The render harness (copied from runIntegrity.test.jsx) -------------
let ws;
function Windows() {
  ws = useWorkspace();
  return ws.windows.filter((item) => item.type === 'source').map((item) => <SourceWindowBody key={item.id} windowItem={item} />);
}
const CONFIG = {
  active_domain: 'bank', domain: 'bank', domain_connections: { bank: { storage_path: '/bank' }, cdr: { storage_path: '/cdr' } },
  active_kafka_adress: 'kafkaA:9092', active_kafka_topic: 'topicA', active_tool_url: 'bolt://t', active_tool_username: 'neo', storage_address: 'hdfs://h', active_tool_password_ref: 'r',
};
const CDR = { ...CONFIG, active_domain: 'cdr', domain: 'cdr' };
const settle = (ms = 250) => act(async () => { await new Promise((resolve) => { setTimeout(resolve, ms); }); });
const ALL = () => true;
const without = (...missing) => (key) => !missing.includes(key);
const mount = async (sourceState, { configuration = CONFIG, can = ALL, connect = null } = {}) => {
  const apiFetch = vi.fn(async (path, options = {}) => {
    if (path === '/connect_to_source') return connect ? connect() : { message: 'Connection established!' };
    if (path === '/connect_to_tool') return { message: 'Connected!' };
    if (path === '/configuration') return { message: 'success', results: { configuration: CONFIG } };
    if (options.body?.id === 'create_DF') return { message: 'success', results: { columns: ['A', 'B'], total_rows: 100, rules: ['R1'], tool: 'neo4j' } };
    if (options.body?.id === 'stream') return { message: 'success', results: { log_file: 'x.log', task_id: 'T9' } };
    return { message: 'success' };
  });
  function App() {
    const [value, set] = useState(configuration);
    return (
      <AuthContext.Provider value={{ hasPermission: can, hasRole: () => false, user: {} }}>
        <NotificationProvider>
          <SessionContext.Provider value={{ apiFetch, socket: null, configuration: value, setConfiguration: set, mainSessionId: '9' }}>
            <WorkspaceProvider><Windows /></WorkspaceProvider>
          </SessionContext.Provider>
        </NotificationProvider>
      </AuthContext.Provider>
    );
  }
  render(<App />);
  act(() => ws.openWindow('source', { sourceSessionId: '5_9', sourceState }));
  await settle();
};
const state = (mode = 'batch') => ws.windows.find((item) => item.type === 'source').sourceState[mode];
const press = async (name) => {
  await userEvent.click(screen.getByRole('button', { name }));
  await settle();
};
const batch = (fields) => ({ mode: 'batch', autofillApplied: true, batch: fields });
const FILTER = { dropColumns: ['B'], rows: { match: 'all', action: 'keep', conditions: [{ column: 'A', operator: 'equals', value: 'x', value2: '' }] }, trimWhitespace: false, dropEmptyIn: [], dropDuplicates: false };
const READY = {
  selectedConnectionType: 'upload', selectedFiles: ['a.csv'], uploadedFiles: ['a.csv'], uploadStatus: 'uploaded', sourceStatus: 'uploaded', toolStatus: 'connected',
  dataframeStatus: 'ready', dataframeDomain: 'bank', dataframeInfo: { actions: [], columns: ['A', 'B'], totalColumns: 2, totalRows: 100, rules: ['R1'], source: '', storage: 'a.csv', tool: 'neo4j' },
  dataframeFilter: FILTER, dataframeAction: 'Link Analysis', rule: 'R1',
};
const STORAGE = { selectedConnectionType: 'storage', sourceAddressType: 'storage', step: 'upload' };
const CONNECTED = { ...STORAGE, sourceStatus: 'connected', connectedKind: 'storage', storageUseDefault: true };

// ---- The check -----------------------------------------------------------
const CONTROLS = 'button, select, input, textarea, [role="button"], [role="checkbox"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"]';
// An aria-label "states a reason" when it says more than a name: it gives a
// condition or a blocker in words.
const REASON_WORDS = /\b(cannot|can't|not|no|first|while|until|because|need|needs|only|unavailable|disabled|locked)\b|:/i;
const isGreyed = (element) => element.disabled === true || element.getAttribute('aria-disabled') === 'true';
const nonEmpty = (value) => typeof value === 'string' && value.trim() !== '';
const describedText = (node) => (node.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)
  .map((id) => document.getElementById(id)?.textContent || '').join(' ');
// The control itself and its closest wrappers, up to 3 levels.
const reasonOf = (element) => {
  let node = element;
  for (let level = 0; level <= 3 && node && node !== document.body; level += 1, node = node.parentElement) {
    if (nonEmpty(node.getAttribute('title'))) return node.getAttribute('title');
    if (nonEmpty(node.getAttribute('data-tooltip'))) return node.getAttribute('data-tooltip');
    if (nonEmpty(describedText(node))) return describedText(node);
    const label = node.getAttribute('aria-label');
    if (nonEmpty(label) && REASON_WORDS.test(label) && label.trim() !== (element.textContent || '').trim()) return label;
  }
  return '';
};
const nameOf = (element) => {
  const label = element.getAttribute('aria-label')
    || (element.id && document.querySelector(`label[for="${element.id}"]`)?.textContent)
    || element.closest('label')?.textContent
    || element.textContent
    || element.getAttribute('placeholder')
    || element.getAttribute('name')
    || element.value
    || '';
  const kind = element.tagName.toLowerCase() + (element.type && element.tagName === 'INPUT' ? `[${element.type}]` : '');
  return `${kind} "${label.replace(/\s+/g, ' ').trim().slice(0, 60)}"`;
};
// Exempt: a control under the busy screen. The WindowLoadScreen overlay makes
// the rest of the window inert and says itself what is going on, so what it
// covers needs no reason of its own.
const underBusyScreen = (element) => Boolean(element.closest('[inert]'));
// Other exemptions, each with why:
// - The "Cloud dataset" input on the start page: not built yet; its reason is
//   its own visible "Coming soon" badge, inside the button (reason shown as
//   text right beside it; sourceConnections.js marks it disabled).
const EXEMPT = [
  (element) => element.matches('.source_window_flow_connection, .source_window_connection_grid button') && /Coming soon/.test(element.textContent || ''),
];
const exempt = (element) => underBusyScreen(element) || EXEMPT.some((rule) => rule(element));
// The disabled controls in the window that give no reason.
const unexplained = () => [...document.body.querySelectorAll(CONTROLS)]
  .filter((element) => element.tagName !== 'INPUT' || element.type !== 'hidden')
  .filter(isGreyed)
  .filter((element) => !exempt(element))
  .filter((element) => !reasonOf(element))
  .map(nameOf);
// At least one control must be greyed, or the state is not the one meant.
const greyedCount = () => [...document.body.querySelectorAll(CONTROLS)].filter(isGreyed).length;

// ---- Known gaps (2026-12-24) ---------------------------------------------
// Greyed controls found without a reason. Listed per state so the check still
// runs there: anything new fails, and when one gets its reason the list must
// shrink (the test fails until it is taken out here). Components are not
// changed by this test.
// Every greyed control now says why (2026-12-24): keep this empty.
const KNOWN_WITHOUT_REASON = {};

// ---- The states ----------------------------------------------------------
const STATES = {
  'the start page, nothing chosen': () => mount({ mode: 'choose' }),
  'the Storage page, not connected': async () => {
    await mount(batch(STORAGE), { connect: () => { throw new Error('unreachable'); } });
    expect(state().sourceStatus).not.toBe('connected');
  },
  'the Storage page, connected': () => mount(batch(CONNECTED)),
  'the Upload page, nothing staged': () => mount(batch({ selectedConnectionType: 'upload', step: 'upload' })),
  'the Dataframe step, the action incomplete': () => mount(batch({ ...READY, rule: '', step: 'dataframe' })),
  'the Dataframe step, a dataframe made under another domain': () => mount(batch({ ...READY, step: 'dataframe' }), { configuration: CDR }),
  'the stream page, a run going (with analysis:run)': () => mount(batch({ ...READY, step: 'stream', streamStatus: 'running', streamLogFile: 'x.log' })),
  'the stream page, a run going (without analysis:run)': async () => {
    await mount(batch({ ...READY, step: 'stream', streamStatus: 'running', streamLogFile: 'x.log' }), { can: without('analysis:run') });
    expect(state().streamStatus).toBe('running');
  },
  'a terminated run': async () => {
    await mount(batch({ ...READY, step: 'stream', streamStatus: 'terminated' }));
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
  },
  'an account without source:disconnect, connected': async () => {
    await mount(batch(CONNECTED), { can: without('source:disconnect') });
    expect(state().sourceStatus).toBe('connected');
    expect(screen.queryByRole('button', { name: 'Disconnect' })).not.toBeInTheDocument();
  },
  'the Filter dialog at its 20-condition limit': async () => {
    const conditions = Array.from({ length: 20 }, () => ({ column: 'A', operator: 'equals', value: 'x', value2: '' }));
    await mount(batch({ ...READY, step: 'dataframe', dataframeFilter: { ...FILTER, rows: { ...FILTER.rows, conditions } } }));
    await press(/^Filter dataframe/);
    const dialog = screen.getByRole('dialog', { name: 'Filter dataframe' });
    await userEvent.click(within(dialog).getByRole('tab', { name: /Rows/ }));
    expect(within(dialog).getByRole('button', { name: 'Add condition' })).toBeDisabled();
  },
  'Map columns, nothing changed': async () => {
    const info = { ...READY.dataframeInfo, missingFields: ['ACCOUNTNO'], sourceColumns: ['PAYER ACC'], ownMapping: {} };
    await mount(batch({ ...READY, dataframeInfo: info, step: 'dataframe' }));
    await press(/^Map columns/);
    expect(screen.getByRole('button', { name: 'Make it again' })).toBeDisabled();
  },
};

describe('every greyed control in the Source window says why', () => {
  it.each(Object.keys(STATES))('%s', async (name) => {
    await STATES[name]();
    expect(greyedCount()).toBeGreaterThan(0);
    expect(unexplained()).toEqual(KNOWN_WITHOUT_REASON[name] || []);
  });
});
