import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import WorkspaceWindowBody from './WorkspaceWindowBody.jsx';
import WindowHelpButton from './WindowHelpButton.jsx';
import WindowTabIcon from './WindowTabIcon.jsx';
import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';
import { isTypingTarget, windowDetail } from '../lib/windowSwitcher.js';

// keysOff: Presentation is open (workspace B gap 2, 2026-12-26): `, Shift+`
// and Ctrl+` leave the windows behind it as they are, as with floating
// windows (whose switcher is not there then).
export default function WindowDock({ workspace, presentationGraphIds, keysOff = false }) {
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const overviewSlotRef = useRef(null);
  const overviewButtonRef = useRef(null);
  const keysOffRef = useRef(keysOff);
  keysOffRef.current = keysOff;
  const [draggedWindowId, setDraggedWindowId] = useState(null);
  const [dropTargetWindowId, setDropTargetWindowId] = useState(null);
  const tabsRef = useRef(null);
  const activeWindow = workspace.activeWindow || workspace.windows.at(-1);
  const activeWindowId = activeWindow?.id;
  // Ctrl+` minimizes every window, docked too (owner, 2026-12-01): the dock
  // (its tabs and the window shown) is hidden, kept mounted with its state,
  // until Ctrl+` again or a window is brought forward (from the launcher,
  // the switcher or a link). Floating windows have it in WindowSwitcher.
  const allMinimized = workspace.windows.length > 0 && workspace.windows.every((windowItem) => windowItem.minimized);
  const toggleRef = useRef(workspace.toggleMinimizeAll);
  toggleRef.current = workspace.toggleMinimizeAll;
  // ` alone steps to the next tab, Shift+` to the one before, in the tabs'
  // order, round at the ends (owner, 2026-12-01); never while typing.
  const latestRef = useRef({ windows: workspace.windows, activeWindowId, focusWindow: workspace.focusWindow });
  latestRef.current = { windows: workspace.windows, activeWindowId, focusWindow: workspace.focusWindow };
  useEffect(() => {
    const onKeyDown = (event) => {
      if (keysOffRef.current || event.code !== 'Backquote' || event.altKey || event.metaKey || event.repeat) return;
      if (event.ctrlKey) {
        if (event.shiftKey || !toggleRef.current) return;
        event.preventDefault();
        toggleRef.current();
        return;
      }
      if (isTypingTarget(event.target)) return;
      const { windows: open, activeWindowId: current, focusWindow } = latestRef.current;
      if (open.length < 2 || !focusWindow) return;
      event.preventDefault();
      const at = Math.max(0, open.findIndex((windowItem) => windowItem.id === current));
      const next = open[(at + (event.shiftKey ? -1 : 1) + open.length) % open.length];
      focusWindow(next.id);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useLayoutEffect(() => {
    if (!activeWindowId) return;
    const tabsElement = tabsRef.current;
    if (!tabsElement) return;

    const activeTabElement = tabsElement.querySelector('[data-window-tab-id="' + activeWindowId + '"]');
    if (!activeTabElement) return;

    activeTabElement.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }, [activeWindowId, workspace.windows.length]);

  // The Show all windows menu closes on Escape (back to its button) and on a
  // click outside it; ↑ ↓ move between its windows (workspace B gap 9,
  // 2026-12-26).
  useEffect(() => {
    if (!isOverviewOpen) return undefined;
    const onPointerDown = (event) => {
      if (!overviewSlotRef.current?.contains(event.target)) setIsOverviewOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setIsOverviewOpen(false);
      overviewButtonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOverviewOpen]);
  const onOverviewMenuKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitem"]'));
    if (!items.length) return;
    const at = items.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    items[(at + step + items.length) % items.length].focus();
  };

  // Chart windows shown at least once: kept mounted (hidden) while open.
  const [keptCharts, setKeptCharts] = useState(() => new Set());
  const activeIsChart = activeWindow?.type === WORKSPACE_WINDOW_TYPES.CHART;
  useLayoutEffect(() => {
    if (!activeIsChart || keptCharts.has(activeWindowId)) return;
    setKeptCharts((current) => new Set(current).add(activeWindowId));
  }, [activeIsChart, activeWindowId, keptCharts]);

  if (!activeWindow) return null;
  const presentationSource = (item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH
    && item.id !== activeWindowId && presentationGraphIds?.includes(item.id);
  const bodies = workspace.windows.filter((item) => item.id === activeWindowId
    || (item.type === WORKSPACE_WINDOW_TYPES.CHART && keptCharts.has(item.id))
    || presentationSource(item));

  const handleTabDragStart = (windowId) => {
    setDraggedWindowId(windowId);
    setDropTargetWindowId(windowId);
  };

  const handleTabDrop = (targetWindowId) => {
    if (!draggedWindowId || !targetWindowId || draggedWindowId === targetWindowId) {
      setDraggedWindowId(null);
      setDropTargetWindowId(null);
      return;
    }

    workspace.reorderWindows(draggedWindowId, targetWindowId);
    setDraggedWindowId(null);
    setDropTargetWindowId(null);
  };

  const resetDragState = () => {
    setDraggedWindowId(null);
    setDropTargetWindowId(null);
  };

  return (
    <>
    {/* Ctrl+` hid every window: a visible way back for the mouse too
        (workspace B gap 10, 2026-12-26). */}
    {allMinimized ? (
      <button
        type="button"
        className="workspace_window_dock_show"
        onClick={() => workspace.toggleMinimizeAll?.()}
        disabled={!workspace.toggleMinimizeAll}
        aria-label={`Show windows (${workspace.windows.length})`}
        title="Bring the windows back (Ctrl+`)"
      >
        {/* A pill, like a notice (owner 2026-12-26): icon, label, count. */}
        <svg className="workspace_window_dock_show_icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="7" y="3" width="14" height="11" rx="2" />
          <path d="M17 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h2" />
        </svg>
        <span aria-hidden="true">Show windows</span>
        <span className="workspace_window_dock_show_count" aria-hidden="true">{workspace.windows.length}</span>
      </button>
    ) : null}
    <section
      className={'workspace_window_dock' + (allMinimized ? ' is-minimized' : '')}
      aria-label="Docked workspace windows"
      aria-hidden={allMinimized ? true : undefined}
      inert={allMinimized ? true : undefined}
    >
      <div className="workspace_window_dock_header">
        <div ref={tabsRef} className="workspace_window_dock_tabs" role="tablist" aria-label="Open windows">
          {workspace.windows.map((windowItem) => {
          const isActive = windowItem.id === activeWindow.id;
          const detail = windowDetail(windowItem);
          const tabLabel = detail ? `${windowItem.title} - ${detail}`
            : windowItem.title;

          return (
            <div
              key={windowItem.id}
              data-window-tab-id={windowItem.id}
              className={
                'workspace_window_dock_tab' +
                (isActive ? ' is-active' : '') +
                (draggedWindowId === windowItem.id ? ' is-dragging' : '') +
                (dropTargetWindowId === windowItem.id && draggedWindowId !== windowItem.id ? ' is-drop-target' : '')
              }
              role="presentation"
              draggable
              onDragStart={() => handleTabDragStart(windowItem.id)}
              onDragOver={(event) => {
                event.preventDefault();
                if (draggedWindowId && draggedWindowId !== windowItem.id && dropTargetWindowId !== windowItem.id) {
                  setDropTargetWindowId(windowItem.id);
                }
              }}
              onDrop={() => handleTabDrop(windowItem.id)}
              onDragEnd={resetDragState}
            >
              <button
                className="workspace_window_dock_tab_focus"
                type="button"
                role="tab"
                aria-selected={isActive}
                title={tabLabel}
                onClick={() => workspace.focusWindow(windowItem.id)}
              >
                <WindowTabIcon type={windowItem.type} />
                <span>{windowItem.title}</span>
              </button>
              <input
                className="workspace_window_dock_tab_title_input"
                type="text"
                value={windowItem.customTitle ?? ''}
                placeholder="Add a label"
                aria-label={windowItem.title + ' custom title'}
                maxLength={120}
                onFocus={() => workspace.focusWindow(windowItem.id)}
                onChange={(event) => workspace.updateWindowCustomTitle(windowItem.id, event.target.value)}
                onClick={(event) => event.stopPropagation()}
                onDragStart={(event) => event.stopPropagation()}
              />
              <button
                className="workspace_window_dock_tab_close linkx_tooltip_anchor"
                type="button"
                data-tooltip={'Close ' + windowItem.title}
                aria-label={'Close ' + windowItem.title}
                onClick={() => workspace.closeWindow(windowItem.id)}
                onDragStart={(event) => event.stopPropagation()}
              >
                ×
              </button>
            </div>
          );
          })}
        </div>
        {/* Help for the window in front, or the tab it shows (owner, 2026-12-24). */}
        <WindowHelpButton windowItem={activeWindow} getRoot={() => document.querySelector('[data-window-body-id="' + activeWindow.id + '"]')} className="workspace_window_dock_help" />
        <div className="workspace_window_overview_slot" ref={overviewSlotRef}>
          <button
            ref={overviewButtonRef}
            className="workspace_window_overview_button linkx_tooltip_anchor"
            type="button"
            data-tooltip="Show all windows"
            aria-label="Show all open windows"
            aria-expanded={isOverviewOpen}
            aria-haspopup="menu"
            onClick={() => setIsOverviewOpen((current) => !current)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M4 5h6v6H4V5Zm10 0h6v6h-6V5ZM4 13h6v6H4v-6Zm10 0h6v6h-6v-6Z" />
            </svg>
          </button>
          {isOverviewOpen && (
            <div className="workspace_window_overview_menu" role="menu" aria-label="Open windows overview" onKeyDown={onOverviewMenuKeyDown}>
              {workspace.windows.map((windowItem) => {
                const isActive = windowItem.id === activeWindow.id;
                return (
                  <button
                    key={windowItem.id}
                    className={'workspace_window_overview_item' + (isActive ? ' is-active' : '')}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      workspace.focusWindow(windowItem.id);
                      setIsOverviewOpen(false);
                    }}
                  >
                    <WindowTabIcon type={windowItem.type} />
                    <span>
                      <strong>{windowItem.title}</strong>
                      {windowDetail(windowItem) ? <small>{windowDetail(windowItem)}</small> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <article className="workspace_window_dock_panel" aria-label={activeWindow.title}>
        {/* Keyed per window: without it React reuses one body instance for
            every docked tab and window state (refs, local state, async
            flows) leaks between windows. */}
        {/* Chart windows stay mounted, hidden, once shown (analyst report
            2026-11-18: rebuilding every chart on a tab switch was slow);
            the others mount with their tab as before. A hidden one is
            dormant: it follows nothing until shown again. */}
        {bodies.map((windowItem) => (
          <div key={windowItem.id} className="workspace_window_dock_body" data-window-body-id={windowItem.id} style={{ display: windowItem.id === activeWindow.id ? 'contents' : 'none' }}>
            <WorkspaceWindowBody windowItem={windowItem} hidden={windowItem.id !== activeWindow.id} presentationSource={presentationSource(windowItem)} />
          </div>
        ))}
      </article>
    </section>
    </>
  );
}