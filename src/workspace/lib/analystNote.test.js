// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  NOTE_PLACES, NOTE_SYNC, NOTE_WORD_LIMIT, analystNoteClearHint, cleanNoteText, countWords, flushAnalystNote, getAnalystNote,
  isAnalystNoteEditable, isAnalystNoteInTabOnly, isAnalystNoteUnsaved, limitWords, loadAnalystNote, placeBox, resetAnalystNote,
  setAnalystNoteText, toggleAnalystNote,
} from './analystNote.js';

const missing = () => Object.assign(new Error('Not found'), { status: 404, data: null });
const offline = () => Object.assign(new Error('unreachable'), { status: 0, data: null });
const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });
const tabText = () => JSON.parse(sessionStorage.getItem('linkx_analyst_note') || '{}').note?.text;

// A Service keeping one note, with versions.
const service = (initial = { text: '', version: 0 }) => {
  const kept = { ...initial };
  const calls = [];
  const apiFetch = vi.fn(async (path, options = {}) => {
    calls.push({ path, ...options });
    if (options.method === 'PUT') {
      Object.assign(kept, { text: options.body.text, version: kept.version + 1 });
      return { version: kept.version, expires_at: '2026-12-27T10:00:00Z' };
    }
    if (options.method === 'DELETE') {
      Object.assign(kept, { text: '', version: 0 });
      return null;
    }
    return { ...kept };
  });
  return { apiFetch, kept, calls };
};

