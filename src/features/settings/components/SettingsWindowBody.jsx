import React, { useEffect, useMemo, useState, useCallback } from 'react';

import ServiceAccountsPanel from './ServiceAccountsPanel.jsx';
import VigilancePanel from './VigilancePanel.jsx';
import { useAuth } from '../../../auth/useAuth.js';
import { useCan } from '../../../auth/useCan.js';
import { useViewOnly } from '../../../auth/useViewOnly.js';
import { loadPermissionCatalog } from '../../../auth/permissions.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useBackgroundAnimations } from '../../../utils/backgroundAnimations.js';
import { useWorkspaceActions } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { requestWorkspaceSignOut } from '../../../workspace/lib/signOutRequest.js';
import { workspaceOwnerKey } from '../../../workspace/lib/workspaceCopy.js';
import { getActiveDomainKey } from '../../configuration/lib/configModel.js';
import { settingsTabDescriptions, settingsTabs, settingsTabsFor } from '../lib/settingsModel.js';
import { IntegrationPanel } from './panels/IntegrationPanel.jsx';
import { PreferencesPanel } from './panels/PreferencesPanel.jsx';
import { ProfilePanel } from './panels/ProfilePanel.jsx';
import { UsersPanel } from './panels/UsersPanel.jsx';

export default function SettingsWindowBody({ windowItem }) {
  const { user, token, logout, authMethod } = useAuth();
  const { notify, requestConfirmation } = useNotifications();
  const { areBackgroundAnimationsEnabled, setBackgroundAnimationsEnabled } = useBackgroundAnimations();
  const workspace = useWorkspaceActions();
  const storedSettingsUi = windowItem?.metadata?.settingsUi;
  const settingsUiState = useMemo(() => storedSettingsUi || {}, [storedSettingsUi]);
  // A tab asked for from elsewhere (the System panel's Open Settings,
  // 2026-12-26): { tab, at }, applied once, then forgotten.
  const tabRequest = windowItem?.metadata?.settingsTabRequest;
  const [activeTab, setActiveTab] = useState(() => tabRequest?.tab || settingsUiState.activeTab || 'profile');
  const [sessionId, setSessionId] = useState('');
  const [refreshSignal, setRefreshSignal] = useState(0);
  // Production canAccess: admins pass every permission check.
  const canAccess = useCan();
  const canManageUsers = canAccess('users:manage');
  const canManageSuperusers = canAccess('superuser:manage');
  const { apiFetch, configuration, mainSessionId, idleSettings } = useSession();
  // The permission checkboxes follow the Service's own list (§4e).
  useEffect(() => {
    if (canManageUsers) loadPermissionCatalog(apiFetch);
  }, [canManageUsers, apiFetch]);
  const activeDomain = getActiveDomainKey(configuration);
  const isCdr = activeDomain === 'cdr';
  // Reports is a single window: when it is already open, the new metadata
  // is merged into it and openSeq tells it to re-apply the tab / run window.
  // Production gated Reports with graph:create; reports:read opens it too
  // (the Viewer role, 2026-11-27).
  const canOpenReports = ['graph:create', 'reports:read', 'reports:read_system', 'reports:read_evidence'].some((permission) => canAccess(permission));
  const openFindings = useCallback((detail = {}) => {
    if (!canOpenReports) {
      notify({ title: 'Permission denied', message: 'Your account cannot read reports.', source: 'RBAC', level: 'warning' });
      return;
    }
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.REPORTS, {
      customTitle: 'Vigilance findings',
      metadata: { reportsTab: detail.tab || 'xvigilance', vigilanceRun: detail.run_id ? detail : null, openSeq: Date.now() },
    });
  }, [workspace, canOpenReports, notify]);
  // Only the tabs this account can use (settingsTabsFor); a kept tab it does
  // not see falls back to the first.
  const visibleTabs = settingsTabsFor(useViewOnly(), canAccess);
  const activeTabMeta = visibleTabs.find((tab) => tab.id === activeTab) || visibleTabs[0] || settingsTabs[0];

  // This tab's own session (settings-A G12): the window's, else this tab's
  // main session. Never the browser-wide 'session' key, which another tab
  // or account may have written.
  const readSessionId = useCallback(() => String(windowItem?.metadata?.sessionId || mainSessionId || ''), [mainSessionId, windowItem?.metadata?.sessionId]);
  useEffect(() => {
    setSessionId(readSessionId());
  }, [readSessionId]);

  const persistSettingsUi = useCallback((patch) => {
    workspace.updateWindowMetadata(windowItem.id, {
      metadata: {
        settingsUi: {
          ...settingsUiState,
          ...patch,
        },
      },
    });
  }, [settingsUiState, workspace, windowItem.id]);

  useEffect(() => {
    if (!tabRequest?.tab) return;
    setActiveTab(tabRequest.tab);
    workspace.updateWindowMetadata(windowItem.id, { metadata: { settingsTabRequest: null, settingsUi: { ...settingsUiState, activeTab: tabRequest.tab } } });
  // Only a new request counts, not every change of the window's metadata.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabRequest?.at]);



  // The launcher's sign-out (asks about running runs); logout() only when no
  // workspace frame is there to take it.
  const handleLogout = useCallback(() => {
    if (!requestWorkspaceSignOut()) logout();
  }, [logout]);

  const handleRefresh = useCallback(() => {
    setSessionId(readSessionId());
    setRefreshSignal((current) => current + 1);
  }, [readSessionId]);

  const tabContent = useMemo(() => {
    switch (activeTabMeta.id) {
      case 'profile':
        return <ProfilePanel actor={user} token={token} sessionId={sessionId} roles={user?.roles || []} permissions={user?.permissions || []} activeDomain={activeDomain} />;
      case 'preferences':
        return <PreferencesPanel areBackgroundAnimationsEnabled={areBackgroundAnimationsEnabled} setBackgroundAnimationsEnabled={setBackgroundAnimationsEnabled} idlePolicy={idleSettings} owner={workspaceOwnerKey(user)} sharedAccount={authMethod === 'auto'} />;
      case 'vigilance':
        // Findings open in Reports: offered only to an account that may open it.
        return <VigilancePanel apiFetch={apiFetch} canManage={canManageUsers} isCdr={isCdr} notify={notify} onOpenFindings={canOpenReports ? openFindings : null} refreshSignal={refreshSignal} requestConfirmation={requestConfirmation} />;
      case 'users':
        return <UsersPanel apiFetch={apiFetch} canManageUsers={canManageUsers} canManageSuperusers={canManageSuperusers} currentActor={user} onNotice={notify} requestConfirmation={requestConfirmation} refreshSignal={refreshSignal} initialUiState={settingsUiState.users || {}} onUiStateChange={(uiState) => persistSettingsUi({ activeTab, users: uiState })} />;
      case 'service_accounts':
        return <ServiceAccountsPanel apiFetch={apiFetch} canManageUsers={canManageUsers} onNotice={notify} requestConfirmation={requestConfirmation} refreshSignal={refreshSignal} isCdr={isCdr} />;
      case 'integration':
        return <IntegrationPanel />;
      default:
        return null;
    }
  }, [activeDomain, activeTab, activeTabMeta.id, apiFetch, areBackgroundAnimationsEnabled, canManageSuperusers, canOpenReports, canManageUsers, isCdr, notify, openFindings, persistSettingsUi, refreshSignal, requestConfirmation, sessionId, settingsUiState, setBackgroundAnimationsEnabled, token, user, idleSettings, authMethod]);

  return (
    <div className="workspace_window_body settings_window_body">
      <div className="settings_window_workspace settings_theme_scope is-compact-header" data-help-surface={'settings/' + activeTabMeta.id}>
        <header className="settings_window_choose_header">
          <svg className="source_window_mode_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
          <div>
            <h2>Settings</h2>
            <p>Your profile, preferences and workspace administration.</p>
          </div>
          <dl className="settings_window_session_chip">
            <div>
              <dt>Session</dt>
              <dd title={sessionId || undefined}>{sessionId || 'Not started'}</dd>
            </div>
          </dl>
        </header>
        <div className="settings_window_workflow_shell">
          {/* Same look as the Source window timeline (shared --timeline-* tokens),
              but as plain tabs: no progress meter, no pinned last item. */}
          <nav className="settings_window_timeline source_window_timeline is-tabs" aria-label="Settings tabs">
            <div className="source_window_timeline_steps">
              {visibleTabs.map((tab, index) => (
                <React.Fragment key={tab.id}>
                  {index > 0 && <span className="source_window_timeline_connector" aria-hidden="true" />}
                  <button
                    type="button"
                    className={activeTabMeta.id === tab.id ? 'is-active' : 'is-inactive'}
                    aria-current={activeTabMeta.id === tab.id ? 'page' : undefined}
                    onClick={() => {
                      setActiveTab(tab.id);
                      persistSettingsUi({ activeTab: tab.id });
                    }}
                  >
                    <span className="source_window_timeline_marker" aria-hidden="true">
                      <i className="source_window_timeline_marker_dot" />
                    </span>
                    <strong>{tab.label}</strong>
                    <small>{settingsTabDescriptions[tab.id]}</small>
                  </button>
                </React.Fragment>
              ))}
            </div>
          </nav>
          <div className="settings_window_surface">
            {tabContent}
          </div>
        </div>
        <footer className="settings_window_footer">
          <span>
            <svg className="window_footer_info_icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            {settingsTabDescriptions[activeTabMeta.id] || 'Manage workspace settings.'}
          </span>
          <div className="settings_window_footer_actions">
            <button type="button" className="settings_button" onClick={handleRefresh}>Refresh</button>
            <button type="button" className="settings_button is-danger" onClick={handleLogout}>Log out</button>
          </div>
        </footer>
      </div>
    </div>
  );
}
