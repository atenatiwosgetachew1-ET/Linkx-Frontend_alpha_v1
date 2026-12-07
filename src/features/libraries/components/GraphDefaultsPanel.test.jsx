// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { forgetGraphDefaults, getGraphDefaults, isBuiltinGraphDefaults } from '../../graph/lib/graphDefaults.js';
import { getOverlayPrefs, resetOverlayPrefsCache } from '../../graph/lib/overlayPrefs.js';
import GraphDefaultsPanel from './GraphDefaultsPanel.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetGraphDefaults();
  resetOverlayPrefsCache();
});

describe('Libraries · Graph defaults', () => {
  it('shows the built-in defaults: 25 nodes, concentric, performance mode on', () => {
    render(<GraphDefaultsPanel />);
    expect(screen.getByRole('heading', { name: 'Graph window defaults' })).toBeInTheDocument();
    expect(screen.getByText('Built-in defaults')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset to built-in' })).toBeDisabled();
    expect(screen.getByLabelText('Nodes shown first')).toHaveValue(25);
    expect(within(screen.getByRole('radiogroup', { name: 'Layout' })).getByRole('radio', { name: 'Concentric' })).toBeChecked();
    expect(screen.getByRole('switch', { name: /Performance mode/ })).toBeChecked();
    // Performance mode keeps the rest off.
    expect(screen.getByRole('switch', { name: /Show labels/ })).toBeDisabled();
    expect(screen.queryByRole('radiogroup', { name: 'Direction' })).not.toBeInTheDocument();
  });

  it('tunes the first view, the drawing and the helpers, then resets', async () => {
    render(<GraphDefaultsPanel />);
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
    expect(isBuiltinGraphDefaults(getGraphDefaults())).toBe(true);
    expect(screen.getByLabelText('Nodes shown first')).toHaveValue(25);
  });

  it('sets how the geo location is shown, explains it and credits the map', async () => {
    const user = userEvent.setup();
    render(<GraphDefaultsPanel />);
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
    render(<GraphDefaultsPanel />);
    const components = screen.getByRole('group', { name: 'On-graph components' });
    const minimap = within(components).getByRole('switch', { name: /Minimap/ });
    expect(minimap).toBeChecked();
    await userEvent.click(minimap);
    expect(getOverlayPrefs().minimap).toBe(false);
    expect(screen.getByLabelText('Graph default figures')).toHaveTextContent('of 7 shown');
  });
});
