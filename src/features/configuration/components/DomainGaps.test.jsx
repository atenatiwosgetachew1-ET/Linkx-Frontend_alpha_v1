// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import DomainsPanel from './DomainsPanel.jsx';
import { clearConfigurationDrafts } from '../lib/configDraft.js';
import { isConfigDirty, resetConfigDirty } from '../lib/configDirty.js';
import { resetDomainChanges } from '../lib/domainChanges.js';

// The Domains page's gaps of 2026-12-25 (configuration-B, "Code gaps").
afterEach(() => {
  cleanup();
  clearConfigurationDrafts();
  resetDomainChanges();
  resetConfigDirty();
});

const SENSITIVITY = { domain: 'bank', section: 'sensitivity', preset: 'baseline', available_presets: { baseline: { smurfing_min_tx_count: 3 }, strict: { smurfing_min_tx_count: 2 } }, managed_keys: ['smurfing_min_tx_count'], modified_since_applied: [], thresholds: { smurfing_min_tx_count: 3 }, version_id: 5 };
const COLUMNS = { domain: 'bank', section: 'columns', columns: { fetch_columns: ['A'], search_columns_strict: ['A'], search_columns_fuzzy: ['B'] }, origins: { fetch_columns: 'profile', search_columns_strict: 'profile', search_columns_fuzzy: 'profile' }, admin: {}, profile: { fetch_columns: ['A'], search_columns_strict: ['A'], search_columns_fuzzy: ['B'] }, versions: {}, version_id: 4, enforced: true };
const MAPPING = { domain: 'bank', section: 'mapping', column_mapping: { ACC: 'ACCOUNTNO' }, origins: { ACC: 'profile' }, admin_adjustments: {}, profile: { ACC: 'ACCOUNTNO' }, canonical_fields: ['ACCOUNTNO', 'BRANCH'], required_fields: [], version_id: 9, versions: {}, enforced: true };
const LINEAGE = (nodes, version) => ({ results: { config: { domain_id: 'bank', base_scores: { SMURFING: 20 }, node_thresholds: nodes, money_thresholds: [{ min_amount: 500, add_points: 10 }] }, version_id: version } });

const refuse = (status, data) => Object.assign(new Error(data.message || 'refused'), { status, data });
const renderPanel = ({ lineage = { results: { config: {} } }, thresholds = { results: { config: { smurfing_min_tx_count: 4 } } }, post, confirm = true } = {}) => {
  const sections = { sensitivity: SENSITIVITY, columns: COLUMNS, mapping: MAPPING };
  const apiFetch = vi.fn(async (url, options) => {
    if (options?.method === 'POST') return post ? post(url, options.body) : { message: 'success', state: sections[options.body.section] };
    if (String(url).includes('history')) return { results: [] };
    const section = /section=(\w+)/.exec(url)?.[1];
    if (section) return sections[section];
    return String(url).includes('lineage') ? (typeof lineage === 'function' ? lineage() : lineage) : thresholds;
  });
  const requestConfirmation = vi.fn(async () => confirm);
  const notify = vi.fn();
  const utils = render(<DomainsPanel windowId="g1" apiFetch={apiFetch} domains={['bank']} activeDomain="bank" canManage notify={notify} requestConfirmation={requestConfirmation} />);
  const posts = () => apiFetch.mock.calls.filter(([, options]) => options?.method === 'POST').map(([url, options]) => [url, options.body]);
  return { ...utils, apiFetch, requestConfirmation, notify, posts };
};
const open = async (tab, region) => {
  await userEvent.click(screen.getByRole('tab', { name: new RegExp(`^${tab}`) }));
  return screen.findByRole('region', { name: region });
};
const type = async (input, value) => {
  await userEvent.clear(input);
  if (value) await userEvent.type(input, value);
};

describe('Score lineage: tier values are checked', () => {
  it('an emptied, decimal or negative value is not taken, and Save says why', async () => {
    const { posts } = renderPanel({ lineage: LINEAGE([{ min_nodes: 10, add_points: 5 }], 3) });
    const lineage = await open('Score lineage', 'Score lineage');
    const [minNodes] = within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ });
    const save = within(lineage).getByRole('button', { name: 'Save new version' });
    await type(minNodes, '');
    expect(minNodes).toHaveValue(null);
    expect(within(lineage).getByRole('alert')).toHaveTextContent('Enter a number.');
    expect(save).toBeDisabled();
    expect(save).toHaveAttribute('title', 'A tier value is wrong: see the marked field.');
    await type(minNodes, '1.5');
    expect(within(lineage).getByRole('alert')).toHaveTextContent('Enter a whole number.');
    const [points] = within(lineage).getAllByRole('spinbutton', { name: /Add points/ });
    await type(minNodes, '12');
    await type(points, '-1');
    expect(within(lineage).getByRole('alert')).toHaveTextContent('At least 0.');
    await type(points, '7');
    expect(within(lineage).queryByRole('alert')).toBeNull();
    expect(save).toBeEnabled();
    await userEvent.click(save);
    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(posts()[0][1].node_thresholds).toEqual([{ min_nodes: 12, add_points: 7 }]);
    expect(posts()[0][1].version_id).toBe(3);
  });
});

