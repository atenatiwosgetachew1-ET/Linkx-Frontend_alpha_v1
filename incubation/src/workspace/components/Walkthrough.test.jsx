// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import Walkthrough from './Walkthrough.jsx';
import { endWalkthrough, getWalkthrough, startWalkthrough } from '../lib/walkthrough.js';
import { subscribeHelpRequests } from '../state/helpRequests.js';

afterEach(() => {
  act(() => endWalkthrough());
  cleanup();
  document.body.innerHTML = '';
});

const begin = () => {
  document.body.insertAdjacentHTML('beforeend', '<nav aria-label="Workspace launcher"><button aria-label="Settings"></button></nav>');
  render(<Walkthrough />);
  act(() => startWalkthrough(() => true));
};

describe('the guided tour card (owner, 2026-12-01)', () => {
  it('shows a step with its count; Start, Next and Back move it; the arrow keys too', () => {
    begin();
    expect(screen.getByRole('dialog', { name: 'Welcome to Linkx' })).toBeInTheDocument();
    expect(screen.getByText(/^1 of \d+$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('dialog', { name: 'The launcher' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('dialog', { name: 'The launcher' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: 'Welcome to Linkx' })).toBeInTheDocument();
  });

  it('Esc and Skip tour leave it', () => {
    begin();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(getWalkthrough()).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(() => startWalkthrough(() => true));
    fireEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    expect(getWalkthrough()).toBeNull();
  });

  it('Learn more opens Help at the step’s section and ends the tour', () => {
    begin();
    const asked = [];
    const off = subscribeHelpRequests((chapter, heading) => asked.push([chapter, heading]));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Learn more' }));
    expect(asked).toEqual([['workspace', 'The launcher']]);
    expect(getWalkthrough()).toBeNull();
    off();
  });
});
