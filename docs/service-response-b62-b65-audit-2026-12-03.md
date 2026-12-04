# Service answer to B-62 to B-65 and the checks C-1 to C-18 (with the same-day correction)

Date: 2026-12-03. From the Service (backend), as an independent evaluator, for the frontend (incubation).
Answers `backend-prompt-b62-b65-audit-bundle-2026-12-03.md` as changed by its correction of the same day.

**This is not a certification and may not be described as one.**

## How this was done

- **Code read:** `service_factory/services/linkx-api/src` at commit `a724539` (HEAD of `main`). File and line
  numbers below are in that tree. Read in full: `main.py`, `auth/routes.py`, `auth/repository.py`,
  `auth/tokens.py`, `auth/decorators.py`, `io_sockets.py`, `api/reports_api.py`, `api/report_records.py`,
  `api/tasks_api.py`, `api/analyst_note_api.py`, `api/launch_api.py`, `api/system_api.py`, `api/me_api.py`,
  `security/endpoint_policy.py`. Read in part: the rest named in the evidence lines.
- **Live, read-only, without any token:** `https://172.27.23.21`, 2026-12-03 07:31 to 07:40 UTC, from the
  development host. Status codes and headers only; no record content was read or kept.
- **Tests run locally:** sessions, permissions, external access, user administration, analyst note:
  169 passed, 12 skipped.
- **Nothing was changed** in the code, the configuration or the deployment.
- **What my probes left behind:** five failed `auth.login` audit rows for the made-up name
  `audit-throwaway-nouser` and two `429` answers; one `/auth/auto-login` call whose token was discarded
  unread. No account, session or record was created.
- **Deployed version:** not known for certain. The B-61 route answers `401` (not `404`) on the deployed
  Service, so it is at or near `a724539`. *Believed, not checked on node-19.*
- "Follows from the owner's decision (2026-12-03)" marks a condition that comes from auto-login, the
  iframe or the missing single sign-on. It is reported, not proposed for change.

---

## Part A. Requests

### B-62. A credential to unlock (as corrected)

- **Will `/auth/unlock` be able to require single sign-on once it is paired?** Yes. The unlock route already
  keeps each person's parent sign-in (`auth/routes.py:483`, `790`), so a fresh single sign-on step can be asked
  there. Nothing is built.
- **`lock_requires_reauth` today:** served, default **true** (`auth/routes.py:192`), and not enforced: unlock
  takes `{ id, reason, session_id }` and the token only (`auth/routes.py:410-439`). Live.

**Point 3: which routes answer `423` while a session is locked.** Not all. Evidence: `main.py:366-425`
(the lists) and `main.py:464-508` (the check). Live in code; not tested live.

The lock is looked up for **the session the request names** (`session_id`, `source_id`, `run_id`,
`window_id`, `existing_session`; `main.py:428-455`), or for a lock on the whole account. So:

