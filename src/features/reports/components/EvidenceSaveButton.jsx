import React, { useContext, useEffect, useSyncExternalStore } from 'react';

import { AuthContext } from '../../../auth/authContext.js';
import StrokeIcon from '../../../shared/icons/StrokeIcon.jsx';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import {
  EVIDENCE_EDIT_PERMISSION, evidenceWindowState, keepMyEvidence, loadEvidenceVersions, saveEvidenceWindow,
  settleEvidenceWindow, takeTheirEvidence, useEvidenceVersions, versionedEvidenceId,
} from '../lib/evidenceVersions.js';

// The formal save icon (a floppy disk), as Save to STR results.
const SAVE_ICON = ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'];
const noopSubscribe = () => () => {};

// Save to evidence (B-53), beside Redo in a Service evidence Graph window,
// as Save to STR results in an alert's: what was changed here becomes the
// evidence's next version. Only with evidence:edit, and only once the Service
// offers versions. A dot marks unsaved changes.
export default function EvidenceSaveButton({ windowItem }) {
  const { apiFetch } = useSession();
  const { notify, requestConfirmation } = useNotifications();
  const canEdit = Boolean(useContext(AuthContext)?.hasPermission?.(EVIDENCE_EDIT_PERMISSION));
  const snapshot = useEvidenceVersions();
  const evidenceId = versionedEvidenceId(windowItem);
  const store = hasGraphStore(windowItem.id) ? getGraphStore(windowItem.id) : null;
  // Re-rendered with the graph, so a change shows at once.
  useSyncExternalStore(store ? store.subscribe : noopSubscribe, store ? store.getSnapshot : () => null);
  const loaded = store?.getStatus().state === 'ready';

  useEffect(() => {
    if (evidenceId) loadEvidenceVersions(apiFetch, evidenceId);
  }, [apiFetch, evidenceId]);
  // Only an account that may save evidence ties the window to it: without
  // evidence:edit nothing can be saved, so no change is "unsaved" and closing
  // asks nothing (2026-12-25).
  useEffect(() => {
    if (loaded && canEdit) settleEvidenceWindow(windowItem);
  });

  const current = evidenceWindowState(windowItem, snapshot);
  if (!current || !canEdit) return null;
  const reference = windowItem.metadata?.evidence?.externalReferenceId || evidenceId;

  const report = (result, title) => {
    if (result.message) notify({ title, message: result.message, level: result.ok ? 'success' : 'error', source: 'Reports' });
  };
  const resolveConflict = async (conflict) => {
    const keep = await requestConfirmation({
      title: 'Changed elsewhere',
      icon: 'warning',
      message: `${reference} was saved as version ${conflict.currentVersion} by ${conflict.savedBy || 'someone else'} while you worked. Save yours over it as the next version? Theirs stays in the history.`,
      confirmText: 'Keep mine',
      cancelText: 'No',
    });
    if (keep) {
      // Saved over theirs, or not: a failed Keep mine is said as a failure;
      // someone saving again in between asks again.
      const kept = await keepMyEvidence(apiFetch, windowItem);
      if (kept.conflict) noticeConflict(kept);
      else report(kept, kept.ok ? 'Evidence saved' : 'Evidence not saved');
      return;
    }
    const take = await requestConfirmation({
      title: 'Take their version?',
      icon: 'warning',
      message: `Version ${conflict.currentVersion} is drawn here instead, and what you changed in this window is lost.`,
      confirmText: 'Take theirs',
      cancelText: 'Not now',
    });
    if (take) report(await takeTheirEvidence(apiFetch, windowItem), 'Evidence');
  };
  // Changed elsewhere: the notice first ("… was saved by … in the
  // meantime."), then the question what to keep.
  function noticeConflict(result) {
    report(result, 'Evidence not saved');
    resolveConflict(result.conflict);
  }
  const save = async () => {
    if (current.conflict) {
      resolveConflict(current.conflict);
      return;
    }
    const result = await saveEvidenceWindow(apiFetch, windowItem);
    if (result.conflict) noticeConflict(result);
    else report(result, result.ok ? 'Evidence saved' : 'Evidence not saved');
  };

  const version = current.record.currentVersion;
  // A version saved back to the original is not "modified" (as the table's
  // Reverted badge).
  const reverted = current.record.versions?.find((item) => item.version === version)?.kind === 'reverted';
  const savedText = `Saved: version ${version}${!version ? ' (the original)' : reverted ? ' (reverted to the original)' : ' (modified)'}`;
  const tooltip = !loaded
    ? 'The graph has not loaded yet'
    : current.saving
      ? 'Saving to evidence…'
      : current.conflict
        ? 'Saved by someone else in the meantime: choose which version to keep'
        : current.dirty
          ? current.revertedOnly
            ? `Back to the original evidence, not saved: save to make it version ${current.baseVersion + 1}`
            : `Changed since version ${current.baseVersion}: save to evidence as version ${current.baseVersion + 1}`
          : savedText;
  return (
    <button
      type="button"
      className={`graph_window_icon_button alert_results_save linkx_tooltip_anchor${current.dirty || current.conflict ? ' is-stale' : ' is-fresh'}`}
      aria-label={current.dirty ? 'Save to evidence (not saved)' : 'Save to evidence'}
      data-tooltip-placement="bottom"
      data-tooltip={tooltip}
      disabled={current.saving || !loaded || (!current.dirty && !current.conflict)}
      onClick={save}
    >
      <StrokeIcon d={SAVE_ICON} />
      {current.dirty || current.conflict ? <span className="alert_results_save_dot" aria-hidden="true" /> : null}
    </button>
  );
}
