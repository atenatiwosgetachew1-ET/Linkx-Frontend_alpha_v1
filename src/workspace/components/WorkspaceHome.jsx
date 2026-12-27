import React, { useCallback, useContext, useMemo, useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { NotificationContext } from '../../shared/notifications/notificationContext.js';
import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';
import { useSession } from '../../shared/session/useSession.js';
import { useCan } from '../../auth/useCan.js';
import { useViewOnly } from '../../auth/useViewOnly.js';
import { SOURCE_PERMISSIONS } from '../../auth/permissions.js';
import { canStartAnalysis, canUse, getVisibleLauncherItems, launcherItems } from './launcherItems.js';
import { resolveSourceDefaults } from '../../features/source/lib/sourceConfig.js';
import { quickReview } from '../lib/quickReview.js';
import { QUICK_INPUTS, QUICK_LIMITS, cancelQuickPreparation, clearQuickRun, getQuickRun, isQuickRunGoing, quickBlocker, quickFileProblem, quickInputOffered, quickStorageIsClickHouse, startQuickRun, subscribeQuickRun } from '../../features/quick/lib/quickRun.js';
import { taskFlagVerdict } from '../../features/tasks/lib/taskFlags.js';
import { endedText, taskStatusLabel } from '../../features/tasks/lib/taskFormat.js';
import { canTerminateTask, getTasksSnapshot, isTaskActive, subscribeTasks, TASK_STATUSES, terminateTask } from '../../features/tasks/lib/taskRegistry.js';
import { formatRowProgress, rowProgress } from '../../features/source/lib/rowProgress.js';
import { getStreamLogLines, getStreamRowTally, subscribeStreamLog } from '../../features/source/lib/streamLogs.js';
import { uploadAcceptValue } from '../../features/source/lib/sourceModel.js';
import SystemDashboard from './SystemDashboard.jsx';
import FooterDocumentPopup from './FooterDocumentPopup.jsx';
import { subscribeHelpRequests } from '../state/helpRequests.js';
import { COPYRIGHT, PARTNERS, partnerLogo } from '../../shared/brand/partners.js';
import { APP_COMMIT, APP_VERSION, appVersionLabel } from '../../shared/appVersion.js';
import { NEXT_RELEASE_VERSION, hasSeenRelease, markReleaseSeen, nextReleasePreview, releaseNotesFor, releaseStamp } from '../lib/releaseNotes.js';
import { hasSeenWalkthrough, useWalkthrough } from '../lib/walkthrough.js';

// The quick analysis panel (B-35; analyst decision 2026-11-24): a real, short
// run on the formal pipeline with the Service's limits (quick/lib/quickRun.js);
// its result is its task's, never made up here.
// id: the document it opens (lib/footerDocuments.js); none yet: nothing opens.
const REPORTS_PERMISSION = launcherItems.find((item) => item.windowType === WORKSPACE_WINDOW_TYPES.REPORTS)?.permission;

const footerLinks = [
  { label: 'Privacy Policy', id: 'privacy' },
  { label: 'Terms of Service', id: 'terms' },
  { label: 'Contact Us', id: 'contact' },
  { label: 'Help', id: 'help' },
];

function ChevronDownIcon() {
  return (
    <svg className="workspace_home_svg_icon workspace_home_scroll_down_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function ChevronUpIcon() {
  return (
    <svg className="workspace_home_svg_icon workspace_home_scroll_up_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}




function UploadIcon() {
  return (
    <svg className="workspace_home_upload_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 16V4m0 0-4 4m4-4 4 4" />
      <path d="M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}

// The Session configuration's settings, each by its mark (2026-11-30).
const CONFIG_ICONS = {
  input: 'M22 12h-4l-3 9L9 3l-3 9H2',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  domain: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  rule: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  tool: 'M5 6a2 2 0 1 0 0-.01M19 6a2 2 0 1 0 0-.01M12 19a2 2 0 1 0 0-.01M6.7 7.5l4.1 9.6M17.3 7.5l-4.1 9.6M7 6h10',
};

function ShockIcon() {
  return (
    <svg className="workspace_home_analyze_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M13 1L5.5 13H11L9.5 23L18.5 11H13L13 1z" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg className="workspace_home_svg_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}

function KafkaIcon() {
  return (
    <svg className="workspace_home_svg_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function RestApiIcon() {
  return (
    <svg className="workspace_home_svg_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="14" y1="4" x2="10" y2="20" />
    </svg>
  );
}

function HadoopIcon() {
  return (
    <svg className="workspace_home_svg_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="2" y="3" width="20" height="5" rx="1" />
      <rect x="2" y="10" width="20" height="5" rx="1" />
      <rect x="2" y="17" width="20" height="5" rx="1" />
      <line x1="6" y1="5.5" x2="6.01" y2="5.5" />
      <line x1="6" y1="12.5" x2="6.01" y2="12.5" />
      <line x1="6" y1="19.5" x2="6.01" y2="19.5" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg className="workspace_home_svg_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

const NO_LINES = [];

// The run as it goes: its log's flags per batch and rows, live.
function useQuickLog(task) {
  const windowId = task && !task.frozenLog ? task.windowId : '';
  const subscribe = useCallback((listener) => (windowId ? subscribeStreamLog(windowId, listener) : () => {}), [windowId]);
  const lines = useSyncExternalStore(subscribe, useCallback(() => (windowId ? getStreamLogLines(windowId) : NO_LINES), [windowId]));
  return task?.frozenLog || lines;
}

function WorkspaceHome({ covered = false, openWindowsCount = 0, onOpenWindow, onOpenTask, unseenTasks = 0, unseenReports = 0, nextSourceWindowNumber = 1, apiFetch, signedIn = false, releaseOwner = '', releaseReady = false, sessionsFull = '', sessionUsage = null }) {
  const [isDragOver, setIsDragOver] = useState(false);
  // The footer link's document open in a popup ('' when none).
  const [footerDocument, setFooterDocument] = useState('');
  const tour = useWalkthrough();
  const previewRelease = import.meta.env.DEV && new URLSearchParams(window.location.search).get('release-preview') === '1';
  // The preview shows what the next release will announce: the CHANGELOG's
  // Unreleased section (the old sample when there is none).
  const upcoming = previewRelease ? nextReleasePreview() : null;
  const releaseVersion = previewRelease ? (upcoming ? 'next' : NEXT_RELEASE_VERSION) : APP_VERSION;
  const notes = upcoming || releaseNotesFor(releaseVersion);
  const activeReleaseSummary = releaseNotesFor(APP_VERSION).summary;
  const releaseTooltip = [appVersionLabel(), activeReleaseSummary, APP_COMMIT && `Build ${APP_COMMIT}`].filter(Boolean).join(' · ');
  const releaseMarker = previewRelease ? `preview:${releaseVersion}` : releaseVersion;
  const releaseButtonRef = useRef(null);
  useEffect(() => {
    if (!signedIn || !releaseOwner || !releaseReady || !notes.announce || footerDocument || tour) return;
    if (!globalThis.__LINKX_NO_TOUR__ && !hasSeenWalkthrough(releaseOwner)) return;
    if (hasSeenRelease(releaseMarker, releaseOwner)) return;
    markReleaseSeen(releaseMarker, releaseOwner);
    setFooterDocument('release');
  }, [footerDocument, notes, releaseMarker, releaseOwner, releaseReady, signedIn, tour]);
  // Help asked for at a topic from elsewhere (the co-analyst's Open in Help).
  const [helpTopic, setHelpTopic] = useState('');
  const [helpSection, setHelpSection] = useState('');
  const [helpOverWindows, setHelpOverWindows] = useState(false);
  useEffect(() => subscribeHelpRequests((chapterId, heading, { overWindows } = {}) => {
    setHelpTopic(chapterId);
    setHelpSection(heading);
    setHelpOverWindows(Boolean(overWindows));
    setFooterDocument('help');
  }), []);
  // Session configuration: folded to one line until opened (owner, 2026-11-30).
  const [configsOpen, setConfigsOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedSourceMode, setSelectedSourceMode] = useState(null); // Options: null, 'realtime', 'batch', 'tasks', 'reports'
  const [selectedSubOption, setSelectedSubOption] = useState(null); // Options: null, 'kafka', 'rest_api', 'batch_kafka', 'batch_rest_api', 'batch_hadoop'
  const { tasks: allTasks } = useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  const activeTasksCount = allTasks.filter(isTaskActive).length;
  const { configuration, socket, mainSessionId } = useSession();
  const can = useCan();
  const viewOnly = useViewOnly();
  // The launcher's own rule for Reports (launcherItems.js).
  const canOpenReports = canUse(can, REPORTS_PERMISSION);
  // And for Tasks (hidden for view-only accounts).
  const canOpenTasks = getVisibleLauncherItems(can, viewOnly).some((item) => item.windowType === WORKSPACE_WINDOW_TYPES.TASKS);
  // Who may run a quick analysis (owner rule, hide what cannot be used,
  // 2026-12-26): an account that can start an analysis and connect a source,
  // as the steps of a Source window. For the others the panel's inputs are
  // hidden, and the run stays refused in code.
  const canRunQuick = canStartAnalysis(can, viewOnly) && can(SOURCE_PERMISSIONS.SOURCE_CONNECT);
  const quick = useSyncExternalStore(subscribeQuickRun, getQuickRun);
  // While a quick analysis gets ready or runs, its inputs are locked: the
  // file, the source and its kind (owner, 2026-11-30). Tasks and Reports stay.
  const inputsLocked = isQuickRunGoing();
  const [fileProblem, setFileProblem] = useState('');
  const sourceDefaults = useMemo(() => resolveSourceDefaults(configuration), [configuration]);
  const [isResetSpinning, setIsResetSpinning] = useState(false);
  const [isSecondaryResetSpinning, setIsSecondaryResetSpinning] = useState(false);
  const [dashboardRefresh, setDashboardRefresh] = useState(0);
  const [analyzeButtonLabelText, setAnalyzeButtonLabelText] = useState('Analyze');

  const handleResetSecondaryPanel = () => {
    if (isSecondaryResetSpinning) return;
    setIsSecondaryResetSpinning(true);
    setDashboardRefresh((value) => value + 1);
    setTimeout(() => {
      setIsSecondaryResetSpinning(false);
    }, 650);
  };

  const [isScrolledToSecondary, setIsScrolledToSecondary] = useState(false);
  const workspaceHomeRef = useRef(null);
  const secondaryBoxRef = useRef(null);
  const panelsContainerRef = useRef(null);

  const handleToggleScroll = () => {
    setIsScrolledToSecondary((prev) => !prev);
  };

  const handleScrollTop = () => {
    setIsScrolledToSecondary(false);
  };

  const handleScrollBottom = () => {
    setIsScrolledToSecondary(true);
  };

  useEffect(() => {
    const container = panelsContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const isBottom = container.scrollTop > container.clientHeight * 0.35;
      setIsScrolledToSecondary(isBottom);
    };
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const updateLabels = () => {
      const customAnalyze = getComputedStyle(document.documentElement)
        .getPropertyValue('--central-analyze-btn-label')
        .trim();
      if (customAnalyze) {
        setAnalyzeButtonLabelText(customAnalyze.replace(/^['"]|['"]$/g, ''));
      }
    };
    updateLabels();
    let frame = null;
    const observer = new MutationObserver(() => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        updateLabels();
      });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFiles = (newFiles) => {
    const files = Array.from(newFiles);
    const problem = files.length > 1 ? 'One file at a time.' : quickFileProblem(files[0]);
    setFileProblem(problem);
    if (problem) return;
    const [file] = files;
    setSelectedSourceMode(null);
    setSelectedSubOption(null);
    clearQuickRun();
    setUploadedFiles([{ id: 'file', name: file.name, size: formatFileSize(file.size), file }]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (inputsLocked) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
    // The same file can be chosen again.
    e.target.value = '';
  };

  const removeFile = (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    if (inputsLocked) return;
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
    setFileProblem('');
  };

  const handleResetPanel = () => {
    setIsResetSpinning(true);
    setTimeout(() => setIsResetSpinning(false), 650); // full-turn spin duration (600ms) + buffer
    setUploadedFiles([]);
    setSelectedSourceMode(null);
    setSelectedSubOption(null);
    setFileProblem('');
    setConfigsOpen(false);
    clearQuickRun();
  };

  const handleOptionClick = (option, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (option.id === 'tasks') {
      if (canOpenTasks && allTasks.length > 0) {
        if (onOpenTask) onOpenTask(null);
        else if (onOpenWindow) onOpenWindow(WORKSPACE_WINDOW_TYPES.TASKS);
      }
      return;
    }
    if (option.id === 'reports') {
      if (canOpenReports && onOpenWindow) onOpenWindow(WORKSPACE_WINDOW_TYPES.REPORTS);
      return;
    }
    if (!option.disabled && canRunQuick) {
      clearQuickRun();
      if (selectedSourceMode === option.id) {
        setSelectedSourceMode(null);
        setSelectedSubOption(null);
      } else {
        setSelectedSourceMode(option.id);
        setSelectedSubOption(null);
        setUploadedFiles([]);
        setFileProblem('');
      }
    }
  };

  // Another choice: the last result or refusal is not about it.
  const chooseSubOption = (id) => {
    if (inputsLocked || !canRunQuick) return;
    clearQuickRun();
    setSelectedSubOption((prev) => (prev === id ? null : id));
  };

  const sourceOptions = [
    canRunQuick ? { id: 'realtime', label: 'Real-time Source', disabled: inputsLocked } : null,
    canRunQuick ? { id: 'batch', label: 'Batch Source (1hr)', disabled: inputsLocked } : null,
    canOpenTasks ? {
      id: 'tasks',
      label: activeTasksCount > 0 ? `Tasks (${activeTasksCount})` : 'Tasks',
      disabled: allTasks.length === 0,
      // Greyed controls say why (2026-12-25).
      reason: allTasks.length === 0 ? 'No tasks yet: runs you start appear here.' : '',
      badge: unseenTasks > 0 ? unseenTasks : null,
      // Something to count: shown in the second accent (owner, 2026-12-01).
      counted: activeTasksCount > 0 || unseenTasks > 0,
    } : null,
    // Only for an account the launcher shows Reports to (hide what cannot
    // be used, 2026-12-25); kept disabled too.
    canOpenReports ? {
      id: 'reports',
      label: 'Reports',
      disabled: !canOpenReports,
      badge: unseenReports > 0 ? unseenReports : null,
      counted: unseenReports > 0,
    } : null,
  ].filter(Boolean);

  const showExpandedReview = canRunQuick && (quick.phase !== 'idle' || uploadedFiles.length > 0 || selectedSourceMode === 'realtime' || selectedSourceMode === 'batch');
  const quickInput = uploadedFiles.length ? 'upload' : selectedSubOption;
  // It always starts folded (owner, 2026-11-30): for each new input, and
  // each time the review comes back.
  useEffect(() => { setConfigsOpen(false); }, [quickInput, selectedSourceMode]);
  const reviewItems = quickReview({ defaults: sourceDefaults, input: quickInput });
  // The run: getting ready, or its task.
  const quickTask = quick.taskId ? allTasks.find((task) => task.id === quick.taskId) || null : null;
  const quickGoing = isQuickRunGoing();
  const defaultsRef = useRef(sourceDefaults);
  defaultsRef.current = sourceDefaults;
  // The same permissions as the steps of a Source window, in words (no
  // permission keys on screen, 2026-12-26).
  const missing = [
    ...(QUICK_INPUTS[quickInput]?.realtime === false ? [[SOURCE_PERMISSIONS.BATCH_QUERY, 'read batch sources']] : []),
    ...(quickInput === 'upload' ? [[SOURCE_PERMISSIONS.BATCH_UPLOAD, 'upload files']] : []),
  ].filter(([permission]) => !can(permission)).map(([, words]) => words);
  const quickStop = quickGoing ? 'A quick analysis is going.'
    : !signedIn ? 'Sign in to run an analysis.'
      : !canRunQuick ? 'Your account cannot run analyses.'
        : missing.length ? `Your account cannot ${missing.join(' or ')}.`
        : sessionsFull
          // Chosen before the session moved to ClickHouse (Service 2026-12-04).
          || (quickInput === 'batch_storage' && quickStorageIsClickHouse(configuration) ? 'A quick analysis reads HDFS storage only, and this session searches ClickHouse. Use a Source window.' : '')
          || quickBlocker({ input: quickInput, file: uploadedFiles[0]?.file, defaults: sourceDefaults });
  const quickLines = useQuickLog(quickTask);
  const quickVerdict = quickTask ? taskFlagVerdict(quickTask, quickLines) : null;
  const quickActive = isTaskActive(quickTask);
  // A quick analysis that ends is told in a popup, with View to open its
  // task (owner, 2026-11-30): once per run, when it goes from going to ended.
  const notifications = useContext(NotificationContext);
  const finishedSeenRef = useRef({ id: '', active: false });
  useEffect(() => {
    const seen = finishedSeenRef.current;
    const id = quickTask?.id || '';
    if (id && seen.id === id && seen.active && !quickActive && notifications?.notify) {
      const verdict = taskFlagVerdict(quickTask, quickLines);
      const flags = verdict.flags.length ? `: ${verdict.flags.slice(0, 3).map((flag) => flag.name).join(', ')}${verdict.flags.length > 3 ? ` and ${verdict.flags.length - 3} more` : ''}` : '';
      const failed = ['failed', 'error'].includes(String(quickTask.status || '').toLowerCase());
      notifications.notify({
        title: failed ? 'Quick analysis failed' : 'Quick analysis finished',
        message: failed ? (endedText(quickTask) || 'The analysis stopped with an error.') : `${verdict.label}${flags}.`,
        level: failed ? 'error' : verdict.state === 'suspicious' ? 'warning' : 'success',
        source: 'Quick analysis',
        durationMs: 12000,
        action: { label: 'View', onClick: () => onOpenTask?.(id) },
      });
    }
    finishedSeenRef.current = { id, active: Boolean(id) && quickActive };
  // Only the run's going / ended edge counts, not every log line.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickTask?.id, quickActive]);
  // Stop asks first, shows that it is stopping, and says a stop the Service
  // did not confirm (2026-12-26): { taskId, state: 'stopping' | 'refused' }.
  const [stopState, setStopState] = useState(null);
  const stopFor = stopState && quickTask && stopState.taskId === quickTask.id ? stopState.state : '';
  const stopQuick = async () => {
    const taskId = quickTask?.id;
    if (!taskId || stopFor === 'stopping') return;
    const confirmed = notifications?.requestConfirmation
      ? await notifications.requestConfirmation({
        title: 'Stop the quick analysis?',
        message: 'It ends at once. Its results so far stay in Tasks.',
        confirmText: 'Stop',
        cancelText: 'Keep running',
        icon: 'warning',
      })
      : true;
    if (!confirmed) return;
    setStopState({ taskId, state: 'stopping' });
    let stopped = false;
    try {
      stopped = await terminateTask(taskId);
    } catch {
      stopped = false;
    }
    setStopState((current) => (current?.taskId === taskId ? (stopped ? null : { taskId, state: 'refused' }) : current));
  };
  // The Service's own count, else the log's (as in Tasks).
  const quickRows = !quickActive ? '' : formatRowProgress(Number.isFinite(quickTask.rowsDone)
    ? { done: quickTask.rowsDone, total: quickTask.rowsTotal ?? null }
    : rowProgress(getStreamRowTally(quickTask.windowId), quickTask.dataframe?.totalRows));
  const quickFlagNames = quickVerdict?.flags.length
    ? `${quickVerdict.flags.slice(0, 4).map((flag) => (flag.count ? `${flag.name} (${flag.count.toLocaleString('en-GB')})` : flag.name)).join(', ')}${quickVerdict.flags.length > 4 ? ` and ${quickVerdict.flags.length - 4} more` : ''}`
    : '';
  // Refused in code too, not only hidden.
  const analyze = () => quickStop ? undefined : startQuickRun({ apiFetch, socket, mainSessionId, nextWindowNumber: nextSourceWindowNumber, defaults: sourceDefaults, getDefaults: () => defaultsRef.current, input: quickInput, file: uploadedFiles[0]?.file || null });
  const limitNote = {
    upload: `One file, up to ${QUICK_LIMITS.fileBytes / 1024 / 1024} MB and ${QUICK_LIMITS.rows.toLocaleString('en-GB')} rows.`,
    batch_kafka: `The last hour of the topic, up to ${QUICK_LIMITS.rows.toLocaleString('en-GB')} rows.`,
    batch_storage: `Storage files written in the last hour, their rows kept to that hour by the domain’s date column; up to ${QUICK_LIMITS.rows.toLocaleString('en-GB')} rows, 50 files and 512 MB.`,
    kafka: `New messages for ${QUICK_LIMITS.realtimeMinutes} minutes, analysed as they arrive.`,
    rest_api: `New data for ${QUICK_LIMITS.realtimeMinutes} minutes, analysed as it arrives.`,
  }[quickInput] || '';

  return (
    // Hidden while a window or the dock is on the central workspace (owner,
    // 2026-12-07); kept mounted, so what was typed or chosen and a run
    // going stay as they were, and shown again once every window is closed
    // or minimized.
    <div
      className={`workspace_home${covered ? ' is-covered' : ''}`}
      ref={workspaceHomeRef}
      aria-label="Workspace start"
      aria-hidden={covered ? true : undefined}
      inert={covered ? true : undefined}
    >
      {/* Vertical Page Dots Indicator (Left-Middle, High Z-Index Level) */}
      <nav className="workspace_home_page_dots" aria-label="Central panel page navigation">
        <button
          type="button"
          className={`workspace_home_page_dot linkx_tooltip_anchor${!isScrolledToSecondary ? ' is-active' : ''}`}
          data-tooltip="Quick Analysis Panel"
          aria-label="Navigate to Quick Analysis Panel"
          onClick={handleScrollTop}
        />
        <button
          type="button"
          className={`workspace_home_page_dot linkx_tooltip_anchor${isScrolledToSecondary ? ' is-active' : ''}`}
          data-tooltip="System Panel"
          aria-label="Navigate to System Panel"
          onClick={handleScrollBottom}
        />
      </nav>

      {/* Container holding the sliding full-page panels track */}
      <div className="workspace_home_panels_container" ref={panelsContainerRef}>
        <div
          className="workspace_home_panels_track"
          style={{ transform: `translateY(${isScrolledToSecondary ? '-100%' : '0%'})` }}
        >
        {/* Full-Page Viewport Section 1: Quick Analysis Panel */}
        <div className="workspace_home_viewport_section workspace_home_section_primary">
        <section
          className={`workspace_home_panel${showExpandedReview ? ' is-expanded' : ''}`}
          aria-label="Quick analysis"
        >
        {/* Panel Header: Badge + Subtitle on Left, Reset Button Side-by-Side on Right */}
          <header className="workspace_home_panel_header">
            <div className="workspace_home_header_left">
              <div className="workspace_home_panel_badge">Quick analysis panel</div>
              <div className="workspace_home_panel_subtitle" role="note">
                A short run with the session configuration: one file, the last hour of a Kafka topic or of the storage, or the next 15 minutes of a live source. Use a Source window for more.
              </div>
            </div>
            <button
              type="button"
              className={`workspace_home_panel_reset_btn linkx_tooltip_anchor${isResetSpinning ? ' is-spinning' : ''}`}
              data-tooltip="Reset quick analysis panel"
              aria-label="Reset quick analysis panel"
              onClick={handleResetPanel}
            >
              <ResetIcon />
            </button>
          </header>

        <div className={`workspace_home_panel_body${showExpandedReview ? ' is-fill' : ''}`}>
        <div className="workspace_home_panel_inputs">
        {/* Dropzone at top; only for an account that can run (2026-12-26). */}
          <>
            {canRunQuick ? null : (
              <div className="workspace_home_quick_status is-note">
                <div className="workspace_home_quick_status_head">
                  <span className="workspace_home_quick_status_mark" aria-hidden="true" />
                  <p>{signedIn ? 'Your account cannot run analyses, so the quick analysis is not offered here.' : 'Sign in to run an analysis.'}</p>
                </div>
              </div>
            )}
            {canRunQuick ? (
            <label
              className={`workspace_home_upload${isDragOver && !inputsLocked ? ' is-dragover' : ''}${inputsLocked ? ' is-locked' : ''}`}
              htmlFor="workspace-home-file-input"
              aria-disabled={inputsLocked || undefined}
              title={inputsLocked ? 'Locked while the quick analysis runs.' : undefined}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                id="workspace-home-file-input"
                type="file"
                accept={uploadAcceptValue}
                disabled={inputsLocked}
                onChange={handleFileInputChange}
              />
              <span className="workspace_home_upload_mark">
                <UploadIcon />
              </span>
              <span className="workspace_home_upload_text">
                <strong>File upload</strong>
                <small>
                  {fileProblem
                    || (uploadedFiles.length > 0
                      ? 'One file chosen. It is uploaded when you analyze.'
                      : openWindowsCount
                        ? `${openWindowsCount} workspace window${openWindowsCount === 1 ? '' : 's'} open.`
                        : 'Drop one file here or click to browse (up to 5 MB).')}
                </small>
              </span>
            </label>
            ) : null}

            {canRunQuick && uploadedFiles.length > 0 && (
              <div className="workspace_home_file_list" aria-label="Uploaded file list">
                {uploadedFiles.map((file) => (
                  <div key={file.id} className="workspace_home_file_item">
                    <span className="workspace_home_file_icon"><FileIcon /></span>
                    <span className="workspace_home_file_name" title={file.name}>{file.name}</span>
                    <span className="workspace_home_file_size">{file.size}</span>
                    <button
                      type="button"
                      className="workspace_home_file_remove"
                      title={inputsLocked ? 'Locked while the quick analysis runs.' : 'Remove file'}
                      disabled={inputsLocked}
                      onClick={(e) => removeFile(file.id, e)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Source Options Radio Buttons Bar */}
            <div className="workspace_home_options" aria-label="Source options">
              {sourceOptions.map((option) => (
                <label
                  key={option.id}
                  className={`workspace_home_option${option.disabled ? ' is-disabled' : ''}${selectedSourceMode === option.id ? ' is-selected' : ''}${option.counted ? ' is-counted' : ''}`}
                  onClick={(e) => handleOptionClick(option, e)}
                  title={option.disabled && option.reason ? option.reason : undefined}
                >
                  <input
                    type="radio"
                    name="workspace-source-mode"
                    checked={selectedSourceMode === option.id}
                    disabled={option.disabled}
                    onChange={() => {}}
                  />
                  <span>{option.label}</span>
                  {option.badge && (
                    <span className={`workspace_home_option_badge is-${option.id}`}>{option.badge}</span>
                  )}
                </label>
              ))}
            </div>
          </>

        {/* Real-time Source Sub-Menu Container */}
        {canRunQuick && selectedSourceMode === 'realtime' && (
          <div className="workspace_home_realtime_container" aria-label="Real-time source options">
            <div className="workspace_home_realtime_header">
              <strong>Real-time, next 15 minutes</strong>
              <span>What to listen to</span>
            </div>
            <div className="workspace_home_realtime_grid">
              <button
                type="button"
                className={`workspace_home_realtime_card${selectedSubOption === 'kafka' ? ' is-selected' : ''}`}
                disabled={inputsLocked}
                onClick={() => chooseSubOption('kafka')}
              >
                <div className="workspace_home_realtime_icon">
                  <KafkaIcon />
                </div>
                <div className="workspace_home_realtime_info">
                  <strong>Kafka broker</strong>
                  <p>The configured topic, for the next 15 minutes.</p>
                </div>
              </button>

              <button
                type="button"
                className={`workspace_home_realtime_card${selectedSubOption === 'rest_api' ? ' is-selected' : ''}`}
                disabled={inputsLocked}
                onClick={() => chooseSubOption('rest_api')}
              >
                <div className="workspace_home_realtime_icon">
                  <RestApiIcon />
                </div>
                <div className="workspace_home_realtime_info">
                  <strong>REST API</strong>
                  <p>The configured endpoint, for the next 15 minutes.</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Batch Source Sub-Menu Container */}
        {canRunQuick && selectedSourceMode === 'batch' && (
          <div className="workspace_home_realtime_container" aria-label="Batch source options">
            <div className="workspace_home_realtime_header">
              <strong>Batch, last hour</strong>
              <span>What to read the last hour from</span>
            </div>
            <div className="workspace_home_realtime_grid is-batch">
              <button
                type="button"
                className={`workspace_home_realtime_card${selectedSubOption === 'batch_kafka' ? ' is-selected' : ''}`}
                disabled={inputsLocked}
                onClick={() => chooseSubOption('batch_kafka')}
              >
                <div className="workspace_home_realtime_icon">
                  <KafkaIcon />
                </div>
                <div className="workspace_home_realtime_info">
                  <strong>Kafka Broker</strong>
                  <p>The last hour of the configured topic.</p>
                </div>
              </button>

              <button type="button" className="workspace_home_realtime_card is-disabled" disabled title="Not for quick runs: the Service cannot tell the last hour of it. Use a Source window.">
                <div className="workspace_home_realtime_icon">
                  <RestApiIcon />
                </div>
                <div className="workspace_home_realtime_info">
                  <strong>REST API</strong>
                  <p>Use a Source window: its data cannot be limited to the last hour.</p>
                </div>
              </button>

              {/* Storage, while the Service runs it as a quick batch (B-59): the
                  files written in the last hour, their rows kept to the hour. */}
              {quickInputOffered('batch_storage', configuration) ? (
                <button
                  type="button"
                  className={`workspace_home_realtime_card${selectedSubOption === 'batch_storage' ? ' is-selected' : ''}`}
                  disabled={inputsLocked}
                  onClick={() => chooseSubOption('batch_storage')}
                >
                  <div className="workspace_home_realtime_icon">
                    <HadoopIcon />
                  </div>
                  <div className="workspace_home_realtime_info">
                    <strong>Hadoop Cluster</strong>
                    <p>The configured storage: files written in the last hour, kept to that hour.</p>
                  </div>
                </button>
              ) : quickStorageIsClickHouse(configuration) ? (
                // The session searches ClickHouse: quick runs read HDFS only (Service 2026-12-04).
                <button type="button" className="workspace_home_realtime_card is-disabled" disabled title="A quick analysis reads HDFS storage only, and this session searches ClickHouse. Use a Source window.">
                  <div className="workspace_home_realtime_icon">
                    <HadoopIcon />
                  </div>
                  <div className="workspace_home_realtime_info">
                    <strong>Hadoop Cluster</strong>
                    <p>This session searches ClickHouse: use a Source window.</p>
                  </div>
                </button>
              ) : (
                <button type="button" className="workspace_home_realtime_card is-disabled" disabled title="Not offered for quick runs by the Service for this session. Use a Source window.">
                  <div className="workspace_home_realtime_icon">
                    <HadoopIcon />
                  </div>
                  <div className="workspace_home_realtime_info">
                    <strong>Hadoop Cluster</strong>
                    <p>Not offered for quick runs here: use a Source window.</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        </div>

        {/* Pre-Analysis Review Section (right column when expanded) */}
        {showExpandedReview && (
          <div className="workspace_home_review_section">
            <div className={'workspace_home_configs_review' + (configsOpen ? ' is-open' : '')}>
              <button
                type="button"
                className="workspace_home_configs_header"
                aria-expanded={configsOpen}
                aria-controls="workspace-home-configs"
                onClick={() => setConfigsOpen((open) => !open)}
              >
                <svg className="workspace_home_configs_chevron" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                <strong>Session configuration</strong>
                {/* Folded: the values as badges on the header's line, cut to fit. */}
                {configsOpen ? null : (
                  <span className="workspace_home_configs_badges" title={reviewItems.map((cfg) => `${cfg.label}: ${cfg.value}`).join('\n')}>
                    {reviewItems.filter((cfg) => cfg.value).map((cfg) => <span key={cfg.label} className="workspace_home_configs_badge">{cfg.value}</span>)}
                  </span>
                )}
                <span className="workspace_home_configs_tag">Read only</span>
              </button>
              {configsOpen ? (
                <ul id="workspace-home-configs" className="workspace_home_configs_grid" aria-label="Session configuration">
                  {reviewItems.map((cfg) => (
                    <li key={cfg.label} className={'workspace_home_config_item' + (cfg.missing ? ' is-missing' : '')}>
                      <span className="workspace_home_config_icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={CONFIG_ICONS[cfg.id] || CONFIG_ICONS.input} /></svg>
                      </span>
                      <span className="workspace_home_config_text">
                        <span className="workspace_home_config_label">{cfg.label}</span>
                        <strong className="workspace_home_config_val" title={cfg.value}>{cfg.value}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="workspace_home_analyze_bar">
              {/* Hidden while a run gets ready or goes (owner, 2026-12-04): the
                  status line below says so, with Cancel or Stop. */}
              {quickGoing ? null : (
                <button
                  type="button"
                  className={'workspace_home_analyze_btn' + (quickStop ? ' is-disabled' : '')}
                  disabled={Boolean(quickStop)}
                  title={quickStop || undefined}
                  onClick={analyze}
                >
                  <ShockIcon /> {analyzeButtonLabelText}
                </button>
              )}
              {/* The run's state as a status line (2026-11-30): a mark in its
                  tone, what it is doing, then the details and its actions. */}
              {(() => {
                const failed = quick.phase === 'failed' && !quickGoing;
                const tone = quick.phase === 'preparing' || quickActive ? 'busy'
                  : quickTask ? ({ suspicious: 'warning', clean: 'ok' }[quickVerdict?.state] || 'neutral')
                    : failed ? 'error' : 'note';
                return (
                  <div className={`workspace_home_quick_status is-${tone}${quickTask || quick.phase === 'preparing' ? ' is-inline' : ''}${quickActive && quickTask.status === TASK_STATUSES.RUNNING ? ' is-running' : ''}`} role="status">
                    {quick.phase === 'preparing' ? (
                      <>
                        <div className="workspace_home_quick_status_head">
                          <span className="workspace_home_quick_status_mark" aria-hidden="true" />
                          <strong>{quick.step}</strong>
                        </div>
                        <div className="workspace_home_quick_status_actions">
                          <button type="button" className="is-cancel" onClick={cancelQuickPreparation}>Cancel</button>
                        </div>
                      </>
                    ) : quickTask ? (
                      <>
                        <div className="workspace_home_quick_status_head">
                          <span className="workspace_home_quick_status_mark" aria-hidden="true" />
                          <p>
                            <strong>{quickActive ? taskStatusLabel(quickTask) : quickVerdict.label}</strong>
                            {!quickActive && quickFlagNames ? <span className="workspace_home_quick_status_flags">{`: ${quickFlagNames}`}</span> : null}
                          </p>
                          {quickActive ? (
                            <span className="workspace_home_quick_status_meta">{[QUICK_INPUTS[quick.input]?.label, quickRows].filter(Boolean).join(' · ')}</span>
                          ) : null}
                        </div>
                        {/* The details and the actions on one line. */}
                        <div className="workspace_home_quick_status_row">
                          {quickActive && stopFor === 'refused' ? <p className="workspace_home_quick_status_detail">Stop not confirmed: the run may still be going. Check it in Tasks.</p> : null}
                          {quickActive && quickTask.hasResults ? <p className="workspace_home_quick_status_detail">{quickFlagNames ? `Flags so far: ${quickFlagNames}` : 'No flags so far'}</p> : null}
                          {!quickActive && (endedText(quickTask) || quickVerdict.detail) ? <p className="workspace_home_quick_status_detail">{endedText(quickTask) || quickVerdict.detail}</p> : null}
                          <div className="workspace_home_quick_status_actions">
                            <button type="button" className="is-view" onClick={() => onOpenTask?.(quickTask.id)}>View task</button>
                            {canTerminateTask(quickTask.id) ? (
                              <button type="button" className="is-stop" disabled={stopFor === 'stopping'} aria-busy={stopFor === 'stopping' || undefined} title={stopFor === 'stopping' ? 'Waiting for the Service to confirm the stop.' : undefined} onClick={stopQuick}>
                                {stopFor === 'stopping' ? 'Stopping…' : 'Stop'}
                              </button>
                            ) : null}
                            {/* Ended: the result can be dropped from the panel (the task stays in Tasks). */}
                            {!quickActive ? <button type="button" className="is-drop" title="Clear this result from the panel. The task stays in Tasks." onClick={clearQuickRun}>Drop analysis</button> : null}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="workspace_home_quick_status_head">
                        <span className="workspace_home_quick_status_mark" aria-hidden="true" />
                        <p>{failed ? quick.message : quickStop || limitNote}</p>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}
        </div>

      </section>
      </div>

      {/* Full-Page Viewport Section 2: Secondary Central Box */}
      <div className="workspace_home_viewport_section workspace_home_section_secondary" ref={secondaryBoxRef}>
        <section className="workspace_home_secondary_box" aria-label="System panel">
          <header className="workspace_home_panel_header">
            <div className="workspace_home_header_left">
              <div className="workspace_home_panel_badge">System panel</div>
              <div className="workspace_home_panel_subtitle" role="note">
                What your windows hold, at a glance: your work, the session and, for your access, the team and the Service.
              </div>
            </div>
            <button
              type="button"
              className={`workspace_home_panel_reset_btn linkx_tooltip_anchor${isSecondaryResetSpinning ? ' is-spinning' : ''}`}
              data-tooltip="Refresh system panel"
              aria-label="Refresh system panel"
              onClick={handleResetSecondaryPanel}
            >
              <ResetIcon />
            </button>
          </header>

          <SystemDashboard
            visible={isScrolledToSecondary}
            refreshKey={dashboardRefresh}
            apiFetch={apiFetch}
            sessionUsage={sessionUsage}
            openWindowsCount={openWindowsCount}
            onOpenWindow={onOpenWindow}
            onOpenTask={onOpenTask}
          />
        </section>
      </div>
      </div>
      </div>

      {/* Static Footer (Anchored statically at default central bottom position) */}
      <footer className="workspace_home_footer" aria-label="Workspace footer">
        <p className="workspace_home_footer_credit">
          {PARTNERS.map((partner) => {
            const logo = partnerLogo(partner, 'mark');
            return logo.letters
              ? <span key={partner.id} className={`workspace_home_footer_partner is-letters is-${partner.id}`} role="img" aria-label={partner.name} title={partner.name}>{logo.letters}</span>
              : <img key={partner.id} className={`workspace_home_footer_partner is-${partner.id}`} src={logo.src} alt={partner.name} title={partner.name} />;
          })}
          <span>{COPYRIGHT}</span>
          <button
            ref={releaseButtonRef}
            type="button"
            className="linkx_tooltip_anchor"
            aria-haspopup="dialog"
            data-tooltip={releaseTooltip}
            data-tooltip-placement="top"
            onClick={() => {
              if (releaseOwner) markReleaseSeen(releaseMarker, releaseOwner);
              setFooterDocument('release');
            }}
          >
            {appVersionLabel()}
          </button>
        </p>
        <button
          type="button"
          className={`workspace_home_footer_round_btn linkx_tooltip_anchor${isScrolledToSecondary ? ' is-active-up' : ''}`}
          data-tooltip={isScrolledToSecondary ? 'Scroll to quick panel' : 'Scroll to system panel'}
          aria-label="Scroll workspace panel"
          onClick={handleToggleScroll}
        >
          {isScrolledToSecondary ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </button>
        <nav aria-label="Footer links">
          {footerLinks.map((link) => (
            <button type="button" key={link.label} aria-haspopup={link.id ? 'dialog' : undefined} onClick={link.id ? () => { setHelpTopic(''); setHelpSection(''); setHelpOverWindows(false); setFooterDocument(link.id); } : undefined}>{link.label}</button>
          ))}
        </nav>
      </footer>
      {footerDocument ? (
        <FooterDocumentPopup
          id={footerDocument}
          helpTopic={helpTopic}
          helpSection={helpSection}
          helpOverWindows={helpOverWindows}
          release={footerDocument === 'release' ? {
            title: previewRelease ? (upcoming ? 'What’s new in Linkx (next release, preview)' : `What’s new in Linkx v${releaseVersion} (preview)`) : `What’s new in Linkx v${releaseVersion}`,
            subtitle: upcoming ? 'Next version · Not released yet' : releaseStamp(releaseVersion, notes.date),
            sections: notes.sections || [],
          } : undefined}
          onClose={() => {
            setFooterDocument('');
            if (footerDocument === 'release') releaseButtonRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

export default React.memo(WorkspaceHome);
