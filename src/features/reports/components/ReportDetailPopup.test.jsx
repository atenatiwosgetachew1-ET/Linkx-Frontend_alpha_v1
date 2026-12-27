// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import ReportDetailPopup from './ReportDetailPopup.jsx';
import { ALERT_DETAIL_HINT } from '../lib/reportActions.js';

afterEach(cleanup);
const show = (props) => render(
  <div className="reports_window">
    <ReportDetailPopup record={{ id: 'r1', reportType: 'STR' }} graph={{ state: 'unsupported' }} download={{ available: false, hint: '' }} onClose={vi.fn()} {...props}>x</ReportDetailPopup>
  </div>,
);

describe('Report details footer hint (2026-12-01)', () => {
  it('an STR alert says its graph is in its steps, not that graphs are for evidence only', () => {
    show({ hint: ALERT_DETAIL_HINT });
    expect(screen.getByText(ALERT_DETAIL_HINT)).toBeInTheDocument();
    expect(screen.queryByText(/only available for system and service evidence/)).not.toBeInTheDocument();
  });

  it('an account that cannot download is not given the Download report hint (2026-12-25)', () => {
    show({ graph: { state: 'available' }, download: { hidden: true, available: false, hint: 'The Evidence Report of this evidence, as the Service analysed it (PDF)' } });
    expect(screen.queryByText(/The Evidence Report of this evidence/)).not.toBeInTheDocument();
    expect(screen.getAllByText('View the graph in a new Graph window').length).toBeGreaterThan(0);
  });

  it('other reports keep the graph hint', () => {
    show({});
    expect(screen.getByText(/only available for system and service evidence/)).toBeInTheDocument();
  });
});
