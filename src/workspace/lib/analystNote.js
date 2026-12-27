// The Analyst note: one sticky note floating over the workspace, for quick
// remarks. Private to its user (owner's decision 2026-11-27, B-52):
// - Its text is kept on the Service (services/analystNoteApi.js), follows the
//   user's account to any computer and comes back at every sign-in, without
//   the restore question. The Service deletes it 30 days after its last
//   change. The browser keeps none of it.
// - Where the note sits and whether it is open stay in this tab
//   (sessionStorage): they hold no text.
// - A Service without the routes (404), or an account it keeps no note for
//   (403 note_not_available, e.g. the shared auto-login account): the text
//   is kept in this tab too (sessionStorage, never localStorage), so a
//   reload keeps it; closing the tab or signing out loses it, and leaving is
//   warned about (owner, 2026-12-26; leaveReasons.js). Once the Service keeps
//   a note, that text is moved there if the Service has none.
// Saved shortly after typing stops; a failed save is retried, and leaving
// with an unsaved note is warned about (leaveReasons.js).
import { useSyncExternalStore } from 'react';

import {
  deleteAnalystNote, fetchAnalystNote, isNoteRouteMissing, noteConflictOf, saveAnalystNote,
} from '../../services/analystNoteApi.js';

const KEY = 'linkx_analyst_note';
export const NOTE_WORD_LIMIT = 300;
export const NOTE_MIN = { width: 200, height: 160 };
export const NOTE_MAX = { width: 640, height: 720 };
const DEFAULT_SIZE = { width: 280, height: 260 };
const NOTE_MAX_CHARS = 6000;
const SAVE_DELAY_MS = 800;
const RETRY_MS = 10000;

// Where the text is: being read, kept on the Service, or in this tab only.
export const NOTE_PLACES = Object.freeze({ LOADING: 'loading', SERVICE: 'service', TAB: 'tab' });
// The Service copy: saved, waiting to be saved, being saved, not saved
// (retried), changed elsewhere (conflict), or not read yet (unread, retried).
export const NOTE_SYNC = Object.freeze({
  SAVED: 'saved', PENDING: 'pending', SAVING: 'saving', FAILED: 'failed', CONFLICT: 'conflict', UNREAD: 'unread',
});

// owner: whose note this is ('' when none is loaded). conflict: the
// Service's note when it was changed elsewhere ({ text, version }).
const blank = () => ({
  owner: '', open: false, text: '', box: { x: null, y: null, ...DEFAULT_SIZE },
  place: NOTE_PLACES.LOADING, sync: NOTE_SYNC.SAVED, version: 0, expiresAt: '', conflict: null,
});

let owner = '';
let apiFetch = null;
let generation = 0; // a new sign-in: answers for the earlier one are ignored
let state = blank();
let saveTimer = null;
let retryTimer = null;
const listeners = new Set();

const stopTimers = () => {
  clearTimeout(saveTimer);
  clearTimeout(retryTimer);
  saveTimer = null;
  retryTimer = null;
};

// This tab keeps where the note sits, and its text only while the Service
// has no place for it.
const writeTab = () => {
  try {
    if (!owner) return;
    const kept = { open: state.open, box: state.box, ...(state.place === NOTE_PLACES.TAB ? { text: state.text } : {}) };
    sessionStorage.setItem(KEY, JSON.stringify({ owner, note: kept }));
  } catch { /* stores nothing */ }
};
const set = (next) => {
  state = next;
  writeTab();
  listeners.forEach((listener) => listener());
};

export const countWords = (text) => (String(text || '').match(/\S+/g) || []).length;

// The text cut after `limit` words (the spacing between them kept).
export const limitWords = (text, limit = NOTE_WORD_LIMIT) => {
  const value = String(text || '');
  const words = [...value.matchAll(/\S+/g)];
  if (words.length <= limit) return value;
  const last = words[limit - 1];
  return value.slice(0, last.index + last[0].length);
};

// Text as kept, from whatever was stored or answered: within the limits,
// control characters but line breaks and tabs removed.
export const cleanNoteText = (value) => {
  // eslint-disable-next-line no-control-regex
  const raw = typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, ' ') : '';
  return limitWords(raw.slice(0, NOTE_MAX_CHARS));
};

const finite = (value) => (Number.isFinite(value) ? value : null);
const within = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

