import React, { useContext, useMemo, useReducer, useRef } from 'react';

import { initialWorkspaceState, workspaceReducer } from './workspaceReducer.js';
import { VIEW_ONLY_WINDOW_TYPES, WORKSPACE_ACTIONS, WORKSPACE_WINDOW_LABELS, WORKSPACE_WINDOW_TYPES, getWindowLimitBlock } from './workspaceTypes.js';
import { AuthContext } from '../../auth/authContext.js';
import { SOURCE_PERMISSIONS } from '../../auth/permissions.js';
import { WorkspaceActionsContext, WorkspaceContext } from './workspaceContext.js';
import { useNotifications } from '../../shared/notifications/useNotifications.js';

// Windows an account may not open at all without a permission, from any
// link (owner's decision 2026-11-29): the launcher hides them too.
const WINDOW_READ_PERMISSIONS = {
  [WORKSPACE_WINDOW_TYPES.CONFIGURATION]: SOURCE_PERMISSIONS.CONFIG_READ,
};

function createWorkspaceActions(dispatch, { getWindows, getNextWindowIndex, onLimitReached, isViewOnly, onViewOnly, can, onNotPermitted }) {
  return {
    // The id the next opened window of `type` will get (reducer buildWindowId),
    // for flows that must act on a window right after opening it.
    nextWindowId: (type) => `${type}-${getNextWindowIndex()}`,
    // Returns false when the per-type cap blocked a new window (the reducer
    // then focuses the most recent window of that type instead).
    // View only: only the windows a viewer may reach (VIEW_ONLY_WINDOW_TYPES)
    // open, from anywhere (launcher, links, notices); the rest say why.
    openWindow: (type, options = {}) => {
      if (isViewOnly() && !VIEW_ONLY_WINDOW_TYPES.includes(type)) {
        onViewOnly(type);
        return false;
      }
      const needs = WINDOW_READ_PERMISSIONS[type];
      if (needs && !can(needs)) {
        onNotPermitted(type, needs);
        return false;
      }
      const block = getWindowLimitBlock(getWindows(), type);
      if (block) onLimitReached(block);
      dispatch({
        type: WORKSPACE_ACTIONS.OPEN_WINDOW,
        payload: { ...options, type },
      });
      return !block;
    },
    closeWindow: (id) => dispatch({
      type: WORKSPACE_ACTIONS.CLOSE_WINDOW,
      payload: { id },
    }),
    focusWindow: (id) => dispatch({
      type: WORKSPACE_ACTIONS.FOCUS_WINDOW,
      payload: { id },
    }),
    reorderWindows: (draggedId, targetId) => dispatch({
      type: WORKSPACE_ACTIONS.REORDER_WINDOWS,
      payload: { draggedId, targetId },
    }),
    updateWindowCustomTitle: (id, customTitle) => dispatch({
      type: WORKSPACE_ACTIONS.UPDATE_WINDOW_CUSTOM_TITLE,
      payload: { id, customTitle },
    }),
    updateWindowMetadata: (id, updates) => dispatch({
      type: WORKSPACE_ACTIONS.UPDATE_WINDOW_METADATA,
      payload: { id, updates },
    }),
    setOrientation: (orientation) => dispatch({
      type: WORKSPACE_ACTIONS.SET_ORIENTATION,
      payload: { orientation },
    }),
    toggleOrientation: () => dispatch({
      type: WORKSPACE_ACTIONS.TOGGLE_ORIENTATION,
    }),
    setContextTab: (tab) => dispatch({
      type: WORKSPACE_ACTIONS.SET_CONTEXT_TAB,
      payload: { tab },
    }),
    restoreWindows: (payload) => dispatch({
      type: WORKSPACE_ACTIONS.RESTORE_WINDOWS,
      payload: payload ? {
        ...payload,
        windows: (payload.windows || []).filter((item) => (!isViewOnly() || VIEW_ONLY_WINDOW_TYPES.includes(item?.type))
          && (!WINDOW_READ_PERMISSIONS[item?.type] || can(WINDOW_READ_PERMISSIONS[item.type]))),
      } : payload,
    }),
    clearWindows: () => dispatch({ type: WORKSPACE_ACTIONS.CLEAR_WINDOWS }),
    toggleMinimizeAll: () => dispatch({ type: WORKSPACE_ACTIONS.TOGGLE_MINIMIZE_ALL }),
  };
}

export function WorkspaceProvider({ children }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const { notify } = useNotifications();
  const windowsRef = useRef(state.windows);
  windowsRef.current = state.windows;
  const nextIndexRef = useRef(state.nextWindowIndex);
  nextIndexRef.current = state.nextWindowIndex;
  const notifyRef = useRef(notify);
  notifyRef.current = notify;
  // View only (useViewOnly's rule; kept in a ref for the stable actions).
  const auth = useContext(AuthContext);
  const viewOnlyRef = useRef(false);
  viewOnlyRef.current = Boolean(auth?.hasPermission) && !auth.hasPermission(SOURCE_PERMISSIONS.GRAPH_CREATE);
  // Outside a sign-in (isolated component tests) every window opens, as before.
  const canRef = useRef(() => true);
  canRef.current = auth?.hasPermission ? (permission) => Boolean(auth.hasPermission(permission)) : () => true;

  const actions = useMemo(() => createWorkspaceActions(dispatch, {
    getWindows: () => windowsRef.current,
    getNextWindowIndex: () => nextIndexRef.current,
    isViewOnly: () => viewOnlyRef.current,
    can: (permission) => canRef.current(permission),
    onNotPermitted: (type, permission) => {
      notifyRef.current({
        title: 'Permission denied',
        message: `You need ${permission} to open ${WORKSPACE_WINDOW_LABELS[type] || type}.`,
        level: 'warning',
        source: 'RBAC',
      });
    },
    onViewOnly: (type) => {
      notifyRef.current({
        title: 'Not available',
        message: `Your account can view reports and their graphs, not open ${WORKSPACE_WINDOW_LABELS[type] || type} windows.`,
        level: 'warning',
        source: 'RBAC',
      });
    },
    onLimitReached: ({ limit, label }) => {
      notifyRef.current({
        title: label + ' window limit reached',
        message: `You can have up to ${limit} ${label} windows open at a time. Close one to open another.`,
        level: 'warning',
        source: 'Workspace',
      });
    },
  }), []);

  const value = useMemo(() => {
    const activeWindow = state.windows.find((windowItem) => windowItem.id === state.activeWindowId) || null;
    return { ...state, activeWindow, ...actions };
  }, [state, actions]);

  return (
    <WorkspaceActionsContext.Provider value={actions}>
      <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
    </WorkspaceActionsContext.Provider>
  );
}