describe('Score lineage: built-in values', () => {
  it('says so when the Service sent none, and saves nothing unchanged', async () => {
    const { posts } = renderPanel();
    const lineage = await open('Score lineage', 'Score lineage');
    expect(lineage).toHaveTextContent('Built-in values: the Service has none for this domain yet.');
    expect(within(lineage).getByRole('button', { name: 'Save new version' })).toBeDisabled();
    expect(posts()).toEqual([]);
  });

  it('marks only the lists the Service did not send', async () => {
    renderPanel({ lineage: { results: { config: { domain_id: 'bank', base_scores: { SMURFING: 20 }, node_thresholds: [{ min_nodes: 10, add_points: 5 }] } } } });
    const lineage = await open('Score lineage', 'Score lineage');
    expect(lineage).not.toHaveTextContent('Built-in values: the Service has none');
    expect(within(lineage).getByText('Financial value multipliers')).toHaveTextContent('built-in');
    expect(within(lineage).getByText('Node count multipliers')).not.toHaveTextContent('built-in');
  });
});

describe('Score lineage: another admin saved first', () => {
  it('shows theirs, keeps the edits, and Apply again puts them back on their version', async () => {
    let saves = 0;
    const { posts, notify } = renderPanel({
      lineage: LINEAGE([{ min_nodes: 10, add_points: 5 }], 3),
      post: () => {
        saves += 1;
        if (saves === 1) throw refuse(409, { code: 'version_conflict', current: { config: LINEAGE([{ min_nodes: 99, add_points: 5 }], 4).results.config, version_id: 4, updated_by: 'boss' } });
        return { message: 'success' };
      },
    });
    const lineage = await open('Score lineage', 'Score lineage');
    await type(within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ })[0], '20');
    await userEvent.click(within(lineage).getByRole('button', { name: 'Save new version' }));
    await waitFor(() => expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Not saved: changed meanwhile', message: expect.stringContaining('boss') })));
    expect(await within(lineage).findByDisplayValue('99')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Score lineage/ })).toHaveTextContent('unsaved');
    await userEvent.click(within(lineage).getByRole('button', { name: 'Apply again' }));
    expect(within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ })[0]).toHaveValue(20);
    await userEvent.click(within(lineage).getByRole('button', { name: 'Save new version' }));
    await waitFor(() => expect(posts()).toHaveLength(2));
    expect(posts()[0][1].version_id).toBe(3);
    expect(posts()[1][1]).toMatchObject({ version_id: 4, node_thresholds: [{ min_nodes: 20, add_points: 5 }] });
  });

  it('edits kept from before are saved with the version they began on', async () => {
    let version = 3;
    const first = renderPanel({ lineage: () => LINEAGE([{ min_nodes: version === 3 ? 10 : 99, add_points: 5 }], version) });
    let lineage = await open('Score lineage', 'Score lineage');
    await type(within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ })[0], '20');
    first.unmount();
    version = 4;
    const second = renderPanel({ lineage: () => LINEAGE([{ min_nodes: 99, add_points: 5 }], 4) });
    lineage = await screen.findByRole('region', { name: 'Score lineage' });
    expect(within(lineage).getAllByRole('alert')[0]).toHaveTextContent('It is not replaced');
    await userEvent.click(within(lineage).getByRole('button', { name: 'Save new version' }));
    await waitFor(() => expect(second.posts()).toHaveLength(1));
    expect(second.posts()[0][1].version_id).toBe(3);
  });
});

