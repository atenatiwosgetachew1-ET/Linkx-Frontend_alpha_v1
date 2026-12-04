# B-69. The sign-in token out of browser storage: a refresh cookie the page cannot read

From the Linkx frontend, 2026-12-04. Replaces B-65's question with a request (owner, 2026-12-04: "this is a security issue we can not negotiate, implement it from both sides"). Linkx is a standalone service; single sign-on with the parent comes later, and uses the same mechanism.

## Why

Until now the frontend kept the bearer token in `localStorage`. Any script running on the Linkx page, for example through an injected script or a compromised library, could read it and use it elsewhere until it expired (quality audit F-008).

**The frontend's part, built 2026-12-04:**
- The token is kept in the page's memory only and is never written to browser storage. What earlier builds stored is erased on load.
- Open tabs pass it to each other directly, so tabs stay aligned as the owner chose.
- A reload with no other tab open signs in again: by auto-login for the default account, or through the sign-in page for a person's own account.

What is still missing is a way to get a new token after a reload without anything readable by script. That is an `HttpOnly` cookie, and only the Service can set it.

## Asked

1. **A refresh cookie on every sign-in.** `/auth/auto-login`, `/auth/login`, `/auth/exchange` (single sign-on, later) and each refresh also set:

   ```
   Set-Cookie: linkx_refresh=<opaque random value>; HttpOnly; Secure; SameSite=None; Partitioned; Path=/auth; Max-Age=<sign-in limit>
   ```

   - The value is random and not a JWT. The Service keeps only a hash of it, tied to the account, the `client_id` (B-54 E10) and the sign-in method.
   - `SameSite=None; Secure; Partitioned`: Linkx runs inside the parent's iframe, which is a different site, so a `Lax` or `Strict` cookie would never be sent. `Partitioned` (CHIPS) keeps the cookie to the pair "parent site + Linkx", so it cannot be used from any other site that frames or links to Linkx.
   - `Max-Age`: the sign-in limit. For a person's own sign-in that is 12 hours from the sign-in (B-54); for auto-login, your choice.
   - The token in the response body stays as today: `{ token, expires_in, sign_in_ends_at, actor }`.

2. **`POST /auth/refresh` accepts the cookie instead of a bearer token.**
   - With no `Authorization` header, it reads `linkx_refresh` and answers as today with a new token.
   - It **rotates** the cookie (a new value each time). An old value used again ends the whole sign-in: `401 { code: "refresh_reused" }`.
   - The 12-hour limit stays (`401 reauth_required`).
   - The form with a bearer token keeps working while both builds exist.

3. **Guarding against other sites (CSRF).** A route that reads the cookie (`/auth/refresh`, `/auth/logout`) requires:
   - the header `X-Linkx-Client: web`;
   - an `Origin` in the allowed list: the Linkx origin `https://172.27.23.21`, and the dev origin while developing.

   Anything else gets `403 { code: "origin_refused" }`. In production Linkx calls the Service on its own origin through the web server, so no CORS change is needed there. For the dev origin: `Access-Control-Allow-Credentials: true`, with that one origin named, never `*`.

4. **Signing out ends the cookie.**
   - `/auth/logout`, the idle time-out and the session-scoped sign-outs (B-54) revoke the refresh value.
   - They clear the cookie: same name, path and attributes (including `Partitioned`), `Max-Age=0`.

5. **The lock is not undone by a refresh.** A token got through the cookie for a locked session is still answered `423` for that session, as today (B-62).

6. **Shorter tokens.** With the refresh cookie in place, could the token last 10 to 15 minutes instead of 30? A stolen in-memory token is then worth less.

## Not asked

- **Auto-login stays as it is** (owner's rule: Linkx is entered from the parent's iframe with no sign-in page until single sign-on). Note for the owner: an open auto-login route is the largest exposure that remains, because anyone who can reach the host gets the default account. It closes with single sign-on, which uses this same cookie.
- The socket still sends the token in its handshake, taken from memory. Nothing changes there.

## Questions

1. Are the cookie attributes above possible behind the current web server? `Partitioned` needs a recent framework, or the header written by hand.
2. How long should the auto-login refresh value live?
3. Can the token be 10 to 15 minutes long (item 6)?
4. Should the refresh value be tied to the `client_id`, so a value copied to another browser is refused?

## Browsers

- **Chrome and Edge 114 and later:** send partitioned cookies in the iframe.
- **Firefox:** partitions third-party cookies by default.
- **Safari:** may refuse cookies inside a third-party iframe altogether.
- **The dev server:** plain HTTP, so it cannot get a `Secure` cookie.

Wherever the cookie is not sent, the frontend falls back to what it does now: memory only, a new sign-in after a reload. Nothing breaks.

## The frontend, once you answer

- On a reload with no other tab open, it calls `POST /auth/refresh` with `credentials: "include"` and `X-Linkx-Client: web`, before auto-login or the sign-in page. A person's own sign-in then survives a reload.
- On sign-out it relies on the Service clearing the cookie.
- The demo Service learns the same routes.
- Nothing is sent before you say the cookie is live.
