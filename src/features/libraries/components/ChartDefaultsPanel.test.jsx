// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { builtinAutoMetrics, forgetChartDefaults, getChartDefaults } from '../../chart/lib/chartDefaults.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import ChartDefaultsPanel from './ChartDefaultsPanel.jsx';

const renderIn = (ui) => render(ui, { wrapper: NotificationProvider });

afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetChartDefaults();
});

describe('Libraries · Charts (Chart window defaults)', () => {
  it('shows the built-in defaults and nothing to reset', () => {
    renderIn(<ChartDefaultsPanel />);
    expect(screen.getByRole('heading', { name: 'Chart window defaults' })).toBeInTheDocument();
    expect(screen.getByText('Built-in defaults')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset to built-in' })).toBeDisabled();
    expect(within(screen.getByRole('radiogroup', { name: 'Scope' })).getByRole('radio', { name: 'Drawn' })).toBeChecked();
    expect(within(screen.getByRole('radiogroup', { name: 'Generation' })).getByRole('radio', { name: 'Automatic' })).toBeChecked();
    const global = screen.getByRole('group', { name: 'Global-Level Charts' });
    expect(within(global).getAllByRole('button', { pressed: true })).toHaveLength(builtinAutoMetrics().length);
    expect(within(screen.getByRole('group', { name: 'Node-Level Charts' })).queryByRole('button', { pressed: true })).not.toBeInTheDocument();
  });

  it('tunes the scope, the starting charts and the colours, then resets', async () => {
    renderIn(<ChartDefaultsPanel />);
    await userEvent.click(screen.getByRole('radio', { name: 'All' }));
    await userEvent.click(screen.getByRole('button', { name: 'PageRank' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Global-Level Charts' })).getByRole('button', { name: 'Reciprocity' }));
    await userEvent.selectOptions(screen.getByLabelText(/Colour schema/), 'Ocean');
    await userEvent.click(screen.getByRole('switch', { name: /Follow selection/ }));
    const saved = getChartDefaults();
    expect(saved).toMatchObject({ scope: 'all', schema: 'Ocean', follow: false });
    expect(saved.autoMetrics).toContain('pagerank');
    expect(saved.autoMetrics).not.toContain('reciprocity');
    expect(screen.getByText('Customised')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'None' }));
    expect(getChartDefaults().autoMetrics).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Reset to built-in' }));
    // Asks first.
    const ask = await screen.findByRole('dialog', { name: /Reset .* defaults\?/ });
    await userEvent.click(within(ask).getByRole('button', { name: 'Reset' }));
    expect(getChartDefaults().scope).toBe('drawn');
    expect(getChartDefaults().autoMetrics).toEqual(builtinAutoMetrics());
    expect(screen.getByText('Built-in defaults')).toBeInTheDocument();
  });

  it('with Manual generation, no chart comes up by itself', async () => {
    renderIn(<ChartDefaultsPanel />);
    await userEvent.click(screen.getByRole('radio', { name: 'Manual' }));
    expect(getChartDefaults().mode).toBe('manual');
    expect(screen.getByRole('button', { name: 'PageRank' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Global only' })).toBeDisabled();
    expect(screen.getByLabelText('Chart default figures')).toHaveTextContent('manual generation');
  });

  it('says why None and Global only are greyed', async () => {
    renderIn(<ChartDefaultsPanel />);
    await userEvent.click(screen.getByRole('button', { name: 'None' }));
    expect(screen.getByRole('button', { name: 'None' })).toHaveAttribute('title', 'No starting charts are chosen.');
    await userEvent.click(screen.getByRole('radio', { name: 'Manual' }));
    expect(screen.getByRole('button', { name: 'Global only' })).toHaveAttribute('title', 'Generation is Manual, so no charts come up by themselves.');
  });
});
