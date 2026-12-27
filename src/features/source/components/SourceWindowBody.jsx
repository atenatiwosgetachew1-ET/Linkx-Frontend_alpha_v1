import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { SOURCE_FLOW, SOURCE_FRAME_CLASS } from '../lib/sourceFrame.js';
import { connectionById } from '../lib/sourceConnections.js';
import { formatDomainPillarLabel } from '../../configuration/lib/configModel.js';
import { configurationAccess } from '../../configuration/lib/configAccess.js';
import { SourceSteps } from './SourceSteps.jsx';
import { SourceCapacity } from './SourceNeeds.jsx';

import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { useCan } from '../../../auth/useCan.js';
import { SOURCE_PERMISSIONS } from '../../../auth/permissions.js';
import { isSuccessResponse } from '../../../services/apiClient.js';
import { cancelJob } from '../../../services/jobs.js';
import { getServiceRefusalCode, sanitizeBackendUserMessage } from '../../../services/apiErrors.js';
import { loadSessionConfiguration, switchSessionDomain } from '../../../services/sessionApi.js';
import {
  buildAddressDataframePayload,
  buildArrayDataframePayload,
  buildToolConnectPayload,
  isSavedPasswordRefusal,
  buildClickHouseSourcePayload,
  connectSource,
  connectTool,
  createDataframe,
  disconnectSource,
  disconnectTool,
  formatDataframeFailureMessage,
  isMaskedSecret,
  searchSourceFiles,
  toHybridResultItem,
  toStorageFileItem,
  uploadBatchFiles,
  buildStreamPayload,
  previewDataframeFilter,
  endStreamRequest,
  resolveStreamLogFile,
  startStreamRequest,
  waitForStreamJob,
} from '../../../services/sourceApi.js';
import { useAllowedDomains } from '../../../auth/useAllowedDomains.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import {
  compactValidationErrors,
  sanitizeConnectionValue,
  sanitizeIdentifier,
  sanitizeKafkaTopic,
  sanitizeText,
  validateConnectionValue,
  validateKafkaTopic,
  sanitizeRelationshipName,
} from '../../../utils/inputSecurity.js';
import { useWorkspace, useWorkspaceActions } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { buildSourceAutofillPatch, resolveSourceDefaults } from '../lib/sourceConfig.js';
import {
  brokerUsesDefault,
  canPrepareDataframe,
  canStream,
  connectionKindOf,
  DATAFRAME_ACTION_BACKEND_VALUES,
  DATAFRAME_STATUSES,
  displaySourceMessage,
  displayToolMessage,
  configDefaultsPatch,
  domainDefaultsPatch,
  formatDomainLabel,
  getAccessibleSteps,
  getContinueBlockers,
  getDataframeFlow,
  getWorkflowSteps,
  isInputStep,
  isSourceBusy,
  isSourceReady,
  isStreamActive,
  isToolBusy,
  STORAGE_KINDS,
  usesClickHouse,
  mergeSourceState,
  modeLabels,
  normalizeWindowSessionId,
  resolveBrokerTarget,
  SOURCE_MODES,
  SOURCE_STATUSES,
  sourceStatusFromMessage,
  STALE_DATAFRAME_PATCH,
  STORAGE_SEARCH_RESET_PATCH,
  STREAM_STATUSES,
  TOOL_STATUSES,
  toolStatusFromMessage,
  UPLOAD_STATUSES,
} from '../lib/sourceModel.js';
import { sourceAccess } from '../lib/sourceAccess.js';
import {
  abortSourceRequests,
  getSecret,
  getStagedFiles,
  getActiveJob,
  setActiveJob,
  onSourceRuntimeDispose,
  windowRef,
  setSecret,
  trackRequest,
} from '../lib/sourceRuntime.js';
import {
  appendStreamLog,
  clearStreamLog,
  getStreamLogFile,
  getStreamLogLines,
  peekStreamLogDropped, peekStreamLogLines,
  plugStreamLog,
  subscribeStreamLog,
  unplugStreamLog,
} from '../lib/streamLogs.js';
import { endAbandonedStream, markStreamActive, markStreamEnded, setActiveStreamLogFile } from '../lib/activeStreams.js';
import UnattendedSwitch from '../../tasks/components/UnattendedSwitch.jsx';
import { watchStreamTask } from '../lib/backgroundStreams.js';
import { markGraphSessionTerminated } from '../../graph/lib/graphStatus.js';
import {
  TASK_ORIGINS,
  TASK_STATUSES,
  createTask,
  finishTask,
  freezeWindowTaskLogs,
  getTask,
  isTaskActive,
  markTaskRunning,
  requestTaskFocus,
  setTaskHandlers,
  updateTask,
  linkServerTask,
  onTaskEnded,
  rowsFinished,
} from '../../tasks/lib/taskRegistry.js';
import { ModeChooser } from './ModeChooser.jsx';
import SourceGraphLink from './SourceGraphLink.jsx';
import { SessionBadge, SourceWindowHeading, WorkflowTimeline } from './sourceUi.jsx';
import { WorkflowBody } from './steps/WorkflowBody.jsx';
import DataframeFilterDialog from './DataframeFilterDialog.jsx';
import DataframeMappingDialog from './DataframeMappingDialog.jsx';
import { MAPPING_PERMISSION, mappingRefusalText, readMappingRefusal } from '../lib/dataframeMapping.js';
import { fetchDomainSection } from '../../../services/domainConfigApi.js';
import { columnsInUse, describeFilterPayload, filterPayload, filterProblems } from '../lib/dataframeFilter.js';
import { createLogger } from '../../../shared/logger.js';
import { t } from '../../../shared/i18n/index.js';

const log = createLogger('source');

// A job sent to the Service: a dataframe being created, a run (queued, running
// or ending), or a finished run still shown. Back, or a new input, makes the window ready for the next one.
// A batch window that holds a ready dataframe (on the Dataframe or Stream
// step) keeps the connection and configuration it was made with: a domain
// change waits until the analyst goes back to the input step. The Service
// keeps the dataframe across a switch and runs it only under its own domain
// (2026-11-25, Q1/Q19; owner 2026-12-24: no reconnect while it is held).
const holdsDataframe = (key, state) => key === 'batch' && Boolean(state)
  && state.dataframeStatus === DATAFRAME_STATUSES.READY && ['dataframe', 'stream'].includes(state.step);
const hasSentJob = (state) => Boolean(state) && (isStreamActive(state) || state.streamStatus === STREAM_STATUSES.TERMINATING || state.dataframeStatus === DATAFRAME_STATUSES.CREATING
  || (state.step === 'stream' && [STREAM_STATUSES.COMPLETED, STREAM_STATUSES.TERMINATED].includes(state.streamStatus)));

// The Service's word that the session holding a dataframe is gone, and the
// dataframe with it (2026-12-24): only then does a failed remake drop it.
const DATAFRAME_GONE_CODES = new Set(['source_session_closed', 'session_ended']);
const dataframeGone = (failure) => DATAFRAME_GONE_CODES.has(getServiceRefusalCode(failure));

