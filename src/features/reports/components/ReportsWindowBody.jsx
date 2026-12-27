import React, { useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import ConfirmTitle from '../../../shared/components/ConfirmTitle.jsx';
import { recordExport } from '../../../services/exportAudit.js';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';

import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useWorkspace, useWorkspaceActions } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { buildEvidencePayload, fetchGraph } from '../../../services/graphApi.js';
import { AuthContext } from '../../../auth/authContext.js';
import { isPresentationLoaded } from '../../graph/lib/domainPresentation.js';
import { formatDomainPillarLabel, getActiveDomainKey } from '../../configuration/lib/configModel.js';
import GraphReportDialog from '../../graph/components/GraphReportDialog.jsx';
import { getProfileSettings, resolveProfileSettings } from '../../graph/lib/nodeProfile.js';
import { renderOffscreenSnapshot } from '../../graph/lib/offscreenSnapshot.js';
import { evidenceReportExtras } from '../../graph/report/reportExtras.js';
import { downloadGraphReport, evidenceReportContext } from '../../graph/report/graphReportExport.js';
import { entityName, reportRangeCounts } from '../../graph/report/graphReportModel.js';
import { cacheEvidenceGraph, getCachedEvidenceGraph } from '../lib/evidenceGraphs.js';
import { cacheReportsPage, getCachedReportsPage } from '../lib/reportsPageCache.js';
import { ALERT_DETAIL_HINT } from '../lib/reportActions.js';
import {
  DEFAULT_FILTERS,
  REPORTS_PAGE_SIZE,
  REPORT_TABS,
  reportTabsFor,
  REQUESTER_FILTERS,
  SCORE_BANDS,
  SORT_OPTIONS,
  STATUS_FILTERS,
  alertStatusOptions,
  buildReportsQuery,
  emptyListText,
  hasListFilters,
  isDateRangeReversed,
  reportsLoadMessage,
  filterAndSortRecords,
  formatReportDate,
  getDomainDistribution,
  getReportTab,
  isArchived,
  pageSummary,
  toReportRecord,
  vigilanceRunView,
} from '../lib/reportModel.js';
import ReportDetail from './ReportDetail.jsx';
import RunSettingsPopup from './RunSettingsPopup.jsx';
import ReportDetailPopup from './ReportDetailPopup.jsx';
import AlertWorkflow, { AlertHistory } from '../../alerts/components/AlertWorkflow.jsx';
import { getAlertsSnapshot, subscribeAlerts } from '../../alerts/lib/alertStore.js';
import { isMockSwitchOn, mockSwitchAvailable, setMockSwitch, subscribeAlertMode } from '../../alerts/lib/alertMode.js';
import { RESPONSE, VERDICTS, responseInfo } from '../../alerts/lib/alertModel.js';
import { getAlertScope, reloadAlerts, simulateAlert } from '../../alerts/lib/alertRuntime.js';
import { useCan } from '../../../auth/useCan.js';
import { readListAnswer } from '../../../services/listAnswer.js';
import { cutListNote, isCutList } from '../../../services/cutList.js';
import { exportIdWithin } from '../../../services/exportAudit.js';
import { REPORT_LIST_ROW_MODES, leadingEntityNameOptions, reportListColumns, reportListFileName, reportListFrame, reportListRows } from '../lib/reportsPdf.js';
import TablePrintDialog from '../../table/components/TablePrintDialog.jsx';
import { tablePreview } from '../../table/lib/tablePreview.js';
import { buildTablePdf } from '../../table/lib/tablePrint.js';
import { downloadBlob } from '../../graph/lib/graphFile.js';
import nbeLogoSvg from '../../graph/report/nbe_logo.svg?raw';
import { useViewOnly } from '../../../auth/useViewOnly.js';
import EvidenceHistory, { EvidenceVersionBadge } from './EvidenceHistory.jsx';
import MyGraphsTab from './MyGraphsTab.jsx';
import { MY_GRAPHS_PERMISSION, MY_GRAPHS_TAB } from '../lib/myGraphs.js';
import { evidenceOpenMetadata, evidenceVersionOf, getEvidenceVersionsSnapshot, loadEvidenceVersions } from '../lib/evidenceVersions.js';
import { ARCHIVED_ORIGINAL_MESSAGE, buildEvidenceVersionPayload, isGraphArchived, isOriginalArchived } from '../../../services/evidenceVersionsApi.js';

