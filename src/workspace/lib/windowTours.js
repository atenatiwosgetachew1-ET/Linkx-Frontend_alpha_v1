// Window tours (owner, 2026-12-27; docs/post-sale-backlog.md §2): a short
// guided tour the first time each of the main windows opens, shown with the
// workspace tour's spotlight and card (walkthrough.js, Walkthrough.jsx).
// Help ▸ Tour this window shows it again for the window in front.
//
// A step's target is looked for inside that window only (or in the whole
// page with global: true). A step whose part is not on screen is left out,
// so an account sees only what it can use (the windows already hide the
// rest). "Seen" is kept in this browser per user and window kind: one small
// mark each, nothing else (like the workspace tour).
import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';

const SEEN_KEY = 'linkx.windowTours.seen.v1';
const MAX_OWNERS = 20;

const inside = (selector) => (root) => root?.querySelector?.(selector) || null;
const onPage = (selector) => () => document.querySelector(selector);

// ready: the part that says the window has finished loading.
export const WINDOW_TOURS = Object.freeze({
  [WORKSPACE_WINDOW_TYPES.SOURCE]: {
    ready: '.source_window_body',
    steps: [
      { id: 'intro', title: 'The Source window', body: 'A full analysis in three steps: choose where the data comes from, prepare it as a dataframe, then run it. This tour shows the first page.', help: ['source-window', ''] },
      { id: 'modes', target: inside('.source_window_flow_modes'), title: 'Input mode', body: 'Batch works on data that is already there: files, storage or a search. Live follows a message broker as the data arrives.', help: ['source-window', 'Step 1: choose the mode and input'] },
      { id: 'connections', target: inside('.source_window_flow_connections'), title: 'Where the data comes from', body: 'Choose the input. Only the inputs your account may use can be chosen.', help: ['source-input', ''] },
      { id: 'needs', target: inside('.source_window_flow_needs'), title: 'What you need', body: 'What your choice needs, what the configuration already holds for it, and how many analysis sessions are in use. From the next page on, this panel lists the steps of your path.', help: ['source-window', 'The steps panel'] },
      { id: 'session', target: inside('.source_window_session_chip'), title: 'This window’s session', body: 'Each Source window is one analysis session, with its own number.', help: ['source-window', 'Sessions and window numbers'] },
      { id: 'continue', target: inside('.source_window_choose_footer'), title: 'Continue', body: 'Continue takes you to the next step. Closing the window while a run is going asks first whether to keep it running.', help: ['source-window', 'Closing the window'] },
    ],
  },
  [WORKSPACE_WINDOW_TYPES.GRAPH]: {
    ready: '.graph_window_stage',
    steps: [
      { id: 'intro', title: 'The Graph window', body: 'The entities and links of an analysis, drawn as a graph. This tour shows the parts of the window.', help: ['graph', 'The parts of the window'] },
      { id: 'toolbar', target: inside('.graph_window_toolbar'), title: 'The toolbar', body: 'How much is drawn, then the History, Edit, File and View tools. Only the tools your account may use are shown.', help: ['graph', 'The toolbar'] },
      { id: 'tabs', target: inside('.graph_relationship_tabs'), title: 'Relationship tabs', body: 'Show one kind of relationship at a time, or All.', help: ['graph', 'Relationship tabs'] },
      { id: 'canvas', target: inside('.graph_canvas'), title: 'The drawing', body: 'Click to select, drag to move, scroll to zoom. Right-click a node, a link or the background for what you can do there.', help: ['graph-canvas', ''] },
      { id: 'cards', target: inside('.graph_overlay_dock .graph_overlay_panel'), title: 'On-graph cards', body: 'Graph alerts, pinned evidence and merged or grouped entities. Click a card to open it.', help: ['graph-cards', ''] },
      { id: 'timeline', target: inside('.graph_timeline'), title: 'The timeline', body: 'Choose a date field and play the graph through time.', help: ['graph-timeline-map', ''] },
      { id: 'panel', target: onPage('aside[aria-label="Workspace context"]'), global: true, title: 'The right panel', body: 'With this window in front, the right panel shows its details, filters and settings.', help: ['graph-panel', ''] },
    ],
  },
  [WORKSPACE_WINDOW_TYPES.REPORTS]: {
    ready: '.reports_window',
    steps: [
      { id: 'intro', title: 'Reports', body: 'The alerts sent to you, system reports, Service evidence and your saved graphs, each in its own tab.', help: ['reports-and-evidence', ''] },
      { id: 'tabs', target: inside('.reports_tabs'), title: 'The tabs', body: 'You see only the tabs your account may read.', help: ['reports-and-evidence', 'The three tabs'] },
      { id: 'toolbar', target: inside('.reports_toolbar'), title: 'Finding a record', body: 'Search, filter by status, sort, or reset the filters.', help: ['reports-and-evidence', 'Finding a record'] },
      { id: 'list', target: inside('.reports_list'), title: 'The list', body: 'Click a record to read its details and findings, and to open its graph.', help: ['reports-and-evidence', 'The columns'] },
      { id: 'footer', target: inside('.reports_footer'), title: 'The footer', body: 'Refresh the list, move between pages and, where your account may, download the list.', help: ['reports-and-evidence', 'Pages'] },
    ],
  },
  [WORKSPACE_WINDOW_TYPES.TASKS]: {
    ready: '.tasks_window',
    steps: [
      { id: 'intro', title: 'Analysis tasks', body: 'Every analysis is a task here, from the moment it starts until it is no longer kept.', help: ['tasks', ''] },
      { id: 'meter', target: inside('.tasks_session_meter'), title: 'Sessions in use', body: 'How many analysis sessions you are using, out of the number you may have.', help: ['tasks', 'The top of the window'] },
      { id: 'filter', target: inside('.tasks_filter'), title: 'Filters', body: 'Show all tasks, or only those running, completed, stopped or failed, kept, run with your own settings, or saved.', help: ['tasks', 'The top of the window'] },
      { id: 'list', target: inside('.tasks_list'), title: 'The list', body: 'Running tasks first, then the history. Choose one to see it.', help: ['tasks', 'The list'] },
      { id: 'detail', target: inside('.tasks_detail'), title: 'The task', body: 'Its verdict and flags, what was run, and its activity log. A running task can be stopped here.', help: ['tasks-task', ''] },
    ],
  },
  [WORKSPACE_WINDOW_TYPES.CONFIGURATION]: {
    ready: '.configuration_window_body .settings_window_surface',
    steps: [
      { id: 'intro', title: 'Configuration', body: 'The settings the Service uses for analysis. What you can see and change depends on your access.', help: ['configuration', ''] },
      { id: 'tabs', target: inside('nav[aria-label="Configuration tabs"]'), title: 'The tabs', body: 'Each tab holds one part of the configuration. You see only the tabs your account may use.', help: ['configuration', 'Who sees what'] },
      { id: 'surface', target: inside('.settings_window_surface'), title: 'The settings', body: 'The settings of the tab you chose.', help: ['configuration', ''] },
      { id: 'footer', target: inside('.settings_window_footer'), title: 'The footer', body: 'What state the window is in, and its buttons. Changes are kept only when they are saved.', help: ['configuration', 'The footer'] },
    ],
  },
});

