// @vitest-environment jsdom
import React from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { resetEvidenceVersions } from '../lib/evidenceVersions.js';
import { toReportRecord } from '../lib/reportModel.js';

const apiFetch = vi.fn();
vi.mock('../../../shared/session/useSession.js', () => ({ useSession: () => ({ apiFetch }) }));

const { default: EvidenceHistory } = await import('./EvidenceHistory.jsx');
const { default: ReportDetail } = await import('./ReportDetail.jsx');

afterEach(() => {
  cleanup();
  resetEvidenceVersions();
  apiFetch.mockReset();
});

const record = toReportRecord({ id: 31, requester_type: 'service', report_type: 'Evidence', payload: {} }, 'evidence');
const show = () => render(
  <ReportDetail framed record={record} graph={{ state: 'unsupported' }} download={{ available: false, hidden: true }} history={<EvidenceHistory record={record} />} />,
);

describe('Service evidence history in the details (B-53)', () => {
  it('no History heading when the Service offers no versions', async () => {
    apiFetch.mockRejectedValue(Object.assign(new Error('Not found'), { status: 404 }));
    show();
    await waitFor(() => expect(apiFetch).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByRole('region', { name: 'History' })).toBeNull());
    expect(screen.queryByText('History')).toBeNull();
  });

  it('one History section with the versions when there are some', async () => {
    apiFetch.mockResolvedValue({ current_version: 1, versions: [{ version: 1, kind: 'modified', saved_by: 'ana', counts: {} }, { version: 0, kind: 'original', counts: {} }] });
    show();
    const history = await screen.findByRole('region', { name: 'History' });
    await waitFor(() => expect(history).toHaveTextContent('Version 1'));
    expect(screen.getAllByRole('region', { name: 'History' })).toHaveLength(1);
  });
});
