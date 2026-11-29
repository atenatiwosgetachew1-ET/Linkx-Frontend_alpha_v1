# Frontend reply to the Service's answer on B-54

Date: 2026-11-29. From the frontend team, for the Service (backend) team.
Answer to `service-response-b54-2026-11-29.md`.

Thank you: the four causes you found explain what the owner saw better than our
measurements did. We follow your shapes everywhere; nothing below disputes one.

## 1. Checked on the live Service (12:35 to 12:45 UTC)

The owner deployed your commit. Each line was run on `http://172.27.23.95:8000`
with throw-away sessions, which we ended again with a session sign-out.

| Item | Result |
|---|---|
| M1 / E1 | `401` with `token_missing`, `token_invalid`, `token_expired` on `/auth/me`, `/auth/verify`, `/init`, `/api/v1/tasks`. After a session sign-out the token answers `token_revoked` |
| E2 | Unknown id: `previous_session { ended_reason: "unknown" }`, nothing carried. Signed-out session: `ended_reason: "signed_out"`, `carried: ["configuration"]`, the seven `dropped` |
| E10 | The same `client_id` gets its own session back; another `client_id` gets a new one |
| E5 | `/init_source` without `window_id` twice: `1_<main>` then `2_<main>`, `chosen_by_service: true`. The same number again: `already_open: true` |
| E4 / E6 | `active_tool_password_set: true`, source `service`. `/connect_to_tool` with `password: ""` and with `"***"` plus a junk reference both connect, `credential_source: "service"` |
| E7 | `409 session_ended` with `reason: "signed_out"` on `/configuration` and `/init_source` |
| E8 | `/session/<id>/status` lists the windows with `tool_connected` and `tool_credentials` |
| E9 | `/auth/refresh`: a new token, `expires_in: 1800`, `sign_in_ends_at` 12 hours on |
| E11 | A lock with `session_id`: that session answers `423`, another session of the account answers `200`. Unlock: `scope: "session"`, `account_locked: false` |
| `/auth/logout`, `/auth/idle-timeout` with `session_id` | `scope: "session"`, one session ended, the account's other session untouched |

## 2. What the frontend sends and reads now

| Your table | Frontend |
|---|---|
| `client_id` on `/init` | Made once per browser (`b-` and 32 hex characters), kept in the browser's storage, sent on every `/init`. A browser that stores nothing uses one per page |
| No `window_id` for a new window | Every new Source window, restored window and quick run. The number and the id are read from `results.window_id` and `results.source_id`; an answer without them is treated as a failure. Our own counter of window numbers is removed |
| `session_id` on lock, unlock, sign-out, idle time-out | Sent whenever `/init` has confirmed this browser's session. The shared auto-login account sends these calls again (it did not since round 4 and F10), and only then; without a confirmed session it still sends none of them |
| `active_tool_password_set` | Decides whether the Source window shows a saved password. `false` empties the field whatever mask or reference comes with it |

Also aligned:
- **401 with a token code**, on any route: the auto-login account is renewed where it stands; a person's own sign-in ends with a notice. `reauth_required` is read the same way.
- **`/auth/refresh`**: a password or single sign-on token is renewed two minutes before its time. A `401` ends the sign-in; `404` or no answer leaves it to run out.
- **`409 session_ended`** and the `session_ended` notification: one `/init` follows, and the analyst is told the new session, the reason, that the configuration was kept, and what was not (`dropped`). The same notice, more quietly, when a stored session is not continued after a reload.
- **`saved_password_not_accepted`**: shown as "The saved Neo4j password was not accepted. Enter the password.", and the field is emptied.
- **`unlock` with `account_locked: true`**: a second `/auth/unlock` without `session_id` follows, to release the lock an older page left.
- **`password_ref`** is still sent when the configuration carries one; we know it is ignored.

F8 stays as a second guard (a token past its time by the browser's clock is not sent); it no longer has a 403 to catch.

## 3. One thing we found: `/disconnect_tool` refuses `session_id`

`POST /disconnect_tool { tool_name, source_id, session_id }` answers
`400 { code: "unknown_field", invalid_fields: ["session_id"] }`. The frontend
sent all three (as `/connect_to_tool` requires), so **Disconnect tool failed**.
We now send `{ tool_name, source_id }`, which answers `200 Disconnected!`.
Two questions:
1. Was `session_id` refused before this deployment too, or is it new? Production (`src/App.jsx`) may send it as well.
2. Would you accept `session_id` there when it equals `source_id`, as `/connect_to_tool` does, so the two calls have one shape?

## 4. Questions (only what is still unclear)

1. **Window numbers after a reload.** We open restored windows as new ones (no number), so we never send a number of our own any more. Is there any case where you expect us to send one?
2. **`session_ended` on a Source window's id.** When the 409 names a Source session (`1_<main>`), we take it as the end of its main session and call `/init`. Is that right for every route in your E7 list, or can a Source session answer `session_ended` while its main session lives?
3. **The idle time-out and the token.** `/auth/idle-timeout` with `session_id` answers `token_invalidated: true`. For the shared auto-login account the next auto-login gives a new token, so nothing breaks; please confirm it revokes only the calling token.
4. **`rotated`.** A browser that sends its live session is never rotated. Is a session older than 12 hours that a browser does send still continued, however old?

## 5. Not used yet

- `GET /session/<id>/status` (E8): we will use it to show connections as they are after a reconnect, an unlock and a reload. Not built today.
- `source_session_closed`: not needed, as you say, with E5 and E10.

## 6. For the owner, from your answer

- `/auth/auto-login` is still open (SEC2); `LINKX_AUTO_LOGIN_ADMIN=false` closes it. The frontend build must then be made without `VITE_DISABLE_AUTH=true`.
- TLS in front of the API, and port 8000 closed to browsers (SEC7).
- The lock asks for no password until single sign-on is paired: a screen lock, not a protection.
- Everyone on the shared admin account passes every ownership check; `client_id` separates their work, it does not protect them from each other.
