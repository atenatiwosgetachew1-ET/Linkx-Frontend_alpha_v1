// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import ErrorBoundary, { AppFailedScreen, WindowFailedScreen } from './ErrorBoundary.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const Broken = () => {
  throw new TypeError('Cannot read account 1000234567890123');
};

// Quality audit F-005 (2026-12-03): one part that fails to draw must not
// empty the page.
it('a window that fails says so, and its neighbours stay on screen', () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <>
      <ErrorBoundary scope="graph window" fallback={<WindowFailedScreen />}><Broken /></ErrorBoundary>
      <ErrorBoundary scope="table window" fallback={<WindowFailedScreen />}><p>Table rows</p></ErrorBoundary>
    </>,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('This window ran into a problem.');
  expect(screen.getByRole('alert')).toHaveTextContent('Close it and open it again.');
  expect(screen.getByText('Table rows')).toBeInTheDocument();
  // The log names the part and the kind of error, never the error's text
  // (it can quote a value from a record).
  const ours = errors.mock.calls.filter(([prefix]) => prefix === '[ui]');
  expect(ours).toEqual([['[ui]', 'graph window failed to draw', { name: 'TypeError' }]]);
});

it('the app as a whole falls back to a page with Reload', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<ErrorBoundary scope="app" fallback={<AppFailedScreen />}><Broken /></ErrorBoundary>);
  expect(screen.getByRole('alert')).toHaveTextContent('Linkx ran into a problem.');
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
});