export default function SourceWindowBody({ windowItem }) {
  const workspace = useWorkspaceActions();
  // On top: the window the user is looking at. A connected window behind
  // others reconnects after a domain switch only once it comes on top
  // (owner, 2026-12-24), so nothing changes out of sight.
  const { activeWindowId } = useWorkspace();
  const isOnTop = activeWindowId === windowItem.id && !windowItem.minimized;
  const { notify, requestConfirmation } = useNotifications();
  const { apiFetch, configuration, setConfiguration, mainSessionId, socket } = useSession();
  // Live stream log (runtime store, not window state; see streamLogs.js).
  const streamLogLines = useSyncExternalStore(
    (listener) => subscribeStreamLog(windowItem.id, listener),
    () => getStreamLogLines(windowItem.id),
  );
  const can = useCan();
  // What this account may do here (lib/sourceAccess.js): the start page offers
  // only paths it can finish; actions it may not take are withheld below.
  const access = sourceAccess(can);
  // Open configuration / Save in Configuration: offered only to an account
  // that may open (config:read) / save (configurationAccess canWrite) the
  // Configuration window, the workspace's own rule (2026-12-24).
  const configAccess = configurationAccess(can);
  const [validationMessage, setValidationMessage] = useState('');
  // Dataframe ▸ Filter dataframe… open (analyst decision 2026-11-19).
  const [filterOpen, setFilterOpen] = useState(false);
  // The fields the domain's rules read (its required fields, config:read), as
  // asked when Filter opens: a Link Analysis run needs them (2026-12-24).
  const [ruleFields, setRuleFields] = useState({ domain: '', groups: [] });
  // Map columns (B-41): the popup, why the last one was refused, and which
  // fields the domain requires (to mark them).
  const [mappingOpen, setMappingOpen] = useState(false);
  const [mappingMessage, setMappingMessage] = useState('');
  const [requiredFields, setRequiredFields] = useState([]);
  // The last domain fields asked for: an earlier answer does not overwrite it.
  const mappingRequestRef = useRef(0);
  const [toolValidationMessage, setToolValidationMessage] = useState('');
  // Production's per-action RBAC (getWindowActionPermission + requirePermission):
  // the action is refused with a "Permission denied" notice and an inline
  // reason. UI gating only; the backend enforces the same permissions.
  const requirePermission = (permission, actionName, { setMessage = setValidationMessage } = {}) => {
    if (can(permission)) return true;
    const message = `You need ${permission} to ${actionName}.`;
    setMessage(message);
    notify({ title: 'Permission denied', message, level: 'warning', source: 'RBAC' });
    return false;
  };
  // Memoised so derived values (accessible steps, defaults merge) only
  // recompute when this window's state actually changes.
  const sourceState = useMemo(() => mergeSourceState(windowItem.sourceState), [windowItem.sourceState]);
  const allowedDomains = useAllowedDomains();
  const sourceDefaults = useMemo(() => {
    const defaults = resolveSourceDefaults(configuration);
    return allowedDomains ? { ...defaults, domains: defaults.domains.filter(({ key }) => key === defaults.domain || allowedDomains.includes(key)) } : defaults;
  }, [configuration, allowedDomains]);
  const hasConfiguration = Boolean(configuration && Object.keys(configuration).length);
  const activeMode = sourceState.mode;
  const modeKey = activeMode === SOURCE_MODES.REALTIME ? 'realtime' : 'batch';
  const modeState = sourceState[modeKey];
  const isChoosing = activeMode === SOURCE_MODES.CHOOSE;
  const accessibleSteps = useMemo(() => getAccessibleSteps(activeMode, modeState), [activeMode, modeState]);

  // Async flows (upload -> tool -> create_DF) patch state across awaits, so
  // updates build on the latest written state rather than this render's copy.
  // Per-window (not per-component) ref: see windowRef in sourceRuntime.js.
  const sourceStateRef = windowRef(windowItem.id, 'sourceState');
  sourceStateRef.current = sourceState;

  const updateSourceState = (nextSourceState) => {
    sourceStateRef.current = nextSourceState;
    workspace.updateWindowMetadata(windowItem.id, { sourceState: nextSourceState });
  };

  const patchModeState = (patch, key = modeKey) => {
    const current = sourceStateRef.current;
    updateSourceState({
      ...current,
      [key]: {
        ...current[key],
        ...patch,
      },
    });
  };

  // Prefill connection fields from the session configuration once per window
  // (or as soon as /init delivers it). Analyst-typed values are never replaced.
  const windowId = windowItem.id;
  const rawSourceState = windowItem.sourceState;
  const { updateWindowMetadata } = workspace;
  useEffect(() => {
    if (!hasConfiguration) return;
    const current = mergeSourceState(sourceStateRef.current || rawSourceState);
    if (current.autofillApplied) return;
    const next = {
      ...current,
      autofillApplied: true,
      batch: { ...current.batch, ...buildSourceAutofillPatch(sourceDefaults, current.batch) },
      realtime: { ...current.realtime, ...buildSourceAutofillPatch(sourceDefaults, current.realtime) },
    };
    // Same path as updateSourceState: keep the ref in step so a patch that
    // lands before the next render builds on the autofilled state.
    sourceStateRef.current = next;
    updateWindowMetadata(windowId, { sourceState: next });
  }, [hasConfiguration, rawSourceState, sourceDefaults, sourceStateRef, updateWindowMetadata, windowId]);

  // Closes a backend connection that no longer matches the selected input
  // (e.g. storage -> upload). Runs in the background; the UI is reset first.
  // Resolves { ok, message, aborted }: a refusal is told, not hidden
  // (2026-12-24; it used to be dropped and "disconnected" shown anyway).
  const releaseConnection = async (key, previous) => {
    const mode = key === 'realtime' ? SOURCE_MODES.REALTIME : SOURCE_MODES.BATCH;
    const tracked = trackRequest(windowItem.id);
    try {
      let tool = { ok: true };
      let source = { ok: true };
      if (previous.toolStatus === TOOL_STATUSES.CONNECTED) {
        tool = await disconnectTool(apiFetch, buildToolDisconnectPayload(), { signal: tracked.signal });
      }
      if (previous.sourceStatus === SOURCE_STATUSES.CONNECTED) {
        source = await disconnectSource(apiFetch, buildSourcePayload(previous, sourceDefaults, mode), { signal: tracked.signal });
      }
      if (tracked.signal.aborted) return { ok: false, aborted: true, message: '' };
      const failed = [source, tool].find((result) => !result?.ok);
      return failed ? { ok: false, message: failed.message || '' } : { ok: true, message: '' };
    } finally {
      tracked.release();
    }
  };

  // The previous connection's close, told once it is answered.
  const tellRelease = (result, label, closedMessage) => {
    if (result.aborted) return;
    notify(result.ok
      ? { title: `${label} disconnected`, message: closedMessage, level: 'info', source: windowItem.title }
      : { title: `${label} disconnect failed`, message: `The previous connection could not be closed on the Service${result.message ? ': ' + result.message : '.'}`, level: 'warning', source: windowItem.title });
  };

  // Without source:disconnect a live connection is never closed for another
  // input (2026-12-24): the window keeps it, and the inputs that would need it
  // closed are greyed on the start page with this reason.
  const NO_DISCONNECT_INPUT = 'Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input.';
  const connectionLock = access.canDisconnect ? null : (connectionType) => {
    const previous = sourceState.batch || {};
    if (previous.sourceStatus !== SOURCE_STATUSES.CONNECTED || previous.selectedConnectionType === connectionType) return '';
    const previousKind = previous.connectedKind || connectionKindOf(previous);
    const nextKind = connectionKindOf({ selectedConnectionType: connectionType, storageKind: previous.storageKind });
    return previousKind !== nextKind ? NO_DISCONNECT_INPUT : '';
  };

  const selectMode = (mode, connectionType = '') => {
    setValidationMessage('');
    setToolValidationMessage('');
    const addressTypePatch = ['broker', 'storage'].includes(connectionType)
      ? { sourceAddressType: connectionType }
      : connectionType === 'search'
        ? { sourceAddressType: 'storage' }
        : {};
    const nextModeKey = mode === SOURCE_MODES.REALTIME ? 'realtime' : 'batch';
    const current = sourceStateRef.current;
    const previous = current[nextModeKey];
    const typeChanged = previous.selectedConnectionType !== connectionType;
    const nextKind = connectionKindOf({ selectedConnectionType: connectionType, storageKind: previous.storageKind });
    const previousKind = previous.connectedKind || connectionKindOf(previous);
    const hasLiveConnection = previous.sourceStatus === SOURCE_STATUSES.CONNECTED;
    // A live connection (or an upload) only carries over to an input that
    // uses the same backend connection; otherwise it is closed and reset.
    const mustRelease = mode === SOURCE_MODES.BATCH && typeChanged && (
      (hasLiveConnection && previousKind !== nextKind) ||
      (previous.sourceStatus === SOURCE_STATUSES.UPLOADED && nextKind !== 'upload')
    );
    // Never closed by an account that may not disconnect (the start page
    // greys such inputs): the connection is kept.
    if (mustRelease && hasLiveConnection && !access.canDisconnect) return;
    const resetPatch = mustRelease
      ? {
        sourceStatus: SOURCE_STATUSES.IDLE,
        sourceMessage: displaySourceMessage(SOURCE_STATUSES.IDLE),
        connectedKind: '',
        toolStatus: TOOL_STATUSES.IDLE,
        toolMessage: displayToolMessage(TOOL_STATUSES.IDLE),
        ...STORAGE_SEARCH_RESET_PATCH,
      }
      : {};

    updateSourceState({
      ...current,
      mode,
      [nextModeKey]: {
        ...previous,
        step: mode === SOURCE_MODES.REALTIME ? 'connect' : 'upload',
        selectedConnectionType: connectionType,
        // A dataframe belongs to the input it was built from.
        ...(typeChanged ? STALE_DATAFRAME_PATCH : {}),
        ...resetPatch,
        ...addressTypePatch,
      },
    });

    if (mustRelease && hasLiveConnection) {
      const label = previousKind === 'clickhouse' ? 'ClickHouse' : previousKind === 'storage' ? 'Storage' : 'Broker';
      releaseConnection(nextModeKey, previous)
        .then((result) => tellRelease(result, label, 'The previous connection was closed because a different input type was selected.'));
    }
  };

  // The Storage page's HDFS / ClickHouse choice (Service 2026-12-04: one
  // storage per session, the last connected wins). A live connection to the
  // other storage is closed first, and its search and picks go with it; the
  // Neo4j connection stays. Never while a job of this window is out.
  const selectStorageKind = (kind) => {
    if (!Object.values(STORAGE_KINDS).includes(kind)) return;
    const current = sourceStateRef.current;
    const previous = current.batch || {};
    const previousKind = usesClickHouse(previous) ? STORAGE_KINDS.CLICKHOUSE : STORAGE_KINDS.HDFS;
    if (kind === previousKind || isSourceBusy(previous) || hasSentJob(previous)) return;
    const wasConnected = previous.sourceStatus === SOURCE_STATUSES.CONNECTED;
    // Not closed by an account that may not disconnect (the choice is greyed
    // with the reason on the Storage page).
    if (wasConnected && !access.canDisconnect) return;
    setValidationMessage('');
    updateSourceState({
      ...current,
      batch: {
        ...previous,
        storageKind: kind,
        ...STALE_DATAFRAME_PATCH,
        ...STORAGE_SEARCH_RESET_PATCH,
        ...(wasConnected ? { sourceStatus: SOURCE_STATUSES.IDLE, sourceMessage: displaySourceMessage(SOURCE_STATUSES.IDLE), connectedKind: '' } : {}),
        // ClickHouse is connected by the analyst: its form opens to take the address.
        ...(kind === STORAGE_KINDS.CLICKHOUSE ? { storageToolbarCollapsed: false } : {}),
      },
    });
    if (!wasConnected) return;
    const tracked = trackRequest(windowItem.id);
    disconnectSource(apiFetch, buildSourcePayload(previous, sourceDefaults, SOURCE_MODES.BATCH), { signal: tracked.signal })
      .then((result) => ({ ok: Boolean(result?.ok), message: result?.message || '', aborted: tracked.signal.aborted }))
      .finally(() => tracked.release())
      .then((result) => tellRelease(
        result,
        previousKind === STORAGE_KINDS.CLICKHOUSE ? 'ClickHouse' : 'Storage',
        `The ${previousKind === STORAGE_KINDS.CLICKHOUSE ? 'ClickHouse' : 'HDFS'} connection was closed because ${kind === STORAGE_KINDS.CLICKHOUSE ? 'ClickHouse' : 'HDFS'} was chosen.`,
      ));
  };

  const copySessionId = async (sessionId) => {
    if (!sessionId) return;
    try {
      await navigator.clipboard.writeText(sessionId);
      notify({
        title: 'Session copied',
        message: 'The source session id was copied to the clipboard.',
        level: 'success',
        source: windowItem.title,
      });
    } catch (error) {
      log.error('Session id copy failed', { name: error?.name });
      notify({
        title: 'Copy failed',
        message: 'The session id could not be copied from this browser context.',
        level: 'warning',
        source: windowItem.title,
      });
    }
  };

  const openConfigurationWindow = () => {
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION, {
      customTitle: 'Source defaults',
    });
  };

  // The same window, on the tab that holds what a connection misses.
  const openConnectionSettings = (tab = 'connections') => {
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION, {
      customTitle: 'Source defaults',
      metadata: { configurationUi: { activeTab: tab }, configurationRequest: { tab, seq: Date.now() } },
    });
  };

  const openLibrariesWindow = () => {
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.LIBRARIES, {
      customTitle: 'Rules library',
      metadata: { librariesUi: { activeTab: 'rules' }, librariesRequest: { tab: 'rules', seq: Date.now() } },
    });
  };

  // Back to the chooser; it reopens on the input this window was using so a
  // plain Continue never switches (and disconnects) the input by accident.
  const changeInputSelection = () => {
    setValidationMessage('');
    const current = sourceStateRef.current;
    updateSourceState({
      ...current,
      lastMode: current.mode === SOURCE_MODES.CHOOSE ? current.lastMode : current.mode,
      mode: SOURCE_MODES.CHOOSE,
    });
  };

  const workflowSteps = getWorkflowSteps(activeMode, modeState);
  const activeStepIndex = workflowSteps.findIndex((step) => step.id === modeState.step);
  const activeWorkflowStep = activeStepIndex >= 0 ? workflowSteps[activeStepIndex] : workflowSteps[0];
  const previousStep = activeStepIndex > 0 ? workflowSteps[activeStepIndex - 1] : null;
  const nextStep = activeStepIndex >= 0 && activeStepIndex < workflowSteps.length - 1 ? workflowSteps[activeStepIndex + 1] : null;
  const isPreparing = Boolean(modeState.preparing);
  // Branded overlay for long-running actions: upload, tool connect, create_DF
  // (Continue pipeline) and source/tool connect or disconnect.
  const busyLabel = modeState.preparing
    || (isSourceBusy(modeState) ? displaySourceMessage(modeState.sourceStatus) : '')
    || (isToolBusy(modeState) ? displayToolMessage(modeState.toolStatus) : '');
  // On the input step Continue runs upload/tool/create_DF unless a dataframe
  // for this input already exists (then it simply moves on).
  // A dataframe is of the domain it was made under: kept across a domain
  // switch, and analysed only under its own (Service answer 2026-11-25, Q1).
  const otherDomainOf = (state) => (state.dataframeStatus === DATAFRAME_STATUSES.READY && state.dataframeDomain && sourceDefaults.domain && state.dataframeDomain !== sourceDefaults.domain ? state.dataframeDomain : '');
  const mappingNow = JSON.stringify(configuration?.column_mapping ?? null);
  const dataframeNoticeOf = (state) => {
    const other = otherDomainOf(state);
    if (other) return `This dataframe was made under ${formatDomainLabel(other)}; the session is on ${formatDomainLabel(sourceDefaults.domain)}. Switch back to analyse it, or go back and create it again.`;
    if (state.dataframeStatus === DATAFRAME_STATUSES.READY && state.dataframeMapping && state.dataframeMapping !== mappingNow) return 'The column mapping has changed since this dataframe was made. Go back and create it again to use the new one.';
    return '';
  };
  const runsDataframePipeline = isInputStep(modeState)
    && (modeState.dataframeStatus !== DATAFRAME_STATUSES.READY || Boolean(dataframeNoticeOf(modeState)));
  // On the Dataframe step the run's action must be complete too: after a
  // finished run the Stream step stays reachable, so reachability alone left
  // Analyze enabled and silent (B-D2, 2026-12-24).
  const canContinueWorkflow = runsDataframePipeline
    ? canPrepareDataframe(activeMode, modeState) && !isPreparing
    : Boolean(nextStep && accessibleSteps.has(nextStep.id)) && (modeState.step !== 'dataframe' || canStream(modeState));
  const continueBlockers = nextStep && !canContinueWorkflow && !isPreparing ? getContinueBlockers(activeMode, modeState) : [];
  const continueBlockedHint = continueBlockers.length ? 'To continue: ' + continueBlockers.join(' · ') : '';
  // The footer says when this window still holds a dataframe of the previous
  // domain (owner, 2026-12-24); the full notice is its tooltip.
  const keptDomain = ['dataframe', 'stream'].includes(modeState.step) && !isStreamActive(modeState) ? otherDomainOf(modeState) : '';
  const workflowFooterMessage = activeMode === SOURCE_MODES.BATCH && modeState.step === 'upload'
    ? modeState.selectedConnectionType === 'storage'
      ? (usesClickHouse(modeState) ? 'Selected ClickHouse tables will be used to create the dataframe.' : 'Selected storage files will be used to create the dataframe.')
      : modeState.selectedConnectionType === 'search'
        ? 'Selected search results will be used to create the dataframe.'
        : modeState.selectedConnectionType === 'broker'
        ? 'The connected broker will be used to create the dataframe.'
        : 'Selected files will be used to create the dataframe.'
    : nextStep
      ? 'Continue to the next source workflow step.'
      : 'This source workflow is ready for the next integration.';
  const streamActionLabels = {
    'Store data': 'Store data',
    'Source / Target Mapping': 'Map network',
    'Link Analysis': 'Analyze',
  };
  const runActionLabel = streamActionLabels[modeState.dataframeAction] || 'Analyze';
  const isDataframeStep = modeState.step === 'dataframe';
  const isStreamStep = modeState.step === 'stream';
  const isStreamRunning = isStreamActive(modeState);
  const isStreamTerminating = modeState.streamStatus === STREAM_STATUSES.TERMINATING;
  const isStopUnconfirmed = modeState.streamStatus === STREAM_STATUSES.STOP_UNCONFIRMED;
  // Once a run exists (live or terminated) the primary button leads to the
  // results; while live the left button becomes Terminate instead of Back.
  const isStreamDone = [STREAM_STATUSES.TERMINATED, STREAM_STATUSES.COMPLETED].includes(modeState.streamStatus);
  const hasStreamRun = isStreamStep && (isStreamRunning || isStreamTerminating || isStreamDone);
  // Restart (owner, 2026-12-01): a terminated stream runs again from the stream
  // page, on the dataframe still on screen; the same checks as Back ▸ Analyze.
  const isStreamTerminated = isStreamStep && modeState.streamStatus === STREAM_STATUSES.TERMINATED;
  const restartBlockedHint = !isStreamTerminated ? ''
    : !access.canRun ? 'Your account cannot run analyses.'
      : modeState.dataframeStatus !== DATAFRAME_STATUSES.READY ? 'The dataframe is no longer valid: go back to make it again.'
        // Another domain, or a column mapping changed since it was made.
        : dataframeNoticeOf(modeState) ? dataframeNoticeOf(modeState)
          : !canStream(modeState) ? 'Go back to choose what the run does.'
            : '';
  const continueButtonLabel = isPreparing
    ? modeState.preparing
    : isStreamStep
      ? (hasStreamRun ? 'Show task' : runActionLabel)
      : isDataframeStep ? runActionLabel : 'Continue';
  // Also off without the permission the step needs (analysis:run to analyse,
  // batch:upload for a dataframe): the start page already keeps such paths out.
  // Whenever it is off, its tooltip says why (2026-12-24). A dataframe made
  // under another domain or before the column mapping changed is not run
  // (the Service would refuse it with configuration_changed).
  const runBlockedHint = !access.canQuery ? 'Your account cannot prepare dataframes.'
    : !access.canRun ? 'Your account cannot run analyses.'
      : modeState.dataframeStatus !== DATAFRAME_STATUSES.READY ? 'The dataframe is no longer valid: go back to make it again.'
        : dataframeNoticeOf(modeState)
          || (!canStream(modeState) ? (isStreamStep ? 'Go back to choose what the run does.' : continueBlockedHint || 'Choose what the run does.') : '');
  const primaryBlockedHint = isPreparing || hasStreamRun ? ''
    : isStreamStep || isDataframeStep ? runBlockedHint
      : !access.canQuery ? 'Your account cannot prepare dataframes.'
        : !canContinueWorkflow ? continueBlockedHint
          : '';
  const primaryActionDisabled = isPreparing || (isStreamStep
    ? !hasStreamRun && Boolean(primaryBlockedHint)
    : !canContinueWorkflow || Boolean(primaryBlockedHint));
  const footerMessage = isStreamStep
    ? modeState.streamStatus === STREAM_STATUSES.STARTING
      ? 'The ingestion job is queued on the Service. The live log appears once it starts.'
      : modeState.streamStatus === STREAM_STATUSES.RUNNING
        ? 'Streaming in progress. Show the results or terminate the ingestion.'
        : isStopUnconfirmed
          ? 'Stop not confirmed: the run may still be going. Check it in Tasks.'
        : isStreamTerminating
          ? 'Terminating the stream…'
          : modeState.streamStatus === STREAM_STATUSES.COMPLETED
            ? 'Ingestion completed. Show the results, download the log, or go back to run it again.'
            : modeState.streamStatus === STREAM_STATUSES.TERMINATED
              ? 'Streaming was terminated. Restart it, download the log, show the results, or go back to change it.'
            : modeState.streamStatus === STREAM_STATUSES.FAILED
              ? 'The stream could not start. Check the details in the log and try again.'
              : 'Ready to start. Run the analysis to begin streaming.'
    // The Dataframe step names the button it offers (2026-12-24).
    : isDataframeStep
      ? `Choose what the run does, then press ${runActionLabel} to start it.`
      : workflowFooterMessage;

  // Broker target: with the flow page, the configured one behind "Use
  // Default" or the typed one; with the earlier page, what its fields hold.
  // While connected: what it connected to, whatever the defaults are now (the
  // dataframe is read from it, and it is what is disconnected).
  const brokerTarget = (state = modeState, defaults = sourceDefaults) => (state.sourceStatus === SOURCE_STATUSES.CONNECTED && state.connectedTarget?.addressType === state.sourceAddressType
    ? state.connectedTarget
    : resolvedBrokerTarget(state, defaults));
  const resolvedBrokerTarget = (state, defaults) => (SOURCE_FLOW
    ? resolveBrokerTarget(state, defaults)
    : { address: state.brokerAddress || '', topic: state.topic || '' });
  const brokerLabel = () => (SOURCE_FLOW && brokerUsesDefault(modeState, sourceDefaults)
    ? '(default)'
    : `${modeState.brokerAddress || ''}${modeState.topic ? ' / ' + modeState.topic : ''}`);

  const describeStreamInput = () => {
    if (activeMode === SOURCE_MODES.REALTIME) {
      return `Realtime ${modeState.sourceAddressType || 'broker'} ${brokerLabel()}`.trim();
    }
    if (modeState.selectedConnectionType === 'storage') {
      const files = (modeState.selectedStorageFiles || []).map((file) => file.name);
      return 'Batch storage: ' + files.length + (files.length === 1 ? ' file' : ' files') + (files.length ? ' (' + files.join(', ') + ')' : '');
    }
    if (modeState.selectedConnectionType === 'search') return 'Batch search results: ' + (modeState.selectedSearchFiles || []).length + ' selected';
    if (modeState.selectedConnectionType === 'broker') return `Batch broker ${brokerLabel()}`.trim();
    const files = modeState.selectedFiles || [];
    return 'Batch upload: ' + files.length + (files.length === 1 ? ' file' : ' files') + (files.length ? ' (' + files.join(', ') + ')' : '');
  };

  const describeStreamAction = () => {
    if (modeState.dataframeAction === 'Link Analysis') return 'Link Analysis with rule "' + modeState.rule + '"';
    if (modeState.dataframeAction === 'Source / Target Mapping') {
      return `Source / Target Mapping ${modeState.sourceColumn} -> ${modeState.targetColumn}${modeState.relationship ? ' [' + modeState.relationship + ']' : ''}`;
    }
    return modeState.dataframeAction || 'No action';
  };

  // Production stream flow: POST /live_batch_files {id:'stream'}; the reply
  // (or the queued ingestion job) names the log file, which is followed over
  // the socket (log_stream_plug / stream_logs). Terminate sends end_session.
  const streamJobRef = windowRef(windowItem.id, 'streamJob'); // { controller, terminateRequested }
  // The mode ('batch') whose ready dataframe Map columns is making again, ''
  // otherwise: a cancel then keeps the dataframe (2026-12-24).
  const dataframeRemakeRef = windowRef(windowItem.id, 'dataframeRemake', '');
  // The Tasks window record of this window's latest run (taskRegistry.js).
  const streamTaskRef = windowRef(windowItem.id, 'streamTaskId');
  const terminateStreamRef = windowRef(windowItem.id, 'terminateStream');

  // The live state follows the backend log: the first backend line means the
  // ingestion is actually running; its "Injection finished" line means the
  // rows are in, and the run's end is the Service's to say (rowsFinished).
  useEffect(() => {
    if (modeState.step !== 'stream') return;
    const status = modeState.streamStatus;
    if (status !== STREAM_STATUSES.STARTING && status !== STREAM_STATUSES.RUNNING) return;
    const backendLines = streamLogLines.filter((line) => line.source === 'backend');
    if (!backendLines.length) return;
    if (backendLines.some((line) => /Injection finished for action/i.test(line.message))) {
      if (rowsFinished(streamTaskRef.current)) completeStream(modeKey);
      else if (status === STREAM_STATUSES.STARTING) patchModeState({ streamStatus: STREAM_STATUSES.RUNNING }, modeKey);
      return;
    }
    markTaskRunning(streamTaskRef.current);
    if (status === STREAM_STATUSES.STARTING) patchModeState({ streamStatus: STREAM_STATUSES.RUNNING }, modeKey);
    // Handlers are recreated each render; only the log/status drive this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamLogLines, modeState.streamStatus, modeState.step, modeKey]);

  // The run ended elsewhere (the Service's task_updated, Tasks): this window
  // follows, also when it was not mounted at that moment.
  const followTaskEndRef = useRef(() => {});
  followTaskEndRef.current = () => {
    const task = getTask(streamTaskRef.current);
    if (!task || isTaskActive(task)) return;
    ['batch', 'realtime'].forEach((key) => {
      if (!isStreamActive(sourceStateRef.current[key] || {}) || sourceStateRef.current[key].preparing) return;
      if (task.status === TASK_STATUSES.COMPLETED) {
        completeStream(key);
        return;
      }
      const failed = task.status === TASK_STATUSES.FAILED;
      markStreamEnded(windowItem.id);
      appendStreamLog(windowItem.id, task.message || (failed ? 'The run failed on the Service.' : 'The run was stopped on the Service.'), failed ? 'error' : 'warn');
      patchModeState({ streamStatus: failed ? STREAM_STATUSES.FAILED : STREAM_STATUSES.TERMINATED, streamLogFile: '', preparing: '' }, key);
      notify({ title: failed ? 'Run failed' : 'Run stopped', message: task.message || (failed ? 'The run failed on the Service.' : 'The run was stopped on the Service.'), level: failed ? 'error' : 'warning', source: windowItem.title });
    });
  };
  useEffect(() => {
    followTaskEndRef.current();
    return onTaskEnded((task) => {
      if (task.id === streamTaskRef.current) followTaskEndRef.current();
    });
  }, [streamTaskRef]);
  // It may have ended while the start was still being answered.
  useEffect(() => { followTaskEndRef.current(); }, [modeState.streamStatus, modeState.preparing]);

  const failStream = (key, message) => {
    markStreamEnded(windowItem.id);
    unplugStreamLog(windowItem.id);
    appendStreamLog(windowItem.id, message, 'error');
    patchModeState({ streamStatus: STREAM_STATUSES.FAILED, streamLogFile: '', preparing: '' }, key);
    finishTask(streamTaskRef.current, TASK_STATUSES.FAILED, { message });
    notify({ title: 'Streaming could not start', message, level: 'error', source: windowItem.title });
  };

  // Ingestion finished (job resolved, or the backend logged its end line).
  const completeStream = (key) => {
    const state = sourceStateRef.current[key];
    if (state?.streamStatus === STREAM_STATUSES.COMPLETED || state?.streamStatus === STREAM_STATUSES.TERMINATED) return;
    markStreamEnded(windowItem.id);
    const completionMessages = {
      'Link Analysis': 'Analysis complete',
      'Source / Target Mapping': 'Mapping complete',
      'Store data': 'Data Store completed',
    };
    appendStreamLog(windowItem.id, completionMessages[state?.dataframeAction] || 'Ingestion completed.');
    patchModeState({ streamStatus: STREAM_STATUSES.COMPLETED, preparing: '' }, key);
    finishTask(streamTaskRef.current, TASK_STATUSES.COMPLETED);
  };

  const followStreamLog = (key, logFile, status) => {
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    plugStreamLog(windowItem.id, { socket, sessionId: sourceSessionId, filename: logFile });
    setActiveStreamLogFile(windowItem.id, logFile);
    updateTask(streamTaskRef.current, { logFile });
    patchModeState({ streamStatus: status, streamLogFile: logFile, preparing: '' }, key);
  };

  // B-74 (live 2026-12-27): follow a run that is already going on the
  // Service for this window (after a reload, or when Run is refused with
  // 409 run_in_progress): its task is linked, its log followed over the
  // socket, and Terminate works on it. taskId: the Service's task id.
  const adoptRunningStream = (key, { taskId: serverTaskId, logFile = '', note = '' }, localTaskId = null) => {
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    const state = sourceStateRef.current[key] || {};
    markStreamActive(windowItem.id, { sourceSessionId, logFile });
    const taskId = localTaskId || createTask({
      origin: TASK_ORIGINS.SOURCE,
      title: state.dataframeAction || 'Analysis',
      action: state.dataframeAction || '',
      input: '',
      mode: key === 'realtime' ? 'realtime' : 'batch',
      windowId: windowItem.id,
      windowTitle: windowItem.title,
      sourceSessionId,
      domain: sourceDefaults.domain || '',
    });
    streamTaskRef.current = taskId;
    setTaskHandlers(taskId, { terminate: () => terminateStreamRef.current?.() });
    watchStreamTask(windowItem.id, taskId);
    if (serverTaskId) linkServerTask(taskId, serverTaskId);
    if (note) appendStreamLog(windowItem.id, note, 'warn');
    if (logFile) followStreamLog(key, logFile, STREAM_STATUSES.RUNNING);
    else patchModeState({ step: 'stream', streamStatus: STREAM_STATUSES.RUNNING, preparing: '' }, key);
    markTaskRunning(taskId);
  };

  // A window restored with a run going on the Service takes it up once.
  useEffect(() => {
    const marker = modeState.reattachRun;
    if (!marker || !modeKey) return;
    patchModeState({ reattachRun: null }, modeKey);
    if (isTaskActive(getTask(streamTaskRef.current))) return;
    adoptRunningStream(modeKey, { ...marker, note: marker.stopping ? 'Back after the reload: a stop of this run was asked and the Service is ending it.' : 'Back after the reload: following the run that is going on the Service.' });
    // Runs once per marker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeState.reattachRun, modeKey]);

  const startStream = async () => {
    const key = modeKey;
    const state = sourceStateRef.current[key];
    // One stream per window: a second start would orphan the running job.
    if (!canStream(state) || isStreamActive(state)) return;
    // Only on the dataframe that is on screen (a domain switch, a new input or
    // a reconnect drops it on the Service's side too).
    if (state.dataframeStatus !== DATAFRAME_STATUSES.READY) {
      setValidationMessage('The dataframe is no longer valid (its input changed). Create it again first.');
      return;
    }
    // Another domain, or the column mapping changed since it was made.
    if (dataframeNoticeOf(state)) {
      setValidationMessage(dataframeNoticeOf(state));
      return;
    }
    if (!requirePermission(SOURCE_PERMISSIONS.ANALYSIS_RUN, 'run the analysis')) return;
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    if (!sourceSessionId) {
      setValidationMessage('Source session is not ready yet.');
      return;
    }
    const isRealtime = key === 'realtime';
    // Realtime needs Neo4j connected; /connect_to_tool keeps its login for this
    // session (R2-18: nothing is saved before a start).
    if (isRealtime && state.toolStatus !== TOOL_STATUSES.CONNECTED) {
      const message = `Connect Neo4j successfully for session ${sourceSessionId} before starting realtime.`;
      setValidationMessage(message);
      notify({ title: 'Realtime stream blocked', message, level: 'warning', source: windowItem.title });
      return;
    }

    const action = DATAFRAME_ACTION_BACKEND_VALUES[state.dataframeAction] || state.dataframeAction;
    const needsSourceTarget = action === 'Source / Target Relationship';
    // An empty field means the configured default (shown as its placeholder).
    const relationship = sanitizeRelationshipName(state.relationship || sourceDefaults.dataframe.relationship || 'HAS_RELATIONSHIP') || 'HAS_RELATIONSHIP';
    if (needsSourceTarget && !/^[A-Z][A-Z0-9_]*$/.test(relationship)) {
      setValidationMessage('The relationship must start with a letter and use letters, digits or underscores.');
      return;
    }
    const tool = sanitizeIdentifier(state.dataframeInfo?.tool || sourceDefaults.tool.name || 'neo4j', { maxLength: 80 });
    // The analyst's dataframe filter, checked again against this dataframe
    // and the chosen columns (the Service applies it; B-27).
    const filterIssues = state.dataframeFilter
      ? filterProblems(state.dataframeFilter, { columns: state.dataframeInfo?.columns || [], ...inUseOf(state) })
      : [];
    if (filterIssues.length) {
      setValidationMessage(`Dataframe filter: ${filterIssues[0]}`);
      return;
    }
    const payload = buildStreamPayload({
      sourceSessionId,
      mode: isRealtime ? 'realtime' : 'batch',
      tool,
      action,
      rule: sanitizeText(state.rule || '', { maxLength: 160 }).trim(),
      source: needsSourceTarget ? sanitizeText(state.sourceColumn, { maxLength: 120 }).trim() : '',
      target: needsSourceTarget ? sanitizeText(state.targetColumn, { maxLength: 120 }).trim() : '',
      relationship,
      dataframeFilter: filterPayload(state.dataframeFilter),
    });

    setValidationMessage('');
    unplugStreamLog(windowItem.id);
    // The previous run's task keeps its log once this window's log moves on.
    freezeWindowTaskLogs(windowItem.id, peekStreamLogLines(windowItem.id), peekStreamLogDropped(windowItem.id));
    clearStreamLog(windowItem.id);
    appendStreamLog(windowItem.id, `Session ${sourceSessionId}: ${runActionLabel} requested.`);
    appendStreamLog(windowItem.id, 'Input: ' + describeStreamInput());
    appendStreamLog(windowItem.id, 'Action: ' + describeStreamAction());
    if (payload.value.rule) appendStreamLog(windowItem.id, 'Rule: ' + payload.value.rule);
    describeFilterPayload(payload.value.dataframe_filter).forEach((line) => appendStreamLog(windowItem.id, 'Filter: ' + line));
    patchModeState({ step: 'stream', streamStatus: STREAM_STATUSES.STARTING, streamLogFile: '', preparing: 'Starting stream…' }, key);
    // From here on the backend may be ingesting: leaving the window any other
    // way than complete/fail/terminate is handled in activeStreams.js.
    markStreamActive(windowItem.id, { sourceSessionId });
    const taskId = createTask({
      origin: TASK_ORIGINS.SOURCE,
      title: state.dataframeAction || 'Analysis',
      action: state.dataframeAction || '',
      input: describeStreamInput(),
      mode: isRealtime ? 'realtime' : 'batch',
      windowId: windowItem.id,
      windowTitle: windowItem.title,
      sourceSessionId,
      domain: sourceDefaults.domain || '',
      // What was sent, not what is on screen now.
      rule: payload.value.rule || '',
      sourceColumn: payload.value.source || '',
      targetColumn: payload.value.target || '',
      filter: describeFilterPayload(payload.value.dataframe_filter),
      relationship: needsSourceTarget ? relationship : '',
      // The dataframe this run streams (shown in the Tasks window).
      dataframe: state.dataframeInfo ? {
        totalRows: state.dataframeInfo.totalRows,
        totalColumns: state.dataframeInfo.totalColumns,
        columns: [...(state.dataframeInfo.columns || [])],
        name: state.dataframeInfo.storage || state.dataframeInfo.source || '',
        tool: state.dataframeInfo.tool || tool,
      } : null,
    });
    streamTaskRef.current = taskId;
    // Stopped from the Tasks window: the same path as this window's Terminate.
    setTaskHandlers(taskId, { terminate: () => terminateStreamRef.current?.() });
    // Completion must not depend on this body being mounted (docked tabs).
    watchStreamTask(windowItem.id, taskId);

    const request = trackRequest(windowItem.id);
    let started;
    try {
      started = await startStreamRequest(apiFetch, payload, { signal: request.signal });
    } catch (error) {
      if (error?.name === 'AbortError' || request.signal.aborted) {
        // The backend may already have accepted the start: close it.
        appendStreamLog(windowItem.id, 'Start request cancelled. Closing the stream session on the Service.', 'warn');
        patchModeState({ streamStatus: STREAM_STATUSES.IDLE, preparing: '' }, key);
        finishTask(taskId, TASK_STATUSES.TERMINATED, { message: 'Start request cancelled.' });
        endAbandonedStream(apiFetch, windowItem.id, { reason: 'start_cancelled' });
        return;
      }
      failStream(key, 'The streaming request failed. Please try again.');
      return;
    } finally {
      request.release();
    }
    if (request.signal.aborted) {
      finishTask(taskId, TASK_STATUSES.TERMINATED, { message: 'Start request cancelled.' });
      endAbandonedStream(apiFetch, windowItem.id, { reason: 'start_cancelled' });
      return;
    }
    // Terminated (from Tasks, or by closing the window) while the start
    // request was in flight: the backend may have just accepted it, so close
    // that stream again instead of following it.
    if (!isTaskActive(getTask(taskId))) {
      if (started.accepted) {
        endStreamRequest(apiFetch, { sourceSessionId: normalizeWindowSessionId(windowItem), logFile: started.logFile || '' })
          .catch(() => null);
      }
      return;
    }
    if (!started.accepted) {
      // B-74: this window already has a run going on the Service: follow it
      // instead of reporting an error.
      if (started.data?.code === 'run_in_progress' && started.data.task_id) {
        unplugStreamLog(windowItem.id);
        adoptRunningStream(key, { taskId: String(started.data.task_id), logFile: String(started.data.log_file || ''), note: 'A run of this window was already going on the Service: following it instead.' }, taskId);
        notify({ title: 'Run already going', message: 'This window already had a run going on the Service. It is followed here; Terminate stops it.', level: 'info', source: windowItem.title });
        return;
      }
      // Made under another domain than this page knew (Q1).
      if (started.data?.code === 'configuration_changed' && started.data.dataframe_domain) patchModeState({ dataframeDomain: String(started.data.dataframe_domain) }, key);
      // … or under another column mapping of the domain (round 3, C1 6): make it again.
      if (started.data?.code === 'configuration_changed' && Array.isArray(started.data.changed) && started.data.changed.includes('column_mapping')) patchModeState({ dataframeMapping: 'changed on the Service' }, key);
      failStream(key, started.message);
      return;
    }

    appendStreamLog(windowItem.id, started.queued ? 'Ingestion job queued on the Service.' : 'Stream accepted by the Service.');
    // The run's task on the Service (H-2/H-7): its verdict, flags and
    // lifecycle arrive with task_updated.
    if (started.taskId) linkServerTask(taskId, started.taskId);
    // Stays "starting" until the first backend log line arrives (see the
    // effect below); the live indicator then follows the actual ingestion.
    if (started.logFile) followStreamLog(key, started.logFile, STREAM_STATUSES.STARTING);
    else patchModeState({ preparing: '', streamStatus: STREAM_STATUSES.STARTING }, key);
    if (!started.queued || !started.pollPath) return;

    // Long-running ingestion job: follow it outside the busy overlay.
    const controller = new AbortController();
    const job = { controller, terminateRequested: false };
    streamJobRef.current = job;
    // Closing the window stops following the job (the backend cleans up).
    onSourceRuntimeDispose(windowItem.id, () => controller.abort());
    setActiveJob(windowItem.id, 'stream', started.jobId);
    updateTask(taskId, { jobFollowed: true });
    try {
      const result = await waitForStreamJob(apiFetch, started.pollPath, { signal: controller.signal });
      if (job.terminateRequested || controller.signal.aborted) return;
      // The queued job resolves when the run has finished.
      const logFile = resolveStreamLogFile(result) || started.logFile;
      setActiveStreamLogFile(windowItem.id, logFile);
      if (logFile) updateTask(taskId, { logFile });
      if (logFile && !sourceStateRef.current[key]?.streamLogFile) plugStreamLog(windowItem.id, { socket, sessionId: normalizeWindowSessionId(windowItem), filename: logFile });
      completeStream(key);
    } catch (error) {
      if (job.terminateRequested || controller.signal.aborted || error?.name === 'AbortError') return;
      log.error('Stream job failed', { status: error?.status, jobStatus: error?.jobStatus });
      // Contact was lost, not the run: the Service's task says how it ends.
      if (!error?.jobStatus && getTask(taskId)?.serverId) {
        updateTask(taskId, { jobFollowed: false });
        appendStreamLog(windowItem.id, 'Contact with the job was lost. The run goes on; its end comes from the Service.', 'warn');
        return;
      }
      failStream(key, sanitizeBackendUserMessage(error?.message, 'The stream job failed before it started.'));
    } finally {
      if (streamJobRef.current === job) streamJobRef.current = null;
      setActiveJob(windowItem.id, 'stream', null);
    }
  };

  const terminateStream = async () => {
    const key = modeKey;
    const state = sourceStateRef.current[key];
    if (!isStreamActive(state)) return;
    if (!requirePermission(SOURCE_PERMISSIONS.ANALYSIS_RUN, 'terminate the analysis')) return;
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    const logFile = state.streamLogFile || getStreamLogFile(windowItem.id);
    if (streamJobRef.current) {
      streamJobRef.current.terminateRequested = true;
      streamJobRef.current.controller.abort();
    }
    markStreamEnded(windowItem.id); // this request is the closing request
    unplugStreamLog(windowItem.id);
    // Production (A:16448): Graph windows linked to this session unlink and
    // its relationships clear; what they show is kept.
    markGraphSessionTerminated(sourceSessionId);
    patchModeState({ streamStatus: STREAM_STATUSES.TERMINATING }, key);
    appendStreamLog(windowItem.id, 'Terminating the stream…');
    const result = await endStreamRequest(apiFetch, { sourceSessionId, logFile });
    if (result.ok) {
      patchModeState({ streamStatus: STREAM_STATUSES.TERMINATED, streamLogFile: '' }, key);
      finishTask(streamTaskRef.current, TASK_STATUSES.TERMINATED);
      appendStreamLog(windowItem.id, 'Streaming terminated by user.');
      notify({ title: 'Stream terminated', message: 'The stream was stopped on the Service.', level: 'info', source: windowItem.title });
      return;
    }
    // Not confirmed: the run may still be going (2026-12-24). It is not
    // marked terminated here or in Tasks; the window keeps following it, and
    // Terminate stays to try again. The Service's task says how it ends.
    markStreamActive(windowItem.id, { sourceSessionId, logFile });
    if (logFile) plugStreamLog(windowItem.id, { socket, sessionId: sourceSessionId, filename: logFile });
    patchModeState({ streamStatus: STREAM_STATUSES.STOP_UNCONFIRMED }, key);
    appendStreamLog(windowItem.id, result.message, 'warn');
    notify({ title: 'Stop not confirmed', message: `${result.message} The run may still be going. Check it in Tasks.`, level: 'warning', source: windowItem.title });
  };

  // Terminate asks first (owner, 2026-12-24); the Tasks window asks the same.
  // A live run has no start to go back to, so its text leaves Restart out.
  const confirmTerminate = async () => {
    const ok = await requestConfirmation({
      title: 'Terminate this run?',
      message: activeMode === SOURCE_MODES.REALTIME
        ? 'The Service stops the run now. It cannot be resumed.'
        : 'The Service stops the run now. It cannot be resumed; Restart runs it again from the start.',
      confirmText: 'Terminate',
      cancelText: 'Keep running',
      icon: 'warning',
    });
    if (ok) terminateStream();
  };

  terminateStreamRef.current = terminateStream;

  // Results live in the Tasks window: it shows this run's record and opens
  // its Graph (graph link) or Chart from there.
  const showStreamResults = () => {
    if (streamTaskRef.current) requestTaskFocus(streamTaskRef.current);
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.TASKS, { title: 'Tasks' });
  };

  const handlePrimaryAction = () => {
    if (isStreamStep) {
      if (hasStreamRun) showStreamResults();
      else startStream();
      return;
    }
    if (isDataframeStep) {
      startStream();
      return;
    }
    continueWorkflow();
  };

  const goBackInWorkflow = () => {
    setValidationMessage('');
    if (!previousStep) {
      changeInputSelection();
      return;
    }
    patchModeState({ step: previousStep.id });
  };

  const continueWorkflow = () => {
    if (!canContinueWorkflow) return;
    if (!requirePermission(SOURCE_PERMISSIONS.BATCH_QUERY, 'prepare the dataframe')) return;
    if (runsDataframePipeline) {
      prepareDataframe();
      return;
    }
    setValidationMessage('');
    patchModeState({ step: nextStep.id });
  };

  // What "Use Default" lacks on the broker page, in words ('' = nothing).
  const missingBrokerDefault = (state, defaults = sourceDefaults) => {
    const target = resolveBrokerTarget(state, defaults);
    if (state.sourceAddressType === 'api') return target.address ? '' : 'No default REST API address is configured.';
    if (target.address && target.topic) return '';
    return `No default Kafka ${!target.address && !target.topic ? 'address and topic are' : !target.address ? 'address is' : 'topic is'} configured.`;
  };

  const validateSourcePayload = (state = modeState, defaults = sourceDefaults) => {
    if (!normalizeWindowSessionId(windowItem)) return 'Source session is not ready yet.';
    if (state.sourceAddressType === 'storage' && usesClickHouse(state)) {
      const address = String(state.clickhouseAddress || '').trim();
      const port = String(state.clickhousePort || '').trim();
      if (!address) return 'Enter the ClickHouse address.';
      if (port && !(Number(port) >= 1 && Number(port) <= 65535)) return 'The HTTP port must be a number between 1 and 65535.';
      if (port && /:\d+$/.test(address)) return 'Enter the port either in the address or in the port field, not both.';
      return validateConnectionValue(resolveClickHouseAddress(state), 'ClickHouse address');
    }
    if (state.sourceAddressType === 'storage') {
      if (state.storageUseDefault !== false && !resolveStorageAddress(state, defaults)) {
        return 'No default storage address is configured. Untick "Use Default" and enter one.';
      }
      if (state.storageUseDefault === false && state.selectedConnectionType === 'storage') {
        const port = String(state.storagePort || '').trim();
        if (port && !(Number(port) >= 1 && Number(port) <= 65535)) return 'The RPC/Web port must be a number between 1 and 65535.';
        if (port && /:\d+$/.test(String(state.storageAddress || '').trim())) return 'Enter the port either in the address or in the port field, not both.';
      }
      return validateConnectionValue(resolveStorageAddress(state, defaults), 'Storage address');
    }
    const target = brokerTarget(state, defaults);
    if (SOURCE_FLOW && brokerUsesDefault(state, defaults)) {
      const missing = missingBrokerDefault(state, defaults);
      if (missing) return `${missing} Untick "Use Default" and enter the connection values.`;
    }
    return compactValidationErrors(
      validateConnectionValue(target.address, 'Broker/API address'),
      state.sourceAddressType === 'broker' ? validateKafkaTopic(target.topic, 'Kafka topic') : ''
    );
  };

  const validateToolPayload = () => {
    if (!normalizeWindowSessionId(windowItem)) return 'Source session is not ready yet.';
    if (!isSourceReady(modeState)) return 'Connect the source first.';
    return compactValidationErrors(
      validateConnectionValue(modeState.toolUrl, 'Tool URL'),
      modeState.toolUsername ? '' : 'Tool username is required.',
      // A saved password ("***") goes as its ref, or empty: the Service then
      // uses the one saved for this host, or answers password_required (H-10).
      getSecret(windowItem.id, modeKey) || isMaskedSecret(modeState.toolPassword) ? '' : 'Tool password is required.'
    );
  };

  // With "Use Default" on, storage always targets the configured address and
  // the typed address/port are discarded (shown struck through); the backend
  // reads port and path from the session configuration. A custom target sends
  // "host:port" (the connect contract has no separate port field).
  const resolveStorageAddress = (state = modeState, defaults = sourceDefaults) => {
    if (state.storageUseDefault !== false) return sanitizeConnectionValue(defaults.storage.address || state.storageAddress);
    const address = sanitizeConnectionValue(state.storageAddress);
    // Only the Storage page has a port field (Elastic search shares the state).
    const port = state.selectedConnectionType === 'storage' ? String(state.storagePort || '').trim() : '';
    return address && port && !/:\d+$/.test(address) ? `${address}:${port}` : address;
  };

  // ClickHouse: "host" or "host:port"; no port means the Service's default
  // (8123). The Service strips a typed "http://".
  const resolveClickHouseAddress = (state = modeState) => {
    const address = sanitizeConnectionValue(state.clickhouseAddress);
    const port = String(state.clickhousePort || '').trim();
    return address && port && !/:\d+$/.test(address) ? `${address}:${port}` : address;
  };

  // Same body the production app sends to /connect_to_source and
  // /disconnect_source (sourceConnectionSchema). ClickHouse has its own
  // (Service 2026-12-04).
  const buildSourcePayload = (state = modeState, defaults = sourceDefaults, mode = activeMode) => {
    if (state.sourceAddressType === 'storage' && usesClickHouse(state)) {
      return buildClickHouseSourcePayload({ sourceSessionId: normalizeWindowSessionId(windowItem), address: resolveClickHouseAddress(state) });
    }
    const isStorage = state.sourceAddressType === 'storage';
    const target = brokerTarget(state, defaults);
    const brokerAddress = sanitizeConnectionValue(target.address);
    const storageAddress = resolveStorageAddress(state, defaults);
    const address = isStorage ? storageAddress : brokerAddress;

    return {
      addressType: state.sourceAddressType,
      address,
      broker: isStorage ? '' : brokerAddress,
      hdfs: storageAddress,
      storage: storageAddress,
      topic: state.sourceAddressType === 'broker' ? sanitizeKafkaTopic(target.topic) : null,
      mode: mode === SOURCE_MODES.REALTIME ? 'realtime' : 'batch',
      session_id: normalizeWindowSessionId(windowItem),
    };
  };

  const buildToolDisconnectPayload = () => {
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    // `source_id` only: the Service refuses any other key here (400
    // unknown_field for `session_id`, measured 2026-11-29).
    return { tool_name: sourceDefaults.tool.name || 'neo4j', source_id: sourceSessionId };
  };

  // Storage / Elastic pages keep their connection form collapsed; problems
  // are reported in the page message (shown below the results) with a hint
  // to open the form, never by expanding it on the analyst's behalf.
  const isStorageInput = activeMode === SOURCE_MODES.BATCH && ['storage', 'search'].includes(modeState.selectedConnectionType);
  const hasCollapsedForm = isStorageInput || SOURCE_FLOW; // the flow broker page has one too
  const OPEN_FORM_HINT = ' Open the connection form (chevron in the header) to review it.';

  const handleSourceAction = async ({ auto = false } = {}) => {
    setValidationMessage('');
    const isDisconnecting = modeState.sourceStatus === SOURCE_STATUSES.CONNECTED;
    // Production gates the analyst's connect / disconnect, not auto_connect.
    if (!auto && !requirePermission(
      isDisconnecting ? SOURCE_PERMISSIONS.SOURCE_DISCONNECT : SOURCE_PERMISSIONS.SOURCE_CONNECT,
      isDisconnecting ? 'disconnect the source' : 'connect the source',
    )) return;
    const validationError = isDisconnecting ? '' : validateSourcePayload();
    if (validationError) {
      setValidationMessage(validationError + (auto && hasCollapsedForm ? OPEN_FORM_HINT : ''));
      return;
    }
    if (auto) log.info('Auto-connecting storage with the configured default');

    const pendingStatus = isDisconnecting ? SOURCE_STATUSES.DISCONNECTING : SOURCE_STATUSES.CONNECTING;
    patchModeState({ sourceStatus: pendingStatus, sourceMessage: displaySourceMessage(pendingStatus) });
    const tracked = trackRequest(windowItem.id);
    const { signal } = tracked;

    try {
      if (isDisconnecting && modeState.toolStatus === TOOL_STATUSES.CONNECTED) {
        patchModeState({ toolStatus: TOOL_STATUSES.DISCONNECTING, toolMessage: displayToolMessage(TOOL_STATUSES.DISCONNECTING) });
        await disconnectTool(apiFetch, buildToolDisconnectPayload(), { signal });
        if (signal.aborted) return;
      }

      const request = isDisconnecting ? disconnectSource : connectSource;
      const result = await request(apiFetch, buildSourcePayload(), { signal });
      // Cancelled from the load screen: cancelBusyAction already reset state.
      if (signal.aborted) return;
      const nextStatus = !result.ok
        ? SOURCE_STATUSES.FAILED
        : isDisconnecting
          ? SOURCE_STATUSES.DISCONNECTED
          : sourceStatusFromMessage(result.message || 'Connection established!');
      patchModeState({
        sourceStatus: nextStatus,
        sourceMessage: result.ok ? displaySourceMessage(nextStatus) : result.message,
        connectedKind: result.ok && !isDisconnecting ? connectionKindOf(modeState) : '',
        connectedTarget: result.ok && !isDisconnecting && modeState.sourceAddressType !== 'storage'
          ? { ...resolvedBrokerTarget(modeState, sourceDefaults), addressType: modeState.sourceAddressType }
          : null,
        ...(result.ok ? { ...STALE_DATAFRAME_PATCH, ...STORAGE_SEARCH_RESET_PATCH } : {}),
        ...(isDisconnecting ? { toolStatus: TOOL_STATUSES.IDLE, toolMessage: displayToolMessage(TOOL_STATUSES.IDLE), step: activeMode === SOURCE_MODES.BATCH ? 'upload' : 'connect' } : {}),
      });
      if (!result.ok && auto) {
        setValidationMessage(isStorageInput
          ? `Automatic connection to the default storage failed${result.message ? ': ' + result.message : '.'}${OPEN_FORM_HINT}`
          : `Automatic connection failed${result.message ? ': ' + result.message : '.'}${SOURCE_FLOW ? OPEN_FORM_HINT : ' Review the values and press Connect.'}`);
      }
      notify({
        title: !result.ok ? (isDisconnecting ? 'Source disconnect failed' : 'Source connection failed') : isDisconnecting ? 'Source disconnected' : 'Source connected',
        message: !result.ok ? result.message : isDisconnecting ? 'The source connection was closed.' : 'The source connection is ready.',
        level: nextStatus === SOURCE_STATUSES.FAILED ? 'error' : 'success',
        source: windowItem.title,
      });
    } catch (error) {
      if (signal.aborted) return;
      log.error('Source connection action failed', { status: error?.status });
      patchModeState({ sourceStatus: SOURCE_STATUSES.FAILED, sourceMessage: displaySourceMessage(SOURCE_STATUSES.FAILED) });
      if (auto && isStorageInput) setValidationMessage(`Automatic connection to the default storage failed.${OPEN_FORM_HINT}`);
      notify({
        title: 'Source connection failed',
        message: 'The source connection could not be completed. Please review the values and try again.',
        level: 'error',
        source: windowItem.title,
      });
    } finally {
      tracked.release();
    }
  };

  // Connects the tool for one mode using the latest state (also used by the
  // upload pipeline's automatic connect). Returns { ok, message }.
  // Pass `signal` when part of a larger tracked action; otherwise it tracks
  // its own request so the load screen can cancel it.
  const runToolConnect = async (key = modeKey, { quiet = false, signal: outerSignal } = {}) => {
    const state = sourceStateRef.current[key];
    const built = buildToolConnectPayload({
      sourceSessionId: normalizeWindowSessionId(windowItem),
      toolName: sourceDefaults.tool.name || 'neo4j',
      url: sanitizeConnectionValue(state.toolUrl),
      username: sanitizeIdentifier(state.toolUsername),
      // A typed password wins; otherwise the saved-secret marker + ref.
      password: getSecret(windowItem.id, key) || (isMaskedSecret(state.toolPassword) ? state.toolPassword : ''),
      passwordRef: getSecret(windowItem.id, key) ? '' : state.toolPasswordRef,
      database: sanitizeIdentifier(state.toolDatabase),
    });
    if (!built.ok) {
      patchModeState({ toolStatus: TOOL_STATUSES.FAILED, toolMessage: built.message }, key);
      return { ok: false, message: built.message };
    }

    patchModeState({ toolStatus: TOOL_STATUSES.CONNECTING, toolMessage: displayToolMessage(TOOL_STATUSES.CONNECTING) }, key);
    // A saved-secret reference survives the round trip; a typed password is
    // dropped from window state once used.
    const keptPassword = { toolPasswordTyped: false, ...(state.toolPasswordRef ? { toolPassword: '***' } : { toolPassword: '' }) };
    const tracked = outerSignal ? null : trackRequest(windowItem.id);
    const signal = outerSignal || tracked.signal;
    let result;
    try {
      result = await connectTool(apiFetch, built.payload, { signal });
    } finally {
      tracked?.release();
    }
    if (signal.aborted) return { ok: false, cancelled: true, message: 'Cancelled.' };
    const nextStatus = result.ok ? toolStatusFromMessage(result.message) : TOOL_STATUSES.FAILED;
    // The saved password the configuration announced ("***" and its ref) is
    // not one the Service can use here: the field is emptied, so it asks for
    // the password instead of showing one as saved and failing again.
    const savedPasswordRefused = !result.ok && !getSecret(windowItem.id, key) && isSavedPasswordRefusal(result.data);
    patchModeState({
      toolStatus: nextStatus,
      toolMessage: result.ok ? displayToolMessage(nextStatus) : result.message,
      ...(result.ok ? keptPassword : {}),
      ...(savedPasswordRefused ? { toolPassword: '', toolPasswordRef: '', toolPasswordTyped: false } : {}),
    }, key);
    // A typed password is dropped once used successfully.
    if (result.ok) setSecret(windowItem.id, key, '');
    if (!quiet || !result.ok) {
      notify({
        title: result.ok ? 'Tool connected' : 'Tool connection failed',
        message: result.ok ? 'The tool is ready for this source window.' : result.message,
        level: result.ok ? 'success' : 'error',
        source: windowItem.title,
      });
    }
    return { ok: result.ok && nextStatus === TOOL_STATUSES.CONNECTED, message: result.message };
  };

  const handleToolAction = async () => {
    setToolValidationMessage('');
    const isDisconnecting = modeState.toolStatus === TOOL_STATUSES.CONNECTED;
    if (!requirePermission(
      isDisconnecting ? SOURCE_PERMISSIONS.SOURCE_DISCONNECT : SOURCE_PERMISSIONS.SOURCE_CONNECT,
      isDisconnecting ? 'disconnect the tool' : 'connect the tool',
      { setMessage: setToolValidationMessage },
    )) return;
    const validationError = isDisconnecting ? '' : validateToolPayload();
    if (validationError) {
      setToolValidationMessage(validationError);
      return;
    }

    if (!isDisconnecting) {
      // Failures are reported by runToolConnect (status text + notification).
      await runToolConnect(modeKey);
      return;
    }

    patchModeState({ toolStatus: TOOL_STATUSES.DISCONNECTING, toolMessage: displayToolMessage(TOOL_STATUSES.DISCONNECTING) });
    const tracked = trackRequest(windowItem.id);
    let result;
    try {
      result = await disconnectTool(apiFetch, buildToolDisconnectPayload(), { signal: tracked.signal });
    } finally {
      tracked.release();
    }
    if (tracked.signal.aborted) return;
    patchModeState({
      toolStatus: result.ok ? TOOL_STATUSES.DISCONNECTED : TOOL_STATUSES.FAILED,
      toolMessage: result.ok ? displayToolMessage(TOOL_STATUSES.DISCONNECTED) : result.message,
      ...(result.ok ? { step: activeMode === SOURCE_MODES.BATCH ? 'upload' : 'connect' } : {}),
    });
    notify({
      title: result.ok ? 'Tool disconnected' : 'Tool disconnect failed',
      message: result.ok ? 'The tool connection was closed.' : result.message,
      level: result.ok ? 'success' : 'error',
      source: windowItem.title,
    });
  };

  // A column mapping for this dataframe: only for its own domain, not live, and
  // not once a run of it is on its way.
  // Columns the run needs: In use in Filter, and not strippable (2026-12-24).
  const inUseOf = (state) => columnsInUse({
    columns: state.dataframeInfo?.columns || [],
    action: state.dataframeAction,
    sourceColumn: state.sourceColumn,
    targetColumn: state.targetColumn,
    ownMapping: state.dataframeInfo?.ownMapping || {},
    ruleFields: ruleFields.domain && ruleFields.domain === (state.dataframeDomain || sourceDefaults.domain) ? ruleFields.groups : [],
  });
  const openFilter = () => {
    setFilterOpen(true);
    const domain = modeState.dataframeDomain || sourceDefaults.domain;
    if (!can('config:read') || !domain || ruleFields.domain === domain) return;
    fetchDomainSection(apiFetch, domain, 'mapping')
      .then((section) => setRuleFields({ domain, groups: section?.requiredFields || [] }))
      .catch(() => null);
  };

  const canMapColumns = can(MAPPING_PERMISSION) && modeKey !== 'realtime' && !isStreamActive(modeState) && !dataframeNoticeOf(modeState)
    && modeState.dataframeStatus === DATAFRAME_STATUSES.READY && Boolean(modeState.dataframeInfo?.sourceColumns);
  const openMapping = () => {
    setMappingMessage('');
    setMappingOpen(true);
    const domain = modeState.dataframeDomain || sourceDefaults.domain;
    const asked = mappingRequestRef.current + 1;
    mappingRequestRef.current = asked;
    if (!can('config:read') || !domain) { setRequiredFields([]); return; }
    // null while asked (the dialog waits, so the list does not reorder under the
    // user); only to mark the required ones: without it the fields are listed plainly.
    setRequiredFields(null);
    const settle = (fields) => { if (mappingRequestRef.current === asked) setRequiredFields(fields); };
    fetchDomainSection(apiFetch, domain, 'mapping').then((section) => settle(section?.requiredFields || [])).catch(() => settle([]));
  };

  // Continue on the input step: (upload files ->) (connect tool ->) create_DF,
  // then move to the dataframe step. Mirrors the production page I -> III path.
  // ownMapping: a column mapping for this dataframe only (B-41).
  const prepareDataframe = async ({ ownMapping = null } = {}) => {
    const key = modeKey;
    const before = modeState;
    const flow = getDataframeFlow(activeMode, modeState);
    const sourceSessionId = normalizeWindowSessionId(windowItem);
    const read = () => sourceStateRef.current[key];
    const patch = (values) => patchModeState(values, key);
    const domainAtStart = sourceDefaults.domain;
    // The mapping was refused: nothing was made, so the dataframe there was
    // stays, and the popup says why.
    const mappingRefused = (failure) => {
      const refusal = ownMapping ? readMappingRefusal(failure) : null;
      if (!refusal || before.dataframeStatus !== DATAFRAME_STATUSES.READY) return false;
      patch({ dataframeStatus: DATAFRAME_STATUSES.READY, dataframeMessage: '', preparing: '' });
      setMappingMessage(mappingRefusalText(refusal));
      setMappingOpen(true);
      return true;
    };
    // Map columns ▸ Make it again over a ready dataframe (2026-12-24): when it
    // fails, the dataframe there was is kept, with its step, and the notice
    // says why; it goes only when the Service says the session holding it is.
    const remaking = Boolean(ownMapping) && before.dataframeStatus === DATAFRAME_STATUSES.READY;
    const failDataframe = (message, { gone = false } = {}) => {
      if (remaking && !gone) {
        patch({ dataframeStatus: DATAFRAME_STATUSES.READY, dataframeMessage: '', preparing: '' });
        notify({ title: 'Dataframe not made again', message: `${message} The dataframe you had is kept.`, level: 'error', source: windowItem.title });
        return;
      }
      // Made again from the Dataframe step: there is none now, back to the input.
      patch({ dataframeStatus: DATAFRAME_STATUSES.FAILED, dataframeMessage: message, preparing: '', ...(read().step === 'dataframe' ? { step: key === 'realtime' ? 'connect' : 'upload' } : {}) });
      notify({ title: 'Dataframe not created', message, level: 'error', source: windowItem.title });
    };

    if (!sourceSessionId) {
      setValidationMessage('Source session is not ready yet.');
      return;
    }
    setValidationMessage('');
    setToolValidationMessage('');
    const request = trackRequest(windowItem.id);
    // Every input connects the tool on the analyst's behalf.
    const ensureToolConnected = async () => {
      if (read().toolStatus === TOOL_STATUSES.CONNECTED) return true;
      patch({ preparing: 'Connecting tool…' });
      const tool = await runToolConnect(key, { quiet: true, signal: request.signal });
      if (request.signal.aborted) return false;
      if (!tool.ok) {
        patch({ preparing: '' });
        return false;
      }
      return true;
    };

    try {
      let payload;
      if (flow === 'files') {
        const names = read().selectedFiles || [];
        const uploaded = read().uploadedFiles || [];
        const alreadyUploaded = uploaded.length === names.length && names.every((name, index) => uploaded[index] === name);

        if (!alreadyUploaded) {
          const files = getStagedFiles(windowItem.id);
          if (files.length === 0 || files.length !== names.length) {
            setValidationMessage('The staged files are no longer available. Select them again.');
            return;
          }
          if (!requirePermission(SOURCE_PERMISSIONS.BATCH_UPLOAD, 'upload files')) return;
          patch({ uploadStatus: UPLOAD_STATUSES.UPLOADING, preparing: 'Uploading files…' });
          const upload = await uploadBatchFiles(apiFetch, { sourceSessionId, files, signal: request.signal });
          if (request.signal.aborted) return;
          if (!upload.ok) {
            patch({ uploadStatus: UPLOAD_STATUSES.FAILED, sourceMessage: upload.message, preparing: '' });
            notify({ title: 'Upload failed', message: upload.message, level: 'error', source: windowItem.title });
            return;
          }
          patch({
            uploadStatus: UPLOAD_STATUSES.UPLOADED,
            uploadedFiles: names,
            sourceStatus: SOURCE_STATUSES.UPLOADED,
            sourceMessage: 'Dataset uploaded.',
          });
        }

        if (!(await ensureToolConnected())) return;
        payload = buildArrayDataframePayload({ sourceSessionId, kind: 'files', items: names });
      } else if (flow === 'hdfs') {
        const items = (read().selectedStorageFiles || []).map(toStorageFileItem);
        if (items.length === 0) {
          setValidationMessage(usesClickHouse(read()) ? 'Select at least one table from the ClickHouse search.' : 'Select at least one file from the storage search.');
          return;
        }
        if (!(await ensureToolConnected())) return;
        // ClickHouse tables are read for the days they were searched on
        // (Service 2026-12-04: send the search's dates again; none = the
        // whole table). The date is the one the picks were made with.
        const tableDate = items.some((item) => item.type === 'clickhouse') ? String(read().storageSelectionDate || '') : '';
        payload = buildArrayDataframePayload({ sourceSessionId, kind: 'hdfs', items, dateFrom: tableDate, dateTo: tableDate });
      } else if (flow === 'hybrid') {
        const items = (read().selectedSearchFiles || []).map((item) => toHybridResultItem(item));
        if (items.length === 0) {
          setValidationMessage('Select at least one Elasticsearch result.');
          return;
        }
        if (!(await ensureToolConnected())) return;
        payload = buildArrayDataframePayload({ sourceSessionId, kind: 'hybrid', items, dateFrom: read().elasticSearchLast?.dateFrom, dateTo: read().elasticSearchLast?.dateTo });
      } else {
        if (!(await ensureToolConnected())) return;
        const state = read();
        const target = brokerTarget(state);
        payload = buildAddressDataframePayload({
          sourceSessionId,
          addressType: state.sourceAddressType,
          address: sanitizeConnectionValue(target.address),
          topic: state.sourceAddressType === 'broker' ? sanitizeKafkaTopic(target.topic) : null,
        });
      }

      if (ownMapping && Object.keys(ownMapping).length && key !== 'realtime') payload = { ...payload, dataframe_mapping: ownMapping };
      patch({ dataframeStatus: DATAFRAME_STATUSES.CREATING, dataframeMessage: '', preparing: 'Creating dataframe…' });
      if (remaking) dataframeRemakeRef.current = key;
      const result = await createDataframe(apiFetch, payload, {
        signal: request.signal,
        onQueued: ({ jobId }) => setActiveJob(windowItem.id, 'dataframe', jobId),
      });
      if (request.signal.aborted) return;
      if (!result.ok) {
        if (mappingRefused({ data: result.data })) return;
        failDataframe(formatDataframeFailureMessage(result.data, 'The dataframe could not be created from this source. Please check it and try again.'), { gone: dataframeGone({ data: result.data }) });
        return;
      }

      // Made under another domain. The job itself was right (it ran with what it
      // was sent with), but a run sent now would put the new domain's rules on it.
      if (lastDefaultsRef.current?.domain !== domainAtStart) {
        // The new one replaced it on the Service.
        failDataframe(`The dataframe was made under ${formatDomainLabel(domainAtStart)}, and the domain is now ${formatDomainLabel(lastDefaultsRef.current?.domain)}. Create it again to analyse it under the new one.`, { gone: true });
        return;
      }

      if (result.failedSources?.length) {
        notify({
          title: 'Some sources could not be read',
          message: `${formatDataframeFailureMessage(result.data, 'The dataframe was created without them.')} The dataframe holds the others only.`,
          level: 'warning',
          source: windowItem.title,
          durationMs: 15000,
        });
      }
      const info = { ...result.info };
      if (key === 'realtime' && read().sourceAddressType === 'broker') info.totalRows = 'Live';
      const state = read();
      // Same option lists the Dataframe step offers.
      const ruleOptions = info.rules.length
        ? info.rules
        : (sourceDefaults.dataframe.rules.length ? sourceDefaults.dataframe.rules : sourceDefaults.dataframe.builtinRules);
      const columnOptions = info.columns.length ? info.columns : sourceDefaults.dataframe.fetchColumns;
      const columnHas = (column) => Boolean(column) && columnOptions.includes(column);
      patch({
        dataframeStatus: DATAFRAME_STATUSES.READY,
        dataframeInfo: info,
        dataframeDomain: domainAtStart || '',
        dataframeMapping: mappingNow,
        // A new dataframe starts unfiltered (a filter is made for its columns).
        dataframeFilter: null,
        dataframeMappingDraft: null,
        dataframeMessage: '',
        preparing: '',
        step: 'dataframe',
        // Keep earlier picks this dataframe still offers; otherwise preselect
        // the configured defaults that exist in it (or clear the pick).
        // The rule: the configured active one when offered, or the only one
        // there is; else the analyst chooses.
        ...(!ruleOptions.includes(state.rule) ? { rule: ruleOptions.includes(sourceDefaults.dataframe.activeRule) ? sourceDefaults.dataframe.activeRule : ruleOptions.length === 1 ? ruleOptions[0] : '' } : {}),
        ...(!columnHas(state.sourceColumn) ? { sourceColumn: columnHas(sourceDefaults.dataframe.sourceColumn) ? sourceDefaults.dataframe.sourceColumn : '' } : {}),
        ...(!columnHas(state.targetColumn) ? { targetColumn: columnHas(sourceDefaults.dataframe.targetColumn) ? sourceDefaults.dataframe.targetColumn : '' } : {}),
        ...(!state.relationship && sourceDefaults.dataframe.relationship ? { relationship: sourceDefaults.dataframe.relationship } : {}),
      });
      notify({
        title: 'Dataframe created',
        message: `${info.totalRows} rows · ${info.totalColumns} columns ready for analysis.${Object.keys(info.ownMapping).length ? ` With ${Object.keys(info.ownMapping).length} column${Object.keys(info.ownMapping).length === 1 ? '' : 's'} mapped by you.` : ''}`,
        level: 'success',
        source: windowItem.title,
      });
    } catch (error) {
      if (error?.name === 'AbortError' || request.signal.aborted) return;
      if (mappingRefused(error)) return;
      log.error('Dataframe preparation failed', { status: error?.status, jobStatus: error?.jobStatus });
      if (read().uploadStatus === UPLOAD_STATUSES.UPLOADING) {
        patch({ uploadStatus: UPLOAD_STATUSES.FAILED, preparing: '' });
      }
      failDataframe(formatDataframeFailureMessage(error, 'The dataframe could not be created right now. Please try again in a moment.'), { gone: dataframeGone(error) });
    } finally {
      if (dataframeRemakeRef.current === key) dataframeRemakeRef.current = '';
      request.release();
      setActiveJob(windowItem.id, 'dataframe', null);
    }
  };

  // One paged-search runner for both searches (same /live_batch_files
  // request). `kind` picks the state fields and request details:
  //   storage: raw HDFS file search (production's Search page, Files radio)
  //   elastic: hybrid Elastic + Hive search with strict_mood / search_column
  // A new search replaces the list; `more` pages on with the same context.
  // The context object identifies the search: any reset (new search,
  // disconnect, domain change) replaces it, so late replies are dropped.
  const SEARCH_KINDS = {
    storage: {
      fields: { status: 'storageSearchStatus', results: 'storageSearchResults', hasMore: 'storageSearchHasMore', message: 'storageSearchMessage', last: 'storageSearchLast' },
      preparing: t('source.search.storage.preparing'),
      emptyKeyword: t('source.search.storage.emptyKeyword'),
      failure: t('source.search.storage.failure'),
      readInput: (state) => ({
        keyword: sanitizeText(state.storageSearchQuery || '', { maxLength: 500 }).trim(),
        date: String(state.storageSearchDate || '').trim(),
        storageKind: usesClickHouse(state) ? STORAGE_KINDS.CLICKHOUSE : STORAGE_KINDS.HDFS,
      }),
      // ClickHouse lists every table it may read for an empty keyword.
      allowEmptyKeyword: ({ storageKind }) => storageKind === STORAGE_KINDS.CLICKHOUSE,
      request: ({ storageKind }) => ({ hybrid: false, storageKind }),
      mapItem: (item) => toStorageFileItem(item),
      emptyMessage: ({ keyword, date, storageKind }, response) => (storageKind === STORAGE_KINDS.CLICKHOUSE
        // The Service says which: nothing matched, or the listing failed.
        ? sanitizeBackendUserMessage(response?.message, t('source.search.clickhouse.none'))
        : t(date ? 'source.search.storage.noMatchOn' : 'source.search.storage.noMatch', { keyword, date })),
      // Picks of ClickHouse tables belong to the date they were searched
      // with: a search on another date starts a new selection.
      onSearch: (state, { storageKind, date }) => (storageKind === STORAGE_KINDS.CLICKHOUSE
        && (state.selectedStorageFiles || []).length && String(state.storageSelectionDate || '') !== date
        ? { selectedStorageFiles: [], storageSelectionDate: date, ...STALE_DATAFRAME_PATCH }
        : { storageSelectionDate: (state.selectedStorageFiles || []).length ? state.storageSelectionDate : date }),
      onEmpty: (response) => {
        // Where the backend looked (storage paths, raw errors) is internal:
        // only administrators see it, as a notification.
        const { basePath, errors } = response.diagnostics;
        const errorText = errors ? (Array.isArray(errors) ? errors.join('\n') : String(errors)) : '';
        if (can('users:manage') && (basePath || errorText)) {
          notify({
            title: 'No storage files found',
            message: [basePath && `Searched in ${basePath}`, errorText].filter(Boolean).join('\n'),
            level: errorText ? 'warning' : 'info',
            source: windowItem.title,
          });
        }
      },
    },
    elastic: {
      fields: { status: 'elasticSearchStatus', results: 'elasticSearchResults', hasMore: 'elasticSearchHasMore', message: 'elasticSearchMessage', last: 'elasticSearchLast' },
      preparing: t('source.search.elastic.preparing'),
      emptyKeyword: t('source.search.elastic.emptyKeyword'),
      failure: t('source.search.elastic.failure'),
      readInput: (state) => {
        const strict = state.searchMode === 'strict';
        const columnList = strict ? sourceDefaults.search.strictColumns : sourceDefaults.search.fuzzyColumns;
        return {
          keyword: sanitizeText(state.searchQuery || '', { maxLength: 500 }).trim(),
          dateFrom: String(state.elasticSearchDateFrom || '').trim(),
          dateTo: String(state.elasticSearchDateTo || '').trim(),
          strict,
          column: columnList.includes(state.elasticColumn) ? state.elasticColumn : '',
        };
      },
      validate: ({ strict, column, dateFrom, dateTo }) => {
        if (strict && !column) return t('source.search.elastic.strictNeedsColumn');
        if (dateFrom && dateTo && dateFrom > dateTo) return t('source.search.elastic.badRange');
        return '';
      },
      request: ({ strict, column, dateFrom, dateTo }) => ({ hybrid: true, strictMode: strict, searchColumn: column, dateFrom, dateTo }),
      mapItem: (item, { strict, column }) => toHybridResultItem(item, { strict, column }),
      emptyMessage: ({ keyword, dateFrom, dateTo, column }) => {
        const range = dateFrom && dateTo
          ? (dateFrom === dateTo ? t('source.search.elastic.on', { date: dateFrom }) : t('source.search.elastic.between', { from: dateFrom, to: dateTo }))
          : dateFrom ? t('source.search.elastic.from', { date: dateFrom }) : dateTo ? t('source.search.elastic.upTo', { date: dateTo }) : '';
        const inColumn = column ? t('source.search.elastic.inColumn', { column: column.replace(/_/g, ' ') }) : '';
        return t('source.search.elastic.noMatch', { keyword, column: inColumn, range });
      },
    },
  };

  const runPagedSearch = async (kind, { more = false } = {}) => {
    const config = SEARCH_KINDS[kind];
    const { fields } = config;
    const key = modeKey;
    const read = () => sourceStateRef.current[key] || {};
    const patch = (values) => patchModeState(values, key);
    const state = read();
    const last = state[fields.last] || {};
    const input = more ? last : config.readInput(state);
    const sourceSessionId = normalizeWindowSessionId(windowItem);

    if (!input.keyword && !config.allowEmptyKeyword?.(input)) {
      setValidationMessage(config.emptyKeyword);
      return;
    }
    const invalid = config.validate?.(input);
    if (invalid) {
      setValidationMessage(invalid);
      return;
    }
    if (!sourceSessionId) {
      setValidationMessage('Source session is not ready yet.');
      return;
    }
    setValidationMessage('');
    const context = more ? last : { ...input, nextOffset: 0 };
    const offset = more ? (Number.isFinite(last.nextOffset) ? last.nextOffset : (state[fields.results] || []).length) : 0;
    patch(more
      ? { [fields.status]: 'loading_more' }
      : {
        ...(config.onSearch?.(state, input) || {}),
        [fields.status]: 'loading',
        [fields.results]: [],
        [fields.hasMore]: false,
        [fields.message]: '',
        [fields.last]: context,
        preparing: config.preparing,
      });

    const request = trackRequest(windowItem.id);
    try {
      const response = await searchSourceFiles(apiFetch, {
        sourceSessionId,
        keyword: context.keyword,
        date: context.date,
        offset,
        ...config.request(context),
        signal: request.signal,
        onQueued: ({ jobId }) => setActiveJob(windowItem.id, 'search', jobId),
      });
      if (request.signal.aborted || read()[fields.last] !== context) return;
      const items = response.results.map((item) => config.mapItem(item, context)).filter((item) => item.name);
      const nextOffset = response.nextOffset ?? offset + response.results.length;
      const results = more ? [...(read()[fields.results] || []), ...items] : items;
      let message = '';
      if (results.length === 0) {
        message = config.emptyMessage(context, response);
        config.onEmpty?.(response);
      }
      // S-7 (Service, 2026-12-27): 100,000 matches or more, or a search too
      // broad for Elastic, come back as one result {type: "hive", size,
      // has_more: 1, message}: the dataframe is made with a Hive fetch.
      const hive = response.results.find((item) => item && item.type === 'hive' && (item.has_more === 1 || item.has_more === true || item.has_more === '1'));
      if (hive) message = sanitizeBackendUserMessage(hive.message, 'Too many matches to list: the dataframe is made with a Hive fetch.');
      patch({
        [fields.status]: 'done',
        [fields.last]: { ...context, nextOffset },
        [fields.results]: results,
        [fields.hasMore]: response.hasMore && response.results.length > 0,
        [fields.message]: message,
        ...(more ? {} : { preparing: '' }),
      });
    } catch (error) {
      if (error?.name === 'AbortError' || request.signal.aborted || read()[fields.last] !== context) return;
      log.error(`${kind} search failed`, { status: error?.status, jobStatus: error?.jobStatus });
      const message = sanitizeBackendUserMessage(error?.data?.message || error?.message, config.failure);
      patch({
        [fields.status]: more ? 'done' : 'error',
        [fields.message]: message,
        ...(more ? {} : { preparing: '' }),
      });
      notify({ title: 'Search failed', message, level: 'error', source: windowItem.title });
    } finally {
      request.release();
      setActiveJob(windowItem.id, 'search', null);
    }
  };

  const runStorageSearch = (options) => runPagedSearch('storage', options);
  const runElasticSearch = (options) => runPagedSearch('elastic', options);

  // The session domain changed (Configuration window, or another Source
  // window) while this mode was connected: the old connection points at the
  // previous domain's endpoints, so disconnect and reconnect with the new
  // domain's defaults. Fields the analyst typed by hand are kept. Never while
  // a job is out (hasSentJob).
  // A realtime dataframe is gone: back to the input that makes a new one,
  // unless a run is there to look at.
  const inputStepPatch = (key, state) => (['dataframe', 'stream'].includes(state?.step) && !hasSentJob(state)
    ? { step: key === 'realtime' ? 'connect' : 'upload' }
    : {});

  const reconnectAfterDomainChange = async (key, previousDefaults, nextDefaults) => {
    const before = sourceStateRef.current[key];
    const mode = key === 'realtime' ? SOURCE_MODES.REALTIME : SOURCE_MODES.BATCH;
    const label = formatDomainLabel(nextDefaults.domain);
    const refreshed = domainDefaultsPatch(before, previousDefaults, nextDefaults);
    const after = { ...before, ...refreshed, connectedTarget: null };
    const what = before.sourceAddressType === 'storage' ? 'storage' : 'source';

    const tracked = trackRequest(windowItem.id);
    const { signal } = tracked;
    patchModeState({
      ...refreshed,
      ...(key === 'realtime' ? { ...STALE_DATAFRAME_PATCH, ...inputStepPatch(key, before) } : {}),
      ...STORAGE_SEARCH_RESET_PATCH,
      preparing: `Domain changed to ${label}: reconnecting the ${what}…`,
      domainReconnect: true,
      sourceStatus: SOURCE_STATUSES.DISCONNECTING,
      sourceMessage: displaySourceMessage(SOURCE_STATUSES.DISCONNECTING),
    }, key);
    try {
      if (before.toolStatus === TOOL_STATUSES.CONNECTED) {
        await disconnectTool(apiFetch, buildToolDisconnectPayload(), { signal }).catch(() => null);
        if (signal.aborted) return;
      }
      await disconnectSource(apiFetch, buildSourcePayload(before, previousDefaults, mode), { signal }).catch(() => null);
      if (signal.aborted) return;
      patchModeState({
        sourceStatus: SOURCE_STATUSES.CONNECTING,
        sourceMessage: displaySourceMessage(SOURCE_STATUSES.CONNECTING),
        toolStatus: TOOL_STATUSES.IDLE,
        toolMessage: displayToolMessage(TOOL_STATUSES.IDLE),
      }, key);
      const validationError = validateSourcePayload(after, nextDefaults);
      const result = validationError
        ? { ok: false, message: validationError }
        : await connectSource(apiFetch, buildSourcePayload(after, nextDefaults, mode), { signal });
      if (signal.aborted) return;
      if (!result.ok) {
        patchModeState({ preparing: '', domainReconnect: false, sourceStatus: SOURCE_STATUSES.DISCONNECTED, sourceMessage: result.message || displaySourceMessage(SOURCE_STATUSES.DISCONNECTED) }, key);
        notify({
          title: 'Disconnected after domain change',
          message: `The session moved to the ${label} domain and the ${what} could not reconnect (${result.message || 'connection failed'}). Review the values and connect again.`,
          level: 'warning',
          source: windowItem.title,
        });
        return;
      }
      const nextStatus = sourceStatusFromMessage(result.message || 'Connection established!');
      patchModeState({
        preparing: '', domainReconnect: false, sourceStatus: nextStatus, sourceMessage: displaySourceMessage(nextStatus),
        connectedTarget: after.sourceAddressType === 'storage' ? null : { ...resolvedBrokerTarget(after, nextDefaults), addressType: after.sourceAddressType },
      }, key);
      notify({
        title: `Reconnected to ${label}`,
        message: `The session domain changed, so the ${what} connection was re-established with the ${label} endpoints${nextDefaults.storage.path && what === 'storage' ? ` (${nextDefaults.storage.path})` : ''}. Previous search results were cleared.`,
        level: 'info',
        source: windowItem.title,
      });
    } catch (error) {
      if (signal.aborted) return;
      log.error('Reconnect after domain change failed', { status: error?.status });
      patchModeState({ preparing: '', domainReconnect: false, sourceStatus: SOURCE_STATUSES.DISCONNECTED, sourceMessage: displaySourceMessage(SOURCE_STATUSES.DISCONNECTED) }, key);
      notify({
        title: 'Disconnected after domain change',
        message: `The session moved to the ${label} domain and the ${what} could not reconnect. Connect again to continue.`,
        level: 'warning',
        source: windowItem.title,
      });
    } finally {
      tracked.release();
    }
  };

  // Storage / Elastic pages connect on their own with the configured default
  // storage (the form starts collapsed). Once per input visit: a manual
  // disconnect, a failure or a custom target is never retried automatically.
  const autoConnectRef = windowRef(windowItem.id, 'storageAutoConnect', { kind: '' });
  const handleSourceActionRef = useRef(handleSourceAction);
  handleSourceActionRef.current = handleSourceAction;
  const storageAutoConnectKind = isStorageInput && modeState.step === 'upload' ? modeState.selectedConnectionType : '';
  useEffect(() => {
    if (!storageAutoConnectKind) {
      autoConnectRef.current.kind = '';
      return;
    }
    if (autoConnectRef.current.kind === storageAutoConnectKind) return;
    const state = sourceStateRef.current.batch || {};
    const ready = hasConfiguration && Boolean(normalizeWindowSessionId(windowItem));
    if (!ready || isSourceBusy(state) || state.preparing) return;
    autoConnectRef.current.kind = storageAutoConnectKind;
    // ClickHouse has no default to connect by itself: the analyst connects
    // it, so its form stays open until it is connected.
    if (usesClickHouse(state) && state.sourceStatus !== SOURCE_STATUSES.CONNECTED) return;
    // Every visit starts with the form collapsed (also for windows opened
    // before this default existed).
    if (!state.storageToolbarCollapsed) patchModeState({ storageToolbarCollapsed: true }, 'batch');
    if (state.sourceStatus === SOURCE_STATUSES.CONNECTED) return;
    if (state.storageUseDefault === false) {
      setValidationMessage(`A custom storage target is set, so it was not connected automatically.${OPEN_FORM_HINT}`);
      return;
    }
    if (!sourceDefaults.storage.address) {
      setValidationMessage(`No default storage address is configured, so the storage was not connected automatically.${OPEN_FORM_HINT}`);
      return;
    }
    handleSourceActionRef.current({ auto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageAutoConnectKind, hasConfiguration, sourceDefaults.storage.address, windowItem.sourceSessionId]);

  // Message broker page (batch broker input and realtime connect): connect
  // the configured Kafka broker / REST API on the analyst's behalf (the tool
  // follows on Continue; with the earlier page, SOURCE_FLOW off, right away). Once per visit, like the storage pages; a manual disconnect or a
  // failure is never retried automatically.
  const brokerAutoConnectRef = windowRef(windowItem.id, 'brokerAutoConnect', { visit: '' });
  const brokerAutoConnectVisit = (activeMode === SOURCE_MODES.BATCH && modeState.step === 'upload' && modeState.selectedConnectionType === 'broker')
    || (activeMode === SOURCE_MODES.REALTIME && modeState.step === 'connect')
    ? modeKey
    : '';
  const runToolConnectRef = useRef(runToolConnect);
  runToolConnectRef.current = runToolConnect;
  useEffect(() => {
    if (!brokerAutoConnectVisit) {
      brokerAutoConnectRef.current.visit = '';
      return;
    }
    if (brokerAutoConnectRef.current.visit === brokerAutoConnectVisit) return;
    const key = brokerAutoConnectVisit;
    const initial = sourceStateRef.current[key] || {};
    const ready = hasConfiguration && Boolean(normalizeWindowSessionId(windowItem));
    if (!ready || isSourceBusy(initial) || isToolBusy(initial) || initial.preparing) return;
    brokerAutoConnectRef.current.visit = key;
    // Like the storage pages: every visit starts with the form collapsed, and
    // only the configured default connects on its own.
    if (SOURCE_FLOW) {
      if (!initial.brokerToolbarCollapsed) patchModeState({ brokerToolbarCollapsed: true }, key);
      if (initial.sourceStatus === SOURCE_STATUSES.CONNECTED) return;
      // (Restored, and connected when it was kept: the analyst chose to
      // restore it, so its own target connects once too.)
      const reconnect = initial.reconnect === true;
      if (reconnect) patchModeState({ reconnect: false }, key);
      if (!brokerUsesDefault(initial, sourceDefaults) && !reconnect) {
        setValidationMessage(`A custom broker target is set, so it was not connected automatically.${OPEN_FORM_HINT}`);
        return;
      }
      const missing = reconnect ? '' : missingBrokerDefault(initial);
      if (missing) {
        setValidationMessage(`${missing} It was not connected automatically.${OPEN_FORM_HINT}`);
        return;
      }
      handleSourceActionRef.current({ auto: true });
      return;
    }

    const isKafka = initial.sourceAddressType !== 'api';
    const label = isKafka ? 'Kafka broker' : 'REST API';
    const toolLabel = (sourceDefaults.tool.name || 'neo4j') === 'neo4j' ? 'Neo4j' : sourceDefaults.tool.name;

    // Tool: only with complete saved credentials (a typed password or the
    // configuration's saved-secret reference).
    const autoConnectTool = async () => {
      const state = sourceStateRef.current[key] || {};
      if (!isSourceReady(state) || state.toolStatus === TOOL_STATUSES.CONNECTED || isToolBusy(state)) return;
      const hasPassword = Boolean(getSecret(windowItem.id, key)) || isMaskedSecret(state.toolPassword);
      if (!state.toolUrl || !state.toolUsername || !hasPassword) {
        setToolValidationMessage(`${toolLabel} was not connected automatically: complete its ${!state.toolUrl ? 'URL' : !state.toolUsername ? 'username' : 'password'}, then connect the tool.`);
        return;
      }
      await runToolConnectRef.current(key);
    };

    (async () => {
      if (initial.sourceStatus !== SOURCE_STATUSES.CONNECTED) {
        if (!initial.brokerAddress || (isKafka && !initial.topic)) {
          setValidationMessage(`No default ${label}${isKafka ? ' address and topic are' : ' address is'} configured, so it was not connected automatically. Enter ${isKafka ? 'them' : 'it'} and press Connect.`);
          return;
        }
        await handleSourceActionRef.current({ auto: true });
      }
      await autoConnectTool();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brokerAutoConnectVisit, hasConfiguration, windowItem.sourceSessionId]);

  const reconnectAfterDomainChangeRef = useRef(reconnectAfterDomainChange);
  reconnectAfterDomainChangeRef.current = reconnectAfterDomainChange;
  // The defaults this window last applied. Kept per window (not per mount):
  // in docked mode the body is unmounted while another tab is active, and a
  // change made meanwhile must still be applied when it comes back.
  const lastDefaultsRef = windowRef(windowItem.id, 'lastAppliedDefaults', sourceDefaults);
  // A job sent to the Service is queued on a worker with the configuration it
  // was sent with (analyst, 2026-11-24). A change made since never touches it,
  // its connection or its result on screen; it waits here and applies once the
  // window is ready for the next job. Per mode: the defaults last applied.
  const waitingDefaultsRef = windowRef(windowItem.id, 'waitingDefaults', { batch: null, realtime: null });
  const sentJobs = ['batch', 'realtime'].map((key) => hasSentJob(sourceState[key]) || holdsDataframe(key, sourceState[key])).join();
  useEffect(() => {
    const last = lastDefaultsRef.current;
    lastDefaultsRef.current = sourceDefaults;
    if (!last || !sourceDefaults.domain) return;
    ['batch', 'realtime'].forEach((key) => {
      const from = waitingDefaultsRef.current[key] || last;
      if (from === sourceDefaults) return;
      if (hasSentJob(sourceStateRef.current[key]) || holdsDataframe(key, sourceStateRef.current[key])) {
        waitingDefaultsRef.current[key] = from;
        if (last !== sourceDefaults && last.domain && last.domain !== sourceDefaults.domain && isStreamActive(sourceStateRef.current[key])) {
          appendStreamLog(windowItem.id, `Domain changed to ${formatDomainLabel(sourceDefaults.domain)}. This run keeps the configuration it was sent with; the change applies to the next one.`);
        }
        return;
      }
      const pendingReconnect = sourceStateRef.current[key]?.sourceStatus === SOURCE_STATUSES.CONNECTED
        && from.domain && from.domain !== sourceDefaults.domain;
      if (pendingReconnect && !isOnTop) {
        waitingDefaultsRef.current[key] = from;
        return;
      }
      waitingDefaultsRef.current[key] = null;
      applyDefaults(key, from);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceDefaults, sentJobs, isOnTop]);
  const applyDefaults = (key, previous) => {
    const hasTypedPassword = (key) => Boolean(getSecret(windowItem.id, key)) || Boolean(sourceStateRef.current[key]?.toolPasswordTyped);
    const state = sourceStateRef.current[key];
    if (!state) return;
    if (previous.domain && previous.domain !== sourceDefaults.domain) {
      if (state.sourceStatus === SOURCE_STATUSES.CONNECTED) {
        reconnectAfterDomainChangeRef.current(key, previous, sourceDefaults);
        const ref = configDefaultsPatch(state, previous, sourceDefaults, { hasTypedPassword: hasTypedPassword(key) });
        if ('toolPasswordRef' in ref) patchModeState({ toolPasswordRef: ref.toolPasswordRef, toolPassword: ref.toolPassword }, key);
        return;
      }
      // Not connected: refresh default-held fields. A batch dataframe is kept
      // and labelled with its domain; a realtime one reads live under the new.
      const hasDataframe = state.dataframeStatus && state.dataframeStatus !== DATAFRAME_STATUSES.NONE;
      const refreshed = configDefaultsPatch(state, previous, sourceDefaults, { hasTypedPassword: hasTypedPassword(key) });
      if (hasDataframe || Object.keys(refreshed).length) {
        patchModeState({ ...refreshed, ...(hasDataframe ? STORAGE_SEARCH_RESET_PATCH : {}), ...(hasDataframe && key === 'realtime' ? { ...STALE_DATAFRAME_PATCH, ...inputStepPatch(key, state) } : {}) }, key);
      }
      return;
    }
    // Same domain, configuration saved / reset / imported: move fields still
    // holding the old defaults (tool URL, user, database, saved password
    // ref, broker, topic) to the new ones. A live connection is kept; the
    // new values apply on the next connect.
    const refreshed = configDefaultsPatch(state, previous, sourceDefaults, { hasTypedPassword: hasTypedPassword(key), onlyChanged: true });
    if (Object.keys(refreshed).length) patchModeState(refreshed, key);
  };

  // Session-wide domain switch (same request as production's Configuration
  // window). The backend re-projects storage path, tables and defaults from the
  // domain; every window reads the new configuration from the session.
  const switchDomain = async (domain) => {
    const nextDomain = String(domain || '').trim();
    if (!nextDomain || nextDomain === sourceDefaults.domain) return;
    // Analysts may switch domain without config:write (R2-18).
    if (!(can('config:read') && can('analysis:run')) && !requirePermission('config:write', 'switch the domain')) return;
    if (!mainSessionId) {
      setValidationMessage('Session is still initializing. Please try again in a moment.');
      return;
    }
    setValidationMessage('');
    patchModeState({ preparing: `Switching domain to ${formatDomainLabel(nextDomain)}…` });
    const request = trackRequest(windowItem.id);
    try {
      const switched = await switchSessionDomain(apiFetch, mainSessionId, nextDomain, { signal: request.signal });
      if (request.signal.aborted) {
        if (switched?.configuration && Object.keys(switched.configuration).length) setConfiguration(switched.configuration);
        return;
      }
      if (!isSuccessResponse(switched.data)) {
        const message = sanitizeBackendUserMessage(switched.data?.message || switched.data?.error, `Could not switch to ${formatDomainLabel(nextDomain)}.`);
        patchModeState({ preparing: '' });
        notify({ title: 'Domain switch failed', message, level: 'warning', source: windowItem.title });
        return;
      }
      let nextConfiguration = switched.configuration;
      if (!nextConfiguration || typeof nextConfiguration !== 'object' || !nextConfiguration.domain_connections) {
        nextConfiguration = (await loadSessionConfiguration(apiFetch, mainSessionId)).configuration;
        if (request.signal.aborted) return;
      }
      setConfiguration({
        ...(nextConfiguration || {}),
        active_domain: nextConfiguration?.active_domain || nextDomain,
        domain: nextConfiguration?.domain || nextDomain,
      });
      patchModeState({
        preparing: '',
        ...(hasSentJob(sourceStateRef.current[modeKey]) ? {} : STORAGE_SEARCH_RESET_PATCH),
        ...(modeKey === 'realtime' && !hasSentJob(sourceStateRef.current[modeKey]) ? { ...STALE_DATAFRAME_PATCH, ...inputStepPatch(modeKey, sourceStateRef.current[modeKey]) } : {}),
      });
      notify({
        title: 'Domain switched',
        message: `The session now uses the ${formatDomainLabel(nextDomain)} domain. Storage path and defaults were updated.`,
        level: 'success',
        source: windowItem.title,
      });
    } catch (error) {
      if (error?.name === 'AbortError' || request.signal.aborted) {
        // The backend may already have switched (there is no job cancel yet,
        // backend request B-7): reload so the UI matches the session again.
        loadSessionConfiguration(apiFetch, mainSessionId)
          .then(({ configuration: reloaded }) => {
            if (reloaded && typeof reloaded === 'object' && Object.keys(reloaded).length) setConfiguration(reloaded);
          })
          .catch(() => {});
        return;
      }
      log.error('Domain switch failed', { status: error?.status });
      patchModeState({ preparing: '' });
      notify({
        title: 'Domain switch failed',
        message: sanitizeBackendUserMessage(error?.data?.message || error?.message, 'Failed to switch the domain. Please try again.'),
        level: 'error',
        source: windowItem.title,
      });
    } finally {
      request.release();
    }
  };

  // "Esc or click here to cancel" on the load screen: abort whatever is in
  // flight for this window, ask the Service to stop the queued search or
  // dataframe job (B-7), and roll the busy statuses back.
  const cancelBusyAction = () => {
    const remade = dataframeRemakeRef.current;
    dataframeRemakeRef.current = '';
    ['search', 'dataframe'].forEach((kind) => {
      const jobId = getActiveJob(windowItem.id, kind);
      if (jobId) cancelJob(apiFetch, jobId);
    });
    abortSourceRequests(windowItem.id);
    // Requests of both modes share the window's controllers, so roll back
    // every mode that was busy (e.g. a domain reconnect running for both).
    ['batch', 'realtime'].forEach((key) => {
      const state = sourceStateRef.current[key] || {};
      const sourcePatch = state.domainReconnect
        ? { domainReconnect: false, connectedKind: '', sourceStatus: SOURCE_STATUSES.DISCONNECTED, sourceMessage: 'Disconnected: the domain changed. Connect again to use the new domain.' }
        : state.sourceStatus === SOURCE_STATUSES.CONNECTING
          ? { sourceStatus: SOURCE_STATUSES.IDLE, sourceMessage: displaySourceMessage(SOURCE_STATUSES.IDLE) }
          : state.sourceStatus === SOURCE_STATUSES.DISCONNECTING
            ? { sourceStatus: SOURCE_STATUSES.CONNECTED, sourceMessage: displaySourceMessage(SOURCE_STATUSES.CONNECTED) }
            : {};
      const toolPatch = state.toolStatus === TOOL_STATUSES.CONNECTING
        ? { toolStatus: TOOL_STATUSES.IDLE, toolMessage: displayToolMessage(TOOL_STATUSES.IDLE) }
        : state.toolStatus === TOOL_STATUSES.DISCONNECTING
          ? { toolStatus: TOOL_STATUSES.CONNECTED, toolMessage: displayToolMessage(TOOL_STATUSES.CONNECTED) }
          : {};
      patchModeState({
        preparing: '',
        ...sourcePatch,
        ...toolPatch,
        ...(state.uploadStatus === UPLOAD_STATUSES.UPLOADING ? { uploadStatus: UPLOAD_STATUSES.IDLE } : {}),
        ...(state.storageSearchStatus === 'loading' ? { storageSearchStatus: 'idle', storageSearchLast: null } : {}),
        ...(state.storageSearchStatus === 'loading_more' ? { storageSearchStatus: 'done' } : {}),
        ...(state.elasticSearchStatus === 'loading' ? { elasticSearchStatus: 'idle', elasticSearchLast: null } : {}),
        ...(state.elasticSearchStatus === 'loading_more' ? { elasticSearchStatus: 'done' } : {}),
        // A remake from Map columns keeps the dataframe it was replacing.
        ...(state.dataframeStatus === DATAFRAME_STATUSES.CREATING
          ? (remade === key
            ? { dataframeStatus: DATAFRAME_STATUSES.READY, dataframeMessage: '' }
            : { dataframeStatus: DATAFRAME_STATUSES.NONE, dataframeMessage: '', ...(state.step === 'dataframe' ? { step: key === 'realtime' ? 'connect' : 'upload' } : {}) })
          : {}),
      }, key);
    });
    notify({ title: 'Cancelled', message: remade ? 'The dataframe was not made again; the one you had is kept.' : 'The running action was stopped.', level: 'info', source: windowItem.title });
  };

  if (isChoosing) {
    return (
      <div className="workspace_window_body source_window_body">
        <ModeChooser
          sourceSessionId={normalizeWindowSessionId(windowItem)}
          initialMode={sourceState.lastMode}
          initialConnectionType={sourceState.lastMode === SOURCE_MODES.REALTIME ? 'broker' : sourceState.batch.selectedConnectionType}
          onSelectMode={selectMode}
          onOpenConfiguration={configAccess.canRead ? openConfigurationWindow : null}
          onSetUpConnection={configAccess.canWrite ? openConnectionSettings : null}
          connectionLock={connectionLock}
          defaults={sourceDefaults}
          capacity={<SourceCapacity />}
          access={access}
          onCopySession={copySessionId}
        />
      </div>
    );
  }

  return (
    <div className="workspace_window_body source_window_body">
      <div className={`source_window_workspace${SOURCE_FRAME_CLASS}`}>
        <header className="source_window_choose_header">
          <SourceWindowHeading
            icon={modeState.step === 'upload' ? ({ storage: 'hadoop', search: 'elastic', broker: 'kafka' })[modeState.selectedConnectionType] || 'upload' : activeMode === SOURCE_MODES.REALTIME ? 'realtime' : 'source'}
            title="Analysis Source"
            subtitle={(activeWorkflowStep?.label ? activeWorkflowStep.label + ' · ' : '') + (activeWorkflowStep?.value || 'Continue configuring this source window.')}
            tags={[
              { label: modeLabels[activeMode] || 'Source' },
              { label: 'Step ' + (Math.max(activeStepIndex, 0) + 1) + ' of ' + workflowSteps.length, tone: 'muted' },
            ]}
          >
            <SessionBadge sessionId={normalizeWindowSessionId(windowItem)} onCopySession={copySessionId} graphLink={<SourceGraphLink windowId={windowItem.id} />} />
          </SourceWindowHeading>
        </header>
        <div className={'source_window_workflow_shell' + (SOURCE_FLOW ? ' source_window_flow is-steps' : '')}>
          {SOURCE_FLOW ? (
            <SourceSteps
              activeStep={modeState.step}
              steps={workflowSteps}
              accessibleSteps={accessibleSteps}
              connection={connectionById(activeMode === SOURCE_MODES.REALTIME ? 'broker' : modeState.selectedConnectionType)}
              domainLabel={formatDomainPillarLabel(sourceDefaults.domain) + ' · ' + (activeMode === SOURCE_MODES.REALTIME ? 'Live' : 'Batch')}
              capacity={<SourceCapacity />}
              onStepChange={(step) => patchModeState({ step })}
            />
          ) : (
            <WorkflowTimeline
              activeStep={modeState.step}
              steps={workflowSteps}
              accessibleSteps={accessibleSteps}
              onStepChange={(step) => patchModeState({ step })}
            />
          )}
          <WorkflowBody
          mode={activeMode}
          modeState={modeState}
          windowId={windowItem.id}
          validationMessage={validationMessage}
          toolValidationMessage={toolValidationMessage}
          // The connection uses the session's active_tool: shown first, as
          // the one in use (2026-12-24).
          toolOptions={[sourceDefaults.tool.name || 'neo4j', ...sourceDefaults.tool.options.filter((tool) => tool !== (sourceDefaults.tool.name || 'neo4j'))]}
          defaults={sourceDefaults}
          // A connect / disconnect the account may not do is withheld: its
          // button is not shown (and disabled where it is).
          handlers={{
            onSourceAction: (modeState.sourceStatus === SOURCE_STATUSES.CONNECTED ? access.canDisconnect : access.canConnect) ? handleSourceAction : null,
            onToolAction: (modeState.toolStatus === TOOL_STATUSES.CONNECTED ? access.canDisconnect : access.canConnect) ? handleToolAction : null,
            onStorageSearch: runStorageSearch,
            onStorageKindChange: access.canConnect ? selectStorageKind : null,
            onElasticSearch: runElasticSearch,
            onSwitchDomain: access.canSwitchDomain ? switchDomain : null,
          }}
          sessionId={normalizeWindowSessionId(windowItem)}
          streamLogLines={streamLogLines}
          dataframeNotice={dataframeNoticeOf(modeState)}
          // Only a batch run can keep going without its user: not shown on live runs (2026-12-24).
          keepRunning={activeMode === SOURCE_MODES.REALTIME ? null : <UnattendedSwitch taskId={streamTaskRef.current || ''} className="is-source" />}
          onPatchModeState={patchModeState}
          onOpenConfiguration={configAccess.canRead ? openConfigurationWindow : null}
          onOpenLibrary={configAccess.canRead ? openLibrariesWindow : null}
          onOpenFilter={openFilter}
          onOpenMapping={canMapColumns ? openMapping : null}
        />
        </div>
        {filterOpen && modeState.dataframeInfo ? (
          <DataframeFilterDialog
            columns={modeState.dataframeInfo.columns || []}
            totalRows={modeState.dataframeInfo.totalRows}
            {...inUseOf(modeState)}
            initial={modeState.dataframeFilter}
            onPreview={(dataframeFilter) => previewDataframeFilter(apiFetch, {
              sourceSessionId: normalizeWindowSessionId(windowItem),
              dataframeFilter,
              ...(modeState.dataframeAction === 'Source / Target Mapping' ? { source: modeState.sourceColumn || '', target: modeState.targetColumn || '' } : {}),
            })}
            onApply={(dataframeFilter) => {
              patchModeState({ dataframeFilter });
              setFilterOpen(false);
              setValidationMessage('');
            }}
            onCancel={() => setFilterOpen(false)}
          />
        ) : null}
        {mappingOpen && !busyLabel && modeState.dataframeInfo?.sourceColumns ? (
          <DataframeMappingDialog
            info={modeState.dataframeInfo}
            draft={modeState.dataframeMappingDraft || null}
            required={requiredFields}
            domainLabel={formatDomainLabel(modeState.dataframeDomain || sourceDefaults.domain)}
            message={mappingMessage}
            onApply={(ownMapping, dataframeMappingDraft) => {
              setMappingOpen(false);
              setMappingMessage('');
              patchModeState({ dataframeMappingDraft });
              prepareDataframe({ ownMapping });
            }}
            onCancel={(dataframeMappingDraft) => {
              setMappingOpen(false);
              setMappingMessage('');
              patchModeState({ dataframeMappingDraft });
            }}
          />
        ) : null}
        {busyLabel ? <WindowLoadScreen overlay label={busyLabel} onCancel={cancelBusyAction} /> : null}
        <footer className="source_window_choose_footer">
          <span>
            <svg className="window_footer_info_icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            {footerMessage}
          </span>
          <div>
            {keptDomain ? (
              <span className="source_window_continue_blockers linkx_tooltip_anchor" role="status" aria-live="polite" data-tooltip={dataframeNoticeOf(modeState)}>
                <span className="source_window_required_badge_dot" aria-hidden="true" />
                <span className="source_window_continue_blockers_label">Window domain</span>
                <b>{formatDomainLabel(keptDomain) + ' · session on ' + formatDomainLabel(sourceDefaults.domain)}</b>
              </span>
            ) : null}
            {continueBlockers.length > 0 && (
              <span className="source_window_continue_blockers" role="status" aria-live="polite">
                <span className="source_window_required_badge_dot" aria-hidden="true" />
                <span className="source_window_continue_blockers_label">To continue</span>
                {continueBlockers.map((blocker) => <b key={blocker}>{blocker}</b>)}
              </span>
            )}
            {/* Terminate is not shown to an account without analysis:run
                (2026-12-24), and Back does not take its place while the run goes. */}
            {isStreamStep && (isStreamRunning || isStreamTerminating) ? (access.canRun ? (
              <button type="button" className="source_window_terminate_btn" disabled={isStreamTerminating || !access.canRun} onClick={confirmTerminate}>
                {isStreamTerminating ? 'Terminating…' : 'Terminate'}
              </button>
            ) : null) : (
              <button type="button" disabled={isPreparing} onClick={goBackInWorkflow}>Back</button>
            )}
            {isStreamTerminated ? (
              <span
                className={restartBlockedHint ? 'source_window_continue_wrap linkx_tooltip_anchor' : 'source_window_continue_wrap'}
                data-tooltip={restartBlockedHint || undefined}
              >
                <button type="button" className="source_window_restart_btn" disabled={isPreparing || Boolean(restartBlockedHint)} onClick={startStream}>
                  Restart
                </button>
              </span>
            ) : null}
            <span
              className={primaryActionDisabled && primaryBlockedHint ? 'source_window_continue_wrap linkx_tooltip_anchor' : 'source_window_continue_wrap'}
              data-tooltip={primaryActionDisabled && primaryBlockedHint ? primaryBlockedHint : undefined}
            >
              <button
                type="button"
                className={hasStreamRun ? 'source_window_show_results_btn' : undefined}
                disabled={primaryActionDisabled}
                onClick={handlePrimaryAction}
              >
                {continueButtonLabel}
              </button>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
