import React, { useContext, useEffect, useState } from 'react';

import { useGlassEffects } from '../../../../utils/glassEffects.js';
import { isRememberingWorkspace, setRememberingWorkspace } from '../../../../workspace/lib/workspaceCopy.js';
import { saveWindowLayout } from '../../../../workspace/lib/windowLayout.js';
import { WorkspaceContext } from '../../../../workspace/state/workspaceContext.js';
import { WORKSPACE_ORIENTATIONS } from '../../../../workspace/state/workspaceTypes.js';
import { SETTINGS_STORAGE_KEYS } from '../../lib/settingsModel.js';
import { LiveThemeCustomizerStudio } from '../theme/ThemeStudio.jsx';
import { Block, Masthead, Option, PageHero, SettingsPage, Stat, Stats } from '../SettingsPage.jsx';
import { DEFAULT_THEME_ID, THEMES } from '../../../../shared/theme/themeRegistry.js';
import { effectiveIdleSettings, savePersonalIdle, usePersonalIdle } from '../../../../shared/session/personalIdle.js';
import { SessionContext } from '../../../../shared/session/sessionContext.js';
import { useNotifications } from '../../../../shared/notifications/useNotifications.js';

const minutesOf = (ms) => Math.round((Number(ms) || 0) / 60000);

// Inactivity (owner's decision 2026-11-29): each user's own warning, lock
// and sign-out times, like the theme. The organisation's policy is the most
// each may be; a time above it is brought down to it.
const IDLE_FIELDS = [
  ['warningMs', 'Warn after', 0],
  ['lockMs', 'Lock after', 1],
  ['timeoutMs', 'Sign out after', 1],
];
function InactivityBlock({ policy, owner }) {
  const personal = usePersonalIdle(owner);
  // Saved with the account on the Service (B-55), here at once.
  const apiFetch = useContext(SessionContext)?.apiFetch;
  const { notify } = useNotifications();
  const save = async (value) => {
    const result = await savePersonalIdle(apiFetch, owner, value);
    if (!result.ok) notify({ title: 'Times not saved', message: result.message, level: 'warning', source: 'Preferences' });
  };
  const current = effectiveIdleSettings(policy, personal);
  const [typed, setTyped] = useState({});
  const commit = (field, min) => {
    const raw = typed[field];
    setTyped((previous) => ({ ...previous, [field]: undefined }));
    if (raw === undefined) return;
    const most = minutesOf(policy[field]);
    const minutes = Math.max(min, Math.min(most, Number.parseInt(raw, 10) || min));
    // Only what the user set is kept: the rest follows the policy.
    save({ ...personal, [field]: minutes * 60000 });
  };
  return (
    <Block
      title="Inactivity"
      description="When the workspace warns, locks and signs you out while you are away. Your own times, up to your organisation’s."
      actions={personal ? <button type="button" className="settings_button" onClick={() => save(null)}>Use the organisation’s</button> : null}
    >
      <div className="config_system_timeouts">
        {IDLE_FIELDS.map(([field, label, min]) => (
          <label key={field} className="config_system_timeout">
            <span className="config_system_timeout_label">{label}</span>
            <span className="config_system_timeout_value">
              <input
                className="settings_input"
                type="number"
                min={min}
                max={minutesOf(policy[field])}
                aria-label={`${label} (min)`}
                value={typed[field] ?? minutesOf(current[field])}
                onChange={(event) => setTyped((previous) => ({ ...previous, [field]: event.target.value }))}
                onBlur={() => commit(field, min)}
                onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
              />
              <small>min</small>
            </span>
            <small className="settings_hint">At most {minutesOf(policy[field])} min</small>
          </label>
        ))}
      </div>
    </Block>
  );
}

