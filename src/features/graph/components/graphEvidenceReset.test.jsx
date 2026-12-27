// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { AuthContext } from '../../../auth/authContext.js';
import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { SessionContext } from '../../../shared/session/sessionContext.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { cacheEvidenceGraph, clearEvidenceGraphs } from '../../reports/lib/evidenceGraphs.js';
import { resetEvidenceVersions } from '../../reports/lib/evidenceVersions.js';
import { clearGraphStores } from '../lib/graphStore.js';

// jsdom cannot draw: the canvas stands in.
vi.mock('./GraphCanvas.jsx', () => ({
  default: React.forwardRef(function GraphCanvasProbe(props, ref) {
    return <div ref={ref} data-testid="canvas" data-nodes={props.view.nodeIds.length} />;
  }),
}));
vi.mock('../../../shared/device/gpuCapability.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getGpuCapability: vi.fn(() => ({ verdict: 'capable', reasons: [] })),
}));
const { default: GraphWindowBody } = await import('./GraphWindowBody.jsx');

afterEach(() => {
  cleanup();
  clearGraphStores();
  clearEvidenceGraphs();
  resetEvidenceVersions();
  localStorage.clear();
});

// A Service evidence window (B-53), its graph from the Reports cache and its
// versions offered.
const renderEvidence = (permissions) => {
  cacheEvidenceGraph('tr-ev', { data: null, nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] });
  const apiFetch = vi.fn(async () => ({ current_version: 0, versions: [{ version: 0, kind: 'original', counts: { nodes: 2, edges: 1 } }] }));
  const windowItem = { id: 'graph-ev', type: WORKSPACE_WINDOW_TYPES.GRAPH, title: 'Graph 1', metadata: { evidence: { traceId: 'tr-ev', reportId: 31, externalReferenceId: 'EV-1', versioned: true } } };
  render(
    <AuthContext.Provider value={{ hasPermission: (key) => permissions.includes(key) }}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <GraphWindowBody windowItem={windowItem} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
  return apiFetch;
};
const openReset = async () => {
  await waitFor(() => expect(screen.getByRole('button', { name: 'Reset graph' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: 'Reset graph' }));
  return screen.findByRole('dialog', { name: /Reset graph/ });
};

describe('Reset graph in a Service evidence window (B-53)', () => {
  it('offers Back to the original evidence with evidence:edit', async () => {
    renderEvidence(['graph:create', 'evidence:edit']);
    await screen.findByRole('button', { name: 'Save to evidence' });
    const dialog = await openReset();
    expect(within(dialog).getByRole('option', { name: 'Back to the original evidence' })).toBeInTheDocument();
  });

  it('without evidence:edit the choice is not offered: the plain view reset (2026-12-25)', async () => {
    const apiFetch = renderEvidence(['graph:create']);
    await waitFor(() => expect(apiFetch).toHaveBeenCalled());
    const dialog = await openReset();
    expect(within(dialog).queryByRole('option', { name: 'Back to the original evidence' })).toBeNull();
    expect(dialog).toHaveTextContent('Its entities and links stay as they are.');
  });
});
