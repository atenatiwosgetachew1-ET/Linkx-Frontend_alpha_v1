import React, { useCallback, useEffect, useRef, useState } from 'react';

import { useCan } from '../../../auth/useCan.js';
import { useViewOnly } from '../../../auth/useViewOnly.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { loadConfiguration, removeRule, uploadRule } from '../../../services/configurationApi.js';
import { getServiceRefusalMessage } from '../../../services/apiErrors.js';
import { getConfigurationErrorMessage } from '../../configuration/lib/configModel.js';
import { RULE_TEMPLATE_FILE, RULE_TEMPLATE_PATH,
  buildRuleUploadFields,
  builtinNamesFromMessage,
  hasRuleCatalogue,
  pickRuleKeys,
  rememberBuiltinRules,
} from '../lib/rulesLibrary.js';
import RulesLibraryPanel from './RulesLibraryPanel.jsx';
import GraphRenderingPanel from './GraphRenderingPanel.jsx';
import ReportTemplatesPanel from './ReportTemplatesPanel.jsx';
import ChartDefaultsPanel from './ChartDefaultsPanel.jsx';
import GraphDefaultsPanel from './GraphDefaultsPanel.jsx';
import TableDefaultsPanel from './TableDefaultsPanel.jsx';
import IconSetsPanel from './IconSetsPanel.jsx';

// Sections of the Libraries window (docs/libraries-plan.md §3).
// `permission`: shown only to an account that holds it (owner's rule
// 2026-11-29: what cannot be used is hidden). 'Personal' sections are kept
// per account in this browser (preferenceOwner.js, 2026-12-25); 'Device'
// (Graph rendering) describes this computer, for every account.
// `editsGraphs`: hidden from a view-only account (useViewOnly: no
// graph:create), which the Graph window lets change no icon (2026-12-25).
// `readOnly`: no one can change it, so the footer says read only for everyone.
// `help`: the section of manual chapter 18 the window's Help opens at.
// `title`: the window title a section gives (see sectionTitle below).
const SECTIONS = [
  { id: 'rules', label: 'Rules', title: 'Rules library', help: 'rules', scope: 'System', description: 'Rule sets available to this session.', permission: 'config:read' },
  { id: 'graph_rendering', label: 'Graph rendering', help: 'graph-rendering', scope: 'Device', description: 'GPU rendering for large graphs.' },
  { id: 'graph_defaults', label: 'Graph defaults', help: 'graph-defaults', scope: 'Personal', description: 'Default graph settings.' },
  { id: 'table_defaults', label: 'Table defaults', help: 'table-defaults', scope: 'Personal', description: 'Default table settings.' },
  { id: 'charts', label: 'Chart defaults', help: 'chart-defaults', scope: 'Personal', description: 'Default chart settings.' },
  { id: 'icons', label: 'Icon sets', help: 'icon-sets', scope: 'Personal', description: 'Node icons for graphs.', editsGraphs: true },
  { id: 'templates', label: 'Report templates', help: 'report-templates', scope: 'System', description: 'Report and chart snap layouts.', readOnly: true },
];
const sectionTitle = (section) => section.title || section.label;
// Titles a section gave the window (Source ▸ "Rules library" opens it as
// "Rules library"): such a title follows the section shown. A title the user
// typed, or none (plain "Libraries"), is left alone (2026-12-25).
const SECTION_TITLES = new Set(SECTIONS.map(sectionTitle));

// Why a greyed Reload / Upload / Remove is greyed.
const BUSY_REASON = 'Wait until the current rule action has finished.';
const NO_SESSION_REASON = 'The analysis session is not initialized yet.';
const STALE_LIST = 'but the list could not be read again: Reload to see it.';

