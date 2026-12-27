import React, { useId, useRef, useState, useSyncExternalStore } from 'react';

import { INTAKE, RESPONSE, VERDICTS, analyseBlocker, feedbackContents, feedbackCuts, intakeInfo, responseInfo } from '../lib/alertModel.js';
import { getAlertsSnapshot, setAlertDraft, subscribeAlerts } from '../lib/alertStore.js';
import {
  ASSIGNEE_ONLY, RELEASED_NOTE, alertHasGraph, alertPdfOptions, alertTaskId, downloadAlertFeedbackPdf, openAlertCompanion, saveAlertResults, extractAlertResults, feedbackBlocker, openAlertGraph, runAlertAnalysis, sendAlertFeedback,
} from '../lib/alertRuntime.js';
import { useCan } from '../../../auth/useCan.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useAlertResultsStale } from '../hooks/useAlertResults.js';
import { SettingsPopup } from '../../settings/components/SettingsPage.jsx';
import { REPORT_RANGE_PRESETS } from '../../graph/report/graphReportModel.js';
import { SOURCE_PERMISSIONS } from '../../../auth/permissions.js';
import { settingsRemark } from '../../../shared/runSettings.js';
import { requestTaskFocus } from '../../tasks/lib/taskRegistry.js';
import { useWorkspaceActions } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';

