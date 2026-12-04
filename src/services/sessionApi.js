const SESSION_STORAGE_KEY = 'session';
const CLIENT_ID_KEY = 'linkx_client_id';

// This browser's id, made once and kept (Service answer to B-54, E10): with
// it /init gives the browser its own main session back, never another
// browser's of the same account. Tabs of one browser share it, and so their
// main session. 8 to 64 characters of A-Z a-z 0-9 _ . : -
const CLIENT_ID_PATTERN = /^[A-Za-z0-9_.:-]{8,64}$/;
const makeClientId = () => {
  const bytes = new Uint8Array(16);
  try {
    crypto.getRandomValues(bytes);
  } catch {
    bytes.forEach((_value, index) => { bytes[index] = Math.floor(Math.random() * 256); });
  }
  return `b-${Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('')}`;
};
// A browser that stores nothing: this page's id.
let pageClientId = '';
export const readClientId = () => {
  try {
    const kept = localStorage.getItem(CLIENT_ID_KEY) || '';
    if (CLIENT_ID_PATTERN.test(kept)) return kept;
  } catch { /* stores nothing */ }
  if (!pageClientId) pageClientId = makeClientId();
  try {
    localStorage.setItem(CLIENT_ID_KEY, pageClientId);
  } catch { /* stores nothing */ }
  return pageClientId;
};

const isRealSessionId = (value) => {
  const normalized = String(value ?? '').trim();
  return Boolean(normalized) && !['null', 'undefined', 'nan'].includes(normalized.toLowerCase());
};

export const normalizeSessionId = (value) => (isRealSessionId(value) ? String(value).trim() : '');

const scalarOrNull = (value) => (typeof value === 'string' || typeof value === 'number' ? value : null);

export const extractMainSessionId = (data = {}) => normalizeSessionId(
  data?.results?.session_id ??
  data?.results?.sessionId ??
  data?.results?.id ??
  data?.session_id ??
  data?.sessionId ??
  data?.configurations?.session_id ??
  data?.configurations?.sessionId ??
  scalarOrNull(data?.results)
);

export const extractMainSessionConfiguration = (data = {}) => (
  data?.results?.configuration ??
  data?.results?.configurations ??
  data?.configuration ??
  data?.configurations ??
  {}
);

export const readStoredSessionId = () => normalizeSessionId(
  localStorage.getItem(SESSION_STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY)
);

// POST /init — creates or resumes the main analysis session. `socketId` lets
// the backend route socket events (logs, graph status) to this browser.
// `existingSession`: the session this page already works in. It comes before
// the stored one, which another tab may have replaced or removed meanwhile.
// -> `sent`: the id asked for; `reused`: the Service's own word on whether it
// went on with it (`results.reused_existing_session`), null when it says none.
export const initializeMainSession = async (apiFetch, { socketId = null, existingSession = '', requestOptions = {} } = {}) => {
  const sent = normalizeSessionId(existingSession) || readStoredSessionId();
  const data = await apiFetch('/init', {
    ...requestOptions,
    method: 'POST',
    body: {
      id: 'init',
      existing_session: sent || null,
      socket_id: socketId,
      client_id: readClientId(),
    },
  });
  const sessionId = extractMainSessionId(data);
  if (sessionId) {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  }
  const reusedFlag = data?.results?.reused_existing_session;
  // What became of the session asked for, when it was not continued (B-54
  // E2): { id, ended_reason, ended_at }, and what the new one has of it.
  const previous = data?.results?.previous_session;
  const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []);
  return {
    data,
    sessionId,
    sent,
    reused: typeof reusedFlag === 'boolean' ? reusedFlag : null,
    previous: previous && typeof previous === 'object'
      ? { id: normalizeSessionId(previous.id), reason: String(previous.ended_reason || ''), endedAt: previous.ended_at || null }
      : null,
    carried: list(data?.results?.carried),
    dropped: list(data?.results?.dropped),
    rotatedFrom: data?.results?.session_rotated === true ? normalizeSessionId(data?.results?.rotated_from_session) : '',
    configuration: extractMainSessionConfiguration(data),
  };
};

const extractConfigurationPayload = (data) => (
  data?.results?.configuration ??
  data?.results?.configurations ??
  data?.configuration ??
  data?.configurations ??
  data?.results ??
  {}
);

// Session-scoped configuration (also used per source window id).
export const loadSessionConfiguration = async (apiFetch, sessionId) => {
  const data = await apiFetch('/configuration', {
    method: 'POST',
    body: { id: 'load', session_id: sessionId },
  });
  return { data, configuration: extractConfigurationPayload(data) };
};

export const saveSessionConfiguration = (apiFetch, sessionId, configuration) => apiFetch('/configuration', {
  method: 'POST',
  body: { id: 'save', session_id: sessionId, configuration },
});

// Switches the session's domain pillar (production's Configuration > Domain
// switch). The backend re-projects storage targets and connection settings
// from the domain, so this is the only way to change the storage path.
export const switchSessionDomain = async (apiFetch, sessionId, domain, { signal } = {}) => {
  const data = await apiFetch('/configuration', {
    method: 'POST',
    body: { id: 'save', session_id: sessionId, domain },
    signal,
  });
  return { data, configuration: extractConfigurationPayload(data) };
};
