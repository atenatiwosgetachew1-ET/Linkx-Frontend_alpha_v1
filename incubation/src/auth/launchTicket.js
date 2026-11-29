// The launch ticket in the address (`#launch=<ticket>`, B-53). Read once
// and removed from the address at once, before anything else can see or
// keep it (history, bookmarks, a copied link). It is a pointer, not a
// sign-in (Service answer to B-53 §1): it is kept for this tab only
// (memory, and sessionStorage so it survives a single sign-on redirect or a
// sign-in as the right user) until the signed-in user's session redeems it,
// and for at most the Service's 5 minutes.
const PARAM = 'launch';
const KEY = 'linkx_launch_ticket';
const TICKET = /^[A-Za-z0-9_-]{16,512}$/;
export const LAUNCH_TICKET_MS = 5 * 60 * 1000;

let pending = null; // { ticket, at }

const store = (value) => {
  pending = value;
  try {
    if (value) sessionStorage.setItem(KEY, JSON.stringify(value));
    else sessionStorage.removeItem(KEY);
  } catch { /* memory only */ }
};

// -> the ticket, or '' (none, or malformed). Called at start and whenever
// the address's # changes (a link opened in a tab that already shows LinkX
// does not reload the page); what it takes is removed from the address, so
// the same ticket is not taken twice.
export const takeLaunchTicket = (location = window.location, history = window.history, now = Date.now()) => {
  const hash = String(location?.hash || '').replace(/^#/, '');
  if (!hash) return '';
  const params = new URLSearchParams(hash);
  if (!params.has(PARAM)) return '';
  const ticket = params.get(PARAM) || '';
  params.delete(PARAM);
  const rest = params.toString();
  try {
    history?.replaceState?.(history.state, '', `${location.pathname}${location.search}${rest ? `#${rest}` : ''}`);
  } catch { /* the address keeps it; it is single-use and short-lived */ }
  if (!TICKET.test(ticket)) return '';
  store({ ticket, at: now });
  return ticket;
};

// The ticket waiting to be redeemed in this tab, or '' (none, or too old).
export const pendingLaunchTicket = (now = Date.now()) => {
  let value = pending;
  if (!value) {
    try { value = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { value = null; }
  }
  if (!value || !TICKET.test(String(value.ticket || '')) || !Number.isFinite(value.at) || now - value.at > LAUNCH_TICKET_MS || value.at > now + 60000) {
    if (value) store(null);
    return '';
  }
  pending = value;
  return value.ticket;
};

// Redeemed, refused for good, or too old: forgotten. With a ticket: only
// that one (a newer link may have arrived meanwhile).
export const dropLaunchTicket = (ticket = '') => {
  if (ticket && pendingLaunchTicket() !== ticket) return;
  store(null);
};

// Tests only.
export const resetLaunchTicketForTests = () => {
  store(null);
};
