import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal, flushSync } from 'react-dom';

import WorkspaceHome from './WorkspaceHome.jsx';
import { useAuth } from '../../auth/useAuth.js';
import NetworkBackground from './NetworkBackground.jsx';
import RightWorkspace from './RightWorkspace.jsx';
import WindowManager from './WindowManager.jsx';
import WorkspacePresentation from './WorkspacePresentation.jsx';
import WindowSwitcher from './WindowSwitcher.jsx';
import { useWorkspace } from '../hooks/useWorkspace.js';
import { useCan } from '../../auth/useCan.js';
import { useViewOnly } from '../../auth/useViewOnly.js';
import { canUse, getVisibleLauncherItems, launcherItems, permissionText, windowPermission } from './launcherItems.js';
import { attachSourceWindow, closeSourceWindow, readSessionStatus } from '../../services/sourceApi.js';
import { attachedSourceState, attachedSummary, freshSourceState } from '../lib/sourceAttach.js';
import { useSourceWindowSweep } from '../hooks/useSourceWindowSweep.js';
import { useSession } from '../../shared/session/useSession.js';
import { disposeAllSourceRuntimes, disposeSourceRuntime } from '../../features/source/lib/sourceRuntime.js';
import { bindStreamLogSocket, disposeAllStreamLogs, disposeStreamLog, peekStreamLogDropped, peekStreamLogLines } from '../../features/source/lib/streamLogs.js';
import { clearReportsPages } from '../../features/reports/lib/reportsPageCache.js';
import { cacheEvidenceGraph, clearEvidenceGraphs, getCachedEvidenceGraph } from '../../features/reports/lib/evidenceGraphs.js';
import { buildEvidencePayload, fetchGraph } from '../../services/graphApi.js';
import { clearConfigurationDrafts } from '../../features/configuration/lib/configDraft.js';
import { isConfigDirty } from '../../features/configuration/lib/configDirty.js';
import { resetDomainChanges } from '../../features/configuration/lib/domainChanges.js';
import { clearKnownBuiltinRules } from '../../features/libraries/lib/rulesLibrary.js';
import { clearGraphStores, disposeGraphStore, getGraphStore, hasGraphStore } from '../../features/graph/lib/graphStore.js';
import { forgetGraphState } from '../../features/graph/lib/graphLinkBus.js';
import { forgetLayoutOwner } from '../../features/graph/lib/layoutClient.js';
import { bindGraphStatusSocket, clearGraphStatus, markGraphSessionClosed, markGraphSessionTerminated, retainGraphStatus, setGraphStatusNotifier } from '../../features/graph/lib/graphStatus.js';
import { isRunGraphAvailable, isRunGraphKept, runGraphMissingReason, streamingSessionIds } from '../../features/graph/lib/graphLinkFlow.js';
import { forgetActiveStreams, endAbandonedStream, endAllAbandonedStreams, getActiveStream } from '../../features/source/lib/activeStreams.js';
import { continueStreamInBackground } from '../../features/source/lib/backgroundStreams.js';
import {
  TASK_LIFECYCLES,
  TASK_ORIGINS,
  TASK_STATUSES,
  countActiveTasks,
  finishTask,
  freezeWindowTaskLogs,
  getActiveTaskForWindow,
  getLatestTaskForWindow,
  getTask,
  holdTaskSession,
  releaseAllTaskSessions,
  releaseTaskSession,
  subscribeTasks,
  getSessionUsage,
  getTasksSnapshot,
  onTaskEnded,
  requestTaskFocus,
  resetTasks,
  sessionLimitMessage,
  taskRemark,
} from '../../features/tasks/lib/taskRegistry.js';
import { useNotifications } from '../../shared/notifications/useNotifications.js';
import { alertCloseWarning, countUnsentAlertResults } from '../../features/alerts/lib/alertRuntime.js';
import CloseAnalysisDialog from './CloseAnalysisDialog.jsx';
import SaveBeforeCloseDialog from './SaveBeforeCloseDialog.jsx';
import RestoreWorkspaceDialog from './RestoreWorkspaceDialog.jsx';
import Walkthrough from './Walkthrough.jsx';
import ExternalAccessBanner from './ExternalAccessBanner.jsx';
import NoticeCenter from './NoticeCenter.jsx';
import SignOutDialog from './SignOutDialog.jsx';
import { useWorkspaceCopy } from '../hooks/useWorkspaceCopy.js';
import { isRunGoing, leaveReasons, ownUnattendedGoing } from '../lib/leaveReasons.js';
import { resetSeats, unattendedWindowIds } from '../../features/tasks/lib/unattendedSeats.js';
import { loadPresentation, resetPresentation } from '../../features/graph/lib/domainPresentation.js';
import { resetQuickRun } from '../../features/quick/lib/quickRun.js';
import { rememberAwayRuns } from '../lib/awayRuns.js';
import { useAwayRuns } from '../hooks/useAwayRuns.js';
import { openSourceSession } from '../lib/openSourceSession.js';
import { isRememberingWorkspace, planRestore, restoreItemName, windowOutcome, workspaceOwnerKey } from '../lib/workspaceCopy.js';
import { fillPresentationPanes } from '../lib/presentationPanes.js';
import { restorePresentationAssignments } from '../lib/presentationBoards.js';
import { getActiveDomainKey } from '../../features/configuration/lib/configModel.js';
import TaskEvidenceDialog from '../../features/tasks/components/TaskEvidenceDialog.jsx';
import { canSaveAsEvidence, saveRunAsEvidence } from '../../features/tasks/lib/saveEvidence.js';
import { VIEW_ONLY_WINDOW_TYPES, WORKSPACE_ORIENTATIONS, WORKSPACE_WINDOW_TYPES, getWindowLimitBlock } from '../state/workspaceTypes.js';
import { getServiceRefusalCode, getServiceRefusalMessage } from '../../services/apiErrors.js';
import { createLogger } from '../../shared/logger.js';
import { useParentAlerts } from '../../features/alerts/hooks/useParentAlerts.js';
import { useServerTasks } from '../../features/tasks/hooks/useServerTasks.js';
import { resetPermissionCatalog } from '../../auth/permissions.js';
import { clearChartResults } from '../../features/chart/lib/chartResultCache.js';
import { resetGraphLinkBus } from '../../features/graph/lib/graphLinkBus.js';
import { resetAlerts } from '../../features/alerts/lib/alertStore.js';
import { onSignOutRequest } from '../lib/signOutRequest.js';
import AnalystNote from './AnalystNote.jsx';
import { dropLaunchTicket, pendingLaunchTicket, takeLaunchTicket } from '../../auth/launchTicket.js';
import { isLaunchTicketKept, isWrongLaunchUser, launchFailureMessage, redeemLaunchTicket } from '../../services/launchApi.js';
import { evidenceCloseWarning, evidenceOpenMetadata, evidenceWindowState, forgetEvidenceWindow, resetEvidenceVersions } from '../../features/reports/lib/evidenceVersions.js';
import { isMyGraphChanged, myGraphOf, resetMyGraphs } from '../../features/reports/lib/myGraphs.js';
import { flushAnalystNote, isAnalystNoteUnsaved, loadAnalystNote, resetAnalystNote, toggleAnalystNote, useAnalystNote } from '../lib/analystNote.js';
import { subscribeHelpRequests } from '../state/helpRequests.js';
import { getWalkthrough, hasSeenWalkthrough, markWalkthroughSeen, startTourSteps, startWalkthrough, subscribeWalkthroughRequests } from '../lib/walkthrough.js';
import { getTourWindow, hasSeenWindowTour, hasWindowTour, markWindowTourSeen, setTourWindow, subscribeWindowTourRequests, windowRoot, windowTourReady, windowTourSteps } from '../lib/windowTours.js';
import { readWindowLayout, saveWindowLayout } from '../lib/windowLayout.js';

// Signed out / workspace gone: the next workspace reuses window ids
// (source-1, reports-4…), so nothing kept per window may survive into it:
// typed passwords, stream logs, cached report pages, evidence graphs, graph
// window stores and unsaved Configuration drafts.
const clearWorkspaceSessionData = () => {
  resetQuickRun();
  resetTasks();
  resetSeats();
  resetPresentation();
  resetPermissionCatalog();
  disposeAllSourceRuntimes();
  disposeAllStreamLogs();
  clearReportsPages();
  clearEvidenceGraphs();
  resetAlerts();
  clearConfigurationDrafts();
  resetDomainChanges();
  clearKnownBuiltinRules();
  clearGraphStores();
  clearGraphStatus();
  clearChartResults();
  resetGraphLinkBus();
  resetAnalystNote();
  resetEvidenceVersions();
  // My graphs' limits, "as saved" marks and opened graph bodies (reports-C gap 9).
  resetMyGraphs();
};

// A Graph window opened from My graphs, or saved there, and not changed
// since: nothing is lost by closing it (reports-C gap 1, 2026-12-25).
const isSavedMyGraph = (windowItem) => Boolean(myGraphOf(windowItem)) && !isMyGraphChanged(windowItem);

