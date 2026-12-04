// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import {
  WALKTHROUGH_STEPS, endWalkthrough, getWalkthrough, hasSeenWalkthrough, markWalkthroughSeen,
  startWalkthrough, stepWalkthrough, walkthroughStepsFor,
} from './walkthrough.js';

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  endWalkthrough();
});

// A workspace with the launcher buttons given.
const workspace = (buttons) => {
  document.body.innerHTML = `
    <nav aria-label="Workspace launcher">${buttons.map((name) => `<button aria-label="${name}"></button>`).join('')}</nav>
    <section aria-label="Quick analysis"></section>
    <aside aria-label="Workspace context"></aside>
    <footer class="workspace_home_footer"><button class="workspace_home_footer_round_btn"></button><nav></nav></footer>`;
};
const ids = (steps) => steps.map((step) => step.id);

describe('the guided tour (owner, 2026-12-01)', () => {
  it('an analyst: every step, from the welcome to the end', () => {
    workspace(['Source', 'Reports', 'Tasks', 'Settings', 'Analyst note', 'Switch to docked tabs', 'Sign out']);
    expect(ids(walkthroughStepsFor(() => true))).toEqual(WALKTHROUGH_STEPS.map((step) => step.id));
  });

  it('a view-only account: only what it can use (no Source, quick analysis, Tasks or note)', () => {
    workspace(['Reports', 'Settings', 'Switch to docked tabs', 'Sign out']);
    const steps = ids(walkthroughStepsFor((permission) => permission !== 'analysis:run'));
    expect(steps).toEqual(['welcome', 'launcher', 'reports', 'right', 'system', 'layout', 'settings', 'footer', 'signout', 'done']);
  });

  it('moves on and back, and ends after the last step', () => {
    workspace(['Settings']);
    startWalkthrough(() => true);
    const { steps } = getWalkthrough();
    expect(getWalkthrough().index).toBe(0);
    stepWalkthrough(-1);
    expect(getWalkthrough().index).toBe(0);
    stepWalkthrough(1);
    stepWalkthrough(1);
    stepWalkthrough(-1);
    expect(getWalkthrough().index).toBe(1);
    for (let index = 1; index < steps.length; index += 1) stepWalkthrough(1);
    expect(getWalkthrough()).toBeNull();
  });

  it('remembers who has seen it, per user, in this browser', () => {
    expect(hasSeenWalkthrough('ana')).toBe(false);
    markWalkthroughSeen('ana');
    expect(hasSeenWalkthrough('ana')).toBe(true);
    expect(hasSeenWalkthrough('ben')).toBe(false);
    expect(hasSeenWalkthrough('')).toBe(false);
  });
});
