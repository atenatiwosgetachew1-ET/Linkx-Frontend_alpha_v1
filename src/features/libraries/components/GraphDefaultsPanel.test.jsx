// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { forgetGraphDefaults, getGraphDefaults, isBuiltinGraphDefaults } from '../../graph/lib/graphDefaults.js';
import { getOverlayPrefs, resetOverlayPrefsCache } from '../../graph/lib/overlayPrefs.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import GraphDefaultsPanel from './GraphDefaultsPanel.jsx';

const renderIn = (ui) => render(ui, { wrapper: NotificationProvider });

afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetGraphDefaults();
  resetOverlayPrefsCache();
});

describe('Libraries · Graph defaults', () => {
  it('shows the built-in defaults: 25 nodes, concentric, performance mode on', () => {
    renderIn(<GraphDefaultsPanel />);
    expect(screen.getByRole('heading', { name: 'Graph window defaults' })).toBeInTheDocument();
    expect(screen.getByText('Built-in defaults')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset to built-in' })).toBeDisabled();
    expect(screen.getByLabelText('Nodes shown first')).toHaveValue(25);
    expect(within(screen.getByRole('radiogroup', { name: 'Layout' })).getByRole('radio', { name: 'Concentric (default)' })).toBeChecked();
    expect(screen.getByRole('switch', { name: /Performance mode/ })).toBeChecked();
    // Performance mode keeps the rest off.
    expect(screen.getByRole('switch', { name: /Show labels/ })).toBeDisabled();
    expect(screen.queryByRole('radiogroup', { name: 'Direction' })).not.toBeInTheDocument();
  });

  it('tunes the first view, the drawing and the helpers, then resets', async () => {
    renderIn(<GraphDefaultsPanel />);
    const count = screen.getByLabelText('Nodes shown first');
    await userEvent.clear(count);
    await userEvent.type(count, '120{Enter}');
    await userEvent.click(screen.getByRole('radio', { name: 'Hierarchical' }));
    await userEvent.click(within(screen.getByRole('radiogroup', { name: 'Direction' })).getByRole('radio', { name: 'Left to right' }));
    await userEvent.click(screen.getByRole('switch', { name: /Performance mode/ }));
    await userEvent.click(screen.getByRole('switch', { name: /Show labels/ }));
    await userEvent.click(screen.getByRole('switch', { name: /Edge bundling/ }));
    expect(screen.getByLabelText('Smallest bundle')).toHaveValue(2);
    expect(getGraphDefaults()).toMatchObject({
      limit: { min: 0, max: 120 },
      layout: { type: 'hierarchical', direction: 'LR' },
      performance: false,
      showLabels: true,
      edgeBundling: true,
    });
    expect(screen.getByText('Customised')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reset to built-in' }));
    // Asks first.
    const ask = await screen.findByRole('dialog', { name: /Reset .* defaults\?/ });
    await userEvent.click(within(ask).getByRole('button', { name: 'Reset' }));
    expect(isBuiltinGraphDefaults(getGraphDefaults())).toBe(true);
    expect(screen.getByLabelText('Nodes shown first')).toHaveValue(25);
  });

  it('sets how the geo location is shown, explains it and credits the map', async () => {
    const user = userEvent.setup();
    renderIn(<GraphDefaultsPanel />);
    const shows = screen.getByRole('radiogroup', { name: 'Show the location' });
    expect(within(shows).getByRole('radio', { name: 'Follow pointer' })).toBeChecked();
    expect(screen.getByLabelText('Map shown, kilometres across')).toHaveValue(1500);
    expect(screen.getByText(/nothing is asked of an outside map service/)).toBeInTheDocument();
    expect(screen.getByText('Map data © OpenStreetMap contributors.')).toBeInTheDocument();

    await user.click(within(shows).getByRole('radio', { name: 'Selected entities' }));
    const span = screen.getByLabelText('Map shown, kilometres across');
    await user.clear(span);
    await user.type(span, '5{Enter}');
    expect(getGraphDefaults().geo).toEqual({ show: 'selected', span: 5 });
    expect(isBuiltinGraphDefaults(getGraphDefaults())).toBe(false);

    await user.click(within(shows).getByRole('radio', { name: 'Off' }));
    expect(screen.getByLabelText('Map shown, kilometres across')).toBeDisabled();
    // The width is kept for when it is turned on again.
    expect(getGraphDefaults().geo).toEqual({ show: 'off', span: 5 });
  });

  it('turns the on-graph components on and off for every Graph window', async () => {
    renderIn(<GraphDefaultsPanel />);
    const components = screen.getByRole('group', { name: 'On-graph components' });
    const minimap = within(components).getByRole('switch', { name: /Minimap/ });
    expect(minimap).toBeChecked();
    await userEvent.click(minimap);
    expect(getOverlayPrefs().minimap).toBe(false);
    expect(screen.getByLabelText('Graph default figures')).toHaveTextContent('of 7 shown');
  });

  it('names every layout as the Graph window does, minimize crossed links included', () => {
    renderIn(<GraphDefaultsPanel />);
    const layouts = screen.getByRole('radiogroup', { name: 'Layout' });
    expect(within(layouts).getByRole('radio', { name: 'Minimize crossed links' })).toBeInTheDocument();
    expect(within(layouts).queryByRole('radio', { name: 'minimize_crossed_links' })).not.toBeInTheDocument();
    expect(within(layouts).getByRole('radio', { name: 'Concentric (default)' })).toBeChecked();
  });

  it('asks before Reset to built-in, and keeps everything when cancelled', async () => {
    renderIn(<GraphDefaultsPanel />);
    await userEvent.click(screen.getByRole('radio', { name: 'Minimize crossed links' }));
    expect(screen.getByLabelText('Graph default figures')).toHaveTextContent('Minimize crossed links');
    await userEvent.click(screen.getByRole('button', { name: 'Reset to built-in' }));
    const ask = await screen.findByRole('dialog', { name: 'Reset graph defaults?' });
    expect(ask).toHaveTextContent('The on-graph components are not changed. This cannot be undone.');
    await userEvent.click(within(ask).getByText('Cancel'));
    expect(getGraphDefaults().layout.type).toBe('minimize_crossed_links');
  });

  it('says when the browser would not keep a change', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    renderIn(<GraphDefaultsPanel />);
    await userEvent.click(screen.getByRole('radio', { name: 'Grid' }));
    expect(await screen.findByText('Defaults not kept')).toBeInTheDocument();
    expect(getGraphDefaults().layout.type).toBe('grid');
    spy.mockRestore();
  });
});
