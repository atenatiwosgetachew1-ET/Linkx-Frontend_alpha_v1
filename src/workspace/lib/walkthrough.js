// The guided tour of the workspace (owner, 2026-12-01): on a user's first
// arrival in this browser, and again from Help ▸ Take the tour (2026-12-02).
// Each step lights one part of the workspace with a short card; Learn more
// opens Help at the section that says it all.
//
// A step is shown only when its part is on screen (the launcher already
// hides what an account cannot use) and, where it says so, when the account
// may use it, so a view-only account gets a shorter tour.
//
// "Seen" is kept in this browser per user (like the other personal
// preferences): one small mark, nothing else.
import { useSyncExternalStore } from 'react';

const SEEN_KEY = 'linkx.walkthrough.seen.v1';
const MAX_OWNERS = 20;

const launcherButton = (...names) => () => {
  const nav = document.querySelector('nav[aria-label="Workspace launcher"]');
  if (!nav) return null;
  return [...nav.querySelectorAll('button')].find((button) => names.includes((button.getAttribute('aria-label') || button.textContent || '').trim())) || null;
};
const element = (selector) => () => document.querySelector(selector);

// target: the part to light (null: a card in the middle). can(permission):
// the account's check. help: [chapter id, section heading] for Learn more.
export const WALKTHROUGH_STEPS = Object.freeze([
  {
    id: 'welcome',
    title: 'Welcome to Linkx',
    body: 'A short tour of your workspace: where things are and what they are for. It takes about a minute. Use the arrow keys, or Esc to leave it at any time.',
    help: ['welcome', ''],
  },
  {
    id: 'launcher',
    target: element('nav[aria-label="Workspace launcher"]'),
    title: 'The launcher',
    body: 'Every window opens from here. It shows only what your account can use, so a colleague may see more or fewer buttons than you.',
    help: ['workspace', 'The launcher'],
  },
  {
    id: 'source',
    target: launcherButton('Source'),
    title: 'Source windows',
    body: 'A full analysis: choose where the data comes from, prepare it as a dataframe, and run Link Analysis, a mapping or a store. Up to three analysis sessions at once.',
    help: ['source-window', ''],
  },
  {
    id: 'quick',
    target: element('section[aria-label="Quick analysis"]'),
    when: (can) => can('analysis:run'),
    title: 'Quick analysis',
    body: 'A short run with the session’s settings: one file, the last hour of a source, or the next 15 minutes of a live one. For anything bigger, use a Source window.',
    help: ['quick-analysis', ''],
  },
  {
    id: 'reports',
    target: launcherButton('Reports'),
    title: 'Reports',
    body: 'Service evidence and system reports, and the STR alerts sent to you. Open a record to read it, open its graph, or download its report.',
    help: ['reports-and-evidence', 'The three tabs'],
  },
  {
    id: 'tasks',
    target: launcherButton('Tasks'),
    title: 'Tasks',
    body: 'Every analysis is a task here: follow it while it runs, then read its verdict, flags and log, open its graph, or save it as evidence.',
    help: ['tasks', ''],
  },
  {
    id: 'right',
    target: element('aside[aria-label="Workspace context"]'),
    title: 'The right panel',
    body: 'Your session at a glance, and, with a Graph, Table or Chart window in front, its details, filters, settings and the co-analyst.',
    help: ['workspace', 'The right panel'],
  },
  {
    id: 'system',
    target: element('.workspace_home_footer_round_btn'),
    title: 'The system panel',
    body: 'This button scrolls to the system panel: your work, your session and, for your access, the team and the Service, in figures.',
    help: ['workspace', 'The system panel'],
  },
  {
    id: 'layout',
    target: launcherButton('Switch to docked tabs', 'Switch to floating windows'),
    title: 'Floating or docked',
    body: 'Switch between docked tabs and floating windows. Use the Presentation button just below to show graphs, charts and tables in a full-screen grid.',
    help: ['windows', 'Docked tabs'],
  },
  {
    id: 'note',
    target: launcherButton('Analyst note'),
    title: 'Your analyst note',
    body: 'A private sticky note for your own reminders, saved as you type and kept for 30 days.',
    help: ['analyst-note', ''],
  },
  {
    id: 'settings',
    target: launcherButton('Settings'),
    title: 'Settings',
    body: 'Your profile and preferences: the theme and your own inactivity times.',
    help: ['preferences', ''],
  },
  {
    id: 'footer',
    target: element('.workspace_home_footer nav'),
    title: 'Help, always at hand',
    body: 'Help holds the whole manual, with a search. The Privacy Policy, Terms of Service and Contact Us are here too.',
    help: ['workspace', 'The footer'],
  },
  {
    id: 'signout',
    target: launcherButton('Sign out'),
    title: 'Locking and signing out',
    body: 'An idle workspace warns, then locks, then signs you out. Sign out here when you are done; Linkx says first if anything would be lost.',
    help: ['lock-and-sign-out', ''],
  },
  {
    id: 'done',
    title: 'You are all set',
    body: 'That is the workspace. Find everything else in Help, where you can also take this tour again.',
    help: ['welcome', ''],
  },
]);

// The steps for this account, now: those whose part is on screen and that
// the account may use.
export const walkthroughStepsFor = (can = () => true, steps = WALKTHROUGH_STEPS) => steps.filter((step) => (
  (!step.when || step.when(can)) && (!step.target || Boolean(step.target()))
));

/* ── Seen, per user, in this browser ────────────────────────────────── */

const readSeen = () => {
  try {
    const value = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

export const hasSeenWalkthrough = (owner) => Boolean(owner) && Boolean(readSeen()[String(owner)]);

export const markWalkthroughSeen = (owner) => {
  if (!owner) return;
  try {
    const seen = { ...readSeen(), [String(owner)]: Date.now() };
    // The newest few users only: a shared workstation does not grow it for ever.
    const kept = Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, MAX_OWNERS);
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the tour may show again; nothing else depends on it.
  }
};

/* ── The tour now ────────────────────────────────────────────────────── */

// { steps, index } while it runs, null otherwise.
let state = null;
const listeners = new Set();
const emit = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getWalkthrough = () => state;
export const useWalkthrough = () => useSyncExternalStore(subscribe, getWalkthrough);

export const startWalkthrough = (can) => {
  const steps = walkthroughStepsFor(can);
  if (steps.length) emit({ steps, index: 0 });
};
// Another tour's steps, ready to show (a window tour, windowTours.js).
export const startTourSteps = (steps) => {
  if (Array.isArray(steps) && steps.length) emit({ steps, index: 0 });
};
export const stepWalkthrough = (by) => {
  if (!state) return;
  const index = state.index + by;
  if (index < 0) return;
  if (index >= state.steps.length) emit(null);
  else emit({ ...state, index });
};
export const endWalkthrough = () => emit(null);

/* ── Asked for from elsewhere (Help ▸ Take the tour) ─────────────────── */

const requests = new Set();
export const requestWalkthrough = () => requests.forEach((listener) => listener());
export const subscribeWalkthroughRequests = (listener) => {
  requests.add(listener);
  return () => requests.delete(listener);
};
