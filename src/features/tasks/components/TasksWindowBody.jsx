import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { downloadRunLog } from '../lib/downloadRunLog.js';

import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { useCan } from '../../../auth/useCan.js';
import { SOURCE_PERMISSIONS } from '../../../auth/permissions.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { RUN_GRAPH_SETTLING_HINT, isRunGraphAvailable, isRunGraphKept, linkGraphToSession, openLinkedGraphWindow, runGraphLinkWait, runGraphMissingReason } from '../../graph/lib/graphLinkFlow.js';
import { getGraphStore } from '../../graph/lib/graphStore.js';
import { openAlertGraph } from '../../alerts/lib/alertRuntime.js';
import { getAlertsSnapshot } from '../../alerts/lib/alertStore.js';
import { alertIdForTask } from '../lib/taskAlert.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { formatStreamLog } from '../../source/lib/sourceModel.js';
import LogLines from '../../../shared/logs/LogLines.jsx';
import { formatDomainPillarLabel } from '../../configuration/lib/configModel.js';
import { disposeStreamLog, getStreamLogDropped, getStreamLogLines, getStreamRowTally, plugStreamLog, subscribeStreamLog } from '../../source/lib/streamLogs.js';
import { formatRowProgress, rowProgress, tallyRowLines } from '../../source/lib/rowProgress.js';
import {
  TASK_ORIGINS,
  canTerminateTask,
  getSessionUsage,
  getTasksSnapshot,
  isTaskActive,
  releaseTaskSession,
  removeFinishedTasks,
  subscribeTasks,
  terminateTask,
  taskRemark,
} from '../lib/taskRegistry.js';
import { overrideLabel } from '../../../shared/runSettings.js';
import { FLAG_STATES, taskFlagVerdict } from '../lib/taskFlags.js';
import { cutListNote, isCutList } from '../../../services/cutList.js';
import { getServerTaskLoad, getServerTaskScope, loadServerTasks, subscribeServerTaskLoad } from '../lib/serverTasks.js';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import KeptSessionsDialog from './KeptSessionsDialog.jsx';
import UnattendedSwitch from './UnattendedSwitch.jsx';
import TaskServicePanel from './TaskServicePanel.jsx';
import {
  TASK_FILTERS,
  formatClock,
  formatDateTime,
  matchesTaskFilter,
  taskDuration,
  taskLogFileName,
  taskOriginLabel,
  taskStatusLabel,
  endedText,
} from '../lib/taskFormat.js';

const EMPTY_LINES = Object.freeze([]);
// serverTasks.js's refusal for a list of every analyst's tasks (a 403).
const FORBIDDEN_ALL = 'Your account cannot see every analyst’s tasks.';
// The Kept notice opens the first time Kept is chosen in this page only.
let keptNoticeShown = false;
const noopSubscribe = () => () => {};
const emptyLines = () => EMPTY_LINES;