// An STR alert's procedure in its Reports detail (analysis-results-plan
// Phase 4; analyst decision 2026-11-19): where the alert stands (data,
// assignment, response), then three steps: 1 Analyse, 2 Extract results
// (graph, table, charts, summary of findings with the analyst's comments),
// 3 Report back, on a vertical stepper (a rail with a mark per step). The
// action of the step to do now is the primary (themed) one; a re-run is
// not. The steps sit on the details' Analysis tab; its history is
// AlertHistory, at the foot of the details' Overview tab. Extract again starts over from the
// defaults, dropping modified results (after a confirmation). The
// extracted results (what to include, the summary of findings) open in
// their own popup over the details from the Result button. Buttons and fields are the popup's own (graph_customize).
//
// alertId: the alert to show.
const plural = (count, one, many) => `${Number(count).toLocaleString('en-GB')} ${count === 1 ? one : many}`;
// Why the results can no longer be changed (alerts-A gap 4, 2026-12-25).
const SENT_NOTE = 'The feedback was sent; it can no longer be changed.';
const time = (value) => (value ? new Date(value).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

// The Extracted results' parts: an icon each.
const STAT_ICONS = {
  entities: ['M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M19 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M10.8 7.8 6.2 16.2', 'M13.2 7.8l4.6 8.4'],
  links: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  tables: ['M4 5h16v14H4z', 'M4 10h16', 'M4 14.5h16', 'M10 10v9'],
  charts: ['M4 20h16', 'M7 16v-5', 'M12 16V6', 'M17 16v-8'],
};

// The steps' buttons: an icon before each label (decorative; the label
// names the button). spin: turns while the action runs.
const BUTTON_ICONS = {
  run: ['M8 5.5v13l10.5-6.5z'],
  again: ['M20 12a8 8 0 1 1-2.34-5.66', 'M20 4v5h-5'],
  task: ['M9 4h6v3H9z', 'M8 5.5H6v15h12v-15h-2', 'M9 12l2 2 4-4'],
  extract: ['M12 3 3 8l9 5 9-5z', 'M3 13l9 5 9-5'],
  result: ['M14 3H6v18h12V7z', 'M14 3v4h4', 'M9 13h6', 'M9 17h4'],
  send: ['M21 3 10 14', 'M21 3l-7 18-4-7-7-4z'],
  pdf: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  options: ['M4 7h10', 'M18 7h2', 'M4 17h2', 'M10 17h10', 'M16 5v4', 'M8 15v4'],
};

function ButtonIcon({ name, spin = false }) {
  return (
    <svg className={`reports_alert_button_icon${spin ? ' is-spinning' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {BUTTON_ICONS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

// A step on the stepper: its mark on the rail (number, ✓ when done), its
// title with where it stands, then what to do and its actions.
const STEP_STATE = { done: 'Done', current: 'Next', active: 'Running', locked: 'Waiting' };

function Step({ number, title, state, badge = null, children }) {
  return (
    <li className={`reports_alert_step_item is-${state}`}>
      <span className="reports_alert_step_mark" aria-hidden="true">{state === 'done' ? '✓' : number}</span>
      <section className={`reports_alert_step is-${state}`} aria-label={`Step ${number}: ${title}`}>
        <header className="reports_alert_step_head">
          <strong>{title}</strong>
          {STEP_STATE[state] ? <small className={`reports_alert_step_state is-${state}`}>{STEP_STATE[state]}</small> : null}
          {badge}
        </header>
        <div className="reports_alert_step_body">{children}</div>
      </section>
    </li>
  );
}

// resultsOpen / onResultsOpenChange: the Extracted results popup, held by
// the owner when given (so it survives the body remounting).
export default function AlertWorkflow({ alertId, resultsOpen: resultsOpenProp, onResultsOpenChange }) {
  const state = useSyncExternalStore(subscribeAlerts, getAlertsSnapshot);
  const { openWindow } = useWorkspaceActions();
  const can = useCan();
  const [message, setMessage] = useState(null); // { ok, text }: a note (ok) or why it failed
  const [ownResultsOpen, setOwnResultsOpen] = useState(false); // the Extracted results popup
  const resultsOpen = resultsOpenProp ?? ownResultsOpen;
  const setResultsOpen = onResultsOpenChange || setOwnResultsOpen;
  const [pdfOptionsOpen, setPdfOptionsOpen] = useState(false); // Report back ▸ Options
  const [resultsNote, setResultsNote] = useState(''); // why an Open in that popup did not work
  const fieldId = useId();
  const verdictRefs = useRef([]); // the Verdict radios, for the arrow keys
  const { requestConfirmation } = useNotifications();
  // The windows changed since the last extraction (Save to STR results).
  const { stale } = useAlertResultsStale(alertId);
  const alert = state.alerts.find((entry) => entry.id === String(alertId));
  if (!alert) return null;
  const draft = state.drafts[alert.id] || null;
  const busy = state.busy[alert.id] || '';
  // Only the assignee works on the results; anyone else (a supervisor) sees
  // what exists, read-only (alerts-A gap 5, owner 2026-12-25).
  const mine = Boolean(alert.mine);
  const pdfBusy = Boolean(state.pdf?.[alert.id]);
  const released = Boolean(draft?.released);
  const intake = intakeInfo(alert.intake);
  const response = responseInfo(alert.response);
  const sent = [RESPONSE.SENT, RESPONSE.ACKNOWLEDGED].includes(alert.response);
  const analysed = [RESPONSE.ANALYSED, RESPONSE.SENDING, RESPONSE.SENT, RESPONSE.ACKNOWLEDGED, RESPONSE.FAILED].includes(alert.response);
  const hasGraph = alertHasGraph(alert);
  // While the analysis runs (or re-runs) every other action waits.
  const analysing = busy === 'analysing' || alert.response === RESPONSE.ANALYSING;
  const waitNote = analysing ? 'Available when the analysis has finished' : undefined;
  // The Service's permissions (H-9): analysis:run to analyse, alerts:feedback
  // to report back; alerts:read_all may analyse any alert. The mock skips them.
  const supervisor = !alert.mock && can('alerts:read_all');
  const analyseNote = (!alert.mock && !can(SOURCE_PERMISSIONS.ANALYSIS_RUN) ? 'Your account cannot run analyses (analysis:run).' : '') || analyseBlocker(alert, { supervisor });
  const sendNote = (!alert.mock && !can('alerts:feedback') ? 'Your account cannot report findings back (alerts:feedback).' : '') || feedbackBlocker(alert, draft);
  const taskId = alertTaskId(alert.id);
  const flags = Object.entries(alert.flags).filter(([, count]) => count > 0);
  const setDraft = (patch) => setAlertDraft(alert.id, patch);
  const pdfOptions = alertPdfOptions(draft);
  const run = async (action) => {
    setMessage(null);
    try {
      const result = await action();
      if (result?.message) setMessage({ ok: Boolean(result.ok), text: result.message });
    } catch (error) {
      setMessage({ ok: false, text: error?.message || 'That did not work. Try again.' });
    }
  };
  const openTask = () => {
    requestTaskFocus(taskId);
    openWindow(WORKSPACE_WINDOW_TYPES.TASKS, { title: 'Tasks' });
  };

  const step1 = analysed ? 'done' : alert.response === RESPONSE.ANALYSING ? 'active' : analyseNote ? 'locked' : 'current';
  const step2 = sent ? 'done' : draft?.extractedAt ? 'done' : analysed && mine ? 'current' : 'locked';
  const step3 = sent ? 'done' : draft?.extractedAt && alert.mine ? 'current' : 'locked';
  const include = draft?.include || { graph: true, table: true, charts: true };
  // Extracted results popup: a line per part, its figures with it (no
  // separate overview of the same numbers).
  const n = (value) => Number(value || 0).toLocaleString();
  const includeRows = draft?.extractedAt ? [
    {
      id: 'graph', label: 'Graph', icon: STAT_ICONS.entities, empty: false, checked: include.graph, open: 'Open graph',
      figures: draft.counts ? [{ key: 'n', value: n(draft.counts.nodes), unit: ' entities' }, { key: 'l', value: n(draft.counts.links), unit: ' links' }] : [],
    },
    {
      id: 'table', label: 'Table', icon: STAT_ICONS.tables, empty: !draft.tables?.length, checked: include.table && Boolean(draft.tables?.length), open: 'Open table',
      figures: (draft.tables || []).map((table) => ({ key: table.title, value: table.title, unit: ` · ${n(table.total)} rows` })),
    },
    {
      id: 'charts', label: 'Charts', icon: STAT_ICONS.charts, empty: !draft.charts?.length, checked: include.charts && Boolean(draft.charts?.length), open: 'Open charts',
      figures: (draft.charts || []).map((chart) => ({ key: chart.title, value: chart.title, unit: '' })),
    },
  ] : [];
  const includedCount = includeRows.filter((row) => row.checked).length;
  // What the feedback leaves out (the limits, pictures), with numbers.
  const cuts = draft?.extractedAt && !sent ? feedbackCuts(draft) : [];
  // Send asks first: it leaves for the parent case system for good (owner,
  // 2026-12-25), naming what goes and what is cut.
  const send = async () => {
    const goes = feedbackContents(alert, draft);
    const ok = await requestConfirmation({
      title: 'Send the feedback?',
      message: `It goes to the parent case system and cannot be changed afterwards. It sends the verdict ${goes.verdict}, ${plural(goes.findings, 'finding', 'findings')}, ${plural(goes.tables, 'table', 'tables')}, ${plural(goes.charts, 'chart', 'charts')} and ${goes.picture ? 'the graph picture' : 'no graph picture'}.${cuts.length ? ` ${cuts.join(' ')}` : ''}`,
      confirmText: 'Send',
      cancelText: 'Keep editing',
      icon: 'warning',
    });
    if (!ok) return;
    run(() => sendAlertFeedback(alert.id));
  };
  // The Verdict radios: the arrow keys (and Home / End) move the choice, as
  // native radios do (alerts-A gap 10, 2026-12-25).
  const verdictKey = (event, index) => {
    const last = VERDICTS.length - 1;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = next > last ? 0 : next < 0 ? last : next;
    verdictRefs.current[target]?.focus();
    chooseVerdict(VERDICTS[target]);
  };
  // Extract again starts over from the alert's graph and the defaults:
  // results saved from the windows (Modified) are dropped, after asking.
  const extract = async () => {
    if (!draft?.extractedAt) { run(() => extractAlertResults(alert.id)); return; }
    if (draft.modified) {
      const ok = await requestConfirmation({
        title: 'Drop the modified results?',
        message: 'Extracting again starts over from the alert’s graph with the default tables and charts. The results saved from its windows, and the graph, tables and charts kept with them, are dropped and will not come back when the graph is opened. The verdict and what you typed stay.',
        confirmText: 'Extract again',
        icon: 'warning',
      });
      if (!ok) return;
    }
    run(() => extractAlertResults(alert.id, { fresh: true }));
  };
  // The verdict: moving off the one the system set asks first.
  const chooseVerdict = async (entry) => {
    if (!draft || draft.verdict === entry.id) return;
    const system = VERDICTS.find((item) => item.id === draft.systemVerdict);
    if (system && draft.verdict === system.id) {
      const reason = flags.length ? ` from its flagged rules (${flags.map(([rule, count]) => `${rule} ${count}`).join(', ')})` : ' from the Service’s own verdict';
      const ok = await requestConfirmation({
        title: 'Change the verdict',
        message: `The system set this alert's verdict to ${system.label}${reason}. Change it to ${entry.label}?`,
        confirmText: `Set ${entry.label}`,
        icon: 'warning',
      });
      if (!ok) return;
    }
    setDraft({ verdict: entry.id, verdictEdited: true });
  };

  return (
    <div className="reports_alert" aria-label="STR alert procedure">
      <div className="reports_alert_status">
        <span className={`reports_alert_chip is-${intake.tone}`} title={alert.intakeNote || undefined}>
          {intake.label}
          {alert.intake === INTAKE.RECEIVING && alert.expectedRecords ? ` · ${alert.receivedRecords ?? 0} of ${alert.expectedRecords} records` : ''}
        </span>
        <span className={`reports_alert_chip is-${alert.mine ? 'resolved' : 'pending'}`}>
          {alert.mine ? `Assigned to you${alert.assignedBy ? ` by ${alert.assignedBy}` : ''}` : `Assigned to ${alert.assigneeName || 'another analyst'}`}
        </span>
        <span className={`reports_alert_chip is-${response.tone}`}>{response.label}</span>
        {alert.mock ? <span className="reports_alert_chip is-mock">Mock</span> : null}
      </div>
      {alert.reason ? <p className="reports_alert_reason">{alert.reason}</p> : null}
      {!mine ? <p className="reports_alert_reason" role="note">{ASSIGNEE_ONLY}</p> : null}

      <ol className="reports_alert_steps">
      <Step number={1} title="Analyse" state={step1}>
        <p>
          {alert.response === RESPONSE.ANALYSING
            ? 'Link analysis is running on the alert’s data.'
            : analysed
              ? (flags.length ? `Finished: ${flags.map(([rule, count]) => `${rule} ${count}`).join(' · ')}.` : 'Finished: no rule flagged.')
              : analyseNote || (alert.responseNote && alert.response === RESPONSE.AWAITING
                ? `The last run failed: ${alert.responseNote} Run it again when ready.`
                : 'Run link analysis on the alert’s data. A task is recorded; follow it with View task.')}
        </p>
        {analysed && alert.settingsUsed ? <p className="reports_alert_reason">{settingsRemark(alert.settingsUsed).text}</p> : null}
        {alert.intake === INTAKE.INCOMPLETE && alert.intakeNote ? <p className="reports_alert_reason">{alert.intakeNote}</p> : null}
        <div className="reports_alert_actions">
          {!sent ? (
            <button type="button" className={`graph_customize_button${step1 === 'current' || step1 === 'active' ? ' is-primary' : ''}`} disabled={Boolean(analyseNote) || busy === 'analysing'} title={analyseNote || undefined} onClick={() => run(() => runAlertAnalysis(alert.id))}>
              {busy === 'analysing' || alert.response === RESPONSE.ANALYSING
                ? <><ButtonIcon name="again" spin />Analysing…</>
                : analysed ? <><ButtonIcon name="again" />Run again</> : <><ButtonIcon name="run" />Run link analysis</>}
            </button>
          ) : null}
          {taskId ? <button type="button" className="graph_customize_button" disabled={analysing} title={waitNote} onClick={openTask}><ButtonIcon name="task" />View task</button> : null}
        </div>
      </Step>

      <Step
        number={2}
        title="Extract results"
        state={step2}
        badge={draft?.modified ? <small className="reports_alert_modified" title="The results hold your adjustments, saved from the alert’s windows">Modified</small> : null}
      >
        <p>
          {draft?.extractedAt
            ? `From ${draft.source}, ${time(draft.extractedAt)}. Open Result to choose what goes into the feedback and write the summary of findings.`
            : 'Gather the graph, the tables, the charts and a summary of findings from the alert’s Graph window and its linked Table and Chart windows (or the defaults).'}
        </p>
        {stale && !sent ? (
          <p className="reports_alert_stale" role="status">
            <i aria-hidden="true" />Changed since extraction: the alert’s windows were adjusted. Save again (Extract again, or Save to STR results in those windows).
          </p>
        ) : null}
        <div className="reports_alert_actions">
          {/* Once the feedback is sent the alert is locked: nothing to extract
              again, so the button goes (2026-12-01); Result still shows what was sent. */}
          {sent || !mine ? null : (
            <button type="button" className={`graph_customize_button${step2 === 'current' ? ' is-primary' : ''}`} disabled={!mine || analysing || !analysed || busy === 'extracting'} title={waitNote || (!analysed ? 'Run the analysis first' : busy === 'extracting' ? 'The results are being extracted.' : undefined)} onClick={extract}>
              {busy === 'extracting'
                ? <><ButtonIcon name="again" spin />Extracting…</>
                : draft?.extractedAt ? <><ButtonIcon name="again" />Extract again</> : <><ButtonIcon name="extract" />Extract results</>}
            </button>
          )}
          {draft?.extractedAt ? (
            <button type="button" className="graph_customize_button reports_alert_result_button" aria-haspopup="dialog" disabled={analysing} title={waitNote} onClick={() => setResultsOpen(true)}><ButtonIcon name="result" />Result</button>
          ) : null}
        </div>
      </Step>

      <Step number={3} title="Report back" state={step3}>
        <p>
          {alert.response === RESPONSE.ACKNOWLEDGED
            ? `The parent service acknowledged the findings${alert.acknowledgedAt ? ` (${time(alert.acknowledgedAt)})` : ''}.`
            : alert.response === RESPONSE.SENT
              ? `Sent${alert.feedbackSentAt ? ` ${time(alert.feedbackSentAt)}` : ''}, awaiting acknowledgement (the parent service may acknowledge later, or not at all).`
              : alert.response === RESPONSE.FAILED
                ? `Delivery failed: ${alert.responseNote || 'the parent service did not accept it'}. Retry when ready.`
                : sendNote || 'Send the findings to the parent service for this alert.'}
          {sent && alert.resultsModified ? ' The feedback is recorded as holding modified results.' : ''}
        </p>
        <div className="reports_alert_actions">
          {!sent ? (
            <button type="button" className={`graph_customize_button${step3 === 'current' ? ' is-primary' : ''}`} disabled={analysing || Boolean(sendNote) || busy === 'sending'} title={waitNote || sendNote || undefined} onClick={send}>
              {busy === 'sending'
                ? <><ButtonIcon name="again" spin />Sending…</>
                : alert.response === RESPONSE.FAILED ? <><ButtonIcon name="again" />Retry sending</> : <><ButtonIcon name="send" />Send feedback</>}
            </button>
          ) : null}
          {/* Greyed with the reason (alerts-A gaps 2 and 4, 2026-12-25); one PDF at a time. */}
          <button type="button" className="graph_customize_button reports_alert_pdf_button" aria-busy={pdfBusy || undefined} disabled={analysing || !draft?.extractedAt || released || pdfBusy} title={waitNote || (!draft?.extractedAt ? 'Extract the results first.' : released ? RELEASED_NOTE : pdfBusy ? 'The PDF is being made.' : undefined)} onClick={() => run(() => downloadAlertFeedbackPdf(alert.id))}>
            {pdfBusy ? <><ButtonIcon name="again" spin />Making PDF…</> : <><ButtonIcon name="pdf" />Download PDF</>}
          </button>
          <button type="button" className="graph_customize_button" disabled={analysing || !draft?.extractedAt || released} title={waitNote || (!draft?.extractedAt ? 'Extract the results first.' : released ? RELEASED_NOTE : 'How long the PDF is, and what its entities are named by')} onClick={() => setPdfOptionsOpen(true)}><ButtonIcon name="options" />Options</button>
        </div>
      </Step>
      </ol>

      {pdfOptionsOpen && draft?.extractedAt ? (
        <SettingsPopup
          hostSelector=".reports_window"
          title="PDF options"
          subtitle={alert.reference || undefined}
          onClose={() => setPdfOptionsOpen(false)}
          footer={(
            <>
              <button type="button" className="graph_customize_button" onClick={() => setPdfOptionsOpen(false)}>Done</button>
              <button type="button" className="graph_customize_button is-primary" disabled={pdfBusy} title={pdfBusy ? 'The PDF is being made.' : undefined} onClick={() => { setPdfOptionsOpen(false); run(() => downloadAlertFeedbackPdf(alert.id)); }}><ButtonIcon name="pdf" />Download PDF</button>
            </>
          )}
        >
          <div className="reports_alert_pdf_options">
            <div className="graph_report_row">
              <label className="graph_customize_field">
                <span className="graph_customize_field_label">Report size</span>
                <select className="graph_customize_input" aria-label="Report size" value={pdfOptions.range} onChange={(event) => setDraft({ pdf: { ...pdfOptions, range: event.target.value } })}>
                  {['brief', 'standard', 'full'].map((id) => <option key={id} value={id}>{REPORT_RANGE_PRESETS[id].label}</option>)}
                </select>
              </label>
              <small className="graph_customize_hint">{REPORT_RANGE_PRESETS[pdfOptions.range].hint}.</small>
            </div>
            <div className="graph_report_row">
              <label className="graph_customize_field">
                <span className="graph_customize_field_label">Identify entities by</span>
                <select className="graph_customize_input" aria-label="Identify entities by" value={pdfOptions.nameKey} onChange={(event) => setDraft({ pdf: { ...pdfOptions, nameKey: event.target.value } })}>
                  <option value="">Label (as on the graph)</option>
                  {(draft.nameKeys || []).map((key) => <option key={key} value={key}>{key}</option>)}
                </select>
              </label>
              <small className="graph_customize_hint">Names the entities in the PDF’s written sections. The graph picture, tables and charts keep the names they were extracted with.</small>
            </div>
            <small className="graph_customize_hint">For the downloaded PDF only. The feedback sent to the parent service is not changed by these.</small>
          </div>
        </SettingsPopup>
      ) : null}

      {resultsOpen && draft?.extractedAt ? (
        <SettingsPopup
          hostSelector=".reports_window"
          title="Extracted results"
          subtitle={alert.reference || undefined}
          hint={`From ${draft.source}, ${time(draft.extractedAt)}.`}
          onClose={() => { setResultsOpen(false); setResultsNote(''); }}
          footer={<button type="button" className="graph_customize_button is-primary" onClick={() => { setResultsOpen(false); setResultsNote(''); }}>Done</button>}
        >
          {/* What goes into the feedback (a line per part with its figures
              and a switch; no picture of the graph here, the
              Graph row's open button shows it), then the summary of findings: the
              verdict as a segmented choice and the two texts with their
              counts. The popup's own sections, fields and colours. */}
          <div className={`reports_alert_results${draft.verdict ? ` is-${draft.verdict}` : ''}`}>
            {draft.modified ? (
              <p className="reports_alert_modified_note" role="note">
                <small className="reports_alert_modified">Modified</small>
                These results hold your adjustments, saved from the alert’s Graph window and its linked tables and charts{draft.extractedAt ? ` (${time(draft.extractedAt)})` : ''}.
              </p>
            ) : null}
            {stale && !sent && mine ? (
              <div className="reports_alert_stale is-banner" role="status">
                <i aria-hidden="true" />
                <span>The alert’s windows changed since these results were extracted.</span>
                <button
                  type="button"
                  className="graph_customize_button"
                  disabled={busy === 'extracting'}
                  title={busy === 'extracting' ? 'The results are being extracted.' : undefined}
                  onClick={async () => { setResultsNote(''); const result = await saveAlertResults(alert.id); if (!result.ok) setResultsNote(result.message); }}
                >
                  {busy === 'extracting' ? 'Saving…' : 'Save again'}
                </button>
              </div>
            ) : null}
            <section className="reports_alert_results_part" aria-label="Include in the feedback">
              <h5 className="reports_alert_results_head">Include in the feedback<small>{includedCount} of 3</small></h5>
              <div className="reports_alert_fields">
                {includeRows.map((row) => (
                  <div key={row.id} className={`reports_alert_field is-${row.id}${row.empty ? ' is-empty' : ''}`}>
                    <span className="reports_alert_field_icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                        {row.icon.map((d) => <path key={d} d={d} />)}
                      </svg>
                    </span>
                    <label className="reports_alert_field_text" htmlFor={`${fieldId}-${row.id}`}>
                      <b>{row.label}</b>
                      <span className="reports_alert_field_figures">
                        {row.figures.length
                          ? row.figures.map((figure) => <span key={figure.key} className="reports_alert_figure"><strong>{figure.value}</strong>{figure.unit}</span>)
                          : <span className="reports_alert_figure is-none">None extracted</span>}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="reports_alert_field_open linkx_tooltip_anchor"
                      disabled={!hasGraph}
                      aria-label={row.open}
                      data-tooltip={hasGraph ? row.open : 'Available once the analysis has run'}
                      onClick={async () => {
                        setResultsNote('');
                        if (row.id === 'graph') { openAlertGraph(alert.id); return; }
                        const result = await openAlertCompanion(alert.id, row.id === 'table' ? 'table' : 'chart');
                        if (!result.ok) setResultsNote(result.message);
                      }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                        <path d="M14 4h6v6" />
                        <path d="M20 4l-8.5 8.5" />
                        <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                      </svg>
                    </button>
                    <span className="settings_switch" title={!mine ? ASSIGNEE_ONLY : sent ? SENT_NOTE : row.empty ? 'Nothing of this part was extracted.' : undefined}><input id={`${fieldId}-${row.id}`} type="checkbox" checked={row.checked} disabled={!mine || sent || row.empty} onChange={(event) => setDraft({ include: { ...include, [row.id]: event.target.checked } })} /></span>
                  </div>
                ))}
              </div>
              {resultsNote ? <p className="reports_alert_message" role="alert">{resultsNote}</p> : null}
              {cuts.length ? (
                <ul className="reports_alert_cuts" aria-label="Left out of the feedback">
                  {cuts.map((cut) => <li key={cut} className="graph_customize_hint">{cut}</li>)}
                </ul>
              ) : null}
            </section>

            <section className="reports_alert_results_part" aria-label="Summary of findings">
              <h5 className="reports_alert_results_head">Summary of findings</h5>
              {/* Not the assignee: what exists, read-only; the controls are
                  not shown (and stay disabled in code). */}
              {!mine ? (
                <>
                  <p className="reports_alert_reason">Verdict: {VERDICTS.find((entry) => entry.id === draft.verdict)?.label || 'not chosen'}</p>
                  <p className="reports_alert_reason">Key findings: {draft.findings ? draft.findings : 'none'}</p>
                  <p className="reports_alert_reason">Analyst comments: {draft.comments ? draft.comments : 'none'}</p>
                </>
              ) : null}
              {mine ? (<>
              <div className="reports_alert_line" role="radiogroup" aria-label="Verdict" title={sent ? SENT_NOTE : undefined}>
                <span>Verdict</span>
                <div className="graph_customize_segments reports_alert_verdicts">
                  {VERDICTS.map((entry, index) => {
                    const auto = draft.systemVerdict === entry.id;
                    const checked = draft.verdict === entry.id;
                    // Roving focus: the chosen one (else the first) is the Tab stop.
                    const tabStop = checked || (!draft.verdict && index === 0);
                    return (
                      <button
                        key={entry.id}
                        ref={(node) => { verdictRefs.current[index] = node; }}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        tabIndex={tabStop ? 0 : -1}
                        aria-label={auto ? `${entry.label} (the system's verdict)` : entry.label}
                        disabled={!mine || sent}
                        onKeyDown={(event) => verdictKey(event, index)}
                        className={`graph_customize_segment is-${entry.id}${draft.verdict === entry.id ? ' is-current' : ''}${auto ? ' is-auto' : ''}`}
                        onClick={() => chooseVerdict(entry)}
                      >
                        <i aria-hidden="true" />{entry.label}
                        {auto ? <small className="reports_alert_verdict_auto" aria-hidden="true">Auto</small> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="reports_alert_text" title={sent ? SENT_NOTE : undefined}>
                <span>Key findings <em>one per line; drafted from the graph</em><small>{(draft.findings || '').length.toLocaleString()} / 6,000</small></span>
                <textarea className="graph_customize_input" aria-label="Key findings" rows={2} value={draft.findings || ''} maxLength={6000} disabled={!mine || sent} onChange={(event) => setDraft({ findings: event.target.value, findingsEdited: true })} />
              </label>
              <label className="reports_alert_text" title={sent ? SENT_NOTE : undefined}>
                <span>Analyst comments<small>{(draft.comments || '').length.toLocaleString()} / 4,000</small></span>
                <textarea className="graph_customize_input" aria-label="Analyst comments" rows={2} value={draft.comments || ''} maxLength={4000} disabled={!mine || sent} placeholder="Your assessment for the parent service" onChange={(event) => setDraft({ comments: event.target.value })} />
              </label>
              </>) : null}
            </section>
          </div>
        </SettingsPopup>
      ) : null}

      {message ? (message.ok
        ? <p className="reports_alert_message is-ok" role="status">{message.text}</p>
        : <p className="reports_alert_message" role="alert">{message.text}</p>) : null}
    </div>
  );
}

// The alert's history, newest first, at the foot of the details' Overview.
export function AlertHistory({ alertId }) {
  const state = useSyncExternalStore(subscribeAlerts, getAlertsSnapshot);
  const events = state.events[String(alertId)] || [];
  if (!events.length) return <p className="reports_alert_history_empty">Nothing has happened to this alert yet.</p>;
  return (
    <ol className="reports_alert_history" aria-label="Alert history">
      {events.map((event) => (
        <li key={`${event.at}-${event.type}`}>
          <time>{time(event.at)}</time>
          <span>{event.text}</span>
        </li>
      ))}
    </ol>
  );
}
