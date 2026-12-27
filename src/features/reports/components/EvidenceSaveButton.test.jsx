// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthContext } from '../../../auth/authContext.js';
import { disposeGraphStore, getGraphStore } from '../../graph/lib/graphStore.js';
import { evidenceCloseWarning, resetEvidenceVersions } from '../lib/evidenceVersions.js';
import { clearEvidenceGraphs } from '../lib/evidenceGraphs.js';

const apiFetch = vi.fn();
const notify = vi.fn();
const requestConfirmation = vi.fn();
vi.mock('../../../shared/session/useSession.js', () => ({ useSession: () => ({ apiFetch }) }));
vi.mock('../../../shared/notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify, requestConfirmation }) }));

const { default: EvidenceSaveButton } = await import('./EvidenceSaveButton.jsx');

const WINDOW = { id: 'ev-1', type: 'graph', title: 'Graph 1', metadata: { evidence: { traceId: 'trace-1', reportId: 31, externalReferenceId: 'EV-1', versioned: true } } };
const ORIGINAL = { version: 0, kind: 'original', counts: { nodes: 2, edges: 1 } };
const conflict = () => Object.assign(new Error('conflict'), { status: 409, data: { code: 'version_conflict', current_version: 5, saved_by: 'ben' } });
// The Service: its versions list (GET), and what each save (POST) does.
const service = ({ list = { current_version: 0, versions: [ORIGINAL] }, saves = [] } = {}) => {
  apiFetch.mockImplementation(async (path, options = {}) => {
    if (options.method === 'POST') {
      const next = saves.shift();
      if (next instanceof Error) throw next;
      return next || { version: 6, kind: 'modified' };
    }
    return list;
  });
};
const drawn = (ready = true) => {
  const store = getGraphStore(WINDOW.id);
  store.replace({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] });
  store.setStatus(ready ? { state: 'ready', source: 'evidence' } : { state: 'loading', source: 'evidence' });
  return store;
};
const show = (permissions = ['evidence:edit']) => render(
  <AuthContext.Provider value={{ hasPermission: (key) => permissions.includes(key) }}>
    <EvidenceSaveButton windowItem={WINDOW} />
  </AuthContext.Provider>,
);
const changeAndSave = async (store) => {
  const button = await screen.findByRole('button', { name: 'Save to evidence' });
  act(() => store.replace({ nodes: [{ id: 'z' }], edges: [] }));
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
};

beforeEach(() => {
  apiFetch.mockReset();
  notify.mockReset();
  requestConfirmation.mockReset();
});
afterEach(() => {
  cleanup();
  resetEvidenceVersions();
  clearEvidenceGraphs();
  disposeGraphStore(WINDOW.id);
});

describe('Save to evidence (B-53): code gaps of 2026-12-25', () => {
  it('saved by someone else meanwhile: the notice first, then the Changed elsewhere question', async () => {
    service({ saves: [conflict()] });
    requestConfirmation.mockResolvedValue(false);
    const store = drawn();
    show();
    await changeAndSave(store);
    await waitFor(() => expect(requestConfirmation).toHaveBeenCalledWith(expect.objectContaining({ title: 'Changed elsewhere' })));
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Evidence not saved', message: 'EV-1 was saved by ben in the meantime.' }));
    expect(notify.mock.invocationCallOrder[0]).toBeLessThan(requestConfirmation.mock.invocationCallOrder[0]);
  });

  it('a failed Keep mine is reported as not saved, not as "Evidence saved"', async () => {
    service({ saves: [conflict(), Object.assign(new Error('Service down'), { status: 500 })] });
    requestConfirmation.mockResolvedValueOnce(true);
    const store = drawn();
    show();
    await changeAndSave(store);
    await waitFor(() => expect(notify).toHaveBeenCalledTimes(2));
    expect(notify.mock.calls[1][0]).toMatchObject({ title: 'Evidence not saved', level: 'error' });
    expect(notify.mock.calls.some(([notice]) => notice.title === 'Evidence saved')).toBe(false);
  });

  it('a version saved back to the original is not called "(modified)"', async () => {
    service({ list: { current_version: 1, versions: [{ version: 1, kind: 'reverted', counts: {} }, ORIGINAL] } });
    drawn();
    show();
    const button = await screen.findByRole('button', { name: 'Save to evidence' });
    expect(button).toHaveAttribute('data-tooltip', 'Saved: version 1 (reverted to the original)');
  });

  it('greyed before the graph has loaded, and says so', async () => {
    service();
    drawn(false);
    show();
    const button = await screen.findByRole('button', { name: 'Save to evidence' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-tooltip', 'The graph has not loaded yet');
  });

  it('without evidence:edit: no button, and a change is not "unsaved" (closing asks nothing)', async () => {
    service();
    const store = drawn();
    show(['graph:create']);
    await waitFor(() => expect(apiFetch).toHaveBeenCalled());
    act(() => store.replace({ nodes: [{ id: 'z' }], edges: [] }));
    expect(screen.queryByRole('button', { name: /Save to evidence/ })).toBeNull();
    expect(evidenceCloseWarning(WINDOW)).toBeNull();
  });
});
