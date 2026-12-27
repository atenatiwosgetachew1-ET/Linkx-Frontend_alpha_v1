import React from 'react';
import { contextTabs } from './WorkspaceContextTabs.jsx';
import { contextTabTooltip } from './contextTabTooltip.js';

// The collapsed right panel: an Expand button that always works (owner,
// 2026-12-26: with only greyed icons the panel could not be reopened), then
// the tab icons; an enabled icon opens the panel on its tab.
export default function WorkspaceRightCollapsedRail({ activeTab, onSelectTab, onExpand, isPanelDisabled = false, disabledTabs = [] }) {
  return (
    <nav className={`workspace_right_collapsed_rail${isPanelDisabled ? ' is-disabled' : ''}`} aria-label="Right workspace navigation rail">
      <button
        type="button"
        className="workspace_collapsed_rail_btn workspace_collapsed_rail_expand linkx_tooltip_anchor"
        data-tooltip="Expand right panel"
        aria-label="Expand right panel"
        aria-expanded="false"
        onClick={() => onExpand?.()}
      >
        <svg className="workspace_tab_icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      {/* Main Tab Navigation Icons */}
      <div className="workspace_collapsed_rail_main" role="tablist" aria-label="Collapsed workspace tabs">
        {contextTabs.map((tab) => {
          const Icon = tab.icon;
          const isTabDisabled = isPanelDisabled || disabledTabs.includes(tab.id);
          const tooltipText = contextTabTooltip(tab, { isPanelDisabled, isTabDisabled });

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`workspace-collapsed-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-disabled={isTabDisabled}
              disabled={isTabDisabled}
              aria-controls={tab.panelId}
              className={`workspace_collapsed_rail_btn${activeTab === tab.id && !isTabDisabled ? ' is-active' : ''}${isTabDisabled ? ' is-disabled' : ''} linkx_tooltip_anchor`}
              data-tooltip={tooltipText}
              aria-label={tooltipText}
              onClick={() => {
                if (!isTabDisabled) {
                  onSelectTab(tab.id);
                }
              }}
            >
              <Icon />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
