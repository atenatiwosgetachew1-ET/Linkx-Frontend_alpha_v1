/**
 * Theme registry — single source of truth for available themes.
 * Each entry must have a matching src/styles/themes/<id>.css that defines
 * every semantic token (verified by `npm run theme:check`).
 */
export const DEFAULT_THEME_ID = 'nbe-daylight';

export const THEMES = [
  { id: 'nbe-daylight', name: 'NBE Daylight', colorScheme: 'light', description: 'Official National Bank of Ethiopia palette (navy #131E2A / gold #AE874F / ice #E8EFF7)', previewColor: '#AE874F' },
  { id: 'dark', name: 'Deep Space', colorScheme: 'dark', description: 'Classic dark sci-fi HUD with cyan accents (#131e2a)', previewColor: '#1c98a5' },
  { id: 'emerald-dark', name: 'Emerald Dark', colorScheme: 'dark', description: 'Deep forest dark slate with emerald accents (#0a1c17)', previewColor: '#10b981' },
  { id: 'cyberpunk', name: 'Cyberpunk Neon', colorScheme: 'dark', description: 'Neon dark violet with magenta accents (#0b071a)', previewColor: '#ff007f' },
  { id: 'solarized-dark', name: 'Solarized Dark', colorScheme: 'dark', description: 'Deep solarized teal with amber accents (#002b36)', previewColor: '#b58900' },
  { id: 'light-clean', name: 'Daylight Clean', colorScheme: 'light', description: 'Bright slate layout with crisp teal accents (#f4f7fa)', previewColor: '#0d9488' },
  { id: 'solarized-light', name: 'Solarized Light', colorScheme: 'light', description: 'Warm solarized cream with blue & amber accents (#fdf6e3)', previewColor: '#268bd2' },
  { id: 'nbe-darknight', name: 'NBE Darknight', colorScheme: 'dark', description: 'NBE Daylight at night: navy and gold on a deep navy page (#0b121a)', previewColor: '#AE874F' },
];

import { userPreference } from '../session/preferenceOwner.js';

export const isKnownTheme = (id) => THEMES.some((t) => t.id === id);

// Kept per account (settings-A G5, 2026-12-25; preferenceOwner.js): under
// '<base>|<owner>'. The browser-wide keys below are what was kept before: the
// first account to read one adopts it and it is removed; signed out (no
// owner) they are still read and written, so the sign-in page and the boot
// script in index.html keep their look.
export const THEME_STORAGE_KEY = 'linkx_theme_mode';
/** Per-theme overrides: { [themeId]: { '--var': 'value' } } */
export const OVERRIDES_STORAGE_KEY = 'linkx_theme_overrides_by_theme';
/** Legacy flat overrides (pre per-theme). Read once for migration, never written. */
export const LEGACY_OVERRIDES_STORAGE_KEY = 'linkx_theme_custom_overrides';
export const THEME_PREFERENCE_BASE = 'linkx.theme.mode.v1';
export const OVERRIDES_PREFERENCE_BASE = 'linkx.theme.overrides.v1';

const storedTheme = userPreference(THEME_PREFERENCE_BASE, THEME_STORAGE_KEY);
const storedOverrides = userPreference(OVERRIDES_PREFERENCE_BASE, OVERRIDES_STORAGE_KEY);

// Where an owner's values are written: the owner is given, not taken from
// preferenceOwner, so a write that lands after a sign-in or sign-out still
// goes to the account it belongs to.
const keyFor = (base, legacyKey, owner) => (owner ? `${base}|${owner}` : legacyKey);

// The signed-in account's theme (or the browser's, signed out).
export const readStoredTheme = () => {
  const value = storedTheme.read();
  return isKnownTheme(value) ? value : DEFAULT_THEME_ID;
};

export const writeStoredTheme = (owner, themeId) => {
  try {
    localStorage.setItem(keyFor(THEME_PREFERENCE_BASE, THEME_STORAGE_KEY, owner), themeId);
  } catch { /* storage refused: kept for this visit only */ }
};

export function readStoredOverrides(fallbackThemeId) {
  try {
    const stored = storedOverrides.read();
    if (stored) {
      const value = JSON.parse(stored);
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    }
    const legacy = JSON.parse(localStorage.getItem(LEGACY_OVERRIDES_STORAGE_KEY) || 'null');
    if (legacy && typeof legacy === 'object' && Object.keys(legacy).length > 0) {
      return { [fallbackThemeId]: legacy };
    }
  } catch {
    // Corrupt storage: start clean.
  }
  return {};
}

export const writeStoredOverrides = (owner, overridesByTheme) => {
  try {
    localStorage.setItem(keyFor(OVERRIDES_PREFERENCE_BASE, OVERRIDES_STORAGE_KEY, owner), JSON.stringify(overridesByTheme));
  } catch { /* storage refused: kept for this visit only */ }
};
