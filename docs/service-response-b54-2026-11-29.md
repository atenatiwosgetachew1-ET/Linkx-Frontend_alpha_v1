# Service answer to B-54: sessions and credentials that get lost

Date: 2026-11-29. From the Service (backend) team, for the frontend team.

> Frontend note: the owner deployed this on 2026-11-29; it was live on
> `http://172.27.23.95:8000` at 12:35 UTC, checked item by item. Our reply is
> `frontend-reply-b54-2026-11-29.md`.

**State of the work.** Everything marked **built** is in the Service's code and
covered by tests (57 new ones; the suites pass as before). It is
**not live yet**: it waits for the owner's go, a commit and a deployment of the
API and of the cleanup worker. Nothing below changes on
`http://172.27.23.95:8000` until then. When it is live we add the commit and the
time here.

Your measurements were right. Reading the code confirmed every one of them and
showed four causes you could not see from outside. They come first, because they
explain the owner's report better than any single item.

## The causes, in order of how much they lose

1. **One window's disconnect or close removed more than its own login.**
   `/disconnect_tool` wrote "no login" into the window's row *and into the main
   session's row*, which every window without its own login reads. It then
   queued a "window" cleanup that ignored its own target list: the cleanup
   deleted the window's dataframes, uploads, uploaded rules and stored
   configuration, and marked the window closed while it was still open on the
   screen. `/disconnect_source` queued the same cleanup. With M4 (two browsers
   holding the same `1_<main>`), one person's click did this to another.
2. **A sign-out or idle time-out ended the whole account's sessions.**
   `/auth/logout` and `/auth/idle-timeout` ended up to 50 main sessions of the
   account and queued their cleanup, which strips `tool_credentials` and the
   source connection from every row of each session. The other browsers then
   called `/init` with their stored id, got it back as
   `reused_existing_session: true`, and worked on in a session whose logins and
   windows were gone. This is "the session id is the same and the credentials
   are lost".
3. **The "saved password" mark was never true.** The answer's masking writes
   `***` into every field whose name contains "password", an empty one too. So
   `active_tool_password` was `***` in every configuration answer whatever was
   stored. `/connect_to_tool` on its side only looked at the Source session's own
   `tool_credentials`; it ignored `active_tool_password` and the account. Hence M5.
4. **The tokenless "default admin" owned nothing.** A request without a valid
   token was answered as user 1 loaded *without* its type, roles or permissions.
   Its sessions were registered with no owner, and it could not continue a
   session owned by the real admin. That is why an expired token got a new,
   empty session (M1, M2) and why permission routes answered 403.

Two smaller ones: a configuration save replaced the whole account configuration
and with it the account's Neo4j login (S5); and the idle cleanup counted only
`/init` and `/init_source` as activity (S4).

## What the frontend has to send for the fixes to work

| Call | Add | Effect |
|---|---|---|
| `POST /init` | `client_id`: an id the browser makes once and keeps (8 to 64 characters of `A-Z a-z 0-9 _ . : -`) | The browser gets its own main session back, never another browser's |
| `POST /init_source` | leave `window_id` out for a **new** window | The Service chooses the number; read `results.source_id` |
| `POST /auth/lock`, `/auth/unlock`, `/auth/logout`, `/auth/idle-timeout` | `session_id`: the main session of this browser | The call reaches that session only |
| every configuration answer | read `active_tool_password_set` | True only when a connect needs no typing |