function Icon({ d, className = 'tasks_window_icon' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {(Array.isArray(d) ? d : [d]).map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

const ICONS = {
  tasks: ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2Z', 'm9 14 2 2 4-4'],
  graph: 'M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm10 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM7 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm2.2-4.2 5.6-7.6M9.5 7.3l5 8.2',
  // The Chart window's icon (shared/icons/windowIcons.js).
  // Window with an arrow pointing out of it: jump to the Source window.
  source: ['M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5', 'M4 8.5h7', 'M14 4h6v6', 'M20 4l-8 8'],
  stop: 'M7 7h10v10H7z',
  download: ['M12 4v11', 'm7 10 5 5 5-5', 'M5 20h14'],
  clear: ['M4 7h16', 'M10 11v6M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  check: 'm5 12.5 4.5 4.5L19 7',
  chevron: 'm9 6 6 6-6 6',
  // Clipboard with lines: the run's details.
  details: ['M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z', 'M8 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H16', 'M8.5 11h7M8.5 14.5h7M8.5 18h4'],
  timer: ['M12 8v5l3 2', 'M10 2h4', 'M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'],
  calendar: ['M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12Z', 'M4 10h16M8 3v4M16 3v4'],
  realtime: 'M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z',
  batch: ['m12 3 9 4.5-9 4.5-9-4.5L12 3Z', 'm3 12 9 4.5 9-4.5', 'm3 16.5 9 4.5 9-4.5'],
  rows: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  columns: ['M4 4h16v16H4z', 'M9.3 4v16M14.7 4v16'],
  tool: ['M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M8.6 7.5l6.8 3M8.6 16.5l6.8-3'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  arrowDown: ['M12 5v14', 'm6 13 6 6 6-6'],
  origin: ['M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-13Z', 'M4 9h16'],
  input: ['M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  session: ['M7 11V7a5 5 0 0 1 10 0v4', 'M5 11h14v10H5z'],
  file: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z', 'M14 3v5h5', 'M9 13h6M9 17h4'],
};

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(timer);
  }, [copied]);
  if (!value || typeof navigator === 'undefined' || !navigator.clipboard) return null;
  return (
    <button
      type="button"
      className={`tasks_meta_copy linkx_tooltip_anchor${copied ? ' is-copied' : ''}`}
      data-tooltip={copied ? 'Copied' : `Copy ${label.toLowerCase()}`}
      aria-label={copied ? 'Copied' : `Copy ${label.toLowerCase()}`}
      onClick={() => navigator.clipboard.writeText(String(value)).then(() => setCopied(true), () => {})}
    >
      <Icon d={copied ? ICONS.check : ICONS.copy} />
    </button>
  );
}

// How many rows a run's filter kept, as the Service counted them ('' when not said).
const keptRows = (task) => {
  const kept = task.filterResult?.kept_rows ?? task.filterResult?.keptRows;
  const total = task.filterResult?.total_rows ?? task.filterResult?.totalRows;
  if (!Number.isFinite(Number(kept)) || kept === null || kept === '') return '';
  return `${formatCount(kept)}${Number.isFinite(Number(total)) && total !== null && total !== '' ? ` of ${formatCount(total)}` : ''} rows analysed`;
};

// How long the Service keeps the run's graph (B-37).
const graphNote = (task) => {
  if (!task.graphSaved || !task.graphExpiresAt) return '';
  return task.graphExpiresAt > Date.now() ? `Kept until ${formatDateTime(task.graphExpiresAt)}. Save it as evidence to keep it.` : 'No longer kept.';
};

const FLAG_ICONS = {
  [FLAG_STATES.SUSPICIOUS]: ['M12 3 2 20h20L12 3Z', 'M12 10v4', 'M12 17v.01'],
  [FLAG_STATES.CLEAN]: ['M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z', 'm9 12 2 2 4-4'],
  [FLAG_STATES.PENDING]: ['M12 3a9 9 0 1 0 9 9', 'M12 7v5l3 2'],
  [FLAG_STATES.UNDETERMINED]: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.1', 'M12 17v.01'],
};

// Clean / Suspicious: <flags> / Analysing / Not determined, read from the log.
const flagChip = (flag, extra = {}) => (
  <span
    key={flag.name}
    className="tasks_verdict_flag"
    // A count the Service did not give stays unknown (never "0 flagged").
    title={flag.count == null ? `${flag.name}: flagged (count not given)` : `${flag.name}: ${flag.count.toLocaleString()} flagged`}
    {...extra}
  >
    <span className="tasks_verdict_flag_name">{flag.name}</span>
    {flag.count > 1 ? <span className="tasks_verdict_flag_count">{flag.count.toLocaleString()}</span> : null}
  </span>
);

// How many chips fit on the one line, leaving room for the "+N" badge when
// some do not. Measured from an invisible copy of every chip.
function useFittingCount(flags, rowRef, measureRef) {
  const [fitting, setFitting] = useState(flags.length);
  useLayoutEffect(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    if (!row || !measure) return undefined;
    const compute = () => {
      const available = row.clientWidth;
      const chips = Array.from(measure.querySelectorAll('.tasks_verdict_flag'));
      const more = measure.querySelector('.tasks_verdict_more');
      if (!available || !chips.length) {
        setFitting(flags.length);
        return;
      }
      const gap = parseFloat(getComputedStyle(measure).columnGap) || 4;
      const widths = chips.map((chip) => chip.getBoundingClientRect().width);
      const total = widths.reduce((sum, width) => sum + width, 0) + gap * (widths.length - 1);
      if (total <= available) {
        setFitting(widths.length);
        return;
      }
      const reserve = (more?.getBoundingClientRect().width || 32) + gap;
      let used = 0;
      let count = 0;
      for (const width of widths) {
        const next = used + (count ? gap : 0) + width;
        if (next + reserve > available) break;
        used = next;
        count += 1;
      }
      setFitting(count);
    };
    compute();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(compute);
    observer.observe(row);
    return () => observer.disconnect();
  }, [flags, rowRef, measureRef]);
  return Math.min(fitting, flags.length);
}

// Clean / Suspicious: <flags> / Analysing / Not determined, read from the
// log. One line: the badge, the chips that fit, then "+N" for the rest.
function FlagVerdict({ verdict }) {
  const rowRef = useRef(null);
  const measureRef = useRef(null);
  const fitting = useFittingCount(verdict.flags, rowRef, measureRef);
  const shown = verdict.flags.slice(0, fitting);
  const hiddenFlags = verdict.flags.slice(fitting);
  return (
    <div
      className={`tasks_verdict is-${verdict.state}`}
      role="status"
      aria-label={`Analysis verdict: ${verdict.label}${verdict.flags.length ? `: ${verdict.flags.map((flag) => (flag.count > 1 ? `${flag.name} (${flag.count.toLocaleString()})` : flag.name)).join(', ')}` : ''}${verdict.detail ? ` (${verdict.detail})` : ''}`}
    >
      <span className="tasks_verdict_badge">
        <Icon d={FLAG_ICONS[verdict.state]} />
        {verdict.label}
      </span>
      {verdict.flags.length ? (
        <span className="tasks_verdict_flags" ref={rowRef}>
          {shown.map((flag) => flagChip(flag))}
          {hiddenFlags.length > 0 && (
            <span
              className="tasks_verdict_more linkx_tooltip_anchor"
              data-tooltip={hiddenFlags.map((flag) => (flag.count == null ? `${flag.name} (count not given)` : `${flag.name} (${flag.count.toLocaleString()})`)).join(', ')}
            >
              +{hiddenFlags.length}
            </span>
          )}
          <span className="tasks_verdict_measure" ref={measureRef} aria-hidden="true">
            {verdict.flags.map((flag) => flagChip(flag))}
            <span className="tasks_verdict_more">+{verdict.flags.length}</span>
          </span>
        </span>
      ) : null}
      {/* Shown with the chips too: a running Suspicious is "Provisional". */}
      {verdict.detail ? <span className="tasks_verdict_detail">{verdict.detail}</span> : null}
    </div>
  );
}

// Run details stay open or collapsed across task selections.
let detailsOpenPreference = true;
try {
  detailsOpenPreference = window.localStorage.getItem('linkx.tasks.detailsOpen') !== '0';
} catch { /* storage unavailable */ }

const formatCount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && String(value ?? '').trim() !== '' ? number.toLocaleString() : String(value ?? '—');
};

function Figure({ icon, label, value, hint }) {
  return (
    <div className="tasks_figure">
      <dt>
        <Icon d={icon} className="tasks_figure_icon" />
        {label}
      </dt>
      <dd>
        <span className="tasks_figure_value" title={String(value)}>
          {value}
        </span>
        {hint ? <span className="tasks_figure_hint" title={String(hint)}>{hint}</span> : null}
      </dd>
    </div>
  );
}

const columnNames = (frame) => (frame.columns || [])
  .map((column) => (typeof column === 'string' ? column : column?.name))
  .filter(Boolean);

function PropTile({ icon, label, children, copyValue, mono = false }) {
  return (
    <div className="tasks_props_tile">
      <span className="tasks_props_tile_icon"><Icon d={icon} /></span>
      <dt>{label}</dt>
      <dd className={mono ? 'is-mono' : ''}>
        <span className="tasks_props_value">{children}</span>
        {copyValue ? <CopyButton value={copyValue} label={label} /> : null}
      </dd>
    </div>
  );
}

// Key figures in one strip, then the run's parameters as a quiet list.
function TaskSummary({ task }) {
  const [detailsOpen, setDetailsOpen] = useState(detailsOpenPreference);
  const modeLabel = task.mode ? task.mode[0].toUpperCase() + task.mode.slice(1) : '—';
  const frame = task.dataframe;
  const toggleDetails = () => {
    const next = !detailsOpen;
    detailsOpenPreference = next;
    setDetailsOpen(next);
    try { window.localStorage.setItem('linkx.tasks.detailsOpen', next ? '1' : '0'); } catch { /* ignore */ }
  };

  return (
    <div className="tasks_summary">
      <section className={`tasks_props${detailsOpen ? ' is-open' : ''}`} aria-label="Run details">
        <h4 className="tasks_props_header">
          <button
            type="button"
            className="tasks_props_toggle"
            aria-expanded={detailsOpen}
            aria-controls={`tasks-props-${task.id}`}
            onClick={toggleDetails}
          >
            <span className="tasks_props_icon"><Icon d={ICONS.details} /></span>
            <span className="tasks_props_title">Run details</span>
            {!detailsOpen && (
              <span className="tasks_props_peek">
                {task.action ? <span className="tasks_props_peek_action">{task.action}</span> : null}
                {task.input ? <span className="tasks_props_peek_text" title={task.input}>{task.input}</span> : null}
                {frame?.totalRows != null && String(frame.totalRows).trim() !== '' ? (
                  <span className="tasks_props_peek_meta">{formatCount(frame.totalRows)} rows</span>
                ) : null}
              </span>
            )}
            <span className="tasks_props_state">{detailsOpen ? 'Hide' : 'Show'}</span>
            <Icon d={ICONS.chevron} className="tasks_props_chevron" />
          </button>
        </h4>
        {detailsOpen && (
          <div className="tasks_props_body" id={`tasks-props-${task.id}`}>
            <div className="tasks_props_hero">
              <div className="tasks_props_action">
                <dl>
                  <div>
                    <dt>Action</dt>
                    <dd className="tasks_props_action_name" title={task.action || ''}>{task.action || 'Not set'}</dd>
                  </div>
                  {task.rule ? (
                    <div className="tasks_props_rule">
                      <dt>Rule</dt>
                      <dd title={task.rule}>{task.rule}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
              {task.sourceColumn || task.targetColumn ? (
                <div
                  className="tasks_props_graph"
                  role="img"
                  aria-label={`Columns ${task.sourceColumn || '?'} to ${task.targetColumn || '?'}${task.relationship ? ` via ${task.relationship}` : ''}`}
                >
                  <span className="tasks_props_node" title={task.sourceColumn}>{task.sourceColumn || '?'}</span>
                  <span className="tasks_props_edge">
                    {task.relationship ? <span className="tasks_props_edge_label" title={task.relationship}>{task.relationship}</span> : null}
                  </span>
                  <span className="tasks_props_node" title={task.targetColumn}>{task.targetColumn || '?'}</span>
                </div>
              ) : (
                <span className="tasks_props_hero_note">
                  {task.relationship ? `Relationship ${task.relationship}` : 'No column mapping for this action'}
                </span>
              )}
            </div>
            <div className={`tasks_figures${frame ? ' has-frame' : ''}`}>
              <section className="tasks_figures_group" aria-label="Run">
                <dl className="tasks_figures_row">
                  <Figure icon={ICONS.calendar} label="Started" value={formatClock(task.startedAt)} hint={formatDateTime(task.startedAt).slice(0, 10)} />
                  <Figure
                    icon={task.mode === 'realtime' ? ICONS.realtime : ICONS.batch}
                    label="Mode"
                    value={modeLabel}
                    hint={task.mode === 'realtime' ? 'Continuous stream' : task.mode ? 'One-off ingestion' : ''}
                  />
                </dl>
              </section>
              {frame ? (
                <section className="tasks_figures_group" aria-label="Dataframe figures">
                    <dl className="tasks_figures_row" aria-label="Dataframe">
                    <Figure icon={ICONS.rows} label="Rows" value={formatCount(frame.totalRows)} hint={keptRows(task) || (task.filter?.length ? 'before the filter' : '')} />
                    <Figure
                      icon={ICONS.columns}
                      label="Columns"
                      value={formatCount(frame.totalColumns ?? columnNames(frame).length)}
                      hint={columnNames(frame).join(', ') || 'Fields'}
                    />
                    <Figure icon={ICONS.tool} label="Tool" value={frame.tool || '—'} />
                  </dl>
                </section>
              ) : null}
            </div>
            <dl className="tasks_props_tiles">
              {task.filter?.length ? (
                <PropTile icon={ICONS.rows} label="Filter">
                  {task.filter.join(' ')}
                  {keptRows(task) ? <span className="tasks_props_note"> · {keptRows(task)}</span> : null}
                </PropTile>
              ) : null}
              {task.rulesSkipped?.length ? (
                <PropTile icon={ICONS.rows} label="Rules that could not run">
                  {task.rulesSkipped.map(({ rule, fields }) => (fields.length ? `${rule} (no ${fields.join(', ')})` : rule)).join('; ')}
                </PropTile>
              ) : null}
              {task.domain ? <PropTile icon={ICONS.session} label="Domain">{formatDomainPillarLabel(task.domain)}</PropTile> : null}
              {taskRemark(task) ? <PropTile icon={ICONS.tool} label="Run settings">{taskRemark(task).text.replace(/^Run settings: /, '')}</PropTile> : null}
              {task.settingsUsed?.missingFields?.length ? <PropTile icon={ICONS.rows} label="Fields the data did not have">{task.settingsUsed.missingFields.join(', ')}</PropTile> : null}
              {task.configVersions ? (
                <PropTile icon={ICONS.tool} label="Settings it ran with">
                  {Object.entries(task.configVersions).map(([key, version]) => `${key} ${version === null ? 'built-in' : /^\d+$/.test(version) ? `v${version}` : version}`).join(' · ')}
                </PropTile>
              ) : null}
              {/* A live one has its end only once it ended by itself (R3-3). */}
              {task.windowStart ? <PropTile icon={ICONS.rows} label="Covers">{task.windowEnd ? `${formatDateTime(task.windowStart)} to ${formatDateTime(task.windowEnd)}` : `From ${formatDateTime(task.windowStart)}, ${isTaskActive(task) ? 'still going' : 'ended early'}`}</PropTile> : null}
              {graphNote(task) ? <PropTile icon={ICONS.graph} label="Graph">{graphNote(task)}</PropTile> : null}
              <PropTile icon={ICONS.origin} label="Origin">
                {task.origin === TASK_ORIGINS.QUICK || task.quick ? 'Quick analysis panel' : task.origin === TASK_ORIGINS.PARENT ? `STR alert ${task.windowTitle || ''}`.trim() : (task.windowTitle || 'Source window')}
                {task.background ? <span className="tasks_props_note"> · closed</span> : null}
              </PropTile>
              <PropTile icon={ICONS.input} label="Input">{task.input || '—'}</PropTile>
              {task.sourceSessionId ? (
                <PropTile icon={ICONS.session} label="Session" mono copyValue={task.sourceSessionId}>{task.sourceSessionId}</PropTile>
              ) : null}
              {task.logFile ? (
                <PropTile icon={ICONS.file} label="Log file" mono copyValue={task.logFile}>{task.logFile}</PropTile>
              ) : null}
            </dl>
          </div>
        )}
      </section>
    </div>
  );
}

// The log stays open or collapsed across task selections and reloads.
let logOpenPreference = true;
try {
  logOpenPreference = window.localStorage.getItem('linkx.tasks.logOpen') !== '0';
} catch { /* storage unavailable */ }

function TaskLog({ task, lines, dropped = 0, isActive }) {
  const { apiFetch } = useSession();
  const { notify } = useNotifications();
  const bodyRef = useRef(null);
  const [isOpen, setIsOpen] = useState(logOpenPreference);
  const [query, setQuery] = useState('');
  const [following, setFollowing] = useState(true);
  const followingRef = useRef(true);

  const needle = query.trim().toLowerCase();
  const matching = useMemo(
    () => (needle ? lines.filter((entry) => String(entry.message ?? '').toLowerCase().includes(needle)) : lines),
    [lines, needle],
  );

  useEffect(() => {
    const box = bodyRef.current;
    if (box && followingRef.current) box.scrollTop = box.scrollHeight;
  }, [matching, isOpen]);

  const toggleOpen = () => {
    const next = !isOpen;
    logOpenPreference = next;
    if (next) {
      followingRef.current = true;
      setFollowing(true);
    }
    setIsOpen(next);
    try { window.localStorage.setItem('linkx.tasks.logOpen', next ? '1' : '0'); } catch { /* ignore */ }
  };

  const jumpToLatest = () => {
    const box = bodyRef.current;
    if (box) box.scrollTop = box.scrollHeight;
    followingRef.current = true;
    setFollowing(true);
  };

  const downloadLog = async () => {
    const saved = await downloadRunLog({ apiFetch, task, keptText: lines.length ? formatStreamLog(lines) : '', keptRows: lines.length, fileName: taskLogFileName(task), recordId: task?.id });
    if (saved === 'kept' && task?.serverId) notify({ title: 'Log saved from this page', message: 'The Service’s whole log could not be read, so the lines kept here were saved.', level: 'warning', source: `${task.title} #${task.number}` });
  };

  return (
    <div className={`tasks_log${isOpen ? ' is-open' : ' is-collapsed'}`}>
      <div className="tasks_log_header">
        <h4>
          <button
            type="button"
            className="tasks_log_toggle"
            aria-expanded={isOpen}
            aria-controls={`tasks-log-${task.id}`}
            onClick={toggleOpen}
          >
            <Icon d={ICONS.chevron} className="tasks_props_chevron" />
            Activity log
          </button>
        </h4>
        {isActive ? <span className="tasks_log_live"><span aria-hidden="true" />Live</span> : null}
        <span className="tasks_log_count">
          {needle ? `${matching.length.toLocaleString()} of ${lines.length.toLocaleString()}` : `${lines.length.toLocaleString()} line${lines.length === 1 ? '' : 's'}`}
        </span>
        {isOpen && (
        <label className="tasks_log_search">
          <Icon d={ICONS.search} />
          <input
            type="search"
            value={query}
            placeholder="Filter log"
            aria-label="Filter log"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        )}
        {/* Saves every line, whatever the log filter shows (said in its tooltip). */}
        <button
          type="button"
          className="tasks_icon_button linkx_tooltip_anchor"
          data-tooltip={lines.length || task?.serverId ? 'Download log: the whole log from the Service, every line, not only the ones the filter shows' : isActive ? 'This task has no log lines yet.' : 'This task has no log lines.'}
          aria-label="Download log"
          disabled={!lines.length && !task?.serverId}
          onClick={downloadLog}
        >
          <Icon d={ICONS.download} />
        </button>
      </div>
      {isOpen && (
      <div className="tasks_log_frame" id={`tasks-log-${task.id}`}>
        <div
          ref={bodyRef}
          className="tasks_log_body"
          tabIndex={0}
          role="log"
          aria-label="Activity log"
          aria-live={isActive ? 'polite' : 'off'}
          onScroll={(event) => {
            const box = event.currentTarget;
            const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
            if (atBottom !== followingRef.current) {
              followingRef.current = atBottom;
              setFollowing(atBottom);
            }
          }}
        >
          <LogLines
            lines={matching}
            classPrefix="tasks_log"
            emptyText={needle ? 'No lines match this filter.' : isActive ? 'Waiting for the first log lines…' : 'No log lines were recorded.'}
            // Dropped lines are said for the whole log, not a filtered view
            // (its count would be wrong there).
            dropped={needle ? 0 : dropped}
          />
        </div>
        {!following && matching.length > 0 && (
          <button type="button" className="tasks_log_jump" onClick={jumpToLatest}>
            <Icon d={ICONS.arrowDown} /> Latest
          </button>
        )}
      </div>
      )}
    </div>
  );
}

// The task's log: its own lines (quick tasks), the copy taken when its
// window moved on, or the window's live stream log while the run is current.
// A run of this user that goes on without this page: its log is followed from
// here (the Service does not tie it to this browser; R2-19).
const attachKey = (task) => (task?.remote && task.own && isTaskActive(task) && task.logFile && task.sourceSessionId ? `task-${task.serverId}` : '');
function useAttachedLog(task) {
  const { socket } = useSession();
  const key = attachKey(task);
  const sessionId = task?.sourceSessionId;
  const filename = task?.logFile;
  useEffect(() => {
    if (!key || !socket) return undefined;
    plugStreamLog(key, { socket, sessionId, filename });
    return () => disposeStreamLog(key);
  }, [key, socket, sessionId, filename]);
}
function useTaskLog(task) {
  useAttachedLog(task);
  const liveWindowId = attachKey(task) || (task && task.origin === TASK_ORIGINS.SOURCE && !task.frozenLog ? task.windowId : '');
  const subscribe = useCallback(
    (listener) => (liveWindowId ? subscribeStreamLog(liveWindowId, listener) : noopSubscribe()),
    [liveWindowId],
  );
  const getLines = useCallback(() => (liveWindowId ? getStreamLogLines(liveWindowId) : emptyLines()), [liveWindowId]);
  const liveLines = useSyncExternalStore(subscribe, getLines);
  if (!task) return EMPTY_LINES;
  if (task.origin === TASK_ORIGINS.QUICK || task.origin === TASK_ORIGINS.PARENT) return task.log;
  return task.frozenLog || liveLines;
}
// How many of the oldest lines the log shown by useTaskLog no longer has
// (its cap), so it says so as the Source window's log does (2026-12-24).
// Read on the render that useTaskLog's subscription brings.
function taskLogDropped(task) {
  if (!task) return 0;
  if (task.origin === TASK_ORIGINS.QUICK || task.origin === TASK_ORIGINS.PARENT) return task.logDropped || 0;
  if (task.frozenLog) return task.frozenLogDropped || 0;
  const liveWindowId = attachKey(task) || (task.origin === TASK_ORIGINS.SOURCE ? task.windowId : '');
  return liveWindowId ? getStreamLogDropped(liveWindowId) : 0;
}

function StatusDot({ task }) {
  return <span className={`tasks_status_dot is-${task.status}`} aria-hidden="true" />;
}

function SessionMeter({ usage }) {
  const isFull = usage.available <= 0;
  const detail = [
    usage.openWindows ? `${usage.openWindows} Source window${usage.openWindows === 1 ? '' : 's'}` : '',
    usage.background ? `${usage.background} background` : '',
    usage.quick ? `${usage.quick} quick` : '',
    usage.held ? `${usage.held} kept for graph` : '',
  ].filter(Boolean).join(' · ') || 'All free';
  return (
    <div
      className={`tasks_session_meter linkx_tooltip_anchor${isFull ? ' is-full' : ''}`}
      role="meter"
      aria-label="Analysis sessions in use"
      aria-valuemin={0}
      aria-valuemax={usage.limit}
      aria-valuenow={Math.min(usage.used, usage.limit)}
      aria-valuetext={`${usage.used} of ${usage.limit} analysis sessions in use (${detail})`}
      data-tooltip={detail}
    >
      <span className="tasks_session_meter_slots" aria-hidden="true">
        {Array.from({ length: usage.limit }, (_, index) => (
          <span key={index} className={index < usage.used ? 'is-used' : ''} />
        ))}
      </span>
      <span className="tasks_session_meter_text">{Math.min(usage.used, usage.limit)} / {usage.limit} sessions</span>
    </div>
  );
}

// isTabStop: the row the Tab key reaches (the selected one, or the first).
function TaskRow({ task, now, isSelected, isTabStop, onSelect }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      data-task-id={task.id}
      tabIndex={isTabStop ? 0 : -1}
      className={`tasks_row is-${task.status}${isSelected ? ' is-selected' : ''}`}
      onClick={() => onSelect(task.id)}
    >
      <StatusDot task={task} />
      <span className="tasks_row_main">
        <span className="tasks_row_title">
          <strong>{task.title}</strong>
          <small>#{task.number}</small>
        </span>
        <span className="tasks_row_sub">{task.foreign && task.ownerName ? `${task.ownerName} · ` : ''}{task.input || taskOriginLabel(task)}</span>
        {isTaskActive(task) && typeof task.progress === 'number' && (
          <span className="tasks_progress" aria-hidden="true"><span style={{ width: `${task.progress}%` }} /></span>
        )}
      </span>
      <span className="tasks_row_side">
        <span className="tasks_row_time">{taskDuration(task, now)}</span>
        <span className="tasks_row_chips">
          {task.background && isTaskActive(task) && <span className="tasks_chip">Background</span>}
          {task.heldSession && <span className="tasks_chip">Session kept</span>}
          {task.settingsUsed?.overridden ? <span className="tasks_chip is-own" title={taskRemark(task).text}>{overrideLabel([task.settingsUsed])}</span> : null}
          {task.lifecycle === 'expiring' || task.lifecycle === 'expired' || task.lifecycle === 'archived'
            ? <span className={`tasks_chip is-${task.lifecycle}`}>{{ expiring: 'Expires soon', expired: 'Expired', archived: 'Archived' }[task.lifecycle]}</span>
            : null}
          <span className={`tasks_row_status is-${task.status}`}>{taskStatusLabel(task)}</span>
        </span>
      </span>
    </button>
  );
}

function TaskDetail({ task, now, windows, workspace, dialogHost }) {
  // Production opened Graph windows only with graph:create (launcher gate);
  // graph:read opens them too, read-only (the Viewer role; 2026-11-27).
  const can = useCan();
  const canCreateGraph = can(SOURCE_PERMISSIONS.GRAPH_CREATE) || can('graph:read');
  // Terminate is hidden for another analyst's run and without analysis:run
  // (hide what cannot be used); the Service enforces it either way.
  const canRunAnalysis = can(SOURCE_PERMISSIONS.ANALYSIS_RUN);
  const showTerminate = isTaskActive(task) && !task.foreign && canRunAnalysis;
  const { apiFetch } = useSession();
  const { notify, requestConfirmation } = useNotifications();
  const lines = useTaskLog(task);
  // Remounted per task (key), so this state never leaks between tasks.
  const [isTerminating, setIsTerminating] = useState(false);

  const isActive = isTaskActive(task);
  const sourceWindow = task.origin === TASK_ORIGINS.SOURCE
    ? windows.find((windowItem) => windowItem.id === task.windowId)
    : null;
  const canTerminate = isActive && canTerminateTask(task.id);
  // Shown while the run's graph can be loaded (analyst decision 2026-11-24);
  // an STR alert's run has its own graph and no Source window.
  // A finished run's graph the Service keeps (B-37) needs no window or session.
  const graphKept = isRunGraphKept(task);
  const canShowGraph = task.origin === TASK_ORIGINS.PARENT || graphKept || isRunGraphAvailable(task, windows);
  // A live run's graph is linked a moment after the run began (as Source ▸
  // Link to Graph Window): until then Show graph waits. `now` ticks, so it
  // comes on by itself.
  const graphSettling = task.origin === TASK_ORIGINS.SOURCE && !graphKept && runGraphLinkWait(task, now) > 0;
  const resultsHint = task.hasResults ? '' : 'Available once the analysis has started on the Service.';
  // Streams: only backend lines carry a verdict; quick tasks: their own log.
  const verdict = useMemo(
    () => taskFlagVerdict(task, lines, { backendOnly: task.origin === TASK_ORIGINS.SOURCE }),
    [task, lines],
  );

  // One Graph window per task: focus it when it is already open.
  // The window is linked to the run's session like production's Source "Open
  // Graph" (/graph_link), while it runs and once it has completed; a completed
  // run then loads its whole graph at once (graphFinishedRun).
  const openResultWindow = (type) => {
    // An STR alert's run: the alert's own graph (bound to the alert). After
    // a reload the task comes from the Service: matched to its alert by
    // alert_id first, then the external reference (taskAlert.js).
    const alertId = task.origin === TASK_ORIGINS.PARENT && type === WORKSPACE_WINDOW_TYPES.GRAPH ? alertIdForTask(task, getAlertsSnapshot().alerts) : '';
    if (alertId && openAlertGraph(alertId) != null) return;
    const existing = windows.find((windowItem) => windowItem.type === type && windowItem.metadata?.taskId === task.id);
    if (existing) {
      workspace.focusWindow(existing.id);
      if (existing.metadata?.graphTaskId) return;
      if (type !== WORKSPACE_WINDOW_TYPES.GRAPH || !isRunGraphAvailable(task, windows)) return;
      // Opened while the run was going and still empty: it loads now. A link
      // that failed is tried again.
      if (!isActive) workspace.updateWindowMetadata(existing.id, { metadata: { graphFinishedRun: true } });
      const { graphLinkSource, graphLinking } = existing.metadata || {};
      if (!graphLinkSource && !graphLinking && getGraphStore(existing.id).getSnapshot().nodes === 0) {
        linkGraphToSession({ apiFetch, updateWindowMetadata: workspace.updateWindowMetadata, notify, graphWindowId: existing.id, sourceSessionId: task.sourceSessionId, action: task.action, finishedRun: !isActive });
      }
      return;
    }
    if (type === WORKSPACE_WINDOW_TYPES.GRAPH && graphKept) {
      workspace.openWindow(type, {
        title: 'Graph',
        customTitle: `${task.title} #${task.number}`,
        metadata: { taskId: task.id, graphTaskId: task.serverId },
      });
      return;
    }
    if (type === WORKSPACE_WINDOW_TYPES.GRAPH && isRunGraphAvailable(task, windows)) {
      const finishedRun = !isActive;
      openLinkedGraphWindow({
        workspace,
        apiFetch,
        notify,
        sourceSessionId: task.sourceSessionId,
        title: 'Graph',
        customTitle: `${task.title} #${task.number}`,
        metadata: { taskId: task.id, ...(finishedRun ? { graphFinishedRun: true } : {}) },
        action: task.action,
        finishedRun,
      });
      return;
    }
    // An STR alert's run whose alert has no graph yet: its own session.
    if (task.origin !== TASK_ORIGINS.PARENT) return;
    workspace.openWindow(type, {
      title: 'Graph',
      customTitle: `${task.title} #${task.number}`,
      metadata: {
        taskId: task.id,
        graphLinkSource: task.sourceSessionId,
        graphLinkAction: task.action,
        graphFinishedRun: true,
      },
    });
  };

  // Asked first: a terminated run cannot be resumed (owner, 2026-12-24).
  // The Source window asks the same.
  const handleTerminate = async () => {
    const confirmed = await requestConfirmation({
      title: 'Terminate this run?',
      message: 'The Service stops the run now. It cannot be resumed.',
      confirmText: 'Terminate',
      cancelText: 'Keep running',
      icon: 'warning',
    });
    if (!confirmed) return;
    setIsTerminating(true);
    // A refused or failed stop says so: the run may still be going.
    let stopped = false;
    try {
      stopped = await terminateTask(task.id);
    } catch {
      stopped = false;
    } finally {
      setIsTerminating(false);
    }
    if (!stopped) {
      notify({ title: 'Stop not confirmed', message: 'The Service did not confirm the stop: the run may still be going.', level: 'warning', source: `${task.title} #${task.number}` });
    }
  };

  // Asked first: the run's graph goes with its session (2026-12-25).
  const handleRelease = async () => {
    const confirmed = await requestConfirmation({
      title: 'Release this run’s session?',
      message: 'Its graph can then no longer be shown or saved, unless the Service keeps it.',
      confirmText: 'Release',
      cancelText: 'Keep',
      icon: 'warning',
    });
    if (confirmed) releaseTaskSession(task.id);
  };

  // "In progress (400/10,000)": rows ingested / rows to ingest, from the
  // Service, else the log.
  // A live window log keeps its own tally (it outlives the line cap); a
  // copied or own log is counted from its lines.
  const rowCount = useMemo(() => {
    if (!isActive) return '';
    // The Service's own count (B-32) when it has one.
    if (Number.isFinite(task.rowsDone)) return formatRowProgress({ done: task.rowsDone, total: task.rowsTotal ?? null });
    const live = task.origin === TASK_ORIGINS.SOURCE && !task.frozenLog && task.windowId ? getStreamRowTally(task.windowId) : null;
    return formatRowProgress(rowProgress(live || tallyRowLines(lines), task.dataframe?.totalRows));
  }, [isActive, task, lines]);
  // The rows are in; the full analysis goes on until the Service ends it.
  const analysing = isActive && (Number.isFinite(task.rowsTotal) && task.rowsTotal > 0 && task.rowsDone >= task.rowsTotal);
  const subtitle = task.statusText || endedText(task)
    || (isActive && task.rowsIn ? 'Finishing' : isActive ? (analysing ? `Analysing${rowCount ? ` (${rowCount} rows in)` : ''}` : `In progress${rowCount ? ` (${rowCount})` : ''}`) : task.endedAt ? `Finished ${formatDateTime(task.endedAt)}` : 'Finished (end time not given)');

  return (
    <section className="tasks_detail" aria-label={`Task ${task.title} #${task.number}`}>
      <header className="tasks_detail_header">
        <div className="tasks_detail_header_main">
          <p className="tasks_detail_eyebrow">
            Task #{task.number}
            <span aria-hidden="true">·</span>
            {taskOriginLabel(task)}
          </p>
          <div className="tasks_detail_title">
            <h3>{task.title}</h3>
            <span className={`tasks_status_badge is-${task.status}`}>
              <StatusDot task={task} />
              {taskStatusLabel(task)}
            </span>
            <span
              className={`tasks_detail_timer is-${task.status}`}
              role="timer"
              aria-label={`${isActive ? 'Elapsed' : 'Duration'} ${taskDuration(task, now)}`}
              title={isActive ? 'Elapsed time' : task.endedAt ? `Duration · ended ${formatClock(task.endedAt)}` : 'Duration · end time not given'}
            >
              <Icon d={ICONS.timer} />
              {taskDuration(task, now)}
            </span>
            {task.background && isActive && <span className="tasks_chip">Background</span>}
          </div>
          <p className="tasks_detail_subtitle" title={subtitle}>{subtitle}</p>
        </div>
        <div className="tasks_detail_header_actions" role="group" aria-label="Task actions">
          {sourceWindow && (
            <button
              type="button"
              className="tasks_action linkx_tooltip_anchor"
              data-tooltip={`Focus ${sourceWindow.title}`}
              onClick={() => workspace.focusWindow(sourceWindow.id)}
            >
              <Icon d={ICONS.source} /> Go to source
            </button>
          )}
          {/* Hidden without graph:create / graph:read (hide what cannot be used). */}
          {canShowGraph && canCreateGraph && (
            <button
              type="button"
              className="tasks_action is-primary linkx_tooltip_anchor"
              disabled={!task.hasResults || !canCreateGraph || graphSettling}
              data-tooltip={graphSettling ? RUN_GRAPH_SETTLING_HINT : (resultsHint || 'Open the analysis graph')}
              onClick={() => openResultWindow(WORKSPACE_WINDOW_TYPES.GRAPH)}
            >
              <Icon d={ICONS.graph} /> Show graph
            </button>
          )}
          {task.heldSession && (
            <button
              type="button"
              className="tasks_action linkx_tooltip_anchor"
              data-tooltip="Frees this run’s analysis session. Its graph can then no longer be shown or saved, unless the Service keeps it."
              onClick={handleRelease}
            >
              <Icon d={ICONS.session} /> Release session
            </button>
          )}
          {showTerminate && (
            <button
              type="button"
              className="tasks_action is-danger linkx_tooltip_anchor"
              disabled={!canTerminate || isTerminating}
              // Greyed: says why (a run not started in this page has no
              // way to stop it from here).
              data-tooltip={isTerminating ? 'Stopping the run on the Service…' : !canTerminate ? 'This run cannot be stopped from here.' : 'Stops the run on the Service'}
              onClick={handleTerminate}
            >
              <Icon d={ICONS.stop} /> {isTerminating ? 'Terminating…' : 'Terminate'}
            </button>
          )}
        </div>
      </header>

      {isActive && (
        <span
          className={`tasks_progress is-large${typeof task.progress === 'number' ? '' : ' is-indeterminate'}`}
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={typeof task.progress === 'number' ? task.progress : undefined}
        >
          <span style={typeof task.progress === 'number' ? { width: `${task.progress}%` } : undefined} />
        </span>
      )}

      <UnattendedSwitch taskId={task.id} />

      <FlagVerdict verdict={verdict} />

      <TaskServicePanel task={task} dialogHost={dialogHost} graphMissing={canShowGraph ? '' : runGraphMissingReason(task, windows)} />

      <TaskSummary task={task} />

      <TaskLog task={task} lines={lines} dropped={taskLogDropped(task)} isActive={isActive} />
    </section>
  );
}

export default function TasksWindowBody() {
  const workspace = useWorkspace();
  const { apiFetch } = useSession();
  // "All tasks" needs tasks:read_all (H-9); archived tasks only when asked.
  const canReadAll = useCan()('tasks:read_all');
  const [scope, setScope] = useState(() => getServerTaskScope());
  const [scopeMessage, setScopeMessage] = useState('');
  const { requestConfirmation } = useNotifications();
  // The new Scope / Archived choice goes back when its list could not be
  // loaded, so the toolbar never claims a list it does not show (2026-12-25).
  // Only the latest change reverts (an older one was cut short by it).
  const scopeSeq = useRef(0);
  const changeScope = async (next) => {
    const previous = scope;
    const seq = scopeSeq.current + 1;
    scopeSeq.current = seq;
    setScope(next);
    setScopeMessage('');
    const result = await loadServerTasks(apiFetch, next);
    if (result.ok || !result.message || seq !== scopeSeq.current) return;
    setScope(previous);
    // The "every analyst" refusal fits only a change to All tasks.
    const toAll = next.scope === 'all' && previous.scope !== 'all';
    setScopeMessage(toAll || result.message !== FORBIDDEN_ALL ? result.message
      : next.archived && !previous.archived ? 'The Service refused the archived tasks for your account.'
        : 'The task list could not be loaded from the Service.');
  };
  const { tasks, focus } = useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  // The Service's list: its loader on the first load, a hint on a reload.
  const serverLoad = useSyncExternalStore(subscribeServerTaskLoad, getServerTaskLoad);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(() => focus.taskId || tasks.find(isTaskActive)?.id || tasks[0]?.id || null);
  // Another tab: no task is open until one is picked from its list (analyst
  // decision 2026-11-24), so the details never belong to another tab's task.
  const [nothingPicked, setNothingPicked] = useState(false);
  const [keptNotice, setKeptNotice] = useState(false);
  const closeKeptNotice = useCallback(() => setKeptNotice(false), []);
  const [now, setNow] = useState(() => Date.now());
  const listRef = useRef(null);
  // The element popups cover (Save as evidence), as a Graph window's report popup.
  const [windowEl, setWindowEl] = useState(null);
  const hasActive = tasks.some(isTaskActive);

  // "Show task" / "View task" select a task, even when this window is
  // already open.
  const lastFocusSeq = useRef(focus.seq);
  useEffect(() => {
    if (focus.seq === lastFocusSeq.current) return;
    lastFocusSeq.current = focus.seq;
    if (focus.taskId) {
      setSelectedId(focus.taskId);
      setFilter('all');
    }
  }, [focus]);

  // Elapsed times tick while something runs.
  useEffect(() => {
    if (!hasActive) return undefined;
    const timer = setInterval(() => { if (document.visibilityState !== 'hidden') setNow(Date.now()); }, 1000);
    return () => clearInterval(timer);
  }, [hasActive]);
  const clock = hasActive ? now : Date.now();

  const openSourceCount = workspace.windows.filter((windowItem) => windowItem.type === WORKSPACE_WINDOW_TYPES.SOURCE).length;
  const usage = getSessionUsage(openSourceCount, tasks);
  const counts = useMemo(() => Object.fromEntries(TASK_FILTERS.map((item) => [item.id, tasks.filter((task) => matchesTaskFilter(task, item.id)).length])), [tasks]);
  const visible = useMemo(() => tasks.filter((task) => matchesTaskFilter(task, filter)), [tasks, filter]);
  const activeTasks = visible.filter(isTaskActive);
  const historyTasks = visible.filter((task) => !isTaskActive(task));
  const ordered = [...activeTasks, ...historyTasks];
  const selected = tasks.find((task) => task.id === selectedId) || (nothingPicked ? null : ordered[0]) || null;
  // What Clear removes: not running, and no session kept for its graph.
  const finishedCount = tasks.filter((task) => !isTaskActive(task) && !task.heldSession).length;

  const tabStopId = ordered.some((task) => task.id === selected?.id) ? selected.id : ordered[0]?.id;
  // The open task stays open when the new filter still lists it (2026-12-25).
  const changeFilter = (next) => {
    if (next === filter) return;
    setFilter(next);
    if (selected && matchesTaskFilter(selected, next)) {
      setSelectedId(selected.id);
    } else {
      setSelectedId(null);
      setNothingPicked(true);
    }
    // The Kept notice: once per page session.
    if (next === 'kept' && counts.kept && !keptNoticeShown) {
      keptNoticeShown = true;
      setKeptNotice(true);
    }
  };

  // Asked first: it clears finished tasks in every filter (2026-12-25).
  const clearFinished = async () => {
    const confirmed = await requestConfirmation({
      title: `Clear ${finishedCount} finished task${finishedCount === 1 ? '' : 's'}?`,
      message: 'This clears finished tasks in every filter, not only the one shown. Tasks the Service keeps come back when the list loads again.',
      confirmText: 'Clear',
      cancelText: 'Keep',
      icon: 'warning',
    });
    if (confirmed) removeFinishedTasks();
  };

  const handleListKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !ordered.length) return;
    event.preventDefault();
    const index = ordered.findIndex((task) => task.id === selected?.id); // -1: none picked yet
    const nextIndex = event.key === 'Home' ? 0
      : event.key === 'End' ? ordered.length - 1
        : Math.min(ordered.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)));
    const next = ordered[nextIndex];
    setSelectedId(next.id);
    requestAnimationFrame(() => listRef.current?.querySelector(`[data-task-id="${next.id}"]`)?.focus());
  };

  // The Service sent its newest page only (F-014): History says how many of
  // its tasks are here, as "50/95" (owner, 2026-12-03). The ones not loaded
  // are older, so they are counted as history. With a filter on, the plain
  // count stays: the Service's total is of all tasks.
  const taskCut = { loaded: serverLoad.fetched, total: serverLoad.total };
  const historyOf = isCutList(taskCut) && filter === 'all' ? historyTasks.length + (taskCut.total - taskCut.loaded) : null;
  const renderSection = (title, items, outOf = null) => (items.length ? (
    <div className="tasks_list_section" role="group" aria-label={title}>
      <h4 className="tasks_list_section_title">
        {title}{' '}
        {outOf === null
          ? <span>{items.length}</span>
          : <span className="linkx_tooltip_anchor" data-tooltip={cutListNote(taskCut, 'tasks')} aria-label={`${items.length} of ${outOf}. ${cutListNote(taskCut, 'tasks')}`}>{items.length}/{outOf}</span>}
      </h4>
      {items.map((task) => (
        <TaskRow key={task.id} task={task} now={clock} isSelected={selected?.id === task.id} isTabStop={tabStopId === task.id} onSelect={setSelectedId} />
      ))}
    </div>
  ) : null);

  return (
    <div className="workspace_window_body tasks_window_body">
      <div className="tasks_window" ref={setWindowEl}>
        <header className="tasks_window_header">
          <div className="tasks_window_heading">
            <Icon d={ICONS.tasks} className="tasks_window_heading_icon" />
            <div>
              <h3>Analysis tasks</h3>
              <p>Streams from Source windows, quick analyses and STR alert runs, live and finished.</p>
            </div>
          </div>
          <SessionMeter usage={usage} />
        </header>

        <div className="tasks_window_toolbar">
          <div className="tasks_filter" role="radiogroup" aria-label="Filter tasks">
            {TASK_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={filter === item.id}
                title={item.hint}
                className={filter === item.id ? 'is-active' : ''}
                onClick={() => changeFilter(item.id)}
              >
                {item.label}
                <span className="tasks_filter_count">{counts[item.id]}</span>
              </button>
            ))}
          </div>
          <span className="tasks_scope">
            {canReadAll ? (
              <label className="tasks_scope_owner">
                Scope
                <select className="tasks_select" value={scope.scope} onChange={(event) => changeScope({ ...scope, scope: event.target.value })}>
                  <option value="mine">My tasks</option>
                  <option value="all">All tasks</option>
                </select>
              </label>
            ) : null}
            <label className="tasks_scope_archived">
              <input type="checkbox" checked={scope.archived} onChange={(event) => changeScope({ ...scope, archived: event.target.checked })} />
              Archived
            </label>
          </span>
          {scopeMessage
            ? <span className="tasks_scope_message is-error" role="status">{scopeMessage}</span>
            // A failed reload of a filled list says so: what is shown may be stale.
            : serverLoad.error && tasks.length ? <span className="tasks_scope_message is-error" role="status">The task list could not be refreshed. What is shown may be out of date.</span>
            : serverLoad.loading && (serverLoad.loaded || tasks.length) ? <span className="tasks_scope_message" role="status">Loading tasks…</span> : null}
          <button
            type="button"
            className="tasks_icon_button linkx_tooltip_anchor"
            data-tooltip={finishedCount ? 'Clear finished tasks' : 'No finished tasks to clear.'}
            aria-label="Clear finished tasks"
            disabled={!finishedCount}
            onClick={clearFinished}
          >
            <Icon d={ICONS.clear} />
          </button>
        </div>

        {tasks.length === 0 && serverLoad.loading && !serverLoad.loaded ? (
          <WindowLoadScreen className="is-block" label="Loading tasks…" />
        ) : tasks.length === 0 ? (
          <div className="tasks_empty">
            <Icon d={ICONS.tasks} className="tasks_empty_icon" />
            <h4>No analysis tasks yet</h4>
            <p>
              Runs started from a Source window, the quick analysis panel or an STR alert appear here, with their
              live log and graph. Up to {usage.limit} analysis sessions can run at once.
            </p>
            {serverLoad.error && !scopeMessage ? <p className="tasks_scope_message is-error" role="alert">{serverLoad.error}</p> : null}
          </div>
        ) : (
          <div className="tasks_window_main">
            <div
              ref={listRef}
              className="tasks_list"
              role="listbox"
              aria-label="Analysis tasks"
              tabIndex={-1}
              onKeyDown={handleListKeyDown}
            >
              {renderSection('Active', activeTasks)}
              {renderSection('History', historyTasks, historyOf)}
              {!ordered.length && <p className="tasks_list_empty">{TASK_FILTERS.find((item) => item.id === filter)?.empty || 'No tasks match this filter.'}</p>}
            </div>
            {selected ? (
              <TaskDetail key={selected.id} task={selected} now={clock} windows={workspace.windows} workspace={workspace} dialogHost={windowEl} />
            ) : (
              <div className="tasks_detail is-empty">
                <div className="tasks_empty">
                  <Icon d={ICONS.tasks} className="tasks_empty_icon" />
                  <h4>{ordered.length ? 'No task selected' : 'Nothing to show'}</h4>
                  <p>{ordered.length ? 'Pick a task from the list to see its details.' : 'No tasks match this filter.'}</p>
                </div>
              </div>
            )}
          </div>
        )}
        {keptNotice ? <KeptSessionsDialog kept={usage.held} usage={usage} onClose={closeKeptNotice} /> : null}
      </div>
    </div>
  );
}
