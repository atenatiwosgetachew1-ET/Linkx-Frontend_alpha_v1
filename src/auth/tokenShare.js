// The sign-in token passes between this browser's open Linkx tabs directly,
// never through browser storage (F-008, owner 2026-12-04: the token is kept
// in each page's memory only). Tabs stay aligned as the owner chose
// (2026-12-03): a new tab takes the open tabs' sign-in instead of making its
// own, and a sign-in or sign-out in one tab is followed by the others.
//
// Same origin only (BroadcastChannel). A browser without it: each tab signs
// in on its own, as a first tab does.

const CHANNEL = 'linkx-auth';
const ASK_WAIT_MS = 250;

let channel = null;
const listeners = new Set();

const open = () => {
  if (channel || typeof BroadcastChannel !== 'function') return channel;
  try {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => {
      const message = event?.data;
      if (!message || typeof message !== 'object') return;
      listeners.forEach((listener) => listener(message));
    };
  } catch {
    channel = null;
  }
  return channel;
};

const post = (message) => {
  try { open()?.postMessage(message); } catch { /* nothing to tell */ }
};

// What this tab holds, for a tab that asks: { token, user, method, until } or null.
let current = () => null;

const answerAsks = (message) => {
  if (message.type !== 'ask') return;
  const held = current();
  if (held?.token) post({ type: 'token', to: message.from, ...held });
};

const pageId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

// Joins the channel. `held` says what this tab holds; `onMessage` gets the
// other tabs' sign-ins ('token') and sign-outs ('signed-out'). -> leave()
export const joinTokenShare = ({ held, onMessage }) => {
  if (!open()) return () => {};
  current = held;
  const listener = (message) => {
    answerAsks(message);
    if (message.type === 'signed-out' || (message.type === 'token' && !message.to)) onMessage(message);
  };
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    current = () => null;
  };
};

// Asks the open tabs for their sign-in. -> { token, user, method, until } or null.
export const askOpenTabs = (waitMs = ASK_WAIT_MS) => new Promise((resolve) => {
  if (!open()) { resolve(null); return; }
  const from = pageId();
  let done = false;
  const finish = (value) => {
    if (done) return;
    done = true;
    listeners.delete(listener);
    clearTimeout(timer);
    resolve(value);
  };
  const listener = (message) => {
    if (message.type === 'token' && message.to === from && message.token) finish(message);
  };
  listeners.add(listener);
  const timer = setTimeout(() => finish(null), waitMs);
  post({ type: 'ask', from });
});

// Tells the other tabs of a new token (sign-in or renewal) or of a sign-out.
export const shareToken = ({ token, user, method, until }) => post({ type: 'token', token, user, method, until });
export const shareSignOut = () => post({ type: 'signed-out' });