// A box kept on screen: its size within the limits and the viewport, and
// its bar always reachable. x / y null: placed at the top right.
export const placeBox = (box, viewport = { width: window.innerWidth, height: window.innerHeight }) => {
  const width = within(finite(box?.width) ?? DEFAULT_SIZE.width, NOTE_MIN.width, Math.min(NOTE_MAX.width, viewport.width - 16));
  const height = within(finite(box?.height) ?? DEFAULT_SIZE.height, NOTE_MIN.height, Math.min(NOTE_MAX.height, viewport.height - 16));
  const x = within(finite(box?.x) ?? viewport.width - width - 72, 0, viewport.width - width);
  const y = within(finite(box?.y) ?? 72, 0, viewport.height - 40);
  return { x, y, width, height };
};
const boxOf = (box) => ({
  x: finite(box?.x), y: finite(box?.y),
  width: finite(box?.width) ?? DEFAULT_SIZE.width, height: finite(box?.height) ?? DEFAULT_SIZE.height,
});

/* ── The Service copy ──────────────────────────────────────────────── */

const retryLater = (task) => {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => { retryTimer = null; task(); }, RETRY_MS);
};

const scheduleSave = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveNow(), SAVE_DELAY_MS);
};

const saveNow = async ({ keepalive = false } = {}) => {
  clearTimeout(saveTimer);
  saveTimer = null;
  const mine = generation;
  const fetcher = apiFetch;
  if (!fetcher || state.place !== NOTE_PLACES.SERVICE) return;
  if (![NOTE_SYNC.PENDING, NOTE_SYNC.FAILED].includes(state.sync)) return;
  const sent = state.text;
  set({ ...state, sync: NOTE_SYNC.SAVING });
  try {
    const saved = sent.trim()
      ? await saveAnalystNote(fetcher, { text: sent, version: state.version }, { keepalive })
      : await deleteAnalystNote(fetcher, { version: state.version }, { keepalive });
    if (mine !== generation) return;
    // Typed while it was being saved: that is saved next.
    const changed = state.text !== sent;
    set({ ...state, version: saved.version, expiresAt: saved.expiresAt, sync: changed ? NOTE_SYNC.PENDING : NOTE_SYNC.SAVED });
    if (changed) scheduleSave();
  } catch (error) {
    if (mine !== generation) return;
    const current = noteConflictOf(error);
    // Expired on the Service while shown here (none there now, version 0;
    // Service answer to B-52, point 3): saved again as a new note.
    if (current && current.version === 0 && !current.text) {
      set({ ...state, version: 0, expiresAt: '', sync: NOTE_SYNC.PENDING });
      saveNow({ keepalive });
      return;
    }
    if (current) {
      set({ ...state, sync: NOTE_SYNC.CONFLICT, conflict: { text: cleanNoteText(current.text), version: current.version } });
      return;
    }
    if (isNoteRouteMissing(error)) {
      set({ ...state, place: NOTE_PLACES.TAB, sync: NOTE_SYNC.SAVED }); // an older Service deployment
      return;
    }
    set({ ...state, sync: NOTE_SYNC.FAILED });
    retryLater(() => saveNow());
  }
};

// Reads the user's note. Text this tab kept while the Service had no place
// for it is moved there when the Service has none.
const readFromService = async () => {
  const mine = generation;
  if (!apiFetch || !owner) return;
  try {
    const note = await fetchAnalystNote(apiFetch);
    if (mine !== generation) return;
    if ([NOTE_SYNC.PENDING, NOTE_SYNC.SAVING, NOTE_SYNC.FAILED, NOTE_SYNC.CONFLICT].includes(state.sync)) return; // typed meanwhile
    if (state.sync === NOTE_SYNC.UNREAD && !note.text && state.text.trim()) {
      set({ ...state, version: note.version, expiresAt: note.expiresAt, place: NOTE_PLACES.SERVICE, sync: NOTE_SYNC.PENDING, conflict: null });
      saveNow();
      return;
    }
    set({
      ...state, text: cleanNoteText(note.text), version: note.version, expiresAt: note.expiresAt,
      place: NOTE_PLACES.SERVICE, sync: NOTE_SYNC.SAVED, conflict: null,
    });
  } catch (error) {
    if (mine !== generation) return;
    if (isNoteRouteMissing(error)) {
      set({ ...state, place: NOTE_PLACES.TAB, sync: NOTE_SYNC.SAVED });
      return;
    }
    // Not read: nothing can be typed, so nothing overwrites the Service's note.
    set({ ...state, place: NOTE_PLACES.SERVICE, sync: NOTE_SYNC.UNREAD });
    retryLater(readFromService);
  }
};

/* ── The store ─────────────────────────────────────────────────────── */

