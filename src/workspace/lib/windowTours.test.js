// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { WINDOW_TOURS, getTourWindow, hasSeenWindowTour, hasWindowTour, markWindowTourSeen, setTourWindow, windowRoot, windowTourReady, windowTourSteps } from './windowTours.js';
import { getWalkthrough, endWalkthrough, startTourSteps, stepWalkthrough } from './walkthrough.js';

afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); endWalkthrough(); setTourWindow(null); });

describe('window tours (2026-12-27)', () => {
  it('the five main windows have one; others do not', () => {
    expect(Object.keys(WINDOW_TOURS).sort()).toEqual(['configuration', 'graph', 'reports', 'source', 'tasks']);
    expect(hasWindowTour('table')).toBe(false);
    Object.values(WINDOW_TOURS).forEach((tour) => {
      expect(tour.steps[0].target).toBeUndefined(); // an introduction first
      tour.steps.forEach((step) => expect(step.help?.[0]).toBeTruthy());
    });
  });

  it('steps are looked for inside that window only; a part not on screen is left out', () => {
    document.body.innerHTML = `
      <article data-window-root-id="tasks-1"><div class="tasks_window"><div class="tasks_filter">f</div><div class="tasks_list">l</div></div></article>
      <article data-window-root-id="tasks-2"><div class="tasks_window"><div class="tasks_session_meter">m</div></div></article>`;
    const root = windowRoot('tasks-1');
    expect(windowTourReady('tasks', root)).toBe(true);
    const steps = windowTourSteps('tasks', root);
    expect(steps.map((step) => step.id)).toEqual(['intro', 'filter', 'list']);
    expect(steps[1].target().textContent).toBe('f');
    expect(steps.every((step) => step.overWindows)).toBe(true);
  });

  it('a docked window is found by its body', () => {
    document.body.innerHTML = '<div data-window-body-id="reports-3" style="display: contents"><div class="reports_window"><div class="reports_tabs">t</div></div></div>';
    expect(windowTourReady('reports', windowRoot('reports-3'))).toBe(true);
    expect(windowTourReady('reports', windowRoot('reports-4'))).toBe(false);
  });

  it('seen is kept per user and window kind', () => {
    markWindowTourSeen('1|ana', 'graph');
    expect(hasSeenWindowTour('1|ana', 'graph')).toBe(true);
    expect(hasSeenWindowTour('1|ana', 'source')).toBe(false);
    expect(hasSeenWindowTour('2|ben', 'graph')).toBe(false);
    expect(hasSeenWindowTour('', 'graph')).toBe(false);
    expect(Object.keys(JSON.parse(localStorage.getItem('linkx.windowTours.seen.v1'))['1|ana'])).toEqual(['graph']);
  });

  it('the window in front is offered only when it has a tour and is not minimized', () => {
    setTourWindow({ id: 'graph-1', type: 'graph' });
    expect(getTourWindow()).toEqual({ id: 'graph-1', type: 'graph' });
    setTourWindow({ id: 'table-1', type: 'table' });
    expect(getTourWindow()).toBeNull();
    setTourWindow({ id: 'graph-1', type: 'graph', minimized: true });
    expect(getTourWindow()).toBeNull();
  });

  it('runs on the workspace tour\'s card', () => {
    startTourSteps([{ id: 'a', title: 'A', body: '' }, { id: 'b', title: 'B', body: '' }]);
    expect(getWalkthrough().steps.map((step) => step.id)).toEqual(['a', 'b']);
    stepWalkthrough(1);
    stepWalkthrough(1);
    expect(getWalkthrough()).toBeNull();
    startTourSteps([]);
    expect(getWalkthrough()).toBeNull();
  });
});
