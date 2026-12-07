// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AREA_SHAPES } from '../lib/graphAreas.js';
import GraphAreaBox from './GraphAreaBox.jsx';

afterEach(cleanup);

describe('GraphAreaBox', () => {
  it('Add Shape: the shapes are tiles with their names; a double-click adds at once', () => {
    const onSubmit = vi.fn();
    render(<GraphAreaBox box={{ mode: 'add' }} onSubmit={onSubmit} onCancel={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Add Shape' })).toBeTruthy();
    expect(screen.getAllByRole('option').map((tile) => tile.getAttribute('aria-label'))).toEqual(AREA_SHAPES.map((entry) => entry.label));
    fireEvent.change(screen.getByLabelText('Shape title'), { target: { value: ' Suspects ' } });
    fireEvent.click(screen.getByRole('option', { name: 'Ellipse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onSubmit).toHaveBeenLastCalledWith({ shape: 'ellipse', label: 'Suspects' });
    fireEvent.doubleClick(screen.getByRole('option', { name: 'Diamond' }));
    expect(onSubmit).toHaveBeenLastCalledWith({ shape: 'diamond', label: 'Suspects' });
  });

  it('Customize an image: size and opacity only; with the proportions kept the other side follows; Escape cancels', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(<GraphAreaBox box={{ mode: 'edit', ids: ['i'], count: 1, type: 'image', look: { width: 400, height: 200, opacity: 1 }, image: '', name: 'plan' }} onSubmit={onSubmit} onCancel={onCancel} />);
    expect(screen.getByRole('dialog', { name: 'Customize Image' })).toBeTruthy();
    expect(screen.queryByRole('listbox', { name: 'Shape' })).toBeNull();
    expect(screen.queryByRole('radiogroup', { name: 'Paint' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Width'), { target: { value: '800' } });
    expect(screen.getByLabelText('Height').value).toBe('400');
    fireEvent.click(screen.getByLabelText('Keep proportions'));
    fireEvent.change(screen.getByLabelText('Height'), { target: { value: '100' } });
    fireEvent.change(screen.getByRole('slider', { name: 'Opacity' }), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onSubmit).toHaveBeenCalledWith({ width: '800', height: '100', opacity: 40 });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalled();
  });

  it('Customize a shape: its title, outline, fill and border; only what changed is applied', () => {
    const onSubmit = vi.fn();
    render(<GraphAreaBox box={{ mode: 'edit', ids: ['s'], count: 1, type: 'shape', look: { width: 320, height: 200, opacity: 0 }, shape: 'box', label: 'Area', fill: '', border: '' }} onSubmit={onSubmit} onCancel={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Customize Shape' })).toBeTruthy();
    // Nothing of an entity: no icon, no note, no node size.
    expect(screen.queryByLabelText('Choose an icon')).toBeNull();
    expect(screen.queryByLabelText('Note')).toBeNull();
    fireEvent.click(screen.getByRole('option', { name: 'Star' }));
    // A fill colour on a shape with no fill makes the fill show.
    fireEvent.click(screen.getAllByRole('button', { name: /^Colour #/ })[0]);
    expect(screen.getByRole('slider', { name: 'Fill opacity' }).value).toBe('20');
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    const changes = onSubmit.mock.calls[0][0];
    expect(Object.keys(changes).sort()).toEqual(['fill', 'opacity', 'shape']);
    expect(changes).toMatchObject({ shape: 'star', opacity: 20 });
    expect(changes.fill).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
