

/* ── Color ↔ RGBA helpers ────────────────────────────────── */
export function parseColorToHexAlpha(value) {
  const str = (value || '').trim();
  // rgba(r, g, b, a)
  const rgbaMatch = str.match(/^rgba?\(\s*([\d.]+)[,%\s]+([\d.]+)[,%\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)$/i);
  if (rgbaMatch) {
    const r = Math.round(parseFloat(rgbaMatch[1]));
    const g = Math.round(parseFloat(rgbaMatch[2]));
    const b = Math.round(parseFloat(rgbaMatch[3]));
    const a = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    const hex = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
    return { hex, alpha: Math.min(1, Math.max(0, a)) };
  }
  // #rrggbb or #rgb
  const hexMatch = str.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    if (h.length === 8) {
      const a = parseInt(h.slice(6, 8), 16) / 255;
      return { hex: '#' + h.slice(0, 6), alpha: Math.round(a * 100) / 100 };
    }
    return { hex: '#' + h.slice(0, 6), alpha: 1 };
  }
  return { hex: '#000000', alpha: 1 };
}

export function hexAlphaToOutput(hex, alpha) {
  if (alpha >= 1) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

import { userPreference } from '../../../shared/session/preferenceOwner.js';

export const SESSION_STORAGE_KEY = 'session';

// The browser-wide keys kept before the switches were per account.
export const SETTINGS_STORAGE_KEYS = {
  enableNotifications: 'linkx_settings_enable_notifications',
};

// Enable notifications, per account (settings-A G5, 2026-12-25;
// preferenceOwner.js); NotificationContext reads the same key.
export const NOTICES_PREFERENCE_BASE = 'linkx.notices.routine.v1';
export const routineNoticesPreference = userPreference(NOTICES_PREFERENCE_BASE, SETTINGS_STORAGE_KEYS.enableNotifications);

// Permission catalog lives in auth/permissions.js (single source).
export { ALL_PERMISSIONS as allPermissions, USER_PERMISSION_DISPLAY_GROUPS as userPermissionDisplayGroups } from '../../../auth/permissions.js';

export const settingsTabs = [
  { id: 'profile', label: 'Profile' },
  { id: 'preferences', label: 'Preferences' },
  // The feed's health needs one of these (Service S-15, 2026-12-27).
  { id: 'vigilance', label: 'Linkx Vigilance', anyPermission: ['reports:read', 'reports:read_system', 'users:manage'] },
  { id: 'users', label: 'Users', permission: 'users:manage' },
  { id: 'service_accounts', label: 'Service Accounts', permission: 'users:manage' },
  // Service contract notes for administrators and sibling-service developers.
  { id: 'integration', label: 'Integration', permission: 'users:manage' },
];

// View only (the Viewer role): Linkx Vigilance, Users and Service Accounts
// are not shown at all (nothing there is theirs).
const VIEW_ONLY_HIDDEN_SETTINGS = ['vigilance', 'users', 'service_accounts'];
// The tabs an account sees (owner's rule 2026-11-29: what it cannot use is
// hidden, not shown locked). `can`: the actor's permission check; without it
// (isolated tests) every permission is taken as held. View only (the Viewer
// role): some tabs are not shown at all.
export const settingsTabsFor = (viewOnly = false, can = null) => settingsTabs.filter((tab) => (
  (!viewOnly || !VIEW_ONLY_HIDDEN_SETTINGS.includes(tab.id))
  && (!tab.permission || !can || can(tab.permission))
  && (!tab.anyPermission || !can || tab.anyPermission.some((permission) => can(permission)))
));

export const settingsTabDescriptions = {
  profile: 'Review identity, access, and current session details.',
  preferences: 'Adjust local workspace behaviour and visual motion.',
  vigilance: 'xVigilance engine health, audit runs and findings.',
  users: 'Manage analyst accounts, roles, and permissions.',
  service_accounts: 'Control service clients and generated secrets.',
  integration: 'Keep the interface and Service contract notes in view.',
};

export const normalizeAdminUserList = (data) => {
  const raw = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : Array.isArray(data?.users) ? data.users : Array.isArray(data?.data) ? data.data : [];
  return raw.map((item) => ({
    ...item,
    id: item.id ?? item.username,
    username: item.username || '',
    // Not filled from the username: it is sent back on save, and would
    // overwrite an empty display name.
    display_name: item.display_name || item.name || '',
    roles: Array.isArray(item.roles) ? item.roles : [],
    permissions: Array.isArray(item.permissions) ? item.permissions : [],
    is_active: item.is_active !== false,
  }));
};

// Editable copy of a user, always built from the server record.
export const userDraftFrom = (user) => ({
  display_name: user.display_name || '',
  password: '',
  roles: Array.isArray(user.roles) ? [...user.roles] : [],
  permissions: Array.isArray(user.permissions) ? [...user.permissions] : [],
  is_active: user.is_active !== false,
});

export const sameList = (a = [], b = []) => a.length === b.length && [...a].sort().every((item, index) => item === [...b].sort()[index]);

export const isUserDraftModified = (user, draft) => Boolean(draft) && (
  (draft.display_name ?? '') !== (user.display_name || '') ||
  Boolean(draft.password) ||
  !sameList(draft.roles, user.roles || []) ||
  !sameList(draft.permissions, user.permissions || []) ||
  Boolean(draft.is_active) !== (user.is_active !== false)
);
