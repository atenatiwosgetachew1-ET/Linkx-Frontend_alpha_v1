// Activity in any tab of the same signed-in user counts for all of that
// user's tabs (owner, 2026-12-26): a tab left in the background must not lock
// or sign out while the user works in another one. Only the user's id and
// the time of the activity pass between the tabs, over a BroadcastChannel of
// this browser (same origin); never a token or any other data.
//
// A browser without BroadcastChannel: each tab keeps its own clock, as before.

const CHANNEL = 'linkx-activity';
const listeners = new Set();
let channel = null;

const open = () => {
  if (channel || typeof BroadcastChannel !== 'function') return channel;
  try {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => {
      const message = event?.data;
      if (!message || typeof message !== 'object' || message.type !== 'activity') return;
      const at = Number(message.at);
      const owner = typeof message.owner === 'string' ? message.owner : '';
      if (!owner || !Number.isFinite(at)) return;
      listeners.forEach((listener) => listener({ owner, at }));
    };
  } catch {
    channel = null;
  }
  return channel;
};

// Tells this user's other tabs of activity here.
export const shareActivity = (owner, at = Date.now()) => {
  if (!owner) return;
  try { open()?.postMessage({ type: 'activity', owner: String(owner), at: Number(at) }); } catch { /* nothing to tell */ }
};

// handler({ owner, at }) for each other tab's activity. -> leave()
export const onSharedActivity = (handler) => {
  if (!open()) return () => {};
  listeners.add(handler);
  return () => listeners.delete(handler);
};

// The id shared for a user: the account's id (else its client id or user
// name, for accounts without one). No other detail of the account.
export const activityOwnerId = (user) => {
  const value = user?.id ?? user?.user_id ?? user?.sub ?? user?.client_id ?? user?.username ?? '';
  return value === null || value === undefined ? '' : String(value).slice(0, 120);
};