// A Graph window drawn or changed here and not saved or exported: not
// Service evidence (saved as versions, counted on its own) and not kept in
// My graphs unchanged. One test for closing it, Close all and leaving.
const isGraphChangedHere = (windowItem) => {
  if (windowItem?.type !== WORKSPACE_WINDOW_TYPES.GRAPH || !hasGraphStore(windowItem.id) || evidenceWindowState(windowItem) || isSavedMyGraph(windowItem)) return false;
  const { nodes, history } = getGraphStore(windowItem.id).getSnapshot();
  return nodes > 0 && (history.canUndo || windowItem.metadata?.graphBlank === true);
};

// Opening a Source window failed: the Service's refusal in the app's words
// (apiErrors.js), or our own reason; never the Service's raw text (workspace
// A gap 3 / B gap 13, 2026-12-26).
const OWN_SOURCE_OPEN_REASONS = new Set(['Main session is not initialized.', 'The Service opened no Source session.']);
const sourceOpenFailure = (error) => {
  const refusal = getServiceRefusalMessage(error);
  if (refusal) return refusal;
  if (error?.status === 403) return 'Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again.';
  if (!error?.status && OWN_SOURCE_OPEN_REASONS.has(error?.message)) return error.message;
  return 'Source window could not be initialized.';
};
// The session could not be started: said in the app's words; the reason
// goes to the log (workspace A gap 3, 2026-12-26).
const SESSION_START_FAILED = 'Your session could not be started. Refresh the page to try again.';

const log = createLogger('workspace');



const overviewItem = {
  id: 'overview',
  label: 'Windows',
  path: 'M4 5h6v6H4V5Zm10 0h6v6h-6V5ZM4 13h6v6H4v-6Zm10 0h6v6h-6v-6Z',
};

const orientationItem = {
  id: 'orientation',
  path: 'M4 5h16v5H4V5Zm0 9h7v5H4v-5Zm11 0h5v5h-5v-5Z',
};

const presentationItem = {
  label: 'Presentation',
  path: 'M3 4.5h18v12H3v-12ZM12 16.5V20m-4 0h8M10 8l5 2.5-5 2.5V8Z',
};

// The Analyst note (AnalystNote.jsx): a sticky note.
const noteItem = {
  id: 'analyst-note',
  label: 'Analyst note',
  path: 'M5 4h14v10l-6 6H5V4Zm8 16v-6h6M8.5 9h7M8.5 12.5h4',
};

const signOutItem = {
  id: 'sign-out',
  label: 'Sign out',
  path: 'M10 6H6.5A2.5 2.5 0 0 0 4 8.5v7A2.5 2.5 0 0 0 6.5 18H10m4-8 4 4-4 4m4-4H9',
};

const windowIconPaths = Object.fromEntries(launcherItems.map((item) => [item.windowType, item.path]));

