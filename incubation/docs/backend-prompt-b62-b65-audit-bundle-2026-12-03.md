# B-62 to B-65, and checks for the Service: the quality audit's first survey

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Corrected by:** `backend-prompt-b62-b65-correction-2026-12-03.md` (B-62, B-65, C-1, C-2 to C-5, C-16 to C-18). Where they differ, follow the correction.

## Your role in this: an independent evaluator of the Service

Please read this section first. It sets how we ask you to work on everything below.

For this task you are not defending the Service and not selling it. You act as an **independent evaluator** of it, working with the frontend's evaluator towards one honest picture of the whole system before it is handed over. The system is a national, investigation-centred, highly confidential one: a comfortable answer that turns out wrong costs far more than an uncomfortable one that is true. A "No" or a "Partly" from you is a useful result, not a failure, and it will not be read as blame.

**How we ask you to work** (the same rules the frontend's survey followed, from ISO 19011 and ISO/IEC 25040):

1. **Evidence before opinion.** Answer each item from what the code and the running Service actually do today, not from what was intended, designed or remembered. Give the evidence with each answer: the file and line, the route and its real response, the test, or the commit. If you only believe something and have not looked, say "believed, not checked".
2. **Check it fresh.** Much of this code may be your own earlier work. Read it again as a stranger would, as written, not as meant. Where a tool or a real call can decide the answer, let it decide.
3. **Record, do not fix.** During the checks of part B, change nothing. If you find a defect, report it as found (where, what happens, what should happen, how serious). Fixes come afterwards, as their own work, when the owner has seen the finding. A defect fixed quietly during the check cannot be verified by anyone else.
4. **Say what you did not check, and why.** Every item ends as Yes, No, Partly, or **Not checked (reason)**. Silence is not a Yes.
5. **Report what you find beyond the list.** The 18 checks (C-1 to C-18) are what the frontend could think to ask from its side. If you see a weakness we did not ask about (in sign-in, permissions, data handling, audit records, secrets, deployment), add it. That is the most valuable part of an independent look.
6. **Do not adjust the question to fit the answer.** If an item is unclear or rests on a wrong assumption about the Service, say so and answer the question you think was meant, stating your reading.
7. **Be exact about "today" and "planned".** Keep three things apart: live in the deployed Service, built but not deployed, and planned. Give dates or commits.
8. **Safe handling.** Tests are read-only, or use a throwaway account and session that you sign out afterwards. No real AML records, names or account numbers in your answer; no passwords, keys or tokens, not even partly. Name a secret's place, never its value.
9. **Disagree openly.** You are the senior side on what the Service does: where our proposal is wrong, costly or unsafe, say so and give yours. The frontend follows the Service's answer. But a refusal needs its reason, so the owner can decide whether the risk is accepted.

**What we ask back, in this form:**

- For each request in part A: **Accepted / Changed / Refused**, the exact shape you will build, and whether it can ship before the handover.
- For each check in part B, one entry:
  ```
  C-<n>. Yes | No | Partly | Not checked
  Evidence: <file:line, route and response, test, or commit>
  Live / built / planned: <which, with date or commit>
  If No or Partly: what happens today, how serious (Critical/High/Medium/Low), and what you propose
  ```
- A last section, **Found beyond the list**, even if it only says "nothing found, and here is what I looked at".
- A last line: **what you did not look at**.

Your answer will be saved as it is (`service-response-…md`) and used as the evidence for the audit's checks marked [Service]. Neither side's result is a certification, and neither may be described as one.

---

## Why

The frontend had a first independent survey against its audit plan (`quality-audit-plan-2026-12-02.md`, findings F-001 to F-028). The frontend fixes its own part. Some findings can only be closed, or only be judged, with the Service: four requests (part A) and a list of checks we cannot make from the browser side (part B).

Nothing here is urgent to build before your answer. For part B we ask for your written answer, or a read-only test you run yourself; that answer is the audit's evidence. Where your answer differs from our proposal, we follow yours.

---

## Part A. Requests

### B-62. A credential to unlock, when re-authentication is on (P1)

**Today.** `POST /auth/unlock` takes `{ id, reason, session_id }` and the existing token. Your B-54 answer says the lock "is a screen lock, not a protection" until single sign-on is paired, and that `lock_requires_reauth` "is served but not enforced". Meanwhile the Configuration switch **Require re-auth after lock** promised a password. The frontend is correcting its wording now.

**Request.**
1. When `lock_requires_reauth` is true, `/auth/unlock` requires proof of the person: the password for a password sign-in (`{ …, password }`), or a fresh single sign-on step for an SSO sign-in (say which shape you prefer).
2. A wrong or missing credential: `401 { code: "reauth_failed" }`, counted against the same attempt limits as sign-in; after the limit, the session ends (`409 session_ended` as today).
3. While a session is locked, **every** route except unlock, sign-out and the lock's own status answers `423 session_locked`. Please confirm that this already holds, or list the routes that still answer.
4. The shared auto-login account: say what unlock means for it (we expect: no credential exists, so the switch does not apply, and the app says so).

**Verify.** With the switch on: lock, call any data route (423), unlock without a password (401), unlock with it (200).

**Frontend once done.** The slide is replaced by a password or SSO step when the switch is on; the switch and the manual say what is enforced.

### B-63. Reports: sort and search over the whole set, and one rule for dates (P1)

**Today.** `/api/v1/reports/*` is read 50 at a time. The frontend sorts (**Highest fraud score**, **Oldest first**) and searches only the loaded page, so a record on page 2 is not found. The frontend sends `start_date` and `end_date` as the browser's local wall-clock text with no zone, and reads `created_at` without a zone in two different ways.

**Request.**
1. A sort parameter on the report list routes, for example `sort=created_at|fraud_score` and `order=asc|desc`, applied before paging. Say where records without a score go.
2. Confirm that `q` searches the whole set (not a page), and which fields it covers.
3. The date rule, in writing: how do you read `start_date` / `end_date` without a zone, and in which zone is `created_at` (and every other time on reports, tasks and alerts) when it carries none? Our proposal: the frontend sends ISO 8601 with `Z`, and you always answer with a zone.

**Verify.** A set of more than 50 records: `sort=fraud_score&order=desc&limit=50` returns the 50 highest of all; a filter ending at a known record's time includes or excludes it as the rule says.

**Frontend once done.** Sort and search ask the Service; filters send UTC; the footer names the zone. Until then the screen says "this page".

### B-64. A record of exports (P2)

**Today.** Evidence Report PDFs, list downloads, table CSV and PDF, graph files, snaps and Copy JSON are built in the browser (B-60: the Service cannot refuse them). No record says who exported what. Moving the exports to the Service stays in the post-sale backlog.

**Request.** One small route, for example:
```
POST /api/v1/audit/exports
{ "kind": "evidence_report_pdf | reports_list_pdf | table_csv | table_pdf | graph_file | snap | copy_json | log",
  "record_id": "…" | null, "session_id": "…", "rows": 120 }
→ 201 { "id": "…", "recorded_at": "…" }
```
written to the activity log with the account and the time. Tell us the `kind` values you want. This is an audit trail of honest use, not a control; we know a modified client can skip it.

**Frontend once done.** Each export sends it (the export does not wait for the answer, and still happens if the call fails, unless you prefer it refused). The returned id can be printed in the export's footer, so a leaked file can be traced.

### B-65. The sign-in token out of the page's reach (P2, a question first)

**Today.** The bearer token is kept in `localStorage` (30 minutes, renewed by `/auth/refresh` up to 12 hours) and sent in the `Authorization` header and the socket's `auth`. Any script that runs in the page could read it, and it survives closing the browser.

**Question.** Would you offer a session in an `HttpOnly; Secure; SameSite=Strict` cookie (with a CSRF token for writes), or a cookie-only refresh so that the access token lives in memory only? Which do you prefer, and can the socket follow it? If this cannot ship before the handover, say so: the frontend then keeps today's storage, adds a sign-out signal between tabs, and the item goes to the post-sale backlog as an accepted risk for the owner to sign.

---

## Part B. Checks we ask the Service to answer

Please answer each with **Yes / No / Partly**, and the route, test or commit that shows it.

**Sign-in and sessions**
**C-1.** `/auth/auto-login`: what turns it off in a production deployment (a setting, a build)? Is there a start-up warning or refusal when it is on outside development? Which privileges does its account hold today?

**C-2.** Sign-out (`/auth/logout` with `session_id`): is the token itself revoked on the Service, or does it stay valid until it expires?

**C-3.** Sign-in attempts: the limit per account and per address, and what the answer is when it is reached.

**C-4.** Is the `/auth/idle-timeout` ceiling enforced on the Service's clock, or only by the browser's timers?

**C-5.** `/auth/refresh`: is the 12-hour maximum counted from the first sign-in, and is a refreshed token's predecessor still accepted?

**Permissions**
**C-6.** Is every privileged route refused without the privilege (not only hidden in the app)? A table of route → required privilege, from the code, would close our check S-07.

**C-7.** Does any route trust a role name, a user id or a privilege sent by the client in the body or a header?

**C-8.** Can one account read another account's sessions, tasks, analyst note, evidence or Source window data by sending its id?

**Data**
**C-9.** List routes (`/api/v1/tasks`, alerts, reports): is `count` always the total before paging? The frontend will show "latest 50 of N" from it.

**C-10.** Can a route answer `200` with a body that is not the documented shape (for example `{ success: false }`, or an empty body on a time-out)? The frontend will treat such an answer as an error, not as an empty list.

**C-11.** Text in records (names, labels, descriptions, file names): is anything escaped or stripped on the Service, or is it stored and returned as received? (The frontend escapes on its side either way; we ask in order to know what to expect.)

**C-12.** Domain profiles: the `pattern` you send for a field is run as a regular expression in the browser. Who may write it, and is its length or form limited?

**C-13.** Uploads to Source windows and rule libraries: the checks made on the Service (type by content, size, count, name), and their limits.

**C-14.** Numbers: are ids and account numbers of 16 or more digits always sent as strings?

**Records and transport**
**C-15.** Does the activity log record reads (who opened which report, evidence or graph), or only changes?

**C-16.** TLS: is there a date for HTTPS and WSS (SEC7)? Until then, are tokens and passwords crossing the network in clear in the deployment that will be handed over?

**C-17.** Response headers on the API (`X-Content-Type-Options`, `Cache-Control: no-store` on data routes, CORS allow-list): what is set today?

**C-18.** Which host serves the frontend's built files, and who owns its configuration (CSP, `frame-ancestors` for the parent app, HSTS)? If it is yours, we will send the policy we need.

## Please answer

1. For B-62 to B-65: accepted, changed or refused, with the shapes you will build and whether each can ship before the handover.
2. Part B, C-1 to C-18, item by item.
3. Anything in part B that you would rather we test ourselves, with a throwaway account you name.
