import { describe, expect, it } from 'vitest';

import { ssoFailureText } from './ssoErrors.js';

// Coverage D gap 5 (2026-12-26): no raw Service text on the sign-in page.
describe('single sign-on failures in the app’s words', () => {
  it.each([
    [{ status: 503, data: { code: 'parent_oauth_disabled' } }, 'Single sign-on is not switched on in the Service yet.'],
    [{ status: 401, data: { message: 'invalid_grant: PKCE mismatch' }, message: 'invalid_grant: PKCE mismatch' }, 'Single sign-on was refused. Sign in again.'],
    [{ status: 500, message: 'Auth request failed with status 500' }, 'Single sign-on failed. Try again, or sign in with your username and password.'],
    [new TypeError('Failed to fetch'), 'Single sign-on failed. Try again, or sign in with your username and password.'],
    [{ status: 403, data: { code: 'users_only' } }, 'Only a person signed in to Linkx can do that, not a service account.'],
  ])('%#', (error, said) => {
    expect(ssoFailureText(error)).toBe(said);
  });
});