describe('analyst note', () => {
  afterEach(() => { vi.useRealTimers(); resetAnalystNote(); sessionStorage.clear(); });

  it('counts words and cuts after the limit, keeping the spacing', () => {
    expect(countWords('  one two\nthree  ')).toBe(3);
    expect(limitWords('a  b\nc d', 3)).toBe('a  b\nc');
    expect(limitWords('a b', 3)).toBe('a b');
    const long = Array.from({ length: NOTE_WORD_LIMIT + 5 }, (_, i) => `w${i}`).join(' ');
    loadAnalystNote('user:a');
    expect(setAnalystNoteText(long)).toBe(true);
    expect(countWords(getAnalystNote().text)).toBe(NOTE_WORD_LIMIT);
    expect(cleanNoteText('a\tb\u0007c\nd')).toBe('a\tb c\nd');
    expect(cleanNoteText({ evil: 1 })).toBe('');
  });

  it('kept on the Service: read at sign-in, saved after typing, never in the browser', async () => {
    vi.useFakeTimers();
    const { apiFetch, kept } = service({ text: 'from last week', version: 4 });
    loadAnalystNote('user:a', apiFetch);
    expect(isAnalystNoteEditable()).toBe(false); // not read yet
    await vi.advanceTimersByTimeAsync(0);
    expect(getAnalystNote()).toMatchObject({ place: NOTE_PLACES.SERVICE, sync: NOTE_SYNC.SAVED, text: 'from last week', version: 4 });
    toggleAnalystNote();
    setAnalystNoteText('call the branch');
    expect(isAnalystNoteUnsaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(kept).toMatchObject({ text: 'call the branch', version: 5 });
    expect(getAnalystNote()).toMatchObject({ sync: NOTE_SYNC.SAVED, version: 5, expiresAt: '2026-12-27T10:00:00Z' });
    // The tab keeps where it sits, not its text.
    expect(tabText()).toBeUndefined();
    expect(JSON.parse(sessionStorage.getItem('linkx_analyst_note')).note.open).toBe(true);
  });

  it('a failed save keeps the text and is retried; sign-out sends what waits', async () => {
    vi.useFakeTimers();
    const { apiFetch, kept } = service();
    let down = false;
    const flaky = vi.fn((path, options) => (down && options?.method ? Promise.reject(offline()) : apiFetch(path, options)));
    loadAnalystNote('user:a', flaky);
    await vi.advanceTimersByTimeAsync(0);
    down = true;
    setAnalystNoteText('check the account');
    await vi.advanceTimersByTimeAsync(1000);
    expect(getAnalystNote()).toMatchObject({ sync: NOTE_SYNC.FAILED, text: 'check the account' });
    down = false;
    await vi.advanceTimersByTimeAsync(10000);
    expect(kept.text).toBe('check the account');
    // Typed, then signed out before the save: sent with keepalive.
    setAnalystNoteText('one more');
    resetAnalystNote();
    await vi.advanceTimersByTimeAsync(0);
    expect(kept.text).toBe('one more');
    expect(flaky.mock.calls.at(-1)[1]).toMatchObject({ method: 'PUT', keepalive: true });
    expect(getAnalystNote().text).toBe('');
  });

  it('a note that expired on the Service while shown here is saved again, not shown as a conflict', async () => {
    vi.useFakeTimers();
    const { apiFetch, kept } = service({ text: 'old', version: 3 });
    let expired = true;
    const expiring = vi.fn((path, options) => {
      if (expired && options?.method === 'PUT') {
        expired = false;
        return Promise.reject(Object.assign(new Error('conflict'), { status: 409, data: { code: 'version_conflict', current: { text: '', version: 0 } } }));
      }
      if (options?.method === 'PUT') kept.version = options.body.version;
      return apiFetch(path, options);
    });
    loadAnalystNote('user:a', expiring);
    await vi.advanceTimersByTimeAsync(0);
    setAnalystNoteText('still here');
    await vi.advanceTimersByTimeAsync(1000);
    expect(expiring.mock.calls.filter(([, options]) => options?.method === 'PUT').map(([, options]) => options.body.version)).toEqual([3, 0]);
    expect(getAnalystNote()).toMatchObject({ sync: NOTE_SYNC.SAVED, text: 'still here', conflict: null });
  });

  it('clearing deletes it on the Service; an unread note cannot be typed over', async () => {
    vi.useFakeTimers();
    const { apiFetch, calls } = service({ text: 'old', version: 1 });
    loadAnalystNote('user:a', apiFetch);
    await vi.advanceTimersByTimeAsync(0);
    setAnalystNoteText('');
    flushAnalystNote();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls.at(-1)).toMatchObject({ method: 'DELETE', path: '/api/v1/me/analyst-note?version=1' });
    loadAnalystNote('user:b', () => Promise.reject(offline()));
    await vi.advanceTimersByTimeAsync(0);
    expect(getAnalystNote().sync).toBe(NOTE_SYNC.UNREAD);
    setAnalystNoteText('typed blind');
    expect(getAnalystNote().text).toBe('');
  });

  it('a Service without the routes: kept in memory only, never in browser storage (S-16, 2026-12-27)', async () => {
    loadAnalystNote('user:a', () => Promise.reject(missing()));
    await settle();
    expect(getAnalystNote().place).toBe(NOTE_PLACES.TAB);
    setAnalystNoteText('remember the account');
    expect(getAnalystNote().text).toBe('remember the account');
    expect(tabText()).toBeUndefined();
    loadAnalystNote('user:b', () => Promise.reject(missing()));
    await settle();
    expect(getAnalystNote().text).toBe('');
    // The shared auto-login account: no note on the Service either.
    loadAnalystNote('user:b', () => Promise.reject(Object.assign(new Error('no'), { status: 403, data: { code: 'note_not_available' } })));
    await settle();
    expect(getAnalystNote().place).toBe(NOTE_PLACES.TAB);
    // Text an earlier build kept in the tab is not read back.
    sessionStorage.setItem('linkx_analyst_note', JSON.stringify({ owner: 'user:a', note: { open: true, text: 'remember the account' } }));
    const { apiFetch } = service();
    loadAnalystNote('user:a', apiFetch);
    await settle();
    await settle();
    expect(getAnalystNote().text).not.toBe('remember the account');
    expect(tabText()).toBeUndefined();
    resetAnalystNote();
    expect(sessionStorage.getItem('linkx_analyst_note')).toBeNull();
  });

  it('keeps the box on screen and within its size limits', () => {
    const viewport = { width: 1000, height: 700 };
    expect(placeBox({ x: null, y: null, width: 280, height: 260 }, viewport)).toEqual({ x: 648, y: 72, width: 280, height: 260 });
    expect(placeBox({ x: 5000, y: -40, width: 50, height: 9999 }, viewport)).toEqual({ x: 800, y: 0, width: 200, height: 684 });
  });
});

describe('analyst note: why Clear is greyed (2026-12-26)', () => {
  afterEach(() => { resetAnalystNote(); sessionStorage.clear(); });

  it('says why, or nothing when Clear can be used', () => {
    const [PLACES, SYNC] = [NOTE_PLACES, NOTE_SYNC];
    expect(analystNoteClearHint({ place: PLACES.LOADING, sync: SYNC.SAVED, text: '' })).toBe('Wait until the note is loaded');
    expect(analystNoteClearHint({ place: PLACES.SERVICE, sync: SYNC.UNREAD, text: 'kept' })).toBe('Wait until the note is loaded');
    expect(analystNoteClearHint({ place: PLACES.SERVICE, sync: SYNC.CONFLICT, text: 'kept' })).toBe('Choose “This one” or “The other” first');
    expect(analystNoteClearHint({ place: PLACES.TAB, sync: SYNC.SAVED, text: '' })).toBe('Nothing to clear');
    expect(analystNoteClearHint({ place: PLACES.SERVICE, sync: SYNC.SAVED, text: 'kept' })).toBe('');
  });

  it('text kept in this tab only is known as such', () => {
    loadAnalystNote('user:a');
    expect(isAnalystNoteInTabOnly()).toBe(false);
    setAnalystNoteText('remark');
    expect(isAnalystNoteInTabOnly()).toBe(true);
  });
});