// The signed-in user's note: where it sat from this tab, its text from the
// Service. fetcher: the session's apiFetch (none: kept in this tab).
export const loadAnalystNote = (nextOwner, fetcher = null) => {
  stopTimers();
  generation += 1;
  owner = String(nextOwner || '');
  apiFetch = owner ? fetcher : null;
  let note = { ...blank(), owner };
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (stored && stored.owner === owner && owner && stored.note) {
      // Text kept in this tab: shown, not editable, until the Service answers.
      const text = cleanNoteText(stored.note.text);
      note = { ...note, open: stored.note.open === true, box: boxOf(stored.note.box), text, sync: text ? NOTE_SYNC.UNREAD : NOTE_SYNC.SAVED };
    } else if (stored) {
      sessionStorage.removeItem(KEY);
    }
  } catch { /* nothing kept */ }
  state = note;
  listeners.forEach((listener) => listener());
  if (owner && apiFetch) readFromService();
  else if (owner) set({ ...state, place: NOTE_PLACES.TAB, sync: NOTE_SYNC.SAVED });
};

export const getAnalystNote = () => state;
export const subscribeAnalystNote = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useAnalystNote = () => useSyncExternalStore(subscribeAnalystNote, getAnalystNote, getAnalystNote);

// Can be typed in: its text was read (or is kept in this tab), and it was not
// changed elsewhere.
export const isAnalystNoteEditable = (note = state) => (
  note.place === NOTE_PLACES.TAB || (note.place === NOTE_PLACES.SERVICE && ![NOTE_SYNC.UNREAD, NOTE_SYNC.CONFLICT].includes(note.sync))
);
// Leaving now would lose a change.
export const isAnalystNoteUnsaved = (note = state) => (
  note.place === NOTE_PLACES.SERVICE && [NOTE_SYNC.PENDING, NOTE_SYNC.SAVING, NOTE_SYNC.FAILED, NOTE_SYNC.CONFLICT].includes(note.sync)
);

// Why Clear is greyed ('' when it can be used): every greyed control says
// why (owner, 2026-12-26).
export const analystNoteClearHint = (note = state) => {
  if (note.sync === NOTE_SYNC.CONFLICT) return 'Choose “This one” or “The other” first';
  if (!isAnalystNoteEditable(note)) return 'Wait until the note is loaded';
  if (!note.text) return 'Nothing to clear';
  return '';
};

// Text that only this tab keeps (the Service keeps no note here): lost when
// the tab closes or the user signs out.
export const isAnalystNoteInTabOnly = (note = state) => note.place === NOTE_PLACES.TAB && Boolean(String(note.text || '').trim());

// Opened: read again from the Service when nothing waits to be saved, so a
// change made on another computer shows.
export const toggleAnalystNote = () => {
  const opening = !state.open;
  set({ ...state, open: opening });
  if (opening && state.place === NOTE_PLACES.SERVICE && state.sync === NOTE_SYNC.SAVED) readFromService();
};
export const closeAnalystNote = () => set({ ...state, open: false });

const changeText = (text) => {
  if (!isAnalystNoteEditable() || text === state.text) return;
  if (state.place === NOTE_PLACES.TAB) {
    set({ ...state, text });
    return;
  }
  const saving = state.sync === NOTE_SYNC.SAVING;
  set({ ...state, text, sync: saving ? NOTE_SYNC.SAVING : NOTE_SYNC.PENDING });
  if (!saving) scheduleSave(); // else saved once the current save ends
};
// -> true when the text was cut at the word limit.
export const setAnalystNoteText = (text) => {
  const limited = limitWords(text);
  changeText(limited);
  return limited !== String(text || '');
};
export const clearAnalystNote = () => changeText('');
export const setAnalystNoteBox = (box) => set({ ...state, box: { ...state.box, ...box } });

// Changed elsewhere: keep this text (saved over the other), or take the other.
export const keepThisAnalystNote = () => {
  if (state.sync !== NOTE_SYNC.CONFLICT || !state.conflict) return;
  set({ ...state, version: state.conflict.version, conflict: null, sync: NOTE_SYNC.PENDING });
  saveNow();
};
export const takeOtherAnalystNote = () => {
  if (state.sync !== NOTE_SYNC.CONFLICT || !state.conflict) return;
  set({ ...state, text: state.conflict.text, version: state.conflict.version, conflict: null, sync: NOTE_SYNC.SAVED });
};

// Not saved: try again now (the note's own Retry).
export const retryAnalystNote = () => {
  if (state.sync === NOTE_SYNC.FAILED) saveNow();
  else if (state.sync === NOTE_SYNC.UNREAD) readFromService();
};

// Leaving the page: what waits to be saved is sent at once (keepalive).
export const flushAnalystNote = () => {
  if (state.place === NOTE_PLACES.SERVICE && [NOTE_SYNC.PENDING, NOTE_SYNC.FAILED].includes(state.sync)) saveNow({ keepalive: true });
};

// Sign-out: what waits is sent, then the note is forgotten on this page.
export const resetAnalystNote = () => {
  flushAnalystNote();
  stopTimers();
  generation += 1;
  try { sessionStorage.removeItem(KEY); } catch { /* nothing kept */ }
  owner = '';
  apiFetch = null;
  state = blank();
  listeners.forEach((listener) => listener());
};