describe('Domains: Discard asks first', () => {
  it('keeps the edits when not confirmed, in thresholds, lineage and mapping', async () => {
    const { requestConfirmation } = renderPanel({ confirm: false, lineage: LINEAGE([{ min_nodes: 10, add_points: 5 }], 3) });
    const region = await screen.findByRole('region', { name: 'Rule thresholds' });
    const input = within(region).getByRole('spinbutton', { name: /Smurfing min tx count/ });
    await type(input, '6');
    await userEvent.click(within(region).getByRole('button', { name: 'Discard changes' }));
    expect(requestConfirmation).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Discard unsaved changes?', confirmText: 'Discard' }));
    expect(input).toHaveValue(6);
    const lineage = await open('Score lineage', 'Score lineage');
    await type(within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ })[0], '20');
    await userEvent.click(within(lineage).getByRole('button', { name: 'Discard changes' }));
    expect(within(lineage).getAllByRole('spinbutton', { name: /Min nodes/ })[0]).toHaveValue(20);
    const mapping = await open('Column mapping', 'Column mapping');
    await userEvent.click(within(mapping).getByRole('button', { name: 'Remove ACC' }));
    await userEvent.click(within(mapping).getByRole('button', { name: 'Discard changes' }));
    expect(within(mapping).getByRole('button', { name: 'Undo ACC' })).toBeInTheDocument();
    expect(requestConfirmation).toHaveBeenCalledTimes(3);
  });
});

describe('Domains: unsaved edits reach the window', () => {
  it('flags a part while it has edits, and still once the page is gone, until the window closes (2026-12-25)', async () => {
    const { unmount } = renderPanel();
    const region = await screen.findByRole('region', { name: 'Rule thresholds' });
    expect(isConfigDirty('domains:')).toBe(false);
    await type(within(region).getByRole('spinbutton', { name: /Smurfing min tx count/ }), '6');
    expect(isConfigDirty('domains:thresholds')).toBe(true);
    const mapping = await open('Column mapping', 'Column mapping');
    await userEvent.click(within(mapping).getByRole('button', { name: 'Remove ACC' }));
    expect(isConfigDirty('domains:mapping')).toBe(true);
    unmount();
    // The kept drafts still count: the window's close, Reload and leave ask.
    expect(isConfigDirty('domains:')).toBe(true);
    clearConfigurationDrafts();
    expect(isConfigDirty('domains:')).toBe(false);
  });
});

describe('Domains: while a save runs', () => {
  it('fields are read-only, and the save keeps nothing typed meanwhile from being lost', async () => {
    let finish;
    renderPanel({ post: () => new Promise((resolve) => { finish = resolve; }) });
    const region = await screen.findByRole('region', { name: 'Rule thresholds' });
    const input = within(region).getByRole('spinbutton', { name: /Smurfing min tx count/ });
    await type(input, '6');
    await userEvent.click(within(region).getByRole('button', { name: 'Save 1 changed' }));
    await waitFor(() => expect(input).toBeDisabled());
    finish({ message: 'success' });
    await waitFor(() => expect(input).toBeEnabled());
  });
});

describe('Domains: greyed controls say why, errors are worded', () => {
  it('Reset to profile, Apply again', async () => {
    renderPanel();
    const columns = await open('Columns', 'Columns');
    expect(within(columns).getByRole('button', { name: 'Reset to profile' })).toHaveAttribute('title', 'Every list is the profile’s: nothing to reset.');
    const mapping = await open('Column mapping', 'Column mapping');
    expect(within(mapping).getByRole('button', { name: 'Reset to profile' })).toHaveAttribute('title', 'No adjustments: the mapping is the profile’s.');
    const sensitivity = await open('Sensitivity', 'Sensitivity');
    const again = within(sensitivity).getByRole('button', { name: 'Apply baseline' });
    expect(again).toBeDisabled();
    expect(again).toHaveAttribute('title', 'Already on this preset; nothing was changed by hand.');
  });

  it('never shows a raw error text', async () => {
    const { notify } = renderPanel({ post: () => { throw new Error('Traceback (most recent call last): boom'); } });
    const region = await screen.findByRole('region', { name: 'Rule thresholds' });
    await type(within(region).getByRole('spinbutton', { name: /Smurfing min tx count/ }), '6');
    await userEvent.click(within(region).getByRole('button', { name: 'Save 1 changed' }));
    await waitFor(() => expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Save failed', message: 'The thresholds could not be saved.' })));
  });

  it('a load failure is worded, not raw', async () => {
    const apiFetch = vi.fn(async () => { throw new Error('ECONNRESET at socket.js:12'); });
    render(<DomainsPanel windowId="g2" apiFetch={apiFetch} domains={['bank']} activeDomain="bank" canManage notify={vi.fn()} requestConfirmation={vi.fn()} />);
    const alert = within(await screen.findByRole('region', { name: 'Rule thresholds' })).getByRole('alert');
    expect(alert).toHaveTextContent('Could not load detection thresholds.');
    expect(alert).not.toHaveTextContent('ECONNRESET');
  });
});
