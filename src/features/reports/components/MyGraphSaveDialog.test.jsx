// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

import MyGraphSaveDialog from './MyGraphSaveDialog.jsx';

afterEach(cleanup);

// reports-C gaps 8 and 10 (2026-12-25).
describe('Save to My graphs popup', () => {
  it('a blank name greys Save and says why', () => {
    render(<MyGraphSaveDialog onSave={vi.fn()} onCancel={vi.fn()} />);
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    expect(save).toHaveAttribute('title', 'Give the graph a name.');
    fireEvent.change(screen.getByPlaceholderText(/Hub accounts, first pass/), { target: { value: 'Hubs' } });
    expect(save).toBeEnabled();
    expect(save).not.toHaveAttribute('title');
  });

  it('a window not tied to a saved graph is told, before saving, that it makes a new graph', () => {
    render(<MyGraphSaveDialog initialName="Graph" onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByText('Saved as a new graph. To save a new version of a graph already in My graphs, open it from Reports ▸ My graphs first.')).toBeInTheDocument();
  });

  it('a tied window says which version it makes, and why the name is greyed', () => {
    render(<MyGraphSaveDialog tied={{ id: 'g1', name: 'Hubs', version: 3 }} initialName="Hubs" onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByText('Saved as version 4 of this graph. Its earlier versions stay in its history.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Hubs')).toHaveAttribute('title', expect.stringContaining('Save as a new graph instead'));
  });

  it('a blocked save says the reason on the button too', () => {
    render(<MyGraphSaveDialog initialName="Hubs" saveBlocked="Wait for the graph to finish loading." onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('title', 'Wait for the graph to finish loading.');
  });
});
