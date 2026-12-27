// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Send feedback answers as the Service does for a repeat (outcome already_sent).
vi.mock('../lib/alertRuntime.js', async (importOriginal) => ({
  ...(await importOriginal()),
  sendAlertFeedback: vi.fn(async () => ({ ok: true, message: 'This feedback was already delivered; nothing was sent again.' })),
}));

import AlertWorkflow from './AlertWorkflow.jsx';
import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { resetAlerts, setAlertDraft, setAlertsMode, upsertAlert } from '../lib/alertStore.js';

afterEach(() => {
  cleanup();
  resetAlerts();
});

const alert = (fields = {}) => ({
  id: 'a1', alert_id: 'a1', external_reference_id: 'STR-9', title: 'Rapid transfers', mock: true, trace_id: 'mock-a1', payload: { subject: 'Rapid transfers', reason: 'Moved on within hours.' },
  intake_status: 'complete', response_status: 'awaiting_analysis', assignee_user_id: 'u1', assignee_username: 'Me', assigned_by: 'Desk', ...fields,
});
const show = (fields) => {
  setAlertsMode('mock', { userId: 'u1' });
  act(() => { upsertAlert(alert(fields)); });
  render(<NotificationProvider><WorkspaceProvider><AlertWorkflow alertId="a1" /></WorkspaceProvider></NotificationProvider>);
  return screen.getByLabelText('STR alert procedure');
};