function LauncherIcon({ path, className = 'workspace_launcher_icon' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}

// A finished run whose graph would be lost on closing, for an account that
// cannot save evidence but can open graphs: the Service has not said it
// keeps the graph (B-37 keeps it 24 hours by task id when it does).
const losesUnsaveableGraph = (latest, can, open) => Boolean(latest) && !can('evidence:create') && (can('graph:create') || can('graph:read'))
  && latest.status === TASK_STATUSES.COMPLETED && !latest.foreign && !latest.evidenceId
  && latest.lifecycle !== TASK_LIFECYCLES.EXPIRED && latest.lifecycle !== TASK_LIFECYCLES.ARCHIVED
  && isRunGraphAvailable(latest, open) && !isRunGraphKept(latest);

export default function WorkspaceFrame({ user, token, mainSessionId, sessionError, onSignOut, logoSrc, locked = false }) {
  const displayName = user?.display_name || user?.username || user?.client_id || 'Analyst';
  const avatarLetter = displayName.trim().charAt(0).toUpperCase() || 'A';
  const launcherRef = React.useRef(null);
  const [isLauncherExpanded, setIsLauncherExpanded] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);
  const [sourceOpenError, setSourceOpenError] = useState('');
  const [isOpeningSource, setIsOpeningSource] = useState(false);
  const workspace = useWorkspace();
  const presentationButtonRef = useRef(null);
  const presentationRef = useRef(null);
  const presentationOrientation = useRef(null);
  const [presenting, setPresenting] = useState(false);
  const [assignments, setAssignments] = useState({});
  const [boardAssignments, setBoardAssignments] = useState(false);
  const [dismissedPreviews, setDismissedPreviews] = useState([]);
  const [presentationGraphIds, setPresentationGraphIds] = useState([]);
  const presentedAssignments = useMemo(() => (
    presenting && !boardAssignments ? fillPresentationPanes(workspace.windows, assignments, workspace.activeWindowId, dismissedPreviews) : assignments
  ), [assignments, boardAssignments, dismissedPreviews, presenting, workspace.activeWindowId, workspace.windows]);
  const exitPresentation = useCallback(() => {
    setPresenting(false);
    setPresentationGraphIds([]);
    requestAnimationFrame(() => presentationButtonRef.current?.focus());
  }, []);
  useLayoutEffect(() => {
    if (presenting && (locked || workspace.orientation !== presentationOrientation.current)) exitPresentation();
  }, [exitPresentation, locked, presenting, workspace.orientation]);

  const startPresentation = () => {
    if (presenting) return;
    presentationOrientation.current = workspace.orientation;
    flushSync(() => {
      if (!boardAssignments) setAssignments((current) => fillPresentationPanes(workspace.windows, current, workspace.activeWindowId, dismissedPreviews));
      setPresenting(true);
    });
    const surface = presentationRef.current;
    if (!surface?.requestFullscreen) return;
    const keyboard = navigator.keyboard;
    // Older browsers expose a separate, Escape-only lock. Newer ones can
    // negotiate keyboard handling with the fullscreen request itself.
    surface.requestFullscreen(keyboard?.lock ? {} : { keyboardLock: 'browser' }).then(() => {
      if (presentationRef.current === surface && document.fullscreenElement === surface) {
        return keyboard?.lock?.(['Escape']);
      }
    }).catch(() => {});
  };

  const assignPreview = (slot, id) => {
    const previousId = presentedAssignments[slot];
    if (previousId && previousId !== id) {
      setDismissedPreviews((current) => current.includes(previousId) ? current : [...current, previousId]);
    }
    setAssignments({ ...presentedAssignments, [slot]: id });
  };

  const restoreBoard = (board) => {
    const next = restorePresentationAssignments(board, workspace.windows, (type, options) => (
      canUse(can, windowPermission(type)) && workspace.openWindow(type, options)
    ));
    setAssignments(next);
    setBoardAssignments(true);
    return next;
  };

  // Help opened from the co-analyst's Platform help links: the windows step
  // aside first, as Ctrl+` does, so Help shows on a clear workspace (owner,
  // 2026-12-01). Only to minimize: windows already all minimized stay so.
  const helpWindowsRef = useRef({ windows: workspace.windows, toggleMinimizeAll: workspace.toggleMinimizeAll });
  helpWindowsRef.current = { windows: workspace.windows, toggleMinimizeAll: workspace.toggleMinimizeAll };
  // From a window's own Help button, Help shows over the windows instead and
  // they stay as they are (owner, 2026-12-24).
  useEffect(() => subscribeHelpRequests((chapterId, heading, { overWindows } = {}) => {
    if (overWindows) return;
    const { windows: open, toggleMinimizeAll } = helpWindowsRef.current;
    if (open.some((windowItem) => !windowItem.minimized)) toggleMinimizeAll?.();
  }), []);
  const can = useCan();
  // Production hides launcher items the user has no permission for.
  // View only (the Viewer role): the launcher offers Reports, Settings and
  // Libraries only.
  const viewOnly = useViewOnly();
  const visibleLauncherItems = useMemo(() => getVisibleLauncherItems(can, viewOnly), [can, viewOnly]);
  const { apiFetch, socket, configuration } = useSession();
  // Token renewal re-creates the socket: move running stream logs and graph
  // status subscriptions onto it.
  useEffect(() => {
    bindStreamLogSocket(socket);
    bindGraphStatusSocket(socket);
  }, [socket]);
  const { notify, requestConfirmation } = useNotifications();
  const { tasks } = useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  const activeTaskCount = useMemo(() => countActiveTasks(tasks), [tasks]);
  const openSourceCount = useMemo(
    () => workspace.windows.filter((windowItem) => windowItem.type === WORKSPACE_WINDOW_TYPES.SOURCE).length,
    [workspace.windows],
  );
  // Analysis sessions (max 3): open Source windows + background streams +
  // running quick analyses (taskRegistry.js getSessionUsage).
  // A Source window being opened (its /init request in flight) already holds
  // a session, so a quick analysis started meanwhile cannot exceed the cap.
  // Graph status subscriptions (production graphStatusSessionIds, A:11390):
  // every session a Graph window is linked to, and every streaming session
  // (so its relationships are known before a graph links to it). They follow
  // the windows and tasks, not which window body is on screen.
  useEffect(() => {
    setGraphStatusNotifier(notify);
  }, [notify]);
  const graphStatusKey = useMemo(() => {
    const sessions = streamingSessionIds(tasks);
    workspace.windows.forEach((windowItem) => {
      if (windowItem.type === WORKSPACE_WINDOW_TYPES.GRAPH && windowItem.metadata?.graphLinkSource) {
        sessions.add(String(windowItem.metadata.graphLinkSource));
      }
    });
    return [...sessions].sort().join('|');
  }, [tasks, workspace.windows]);
  const graphStatusHoldsRef = useRef(new Map());
  useEffect(() => {
    const wanted = new Set(graphStatusKey.split('|').filter(Boolean));
    const holds = graphStatusHoldsRef.current;
    holds.forEach((release, sessionId) => {
      if (wanted.has(sessionId)) return;
      release();
      holds.delete(sessionId);
    });
    wanted.forEach((sessionId) => {
      if (!holds.has(sessionId)) holds.set(sessionId, retainGraphStatus(sessionId));
    });
  }, [graphStatusKey]);
  useEffect(() => () => {
    graphStatusHoldsRef.current.forEach((release) => release());
    graphStatusHoldsRef.current.clear();
  }, []);

  const sessionUsage = useMemo(
    () => getSessionUsage(openSourceCount + (isOpeningSource ? 1 : 0), tasks),
    [openSourceCount, isOpeningSource, tasks],
  );
  // Closing a Source window with a completed run nobody saved:
  // { windowId, windowTitle, taskId, saving }.
  const [pendingSave, setPendingSave] = useState(null);
  const [pendingClose, setPendingClose] = useState(null); // { windowId, windowTitle, taskTitle }
  // Unseen task/report counters shared by the quick analysis panel and the
  // sidebar. They clear when the Tasks/Reports window becomes the active
  // window (opened from the sidebar, the panel, the dock or the windows list).
  const [unseenBadges, setUnseenBadges] = useState({ tasks: 0, reports: 0 });
  const activeWindowType = useMemo(
    () => workspace.windows.find((windowItem) => windowItem.id === workspace.activeWindowId)?.type || null,
    [workspace.windows, workspace.activeWindowId],
  );
  const activeWindowTypeRef = useRef(activeWindowType);
  activeWindowTypeRef.current = activeWindowType;
  useEffect(() => {
    const key = activeWindowType === WORKSPACE_WINDOW_TYPES.TASKS ? 'tasks'
      : activeWindowType === WORKSPACE_WINDOW_TYPES.REPORTS ? 'reports' : null;
    if (!key) return;
    setUnseenBadges((current) => (current[key] ? { ...current, [key]: 0 } : current));
  }, [activeWindowType]);
  const handleReportReady = useCallback(() => {
    setUnseenBadges((current) => ({
      ...current,
      reports: activeWindowTypeRef.current === WORKSPACE_WINDOW_TYPES.REPORTS ? current.reports : current.reports + 1,
    }));
  }, []);
  // STR alerts from the parent service (analysis-results-plan Phase 4): a
  // new or newly assigned alert counts on the Reports badge.
  useParentAlerts({ workspace, notify, user, onArrival: handleReportReady });
  // The Service's record of every run (H-2), live with task_updated.
  useServerTasks({ user });
  // The Tasks badge counts running analyses (it stays while they run).
  const launcherBadges = useMemo(() => ({ ...unseenBadges, tasks: activeTaskCount }), [unseenBadges, activeTaskCount]);
  const { openWindow } = workspace;
  const handleOpenWindow = useCallback((type, options) => openWindow(type, options), [openWindow]);
  const openTask = useCallback((taskId) => {
    if (taskId) requestTaskFocus(taskId);
    openWindow(WORKSPACE_WINDOW_TYPES.TASKS, { title: 'Tasks' });
  }, [openWindow]);

  // Finished analyses are announced with a shortcut to their task. Failures
  // and stops of foreground runs are already shown in their window.
  useEffect(() => onTaskEnded((task) => {
    // A quick analysis is told by the quick panel ("Quick analysis
    // finished" or "failed"), finished, failed or stopped. Its task is a
    // background Source run marked quick: true (owner 2026-12-26: two
    // notices for one run).
    if (task.quick || (task.origin === TASK_ORIGINS.QUICK && !task.background)) return;
    const view = { label: 'View task', onClick: () => openTask(task.id) };
    const source = task.quick ? 'Quick analysis' : task.background ? 'Background task' : (task.windowTitle || 'Tasks');
    if (task.status === TASK_STATUSES.COMPLETED) {
      const kept = task.background && task.origin === TASK_ORIGINS.SOURCE && !task.quick && !task.graphSaved ? ' Its session is kept for its graph: save it or release it in Tasks.' : '';
      notify({ title: `${task.title} completed`, message: `${task.input || 'The results are ready.'}${kept}`, level: 'success', source, action: view });
    } else if (task.background && task.status === TASK_STATUSES.FAILED) {
      notify({ title: `${task.title} failed`, message: task.message || task.input || 'The analysis failed.', level: 'error', source, action: view });
    } else if (task.background && task.status === TASK_STATUSES.TERMINATED) {
      notify({ title: `${task.title} stopped`, message: task.message || task.input || 'The analysis was stopped.', level: 'warning', source, action: view });
    }
  }), [notify, openTask]);
  useAwayRuns({ user, notify, openTask });
  // The active domain's shared profile mapping and formatting rules.
  const activeDomain = configuration?.active_domain || configuration?.domain || '';
  const presentationOwner = workspaceOwnerKey(user);
  const presentationDomain = getActiveDomainKey(configuration);
  const presentationScope = JSON.stringify([presentationOwner, presentationDomain]);
  const previousPresentationScope = useRef(presentationScope);
  useLayoutEffect(() => {
    if (previousPresentationScope.current === presentationScope) return;
    previousPresentationScope.current = presentationScope;
    setAssignments({});
    setDismissedPreviews([]);
    setBoardAssignments(false);
  }, [presentationScope]);
  useEffect(() => {
    if (token && activeDomain && can('config:read')) loadPresentation(apiFetch, activeDomain);
    // Once per domain and sign-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDomain, Boolean(token)]);
  // A held run whose graph the Service now keeps: its session is free again.
  useEffect(() => subscribeTasks(() => {
    getTasksSnapshot().tasks.filter((task) => task.heldSession && isRunGraphKept(task)).forEach((task) => releaseTaskSession(task.id));
  }), []);
  const toggleRightCollapsed = useCallback(() => setIsRightCollapsed((current) => !current), []);


  useEffect(() => {
    if (!isLauncherExpanded) return undefined;

    const handleOutsidePointerDown = (event) => {
      if (launcherRef.current?.contains(event.target)) return;
      setIsLauncherExpanded(false);
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, true);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
  }, [isLauncherExpanded]);

  const collapseLauncher = () => {
    setIsLauncherExpanded(false);
  };

  const windowsRef = React.useRef(workspace.windows);
  windowsRef.current = workspace.windows;
  const { closeWindow } = workspace;

  // Requests made after the window is gone (background streams) use the
  // latest client.
  const apiFetchRef = React.useRef(apiFetch);
  apiFetchRef.current = token ? apiFetch : apiFetchRef.current;
  const latestApiFetch = useCallback((...args) => apiFetchRef.current(...args), []);

  const releaseSourceSession = useCallback((targetWindow, reason, { keepalive = false } = {}) => {
    closeSourceWindow(latestApiFetch, {
      sessionId: targetWindow.parentSessionId,
      windowId: targetWindow.backendWindowId,
      reason,
      keepalive,
    }).then((data) => {
      if (String(data?.status || '').toLowerCase() === 'error') throw Object.assign(new Error(data?.message || 'error'), { data });
    }).catch((error) => {
      // The Service's own reason (its `code`) and why the window was let go.
      log.error('Source window cleanup failed', { status: error?.status, code: error?.data?.code, message: error?.message, reason });
      // Told, not only logged (2026-12-24); not when the page is going or the
      // user signed out (keepalive): nobody is there to read it.
      if (keepalive) return;
      notify({
        title: 'Session not closed',
        message: `The Service did not confirm closing the session of ${targetWindow.title || 'a Source window'}. It may still count as an analysis session in use.`,
        level: 'warning',
        source: targetWindow.title || 'Source',
      });
    });
  }, [latestApiFetch, notify]);

  const releaseSourceSessionRef = React.useRef(releaseSourceSession);
  releaseSourceSessionRef.current = releaseSourceSession;

  // Closes the window and stops its stream, if any (production Terminate
  // request: log_stream_unplug + end_session), then the window session.
  const closeAndStop = useCallback((targetWindow) => {
    const windowId = targetWindow.id;
    const task = getActiveTaskForWindow(windowId);
    const endStream = token && getActiveStream(windowId)
      ? endAbandonedStream(apiFetch, windowId, { reason: 'user_closed_window' })
      : Promise.resolve(null);
    if (task) finishTask(task.id, TASK_STATUSES.TERMINATED, { message: 'Stopped when its Source window was closed.' });
    freezeWindowTaskLogs(windowId, peekStreamLogLines(windowId), peekStreamLogDropped(windowId));
    disposeSourceRuntime(windowId);
    disposeStreamLog(windowId); // log_stream_unplug (production close behaviour)
    // Production: Graph windows linked to this session reset to empty.
    markGraphSessionClosed(targetWindow.sourceSessionId);
    if (token) {
      endStream.catch(() => null).then(() => releaseSourceSession(targetWindow, 'user_closed_window'));
    }
    closeWindow(windowId);
  }, [apiFetch, token, closeWindow, releaseSourceSession]);

  // Keeps the stream as a background task: the window leaves the workspace,
  // its runtime is freed once the stream ends. Its backend session too, unless
  // the run completed: it is then held until the analyst saves or releases it,
  // so its graph can still be shown and saved (analyst decision 2026-11-24).
  const closeAndKeepRunning = useCallback((targetWindow) => {
    const windowId = targetWindow.id;
    const task = getActiveTaskForWindow(windowId);
    const detached = task && continueStreamInBackground({
      windowId,
      taskId: task.id,
      apiFetch: latestApiFetch,
      release: (ended) => {
        disposeSourceRuntime(windowId);
        disposeStreamLog(windowId);
        if (!apiFetchRef.current || !hadTokenRef.current) return;
        // Not completed, or its graph is kept by the Service (B-37): no need
        // to hold its session.
        if (ended?.status !== TASK_STATUSES.COMPLETED || ended.graphSaved) {
          releaseSourceSession(targetWindow, 'background_task_ended');
          return;
        }
        holdTaskSession(ended.id, (options) => {
          // Linked Graph windows unlink and keep what they show.
          markGraphSessionTerminated(targetWindow.sourceSessionId);
          releaseSourceSession(targetWindow, 'background_task_released', options);
        });
      },
    });
    if (!detached) {
      closeAndStop(targetWindow);
      return;
    }
    closeWindow(windowId);
  }, [latestApiFetch, closeWindow, closeAndStop, releaseSourceSession]);

  const closeWithCheckRef = useRef(null);
  const handleCloseWindow = useCallback((windowId, { confirmed = false } = {}) => {
    const targetWindow = windowsRef.current.find((windowItem) => windowItem.id === windowId);
    // An STR alert's Graph / Table / Chart window whose adjustments are not
    // saved to the alert's results: asked first (analyst decision
    // 2026-11-26); every other window closes at once, as before.
    const unsaved = !confirmed && targetWindow ? alertCloseWarning(targetWindow, windowsRef.current) : null;
    // A Service evidence Graph window with changes not saved as a version
    // (B-53): asked the same way.
    const unsavedEvidence = !confirmed && !unsaved && targetWindow ? evidenceCloseWarning(targetWindow) : null;
    // The Configuration window (Domains included) with unsaved changes:
    // asked the same way (2026-12-25).
    if (!confirmed && targetWindow?.type === WORKSPACE_WINDOW_TYPES.CONFIGURATION && isConfigDirty()) {
      requestConfirmation({
        title: 'Close without saving?',
        message: 'Configuration has changes that are not saved. Close it, and they are lost.',
        confirmText: 'Close anyway',
        cancelText: 'Keep open',
        icon: 'warning',
      }).then((ok) => { if (ok) closeWithCheckRef.current?.(windowId, { confirmed: true }); });
      return;
    }
    if (unsavedEvidence) {
      requestConfirmation({
        title: 'Close without saving?',
        message: `This window changed ${unsavedEvidence.reference}. Close it, and those changes are lost: the evidence stays as its last saved version unless you save to evidence first (the save icon in its toolbar).`,
        confirmText: 'Close anyway',
        cancelText: 'Keep open',
        icon: 'warning',
      }).then((ok) => { if (ok) closeWithCheckRef.current?.(windowId, { confirmed: true }); });
      return;
    }
    if (unsaved) {
      requestConfirmation({
        title: 'Close without saving?',
        message: unsaved.never
          ? `${unsaved.reference}'s results have not been extracted yet. What you adjusted in this window will not reach them unless you save to the STR results first (the save icon in its toolbar).`
          : `This window changed since ${unsaved.reference}'s results were saved. Close it, and those changes will not be in the results unless you save to the STR results first (the save icon in its toolbar).`,
        confirmText: 'Close anyway',
        cancelText: 'Keep open',
        icon: 'warning',
      }).then((ok) => { if (ok) closeWithCheckRef.current?.(windowId, { confirmed: true }); });
      return;
    }
    // A Graph window drawn or changed here, not saved or exported: asked
    // the same way, as Close all and leaving the page count it (workspace B
    // gap 5, 2026-12-26). An STR alert's graph has its own question above.
    if (!confirmed && !targetWindow?.metadata?.alert && isGraphChangedHere(targetWindow)) {
      requestConfirmation({
        title: 'Close without saving?',
        message: 'This graph has changes not saved or exported. Close it, and they are lost.',
        confirmText: 'Close anyway',
        cancelText: 'Keep open',
        icon: 'warning',
      }).then((ok) => { if (ok) closeWithCheckRef.current?.(windowId, { confirmed: true }); });
      return;
    }
    if (targetWindow?.type !== WORKSPACE_WINDOW_TYPES.SOURCE) {
      // A Graph window's data and layout requests go with it.
      if (targetWindow?.type === WORKSPACE_WINDOW_TYPES.GRAPH) {
        disposeGraphStore(windowId);
        forgetLayoutOwner(windowId);
        forgetGraphState(windowId); // its Table windows say it closed
        forgetEvidenceWindow(windowId);
      }
      // Its drafts (a typed password among them) and unsaved marks go with
      // the window: there is only one, and a new one starts clean.
      if (targetWindow?.type === WORKSPACE_WINDOW_TYPES.CONFIGURATION) clearConfigurationDrafts();
      closeWindow(windowId);
      return;
    }
    const task = getActiveTaskForWindow(windowId);
    if (token && task && getActiveStream(windowId)) {
      setPendingClose({ windowId, windowTitle: targetWindow.title, taskTitle: task.title });
      return;
    }
    // A completed run nobody saved: its graph goes with the window.
    const latest = getLatestTaskForWindow(windowId);
    if (token && canSaveAsEvidence(latest, can) && isRunGraphAvailable(latest, windowsRef.current) && !isRunGraphKept(latest)) {
      setPendingSave({ windowId, windowTitle: targetWindow.title, taskId: latest.id, saving: false, canSave: true });
      return;
    }
    // Without evidence:create the graph cannot be saved. When the Service keeps
    // it (B-37: 24 hours, by task id) Show graph in Tasks still opens it, so
    // nothing is asked; when it does not, closing loses it: asked first,
    // saying so (2026-12-24). Only for an account that can open graphs.
    if (token && losesUnsaveableGraph(latest, can, windowsRef.current)) {
      setPendingSave({ windowId, windowTitle: targetWindow.title, taskId: latest.id, saving: false, canSave: false });
      return;
    }
    closeAndStop(targetWindow);
  }, [token, can, closeWindow, closeAndStop, requestConfirmation]);
  closeWithCheckRef.current = handleCloseWindow;

  // Ctrl+Shift+` closes every window (owner, 2026-12-01), floating or
  // docked, after one confirmation that says what would be lost. Running
  // analyses go on in the background (Tasks follows them); everything else
  // closes as it does one by one, without asking again.
  const closeAllWindows = useCallback(async () => {
    // Close all warns about the same lost graphs as closing one by one.
    const open = windowsRef.current;
    if (!open.length) return;
    const running = open.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.SOURCE && token && getActiveTaskForWindow(item.id) && getActiveStream(item.id)).length;
    const unsavedRuns = open.filter((item) => {
      if (item.type !== WORKSPACE_WINDOW_TYPES.SOURCE || !token) return false;
      const latest = getLatestTaskForWindow(item.id);
      return canSaveAsEvidence(latest, can) && isRunGraphAvailable(latest, open) && !isRunGraphKept(latest);
    }).length;
    // Finished runs an account without evidence:create cannot save, whose
    // graph the Service has not kept (2026-12-24, as in handleCloseWindow).
    const lostGraphs = open.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.SOURCE && token
      && losesUnsaveableGraph(getLatestTaskForWindow(item.id), can, open)).length;
    const unsavedAlerts = open.filter((item) => alertCloseWarning(item, open)).length;
    const unsavedEvidence = open.filter((item) => evidenceCloseWarning(item)).length;
    const unsavedConfiguration = open.some((item) => item.type === WORKSPACE_WINDOW_TYPES.CONFIGURATION) && isConfigDirty();
    const changedGraphs = open.filter(isGraphChangedHere).length;
    const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
    const lost = [
      running && `${plural(running, 'running analysis goes', 'running analyses go')} on in the background (follow ${running === 1 ? 'it' : 'them'} in Tasks)`,
      unsavedRuns && `${plural(unsavedRuns, 'finished run', 'finished runs')} not saved as evidence will lose ${unsavedRuns === 1 ? 'its' : 'their'} graph`,
      lostGraphs && `${plural(lostGraphs, 'finished run', 'finished runs')} will lose ${lostGraphs === 1 ? 'its' : 'their'} graph: the Service has not said it keeps ${lostGraphs === 1 ? 'it' : 'them'}, and your account cannot save evidence`,
      unsavedAlerts && `${plural(unsavedAlerts, 'alert window has', 'alert windows have')} adjustments not saved to the STR results`,
      unsavedEvidence && `${plural(unsavedEvidence, 'evidence graph has', 'evidence graphs have')} changes not saved as a version`,
      changedGraphs && `${plural(changedGraphs, 'graph has', 'graphs have')} changes not saved or exported`,
      unsavedConfiguration && 'Configuration has changes that are not saved',
    ].filter(Boolean);
    const ok = await requestConfirmation({
      title: `Close all ${plural(open.length, 'window', 'windows')}?`,
      message: lost.length ? `${lost.join('. ')}.` : 'Nothing open would be lost.',
      confirmText: 'Close all',
      cancelText: 'Keep open',
      icon: lost.length ? 'warning' : 'question',
    });
    if (!ok) return;
    windowsRef.current.forEach((item) => {
      if (item.type === WORKSPACE_WINDOW_TYPES.SOURCE) {
        if (token && getActiveTaskForWindow(item.id) && getActiveStream(item.id)) closeAndKeepRunning(item);
        else closeAndStop(item);
        return;
      }
      if (item.type === WORKSPACE_WINDOW_TYPES.GRAPH) {
        disposeGraphStore(item.id);
        forgetLayoutOwner(item.id);
        forgetGraphState(item.id);
        forgetEvidenceWindow(item.id);
      }
      if (item.type === WORKSPACE_WINDOW_TYPES.CONFIGURATION) clearConfigurationDrafts();
      closeWindow(item.id);
    });
  }, [can, closeAndKeepRunning, closeAndStop, closeWindow, requestConfirmation, token]);
  const closeAllRef = useRef(closeAllWindows);
  closeAllRef.current = closeAllWindows;
  useEffect(() => {
    const onKeyDown = (event) => {
      if (presenting || event.code !== 'Backquote' || !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey || event.repeat) return;
      event.preventDefault();
      closeAllRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presenting]);

  const closePendingSave = () => {
    const targetWindow = pendingSave && windowsRef.current.find((windowItem) => windowItem.id === pendingSave.windowId);
    setPendingSave(null);
    if (targetWindow) closeAndStop(targetWindow);
  };
  const pendingSaveTask = pendingSave ? getTask(pendingSave.taskId) : null;
  const savePending = async (values, options) => {
    const result = await saveRunAsEvidence(apiFetch, pendingSaveTask, values, options);
    if (!result.ok) return result;
    // Asked for a graph and none was kept: the window stays, so the graph
    // can still be looked at.
    if (result.graphLost) {
      setPendingSave(null);
      notify({ title: 'Saved without its graph', message: `${result.message} The Source window was left open.`, level: 'warning', source: pendingSave.windowTitle });
      return result;
    }
    notify({ title: 'Saved as evidence', message: result.message, level: 'success', source: pendingSave.windowTitle });
    closePendingSave();
    return result;
  };

  const resolvePendingClose = (choice) => {
    const pending = pendingClose;
    setPendingClose(null);
    const targetWindow = pending && windowsRef.current.find((windowItem) => windowItem.id === pending.windowId);
    if (!targetWindow || choice === 'cancel') return;
    if (choice === 'keep') closeAndKeepRunning(targetWindow);
    else closeAndStop(targetWindow);
  };

  // The workspace goes away (sign-out, idle timeout): runs are ended with
  // keepalive requests, but the one the Service gave a seat, which goes on
  // (analyst decision 2026-11-25). How they ended is told at the next sign-in.
  // Finished runs' kept sessions are released.
  const ownerRef = React.useRef('');
  // The shared auto-login account signs out without /auth/logout (it would
  // end every visitor's work, Service round 4 §2.3): this browser's own
  // Source window sessions are closed here instead.
  const { authMethod } = useAuth() || {};
  const sharedAccountRef = React.useRef(false);
  sharedAccountRef.current = authMethod === 'auto';
  ownerRef.current = workspaceOwnerKey(user);
  const noteOwner = ownerRef.current;
  // Its text from the Service, for this user (lib/analystNote.js, B-52).
  // View only (the Viewer role): no analyst note (nothing loaded, no button).
  useEffect(() => { if (!viewOnly) loadAnalystNote(noteOwner, latestApiFetch); }, [noteOwner, latestApiFetch, viewOnly]);
  const analystNote = useAnalystNote();
  useEffect(() => {
    const onPageHide = () => {
      // Runs are left to the Service: it stops one without a seat 2 minutes
      // after its owner's last browser is gone, so a reload, or another tab,
      // keeps it (R2-19).
      rememberAwayRuns(ownerRef.current);
      releaseAllTaskSessions({ keepalive: true });
      flushAnalystNote();
      // Source windows are left open on the Service: a reload attaches them
      // again with their work (B-54 round 4, owner 2026-11-30). What no page
      // shows any more is closed after the next load (useSourceWindowSweep).
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      // Signed out: the Service ends this user's runs without a seat.
      rememberAwayRuns(ownerRef.current);
      endAllAbandonedStreams(apiFetchRef.current, { reason: 'workspace_closed', keepalive: true, except: unattendedWindowIds() }).catch(() => null);
      releaseAllTaskSessions({ keepalive: true });
      if (sharedAccountRef.current) {
        windowsRef.current.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.SOURCE && !getActiveStream(item.id)).forEach((item) => {
          releaseSourceSessionRef.current(item, 'signed_out', { keepalive: true });
        });
      }
      forgetActiveStreams();
      clearWorkspaceSessionData();
    };
  }, []);

  // Signed out without unmounting (token cleared): same clean-up.
  const hadTokenRef = React.useRef(Boolean(token));
  useEffect(() => {
    if (hadTokenRef.current && !token) {
      rememberAwayRuns(ownerRef.current);
      endAllAbandonedStreams(apiFetchRef.current, { reason: 'signed_out', keepalive: true, except: unattendedWindowIds() }).catch(() => null);
      forgetActiveStreams();
      releaseAllTaskSessions({ keepalive: true });
      clearWorkspaceSessionData();
    }
    hadTokenRef.current = Boolean(token);
  }, [token]);

  // Each user's window layout (owner, 2026-12-04): docked unless they chose
  // floating, in Preferences or with the launcher's Dock / Float button.
  // Applied once per user; a restored workspace then brings its own.
  const layoutOwnerRef = useRef('');
  const { setOrientation } = workspace;
  useEffect(() => {
    const owner = workspaceOwnerKey(user);
    if (!user || layoutOwnerRef.current === owner) return;
    layoutOwnerRef.current = owner;
    setOrientation(readWindowLayout(owner));
  }, [user, setOrientation]);

  /* ── The last workspace (lib/workspaceCopy.js) ──────────────────────── */
  const { offer: lastWorkspace, answered: lastWorkspaceAnswered, settled: lastWorkspaceSettled } = useWorkspaceCopy({ user, workspace, configuration, mainSessionId });

  // The guided tour (owner, 2026-12-01): on a user's first arrival in this
  // browser, once the restore question is settled; and from Help ▸
  // Take the tour, with the windows minimized out of its way.
  const tourRef = useRef({ can, workspace });
  tourRef.current = { can, workspace };
  const tourOfferedRef = useRef(false);
  useEffect(() => {
    const owner = workspaceOwnerKey(user);
    if (tourOfferedRef.current || !lastWorkspaceSettled || lastWorkspace || !owner || hasSeenWalkthrough(owner)) return undefined;
    if (globalThis.__LINKX_NO_TOUR__) return undefined; // the manual's screenshots
    // Marked offered only when it starts: a re-render that cancels the wait
    // (the user or the offer settling a moment later) must not lose the tour.
    const timer = window.setTimeout(() => {
      if (tourOfferedRef.current) return;
      tourOfferedRef.current = true;
      markWalkthroughSeen(owner);
      startWalkthrough(tourRef.current.can);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [user, lastWorkspaceSettled, lastWorkspace]);
  useEffect(() => subscribeWalkthroughRequests(() => {
    const { can: check, workspace: current } = tourRef.current;
    if (current.windows.some((windowItem) => !windowItem.minimized)) current.toggleMinimizeAll();
    markWalkthroughSeen(workspaceOwnerKey(user));
    window.setTimeout(() => startWalkthrough(check), 350);
  }), [user]);
  // Window tours (2026-12-27): the first time each main window is in front,
  // once its body has loaded, after the workspace tour has been seen and
  // while no offer or other tour is up. Help ▸ Tour this window shows it again.
  const frontWindow = workspace.windows.find((windowItem) => windowItem.id === workspace.activeWindowId) || null;
  const frontId = frontWindow && !frontWindow.minimized ? frontWindow.id : '';
  const frontType = frontId ? frontWindow.type : '';
  useEffect(() => { setTourWindow(frontId ? { id: frontId, type: frontType } : null); }, [frontId, frontType]);
  useEffect(() => () => setTourWindow(null), []);
  const showWindowTour = useCallback((id, type, { whenReady = 20000 } = {}) => {
    let tries = Math.ceil(whenReady / 300);
    let timer = 0;
    const attempt = () => {
      const root = windowRoot(id);
      if (getWalkthrough()) return;
      if (!windowTourReady(type, root)) {
        tries -= 1;
        if (tries > 0) timer = window.setTimeout(attempt, 300);
        return;
      }
      const steps = windowTourSteps(type, root);
      if (!steps.length) return;
      markWindowTourSeen(workspaceOwnerKey(user), type);
      startTourSteps(steps);
    };
    timer = window.setTimeout(attempt, 600);
    return () => window.clearTimeout(timer);
  }, [user]);
  useEffect(() => {
    const owner = workspaceOwnerKey(user);
    if (!frontId || !hasWindowTour(frontType) || !owner || !lastWorkspaceSettled || lastWorkspace) return undefined;
    if (globalThis.__LINKX_NO_TOUR__ || !hasSeenWalkthrough(owner) || hasSeenWindowTour(owner, frontType)) return undefined;
    return showWindowTour(frontId, frontType);
  }, [frontId, frontType, user, lastWorkspaceSettled, lastWorkspace, showWindowTour]);
  useEffect(() => subscribeWindowTourRequests(() => {
    const target = getTourWindow();
    if (target) showWindowTour(target.id, target.type, { whenReady: 3000 });
  }), [showWindowTour]);
  const [restoring, setRestoring] = useState(false);
  // Source windows no page shows any more are closed once the offer is
  // settled (B-54 round 4 §4). Held: this tab's windows, and those of an offer
  // it has not answered yet (other tabs ask before they close anything).
  const lastWorkspaceRef = useRef(lastWorkspace);
  lastWorkspaceRef.current = lastWorkspace;
  useSourceWindowSweep({
    apiFetch,
    mainSessionId,
    enabled: Boolean(token) && lastWorkspaceSettled && !restoring,
    held: () => {
      const offer = lastWorkspaceRef.current;
      return [
        ...windowsRef.current.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.SOURCE).map((item) => item.sourceSessionId),
        ...(offer?.mainSessionId ? offer.windows.filter((item) => item.windowNumber).map((item) => `${item.windowNumber}_${offer.mainSessionId}`) : []),
      ];
    },
  });
  // What will open of the last workspace, for this account now (workspace B
  // gaps 6 and 7, 2026-12-26): the offer shows it, and restoring follows it,
  // so a window that cannot open is said, with its reason, before and after.
  const canOpenOnRestore = useCallback((type) => canUse(can, windowPermission(type))
    && !(viewOnly && !VIEW_ONLY_WINDOW_TYPES.includes(type)), [can, viewOnly]);
  const restorePlan = useMemo(() => (lastWorkspace
    ? planRestore(lastWorkspace, { canOpen: canOpenOnRestore, sessionsAvailable: sessionUsage.available, openWindows: workspace.windows })
    : null), [lastWorkspace, canOpenOnRestore, sessionUsage.available, workspace.windows]);
  const restoreLastWorkspace = async () => {
    if (restoring || !lastWorkspace) return;
    setRestoring(true);
    const plan = restorePlan || planRestore(lastWorkspace, { canOpen: canOpenOnRestore, sessionsAvailable: sessionUsage.available, openWindows: workspace.windows });
    const ready = [];
    // Said as "Graph, Evidence 7 (your account cannot open this window now)".
    const missing = plan.refused.map(({ item, reason }) => `${restoreItemName(item)} (${reason.charAt(0).toLowerCase()}${reason.slice(1).replace(/\.$/, '')})`);
    const gone = [];
    // Attach refused for another reason: opened new, and said so (2026-12-24).
    const refused = [];
    let sessions = sessionUsage.available;
    // Its Source windows belong to this main session: each is attached to the
    // same Source session, with its work (B-54 round 4). Another main session
    // (signed in again, or ended): they open new, as before.
    const attachable = Boolean(mainSessionId) && lastWorkspace.mainSessionId === mainSessionId;
    for (const item of plan.opens) {
      if (item.type === WORKSPACE_WINDOW_TYPES.SOURCE) {
        let attachRefusal = '';
        if (sessions <= 0) {
          missing.push('a Source window (all analysis sessions are in use)');
          continue;
        }
        if (attachable && item.windowNumber) {
          try {
            const attached = await attachSourceWindow(apiFetch, { sessionId: mainSessionId, windowId: item.windowNumber });
            sessions -= 1;
            ready.push({ ...item, backendWindowId: attached.windowId, parentSessionId: attached.parentSessionId, sourceSessionId: attached.sourceSessionId, attachedRun: attached.run });
            continue;
          } catch (error) {
            // Gone (ended, closed, cleaned up): opened new, and said so. Any
            // other refusal (a Service without attach, say): opened new, and
            // said so too, with the Service's reason (2026-12-24).
            if (getServiceRefusalCode(error) === 'source_session_closed') gone.push(item.customTitle || 'a Source window');
            else attachRefusal = getServiceRefusalMessage(error) || 'its session could not be attached';
          }
        }
        try {
          // In order: each takes a session of its own.
          const identity = await openSourceSession(apiFetch, mainSessionId);
          sessions -= 1;
          ready.push({ ...item, sourceState: freshSourceState(item.sourceState), backendWindowId: identity.windowId, parentSessionId: identity.parentSessionId, sourceSessionId: identity.sourceSessionId });
          if (attachRefusal) refused.push(`${item.customTitle || 'a Source window'} (${attachRefusal})`);
        } catch (error) {
          missing.push(`a Source window (${getServiceRefusalMessage(error) || 'its session could not be opened'})`);
        }
      } else {
        const { state, note } = windowOutcome(item, lastWorkspace);
        ready.push(item.type === WORKSPACE_WINDOW_TYPES.GRAPH && state === 'lost'
          ? { ...item, metadata: { ...item.metadata, restoredNote: note } }
          : item);
      }
    }
    // Attached windows show what the Service still holds for them.
    const attachedItems = ready.filter((item) => item.attachedRun);
    const status = attachedItems.length ? await readSessionStatus(apiFetch, mainSessionId).catch(() => null) : null;
    const said = [];
    const restoredWindows = ready.map((item) => {
      if (!item.attachedRun) return item;
      const entry = status?.sourceSessions.find((session) => session.id === item.sourceSessionId) || null;
      const summary = attachedSummary(entry);
      said.push(`${item.customTitle || 'Source window'}${summary ? ` (${summary})` : ''}${item.attachedRun === 'live' && !(entry?.running && entry.taskId) ? ': its analysis is still running, follow it in Tasks' : ''}`);
      const rest = { ...item };
      delete rest.attachedRun;
      return { ...rest, sourceState: attachedSourceState(item.sourceState, entry) };
    });
    workspace.restoreWindows({ ...lastWorkspace, windows: restoredWindows });
    setRestoring(false);
    lastWorkspaceAnswered();
    if (said.length) notify({ title: 'Source windows kept', message: `Back with their work on the Service: ${said.join('; ')}.`, level: 'success', source: 'Workspace' });
    if (gone.length) notify({ title: 'Source window data gone', message: `The Service no longer held ${gone.join(', ')}: opened as new windows with their setup. Connect and build the dataframe again.`, level: 'warning', source: 'Workspace', durationMs: 15000 });
    if (refused.length) notify({ title: 'Source window not reattached', message: `The Service did not reattach ${refused.join('; ')}: opened as new windows with their setup. Connect and build the dataframe again.`, level: 'warning', source: 'Workspace', durationMs: 15000 });
    if (missing.length) notify({ title: 'Workspace restored in part', message: `Not restored: ${missing.join('; ')}.`, level: 'warning', source: 'Workspace' });
  };

  /* ── Leaving with work that would be lost (lib/leaveReasons.js) ─────── */
  const reasonsToStay = () => leaveReasons({
    tasks: getTasksSnapshot().tasks,
    windows: windowsRef.current,
    can,
    noteUnsaved: isAnalystNoteUnsaved(),
    evidenceUnsaved: windowsRef.current.filter((item) => evidenceWindowState(item)?.dirty).length,
    strUnsent: countUnsentAlertResults(),
    configUnsaved: isConfigDirty(),
    // Service evidence saved as versions has its own count above; a graph
    // kept in My graphs and not changed since is not counted.
    graphChanged: (windowId) => isGraphChangedHere(windowsRef.current.find((item) => item.id === windowId)),
  });
  const reasonsRef = useRef(reasonsToStay);
  reasonsRef.current = reasonsToStay;
  useEffect(() => {
    // The browser asks in its own words (reload, tab closed).
    const onBeforeUnload = (event) => {
      if (!reasonsRef.current().length) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);
  const [signOutReasons, setSignOutReasons] = useState(null);
  const requestSignOut = () => {
    const reasons = reasonsToStay();
    if (reasons.length) setSignOutReasons(reasons);
    else onSignOut();
  };

  /* ── Opened from the parent (B-53, auth/launchTicket.js) ─────────────── */
  // The ticket is a pointer (Service answer to B-53 §1): once signed in and
  // the session is ready, it is redeemed with this user's own token, and the
  // record the Service confirms opens: Reports ▸ Service evidence with it
  // selected, and its whole graph in a Graph window (focused when already
  // open). What the user may do there is their own permissions'. Made for
  // another user: kept, to open after signing in as them. Refused while the
  // workspace is locked (423) or for too many attempts (429): kept too, and
  // opened with Try again (the Service does not use it up).
  // A saved version opens as it was saved (its positions and view), so its
  // graph is fetched first, as Reports does; failing that, the window
  // fetches it itself and says why.
  const openLaunchTarget = useCallback(async (target) => {
    openWindow(WORKSPACE_WINDOW_TYPES.REPORTS, {
      title: 'Reports',
      metadata: { reportsTab: 'evidence', reportsSelect: target.id, openSeq: Date.now() },
    });
    const existing = windowsRef.current.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.evidence?.traceId ?? '') === target.traceId);
    if (existing) {
      workspace.focusWindow(existing.id);
      return;
    }
    let graph = getCachedEvidenceGraph(target.traceId);
    if (!graph) {
      graph = await fetchGraph(latestApiFetch, buildEvidencePayload(target.traceId, { id: target.id, externalReferenceId: target.externalReferenceId })).catch(() => null);
      if (graph && !graph.partial && (graph.nodes.length || graph.edges.length)) cacheEvidenceGraph(target.traceId, graph);
    }
    if (windowsRef.current.some((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.evidence?.traceId ?? '') === target.traceId)) return;
    openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {
      title: 'Graph',
      customTitle: `Evidence ${target.externalReferenceId || target.id}`,
      metadata: {
        evidence: { traceId: target.traceId, reportId: target.id, externalReferenceId: target.externalReferenceId, versioned: true },
        ...(graph && !graph.partial ? evidenceOpenMetadata(target.traceId, graph) : {}),
      },
    });
  }, [latestApiFetch, openWindow, workspace]);
  const redeemingRef = useRef(false);
  const redeemPendingLaunch = useCallback(() => {
    const ticket = pendingLaunchTicket();
    if (!ticket || redeemingRef.current) return;
    redeemingRef.current = true;
    const tell = (message, level, action) => notify({ title: 'Opened from the parent', message, level, source: 'Workspace', ...(action ? { action } : {}) });
    redeemLaunchTicket(latestApiFetch, ticket).then(({ target, refused }) => {
      dropLaunchTicket(ticket);
      if (target) openLaunchTarget(target);
      else tell(refused ? 'This evidence is not available to your account.' : 'The link opened nothing this page can show.', 'warning');
    }).catch((error) => {
      if (isWrongLaunchUser(error)) {
        tell(launchFailureMessage(error), 'warning', { label: 'Sign out', onClick: () => requestSignOutRef.current?.() });
        return;
      }
      if (isLaunchTicketKept(error)) {
        tell(launchFailureMessage(error), 'warning', { label: 'Try again', onClick: () => (pendingLaunchTicket() ? redeemPendingLaunchRef.current() : tell('This link has expired. Open it again from where you came.', 'warning')) });
        return;
      }
      dropLaunchTicket(ticket);
      tell(launchFailureMessage(error), 'warning');
    }).finally(() => {
      redeemingRef.current = false;
      // A newer link arrived meanwhile.
      const next = pendingLaunchTicket();
      if (next && next !== ticket) redeemPendingLaunchRef.current();
    });
  }, [latestApiFetch, notify, openLaunchTarget]);
  const redeemPendingLaunchRef = useRef(redeemPendingLaunch);
  redeemPendingLaunchRef.current = redeemPendingLaunch;
  useEffect(() => {
    if (token && mainSessionId) redeemPendingLaunch();
  }, [token, mainSessionId, redeemPendingLaunch]);
  // Opened again in this tab while signed in (only the # changed).
  const signedInRef = useRef(false);
  signedInRef.current = Boolean(token && mainSessionId);
  useEffect(() => {
    const onHash = () => {
      takeLaunchTicket();
      if (signedInRef.current) redeemPendingLaunchRef.current();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Stopped while the sign-in still holds, then signed out.
  const stopRunsAndSignOut = async () => {
    setSignOutReasons(null);
    getTasksSnapshot().tasks.filter((task) => isRunGoing(task)).forEach((task) => finishTask(task.id, TASK_STATUSES.TERMINATED, { message: 'Stopped at sign-out.' }));
    await endAllAbandonedStreams(apiFetch, { reason: 'user_logout' }).catch(() => null);
    onSignOut();
  };
  // Settings → Log out takes the same flow.
  const requestSignOutRef = useRef(requestSignOut);
  requestSignOutRef.current = requestSignOut;
  useEffect(() => onSignOutRequest(() => requestSignOutRef.current()), []);

  const windowWorkspace = useMemo(() => ({
    ...workspace,
    closeWindow: handleCloseWindow,
  }), [workspace, handleCloseWindow]);

  // The canvas notice line: a Source window that could not open, else the
  // session that could not start (in the app's words; its reason is logged).
  const [dismissedSessionError, setDismissedSessionError] = useState('');
  useEffect(() => {
    if (sessionError) log.warn('Session could not be started', { message: sessionError });
  }, [sessionError]);
  const noticeLine = sourceOpenError || (sessionError && sessionError !== dismissedSessionError ? SESSION_START_FAILED : '');

  const handleLauncherAction = async (item) => {
    setSourceOpenError('');
    collapseLauncher();
    if (!canUse(can, item.permission)) {
      notify({ title: 'Permission denied', message: `You need ${permissionText(item.permission)} to use ${item.label.toLowerCase()} windows.`, level: 'warning', source: 'RBAC' });
      return;
    }

    if (item.windowType === WORKSPACE_WINDOW_TYPES.SOURCE) {
      if (!mainSessionId || !token) {
        setSourceOpenError('Session is not ready yet.');
        return;
      }

      // Check the cap before asking the backend for a new source session;
      // openWindow notifies and focuses the latest Source window.
      if (getWindowLimitBlock(workspace.windows, WORKSPACE_WINDOW_TYPES.SOURCE)) {
        workspace.openWindow(item.windowType);
        return;
      }
      // Background streams and quick analyses hold sessions too.
      if (sessionUsage.available <= 0) {
        notify({ title: 'Analysis session limit reached', message: sessionLimitMessage(sessionUsage), level: 'warning', source: 'Workspace' });
        openTask(null);
        return;
      }

      setIsOpeningSource(true);
      try {
        const identity = await openSourceSession(apiFetch, mainSessionId);
        workspace.openWindow(item.windowType, {
          title: item.label,
          backendWindowId: identity.windowId,
          parentSessionId: identity.parentSessionId,
          sourceSessionId: identity.sourceSessionId,
        });
      } catch (error) {
        log.error('Source window could not be opened', { status: error?.status, code: getServiceRefusalCode(error), message: error?.message });
        setSourceOpenError(sourceOpenFailure(error));
      } finally {
        setIsOpeningSource(false);
      }
      return;
    }

    // The right panel keeps the tab the analyst chose (and the last
    // workspace brings it back): opening a window does not change it.
    workspace.openWindow(item.windowType, {
      title: item.label,
    });
  };

  return (
    <main className="workspace_shell">
      <div className="workspace_background_overlay" aria-hidden="true" />
      <NetworkBackground paused={presenting || activeWindowType === WORKSPACE_WINDOW_TYPES.GRAPH} />
      <div className={`workspace_frame${isLauncherExpanded ? ' is-launcher-expanded' : ''}`} inert={presenting || undefined}>
        <aside ref={launcherRef} className="workspace_zone workspace_zone_left" aria-label="Workspace launcher">
          <nav className="workspace_launcher" aria-label="Workspace launcher">
            <div className="workspace_launcher_main">
              <button
                className="workspace_launcher_brand linkx_tooltip_anchor"
                type="button"
                aria-label={isLauncherExpanded ? 'Collapse launcher' : 'Expand launcher'}
                data-tooltip={isLauncherExpanded ? 'Collapse launcher' : 'Expand launcher'}
                aria-expanded={isLauncherExpanded}
                onClick={() => setIsLauncherExpanded((current) => !current)}
              >
                <img src={logoSrc} alt="Linkx logo" />
                <span className="workspace_launcher_brand_label">
                  <span>Linkx</span>
                  <small>Web analyzer</small>
                </span>
              </button>
              {/* The room under the logo gives way first on a short screen,
                  so the foot of the launcher stays in view (owner 2026-12-26). */}
              <span className="workspace_launcher_spacer" aria-hidden="true" />
              {visibleLauncherItems.map((item) => (
                <button
                  key={item.id}
                  className="workspace_launcher_button linkx_tooltip_anchor"
                  type="button"
                  // Greyed while a Source window opens: the tooltip says why
                  // (workspace A gap 2, 2026-12-26).
                  data-tooltip={item.windowType === WORKSPACE_WINDOW_TYPES.SOURCE && isOpeningSource ? 'Opening a Source window…' : item.label}
                  aria-label={item.windowType === WORKSPACE_WINDOW_TYPES.SOURCE && isOpeningSource ? `${item.label}: opening a Source window…` : item.label}
                  aria-busy={item.windowType === WORKSPACE_WINDOW_TYPES.SOURCE && isOpeningSource ? true : undefined}
                  disabled={Boolean(item.disabled || (item.windowType === WORKSPACE_WINDOW_TYPES.SOURCE && isOpeningSource))}
                  onClick={() => handleLauncherAction(item)}
                >
                  <LauncherIcon path={item.path} />
                  <span className="workspace_launcher_label">{item.label}</span>
                  {item.badgeKey && launcherBadges[item.badgeKey] > 0 && (
                    <>
                      <span
                        className={'workspace_launcher_badge_dot is-item is-' + item.badgeKey}
                        role="status"
                        aria-label={`${launcherBadges[item.badgeKey]} ${item.badgeKey === 'tasks' ? 'running' : 'new'} ${item.badgeNoun}${launcherBadges[item.badgeKey] === 1 ? '' : 's'}`}
                      />
                      <span className={'workspace_launcher_count is-' + item.badgeKey} aria-hidden="true">{launcherBadges[item.badgeKey]}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
            <div className="workspace_launcher_bottom">
              {!presenting && workspace.orientation === WORKSPACE_ORIENTATIONS.FLOATING ? (
                <WindowSwitcher
                  workspace={windowWorkspace}
                  iconPaths={windowIconPaths}
                  fallbackIcon={overviewItem.path}
                  renderIcon={(path, className) => <LauncherIcon path={path} className={className} />}
                  onSwitched={collapseLauncher}
                />
              ) : null}
              <NoticeCenter
                owner={workspaceOwnerKey(user)}
                renderIcon={(path) => <LauncherIcon path={path} />}
                onOpened={collapseLauncher}
              />
              {viewOnly ? null : (
                <button
                  className="workspace_launcher_button workspace_launcher_note linkx_tooltip_anchor"
                  type="button"
                  data-tooltip={noteItem.label}
                  aria-label={noteItem.label}
                  aria-pressed={analystNote.open}
                  onClick={() => {
                    toggleAnalystNote();
                    collapseLauncher();
                  }}
                >
                  <LauncherIcon path={noteItem.path} />
                  <span className="workspace_launcher_label">{noteItem.label}</span>
                </button>
              )}
              <button
                className="workspace_launcher_button workspace_launcher_orientation linkx_tooltip_anchor"
                type="button"
                data-tooltip={workspace.orientation === WORKSPACE_ORIENTATIONS.FLOATING ? 'Switch to docked tabs' : 'Switch to floating windows'}
                aria-label={workspace.orientation === WORKSPACE_ORIENTATIONS.FLOATING ? 'Switch to docked tabs' : 'Switch to floating windows'}
                aria-pressed={workspace.orientation === WORKSPACE_ORIENTATIONS.DOCKED}
                onClick={() => {
                  // Remembered as the user's layout, as in Preferences.
                  saveWindowLayout(workspaceOwnerKey(user), workspace.orientation === WORKSPACE_ORIENTATIONS.FLOATING ? WORKSPACE_ORIENTATIONS.DOCKED : WORKSPACE_ORIENTATIONS.FLOATING);
                  workspace.toggleOrientation();
                  collapseLauncher();
                }}
              >
                <LauncherIcon path={orientationItem.path} />
                <span className="workspace_launcher_label">
                  {workspace.orientation === WORKSPACE_ORIENTATIONS.FLOATING ? 'Dock' : 'Float'}
                </span>
              </button>
              <button
                ref={presentationButtonRef}
                className="workspace_launcher_button linkx_tooltip_anchor"
                type="button"
                data-tooltip={presentationItem.label}
                aria-label={presentationItem.label}
                aria-haspopup="dialog"
                onClick={() => {
                  collapseLauncher();
                  startPresentation();
                }}
              >
                <LauncherIcon path={presentationItem.path} />
                <span className="workspace_launcher_label">{presentationItem.label}</span>
              </button>
              <button
                className="workspace_launcher_button workspace_launcher_signout linkx_tooltip_anchor"
              type="button"
              data-tooltip={signOutItem.label}
              aria-label={signOutItem.label}
              onClick={() => {
                collapseLauncher();
                requestSignOut();
              }}
            >
                <LauncherIcon path={signOutItem.path} />
                <span className="workspace_launcher_label">{signOutItem.label}</span>
              </button>
            </div>
          </nav>
        </aside>
        <div className={`workspace_work_area${isRightCollapsed ? ' is-right-collapsed' : ''}`}>
          <section className="workspace_canvas" aria-label="Workspace canvas">
            <div className="workspace_identity" aria-label="Current user">
              <span className="workspace_avatar" aria-hidden="true">{avatarLetter}</span>
              <span>{displayName}</span>
            </div>
            <WorkspaceHome
              covered={workspace.windows.some((windowItem) => !windowItem.minimized)}
              openWindowsCount={workspace.windows.length}
              onOpenWindow={handleOpenWindow}
              onOpenTask={openTask}
              unseenTasks={activeTaskCount}
              unseenReports={unseenBadges.reports}
              nextSourceWindowNumber={workspace.nextSourceWindowId}
              apiFetch={latestApiFetch}
              signedIn={Boolean(token && mainSessionId)}
              releaseOwner={presentationOwner}
              releaseReady={lastWorkspaceSettled && !lastWorkspace && !restoring && !locked && !presenting}
              sessionsFull={sessionUsage.available <= 0 ? sessionLimitMessage(sessionUsage) : ''}
              sessionUsage={sessionUsage}
            />
            <ExternalAccessBanner apiFetch={latestApiFetch} signedIn={Boolean(token && mainSessionId)} />
            {noticeLine ? (
              <div className="workspace_session_notice" role="status">
                <span>{noticeLine}</span>
                {/* Closed by hand too (workspace A gap 4, 2026-12-26). */}
                <button
                  type="button"
                  className="workspace_session_notice_close"
                  aria-label="Close this notice"
                  title="Close this notice"
                  onClick={() => {
                    setSourceOpenError('');
                    if (!sourceOpenError) setDismissedSessionError(sessionError);
                  }}
                >
                  ×
                </button>
              </div>
            ) : null}
            <WindowManager workspace={windowWorkspace} presentationGraphIds={presenting && !locked ? presentationGraphIds : undefined} presenting={presenting} />
            {pendingClose && (
              <CloseAnalysisDialog
                windowTitle={pendingClose.windowTitle}
                taskTitle={pendingClose.taskTitle}
                onKeep={() => resolvePendingClose('keep')}
                onStop={() => resolvePendingClose('stop')}
                onCancel={() => resolvePendingClose('cancel')}
              />
            )}
            {presenting ? null : <Walkthrough />}
            {lastWorkspace && mainSessionId ? (
              <RestoreWorkspaceDialog copy={lastWorkspace} plan={restorePlan} iconPaths={windowIconPaths} busy={restoring} onRestore={restoreLastWorkspace} onFresh={lastWorkspaceAnswered} />
            ) : null}
            {signOutReasons ? (
              <SignOutDialog
                reasons={signOutReasons}
                remembered={isRememberingWorkspace()}
                running={ownUnattendedGoing(getTasksSnapshot().tasks)}
                onStopAndSignOut={stopRunsAndSignOut}
                onSignOut={() => { setSignOutReasons(null); onSignOut(); }}
                onCancel={() => setSignOutReasons(null)}
              />
            ) : null}
            {pendingSaveTask && !pendingSave.saving ? (
              <SaveBeforeCloseDialog
                canSave={pendingSave.canSave !== false}
                windowTitle={pendingSave.windowTitle}
                taskTitle={`${pendingSaveTask.title} #${pendingSaveTask.number}`}
                onSave={() => setPendingSave((current) => ({ ...current, saving: true }))}
                onClose={closePendingSave}
                onCancel={() => setPendingSave(null)}
              />
            ) : null}
            {pendingSaveTask && pendingSave.saving ? createPortal(
              <TaskEvidenceDialog
                initial={{ title: `${pendingSaveTask.title} #${pendingSaveTask.number}`, summary: '', includeGraph: true }}
                taskLabel={`${pendingSaveTask.title} #${pendingSaveTask.number}`}
                graphMissing={runGraphMissingReason(pendingSaveTask, workspace.windows)}
                remark={taskRemark(pendingSaveTask)}
                overScreen
                onSave={savePending}
                onCancel={() => setPendingSave(null)}
              />,
              document.body,
            ) : null}
          </section>
          {viewOnly ? null : <AnalystNote />}
          <RightWorkspace
            displayName={displayName}
            workspace={workspace}
            logoSrc={logoSrc}
            isRightCollapsed={isRightCollapsed}
            onToggleCollapse={toggleRightCollapsed}
          />
        </div>
      </div>
      <WorkspacePresentation
        scope={presentationScope}
        surfaceRef={presentationRef}
        active={presenting && !locked}
        logoSrc={logoSrc}
        windows={workspace.windows}
        iconPaths={windowIconPaths}
        assignments={presentedAssignments}
        owner={presentationOwner}
        domain={presentationDomain}
        onAssign={assignPreview}
        onRestoreBoard={restoreBoard}
        onGraphSourcesChange={setPresentationGraphIds}
        onExit={exitPresentation}
      />
    </main>
  );
}
