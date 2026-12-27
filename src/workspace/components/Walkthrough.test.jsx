// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import Walkthrough from './Walkthrough.jsx';
import { endWalkthrough, getWalkthrough, startWalkthrough } from '../lib/walkthrough.js';
import { setWorkspaceLocked } from '../../shared/session/workspaceLock.js';

afterEach(() => {
  cleanup();
  act(() => endWalkthrough());
  setWorkspaceLocked(false);
});

// Owner, 2026-12-26: the lock screen lets nothing else be used.
describe('the guided tour and the lock screen', () => {
  it('is held while locked (its keys do nothing) and goes on at the same step', async () => {
    render(<Walkthrough />);
    act(() => startWalkthrough(() => true));
    expect(screen.getByRole('dialog')).toHaveTextContent('Welcome to Linkx');
    act(() => setWorkspaceLocked(true));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.keyboard('{ArrowRight}{Escape}');
    expect(getWalkthrough()?.index).toBe(0);
    act(() => setWorkspaceLocked(false));
    expect(screen.getByRole('dialog')).toHaveTextContent('Welcome to Linkx');
  });
});
