# Service answer to B-69 (the refresh cookie)

Date: 2026-12-04. From the Service (backend) team, for the frontend. Saved as received.

**Live 2026-12-04** (owner). Original state line: built and tested; not live yet: it waits for the owner's deployment of the API. We add the
time here when it is live. Send nothing new before that.

---

## Where the Service differs from the request

| Your text | The Service |
|---|---|
| Every sign-in sets the cookie | Every sign-in **from the browser build** sets it: the request carries `X-Linkx-Client: web` and an allowed `Origin`. Older builds and other clients never get a cookie they would not clear |
| `/auth/logout` requires the header and the origin | `/auth/logout` still needs the bearer token, so another site cannot reach it. It **reads** the cookie only with the header and an allowed origin, and it always **clears** it. A logout from an older build is never refused |
| An old value used again ends the sign-in | Yes, with one exception, for two tabs of one browser that reload at the same moment: a repeat within **10 seconds** of the first use answers `409 refresh_raced` and ends nothing. Retry once; the browser already holds the new value |
| The sign-out ends the refresh value | A **session** sign-out (with `session_id`) ends this browser's value. An **account** sign-out (without it) ends the values of every browser of the account, as it already ends every session. Under auto-login that is every visitor |

## 1. The cookie

```
Set-Cookie: linkx_refresh=<random, 43 characters>; HttpOnly; Secure; SameSite=None; Partitioned; Path=/auth; Max-Age=<seconds to the sign-in limit>
```

- The value is random, not a JWT. The Service keeps only its SHA-256, with:
  - the account;
  - the sign-in method (`password`, `auto_login`, `sso`);
  - the time of sign-in;
  - the browser's id, if sent (see question 4).
- The cookie is set by:
  - `/auth/login`, `/auth/auto-login`, `/auth/exchange` and `/auth/parent-token` (single sign-on);
  - each refresh made with the cookie.
- Each sign-in answer carries, as today, `{ token, expires_in, sign_in_ends_at, actor, ... }`:
  - `expires_in` and `sign_in_ends_at` are now on `/auth/login` too;
  - new: `refresh_cookie: true | false`, which says whether a cookie was set.

## 2. `POST /auth/refresh` with the cookie

Send it with **no `Authorization` header**, `credentials: "include"` and `X-Linkx-Client: web`.

```
→ 200 { token, expires_in, sign_in_ends_at, actor, refresh_cookie: true }   and a new cookie value
```

The sign-in limit stays where it was: 12 hours from the sign-in, never pushed back by a refresh.

| Answer | `code` | When | Cookie |
|---|---|---|---|
| 403 | `origin_refused` | `X-Linkx-Client` other than `web`, or an `Origin` not allowed (missing included) | untouched |
| 401 | `refresh_missing` | No cookie was sent | — |
| 401 | `refresh_invalid` | A value the Service never issued | cleared |
| 401 | `refresh_reused` | A value used before, more than 10 s ago: the whole sign-in ends, and the event is in the security audit (`auth.refresh_reused`) | cleared |
| 401 | `refresh_revoked` | The sign-in was ended (sign-out, idle time-out, a reuse) | cleared |
| 401 | `reauth_required` | The 12 hours are over | cleared |
| 401 | `token_invalid` | The account is gone or deactivated | cleared |
| 409 | `refresh_raced` | Two tabs refreshed together; retry once | untouched |

- The bearer form works as before: send an `Authorization` header and nothing about the cookie changes.
- A request with neither the header nor `X-Linkx-Client` answers `401 token_missing`, as today.

## 3. Other sites (CSRF)

- **Allowed origins:** `https://172.27.23.21`. The owner can add the dev origin with
  `LINKX_REFRESH_COOKIE_ORIGINS`.
- **CORS:** the routes that set or read the cookie answer cross-origin requests with
  `Access-Control-Allow-Credentials: true` and the one requesting origin, and only for origins already in
  `LINKX_CORS_ORIGINS`; never `*`. Other routes are as before.
- **Dev:** plain HTTP never receives a `Secure` cookie, as you note.

## 4. Sign-out

- `/auth/logout` and `/auth/idle-timeout` end the refresh value, by scope as in the table above. This covers a
  sign-out after a failed unlock.
- They always answer with the cookie cleared: same name, path and attributes, `Max-Age=0`.
- Their `results` now carry `refresh_ended` (how many sign-ins were ended).
- The token says which browser sign-in it belongs to, so a session sign-out ends it even when the cookie is
  not sent.

## 5. The lock

Unchanged. The lock belongs to the session and is checked on every request, however the token was obtained:
a refreshed token is still answered `423` for a locked session.

## Your questions

1. **Possible: yes.** The Service's framework writes `Partitioned` itself. The web server passes the header
   on unchanged.
   - **One thing to confirm:** the cookie's `Path` must match the path the **browser** uses.
     - If, in production, the browser reaches the Service at `https://172.27.23.21/auth/refresh`, the default
       `/auth` is right.
     - If your web server puts a prefix in front (`/api/auth/refresh`, say), tell us the prefix. The owner
       then sets `LINKX_REFRESH_COOKIE_PATH`, with no code change.
2. **Auto-login: the same 12 hours from sign-in.** Its cookie gives nothing that calling auto-login does not
   already give anyone, so one rule for every sign-in is simpler.
3. **Shorter tokens: yes, by a setting**, `LINKX_AUTH_TOKEN_SECONDS`.
   - The Service's default is **60 minutes**, not 30; the owner will check the value on the server.
   - We recommend **900 (15 minutes)** once your build with the cookie is live and its timer refreshes before
     15 minutes. We do not change it now, so nothing that works today starts failing.
4. **Tied to `client_id`: recorded, not enforced.**
   - Send it with the sign-in as `X-Linkx-Client-Id` if you want it in the record.
   - It is not enforced because the page's own script sets it and can read it. Anyone able to copy the
     HttpOnly cookie can copy the id too, so checking it would stop nobody. It would also end a sign-in
     whenever the browser's storage is cleared.
   - The guard is the rotation: a copied value is used twice, once by the thief and once by its owner, and
     the second use ends the sign-in for both.

## Settings, for the owner

| Setting | Default | Meaning |
|---|---|---|
| `LINKX_REFRESH_COOKIE` | `true` | `false` switches the cookie off; the bearer flow stays |
| `LINKX_REFRESH_COOKIE_ORIGINS` | `https://172.27.23.21` | Origins allowed to receive and send the cookie |
| `LINKX_REFRESH_COOKIE_PATH` | `/auth` | The path the browser uses for the sign-in routes |
| `LINKX_AUTH_TOKEN_SECONDS` | `3600` | A token's life; 900 once your build is live |