describe('AlertWorkflow (analysis-results-plan Phase 4)', () => {
  it('while re-analysing, every other action waits', () => {
    show({ response_status: 'analysing' });
    act(() => {
      setAlertDraft('a1', { extractedAt: Date.now(), source: 'G', counts: { nodes: 1, links: 0 }, tables: [], charts: [], findings: 'x', comments: '', verdict: 'suspicious', include: { graph: true, table: true, charts: true } });
    });
    for (const name of ['Extract again', 'Result', 'Send feedback', 'Download PDF']) {
      expect(screen.getByRole('button', { name })).toBeDisabled();
    }
    expect(screen.getByRole('button', { name: 'Analysing…' })).toBeDisabled();
  });

  it('Extract again on modified results asks first, and keeps them when declined', async () => {
    show({ response_status: 'analysed' });
    act(() => {
      setAlertDraft('a1', {
        extractedAt: Date.now(), source: 'G', modified: true, workspace: { graph: { nodes: [{ id: 'x' }], edges: [] } }, counts: { nodes: 1, links: 0 },
        tables: [], charts: [], findings: '', comments: '', verdict: '', include: { graph: true, table: true, charts: true },
      });
    });
    await userEvent.click(screen.getByRole('button', { name: 'Extract again' }));
    const dialog = await screen.findByRole('dialog', { name: /Drop the modified results/ });
    expect(dialog).toHaveTextContent('are dropped');
    await userEvent.click(within(dialog).getAllByRole('button', { name: /Cancel/ }).at(-1));
    expect(within(screen.getByLabelText('Step 2: Extract results')).getByText('Modified')).toBeInTheDocument();
  });

  it('Report back ▸ Options: the PDF\u2019s size and entity naming, kept with the draft', async () => {
    const { getAlertsSnapshot } = await import('../lib/alertStore.js');
    show({ response_status: 'analysed' });
    expect(screen.getByRole('button', { name: 'Options' })).toBeDisabled();
    act(() => {
      setAlertDraft('a1', {
        extractedAt: Date.now(), source: 'G', counts: { nodes: 1, links: 0 }, nameKeys: ['account_no', 'name'],
        tables: [], charts: [], findings: '', comments: '', verdict: '', include: { graph: true, table: true, charts: true },
      });
    });
    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    const size = screen.getByLabelText('Report size');
    expect(size).toHaveValue('standard');
    await userEvent.selectOptions(size, 'full');
    await userEvent.selectOptions(screen.getByLabelText('Identify entities by'), 'account_no');
    expect(getAlertsSnapshot().drafts.a1.pdf).toEqual({ range: 'full', nameKey: 'account_no' });
  });

  it('awaiting analysis: where it stands, step 1 next, the later steps waiting', () => {
    const panel = show();
    expect(panel).toHaveTextContent('Data complete');
    expect(panel).toHaveTextContent('Assigned to you by Desk');
    expect(panel).toHaveTextContent('Awaiting analysis');
    expect(within(screen.getByLabelText('Step 1: Analyse')).getByRole('button', { name: 'Run link analysis' })).toBeEnabled();
    expect(screen.getByLabelText('Step 1: Analyse')).toHaveClass('is-current');
    expect(within(screen.getByLabelText('Step 2: Extract results')).getByRole('button', { name: 'Extract results' })).toBeDisabled();
    expect(within(screen.getByLabelText('Step 3: Report back')).getByRole('button', { name: 'Send feedback' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Reassign (mock)' })).not.toBeInTheDocument();
  });

  it('data still arriving, or assigned to someone else: the reason shown, nothing to run', () => {
    const panel = show({ intake_status: 'receiving', expected_records: 340, received_records: 120 });
    expect(panel).toHaveTextContent('Data arriving · 120 of 340 records');
    expect(screen.getByRole('button', { name: 'Run link analysis' })).toBeDisabled();
    expect(screen.getByLabelText('Step 1: Analyse')).toHaveTextContent('Its data is still arriving from the parent service.');
    cleanup();
    resetAlerts();
    show({ assignee_user_id: 'u2', assignee_username: 'A. Bekele' });
    expect(screen.getByLabelText('STR alert procedure')).toHaveTextContent('Assigned to A. Bekele');
    expect(screen.getByLabelText('Step 1: Analyse')).toHaveTextContent('only the assignee can analyse it');
  });

  it('analysed and extracted: the four fields to include, the verdict and comments; Send feedback ready', async () => {
    show({ response_status: 'analysed', flags: { FUND_FLOW: 2 } });
    act(() => {
      setAlertDraft('a1', {
        extractedAt: Date.now(), source: 'Graph 2 (the alert’s Graph window) and its linked windows', graphImage: 'data:image/png;base64,G', counts: { nodes: 18, links: 25 },
        tables: [{ title: 'Entities', total: 18, columns: [], rows: [] }], charts: [{ title: 'Degree Centrality' }], findings: 'A is the most connected.', comments: '', verdict: 'suspicious',
        include: { graph: true, table: true, charts: true },
      });
    });
    expect(screen.getByLabelText('Step 1: Analyse')).toHaveTextContent('Finished: FUND_FLOW 2.');
    // The results open in their own popup from Result, beside Extract again.
    const step2 = screen.getByLabelText('Step 2: Extract results');
    expect(within(step2).getByRole('button', { name: 'Extract again' })).toBeInTheDocument();
    expect(step2).not.toHaveTextContent('Graph 18 entities');
    await userEvent.click(within(step2).getByRole('button', { name: 'Result' }));
    const extract = screen.getByRole('dialog', { name: 'Extracted results' });
    // A line per part, its figures with it, then its switch.
    expect(within(extract).getByRole('checkbox', { name: /Graph\s*18 entities\s*25 links/ })).toBeChecked();
    expect(within(extract).getByRole('checkbox', { name: /Table\s*Entities · 18 rows/ })).toBeChecked();
    expect(within(extract).getByRole('checkbox', { name: /Charts\s*Degree Centrality/ })).toBeChecked();
    expect(within(extract).getByRole('heading', { name: /Include in the feedback/ })).toHaveTextContent('3 of 3');
    // Each part opens from its line.
    expect(within(extract).getByRole('button', { name: 'Open graph' })).toBeInTheDocument();
    expect(within(extract).getByRole('button', { name: 'Open table' })).toBeInTheDocument();
    expect(within(extract).getByRole('button', { name: 'Open charts' })).toBeInTheDocument();
    // The verdict as a segmented choice.
    expect(within(extract).getByRole('radio', { name: 'Suspicious' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(within(extract).getByRole('radio', { name: 'Undetermined' }));
    expect(within(extract).getByRole('radio', { name: 'Undetermined' })).toHaveAttribute('aria-checked', 'true');
    // No picture of the graph here: Open graph shows it.
    expect(within(extract).queryByRole('img')).not.toBeInTheDocument();
    await userEvent.type(within(extract).getByRole('textbox', { name: 'Analyst comments' }), 'Layered transfers.');
    await userEvent.click(within(extract).getByRole('checkbox', { name: /Charts/ }));
    expect(within(extract).getByRole('checkbox', { name: /Charts/ })).not.toBeChecked();
    await userEvent.click(within(extract).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog', { name: 'Extracted results' })).not.toBeInTheDocument();
    expect(within(screen.getByLabelText('Step 3: Report back')).getByRole('button', { name: 'Send feedback' })).toBeEnabled();
    // A note on a send that went through is a status, not an error.
    await userEvent.click(screen.getByRole('button', { name: 'Send feedback' }));
    // Asked first, naming what goes (owner, 2026-12-25).
    const ask = await screen.findByRole('dialog', { name: 'Send the feedback?' });
    expect(ask).toHaveTextContent('It goes to the parent case system and cannot be changed afterwards. It sends the verdict Undetermined, 1 finding, 1 table, 0 charts and the graph picture.');
    await userEvent.click(within(ask).getByRole('button', { name: 'Send' }));
    expect(await screen.findByText(/already delivered/)).toHaveClass('reports_alert_message', 'is-ok');
    expect(screen.getByText(/already delivered/)).toHaveAttribute('role', 'status');
  });

  it('marks the system verdict Auto, and moving off it asks first', async () => {
    show({ response_status: 'analysed', flags: { FUND_FLOW: 2 } });
    act(() => {
      setAlertDraft('a1', {
        extractedAt: Date.now(), source: 'the alert’s graph', counts: { nodes: 3, links: 2 }, tables: [], charts: [],
        findings: '', comments: '', verdict: 'suspicious', systemVerdict: 'suspicious', include: { graph: true, table: true, charts: true },
      });
    });
    await userEvent.click(screen.getByRole('button', { name: 'Result' }));
    const popup = screen.getByRole('dialog', { name: 'Extracted results' });
    const system = within(popup).getByRole('radio', { name: "Suspicious (the system's verdict)" });
    expect(system).toHaveTextContent('Auto');
    // Cancel keeps the system's verdict.
    await userEvent.click(within(popup).getByRole('radio', { name: 'Clean' }));
    const ask = screen.getByRole('dialog', { name: /Change the verdict/ });
    expect(ask).toHaveTextContent('FUND_FLOW 2');
    await userEvent.click(within(ask).getAllByRole('button', { name: 'Cancel' }).at(-1));
    expect(system).toHaveAttribute('aria-checked', 'true');
    // Confirmed, it changes; back to the system's needs no question.
    await userEvent.click(within(popup).getByRole('radio', { name: 'Clean' }));
    await userEvent.click(within(screen.getByRole('dialog', { name: /Change the verdict/ })).getByRole('button', { name: 'Set Clean' }));
    expect(within(popup).getByRole('radio', { name: 'Clean' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(system);
    expect(system).toHaveAttribute('aria-checked', 'true');
  });

  it('acknowledged: every step done, nothing left to send', () => {
    show({ response_status: 'acknowledged', acknowledged_at: '2026-11-19T10:00:00Z' });
    expect(screen.getByLabelText('Step 3: Report back')).toHaveTextContent('The parent service acknowledged the findings');
    expect(screen.queryByRole('button', { name: 'Send feedback' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Step 3: Report back')).toHaveClass('is-done');
  });

  it('sent: Extract again is gone (the alert is locked), Result still shows what was sent (2026-12-01)', () => {
    show({ response_status: 'feedback_sent' });
    act(() => {
      setAlertDraft('a1', { extractedAt: Date.now(), source: 'G', counts: { nodes: 1, links: 0 }, tables: [], charts: [], findings: 'x', comments: '', verdict: 'suspicious', include: { graph: true, table: true, charts: true } });
    });
    const step2 = screen.getByLabelText('Step 2: Extract results');
    expect(within(step2).queryByRole('button', { name: /Extract/ })).not.toBeInTheDocument();
    expect(within(step2).getByRole('button', { name: 'Result' })).toBeInTheDocument();
  });

  const extracted = (patch = {}) => act(() => {
    setAlertDraft('a1', {
      extractedAt: Date.now(), source: 'G', graphImage: 'data:image/png;base64,G', counts: { nodes: 3, links: 2 }, tables: [], charts: [],
      findings: 'A pays B.', comments: '', verdict: 'suspicious', include: { graph: true, table: true, charts: true }, ...patch,
    });
  });

  it('Keep editing sends nothing; the confirmation says what is cut', async () => {
    const { sendAlertFeedback } = await import('../lib/alertRuntime.js');
    sendAlertFeedback.mockClear();
    show({ response_status: 'analysed' });
    extracted({ graphImage: null, findings: Array.from({ length: 340 }, (_, index) => `f${index}`).join('\n') });
    await userEvent.click(screen.getByRole('button', { name: 'Send feedback' }));
    const ask = await screen.findByRole('dialog', { name: 'Send the feedback?' });
    expect(ask).toHaveTextContent('200 findings');
    expect(ask).toHaveTextContent('no graph picture');
    expect(ask).toHaveTextContent('Only the first 200 of 340 findings are sent.');
    expect(ask).toHaveTextContent('The graph picture could not be drawn; the feedback goes without it.');
    await userEvent.click(within(ask).getByRole('button', { name: 'Keep editing' }));
    expect(sendAlertFeedback).not.toHaveBeenCalled();
    // The Extracted results popup says the same.
    await userEvent.click(screen.getByRole('button', { name: 'Result' }));
    const cuts = within(screen.getByRole('dialog', { name: 'Extracted results' })).getByRole('list', { name: 'Left out of the feedback' });
    expect(cuts).toHaveTextContent('Only the first 200 of 340 findings are sent.');
  });

  it('greyed controls say why', async () => {
    show({ response_status: 'analysed' });
    expect(screen.getByRole('button', { name: 'Download PDF' })).toHaveAttribute('title', 'Extract the results first.');
    expect(screen.getByRole('button', { name: 'Options' })).toHaveAttribute('title', 'Extract the results first.');
    cleanup();
    resetAlerts();
    show({ response_status: 'feedback_sent' });
    extracted();
    await userEvent.click(screen.getByRole('button', { name: 'Result' }));
    const popup = screen.getByRole('dialog', { name: 'Extracted results' });
    expect(within(popup).getByRole('radiogroup', { name: 'Verdict' })).toHaveAttribute('title', 'The feedback was sent; it can no longer be changed.');
    expect(within(popup).getByRole('checkbox', { name: /Graph/ }).parentElement).toHaveAttribute('title', 'The feedback was sent; it can no longer be changed.');
    expect(within(popup).getByRole('checkbox', { name: /Table/ }).parentElement).toHaveAttribute('title', 'The feedback was sent; it can no longer be changed.');
  });

  it('a supervisor who is not the assignee sees what exists, read-only, and is told once why', async () => {
    show({ response_status: 'analysed', assignee_user_id: 'u2', assignee_username: 'B', assignee_name: 'B. Desta' });
    expect(screen.getAllByText('Only the analyst the alert is assigned to can work on it.')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /Extract/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Step 2: Extract results')).not.toHaveClass('is-current');
    extracted();
    await userEvent.click(screen.getByRole('button', { name: 'Result' }));
    const popup = screen.getByRole('dialog', { name: 'Extracted results' });
    expect(within(popup).queryByRole('radiogroup', { name: 'Verdict' })).not.toBeInTheDocument();
    expect(within(popup).queryByRole('textbox')).not.toBeInTheDocument();
    expect(popup).toHaveTextContent('Verdict: Suspicious');
    expect(popup).toHaveTextContent('Key findings: A pays B.');
    expect(within(popup).getByRole('checkbox', { name: /Graph/ })).toBeDisabled();
  });

  it('the Verdict radios move with the arrow keys', async () => {
    show({ response_status: 'analysed' });
    extracted({ verdict: 'clean' });
    await userEvent.click(screen.getByRole('button', { name: 'Result' }));
    const popup = screen.getByRole('dialog', { name: 'Extracted results' });
    const clean = within(popup).getByRole('radio', { name: 'Clean' });
    expect(clean).toHaveAttribute('tabindex', '0');
    expect(within(popup).getByRole('radio', { name: 'Suspicious' })).toHaveAttribute('tabindex', '-1');
    clean.focus();
    await userEvent.keyboard('{ArrowRight}');
    const undetermined = within(popup).getByRole('radio', { name: 'Undetermined' });
    expect(undetermined).toHaveFocus();
    expect(undetermined).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(within(popup).getByRole('radio', { name: 'Suspicious' })).toHaveAttribute('aria-checked', 'true');
  });
});