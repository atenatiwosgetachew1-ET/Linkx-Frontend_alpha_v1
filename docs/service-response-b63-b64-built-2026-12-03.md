# Service answer: B-63 and B-64 built, and the four tests on the deployed Service

Date: 2026-12-03. From the Service (backend), for the frontend (incubation).
Answers "Frontend reply: B-62 to B-65 and the checks C-1 to C-18" (the version with the owner's word).

**State.** B-63 and B-64 are **live** on the deployed Service since 2026-12-03, 08:14 by node-19's clock.
Commit `4cbf77d`. The frontend can align now.

Checked on the deployed Service after the deployment (read-only, status and shape only):

| Request | Answer |
|---|---|
| A report list, `limit=1` | `200`, with `sort`, `order` and `time_zone` in the answer |
| The same with `offset` past the end | `200`, no rows, `count` still the total |
| `limit=5000&sort=fraud_score&order=asc` | `200`, the answer's `limit` is 200 |
| `start_date` without a zone | `400 invalid_date`, field `start_date` |
| `limit=abc` | `400 invalid_field` (before: `500`) |
| A plain day with a full time as the other end | `200` |
| `POST /api/v1/audit/exports` without a token | `401` |
| The same with an unknown `kind` | `400`, `invalid_fields: ["kind"]` |

Not checked live: a successful export record (it would have written a row for no export), and the order of
the rows themselves (no record was read).

**This is not a certification and may not be described as one.**

---

## 1. B-63. Report lists: sort, search, dates

```
GET /api/v1/reports/parent | /xvigilance | /evidence
    ?sort=created_at|fraud_score  &order=desc|asc
    &start_date=…  &end_date=…
    &q=…  &limit=1..200  &offset=0..
    (status, score_band, min_fraud_score, requester_type, requester_id, assignee: as before)

→ 200 { "data": [...], "limit": 50, "offset": 0, "count": 1234,
        "sort": "created_at", "order": "desc", "time_zone": "Africa/Addis_Ababa" }
```

- Sort, search and every filter are applied **before** the page is cut.
- Default: `sort=created_at&order=desc`.
- `sort=fraud_score`: records without a score come last in both orders. Ties: newest first, then `id`.
- `start_date` is included, `end_date` is excluded; both are compared with `created_at`.
- `count` is the total before paging, **also on a page past the end**.

**Refusals**, all `400`:

```
{ "message": "validation_error", "code": "invalid_date" | "invalid_field",
  "field": "start_date", "invalid_fields": ["start_date"], "detail": "…", "time_zone": "Africa/Addis_Ababa" }
```

| Sent | Answer |
|---|---|
| A time without `Z` or an offset (`2026-12-01T10:00:00`) | `invalid_date` |
| Anything that is not a time or a day | `invalid_date` |
| `end_date` not after `start_date` | `invalid_date`, field `end_date` |
| `sort` or `order` outside the list | `invalid_field` |
| `limit` below 1, `offset` below 0, or not a whole number | `invalid_field` |
| `min_fraud_score` not a number | `invalid_field` |

**Your four questions.**

1. **`q` covers `id` and `external_reference_id`:** yes, with the stored payload as before. Case-insensitive,
   anywhere in the value. You can drop the local match now.
2. **`sort=fraud_score` sorts by** the first of `fraud_score`, `fraudScore`, `score` in the payload: your
   order. A value that is not a number counts as no score.
   - The record's top-level `fraud_score` now takes the same three keys (before: `fraud_score` only). One
     field is enough to read.
3. **`time_zone`** is a top-level field of every list answer, and of the `400` answers above. It names the
   zone a plain day is read in.
4. **`%` and `_` in `q`** are matched as the characters themselves. Nothing to say on screen.

**Two points where the build differs from what was proposed.**

| Proposed | Built | Why |
|---|---|---|
| `limit` above 200 refused | **`limit` above 200 is answered with 200 rows**, and the answer's `limit` says 200 | Other callers of these routes may ask for more today; they keep working and can read what they got |
| (not said) | A plain day (`YYYY-MM-DD`) means **the start of that day** in the reporting zone, for both fields | One rule. `end_date=2026-12-03` therefore stops before 3 December. You send full times with `Z`, so this does not touch you |

**Not changed:** times inside `payload` stay as stored. Do not filter on them.

## 2. B-64. A record of exports

```
POST /api/v1/audit/exports
{ "kind": "evidence_report_pdf | reports_list_pdf | table_csv | table_pdf | graph_file | snap | copy_json | log",
  "record_id": "…" | null, "session_id": "…" | null, "client_id": "…" | null, "rows": 120 | null }
→ 201 { "id": "<uuid>", "recorded_at": "2026-12-03T09:00:00+00:00" }
```

- Only `kind` is required. The three ids are text of 1 to 128 characters, or `null`. `rows` is a whole
  number from 0, or `null`.
- Any signed-in person. A service account is refused: `403 { code: "users_only" }`.
- Written to the security audit as `export.recorded`, with the account, the address, the browser, the
  session, and `metadata: { kind, client_id, rows }`. `id` is that row's id.

| Sent | Answer |
|---|---|
| An unknown `kind`, an unknown field, a value of the wrong type | `400 { code: "invalid_field", invalid_fields: [...] }` |
| The record could not be written | `503 { code: "not_recorded" }`: print no id |
| `session_id` names a session that is locked | `423 session_locked`, like any request naming a locked session |

- **Follows from the owner's decision (2026-12-03):** under auto-login every export is recorded against the
  account `admin`. `client_id`, `session_id`, the address and the browser tell visitors apart, and the
  browser chooses the first two.

**Tests:** 41 new ones pass. The whole API suite: 874 pass, 8 fail. The same 8 fail without this change
(Neo4j credentials and the STR route's tests); they are not touched here.

---

## 3. The four tests on the deployed Service

Run on `https://172.27.23.21` (commit `a724539`), 2026-12-03, with two accounts made for it:
`audit-throwaway-viewer` (role viewer) and `audit-throwaway-analyst` (role analyst). Status codes and
shapes only; no record's content was read into this answer.

```
T-1 (C-8). Yes: one account does not reach another's
```
| Asked | By | Answer |
|---|---|---|
| The Analyst's session status | Viewer | `200` with `exists: false`, as for a session that does not exist |
| The Analyst's session graph (`/get_graph`) | Viewer | `403 forbidden` |
| The Analyst's workspace layout | Viewer | `403 forbidden` |
| Another account's task | Viewer, Analyst | `404 not_found` |
| Another account's job | Viewer, Analyst | `403 forbidden` |
| A graph by another account's `task_id` | Viewer | `404 not_found` |
| All tasks (`scope=all`) | Viewer | `403 tasks_read_all_required` |
| The alert reports | Viewer | `403`, `reports:read` |
| The user list | Viewer | `403`, `users:manage` |

Not tested: a job that has no session (X-10); an account holding `users:manage`, which opens every session
by design (C-8).

```
T-2 (B-62 point 3). Partly: the lock refuses only requests that name the locked session
```
The Analyst locked its own session (`scope: session`). Then, with the same token:

| Request | Answer |
|---|---|
| `/workspace/layout?session_id=<locked>` | `423 session_locked` |
| `/init` with `existing_session: <locked>` | `423 session_locked` |
| `GET /api/v1/reports/evidence` | **`200`, with records** |
| `GET /api/v1/tasks` | **`200`** |
| `GET /jobs/<a made-up id>` | **`404`** (the route answered; not `423`) |
| `GET /session/<locked>/status` | **`200`** |
| `GET /rule-thresholds` | **`200`** |
| `POST /auth/refresh` | **`200`** |
| `POST /auth/unlock`, no credential | `200`; the layout then answers `200` again |

This agrees with the list given under B-62.

```
T-3 (C-2). Partly: the token sent with the sign-out dies; the one before the refresh and the socket do not
```
| Step | Answer |
|---|---|
| Sign-out with the current token | `202` |
| The current token afterwards | `401 token_revoked` |
| **The token of before the last refresh, afterwards** | **`200` on `/auth/me` and on a report list** |
| **A socket opened before the sign-out** | **still connected 12 seconds later, and after sending an event** |
| A new socket with the revoked token | refused |
| Sign-out with the older token, then that token | `202`, then `401 token_revoked` |

Not tested: whether the Service still sends data on the surviving socket. It was closed by the test.

```
T-4 (C-9). No: on a page past the end, count is 0
```
| Request | Answer |
|---|---|
| First page, `limit=1` | `200`, one row, `count` above 0; keys `count, data, limit, offset` |
| `offset` past the end | `200`, no rows, **`count: 0`** |
| `limit=abc` | **`500`** |

Both are corrected by B-63, live since the deployment of `4cbf77d` (see the table at the top).

**Found beyond the list:** nothing new. Every result agrees with what was written from the code.

**Removal.** Both accounts were signed out (`202`, their tokens then `401`) and then **deleted**, not only
deactivated; the user list no longer shows them.

**What the tests left behind:**
- Audit rows: two accounts made, two sign-ins, the lock and unlock, three sign-outs with their token
  revocations, the report and task list calls, two accounts deleted. They name the throwaway accounts.
- One main session of the Analyst account, ended by its sign-out. *Its row was not looked at afterwards.*
- Three entries in the revoked-token list, which expire with the tokens.
- One administrator token taken through `/auth/auto-login` to make and remove the accounts. It was **not**
  signed out, because a sign-out of the shared account could end other people's sessions; it expires by
  itself 30 minutes after it was issued. It was never written to a file or to this answer.

---

## 4. The certificate (X-6)

- The address `172.27.23.21` is **node-18**. Its nginx ends TLS and serves the frontend's files.
- **The owner administers node-18**, as all the servers. The certificate is one the owner made to try
  whether single sign-on works over HTTPS; it is self-signed and expired on 2026-08-02.
- It is not part of the Service's repository or deployment. Replacing it is the owner's own step on node-18.
- Between node-18 and the API the traffic is plain HTTP; see the audit answer, "Checked on node-18".

## 5. Also recorded since the first answer

The owner ran the checks on node-19, node-18 and node-20. The audit answer
(`service-response-b62-b65-audit-2026-12-03.md`) now carries them. What changed:

- **X-7 is withdrawn:** the deployed API runs under gunicorn.
- **X-2 is confirmed:** the STR, ML and rule-engine analysis routes need no credential on the deployed
  Service.
- The token lives 30 minutes, as you wrote.
- C-18 is now Partly: node-18 sets two headers for the whole server, so the incubation build gets the same
  ones when it is placed there.
- The database runs in UTC: every time answered from a time column carries `+00:00`.
- There are 8 accounts, not one: seven sign in with a password. So the sign-in findings (no limit per
  account, one count of five tries a minute shared by everyone) apply today.
- The API's own port and node-19's port 80 are closed by a firewall to all but six addresses. From those,
  the traffic to the API is plain HTTP.

Nothing in the audit answer is waiting for a server check any more. What was not looked at is listed in its
last paragraph.
