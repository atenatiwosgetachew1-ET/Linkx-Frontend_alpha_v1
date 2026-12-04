export const appConfig = {
  // Dev server proxies /backend -> VITE_API_URL (vite.config.js) to avoid CORS.
  apiUrl: import.meta.env.DEV ? '/backend' : import.meta.env.VITE_API_URL,
  // The demo Service's sign-in screen (`?demo&signin`, dev server only).
  authDisabled: (import.meta.env.DEV && typeof window !== 'undefined' && /[?&]demo\b/.test(window.location.search) && /[?&]signin\b/.test(window.location.search)) ? false : String(import.meta.env.VITE_DISABLE_AUTH || '').toLowerCase() === 'true',
  allowedSsoOrigins: [
    ...String(import.meta.env.VITE_SSO_ALLOWED_ORIGINS || '').split(','),
    ...String(import.meta.env.VITE_HEADER_ALLOWED_ORIGINS || '').split(','),
  ].map((origin) => origin.trim()).filter(Boolean),
  // STR alerts from the parent service (analysis-results-plan Phase 4):
  // 'mock' feeds the workflow from a mock service; 'live' listens for the
  // Service's events (backend handoff H-3…H-5); anything else is off. In
  // development a switch in Reports ▸ Alert reports turns the mock on too.
  parentAlerts: String(import.meta.env.VITE_PARENT_ALERTS || (String(import.meta.env.VITE_MOCK_PARENT_ALERTS || '').toLowerCase() === 'true' ? 'mock' : '')).toLowerCase(),
  // B-69: tokens renewed from an HttpOnly cookie. Only once the Service with
  // the cookie is deployed (its answer of 2026-12-04: send nothing before).
  refreshCookie: String(import.meta.env.VITE_REFRESH_COOKIE || '').toLowerCase() === 'true',
  isDev: Boolean(import.meta.env.DEV),
};
