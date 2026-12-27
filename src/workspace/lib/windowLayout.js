// Each user's window layout (owner, 2026-12-04): docked tabs or floating
// windows, set in Settings ▸ Preferences or with the launcher's Dock / Float
// button, and kept in this browser per user, like the theme. Docked is the
// default for a user who has not chosen.
//
// Kept: { [owner key]: { orientation, at } }, the newest few users only, and
// none older than 90 days (owner 2026-12-26): `at` is renewed when the layout
// is used (at most once a day), so only a user who has not come back in 90
// days loses it, back to the default.
import { WORKSPACE_ORIENTATIONS } from '../state/workspaceTypes.js';

const KEY = 'linkx.windowLayout.v1';
const MAX_OWNERS = 20;
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const RENEW_AFTER_MS = 24 * 60 * 60 * 1000;

const isFresh = (entry, now) => now - (Number(entry?.at) || 0) <= MAX_AGE_MS;

// The newest MAX_OWNERS entries younger than MAX_AGE_MS.
const pruned = (all, now) => Object.fromEntries(Object.entries(all)
  .filter(([, entry]) => isFresh(entry, now))
  .sort((a, b) => (Number(b[1]?.at) || 0) - (Number(a[1]?.at) || 0))
  .slice(0, MAX_OWNERS));

const writeAll = (all) => {
  try {
    if (Object.keys(all).length) localStorage.setItem(KEY, JSON.stringify(all));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage refused: the layout holds for this visit only.
  }
};

export const DEFAULT_WINDOW_LAYOUT = WORKSPACE_ORIENTATIONS.DOCKED;

const isLayout = (value) => Object.values(WORKSPACE_ORIENTATIONS).includes(value);

const readAll = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

// -> 'docked' or 'floating': the user's choice, else the default.
// Reading is using: an expired entry (and any other) is dropped, a kept one
// renewed.
export const readWindowLayout = (owner) => {
  if (!owner) return DEFAULT_WINDOW_LAYOUT;
  const now = Date.now();
  const all = readAll();
  const entry = all[String(owner)];
  const kept = pruned(all, now);
  const usable = isLayout(entry?.orientation) && isFresh(entry, now);
  const renew = usable && now - (Number(entry.at) || 0) > RENEW_AFTER_MS;
  if (renew) kept[String(owner)] = { orientation: entry.orientation, at: now };
  if (renew || Object.keys(kept).length !== Object.keys(all).length) writeAll(pruned(kept, now));
  return usable ? entry.orientation : DEFAULT_WINDOW_LAYOUT;
};

export const saveWindowLayout = (owner, orientation) => {
  if (!owner || !isLayout(orientation)) return;
  const now = Date.now();
  const all = readAll();
  const entry = all[String(owner)];
  if (entry?.orientation === orientation && isFresh(entry, now)) return;
  // A shared workstation does not grow it for ever.
  writeAll(pruned({ ...all, [String(owner)]: { orientation, at: now } }, now));
};
