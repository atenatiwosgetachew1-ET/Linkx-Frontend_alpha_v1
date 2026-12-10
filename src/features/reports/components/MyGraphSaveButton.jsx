import React, { useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { AuthContext } from '../../../auth/authContext.js';
import StrokeIcon from '../../../shared/icons/StrokeIcon.jsx';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import {
  MY_GRAPHS_PERMISSION, forgetMyGraphWindow, isMyGraphChanged, myGraphOf, myGraphSaveBlock, offersMyGraphs, saveWindowToMyGraphs, settleMyGraphWindow,
} from '../lib/myGraphs.js';
import MyGraphSaveDialog from './MyGraphSaveDialog.jsx';

// The formal save icon (a floppy disk), as Save to evidence and Save to STR
// results: only one of the three ever shows in a window.
const SAVE_ICON = ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'];
const noopSubscribe = () => () => {};

// Save to My graphs (B-67; owner 2026-12-03: a save button that opens a
// popup to name the graph), beside Redo in a Graph window. The popup names
// a new graph, or saves the next version of the one the window is tied to.
// Only with graph:create, and not in a window that has the evidence or the
// alert save. A dot marks unsaved changes of a graph saved before.
export default function MyGraphSaveButton({ windowItem, stageRef, sourceAnalysisActive = false }) {
  const { apiFetch } = useSession();
  const { notify, requestConfirmation } = useNotifications();
  const { updateWindowMetadata, windows } = useWorkspace();
  const allowed = Boolean(useContext(AuthContext)?.hasPermission?.(MY_GRAPHS_PERMISSION));
  const [dialogHost, setDialogHost] = useState(null);
  const store = hasGraphStore(windowItem.id) ? getGraphStore(windowItem.id) : null;
  // Re-rendered with the graph, so a change shows at once.
  const snapshot = useSyncExternalStore(store ? store.subscribe : noopSubscribe, store ? store.getSnapshot : () => null);
  const tied = myGraphOf(windowItem);
  const offered = allowed && offersMyGraphs(windowItem);
  const blocked = myGraphSaveBlock(snapshot);
  const snapshotNotice = sourceAnalysisActive
    ? 'The source analysis is still running. This saves a snapshot of the graph as it is now. Later results will not appear in this saved version.'
    : snapshot?.status.midRun
      ? 'This graph was loaded while the source analysis was running. Reload it to include any later results before saving.'
      : '';
  const waitingWork = Boolean(windowItem.metadata?.graphAnalystWork);

  // What it shows once opened (and its pins and views are in) counts as saved.
  useEffect(() => {
    if (tied && !blocked && !waitingWork) settleMyGraphWindow(windowItem);
  });
  useEffect(() => () => forgetMyGraphWindow(windowItem.id), [windowItem.id]);

  if (!offered) return null;

  // -> { ok, message } for the popup (closed here on success).
  const save = async ({ name, note, asNew }, baseVersion = null) => {
    const result = await saveWindowToMyGraphs(apiFetch, windowItem, { windows, ...(asNew || !tied ? { name, note } : { note, baseVersion }) });
    if (result.conflict) {
      const mine = await requestConfirmation({
        title: 'Saved elsewhere',
        icon: 'warning',
        message: `“${tied.name}” was saved as version ${result.conflict.currentVersion} in another window while you worked. Save this one over it as the next version? The other stays in its history.`,
        confirmText: 'Save mine',
        cancelText: 'Not now',
      });
      return mine ? save({ name, note, asNew }, result.conflict.currentVersion) : { ok: false, message: result.message };
    }
    if (result.ok) {
      updateWindowMetadata(windowItem.id, { metadata: { myGraph: result.saved }, customTitle: result.saved.name });
      setDialogHost(null);
      notify({ title: 'Saved to My graphs', message: result.message, level: 'success', source: windowItem.title });
    }
    return result;
  };

  const changed = Boolean(tied) && isMyGraphChanged(windowItem);
  const tooltip = blocked
    ? `Save to My graphs: ${blocked}`
    : tied
      ? changed
        ? `Changed since it was saved: save “${tied.name}” to My graphs as version ${tied.version + 1}`
        : `Save to My graphs (“${tied.name}”, version ${tied.version})`
      : 'Save to My graphs: keep this graph for yourself, under a name';
  return (
    <>
      <button
        type="button"
        className={`graph_window_icon_button alert_results_save linkx_tooltip_anchor${changed ? ' is-stale' : ' is-fresh'}`}
        aria-label={changed ? 'Save to My graphs (not saved)' : 'Save to My graphs'}
        aria-haspopup="dialog"
        data-tooltip-placement="bottom"
        data-tooltip={tooltip}
        disabled={Boolean(blocked)}
        onClick={() => setDialogHost(stageRef.current)}
      >
        <StrokeIcon d={SAVE_ICON} />
        {changed ? <span className="alert_results_save_dot" aria-hidden="true" /> : null}
      </button>
      {dialogHost ? createPortal(
        <MyGraphSaveDialog
          tied={tied}
          initialName={tied ? tied.name : windowItem.customTitle || ''}
          windowLabel={windowItem.customTitle || windowItem.title}
          snapshotNotice={snapshotNotice}
          saveBlocked={blocked}
          onSave={save}
          onCancel={() => setDialogHost(null)}
        />,
        dialogHost,
      ) : null}
    </>
  );
}