export const hasWindowTour = (type) => Boolean(WINDOW_TOURS[type]);

// The window's element: a floating window, or the docked window's body.
export const windowRoot = (windowId) => (typeof document === 'undefined' ? null : (
  document.querySelector(`[data-window-root-id="${windowId}"]`) || document.querySelector(`[data-window-body-id="${windowId}"]`)
));

export const windowTourReady = (type, root) => Boolean(WINDOW_TOURS[type] && root?.querySelector?.(WINDOW_TOURS[type].ready));

// The steps for this window now: each target bound to the window, those not
// on screen left out. Help opens over the windows (they stay as they are).
export const windowTourSteps = (type, root) => {
  const tour = WINDOW_TOURS[type];
  if (!tour || !root) return [];
  return tour.steps
    .map((step) => ({ ...step, overWindows: true, target: step.target ? () => step.target(root) : undefined }))
    .filter((step) => !step.target || Boolean(step.target()));
};

/* ── The window in front, and Help ▸ Tour this window ─────────────────── */

// Set by the workspace: the window in front ({ id, type }) when it has a
// tour, null otherwise. Help offers Tour this window for it.
let front = null;
export const setTourWindow = (windowItem) => {
  front = windowItem && hasWindowTour(windowItem.type) && !windowItem.minimized ? { id: windowItem.id, type: windowItem.type } : null;
};
export const getTourWindow = () => front;
const requests = new Set();
export const requestWindowTour = () => requests.forEach((listener) => listener());
export const subscribeWindowTourRequests = (listener) => {
  requests.add(listener);
  return () => requests.delete(listener);
};

/* ── Seen, per user and window kind, in this browser ─────────────────── */

const readSeen = () => {
  try {
    const value = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

export const hasSeenWindowTour = (owner, type) => Boolean(owner) && Boolean(readSeen()[String(owner)]?.[type]);

export const markWindowTourSeen = (owner, type) => {
  if (!owner || !type) return;
  try {
    const seen = readSeen();
    const mine = { ...(seen[String(owner)] || {}), [type]: Date.now() };
    const next = { ...seen, [String(owner)]: mine };
    // The newest few users only: a shared workstation does not grow it for ever.
    const newest = (marks) => Math.max(0, ...Object.values(marks || {}).map(Number).filter(Number.isFinite));
    const kept = Object.entries(next).sort((a, b) => newest(b[1]) - newest(a[1])).slice(0, MAX_OWNERS);
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the tour may show again; nothing else depends on it.
  }
};
