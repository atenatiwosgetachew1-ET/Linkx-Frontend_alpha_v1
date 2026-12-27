import { useSyncExternalStore } from 'react';

// Whether the lock screen is up, for the layers drawn on the page itself
// (notices, message and confirmation dialogs, the guided tour, Sign out now?):
// while locked they are held, not shown, and come back on unlock (owner,
// 2026-12-26: the lock screen lets nothing else be used). Set by
// SessionLifecycle only.
//
// signOutFromLock: Sign out was pressed on the lock screen, so its own
// "Sign out now?" may show over it.
// signingOut: a sign-out is under way (Stop it and sign out waits for the runs
// to end first): said on screen until the page signs out.

let state = Object.freeze({ locked: false, signOutFromLock: false, signingOut: '' });
const listeners = new Set();

const set = (change) => {
  const next = { ...state, ...change };
  if (next.locked === state.locked && next.signOutFromLock === state.signOutFromLock && next.signingOut === state.signingOut) return;
  state = Object.freeze(next);
  // Layers drawn above everything (tooltips, the benchmark page, the on-screen
  // picker) are hidden by this class while locked (main.css).
  if (typeof document !== 'undefined') document.body?.classList.toggle('is-workspace-locked', state.locked);
  listeners.forEach((listener) => listener());
};

export const subscribeWorkspaceLock = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getWorkspaceLockState = () => state;
export const isWorkspaceLocked = () => state.locked;

export const setWorkspaceLocked = (locked) => set(locked ? { locked: true } : { locked: false, signOutFromLock: false });
export const askSignOutFromLock = () => set({ signOutFromLock: true });
export const endSignOutFromLock = () => set({ signOutFromLock: false });
// kind: 'stop' (runs are being stopped first) or 'plain'; '' when done.
export const setSigningOut = (kind) => set({ signingOut: kind ? String(kind) : '' });

export const useWorkspaceLockState = () => useSyncExternalStore(subscribeWorkspaceLock, getWorkspaceLockState, getWorkspaceLockState);
