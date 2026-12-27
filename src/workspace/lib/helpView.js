// Each user's pinned Help topics (owner, 2026-12-24), kept in this browser
// like the other preferences: chapter ids only, never text.
//
// Under the usual per-user key since 2026-12-26 (coverage D gap 19):
// `linkx.help.view.v2|<owner>` (preferenceOwner.js, owner = id|username), so
// two accounts with the same user name do not share pins, and an owner who
// falls out of the newest 20 is cleaned with the rest. The old value, one map
// keyed by user name (else id) under `linkx.help.view.v1`, is taken over once
// by its account and removed from the map.
import { getPreferenceOwner, userPreference } from '../../shared/session/preferenceOwner.js';

export const HELP_VIEW_KEY = 'linkx.help.view.v2';
export const LEGACY_HELP_VIEW_KEY = 'linkx.help.view.v1';
export const EMPTY_HELP_VIEW = Object.freeze({ pinned: [] });
const MAX_PINS = 50;

const helpView = userPreference(HELP_VIEW_KEY);

const clean = (value) => ({ pinned: Array.isArray(value?.pinned) ? value.pinned.filter((id) => typeof id === 'string').slice(0, MAX_PINS) : [] });

const readLegacy = () => {
  try {
    const value = JSON.parse(localStorage.getItem(LEGACY_HELP_VIEW_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

// The old pins of `legacyName` (the user name, else id), once: copied to
// this account's key and taken out of the old map (the map goes when empty).
const adoptLegacy = (legacyName) => {
  const name = String(legacyName || '');
  if (!name) return null;
  const all = readLegacy();
  if (!Object.hasOwn(all, name)) return null;
  const view = clean(all[name]);
  delete all[name];
  try {
    if (Object.keys(all).length) localStorage.setItem(LEGACY_HELP_VIEW_KEY, JSON.stringify(all));
    else localStorage.removeItem(LEGACY_HELP_VIEW_KEY);
  } catch { /* the old copy stays; it is read only once a visit */ }
  helpView.write(JSON.stringify(view));
  return view;
};

// -> { pinned } of the signed-in account (getPreferenceOwner); empty when no
// one is signed in.
export const readHelpView = (legacyName = '') => {
  if (!getPreferenceOwner()) return EMPTY_HELP_VIEW;
  const raw = helpView.read();
  if (raw === null) return adoptLegacy(legacyName) || EMPTY_HELP_VIEW;
  try {
    return clean(JSON.parse(raw));
  } catch {
    return EMPTY_HELP_VIEW;
  }
};

export const saveHelpView = (view) => {
  if (!getPreferenceOwner()) return;
  // Storage refused: the pins last while Help is open.
  helpView.write(JSON.stringify(clean(view)));
};
