// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AnalystNote from './AnalystNote.jsx';
import { NOTE_WORD_LIMIT, getAnalystNote, loadAnalystNote, resetAnalystNote, toggleAnalystNote } from '../lib/analystNote.js';

describe('AnalystNote', () => {
  beforeEach(() => { loadAnalystNote('user:a'); });
  afterEach(() => { cleanup(); resetAnalystNote(); sessionStorage.clear(); });

  it('shows nothing until opened, then takes text with a word count', () => {
    render(<AnalystNote />);
    expect(screen.queryByRole('region', { name: 'Analyst note' })).toBeNull();
    act(() => toggleAnalystNote());
    fireEvent.change(screen.getByRole('textbox', { name: 'Note text' }), { target: { value: 'call the branch' } });
    expect(screen.getByText(`3 / ${NOTE_WORD_LIMIT} words`)).toBeInTheDocument();
    expect(getAnalystNote().text).toBe('call the branch');
  });

  it('cuts pasted text at the word limit and says so', () => {
    render(<AnalystNote />);
    act(() => toggleAnalystNote());
    const long = Array.from({ length: NOTE_WORD_LIMIT + 1 }, () => 'w').join(' ');
    fireEvent.change(screen.getByRole('textbox', { name: 'Note text' }), { target: { value: long } });
    expect(screen.getByText(`Cut to ${NOTE_WORD_LIMIT} words.`)).toHaveAttribute('role', 'status');
  });

  it('clears only after asking, and closes', () => {
    render(<AnalystNote />);
    act(() => toggleAnalystNote());
    const clear = screen.getByRole('button', { name: 'Clear the note' });
    expect(clear).toBeDisabled();
    expect(clear).toHaveAttribute('data-tooltip', 'Nothing to clear');
    fireEvent.change(screen.getByRole('textbox', { name: 'Note text' }), { target: { value: 'keep me' } });
    expect(clear).toHaveAttribute('data-tooltip', 'Clear');
    fireEvent.click(clear);
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(getAnalystNote().text).toBe('keep me');
    fireEvent.click(screen.getByRole('button', { name: 'Clear the note' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(getAnalystNote().text).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Close the note' }));
    expect(screen.queryByRole('region', { name: 'Analyst note' })).toBeNull();
  });

  it('says where the text is kept, and offers the choice when it changed elsewhere', async () => {
    const answer = { text: 'from the Service', version: 2 };
    const apiFetch = vi.fn(async (path, options = {}) => {
      if (options.method === 'PUT') throw Object.assign(new Error('conflict'), { status: 409, data: { code: 'version_conflict', current: { text: 'from the laptop', version: 3 } } });
      return answer;
    });
    loadAnalystNote('user:a', apiFetch);
    render(<AnalystNote />);
    act(() => toggleAnalystNote());
    await screen.findByText('Saved');
    const box = screen.getByRole('textbox', { name: 'Note text' });
    expect(box).toHaveValue('from the Service');
    vi.useFakeTimers();
    fireEvent.change(box, { target: { value: 'mine' } });
    expect(screen.getByText('Saving…')).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    vi.useRealTimers();
    expect(screen.getByRole('alert')).toHaveTextContent('Changed in another tab or on another computer.');
    expect(box).toHaveAttribute('readonly');
    fireEvent.click(screen.getByRole('button', { name: 'The other' }));
    expect(box).toHaveValue('from the laptop');
    expect(screen.getByText('Saved')).toBeInTheDocument();
  });

  it('moves and resizes with the arrow keys', () => {
    render(<AnalystNote />);
    act(() => toggleAnalystNote());
    const before = { ...getAnalystNote().box };
    fireEvent.keyDown(screen.getByLabelText('Move the note (arrow keys)'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Resize the note (arrow keys)' }), { key: 'ArrowRight' });
    const after = getAnalystNote().box;
    expect(after.y).toBe(72 + 16);
    expect(after.width).toBe(before.width + 16);
  });
});