// The active theme (the <html> data-theme attribute), following its changes.
const readThemeId = () => document.documentElement.getAttribute('data-theme') || DEFAULT_THEME_ID;
function useActiveTheme() {
  const [themeId, setThemeId] = useState(readThemeId);
  useEffect(() => {
    const observer = new MutationObserver(() => setThemeId(readThemeId()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  return THEMES.find((theme) => theme.id === themeId) || { id: themeId, name: themeId, colorScheme: '' };
}

export function PreferencesPanel({ areBackgroundAnimationsEnabled, setBackgroundAnimationsEnabled, idlePolicy = null, owner = '' }) {
  const [rememberLayout, setRememberLayout] = useState(isRememberingWorkspace);
  const [enableNotifications, setEnableNotifications] = useState(() => localStorage.getItem(SETTINGS_STORAGE_KEYS.enableNotifications) !== 'false');
  const { areGlassEffectsEnabled, setGlassEffectsEnabled } = useGlassEffects();
  // The window layout (owner, 2026-12-04): docked tabs or floating windows,
  // the same choice as the launcher's Dock / Float button, kept per user.
  const workspace = useContext(WorkspaceContext);
  const docked = workspace?.orientation === WORKSPACE_ORIENTATIONS.DOCKED;
  const setDocked = (on) => {
    const orientation = on ? WORKSPACE_ORIENTATIONS.DOCKED : WORKSPACE_ORIENTATIONS.FLOATING;
    workspace?.setOrientation(orientation);
    saveWindowLayout(owner, orientation);
  };

  useEffect(() => {
    setRememberingWorkspace(rememberLayout); // off forgets what was kept
  }, [rememberLayout]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEYS.enableNotifications, String(enableNotifications));
  }, [enableNotifications]);

  const options = [
    ...(workspace ? [{ icon: 'dock', title: 'Dock windows as tabs', description: 'Windows open as tabs side by side in the workspace. Off: floating windows you can move and resize. The launcher’s Dock / Float button changes it too.', checked: docked, onChange: setDocked }] : []),
    { icon: 'layout', title: 'Remember window layout', description: 'Offer to restore your windows after a reload or sign-in. Kept in this browser for 7 days, without passwords, files or graph contents.', checked: rememberLayout, onChange: setRememberLayout },
    { icon: 'bell', title: 'Enable notifications', description: 'Show routine notices, such as done, saved or linked. Warnings and errors always show.', checked: enableNotifications, onChange: setEnableNotifications },
    { icon: 'motion', title: 'Enable background animations', description: 'Animate the workspace background and the Source window’s data path.', checked: areBackgroundAnimationsEnabled, onChange: setBackgroundAnimationsEnabled },
    { icon: 'glass', title: 'Enable glass blur effects', description: 'Blur what lies behind translucent panels.', checked: areGlassEffectsEnabled, onChange: setGlassEffectsEnabled },
  ];
  const onCount = options.filter((option) => option.checked).length;
  const theme = useActiveTheme();

  return (
    <SettingsPage>
      <Masthead>
        <PageHero
          eyebrow="Preferences"
          title="Workspace behaviour"
          meta="Local workspace behavior and visual preferences, kept in this browser."
          media={(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
            </svg>
          )}
        />
        <Stats label="Preference figures" columns={4}>
          <Stat lead icon="check" label="Enabled" value={onCount.toLocaleString()} note={`of ${options.length} options`} />
          <Stat icon="sun" label="Theme" value={theme.name} note="active theme" />
          <Stat icon="layers" label="Scheme" value={theme.colorScheme === 'dark' ? 'Dark' : theme.colorScheme === 'light' ? 'Light' : 'Custom'} note="colour scheme" />
          <Stat icon="database" label="Kept in" value="This browser" note="inactivity times: with your account" />
        </Stats>
      </Masthead>

      <div className="settings_options" role="group" aria-label="Preferences">
        {options.map((option) => <Option key={option.title} {...option} />)}
      </div>

      {idlePolicy && owner ? <InactivityBlock policy={idlePolicy} owner={owner} /> : null}

      <LiveThemeCustomizerStudio />
    </SettingsPage>
  );
}