Without these the Service behaves as before for that call (account-wide lock and
sign-out, the account's latest session, the number you send).

---

## Part 1. Measured

**M1. Confirmed, built.** A missing, unreadable, expired or revoked token is
`401 { message: "unauthorized", code }` on every route that needs a sign-in,
with `code` one of `token_missing`, `token_invalid`, `token_expired`,
`token_revoked` (a fourth code: a token ended by a sign-out). `/auth/verify`
answers the same. The default account is gone from the Service's defaults. A
development switch remains (`LINKX_ANONYMOUS_ADMIN_FALLBACK`, off): it answers a
request with **no** token as the admin account with its real permissions, and it
never replaces a token that is present and dead.

**M2. Confirmed, built.** See E2.

**M3. Confirmed.** `/init` without `existing_session` gave the account's most
recently used main session. Built: with `client_id` it gives that browser's own
(E10). The effects you list (a domain switch, a save or a rule upload reaching
the others) follow from sharing one main session and end with it.

**M4. Confirmed, built.** See E5. Round 2's 409 covered only a number under
cleanup or with a run, as you found.

**M5. Confirmed, built.** See E4 and E6. After the fix the connect you measured
(`neo4j://172.27.23.85`, user `neo4j`, no typed password) connects with the
deployment's own password, because that host is the configured one.

**M6. Confirmed.** Each session keeps its own encrypted copy of a secret, so
each has its own reference. A reference is no longer an input (E4, SEC8).

**M7. Confirmed.** An older token stays valid until its own time: tokens are not
kept on the Service, only revoked ones are. Window numbers are now 1 to 999999
(built).

**M8. Confirmed, built.** See E11.

## Part 2. Requests

**E1. Built**, as asked, plus `token_revoked`. Public routes are unchanged:
`/auth/login`, `/auth/auto-login`, `/auth/refresh` (its own check), `/db/health`,
`/metrics`.

**E2. Built.** When `existing_session` is not continued:

```json
"results": {
  "session_id": "<new>", "reused_existing_session": false, "session_rotated": false,
  "previous_session": { "id": "<asked for>", "ended_reason": "signed_out", "ended_at": "2026-11-29T11:17:49+00:00" },
  "carried": ["configuration"],
  "dropped": ["source_sessions", "source_connections", "tool_connections", "dataframes", "runs", "graphs", "uploaded_rules"],
  "configuration": { }
}
```

`ended_reason`: `signed_out`, `idle_timeout`, `idle_cleanup`, `not_owned`,
`unknown`, `rotated`. For `not_owned` and `unknown` nothing else is told and nothing is
carried. There is no `restart` reason: a restart ends no session (S1).

Two changes of behaviour to know:
- A session that ended for good is **no longer handed back**. Before, `/init`
  returned it as reused although its content was cleaned.
- An id that is not a session is no longer registered as one. Before, `/init`
  with an unknown id created a row for that id.

`session_rotated: true` means: the browser sent **no** usable
`existing_session`, and the session `/init` would have given it is older than
12 hours (`LINKX_SESSION_ROTATION_SECONDS`). It gets a new id with the old
session's configuration; `rotated_from_session` names the old one. A browser
that sends its own live session is never rotated, which is why you could not
produce it.

**E3. Stated, partly built.** The Service does not move a session's content to
another id, and we do not plan to: a Source session's id is in its graph's
labels, its files and its tasks. What happens instead:
- A live session keeps its id as long as its browser sends it. Nothing replaces it.
- When a session cannot be continued, the new one starts from the old one's
  configuration (`carried`) and the answer lists what it does not have (`dropped`).
- The Neo4j login no longer needs moving: it is kept for the account and host
  (E6), so the new session connects without typing.
- The old Source sessions do not keep working: they ended with their main
  session, and requests to them answer `409 session_ended` (E7).

**E4. Built.** `active_tool_password` is `"***"` only when `/connect_to_tool`
can connect to `active_tool_url` as `active_tool_username` in this session
without a typed password; otherwise it is `""` and
`active_tool_password_ref` is absent. Two fields are new:
`active_tool_password_set` (true or false) and `active_tool_password_source`
(`session`, `account`, `service` or null). Please use `active_tool_password_set`.

The life of a reference: it names one encrypted copy, made for one session or
one account. It does not expire and is replaced when a new password is stored.
**It is no longer an input.** `/connect_to_tool` still accepts `password_ref` so
old screens do not fail, and ignores it: with no typed password the Service
finds the saved one itself, by session, account and host. Sending
`password: ""` or `"***"` both mean "use the saved one".

**E5. Built, in our shape.**
- A **new** window: send no `window_id` (or `null`, or `"auto"`). The Service
  takes one more than the highest number ever used in that main session, so a
  number is never handed out twice. Answer:
  `results: { source_id, window_id, session_id, already_open: false, chosen_by_service: true }`.
- A window you already hold (a reload): send its number. The answer has
  `already_open: true` when it was open before the call.
- 409 `session_id_in_use` stays for a number under cleanup or with a run.

We did not make an open number answer 409: a reloaded page must be able to
attach to its own windows again, and the Service cannot tell that from a second
browser by the number alone. Choosing the number on the Service removes the
collision at its source. Random large numbers: no. They are refused now (1 to
999999), and they would not have been safe either.

`/init_source` also checks now that the main session is the caller's
(403 `session_not_owned`) and has not ended (409 `session_ended`).

**E6. Built.** Both earlier statements were half true, which was the problem.
Now:
- A typed password that the database accepts is stored for the Source session
  **and** for the account with that host and user name.
- With no typed password the Service uses, in this order: the Source session's
  own login, the account's, the deployment's own. Always only for the same host
  and the same user name.
- It is removed from the account only by a configuration reset, by a host change
  (B-46, said with `credentials_cleared`) or by an administrator. A
  configuration save no longer removes it. `/disconnect_tool` and
  `/close_source_window` remove the window's copy only.
- The success answer names where the password came from:
  `credential_source: "typed" | "session" | "account" | "service"`. When a saved
  one was tried and the connection failed, the answer has
  `code: "saved_password_not_accepted"`: ask for the password then.

The deployment's own password is used only for the deployment's own host, never
for a host a request names, and it is not copied into an account.

**E7. Built, in part.**
- The refusal: `409 { code: "session_ended", reason, session_id, ended_at }` on
  `/configuration`, `/init_source`, `/connect_to_source`, `/disconnect_source`,
  `/connect_to_tool`, `/disconnect_tool`, `/graph_link`, when the main session
  ended for good. On 409 call `/init`.
- The announcement: on the notification channel you already subscribe to, a
  notification with `code: "session_ended"` and
  `details: { session_id, reason }`, sent when a sign-out or idle time-out ends a
  session. It reaches sockets subscribed to that session.
- Not built: `source_session_closed` with `by`. The idle cleanup runs on another
  server and has no socket; for it the 409 is the signal. Say if you need the
  event for a window closed from another tab; with E5 and E10 that case should
  not arise.

**E8. Built.** `GET /session/<main id>/status`:

```json
{ "session_id": "500100", "exists": true, "owner_is_caller": true,
  "ended": false, "ended_reason": null, "ended_at": null, "locked": false,
  "source_sessions": [ { "id": "1_500100", "status": "active", "source_connected": true,
    "source_type": "broker", "dataframe_ready": true, "tool_connected": true,
    "tool_credentials": true, "tool_url": "bolt://...", "run": "live" } ] }
```

Another account's session answers like one that does not exist
(`exists: false`). `run` is `live` or `none`.

**E9. Built.** `POST /auth/refresh` with a token that is still valid answers
`{ token, expires_in, sign_in_ends_at, actor }`. Our conditions:
- A token that expired or was revoked is not renewed (401 with its code).
- A sign-in ends 12 hours after the person signed in
  (`LINKX_AUTH_MAX_SESSION_SECONDS`), whatever was renewed: then
  `401 { code: "reauth_required" }`.
- The old token stays valid until its own time, so other tabs are not cut off.

`/auth/auto-login` now also answers `expires_in`. The tie to the parent's
sign-in comes with the single sign-on work.

**E10. Built**, with your offer: `client_id` on `/init`. With it, a browser that
has no session gets the last one **it** started, or a new one; never another
browser's. Tabs of one browser share its id and so its main session, which is
what a person expects. Without `client_id` the old rule holds.

**E11. Built.** A lock made with `session_id` holds that main session and its
Source windows; no other session of the account is answered 423. A lock made
without `session_id` is a lock of the account and reaches everything, as today.
`/auth/unlock` with `session_id` releases that session's lock and says
`account_locked: true` when an account lock (from an older page) still holds;
call it without `session_id` to release that one too.

One limit, stated plainly: unlocking asks for no password until the single
sign-on is paired, so the lock is a screen lock, not a protection.

## Part 3. Suspected

**S1. Ruled out, with one finding.** The API is one process (not several
workers). Session configuration, connections and `tool_credentials` live in
Postgres (`session_configs`, one row for the main session and one per window;
secrets encrypted in `managed_secrets`), with no expiry. The API keeps a copy in
memory and reads Postgres again at most every 2 seconds; job workers read
Postgres directly. The message "Neo4j tool_credentials missing for session
1_111378" was not a lost write: the login had been removed by cause 1 or 2.
The finding: the API's copy kept a key that a cleanup had deleted in Postgres
until the next write; that only delayed the failure.

**S2. Confirmed, built.** `/auth/unlock` released every lock of the account and
could not be refused (`lock_requires_reauth` is served but not enforced; see
E11).

**S3.** A socket disconnect closes that socket's own streams. It starts no
cleanup of sessions. Two minutes after the account's **last** socket is gone,
runs without a seat are stopped (the runs, not the sessions). `/init` does not
read `socket_id` at all: there is no binding to win, lose or remove, so your
stale call did nothing. Two tabs both receive what they subscribed to.

**S4.** A main session ends by: `/auth/logout`, `/auth/idle-timeout` and the
idle cleanup (no activity for 6 hours). Deactivating an account stops its runs
and its tokens, and an administrator's cleanup empties a session; neither ends
it. There is no limit of sessions per account (the 50 was
how many a sign-out ended). A restart or a deployment ends none. Idle is counted
per session. Built: any request that names the session now counts as activity
(at most one write a minute); before, only `/init` and `/init_source` did. A run
or an open socket alone does not count.

**S5. Confirmed, built.** Three ways: a configuration save rebuilt the account
configuration from the session and dropped the account's login when the session
had none; a disconnect emptied the main session's copy; and the mark was `***`
all along (cause 3), so "stopped resolving" may never have resolved. A host
change does say `credentials_cleared`.

**S6.** No for a window that connected itself: it has its own copy. A window
that never connected reads the main session's row, and a tool host change there
clears that password (B-46).

## Part 4. Security

**SEC1. Fixed (built).** Off by default; with the switch off it is 401
everywhere. The deployment check now expects 401 from `/auth/me` without a token.

**SEC2. Not changed, on the owner's decision.** `/auth/auto-login` stays open
until the parent single sign-on is paired. Built: `LINKX_AUTO_LOGIN_ADMIN=false`
removes the route (404), so closing it is one setting. We agree it must not
exist in production.

**SEC3. Not a missing check.** `/api/v1/tasks` requires a sign-in and lists the
caller's own tasks; the default account was user 1. Closed by SEC1.

**SEC4. Partly agreed.** Built: an ownership check on the routes that lacked
one: `/connect_to_tool`, `/disconnect_tool`, `/connect_to_source`,
`/upload_batch_files`, and the main session of `/init_source` (a caller could
open a window inside another account's session and read its configuration).
Session ids now come from a secure random source and an existing id is never
handed out again. Socket subscriptions already refuse a session that is not the
caller's (`subscription_refused`). You saw no refusal for an unknown id because
you asked as the admin account, which may watch any session (see below).
Not agreed: long ids. An id is a name, not a secret; it is in graph labels, file
names, logs and task names. What protects a session is the ownership check, and
that is now on every route that takes an id.
One fact you should know: an administrator passes every ownership check by
design. While everybody signs in as the one admin account, the Service cannot
tell people apart; `client_id` separates their work, it is not a protection
between them.

**SEC5.** No limit exists, and a caller without a token can no longer create a
session.

**SEC6. Fixed (built)** by E5, E10 and the ownership checks.

**SEC7. Agreed; deployment.** The Service has an nginx gateway for TLS. Port
8000 should not be reachable from browsers. This is the owner's to schedule.

**SEC8. Confirmed and tightened (built).** A reference sent by a caller decides
nothing any more, so it is useless anywhere. It cannot be listed.
`password_required_for_new_host` is answered when something is saved for another
host; `password_required` when nothing is saved.

Found on the way and fixed: the answer for removing a protected rule returned
the session's configuration with its secrets unmasked.

## Part 5. Your changes

F1 to F10 fit. After the Service is live: F8 becomes unnecessary (a dead token
is 401, not 403); F9 can rely on `active_tool_password_set`; F10 can send
`session_id` with `/auth/lock` and lock on the Service again.

## What to check after the deployment

```
curl -s -o /dev/null -w '%{http_code}\n' $API/auth/me                      # 401
curl -s $API/auth/me -H 'Authorization: Bearer x.y.z' | jq .code           # "token_invalid"
T=$(curl -s $API/auth/auto-login | jq -r .token)
curl -s -XPOST $API/init -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"id":"init","existing_session":"12345","client_id":"check-b54-0001"}' | jq .results.previous_session
     # { "id": "12345", "ended_reason": "unknown", "ended_at": null }
# /init_source without window_id twice -> two different source_id
# /configuration load -> active_tool_password_set true, and /connect_to_tool with password "" connects
```