const ICONS = {
  reports: ['M9 17v-2M12 17v-4M15 17v-6', 'M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.6a1 1 0 0 1 .7.3l5.4 5.4a1 1 0 0 1 .3.7V19a2 2 0 0 1-2 2Z'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  reset: ['M3 4v6h6', 'M5.5 15a8 8 0 1 0 1.9-8.3L3 10'],
  sort: ['M7 4v16', 'm3 8 4-4 4 4', 'M17 20V4', 'm13 16 4 4 4-4'],
  check: 'm5 12.5 4.5 4.5L19 7',
  refresh: ['M21 4v6h-6', 'M3 20v-6h6', 'M5.1 9a8 8 0 0 1 13.3-3L21 10M3 14l2.6 4a8 8 0 0 0 13.3-3'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
  prev: 'M15 18l-6-6 6-6',
  next: 'm9 18 6-6-6-6',
  tag: ['M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z', 'M7.5 7.5h.01'],
  source: ['M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6'],
  empty: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.35-4.35'],
  lock: ['M7 11V7a5 5 0 0 1 10 0v4', 'M5 11h14v10H5z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
};

function Icon({ d, className = 'reports_icon' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {(Array.isArray(d) ? d : [d]).map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

const isAbort = (error) => error?.name === 'AbortError';

// Sort as an icon button with a small menu (keeps the toolbar on one line).
function SortMenu({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const current = options.find((option) => option.id === value) || options[0];
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <div className="reports_sort" ref={rootRef}>
      <button
        type="button"
        className={`reports_icon_button linkx_tooltip_anchor${value !== 'date_desc' ? ' is-set' : ''}`}
        data-tooltip={`Sort: ${current.label}`}
        aria-label={`Sort: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((state) => !state)}
      >
        <Icon d={ICONS.sort} />
      </button>
      {open && (
        <div className="reports_sort_menu" role="menu" aria-label="Sort reports">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              role="menuitemradio"
              aria-checked={option.id === value}
              onClick={() => { onChange(option.id); setOpen(false); }}
            >
              <span className="reports_sort_check">{option.id === value ? <Icon d={ICONS.check} /> : null}</span>
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


// "Which version?" before an evidence report (B-53): Cancel, the original or
// the current version. Escape, × and a click outside cancel; they never pick
// the original (2026-12-25). The confirmation popup's look (linkx_confirm_*),
// with a third button. onAnswer('cancel' | 'original' | 'current').
function VersionChoiceDialog({ question, onAnswer }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      // Handled here: the details popup under it stays open.
      event.preventDefault();
      event.stopPropagation();
      onAnswer('cancel');
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onAnswer]);
  if (typeof document === 'undefined' || !document.body) return null;
  return createPortal(
    <div className="linkx_confirm_overlay" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onAnswer('cancel'); }}>
      <section className="linkx_confirm_box" role="dialog" aria-modal="true" aria-labelledby="reports-version-title" aria-describedby="reports-version-body">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="reports-version-title" icon="info">Which version?</ConfirmTitle>
          <button className="linkx_confirm_close linkx_tooltip_anchor" type="button" data-tooltip="Cancel" aria-label="Cancel" onClick={() => onAnswer('cancel')}>✕</button>
        </div>
        <div id="reports-version-body" className="linkx_confirm_body">{question.message}</div>
        <div className="linkx_confirm_footer">
          <button type="button" className="linkx_confirm_btn_cancel" onClick={() => onAnswer('cancel')}>Cancel</button>
          <button type="button" className="linkx_confirm_btn_cancel" onClick={() => onAnswer('original')}>The original</button>
          <button type="button" className="linkx_confirm_btn_ok" autoFocus onClick={() => onAnswer('current')}>{`Version ${question.version}`}</button>
        </div>
      </section>
    </div>,
    document.body,
  );
}

// What a Reports window was opened for: a tab, and for a Vigilance run its
// window (dates) and run id (highlight).
const openRequestFrom = (metadata = {}) => {
  // My graphs too (its folder icon in a Graph window opens it); the tab is
  // still shown only to those who may make graphs (shownTab).
  const tab = [...REPORT_TABS, MY_GRAPHS_TAB].some((item) => item.id === metadata.reportsTab) ? metadata.reportsTab : null;
  const run = metadata.vigilanceRun ? vigilanceRunView(metadata.vigilanceRun) : null;
  // reportsSelect: a record to show (e.g. an STR alert from its notice);
  // reportsRequester: the evidence tab's requester filter (a saved run).
  const requester = ['service', 'analyst'].includes(metadata.reportsRequester) ? metadata.reportsRequester : null;
  return { tab, run, select: metadata.reportsSelect ?? null, requester, seq: metadata.openSeq ?? 0 };
};

// STR alerts (analysis-results-plan Phase 4) as Alert reports rows: the
// report record, with the alert and its response status.
const NBE_LOGO_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(nbeLogoSvg)}`;
// Typing in Search asks the Service again after this pause.
const SEARCH_DELAY_MS = 350;
const ALERT_TONE = { pending: 'pending', progress: 'pending', resolved: 'resolved', error: 'error' };
// An alert's verdict: the one in its results (the analyst's choice), else
// the system's (flags: suspicious; else the Service's own).
const alertVerdict = (alert, draft) => {
  if (draft?.verdict) return draft.verdict;
  return Object.values(alert.flags || {}).some((count) => count > 0) ? 'suspicious' : alert.verdict || '';
};
// Status badges that show the verdict's colour (analysed, then on its way
// to the parent service); Analysed itself reads as the verdict.
const VERDICT_STATUSES = new Set([RESPONSE.ANALYSED, RESPONSE.SENDING, RESPONSE.SENT]);
// A report imported without an alert (no alert_id) is listed as it is.
const alertRow = (alert, draft) => {
  const record = toReportRecord(alert.raw, 'parent');
  if (!alert.isAlert) return { ...record, id: alert.id, alert: null };
  const info = responseInfo(alert.response);
  const verdict = alertVerdict(alert, draft);
  const verdictLabel = VERDICTS.find((entry) => entry.id === verdict)?.label;
  return {
    ...record,
    id: alert.id,
    status: alert.response === RESPONSE.ANALYSED && verdictLabel ? verdictLabel : info.label,
    // Acknowledged: closed, so neutral.
    statusTone: alert.response === RESPONSE.ACKNOWLEDGED ? 'neutral' : alert.response === RESPONSE.SENT ? 'success' : ALERT_TONE[info.tone] || 'pending',
    statusVerdict: VERDICT_STATUSES.has(alert.response) && verdictLabel ? verdict : '',
    verdict,
    alert,
  };
};

// What a Graph window (and the report) knows of an evidence report.
const evidenceMetaOf = (record, traceId) => ({
  traceId,
  reportId: record.id,
  externalReferenceId: record.externalReferenceId,
  // The evidence's own domain (its report payload), so the graph report's
  // cover names it rather than the analyst's active domain.
  domain: String(record.payload?.domain || record.payload?.resolved_domain || '').trim().slice(0, 60),
  // How its data spreads over the domains (e.g. a "domain": "all"
  // evidence), shown beside the domain on the cover.
  domainDistribution: getDomainDistribution(record.payload),
  // The link analysis rule(s) that flagged it at ingestion: the report's
  // "System rule" (analyst decision 2026-11-17).
  // The fraudulence score and its band, stamped on the report's Summary
  // (analyst decisions 2026-11-18).
  score: record.scoreLabel ? { value: record.scoreLabel, band: record.scoreBand } : null,
  systemRules: (record.flaggedRules.length ? record.flaggedRules : [record.anomaly].filter(Boolean)).slice(0, 20).map((rule) => String(rule).slice(0, 120)),
});

export default function ReportsWindowBody({ windowItem }) {
  const workspace = useWorkspace();
  const { apiFetch, configuration } = useSession();
  const { notify, dismissNotice } = useNotifications();
  const domainKey = getActiveDomainKey(configuration);
  const isCdr = domainKey === 'cdr';
  const auth = useContext(AuthContext);

  const { updateWindowMetadata } = useWorkspaceActions();
  const windowId = windowItem?.id;
  // Where the user left the window (tab, filters, page, selection), kept in
  // the window's metadata so it survives the body unmounting. A newer open
  // request (openSeq) wins over it.
  const initial = useMemo(() => {
    const request = openRequestFrom(windowItem?.metadata);
    const saved = windowItem?.metadata?.reportsUi;
    if (saved && saved.appliedSeq === request.seq) return { ...saved, seq: request.seq };
    return {
      seq: request.seq,
      tabId: request.tab || 'parent',
      filters: { ...(request.run ? { ...DEFAULT_FILTERS, from: request.run.from, to: request.run.to } : DEFAULT_FILTERS), ...(request.requester ? { requester: request.requester } : {}) },
      highlightRunId: request.run?.runId ?? null,
      offset: 0,
      selectedId: request.select,
      linkSelect: request.select,
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // The tabs this account may read (reportTabsFor, B-60): a Viewer has System
  // reports and Service evidence, not Alert reports; a request or saved state
  // for a tab it may not read shows the first it may.
  // Outside a sign-in (isolated component tests) every tab, as useViewOnly.
  const viewOnly = useViewOnly();
  const canRead = useCan();
  const signedIn = Boolean(useContext(AuthContext)?.hasPermission);
  const shownTabs = useMemo(() => {
    if (!signedIn) return REPORT_TABS;
    const tabs = reportTabsFor(canRead, REPORT_TABS);
    const readable = tabs.length ? tabs : REPORT_TABS.filter((item) => item.id !== 'parent');
    // My graphs (B-67): the account's own saved graphs, for those who may
    // make graphs. It has its own list and routes (MyGraphsTab).
    return canRead(MY_GRAPHS_PERMISSION) ? [...readable, MY_GRAPHS_TAB] : readable;
  }, [canRead, signedIn]);
  const shownTab = useCallback((id) => (shownTabs.some((item) => item.id === id) ? id : shownTabs[0].id), [shownTabs]);
  const [tabId, setShownTabId] = useState(() => shownTab(initial.tabId));
  const setTabId = useCallback((id) => setShownTabId(shownTab(id)), [shownTab]);
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, ...initial.filters });
  const [highlightRunId, setHighlightRunId] = useState(initial.highlightRunId ?? null);
  const [offset, setOffset] = useState(initial.offset || 0);
  // The loaded page, tagged with the tab it belongs to.
  const [page, setPage] = useState(() => getCachedReportsPage(windowId, initial.tabId));
  // Loading from the first paint when there is no page to show yet (the Alert
  // reports tab, with the alert service on, has its own loading state).
  const [loading, setLoading] = useState(() => !getCachedReportsPage(windowId, initial.tabId)
    && !(initial.tabId === 'parent' && getAlertsSnapshot().mode !== 'off'));
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(initial.selectedId ?? null);
  // A record a link asked for (Tasks, an STR notice, the parent launch):
  // said in the window when it is not in the loaded page (2026-12-25).
  const [linkSelect, setLinkSelect] = useState(initial.linkSelect ?? null);
  // The tab and request (reloadKey) the last list answer was for: the
  // notice above waits for the list asked for, not a cached page.
  const [loadedFor, setLoadedFor] = useState(null);
  // The record whose run settings are shown in their popup (its id).
  const [settingsId, setSettingsId] = useState(initial.settingsId ?? null);
  // The open record's details: its tab, and an STR alert's Extracted
  // results popup; kept with the rest so a docked tab switch (which
  // unmounts the body) brings them back as they were.
  const [detailTab, setDetailTab] = useState(initial.detailTab || 'overview');
  const [resultsOpen, setResultsOpen] = useState(Boolean(initial.resultsOpen));
  const [graphStatus, setGraphStatus] = useState({}); // traceId -> true | false
  const [probingTraceId, setProbingTraceId] = useState(null);
  const [openingTraceId, setOpeningTraceId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const loadRef = useRef(null);
  const openControllerRef = useRef(null);
  const tab = getReportTab(tabId);

  // Opened again (e.g. from a Vigilance run) while already open.
  const lastSeq = useRef(initial.seq);
  useEffect(() => {
    const request = openRequestFrom(windowItem?.metadata);
    if (request.seq === lastSeq.current) return;
    lastSeq.current = request.seq;
    // A new request always reloads (a record saved since, e.g. a run saved
    // as evidence, must be in the list to be selected).
    setReloadKey((key) => key + 1);
    if (request.tab) setTabId(request.tab);
    setOffset(0);
    setSelectedId(request.select ?? null);
    setLinkSelect(request.select ?? null);
    setFilters({ ...(request.run ? { ...DEFAULT_FILTERS, from: request.run.from, to: request.run.to } : DEFAULT_FILTERS), ...(request.requester ? { requester: request.requester } : {}) });
    setHighlightRunId(request.run?.runId ?? null);
  }, [windowItem?.metadata, setTabId]);

  // Remember where the user is (debounced: typing in search must not
  // re-render the workspace on every key).
  useEffect(() => {
    if (!windowId) return undefined;
    const timer = setTimeout(() => {
      updateWindowMetadata(windowId, {
        metadata: { reportsUi: { appliedSeq: lastSeq.current, tabId, filters, offset, selectedId, highlightRunId, detailTab, resultsOpen, settingsId } },
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [windowId, updateWindowMetadata, tabId, filters, offset, selectedId, highlightRunId, detailTab, resultsOpen, settingsId]);

  // Another record (or none): its details start on Overview, popups closed.
  const shownId = useRef(selectedId);
  useEffect(() => {
    if (String(shownId.current) === String(selectedId)) return;
    shownId.current = selectedId;
    setDetailTab('overview');
    setResultsOpen(false);
  }, [selectedId]);

  // The search text the list was last asked with: typing waits a moment
  // before it asks the Service again, from the first page.
  const [appliedSearch, setAppliedSearch] = useState(filters.search);
  useEffect(() => {
    if (filters.search === appliedSearch) return undefined;
    const timer = setTimeout(() => {
      setAppliedSearch(filters.search);
      setOffset(0);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filters.search, appliedSearch]);

  // The Service lists: tab, page, search, status, band, dates and the sort,
  // all applied over the whole set before the page is cut (B-63, live
  // 2026-12-03). Nothing is filtered or sorted again here.
  // STR alerts: with the alert service on, the Alert reports tab lists its
  // alerts (the mock's, or the Service's once H-3 is delivered).
  const alertsState = useSyncExternalStore(subscribeAlerts, getAlertsSnapshot);
  // The alert service (the Service's, or the mock) lists the Alert reports.
  const alertsActive = alertsState.mode !== 'off';
  const isMockAlerts = alertsState.mode === 'mock';
  const mockSwitch = useSyncExternalStore(subscribeAlertMode, isMockSwitchOn);
  // "All alerts" needs alerts:read_all (H-3); the Service lists "mine" by default.
  // Not in mock mode either: the mock does not stand for the privilege
  // (2026-12-25).
  const canReadAllAlerts = useCan()('alerts:read_all');
  const [alertScope, setAlertScope] = useState(() => (getAlertScope() === 'all' ? 'all' : 'mine')); // 'mine' | 'all'
  const [alertScopeError, setAlertScopeError] = useState('');
  const changeAlertScope = async (next) => {
    const previous = alertScope;
    setAlertScope(next);
    setAlertScopeError('');
    setOffset(0);
    const result = await reloadAlerts(next === 'all' ? 'all' : 'me');
    if (!result.ok && result.message) {
      // Refused: the select goes back to what the list still holds
      // (2026-12-25), the reason beside it.
      setAlertScope(previous);
      setAlertScopeError(result.message);
    }
  };
  const alertTab = tabId === 'parent' && alertsActive;
  const datesReversed = isDateRangeReversed(tabId, filters);
  // The alert service's list again (footer Refresh, Retry): load() does not
  // read that tab.
  const refreshAlerts = async () => {
    setAlertScopeError('');
    const result = await reloadAlerts(alertScope === 'all' ? 'all' : 'me');
    if (!result.ok && result.message && getAlertsSnapshot().alerts.length) setAlertScopeError(result.message);
  };

  const load = useCallback(async () => {
    if (tabId === 'parent' && getAlertsSnapshot().mode !== 'off') return;
    // My graphs loads its own list.
    if (tabId === MY_GRAPHS_TAB.id) {
      loadRef.current?.abort();
      setLoading(false);
      return;
    }
    loadRef.current?.abort();
    const controller = new AbortController();
    loadRef.current = controller;
    setError(null);
    // To not later than From: said on screen (below), nothing is asked.
    if (isDateRangeReversed(tabId, filters)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const url = buildReportsQuery({ tabId, offset, filters: { ...filters, search: appliedSearch } });
      const data = await apiFetch(url, { suppressForbiddenHandler: true, signal: controller.signal });
      if (controller.signal.aborted) return;
      // Only a list-shaped answer is a list (F-007): anything else is an
      // error, never "no records".
      const { rows: records, count } = readListAnswer(data);
      const loaded = { tabId, records, total: count };
      setPage(loaded);
      setLoadedFor({ tabId, reloadKey });
      cacheReportsPage(windowId, loaded);
    } catch (loadError) {
      if (!isAbort(loadError)) setError(loadError);
    } finally {
      if (loadRef.current === controller) setLoading(false);
    }
  }, [apiFetch, windowId, tabId, offset, appliedSearch, filters.status, filters.band, filters.from, filters.to, filters.sort, filters.requester, alertsState.mode, reloadKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
  }, [load]);
  const busy = alertTab ? Boolean(alertsState.loading) : loading;
  const refresh = alertTab ? refreshAlerts : load;

  useEffect(() => () => {
    loadRef.current?.abort();
    openControllerRef.current?.abort();
  }, []);

  const pageForTab = page?.tabId === tabId ? page : null;
  const alertRows = useMemo(
    () => (alertTab ? alertsState.alerts.filter((alert) => alertScope === 'all' || alert.mine).map((alert) => alertRow(alert, alertsState.drafts[String(alert.id)])) : null),
    [alertTab, alertsState.alerts, alertsState.drafts, alertScope],
  );
  const rawRecords = useMemo(() => (alertRows ? alertRows.map((row) => row.raw) : pageForTab?.records || []), [alertRows, pageForTab]);
  const records = useMemo(() => alertRows || rawRecords.map((raw) => toReportRecord(raw, tabId)), [alertRows, rawRecords, tabId]);
  // The alert service's list is held whole here, so it is narrowed and
  // sorted here; a report list comes from the Service already in order.
  // Its Status is the alert statuses (alertStatus), never the report ones.
  const matched = useMemo(() => (alertRows ? filterAndSortRecords(records, { ...filters, status: 'all' }, tabId) : records), [alertRows, records, filters, tabId]);
  // ...and paged here by REPORTS_PAGE_SIZE, so the pager and the rows agree
  // (2026-12-25).
  const visible = useMemo(() => (alertRows ? matched.slice(offset, offset + REPORTS_PAGE_SIZE) : matched), [alertRows, matched, offset]);
  const total = alertRows ? matched.length : pageForTab?.total || 0;
  // A page past the end (the list narrowed while on a later page): back to the first.
  useEffect(() => {
    if (alertRows && offset > 0 && offset >= matched.length) setOffset(0);
  }, [alertRows, offset, matched.length]);
  const summaryText = alertRows
    ? `${pageSummary({ offset, shown: visible.length, loaded: visible.length, total })}${matched.length !== alertRows.length ? ' (Filtered)' : ''}`
    : pageSummary({ offset, shown: visible.length, loaded: rawRecords.length, total });
  const alertStatuses = useMemo(() => (alertRows ? alertStatusOptions(alertRows, filters.alertStatus) : []), [alertRows, filters.alertStatus]);
  const filtered = hasListFilters(tabId, filters, { alertList: Boolean(alertRows) });
  const selected = records.find((record) => String(record.id) === String(selectedId)) || null;
  // The list asked for has come (not a cached page, not while loading).
  const listSettled = alertRows ? !alertsState.loading : Boolean(pageForTab) && !loading && !error
    && loadedFor?.tabId === tabId && loadedFor?.reloadKey === reloadKey;
  const linkMissing = linkSelect !== null && linkSelect !== undefined && !selected && listSettled
    && String(selectedId) === String(linkSelect);
  // Found (or another record chosen): nothing more to say.
  useEffect(() => {
    if (linkSelect === null || linkSelect === undefined) return;
    if (selected || String(selectedId) !== String(linkSelect)) setLinkSelect(null);
  }, [linkSelect, selected, selectedId]);
  // An STR alert's verdict, for the details' tone.
  const selectedVerdict = selected?.alert ? selected.verdict || '' : '';
  const settingsRecord = settingsId === null ? null : records.find((record) => String(record.id) === String(settingsId)) || null;

  const changeTab = (nextTab) => {
    if (nextTab === tabId) return;
    // Show the tab's own last page (if any) while it reloads, never this one.
    setPage(getCachedReportsPage(windowId, nextTab));
    setError(null);
    setTabId(nextTab);
    setOffset(0);
    setSelectedId(null);
    setLinkSelect(null);
    setHighlightRunId(null);
    // Score-only sorts do not exist on the Alert reports tab.
    if (!getReportTab(nextTab).scored && SORT_OPTIONS.find((option) => option.id === filters.sort)?.scoredOnly) {
      setFilters((current) => ({ ...current, sort: 'date_desc' }));
    }
  };

  const updateFilter = (key, value, { resetPage = true } = {}) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setHighlightRunId(null);
    if (resetPage) setOffset(0);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setHighlightRunId(null);
    setOffset(0);
  };

  // Evidence graph availability: checked when an evidence report is selected
  // and its record does not already say there is no graph.
  const selectedTraceId = selected?.traceId || null;
  useEffect(() => {
    if (!selected || !tab.graphs || !selectedTraceId) return undefined;
    if (graphStatus[selectedTraceId] !== undefined) return undefined;
    // has_graph is the Service's word (H-1): no fetch to find out.
    if (selected.graphClaim === false || selected.graphClaim === true) {
      setGraphStatus((current) => ({ ...current, [selectedTraceId]: selected.graphClaim }));
      return undefined;
    }
    if (getCachedEvidenceGraph(selectedTraceId)) {
      setGraphStatus((current) => ({ ...current, [selectedTraceId]: true }));
      return undefined;
    }
    const controller = new AbortController();
    setProbingTraceId(selectedTraceId);
    fetchGraph(apiFetch, buildEvidencePayload(selectedTraceId, selected), { signal: controller.signal })
      .then((graph) => {
        const hasGraph = graph.nodes.length > 0 || graph.edges.length > 0;
        if (hasGraph && !graph.partial) cacheEvidenceGraph(selectedTraceId, graph);
        setGraphStatus((current) => ({ ...current, [selectedTraceId]: hasGraph }));
      })
      .catch((probeError) => {
        if (isAbort(probeError)) return;
        // A record that claims a graph keeps "Open graph" (the open retries).
        if (selected.graphClaim !== true) setGraphStatus((current) => ({ ...current, [selectedTraceId]: false }));
      })
      .finally(() => setProbingTraceId((current) => (current === selectedTraceId ? null : current)));
    return () => controller.abort();
  }, [selected, selectedTraceId, tab.graphs, graphStatus, apiFetch]);

  const graphState = (() => {
    if (!tab.graphs) return 'unsupported';
    if (selected?.graphArchived && selected?.graphClaim !== true) return 'archived';
    if (!selectedTraceId) return 'unavailable';
    if (openingTraceId === selectedTraceId) return 'loading';
    if (graphStatus[selectedTraceId] === false || selected?.graphClaim === false) return 'unavailable';
    if (graphStatus[selectedTraceId] === true || (selected?.graphClaim === true && probingTraceId !== selectedTraceId)) return 'available';
    return probingTraceId === selectedTraceId ? 'checking' : 'available';
  })();

  // The evidence graph, from the cache or fetched (with progress notices).
  // Null when there is none or the fetch fails (said in a notice).
  const loadEvidenceGraph = async (traceId, record) => {
    let noticeId = notify({ title: 'Loading', message: 'Checking evidence graph data…', level: 'info', source: 'Reports' });
    try {
      let graph = getCachedEvidenceGraph(traceId);
      if (!graph) {
        openControllerRef.current?.abort();
        const controller = new AbortController();
        openControllerRef.current = controller;
        graph = await fetchGraph(apiFetch, buildEvidencePayload(traceId, record), {
          signal: controller.signal,
          onQueued: () => {
            if (noticeId) dismissNotice(noticeId);
            noticeId = notify({ title: 'Queued', message: 'Evidence graph request is queued…', level: 'info', source: 'Reports' });
          },
        });
      }
      if (noticeId) dismissNotice(noticeId);
      noticeId = null;
      if (!graph.nodes.length && !graph.edges.length) {
        setGraphStatus((current) => ({ ...current, [traceId]: false }));
        notify({ title: 'No graph', message: 'No graph data found for this evidence report.', level: 'warning', source: 'Reports' });
        return null;
      }
      if (graph.partial) {
        notify({
          title: 'Incomplete graph',
          message: `The Service delivered ${graph.nodes.length.toLocaleString('en-GB')} entities and ${graph.edges.length.toLocaleString('en-GB')} links${graph.expected ? ` of ${graph.expected.nodes.toLocaleString('en-GB')} and ${graph.expected.edges.toLocaleString('en-GB')}` : ''}. Load it again before relying on it.`,
          level: 'warning',
          source: 'Reports',
          durationMs: 15000,
        });
      } else cacheEvidenceGraph(traceId, graph);
      setGraphStatus((current) => ({ ...current, [traceId]: true }));
      return graph;
    } catch (openError) {
      if (noticeId) dismissNotice(noticeId);
      if (isAbort(openError)) return null;
      // A failed fetch (e.g. a timeout) is not "no graph": Open graph stays
      // as it was, to try again (2026-12-25).
      notify({ title: 'Unavailable', message: openError?.message || 'Failed to fetch graph data.', level: 'error', source: 'Reports' });
      return null;
    }
  };

  const openGraph = async () => {
    if (!selected || !selectedTraceId || openingTraceId) return;
    const traceId = selectedTraceId;
    const existing = workspace.windows.find((windowItem) => windowItem.type === WORKSPACE_WINDOW_TYPES.GRAPH
      && windowItem.metadata?.evidence?.traceId === traceId);
    if (existing) {
      workspace.focusWindow(existing.id);
      return;
    }
    setOpeningTraceId(traceId);
    try {
      const graph = await loadEvidenceGraph(traceId, selected);
      if (!graph) return;
      workspace.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {
        title: 'Graph',
        customTitle: `${tabId === 'xvigilance' ? 'System report' : 'Evidence'} ${selected.externalReferenceId || selected.id}`,
        metadata: {
          // Service evidence: saved as versions from its window (B-53).
          evidence: { ...evidenceMetaOf(selected, traceId), ...(tabId === 'evidence' ? { versioned: true } : {}) },
          // A saved version: drawn as it was saved (positions and view).
          ...(tabId === 'evidence' ? evidenceOpenMetadata(traceId, graph) : {}),
        },
      });
    } finally {
      setOpeningTraceId(null);
    }
  };

  // Download report (graph-chart-plan §3.6; analyst decision 2026-11-18):
  // the built-in NBE graph report of the evidence graph, drawn without
  // opening a Graph window. The same form as the Graph window's Generate
  // report comes first, prefilled from the evidence.
  const [reportJob, setReportJob] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  // Set at the first press, before anything is awaited: a second press while
  // the versions load or the question is open does nothing (2026-12-25).
  const reportStartRef = useRef(false);
  const [versionQuestion, setVersionQuestion] = useState(null);
  const askVersion = (question) => new Promise((resolve) => setVersionQuestion({ ...question, resolve }));
  const answerVersion = useCallback((answer) => {
    setVersionQuestion((current) => {
      current?.resolve(answer);
      return null;
    });
  }, []);
  const openReport = async () => {
    if (!selected || !selectedTraceId || reportLoading || reportStartRef.current) return;
    reportStartRef.current = true;
    const traceId = selectedTraceId;
    const record = selected;
    setReportLoading(true);
    try {
      // Service evidence saved as versions (B-53, owner's decision 2026-11-27):
      // the current version, stamped and with its history, or the original.
      const versioned = tabId === 'evidence' ? await loadEvidenceVersions(apiFetch, record.id, { force: true }) : null;
      const versionsRead = versioned?.state === 'ready';
      // The versions list unread: the list record's own version and mark, so a
      // modified evidence is not reported as unchanged (2026-12-25).
      const current = tabId === 'evidence' ? evidenceVersionOf(record, getEvidenceVersionsSnapshot()) : null;
      let drawn = 'current';
      // An archived original (after 180 days) cannot be drawn: not offered;
      // nor when the versions could not be read.
      if (current?.version && versionsRead && !isOriginalArchived(versioned.versions)) {
        const answer = await askVersion({
          version: current.version,
          message: `${record.externalReferenceId || record.id} is at version ${current.version} (${current.modified ? 'modified' : 'reverted to the original'}). Draw the report of the current version, stamped and with its history, or of the original?`,
        });
        if (answer !== 'current' && answer !== 'original') return;
        drawn = answer;
      }
      const graph = drawn === 'original'
        ? await fetchGraph(apiFetch, buildEvidenceVersionPayload(traceId, record, 0)).catch((error) => {
          notify({ title: 'Unavailable', message: isGraphArchived(error) ? ARCHIVED_ORIGINAL_MESSAGE : error?.message || 'The original evidence could not be loaded.', level: 'error', source: 'Reports' });
          return null;
        })
        : await loadEvidenceGraph(traceId, record);
      if (!graph) return;
      const profileSettings = configuration?.actor_profile && !isPresentationLoaded(domainKey) ? resolveProfileSettings(configuration, domainKey) : getProfileSettings(domainKey);
      const context = evidenceReportContext({
        graphData: graph,
        evidence: evidenceMetaOf(record, traceId),
        profileSettings,
        isCdr,
        formatDomain: formatDomainPillarLabel,
        evidenceVersion: current?.version
          ? { version: current.version, modified: current.modified, drawn, history: versionsRead ? versioned.versions : [] }
          : null,
      });
      const user = auth?.user;
      setReportJob({
        context,
        // An evidence without a domain of its own falls back to the active
        // domain, as in the Graph window.
        domain: context.domain || formatDomainPillarLabel(domainKey),
        initial: context.initial({ analyst: String(user?.display_name || user?.username || '') }),
        // The popup's Range shows "of m".
        rangeCounts: reportRangeCounts(context.input('')),
        // The popup's caption names the version drawn (2026-12-25).
        drawnVersion: current?.version && drawn === 'current' ? current.version : null,
      });
    } finally {
      setReportLoading(false);
      reportStartRef.current = false;
    }
  };
  const generateReport = async (values) => {
    if (!reportJob) return;
    try {
      const input = reportJob.context.input(values.nameKey);
      // The picture names entities as the report does (Identify entities by).
      const snapshot = await renderOffscreenSnapshot(reportJob.context.store, { isCdr, ...values.snapshot, nameOf: (id) => entityName(input.graph, id, values.nameKey) });
      // The automatic charts and the default tables over the whole evidence
      // graph (the evidence report never takes an analyst's windows;
      // analyst decisions 2026-11-18 and 2026-11-19).
      const { measures, tables } = await evidenceReportExtras({ store: reportJob.context.store, nameKey: values.nameKey });
      await downloadGraphReport({ input, values, domain: reportJob.domain, snapshot, measures, tables });
      setReportJob(null);
      notify({ title: 'Success', message: 'Evidence report downloaded successfully.', level: 'success', source: 'Reports' });
    } catch (error) {
      notify({ title: 'Evidence report', message: `Could not generate the evidence report: ${error?.message || error}`, level: 'error', source: 'Reports' });
    }
  };


  const copyPayload = () => {
    if (!selected) return;
    // With what it was made with: the payload alone does not say.
    const payload = selected.raw.settings_used && selected.payload && typeof selected.payload === 'object' && !('settings_used' in selected.payload)
      ? { ...selected.payload, settings_used: selected.raw.settings_used }
      : selected.raw.payload;
    const text = JSON.stringify(payload, null, 2);
    // No clipboard (e.g. a page not served over HTTPS): said, not silent
    // (2026-12-25).
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      notify({ title: 'Copy failed', message: 'The clipboard is not available.', level: 'warning', source: 'Reports' });
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => {
        recordExport({ kind: 'copy_json', recordId: selected.id }); // B-64
        notify({ title: 'Copied', message: 'Payload copied to clipboard.', level: 'info', source: 'Reports' });
      },
      () => notify({ title: 'Copy failed', message: 'The clipboard is not available.', level: 'warning', source: 'Reports' }),
    );
  };

  /* ── Download list: the print popup, then a PDF in the NBE frame (owner
     decision 2026-12-03, quality audit F-012) ── */
  const [listPrintOpen, setListPrintOpen] = useState(false);
  const listColumns = useMemo(() => reportListColumns(tabId, { isCdr }), [tabId, isCdr]);
  // What narrowed and ordered the list, in the words of its controls.
  const listFilterWords = () => [
    filters.search.trim() ? `Search “${filters.search.trim()}”` : '',
    alertRows
      ? (filters.alertStatus && filters.alertStatus !== 'all' ? filters.alertStatus : '')
      : (filters.status !== 'all' ? STATUS_FILTERS.find((option) => option.id === filters.status)?.label : ''),
    tab.scored && filters.band !== 'all' ? SCORE_BANDS.find((option) => option.id === filters.band)?.label : '',
    tab.scored && (filters.from || filters.to) ? `${filters.from ? formatReportDate(filters.from) : 'the start'} to ${filters.to ? formatReportDate(filters.to) : 'now'}` : '',
    tabId === 'evidence' && filters.requester !== 'all' ? REQUESTER_FILTERS.find((option) => option.id === filters.requester)?.label : '',
    SORT_OPTIONS.find((option) => option.id === filters.sort)?.label,
  ].filter(Boolean).join(' · ');
  const listNameOptions = useMemo(() => (listPrintOpen ? leadingEntityNameOptions(visible) : []), [listPrintOpen, visible]);
  const listFrame = (nameBy) => reportListFrame({
    nameBy,
    records: visible,
    tabId,
    isCdr,
    // The footer's own words, so the PDF and the screen agree.
    summary: summaryText,
    filters: listFilterWords(),
  });
  const listPrintColumns = (columnKeys) => columnKeys.map((key) => listColumns.find((column) => column.key === key)).filter(Boolean);
  const composeListPrint = ({ columnKeys, orientation, choice }) => {
    const { sections: _sections, ...frame } = listFrame(choice);
    return tablePreview(reportListRows(visible, { offset, nameBy: choice }), listPrintColumns(columnKeys), { ...frame, logoUrl: NBE_LOGO_URL, orientation });
  };
  const submitListPrint = async ({ columnKeys, orientation, action, choice }) => {
    // Print: a tab opened at once (still the click), filled with the PDF.
    const printTab = action === 'print' ? window.open('', '_blank') : null;
    if (printTab) printTab.document.title = 'Preparing the list…';
    try {
      // Told to the Service (B-64); its record's id goes in the footer when
      // it comes in time.
      const exportId = await exportIdWithin(recordExport({ kind: 'reports_list_pdf', rows: visible.length }));
      const doc = await buildTablePdf({ rows: reportListRows(visible, { offset, nameBy: choice }), columns: listPrintColumns(columnKeys), orientation, exportId, ...listFrame(choice) });
      if (action === 'print' && printTab) {
        doc.autoPrint();
        const url = URL.createObjectURL(doc.output('blob'));
        printTab.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } else {
        downloadBlob(reportListFileName(tabId), doc.output('blob'));
        if (action === 'print') notify({ title: 'Print list', message: 'The browser did not open a new tab: the PDF was downloaded instead; print it from there.', level: 'warning', source: 'Reports' });
        else notify({ title: 'Success', message: 'Reports list downloaded successfully.', level: 'success', source: 'Reports' });
      }
      setListPrintOpen(false);
    } catch (pdfError) {
      printTab?.close();
      // With its reason, when there is one (2026-12-25).
      const detail = String(pdfError?.message || '').trim();
      notify({ title: 'Error', message: detail ? `Failed to generate PDF: ${detail}` : 'Failed to generate PDF.', level: 'error', source: 'Reports' });
    }
  };

  const handleRowKeyDown = (event, record) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedId(record.id);
    }
  };

  // Run settings get their own column when any listed record carries them
  // (records made from a run: Service evidence), not a mark in the Type cell.
  const showRunSettings = visible.some((record) => record.runRemark);
  const columns = (tab.scored ? 8 : 4) + (showRunSettings ? 1 : 0);
  const forbidden = error?.status === 403;

  const renderTable = () => {
    if (alertTab && !alertRows.length) {
      if (alertsState.loadError) {
        return (
          <div className="reports_state is-error" role="alert">
            <h4>Could not load alerts</h4>
            <p>{alertsState.loadError}</p>
            <button type="button" className="reports_action" onClick={refreshAlerts}>Retry</button>
          </div>
        );
      }
      if (alertsState.loading) return <WindowLoadScreen className="is-block" label="Loading alerts…" />;
    }
    if (forbidden && !alertTab) {
      return (
        <div className="reports_state is-denied" role="alert">
          <Icon d={ICONS.lock} className="reports_state_icon" />
          <h4>Access denied</h4>
          <p>You do not have permission to view this report data.</p>
        </div>
      );
    }
    if (datesReversed && !alertTab) {
      return (
        <div className="reports_state" role="status">
          <h4>Check the dates</h4>
          <p>The <strong>To</strong> time must be later than <strong>From</strong>. Change one of them to see the reports.</p>
        </div>
      );
    }
    if (error && !alertTab) {
      return (
        <div className="reports_state is-error" role="alert">
          <h4>Could not load reports</h4>
          <p>{reportsLoadMessage(error)}</p>
          <button type="button" className="reports_action" onClick={load}>Retry</button>
        </div>
      );
    }
    if (loading && !alertTab && !rawRecords.length) {
      return <WindowLoadScreen className="is-block" label="Loading reports…" />;
    }
    return (
      <div className="reports_table_wrap">
        <table className={`reports_table${tab.scored ? ' is-scored' : ''}${showRunSettings ? ' has-run-settings' : ''}`}>
          {/* Fixed widths, so every tab's rows line up the same way. */}
          <colgroup>
            <col className="reports_col_type" />
            <col className="reports_col_source" />
            {tab.scored && (
              <>
                <col className="reports_col_anomaly" />
                <col className="reports_col_score" />
                <col className="reports_col_band" />
                <col className="reports_col_reason" />
              </>
            )}
            {showRunSettings ? <col className="reports_col_settings" /> : null}
            <col className="reports_col_status" />
            <col className="reports_col_date" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Source</th>
              {tab.scored && (
                <>
                  <th scope="col">Anomaly type</th>
                  <th scope="col" className="is-number">Fraud score</th>
                  <th scope="col">Score band</th>
                  <th scope="col">Reason</th>
                </>
              )}
              {showRunSettings ? <th scope="col">Run settings</th> : null}
              <th scope="col">Status</th>
              <th scope="col">Date</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr className="reports_table_empty">
                <td colSpan={columns}>
                  <Icon d={ICONS.empty} className="reports_state_icon" />
                  <strong>No reports found</strong>
                  {/* What to change only when something narrows the list (2026-12-25). */}
                  <span>{emptyListText(tabId, { filtered, alertList: Boolean(alertRows), alertScope })}</span>
                </td>
              </tr>
            ) : visible.map((record) => {
              const archived = isArchived(record);
              const highlighted = Boolean(highlightRunId) && tabId === 'xvigilance' && String(record.runId) === String(highlightRunId);
              const isSelected = String(record.id) === String(selectedId);
              return (
                <tr
                  key={record.id}
                  tabIndex={0}
                  aria-selected={isSelected}
                  className={`reports_row${isSelected ? ' is-selected' : ''}${archived ? ' is-archived' : ''}${highlighted ? ' is-highlighted' : ''}`}
                  title={archived ? 'Archived (older than 180 days)' : highlighted ? 'Flagged from the Vigilance audit run' : undefined}
                  onClick={() => setSelectedId(record.id)}
                  onKeyDown={(event) => handleRowKeyDown(event, record)}
                >
                  <td>
                    <span className="reports_cell_icon"><Icon d={ICONS.tag} /><strong>{record.reportType || '—'}</strong></span>
                    {tabId === 'evidence' ? <EvidenceVersionBadge record={record} /> : null}
                  </td>
                  <td>
                    <span className="reports_cell_icon is-muted"><Icon d={ICONS.source} />{record.sourceSystem || '—'}</span>
                  </td>
                  {tab.scored && (
                    <>
                      <td title={record.anomaly}>{record.anomaly || '—'}</td>
                      <td className="is-number">{record.scoreLabel || '—'}</td>
                      <td>
                        {/* The band follows the fraud score when the Service gave
                            none (reportModel getScoreBand); no score, a dash.
                            Production showed "Flagged" here for is_flagged
                            records, but their Status already says flagged
                            (user decision 2026-11-26). */}
                        {record.scoreBand
                          ? <span className={`reports_band is-${record.scoreBand}`}>{record.scoreBand}</span>
                          : '—'}
                      </td>
                      <td title={record.reason}>{record.reason || '—'}</td>
                    </>
                  )}
                  {showRunSettings ? (
                    <td title={record.runRemark?.text}>
                      {record.runRemark ? (
                        <button
                          type="button"
                          className={`reports_run_settings is-${record.runRemark.kind} is-button`}
                          aria-label={`Run settings: ${record.runRemark.marked ? record.runRemark.label : 'the domain’s'}. Show them`}
                          onClick={(event) => { event.stopPropagation(); setSettingsId(record.id); }}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <span aria-hidden="true" />
                          {record.runRemark.marked ? record.runRemark.label : 'Domain’s'}
                        </button>
                      ) : <span className="reports_run_settings is-none">—</span>}
                    </td>
                  ) : null}
                  <td>
                    <span className={`reports_status is-${record.statusTone}${record.statusVerdict ? ` verdict-${record.statusVerdict}` : ''}`}><span aria-hidden="true" />{record.status || '—'}</span>
                  </td>
                  <td className="reports_cell_date">{formatReportDate(record.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="workspace_window_body reports_window_body">
      <div className="reports_window">
        <header className="reports_window_header">
          <div className="reports_window_heading">
            <Icon d={ICONS.reports} className="reports_window_heading_icon" />
            <div>
              <h3>Reports</h3>
              <p>Alerts forwarded by the parent service, automated system findings and evidence produced for sibling services.</p>
            </div>
          </div>
        </header>

        <div className="reports_tabs" role="tablist" aria-label="Report type">
          {shownTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tabId === item.id}
              className={tabId === item.id ? 'is-active' : ''}
              onClick={() => changeTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tabId === MY_GRAPHS_TAB.id ? <MyGraphsTab windowId={windowId} /> : (<>
        <div className="reports_toolbar" role="search">
          <label className="reports_search">
            <Icon d={ICONS.search} />
            <input
              type="search"
              value={filters.search}
              placeholder="Search reports"
              aria-label="Search reports"
              onChange={(event) => updateFilter('search', event.target.value, { resetPage: false })}
            />
          </label>
          {/* Alert reports (alert service on): the alert statuses its list
              holds, not the report statuses (2026-12-25). */}
          {alertRows ? (
            <select className="reports_select" aria-label="Status" value={filters.alertStatus || 'all'} onChange={(event) => updateFilter('alertStatus', event.target.value)}>
              {alertStatuses.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          ) : (
            <select className="reports_select" aria-label="Status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              {STATUS_FILTERS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          )}
          {tab.scored && (
            <>
              <select className="reports_select" aria-label="Score band" value={filters.band} onChange={(event) => updateFilter('band', event.target.value)}>
                {SCORE_BANDS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
              <span className="reports_dates">
                <input type="datetime-local" className="reports_select" aria-label="From date and time" aria-invalid={datesReversed || undefined} value={filters.from} onChange={(event) => updateFilter('from', event.target.value)} />
                <span aria-hidden="true">to</span>
                <input type="datetime-local" className="reports_select" aria-label="To date and time" aria-invalid={datesReversed || undefined} value={filters.to} onChange={(event) => updateFilter('to', event.target.value)} />
              </span>
            </>
          )}
          {tabId === 'parent' && alertsActive && canReadAllAlerts ? (
            <select className="reports_select" aria-label="Assigned" value={alertScope} onChange={(event) => changeAlertScope(event.target.value)}>
              <option value="mine">Assigned to me</option>
              <option value="all">All alerts</option>
            </select>
          ) : null}
          {tabId === 'parent' && alertScopeError ? <span className="reports_inline_error" role="status">{alertScopeError}</span> : null}
          {tabId === 'evidence' ? (
            <select className="reports_select" aria-label="Requested by" value={filters.requester} onChange={(event) => updateFilter('requester', event.target.value)}>
              {REQUESTER_FILTERS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          ) : null}
          {tabId === 'parent' && mockSwitchAvailable() ? (
            <span className="reports_mock_controls">
              <label className="reports_mock_switch" title="Development only: STR alerts from a mock parent service">
                <input type="checkbox" checked={mockSwitch} onChange={(event) => setMockSwitch(event.target.checked)} />
                Mock alerts
              </label>
              {isMockAlerts ? (
                <button type="button" className="reports_action" onClick={() => simulateAlert('new')}>New mock alert</button>
              ) : null}
            </span>
          ) : null}
          <button type="button" className="reports_icon_button linkx_tooltip_anchor" data-tooltip="Reset filters" aria-label="Reset filters" onClick={resetFilters}>
            <Icon d={ICONS.reset} />
          </button>
          <SortMenu
            value={filters.sort}
            options={SORT_OPTIONS.filter((option) => tab.scored || !option.scoredOnly)}
            onChange={(value) => updateFilter('sort', value)}
          />
        </div>

        {/* Only over STR alerts (2026-12-25): not over the plain report list. */}
        {alertTab && alertRows.some((row) => row.alert) ? (
          <p className="reports_policy_note" role="note">
            <Icon d={ICONS.info} />
            <span><strong>STR alerts use the domain’s settings only.</strong> An analyst’s own columns or column mapping are not used for them, because their findings go to the parent service.</span>
          </p>
        ) : null}

        {linkMissing ? (
          <p className="reports_policy_note" role="status">
            <Icon d={ICONS.info} />
            <span>The record asked for (<strong>{String(linkSelect)}</strong>) is not on this page: search for it by its id.</span>
          </p>
        ) : null}

        <div className="reports_window_main">
          <section className="reports_list" aria-label={tab.label} aria-busy={busy}>
            {renderTable()}
          </section>
        </div>

        <footer className="reports_footer">
          <span className="reports_footer_summary">
            {summaryText}
            {/* The alert list is the Service's newest page only: said (F-014). */}
            {alertTab && isCutList({ loaded: alertsState.listed, total: alertsState.total }) ? ` · ${cutListNote({ loaded: alertsState.listed, total: alertsState.total }, 'alerts')}` : ''}
          </span>
          <div className="reports_footer_actions">
            {/* Greyed controls say why (2026-12-25). */}
            <button type="button" className="reports_action linkx_tooltip_anchor" onClick={refresh} disabled={busy} data-tooltip={busy ? 'Loading the list…' : undefined}>
              <Icon d={ICONS.refresh} className={`reports_icon${busy ? ' is-spinning' : ''}`} /> Refresh
            </button>
            {/* A view-only account takes no data out (2026-11-27). */}
            {viewOnly ? null : (
              <button type="button" className="reports_action linkx_tooltip_anchor" onClick={() => setListPrintOpen(true)} disabled={busy || !visible.length} data-tooltip={busy ? 'Wait for the list to load.' : !visible.length ? 'No reports listed to download.' : undefined}>
                <Icon d={ICONS.download} /> Download list
              </button>
            )}
            <span className="reports_pager">
              <button type="button" className="reports_icon_button linkx_tooltip_anchor" data-tooltip={busy ? 'Wait for the list to load.' : offset === 0 ? 'Previous page: this is the first page.' : 'Previous page'} aria-label="Previous page" disabled={offset === 0 || busy} onClick={() => { setOffset((current) => Math.max(0, current - REPORTS_PAGE_SIZE)); setSelectedId(null); }}>
                <Icon d={ICONS.prev} />
              </button>
              <button type="button" className="reports_icon_button linkx_tooltip_anchor" data-tooltip={busy ? 'Wait for the list to load.' : offset + REPORTS_PAGE_SIZE >= total ? 'Next page: this is the last page.' : 'Next page'} aria-label="Next page" disabled={offset + REPORTS_PAGE_SIZE >= total || busy} onClick={() => { setOffset((current) => current + REPORTS_PAGE_SIZE); setSelectedId(null); }}>
                <Icon d={ICONS.next} />
              </button>
            </span>
          </div>
        </footer>
        </>)}
        {listPrintOpen && !viewOnly ? (
          <TablePrintDialog
            title="Download list"
            subtitle="NBE LinkX Reports list"
            pageName="list"
            rowModes={REPORT_LIST_ROW_MODES}
            hiddenNote="Optional"
            rowCounts={{ shown: visible.length }}
            columns={listColumns.map((column) => ({ key: column.key, label: column.label, hidden: Boolean(column.hidden) }))}
            defaultOrientation="landscape"
            defaultAction="download"
            columnsInLayer
            choice={{
              section: 'Entities',
              label: 'Identify leading entities by',
              hint: 'The value that names each record’s leading entity in the PDF. Records without it keep the name listed in the window.',
              options: listNameOptions,
              value: '',
            }}
            compose={composeListPrint}
            onSubmit={submitListPrint}
            onCancel={() => setListPrintOpen(false)}
          />
        ) : null}
        {/* The selected record's details, in the default popup over the
            window (the table keeps its full width), under the report form
            and the run settings popup it opens. */}
        {selected ? (() => {
          const graph = { state: graphState, onOpen: openGraph };
          const download = {
            hidden: viewOnly,
            available: !viewOnly && graphState === 'available' && !reportLoading,
            busy: reportLoading,
            // A changed evidence is not "as the Service analysed it"; while
            // the graph is checked, said so (2026-12-25).
            hint: graphState === 'available'
              ? (selected.currentVersion > 0 || selected.modified
                ? 'The Evidence Report of this evidence, at its current version (PDF)'
                : 'The Evidence Report of this evidence, as the Service analysed it (PDF)')
              : graphState === 'checking'
                ? 'Checking whether this record has a graph…'
                : 'Available for System reports and Service evidence with a graph',
            onDownload: openReport,
          };
          return (
            <ReportDetailPopup record={selected} graph={graph} download={download} hint={selected.alert ? ALERT_DETAIL_HINT : ''} busy={Boolean(reportJob)} onClose={() => setSelectedId(null)}>
              <ReportDetail
                framed
                workflow={selected.alert ? <AlertWorkflow alertId={selected.alert.id} resultsOpen={resultsOpen} onResultsOpenChange={setResultsOpen} /> : null}
                history={selected.alert ? <AlertHistory alertId={selected.alert.id} /> : tabId === 'evidence' ? <EvidenceHistory record={selected} /> : null}
                record={selected}
                isCdr={isCdr}
                verdict={selectedVerdict}
                tab={detailTab}
                onTabChange={setDetailTab}
                onShowRunSettings={() => setSettingsId(selected.id)}
                onClose={() => setSelectedId(null)}
                onCopyPayload={viewOnly ? null : copyPayload}
                graph={graph}
                download={download}
              />
            </ReportDetailPopup>
          );
        })() : null}
        {reportJob ? (
          <GraphReportDialog
            initial={reportJob.initial}
            nameKeys={reportJob.context.nameKeys}
            draftFor={reportJob.context.draft}
            kind="evidence"
            snapshotDefaults={reportJob.context.snapshotDefaults}
            rangeCounts={reportJob.rangeCounts}
            evidenceVersion={reportJob.drawnVersion}
            onGenerate={generateReport}
            onCancel={() => setReportJob(null)}
          />
        ) : null}
        {versionQuestion ? <VersionChoiceDialog question={versionQuestion} onAnswer={answerVersion} /> : null}
        {settingsRecord?.runRemark ? <RunSettingsPopup record={settingsRecord} onClose={() => setSettingsId(null)} /> : null}
      </div>
    </div>
  );
}
