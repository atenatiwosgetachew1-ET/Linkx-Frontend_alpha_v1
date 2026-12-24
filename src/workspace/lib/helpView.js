// Each user's pinned Help topics (owner, 2026-12-24), kept in this browser
// like the other preferences: chapter ids only, never text. The newest few
// users only.
export const HELP_VIEW_KEY = 'linkx.help.view.v1';
const MAX_OWNERS = 20;
export const EMPTY_HELP_VIEW = Object.freeze({ pinned: [] });

const readAll = () => {
  try {
    const value = JSON.parse(localStorage.getItem(HELP_VIEW_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

export const readHelpView = (owner) => {
  if (!owner) return EMPTY_HELP_VIEW;
  const kept = readAll()[String(owner)] || {};
  return { pinned: Array.isArray(kept.pinned) ? kept.pinned.filter((id) => typeof id === 'string').slice(0, 50) : [] };
};

export const saveHelpView = (owner, view) => {
  if (!owner) return;
  try {
    const all = { ...readAll(), [String(owner)]: { pinned: (view.pinned || []).slice(0, 50), at: Date.now() } };
    const kept = Object.entries(all).sort((a, b) => (b[1]?.at || 0) - (a[1]?.at || 0)).slice(0, MAX_OWNERS);
    localStorage.setItem(HELP_VIEW_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the pins last while Help is open.
  }
};
