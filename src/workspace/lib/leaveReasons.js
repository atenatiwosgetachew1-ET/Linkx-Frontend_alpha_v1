// What would be lost by leaving (reload, tab closed, signed out): [] when
// nothing. Runs of other pages and STR alert runs go on at the Service.

import { canSaveAsEvidence } from '../../features/tasks/lib/saveEvidence.js';
import { isTaskUnattended } from '../../features/tasks/lib/unattendedSeats.js';
import { TASK_ORIGINS, isTaskActive } from '../../features/tasks/lib/taskRegistry.js';
import { isRunGraphAvailable, isRunGraphKept } from '../../features/graph/lib/graphLinkFlow.js';
import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';
import { isAnalystNoteInTabOnly } from './analystNote.js';

const count = (items, one, many) => (items === 1 ? one : many.replace('#', items));

// graphChanged(windowId): its graph was drawn or changed here.
// This page's own runs that are going.
export const isRunGoing = (task) => task.origin === TASK_ORIGINS.SOURCE && !task.remote && !task.foreign && isTaskActive(task);
export const ownUnattendedGoing = (tasks = []) => tasks.filter((task) => isRunGoing(task) && isTaskUnattended(task)).length;

// noteUnsaved: the Analyst note has a change the Service has not saved.
// noteTabOnly: the Analyst note's text is kept in this tab only (the Service
// keeps no note for this account): read from the note when not given. A
// reload keeps it, so the reason names only what loses it (owner, 2026-12-26).
// evidenceUnsaved: Service evidence windows changed and not saved as a version.
// configUnsaved: the Configuration window (Domains included) has unsaved
// changes (configDirty.js).
export const leaveReasons = ({ tasks = [], windows = [], can = () => false, graphChanged = () => false, noteUnsaved = false, noteTabOnly = isAnalystNoteInTabOnly(), evidenceUnsaved = 0, strUnsent = 0, configUnsaved = false }) => {
  const own = tasks.filter((task) => task.origin === TASK_ORIGINS.SOURCE && !task.remote && !task.foreign);
  const going = tasks.filter((task) => isRunGoing(task) && isTaskUnattended(task)).length;
  const running = tasks.filter(isRunGoing).length - going;
  const kept = own.filter((task) => task.heldSession).length;
  const unsaved = own.filter((task) => !isTaskActive(task) && !task.heldSession && canSaveAsEvidence(task, can) && isRunGraphAvailable(task, windows) && !isRunGraphKept(task)).length;
  const graphs = windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && graphChanged(item.id)).length;
  return [
    running ? count(running, '1 running analysis will be stopped.', '# running analyses will be stopped.') : '',
    going ? '1 running analysis keeps running (it has a seat).' : '',
    kept ? count(kept, '1 finished background run keeps its session: its graph will be lost.', '# finished background runs keep their sessions: their graphs will be lost.') : '',
    unsaved ? count(unsaved, '1 completed run is not saved as evidence: its graph will be lost.', '# completed runs are not saved as evidence: their graphs will be lost.') : '',
    graphs ? count(graphs, '1 graph was drawn or changed here: those changes will be lost.', '# graphs were drawn or changed here: those changes will be lost.') : '',
    evidenceUnsaved ? count(evidenceUnsaved, '1 evidence graph was changed and not saved to evidence: those changes will be lost.', '# evidence graphs were changed and not saved to evidence: those changes will be lost.') : '',
    strUnsent ? count(strUnsent, '1 STR alert has extracted results that were not sent: they will be lost.', '# STR alerts have extracted results that were not sent: they will be lost.') : '',
    noteUnsaved ? 'The Analyst note has a change that is not saved yet: it may be lost.' : '',
    noteTabOnly ? 'The Analyst note is kept in this tab only: reloading, closing the tab or signing out loses it.' : '',
    configUnsaved ? 'Configuration has changes that are not saved: they will be lost.' : '',
  ].filter(Boolean);
};