| Group | Answer while that session is locked |
|---|---|
| `/configuration`, `/account/configuration`, `/init`, `/init_source`, `/connect_to_source`, `/disconnect_source`, `/connect_to_tool`, `/disconnect_tool`, `/close_source_window`, `/graph_link`, `/get_graph`, `/workspace/layout`, `/auth/preferences`, `PATCH /auth/session-policy`, `/auth/launch/redeem`, `/admin/audit/cleanup`, everything under `/api/` and `/auth/admin/` | `423` **only when the request names the locked session**, or the account itself is locked. A request that names no session (report lists, tasks, alerts, evidence versions, a graph asked by `task_id` or by a report's trace id, user administration) **is answered**. |
| `/auth/lock`, `/auth/unlock`, `/auth/logout`, `/auth/idle-timeout`, `/auth/login`, `/auth/me`, `/auth/verify`, `GET /auth/session-policy`, `/db/health` | Answered (exempt on purpose). |
| `/api/link_analysis/*`, `/api/rules*` | Answered (exempt on purpose: the external callers). |
| **Not in any list, so never `423`:** `/jobs/<id>`, `/jobs/<id>/cancel`, `/session/<id>/status`, `/upload_batch_files`, `/live_batch_files` (search, dataframe, start and stop of an analysis), `/rule-thresholds*`, `/domain-config*`, `/domains*`, `/rule-sets`, `/config/score-lineage*`, `/configuration/export/encrypted`, `/configuration/import/encrypted`, `/configuration/lxac/verify`, `/account/configuration/reset`, `/admin/cleanup/session`, `/auth/refresh`, `/auth/auto-login`, `/ai/*`, `/metrics` | Answered. |
| **Sockets** | Not checked against the lock at all: an open log or graph-status stream goes on while locked (`io_sockets.py:172-192`, `230-257`). |

How serious: Medium today (the lock is a screen lock); High once it is meant to protect. Proposal, for when
the owner orders it: the lock checked for the whole account's requests with a short exempt list, and for
sockets.

### B-63. Reports: sort, search, dates. **Accepted, with one change.** Not built.

**What happens today** (`api/reports_api.py:51-112`, `batch_manager/utils/reports_utils.py:19-82`):

- Order is always `created_at DESC`. No sort parameter is read.
- `q` **does search the whole set**: it is applied before the page is cut (`reports_utils.py:64-70`).
  - It matches the record's whole stored `payload` as text, keys and values, case-insensitive.
  - It does **not** look at the `id`, `status` or `external_reference_id` columns, nor at the alert fields
    merged in afterwards for parent alerts.
  - `%` and `_` in the text act as wildcards. There is no index: each search reads every record of the type.
- **`start_date` and `end_date` are not read at all** on `/api/v1/reports/*` (`reports_api.py:53-63`). The
  date filter the frontend sends is ignored without an error. Severity: **Medium** (a filter that silently
  does nothing).
- `created_at` and `updated_at` on reports are `TIMESTAMPTZ` and are answered with an offset
  (`report_records.py:105-106`, migration `005_report_pipeline.sql:12-13`). The same holds for every time
  column of tasks (`manual_tasks.py:56-65`, `155-161`). Which offset (`+00:00` or `+03:00`) depends on the
  database session; *believed `+00:00`, not checked on node-20.*
- Times **inside `payload`** are written by the workers and the parent as they had them. *Not checked;*
  some may carry no zone.

**The shape the Service proposes:**

```
GET /api/v1/reports/<kind>?sort=created_at|fraud_score&order=asc|desc
                           &start_date=<ISO 8601 with Z or offset>&end_date=<same>
                           &limit=1..200&offset=…
```

- Default `sort=created_at&order=desc`. Applied before paging.
- Records without a score come **last in both orders**. Ties: newest first, then `id`.
- `start_date` is included, `end_date` is excluded, both compared with `created_at`.
- **The change:** a date without a zone is **refused** (`400 invalid_date`), not guessed. A plain day
  `YYYY-MM-DD` is read in the reporting zone already used by B-50 (`Africa/Addis_Ababa`,
  `manual_tasks.py:294`), and the answer names it: `"time_zone": "Africa/Addis_Ababa"`.
- Every time the Service answers on reports, tasks and alerts carries an offset. Times inside `payload` are
  left as stored and must not be used for filtering.
- `limit` gets a ceiling of 200 (today it has none, see X-9), and `count` stays the total when the page is
  empty (see C-9).

Can ship before the handover: yes, it is small.

### B-64. A record of exports. **Accepted.** Not built.

```
POST /api/v1/audit/exports
{ "kind": "evidence_report_pdf | reports_list_pdf | table_csv | table_pdf | graph_file | snap | copy_json | log",
  "record_id": "…" | null, "session_id": "…" | null, "client_id": "…" | null, "rows": 120 | null }
→ 201 { "id": "<uuid>", "recorded_at": "<ISO 8601 with offset>" }
```

- Any signed-in person. Written to `security_audit_events` as `export.recorded`, with the account, the
  time, the address and the browser, so it shows in the activity log.
- The `kind` list above is taken as sent. An unknown `kind` or field is refused with `400`.
- The export does **not** wait for the answer and is not refused when the call fails: agreed.
- `id` is the audit row's id and can be printed in the export's footer.
- **Follows from the owner's decision (2026-12-03):** every export is recorded against the shared account
  `admin`. `client_id`, `session_id`, address and browser are the only things that tell visitors apart, and
  the browser chooses the first two.
- Already recorded today: the encrypted configuration export (`config.export.encrypted`,
  `main.py:3444-3452`).

Can ship before the handover: yes.

### B-65. The token out of the page's reach (as corrected)

**Not possible today.**

- A cookie session does not work inside the parent's iframe, as your correction says. The Service has no
  cookie sign-in today: the token is read only from `Authorization` (`auth/decorators.py:37`) and from the
  socket's `auth` (`io_sockets.py:175`).
- Any other place a page can use a token from (memory, `sessionStorage`) is still within reach of a script
  running in that page. Keeping it in memory only would end its life with the tab; it does not hide it.
- **Follows from the owner's decision (2026-12-03):** while `/auth/auto-login` is open, a script in the
  page, or anyone who reaches the address, gets a new administrator token with one call. Hiding the stored
  one would protect nothing until single sign-on.
- Facts for the owner's record:
  - Token lifetime in code is 3600 s unless `LINKX_AUTH_TOKEN_SECONDS` says otherwise (`auth/tokens.py:17`).
    Your text says 30 minutes: *the deployed value was not checked.*
  - The correction says HTTPS is not in place. **The deployed address does answer over HTTPS** (see C-16);
    its certificate is the problem.

---

## Part B. Checks

```
C-1. (as reworded)
```
- **Privileges of the auto-login account.** The route hands out the user `admin`, or user id 1
  (`auth/routes.py:572-588`), with whatever roles that row holds in the database. With the role `admin`
  that is 22 privileges (`auth/repository.py:53-76`): `config:read`, `config:write`, `source:create`,
  `source:connect`, `source:disconnect`, `graph:create`, `graph:read`, `graph:link`, `batch:upload`,
  `batch:query`, `analysis:run`, `reports:read`, `users:manage`, `session:create`, `session:read`,
  `tasks:read_all`, `alerts:read_all`, `alerts:feedback`, `evidence:create`, `columns:override`,
  `mapping:override`, `evidence:edit`. Not `domains:manage` (superuser only). *The role stored on node-20
  was not checked.*
- **Live:** `GET https://172.27.23.21/auth/auto-login` → `200`, 2026-12-03, no credentials.
- **Can one visitor be told from another? Partly.**
  - Kept: the browser's `client_id` on its main session (`auth/repository.py:365`); the address and
    browser text on each audit row (`auth/routes.py:93-97`); `session_id` on the audit rows that concern a
    session.
  - Not kept: the token's id is written only when a token is revoked. **Issuing a token through auto-login
    writes no audit row at all** (`auth/routes.py:572-588`).
  - The address comes from the `X-Forwarded-For` header, first value. Through the proxy as configured in
    the repository (`deploy/nginx/linkx-api-server.conf:23`) a client can put any text there first. So the
    address in the log is what the client said, not proof.
  - What the activity log shows: actor `user`, id of `admin`, username where the route gives one. Every
    visitor reads as the same account.
  - **Follows from the owner's decision (2026-12-03).**
- **What turns it off later:** the setting `LINKX_AUTO_LOGIN_ADMIN=false` in the API's `.env` on node-19 and
  a restart; the route then answers `404` (`auth/routes.py:568-577`). When the setting is absent the route
  is **on**. A second, separate switch, `LINKX_ANONYMOUS_ADMIN_FALLBACK` (`auth/decorators.py:19-30`), is
  off on the deployed Service: a request with no token gets `401 token_missing` (live).

```
C-2. Partly
Evidence: auth/routes.py:110-132, 449-515; auth/tokens.py:137-157; tests/test_b54_sessions.py:57-62
Live / built / planned: live (code); the revocation itself not tested live
```
- The token **sent with the sign-out** is revoked on the Service and refused on its next use
  (`401 token_revoked`). If the revocation list cannot be read, tokens are refused, not accepted.
- What stays valid until its own expiry:
  - every **earlier token of the same sign-in** that `/auth/refresh` replaced (`auth/routes.py:602`);
  - tokens held by other browsers;
  - **open sockets**: the token is checked when the socket connects and never again
    (`io_sockets.py:172-192`).
- A sign-out of one session (`session_id` sent) still revokes the token. Tabs that share it through
  `localStorage` then get `401 token_revoked`.
- Auto-login account: the same, and the next call to `/auth/auto-login` gives a new token. *Follows from
  the owner's decision.*
- Severity: Medium. Proposal: revoke by sign-in (one id carried through refreshes) and close the
  account's sockets on sign-out.

```
C-3. Partly
Evidence: auth/routes.py:57-83, 626-647; live: five 401 then 429
Live / built / planned: live
```
- **Per address:** 5 calls to `/auth/login` in 60 s, then `429 { message: "rate_limited", retry_after }`
  with `Retry-After`. Settings `LINKX_LOGIN_RATE_LIMIT`, `LINKX_LOGIN_RATE_WINDOW_SECONDS`.
- **Per account: none.** No lock-out after wrong passwords.
- Weaknesses:
  - The count is of all calls, right passwords too.
  - It is keyed on the connection's address (`auth/routes.py:68`). Behind the proxy that is the proxy's
    address, so **all people share one count**: five wrong tries by anyone stop password sign-in for
    everyone for a minute. *Believed from the code; one address cannot prove it.*
  - It is kept in the process's memory: a restart clears it.
- Auto-login account: `/auth/auto-login` has no limit and no password. *Follows from the owner's decision.*
- Severity: Medium (High once people sign in with passwords). Proposal: count per account and per real
  client address, wrong tries only.

```
C-4. No
Evidence: auth/routes.py:518-565 (a route the browser calls); 595-623 (refresh asks nothing about activity)
Live / built / planned: live
```
- Only the browser's timers. Nothing on the Service ends a token or a session for inactivity. A browser
  that never calls `/auth/idle-timeout` keeps working until the token expires, and can renew it.
- The per-person times are checked against the organisation's numbers when saved
  (`api/me_api.py:135-161`), but they are numbers the browser applies.
- The Service's own clocks: the token's expiry, the 12-hour sign-in (C-5), and the maintenance cleanup of
  sessions nobody uses (*not read in detail*).
- The same for both kinds of sign-in.
- Severity: Medium. Proposal: the Service notes the last request of each sign-in and refuses a token idle
  for longer than `max_idle_timeout_ms`.

```
C-5. Yes (12 hours from the first sign-in); the predecessor is still accepted
Evidence: auth/tokens.py:95-114; auth/routes.py:591-623
Live / built / planned: live (code); not tested live
```
- `auth_time` is carried through each refresh. After 12 hours (`LINKX_AUTH_MAX_SESSION_SECONDS`) the answer
  is `401 reauth_required`.
- The replaced token stays valid until its own expiry, on purpose (other tabs). So the real maximum is
  12 hours plus one token lifetime.
- An expired or revoked token cannot be renewed. Limit: 240 calls a minute per address.
- Auto-login account: a new sign-in is one call, so the 12 hours end nothing. *Follows from the owner's
  decision.*

```
C-6. Partly
Evidence: the table below, from the decorators and the first lines of each route
Live / built / planned: live
```
Privileges are checked on the Service for every route in the table; the account and its privileges are read
from the database on every request (`auth/decorators.py:33-59`, `auth/repository.py:1355-1391`).
"Own session" means the ownership check of C-8.

| Route | Required |
|---|---|
| `/auth/admin/*` (users, service accounts, permissions, grants, domains of a user, security audit) | `users:manage` (`auth/routes.py:1000-1362`) |
| `PATCH /auth/session-policy` | `config:write` + own session |
| `GET /auth/session-policy`, `/auth/lock`, `/auth/unlock`, `/auth/logout`, `/auth/idle-timeout`, `/auth/me`, `/auth/preferences`, `/api/v1/me*`, `/api/v1/me/analyst-note` | signed in (a person, for the personal ones) |
| `/auth/launch/redeem` | a person; `POST /api/v1/launch-tickets`: a service account with `launch:issue` |
| `/jobs/<id>`, `/jobs/<id>/cancel` | `session:read` + own session |
| `/admin/audit/cleanup`, `/admin/cleanup/session` | `users:manage` |
| `GET /rule-thresholds`, `GET /domain-config`, `GET /domains`, `GET /rule-sets`, `GET /config/score-lineage`, `GET /api/rules/template` | `config:read` |
| `POST /rule-thresholds`, `/rule-thresholds/history`, `POST /domain-config` (not presentation), `/domain-config/history`, `/domain-config/reset`, `/config/score-lineage` (write, history) | `users:manage` |
| `POST /domain-config`, section presentation | `config:write` |
| `POST /domains`, `/domains/<id>/profile*`, `/activate`, `/deactivate` | `domains:manage` |
| `/configuration` load | `config:read` |
| `/configuration` save, reset | `config:write` (own domain and own columns: `config:read` + `analysis:run`; columns also `columns:override`); secrets, entity lists, rules, active rule: `users:manage` |
| `/configuration/export/encrypted`, `/import/encrypted` | `config:write` + own session |
| `/account/configuration` | a person; other keys than domain and columns: `users:manage` |
| `/init`, `/session/<id>/status`, `/workspace/layout` | signed in + own session |
| `/init_source` | `source:create`; `/connect_to_source`: `source:connect`; `/disconnect_source`, `/close_source_window`: `source:disconnect` |
| `/connect_to_tool`, `/disconnect_tool` | `graph:create` |
| `/upload_batch_files` | `batch:upload` |
| `/live_batch_files` | search `batch:query`; create_DF `batch:upload` (+ `mapping:override` for a mapping); stream, end_session, preview `analysis:run` |
| `/graph_link` | `graph:link`; `/get_graph`: `graph:read`, and a report privilege for a report's graph |
| `GET /api/v1/reports/parent` | `reports:read` (others' alerts: `alerts:read_all`) |
| `GET /api/v1/reports/xvigilance` | `reports:read` or `reports:read_system` |
| `GET /api/v1/reports/evidence`, `…/versions` | `reports:read` or `reports:read_evidence` |
| `POST /api/v1/reports/evidence` | `evidence:create`; `POST …/versions`: `evidence:edit` and `reports:read` |
| `POST /api/v1/reports/parent/<id>/analysis` | signed in (*checks inside not read*); `…/feedback`: `alerts:feedback` |
| `/api/v1/reports/xvigilance/rewind`, `/state` | `users:manage` |
| `/api/v1/tasks*` | signed in, own tasks (`tasks:read_all` for all); seats: `analysis:run` |
| `/api/v1/system/external-access` | read: `config:write` or `users:manage`; change: both |
| `/api/v1/parent/alerts/*` | a service account with `alerts:ingest` |
| `/ai/*` | the `ai:*` privileges |

**Where it is not refused, or is too wide** (details under "Found beyond the list"):
- `GET /api/v1/reports/xvigilance/health`: **no token needed** (X-1, live).
- `/api/STR_link_analysis`, `/api/ML_link_analysis`, `/api/RULE_link_analysis` and its aliases: no token;
  an API key only if one is configured (X-2).
- `POST /api/v1/reports/import-parent`: writes a record with a read privilege (X-3).
- `/configuration/lxac/verify`: signed in only (reads nothing).

```
C-7. Partly
Evidence: auth/decorators.py:33-59; auth/routes.py:884-916; api/ML_link_analysis.py:144-151
Live / built / planned: live
```
- For people and service accounts: no. The account is the token's subject, read from the database on each
  request; no role, user id or privilege from the body or a header is believed.
- Exceptions:
  - The parent's **legacy shared-secret sign-in** takes the username and the roles from the body
    (`auth/routes.py:884-916`). It works only when `LINKX_ENABLE_LEGACY_PARENT_TOKEN` is on. *Not checked on
    node-19.*
  - The parent's signed token decides the person's role (by design).
  - `X-Forwarded-For` is believed for the address in the audit (C-1).
  - The three analysis routes of X-2 take `frontend_session_id` from the body and send their result events
    to that session's listeners. *Believed, not traced to the end.*

```
C-8. Partly
Evidence: auth/repository.py:1653-1693; api/tasks_api.py:26-32; api/analyst_note_api.py; main.py:3748-3758
Live / built / planned: live (code); not tested live with two accounts
```
- **Sessions and Source windows:** refused for another account on the routes of the table, on the sockets
  (`io_sockets.py:70-80`) and for log files (`io_sockets.py:82-93`). Another account's session answers the
  status route as if it did not exist.
- **Tasks:** own only, or `tasks:read_all`; another's answers `404`.
- **Analyst note:** no id is taken; it is the token's account. Not kept for a shared account.
- **Evidence: shared on purpose.** Anyone with `reports:read` or `reports:read_evidence` reads every
  evidence record, its versions and its graph. Saving evidence is for one's own run only
  (`analyst_evidence.py:128-160`).
- Where one account does reach another's:
  - **`users:manage` opens every session** (`auth/repository.py:1656`). The auto-login account holds it, so
    today no session is private. *Follows from the owner's decision.*
  - A job that has no session can be read, with its payload, by anyone with `session:read`
    (`main.py:1036-1038`). X-10.
  - A session row without an owner is taken by the first account that names it
    (`auth/repository.py:1553-1562`, `main.py:4541`). Low.

```
C-9. Partly
Evidence: reports_utils.py:23, 75-82; manual_tasks.py:266-290; api/tasks_api.py:83-86
Live / built / planned: live
```
- `count` is the total before paging, for reports, alerts (the same route) and tasks.
- **Except:** when the page asked for is empty (an `offset` past the end), `count` is `0`, not the total.
- Tasks: `limit` 1 to 200. Reports: `limit` has no ceiling, and a `limit` that is not a number answers
  `500` (X-9).
- "Latest 50 of N" from `count` is right for the first page. Severity: Low.

```
C-10. Yes, it can
Evidence: lines below
Live / built / planned: live
```
- `200` with a failure in the body:
  - `/connect_to_source` → `{ status: "error" | "warning" | "Warning" }` (`main.py:3854-3883`);
  - `/connect_to_tool`, `/disconnect_tool` → `{ status: "error" }` (`main.py:4295-4300`, `4342`);
  - `/get_graph` → `{ results: "", message: "failed!" }` (`main.py:5176`);
  - `/configuration` with an invalid rule file → `{ message: "failed!" }` (`main.py:3087`).
  - The Source routes also carry `success` and `code` (`source_contract.py:82-100`); read those.
- List shapes differ: reports `{ data, limit, offset, count }`, tasks `{ data, count }`.
- Errors are not one shape: reports answer `500 { error: "<text>" }`; an unknown route answers `404` as
  **HTML** (live); a time-out or a stopped API is answered by the proxy, in HTML. *The proxy's answers were
  not provoked.*
- An empty `200` body: not found in the code.
- Treating such an answer as an error is right.

```
C-11. Stored and returned as received; nothing is escaped
Evidence: security/payload_validation.py:45-66; analyst_note.py:82-85
Live / built / planned: live
```
- Routes with a schema: text is trimmed, control characters are refused, 4096 characters at most
  (256 for keys). Nothing is HTML-escaped or stripped.
- File names: reduced to safe characters (`secure_filename`).
- Analyst note: control characters other than line break and tab removed.
- Routes without a schema (report import, the parent's alert intake, domain presentation) keep what they
  are sent, within their own checks. *Those checks were not all read.*
- Expect raw text everywhere; escape on your side.

```
C-12. Yes: nobody can write it
Evidence: domain_profiles.py:21-44, 244
Live / built / planned: live
```
- The `pattern` of each field is a constant in the Service's code. No route takes a pattern; a field that
  is not in the editable list is refused.
- All are anchored and made of plain character classes; lengths are limited apart from the pattern
  (64 to 257 characters).

```
C-13. Partly
Evidence: security/payload_validation.py:91-125; main.py:130, 4410-4449, 2949-2965
Live / built / planned: live
```
- **Source windows** (`/upload_batch_files`): extensions `csv`, `json`, `parquet`, `xlsx`; at most 25 files;
  50 MB in all; the request at most 100 MB (`LINKX_MAX_UPLOAD_BYTES`); the name made safe, at most
  255 characters; the session must be the caller's.
- **Rules and configuration** (`/configuration`): extensions `json`, `lxac`; at most 5 files; 50 MB in all.
  A rule file is checked against the rule format and reserved names, and needs `users:manage`. A rule
  becomes data, not code (`batch_manager/processing/rules_compiler.py:9-43`).
- **Not done:** the type is judged by the **extension only**, never by content; no per-file limit below
  the total; no scan; an `xlsx` or `parquet` is opened by the workers as it is.
- The upload answer returns the file's full path on the server (`main.py:4443-4447`). Low.
- Severity: Medium. Proposal: check the first bytes against the extension, and a row and size limit when
  the file is opened.

```
C-14. Partly
Evidence: api/report_records.py:79-106; manual_tasks.py:161-163
Live / built / planned: live
```
- The Service's own ids are strings: report ids, task ids, trace ids, job ids, session and source ids,
  `user_id` on tasks.
- **Account numbers and other values from the data are sent as the source gave them.** No rule in the code
  turns a long number into a string. If a source column holds account numbers as numbers, they arrive as
  JSON numbers, in report payloads, table rows and graph nodes.
- Severity: Medium (a 16-digit number is silently changed by a browser). Proposal: the Service sends the
  identifier fields of each domain as strings. *No stored record was read to see how many are affected.*

```
C-15. Partly
Evidence: api/reports_api.py:37-49, 101; api/analyst_note_api.py:26-36; api/launch_api.py
Live / built / planned: live
```
- **Recorded reads:** each report list call (kind, filters and the search text); reading the analyst note;
  the encrypted configuration export; redeeming a launch ticket; the AI routes.
- **Not recorded:** opening a graph (`/get_graph`), an evidence's versions, a task, the task list, a search
  in a Source window, the session status, log streams.
- There is no "open one report" route: the list returns each record whole. So the Service cannot say
  **which** report a person opened, only that they listed.
- Changes are recorded widely (users, grants, configuration, domains, rules, sessions policy, tasks,
  evidence, external access).
- About the log itself: see X-12.

```
C-16. Partly
Evidence: live, 2026-12-03 07:31 UTC
Live / built / planned: live
```
- `https://172.27.23.21` answers over **TLS 1.3**; plain `http://` is redirected to it. Older TLS (1.0, 1.1)
  did not connect. Sockets on this address go through the same TLS.
- **The certificate is self-signed and expired on 2026-08-02** (issued 2026-07-03, name `172.27.23.21`).
  A browser must be told to trust it, so nobody can tell the real server from one in the middle.
- No `Strict-Transport-Security` header.
- The incubation address `http://172.27.23.21:7153` did not answer from here. *Not checked.* If it is used
  over plain HTTP, tokens cross in clear there.
- Traffic between the API, the workers, the database and the sources: *not checked.*
- A date for SEC7: none known to the Service.
- Severity: High. Proposal for the owner: a certificate from the organisation's own authority, then HSTS.

```
C-17. Partly
Evidence: main.py:117-124, 194-223; live headers
Live / built / planned: live
```
On API answers today (live):
- `X-Content-Type-Options: nosniff` (sent twice: by the API and by the proxy).
- `Referrer-Policy`: sent twice with two values, `no-referrer` (API) and `strict-origin-when-cross-origin`
  (proxy).
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- `Content-Security-Policy: default-src 'self'; frame-ancestors 'self' https://172.27.23.107`. **The parent
  address is allowed; the iframe is not affected.** No `X-Frame-Options`.
- **`Cache-Control: no-store` only on `/auth/*`** (`main.py:220-222`). Data routes send none.
- **CORS:** an allow-list (`LINKX_CORS_ORIGINS`); the API refuses to start without one. Allowed today
  (live): `https://172.27.23.21`, `https://172.27.23.107`, **`http://localhost:7153`**. Not allowed:
  `http://172.27.23.21:7153`, other origins. No credentials mode.
- `Server: nginx/1.24.0 (Ubuntu)` names the version.
- Severity: Low to Medium. Proposals: `no-store` on data routes; drop `localhost` from the production
  list (X-13); one value per header.

```
C-18. Not checked (the host's configuration is not in this repository)
Evidence: live headers of https://172.27.23.21/linkxDS2026/
Live / built / planned: live
```
- The frontend's files are served by the nginx on `172.27.23.21`, under `/linkxDS2026/`; the same nginx
  passes the API routes on. Its configuration is not in the Service's repository (the template here has no
  TLS and no such path), so the Service's code does not own it. **Who administers it is for the owner to
  name.**
- On the frontend's page today: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`. **No `Content-Security-Policy`, no `frame-ancestors`,
  no `X-Frame-Options`, no HSTS, no `Cache-Control`.** So the page can be framed by any site, the parent
  included.
- Nothing was changed. Any framing rule added later must name `https://172.27.23.107`.

---

## Found beyond the list

| # | What | Evidence | State | Severity |
|---|---|---|---|---|
| X-1 | `GET /api/v1/reports/xvigilance/health` needs no token. It answers the monitoring checkpoint and the recent runs with their error texts. | `api/reports_api.py:309-366`; live `200` without a token | live | Medium |
| X-2 | The STR, ML and rule-engine analysis routes ask for an API key **only if one is set**; with none set they are open to anyone and start analyses. The key is compared with `!=`. They are not in the B-61 switch's list as answered in B-61. | `api/STR_link_analysis.py:339-345`, `api/ML_link_analysis.py:158-164`, `api/rule_engine_analysis.py:160-166` | live in code; **whether the keys are set on node-19 was not checked** | High if unset |
| X-3 | `POST /api/v1/reports/import-parent` creates a parent-alert report with only `reports:read`. Any analyst can add a made-up alert report. `bind-workspace` only writes an audit row. | `api/reports_api.py:148-182` | live | Medium |
| X-4 | A socket is checked when it connects and never again: it outlives sign-out, the token's expiry, a deactivated account and the lock. | `io_sockets.py:172-192` | live | Medium |
| X-5 | Sign-in limit shared by everyone behind the proxy; the audit's address can be set by the client. | C-1, C-3 | live (believed) | Medium |
| X-6 | Expired self-signed certificate; no HSTS. | C-16 | live | High |
| X-7 | The API is started as `python main.py`, which runs the development web server (`allow_unsafe_werkzeug=True`), not gunicorn. | `main.py:5179-5181`, `deploy/systemd/linkx-api.service` | *believed for node-19, not checked* | Medium |
| X-8 | Some `500` answers carry the internal error text (database and driver messages). | `api/reports_api.py:112, 167, 282, 307, 366`; `main.py:1456, 2285, 5119` | live | Low to Medium |
| X-9 | Report lists: `limit` has no ceiling (one call can return every record with its payload); a non-number answers `500`. `min_fraud_score` fails with `500` if any record's score is not a number (*believed*). | `api/reports_api.py:53-59`; `reports_utils.py:40-45` | live | Medium |
| X-10 | A job without a session (the risk-scoring ones) can be read with its payload by any account with `session:read`, Viewers included. | `main.py:1030-1038`; `api/link_analysis_legacy_api.py:38-46` | live (believed, not tested) | Medium |
| X-11 | Through auto-login any visitor is an administrator: user administration, the external-access switch, `xvigilance/rewind` (deletes run records, clears monitoring graph data, moves the queue position), `/admin/cleanup/session`. | `api/reports_api.py:235-282`; `main.py:1096-1155` | live | **Follows from the owner's decision (2026-12-03)** |
| X-12 | The audit log: a plain table with no retention rule and no protection against change by the API's own database account; a failed audit write is swallowed and the action goes on; the search text of report lists is kept in it (it can hold names and account numbers). | `auth/repository.py:283-299, 1729-1773`; `auth/routes.py:100-107`; `api/reports_api.py:101` | live | Medium |
| X-13 | Production allows the origin `http://localhost:7153`: a page served on an analyst's own machine at that port may call the API. | live | live | Low to Medium |
| X-14 | `/api/link_analysis/analyze` imports a module that does not exist (`auth.context`), so a person's or service's token is never accepted there; only the API key works. | `api/unified_link_analysis_api.py:88-95` | live | Low (a defect, not an opening) |
| X-15 | The rules catalogue accepts the API key in the address (`?api_key=`), where proxies and logs keep it; with no key configured it is open. Deployed: answers `401`. | `api/rules_catalog_api.py:51-110` | live | Low |
| X-16 | Connecting a source refuses loopback and link-local addresses but allows any other internal address unless `LINKX_ALLOWED_CONNECT_HOSTS` is set. | `main.py:519-534` | *setting not checked on node-19* | Low to Medium |
| X-17 | Defaults written in the code: a fallback graph-database password and a broker address for the monitoring reset; a system service account with a fixed secret hash (*believed unusable for sign-in, not tested*). Values are not repeated here. | `api/reports_api.py:186-193, 215`; `auth/repository.py:550-575` | live | Low |
| X-18 | Passwords: 1 rule (length, no spaces); no lock-out; unknown and known names answer the same `401` but not in the same time. | `auth/user_admin.py:49-53`; `auth/repository.py:945-952` | live | Low today |
| X-19 | Idle and lock times can be set up to 7 days with `config:write`. | `auth/routes.py:209-214` | live | Low |

Looked at and found sound: rule uploads become data, not code; stored secrets are encrypted and masked in
answers, and a stored secret is not sent to a new host (`security/endpoint_policy.py`); tokens are compared
in constant time and checked for issuer, audience, expiry and revocation; account and privileges are
re-read on every request; the API refuses to start without a CORS list and a real signing secret
(`main.py:117-129`); log files are bound to the session by name and path.

---

## 3. What we would rather you test yourselves

With a throwaway Viewer and a throwaway Analyst account (to be made by the owner; none exists that the
Service can name), signed out afterwards:

1. C-8: the Viewer asks for the Analyst's session status, task, job and graph by id.
2. B-62 point 3: lock a session, then call a report list and `/jobs/<id>`; note which answer.
3. C-2: sign out, then use the token of before the last refresh, and watch an open socket.
4. C-9: a report list with an `offset` past the end; read `count`.

To settle what I could not see, on node-19 (names only, no values):
`sudo grep -c -E '^(LINKX_PUBLIC_API_KEY|LINKX_ML_SERVICE_API_KEY|LINKX_RULE_ENGINE_API_KEY|LINKX_ENABLE_LEGACY_PARENT_TOKEN|LINKX_ALLOWED_CONNECT_HOSTS|LINKX_AUTH_TOKEN_SECONDS|LINKX_AUTO_LOGIN_ADMIN)=' /opt/linkx-backend-api/.env`
and `systemctl cat linkx-api | grep ExecStart`.

---

**What I did not look at:** the workers and the maintenance service (only single functions); the parent
alert, feedback, evidence-version, launch-ticket and analyst-evidence modules beyond their routes; the AI
routes beyond their first lines; the encrypted configuration format (`security/lxac.py`); the queries sent to
the sources and the graph database (injection was not tested); the legacy tree at the repository's root; the
dependencies for known weaknesses; the database's own accounts, backups and network rules; node-19, node-20
and node-21 themselves (no shell there); the configuration of the nginx on `172.27.23.21`; the incubation
address; anything that needed a signed-in call on the deployed Service; and any stored record.
