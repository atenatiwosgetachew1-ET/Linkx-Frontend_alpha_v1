// @vitest-environment jsdom
// The Save as evidence popup (2026-12-25; manual/coverage/tasks.md part B):
// the title hint and counters, Escape and focus kept inside, and the graph
// note for an STR alert's run.
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import TaskEvidenceDialog from './TaskEvidenceDialog.jsx';

afterEach(cleanup);

const open = (props = {}) => {
  const onCancel = vi.fn();
  const onSave = vi.fn(async () => ({ ok: true }));
  render(<TaskEvidenceDialog initial={{ title: 'Link Analysis #1', summary: '', includeGraph: true }} taskLabel="Link Analysis #1" onSave={onSave} onCancel={onCancel} {...props} />);
  return { onCancel, onSave };
};

describe('Save as evidence popup', () => {
  it('counts the title and summary, and says what an empty title means', async () => {
    open();
    const title = screen.getByRole('textbox', { name: 'Title' });
    expect(title).toHaveAccessibleDescription('16 of 300 characters');
    await userEvent.clear(title);
    expect(title).toHaveAccessibleDescription('Left empty, the Service names it.');
    const summary = screen.getByRole('textbox', { name: 'Summary' });
    expect(summary).toHaveAccessibleDescription('0 of 4,000 characters');
    fireEvent.change(summary, { target: { value: 'x'.repeat(4000) } });
    expect(summary).toHaveAccessibleDescription('4,000 of 4,000 characters: anything longer is cut.');
  });

  it('keeps Escape to itself', () => {
    const outside = vi.fn();
    document.addEventListener('keydown', outside);
    const { onCancel } = open();
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Title' }), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(outside).not.toHaveBeenCalled();
    document.removeEventListener('keydown', outside);
  });

  it('keeps focus inside while open: Tab and Shift+Tab wrap', async () => {
    // Something focusable around it, as the Tasks window has.
    const before = document.body.insertBefore(document.createElement('button'), document.body.firstChild);
    const after = document.body.appendChild(document.createElement('button'));
    open();
    const close = screen.getByRole('button', { name: 'Close' });
    const save = screen.getByRole('button', { name: 'Save' });
    save.focus();
    await userEvent.tab();
    expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(save).toHaveFocus();
    before.remove();
    after.remove();
  });

  it('promises no snapshot for an STR alert run: the Service adds the graph if it has one', () => {
    open({ graphFromService: true });
    expect(screen.getByRole('checkbox', { name: 'Keep a snapshot of the graph' })).toHaveAccessibleDescription('If the Service has a graph for this alert run, it adds it to the evidence (up to 5,000 relationships).');
  });
});