export default function LibrariesWindowBody({ windowItem }) {
  const workspace = useWorkspace();
  const canAccess = useCan();
  const canRead = canAccess('config:read');
  // System libraries change what everyone in the session uses, as heavy as
  // the shared configuration: the same privileges as Configuration's shared
  // writes, config:write and users:manage (owner, 2026-12-01: by weight).
  const canWrite = canAccess('config:write') && canAccess('users:manage');
  // The Table window's Print and the Graph window's icons need graph:create
  // (useViewOnly), so their Libraries parts do too.
  const viewOnly = useViewOnly();
  const { apiFetch, mainSessionId, isSessionReady, configuration, setConfiguration } = useSession();
  const { notify } = useNotifications();
  const [activeTab, setActiveTab] = useState(() => windowItem?.metadata?.librariesUi?.activeTab || 'rules');
  const [busy, setBusy] = useState('');
  const [templateBusy, setTemplateBusy] = useState(false);
  const templateBusyRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; }, []);

  // Opened again with a section request (Configuration → "Manage rules",
  // Source → "Rules library") while already open: switch to it.
  const requestSeq = windowItem?.metadata?.librariesRequest?.seq;
  const lastRequestSeq = useRef(requestSeq);
  useEffect(() => {
    if (!requestSeq || requestSeq === lastRequestSeq.current) return;
    lastRequestSeq.current = requestSeq;
    const tab = windowItem?.metadata?.librariesRequest?.tab;
    if (SECTIONS.some((section) => section.id === tab && isVisible(section))) setActiveTab(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestSeq]);

  function isVisible(section) {
    if (section.permission && !canAccess(section.permission)) return false;
    return !(section.editsGraphs && viewOnly);
  }
  const visibleSections = SECTIONS.filter(isVisible);
  // A kept section this account does not see: the first one it sees.
  const activeSection = visibleSections.find((section) => section.id === activeTab) || visibleSections[0];
  const selectTab = (tabId) => {
    if (!visibleSections.some((section) => section.id === tabId)) return;
    setActiveTab(tabId);
    workspace.updateWindowMetadata(windowItem.id, { metadata: { librariesUi: { activeTab: tabId } } });
  };

  // A section's title on the window follows the section shown.
  const shownTitle = sectionTitle(activeSection);
  const customTitle = windowItem?.customTitle || '';
  useEffect(() => {
    if (!windowItem?.id || !SECTION_TITLES.has(customTitle) || customTitle === shownTitle) return;
    workspace.updateWindowCustomTitle?.(windowItem.id, shownTitle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customTitle, shownTitle, windowItem?.id]);

  // Only the rule catalogue is taken from the server: other session settings
  // (and the Configuration window's unsaved draft) are left alone.
  const adoptRules = useCallback((loaded) => {
    setConfiguration((current) => ({ ...current, ...pickRuleKeys(loaded) }));
  }, [setConfiguration]);

  const refreshRules = useCallback(async () => {
    const loaded = await loadConfiguration(apiFetch, mainSessionId).catch(() => null);
    if (loaded?.ok) adoptRules(loaded.configuration);
    return Boolean(loaded?.ok);
  }, [adoptRules, apiFetch, mainSessionId]);

  // First load and Reload: shown on the busy overlay, and a failure is told
  // (the panel would otherwise read as an empty catalogue).
  const reloadRules = useCallback(async () => {
    setBusy('Loading rules…');
    try {
      const loaded = await loadConfiguration(apiFetch, mainSessionId);
      if (loaded?.ok) adoptRules(loaded.configuration);
      else notify({ title: 'Rules not loaded', message: loaded?.message || 'Could not load configuration. Try again.', level: 'warning', source: 'Libraries' });
    } catch (error) {
      if (mountedRef.current) notify({ title: 'Rules not loaded', message: getConfigurationErrorMessage(error, 'Could not load configuration. Try again.'), level: 'error', source: 'Libraries' });
    } finally {
      if (mountedRef.current) setBusy('');
    }
  }, [adoptRules, apiFetch, mainSessionId, notify]);

  // /init may not carry the rule catalogue: load it once.
  useEffect(() => {
    if (!isSessionReady || !mainSessionId || !canRead || hasRuleCatalogue(configuration)) return;
    reloadRules();
    // Once per session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSessionReady, mainSessionId, canRead]);

  // -> the Service's result, with `stale` when the list could not be read
  // again after a change (the list may then be out of date: said, not hidden).
  const runRuleChange = async (label, request) => {
    if (!mainSessionId) {
      notify({ title: 'Session not ready', message: NO_SESSION_REASON, level: 'warning', source: 'Libraries' });
      return null;
    }
    setBusy(label);
    try {
      const result = await request();
      if (result?.ok) {
        if (result.returned) adoptRules(result.configuration);
        else if (!(await refreshRules())) return { ...result, stale: true };
      }
      return result;
    } finally {
      if (mountedRef.current) setBusy('');
    }
  };

  // The upload and Remove are not shown without config:write and
  // users:manage; kept off in code too (no notice: it cannot be reached).
  const handleUpload = async ({ file, ruleName }) => {
    if (!canWrite) return false;
    try {
      const result = await runRuleChange('Uploading rule…', () => uploadRule(apiFetch, mainSessionId, { file, ruleName, fields: buildRuleUploadFields(configuration) }));
      if (!result) return false;
      if (!result.ok) {
        notify({ title: 'Rule upload', message: result.message, level: 'warning', source: 'Libraries' });
        return false;
      }
      if (result.stale) notify({ title: 'Rule uploaded', message: `Rule uploaded, ${STALE_LIST}`, level: 'warning', source: 'Libraries' });
      else notify({ title: 'Rule uploaded', message: 'Rule uploaded successfully.', level: 'success', source: 'Libraries' });
      return true;
    } catch (error) {
      // A built-in rule set's name or pattern is refused with its name (round 4 §6).
      notify({ title: 'Rule upload failed', message: getServiceRefusalMessage(error) || getConfigurationErrorMessage(error, 'Rule upload failed.'), level: 'error', source: 'Libraries' });
      return false;
    }
  };

  const handleRemove = async (ruleName) => {
    if (!canWrite) return;
    const warn = (message) => {
      const builtin = /built-?in/i.test(message);
      if (builtin) rememberBuiltinRules(builtinNamesFromMessage(message, ruleName));
      notify({ title: builtin ? 'Built-in rule' : 'Rule removal', message, level: 'warning', source: 'Libraries' });
    };
    try {
      const result = await runRuleChange(`Removing rule “${ruleName}”…`, () => removeRule(apiFetch, mainSessionId, ruleName));
      if (!result) return;
      if (!result.ok) {
        warn(result.message);
        return;
      }
      if (result.stale) notify({ title: 'Rule removed', message: `Rule “${ruleName}” was removed, ${STALE_LIST}`, level: 'warning', source: 'Libraries' });
      else notify({ title: 'Rule removed', message: `Rule “${ruleName}” was removed.`, level: 'success', source: 'Libraries' });
    } catch (error) {
      warn(getConfigurationErrorMessage(error, 'Could not remove the selected rule. Try again.'));
    }
  };

  // The Service's rule template (B-16): one download at a time, the link
  // saying so meanwhile.
  const downloadTemplate = async () => {
    if (!canWrite || templateBusyRef.current) return;
    templateBusyRef.current = true;
    setTemplateBusy(true);
    try {
      const blob = await apiFetch(RULE_TEMPLATE_PATH, { responseType: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = RULE_TEMPLATE_FILE;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      notify({ title: 'Rule template', message: error?.status === 404 ? 'The Service has no rule template.' : 'The rule template could not be downloaded.', level: 'warning', source: 'Libraries' });
    } finally {
      templateBusyRef.current = false;
      if (mountedRef.current) setTemplateBusy(false);
    }
  };
  const openConfigurationRules = () => {
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION, {
      metadata: { configurationUi: { activeTab: 'rules' }, configurationRequest: { tab: 'rules', seq: Date.now() } },
    });
  };

  const scopeNote = activeSection.scope === 'System' ? (canWrite && !activeSection.readOnly ? 'Applies to the whole session.' : 'Applies to the whole session; read only.')
    : activeSection.scope === 'Device' ? 'Applies to this browser on this device only.'
    : activeSection.scope === 'Personal' ? 'Applies to your account in this browser only.'
      : 'Applies to your account.';

  let content;
  if (activeSection.id === 'graph_rendering') {
    content = <GraphRenderingPanel configuration={configuration} />;
  } else if (activeSection.id === 'templates') {
    content = <ReportTemplatesPanel />;
  } else if (activeSection.id === 'charts') {
    content = <ChartDefaultsPanel />;
  } else if (activeSection.id === 'graph_defaults') {
    content = <GraphDefaultsPanel />;
  } else if (activeSection.id === 'icons') {
    content = <IconSetsPanel onNotice={notify} />;
  } else if (activeSection.id === 'table_defaults') {
    // canPrint: the Print table part, hidden from a view-only account like the
    // Table window's Print (2026-12-25).
    content = <TableDefaultsPanel canPrint={!viewOnly} />;
  } else {
    content = (
      <RulesLibraryPanel
        configuration={configuration}
        canWrite={canWrite}
        busy={busy}
        busyReason={busy ? BUSY_REASON : ''}
        templateBusy={templateBusy}
        onUpload={handleUpload}
        onRemove={handleRemove}
        onOpenConfiguration={openConfigurationRules}
        onTemplate={downloadTemplate}
      />
    );
  }

  return (
    <div className="workspace_window_body settings_window_body libraries_window_body">
      <div className="settings_window_workspace libraries_theme_scope is-compact-header" data-help-surface={'libraries/' + activeSection.help}>
        <header className="settings_window_choose_header">
          <svg className="source_window_mode_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
          </svg>
          <div>
            <h2>Libraries</h2>
            <p>Rule sets, window defaults, icon sets, rendering and report templates.</p>
          </div>
          <dl className="settings_window_session_chip config_window_chips">
            <div>
              <dt>Session</dt>
              <dd title={mainSessionId || undefined}>{mainSessionId || 'not initialized'}</dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>{activeSection.scope}</dd>
            </div>
          </dl>
        </header>
        <div className="settings_window_workflow_shell">
          <nav className="settings_window_timeline source_window_timeline is-tabs" aria-label="Library sections">
            <div className="source_window_timeline_steps">
              {visibleSections.map((section, index) => (
                <React.Fragment key={section.id}>
                  {index > 0 && <span className="source_window_timeline_connector" aria-hidden="true" />}
                  <button
                    type="button"
                    className={activeSection.id === section.id ? 'is-active' : 'is-inactive'}
                    aria-current={activeSection.id === section.id ? 'page' : undefined}
                    onClick={() => selectTab(section.id)}
                  >
                    <span className="source_window_timeline_marker" aria-hidden="true">
                      <i className="source_window_timeline_marker_dot" />
                    </span>
                    <strong>{section.label}</strong>
                    <small>{`${section.scope} · ${section.description}`}</small>
                  </button>
                </React.Fragment>
              ))}
            </div>
          </nav>
          <div className="settings_window_surface config_window_surface">
            {content}
          </div>
        </div>
        <footer className="settings_window_footer">
          <span>
            <svg className="window_footer_info_icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            {activeSection.scope} library. {scopeNote}
          </span>
          <div className="settings_window_footer_actions">
            {activeSection.id === 'rules' ? (
              <button
                type="button"
                className="settings_button"
                disabled={!canRead || Boolean(busy) || !mainSessionId}
                title={busy ? BUSY_REASON : !mainSessionId ? NO_SESSION_REASON : undefined}
                onClick={reloadRules}
              >
                Reload
              </button>
            ) : null}
          </div>
        </footer>
      </div>
      {busy ? <WindowLoadScreen overlay label={busy} /> : null}
    </div>
  );
}
