import React, { useContext } from 'react';

import { AuthContext } from '../../../auth/authContext.js';
import StrokeIcon from '../../../shared/icons/StrokeIcon.jsx';
import { useWorkspaceActions } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { MY_GRAPHS_PERMISSION, MY_GRAPHS_TAB, offersMyGraphs } from '../lib/myGraphs.js';

// An open folder: "take one of mine out", beside the save icon.
const OPEN_ICON = ['M5 19a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l2 3h7a2 2 0 0 1 2 2v1', 'M3.5 19 6 11h15.5l-2.6 7.2a1.2 1.2 0 0 1-1.1.8H5'];

// My graphs, beside the save icon in a Graph window (owner, 2026-12-03):
// takes the analyst to Reports ▸ My graphs, not to a popup (owner's
// decision the same day). The Reports window opens, or comes to the front,
// with that tab shown; opening, renaming and deleting are done there. Shown
// where Save to My graphs is, except in a window linked to a streaming
// Source.
export default function MyGraphOpenButton({ windowItem }) {
  const { openWindow } = useWorkspaceActions();
  const allowed = Boolean(useContext(AuthContext)?.hasPermission?.(MY_GRAPHS_PERMISSION));

  if (!allowed || !offersMyGraphs(windowItem) || windowItem.metadata?.graphLinkSource) return null;

  return (
    <button
      type="button"
      className="graph_window_icon_button linkx_tooltip_anchor"
      aria-label="My graphs"
      data-tooltip-placement="bottom"
      data-tooltip="My graphs: open your saved graphs in Reports"
      onClick={() => openWindow(WORKSPACE_WINDOW_TYPES.REPORTS, {
        title: 'Reports',
        metadata: { reportsTab: MY_GRAPHS_TAB.id, openSeq: Date.now() },
      })}
    >
      <StrokeIcon d={OPEN_ICON} />
    </button>
  );
}
