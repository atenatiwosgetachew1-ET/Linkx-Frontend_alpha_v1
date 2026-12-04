// Each user's window layout (owner, 2026-12-04): docked tabs or floating
// windows, set in Settings ▸ Preferences or with the launcher's Dock / Float
// button, and kept in this browser per user, like the theme. Docked is the
// default for a user who has not chosen.
//
// Kept: { [owner key]: { orientation, at } }, the newest few users only.
import { WORKSPACE_ORIENTATIONS } from '../state/workspaceTypes.js';

const KEY = 'linkx.windowLayout.v1';
const MAX_OWNERS = 20;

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
export const readWindowLayout = (owner) => {
  const entry = owner ? readAll()[String(owner)] : null;
  return isLayout(entry?.orientation) ? entry.orientation : DEFAULT_WINDOW_LAYOUT;
};

export const saveWindowLayout = (owner, orientation) => {
  if (!owner || !isLayout(orientation)) return;
  try {
    const all = readAll();
    if (all[String(owner)]?.orientation === orientation) return;
    const next = { ...all, [String(owner)]: { orientation, at: Date.now() } };
    // A shared workstation does not grow it for ever.
    const kept = Object.entries(next).sort((a, b) => (Number(b[1]?.at) || 0) - (Number(a[1]?.at) || 0)).slice(0, MAX_OWNERS);
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the layout holds for this visit only.
  }
};
