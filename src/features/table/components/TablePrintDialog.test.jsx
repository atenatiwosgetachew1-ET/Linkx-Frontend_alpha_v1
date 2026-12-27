// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import TablePrintDialog from './TablePrintDialog.jsx';

afterEach(cleanup);

const columns = (count) => [{ key: '@label', label: 'Label' }, ...Array.from({ length: count - 1 }, (_, index) => ({ key: `c${index}`, label: `Column ${index}` }))];

describe('TablePrintDialog', () => {
  it('many columns: says they continue on more pages in sets (Label repeated); fewer in landscape, none when they fit', async () => {
    const view = render(<TablePrintDialog rowCounts={{ shown: 10, all: 10, selected: 0 }} columns={columns(14)} compose={vi.fn(async () => null)} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    // Auto: landscape past 6 columns.
    expect(screen.getByRole('note')).toHaveTextContent('14 columns: printed in about 2 page sets, Label repeated in each (no column narrower than 28 mm). Untick columns for fewer.');
    await userEvent.click(screen.getByRole('radio', { name: /^Portrait/ }));
    expect(screen.getByRole('note')).toHaveTextContent('about 3 page sets');
    expect(screen.getByRole('note')).toHaveTextContent('Landscape needs fewer.');
    view.rerender(<TablePrintDialog rowCounts={{ shown: 10, all: 10, selected: 0 }} columns={columns(5)} compose={vi.fn(async () => null)} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    cleanup();
    render(<TablePrintDialog rowCounts={{ shown: 10, all: 10, selected: 0 }} columns={columns(5)} compose={vi.fn(async () => null)} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });
});

// Reports ▸ Download list (owner decision 2026-12-03): the columns on a layer
// of their own, and one more choice as a list.
describe('TablePrintDialog: columns on their own layer, and an extra choice', () => {
  const columns = [{ key: 'a', label: 'Alpha', hidden: false }, { key: 'b', label: 'Beta', hidden: true }];
  const setup = (props = {}) => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const onCancel = vi.fn();
    render(<TablePrintDialog title="Download list" rowCounts={{ shown: 3 }} columns={columns} columnsInLayer compose={() => null} onSubmit={onSubmit} onCancel={onCancel} {...props} />);
    return { onSubmit, onCancel };
  };

  it('shows the count, opens the layer, and Esc closes the layer before the popup', async () => {
    const { onSubmit, onCancel } = setup();
    expect(screen.queryByRole('checkbox', { name: 'Beta' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2 chosen')).toBeInTheDocument();
    // All, on the popup: half-marked for some, ticked for all, and it ticks all.
    const allBox = () => screen.getAllByRole('checkbox', { name: /^All/ })[0];
    expect(allBox().indeterminate).toBe(true);
    fireEvent.click(allBox());
    expect(allBox().checked).toBe(true);
    expect(allBox().indeterminate).toBe(false);
    expect(screen.getByText('2 of 2 chosen')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Choose columns…' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Beta/ }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('checkbox', { name: /Beta/ })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2 chosen')).toBeInTheDocument();
    expect(allBox().indeterminate).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ columnKeys: ['a'], action: 'download' })));
    // Once the PDF is made (not while busy), Esc closes the popup.
    await waitFor(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalled();
    });
  });

  it('the extra choice is shown only with something to choose, and is given back', async () => {
    const choice = { section: 'Entities', label: 'Identify leading entities by', hint: 'Hint', options: [{ value: '', label: 'As listed' }, { value: 'entity_id', label: 'Entity ID' }], value: '' };
    const { onSubmit } = setup({ choice });
    fireEvent.change(screen.getByLabelText('Identify leading entities by'), { target: { value: 'entity_id' } });
    fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ choice: 'entity_id' })));
  });

  it('Enter does the default action: Download PDF for the Reports list (2026-12-25), Print otherwise', async () => {
    const { onSubmit } = setup({ defaultAction: 'download', choice: { section: 'Entities', label: 'Identify by', hint: '', options: [{ value: '', label: 'Listed' }, { value: 'x', label: 'X' }], value: '' } });
    expect(screen.getByRole('button', { name: 'Download PDF' })).toHaveClass('is-primary');
    expect(screen.getByRole('button', { name: 'Print' })).not.toHaveClass('is-primary');
    fireEvent.submit(screen.getByRole('combobox', { name: 'Identify by' }).closest('form'));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].action).toBe('download');
    cleanup();
    const second = setup();
    fireEvent.submit(screen.getByRole('dialog', { name: 'Download list' }));
    await waitFor(() => expect(second.onSubmit).toHaveBeenCalledTimes(1));
    expect(second.onSubmit.mock.calls[0][0].action).toBe('print');
  });

  it('greyed Download PDF and Print say why: no column chosen', async () => {
    setup();
    await userEvent.click(screen.getAllByRole('checkbox', { name: /All/ })[0]);
    await userEvent.click(screen.getAllByRole('checkbox', { name: /All/ })[0]);
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Download PDF' })).toHaveAttribute('data-tooltip', 'Choose a column to print.');
    expect(screen.getByRole('button', { name: 'Print' })).toHaveAttribute('data-tooltip', 'Choose a column to print.');
  });

  it('one option only: the choice is not shown', () => {
    setup({ choice: { section: 'Entities', label: 'Identify leading entities by', hint: '', options: [{ value: '', label: 'As listed' }], value: '' } });
    expect(screen.queryByLabelText('Identify leading entities by')).not.toBeInTheDocument();
  });
});
