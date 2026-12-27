// The Analyst note on the Service (B-52, owner's decision 2026-11-27):
// one private note per user, for that user only. Built by the Service and
// answered on 2026-11-27 (live test still owed). An older deployment without
// these routes (404), or an account the Service keeps no note for (403
// note_not_available), leaves the note in this browser tab only
// (lib/analystNote.js).
//   GET    /api/v1/me/analyst-note
//          -> { text, version, updated_at, expires_at } (none: text "", version 0)
//   PUT    /api/v1/me/analyst-note { text, version }
//          -> { version, updated_at, expires_at }
//   DELETE /api/v1/me/analyst-note?version=<n>
// Refusals: 409 version_conflict { current: { text, version, updated_at } }
// (changed in another tab or computer), 400 note_too_long { limit_words },
// 403 note_not_available (an account the Service keeps no note for, such as
// the shared auto-login account).

const ROUTE = '/api/v1/me/analyst-note';
const OPTIONS = { suppressForbiddenHandler: true };

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const bodyOf = (data) => [data?.note, data?.results, data].find(isObject) || {};
const version = (value) => (Number.isInteger(value) && value >= 0 ? value : 0);
const time = (value) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : '');

// -> { text (raw, cleaned by the caller), version, updatedAt, expiresAt }
export const readNote = (data) => {
  const body = bodyOf(data);
  return {
    text: typeof body.text === 'string' ? body.text : '',
    version: version(body.version),
    updatedAt: time(body.updated_at),
    expiresAt: time(body.expires_at),
  };
};

// The Service keeps no note here: no such route (an older deployment), or
// none for this account.
export const isNoteRouteMissing = (error) => (
  ([404, 405, 501].includes(Number(error?.status)) && error?.data?.code !== 'note_not_found')
  || (Number(error?.status) === 403 && error?.data?.code === 'note_not_available')
);

// -> the note on the Service changed elsewhere ({ text, version, updatedAt }), or null.
export const noteConflictOf = (error) => (Number(error?.status) === 409 && error?.data?.code === 'version_conflict'
  ? readNote(error.data.current)
  : null);

export const fetchAnalystNote = async (apiFetch) => readNote(await apiFetch(ROUTE, OPTIONS));

const sendOptions = (keepalive) => (keepalive ? { ...OPTIONS, keepalive: true, suppressUnauthorizedHandler: true } : OPTIONS);

export const saveAnalystNote = async (apiFetch, { text, version: current }, { keepalive = false } = {}) => (
  readNote(await apiFetch(ROUTE, { ...sendOptions(keepalive), method: 'PUT', body: { text, version: version(current) } }))
);

export const deleteAnalystNote = async (apiFetch, { version: current }, { keepalive = false } = {}) => {
  await apiFetch(`${ROUTE}?version=${version(current)}`, { ...sendOptions(keepalive), method: 'DELETE' });
  return { text: '', version: 0, updatedAt: '', expiresAt: '' };
};
