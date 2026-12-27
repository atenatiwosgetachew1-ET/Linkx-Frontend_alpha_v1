# Request to the Service: the Source window, things to confirm and four requests (2026-12-24)

> **Status: answered 2026-12-27** in `service-response-source-window-2026-12-24.md`; frontend aligned the same day (see B-73 and B-74 to B-77 in `backend-requests.md`). Sent 2026-12-27 (owner). Owner, 2026-12-25: the Service is asked only at the end of the window-by-window work, or sooner when its help is needed to go on. Until then every concern about the Service found in any window is added here (questions as S-n, requests as B-n, each with the date and the window it came from). Send the whole file once.

**From:** the Linkx frontend. **For:** the Service (backend) team or agent.
**Why:** the Source window and its manual were reviewed line by line on 2026-12-24. The frontend follows the Service's answers; where the answers are missing or the code is unclear, the frontend cannot be sure it shows the user the truth. This document asks for answers, and for proof the frontend can check itself.

## How to answer (please follow this, so the frontend can verify)

Write one file, `docs/service-response-source-window-2026-12-24.md` (or send it back as text), with one section per item below (S-1, S-2, …). For each item give:

1. **Answer:** what the Service does today, in plain words. Say "built", "not built" or "partly".
2. **Where:** the code that does it (file and line, and the commit).
3. **Proof:** a request and the Service's real answer, copied as they are (`curl` or similar), made with **invented data only**: a demo session, invented account numbers, no real AML records or customer names. Remove tokens and passwords from what you copy.
4. **Tests:** the test that covers it (name and file), and its result.
5. **Live:** whether this is deployed where the frontend runs (yes / no / date).
6. **For a request (B-n):** what you built, the exact answer shape (field names and types, error codes and their HTTP status), and anything the frontend must change.

At the end, add a short **check list** the frontend can run against the live Service to see each answer for itself: the order of calls, with what to send and what to expect.

If an item is wrong (the frontend misunderstood), say so and explain; that is a useful answer too.

## Questions (S-1 to S-16)

### S-1. Which privilege makes a dataframe (B-73)
Your audit (`service-response-b62-b65-audit-2026-12-03.md`, the `/live_batch_files` row) says `create_DF` needs `batch:upload` (and `mapping:override` for a mapping). The frontend asks for `batch:query` on every Source path and adds `batch:upload` only for uploaded files.
- Is `batch:upload` required for every `create_DF` (storage, search, broker and live), or only when the input was uploaded?
- What does the refusal look like (status, `code`, `permission`)?
- Proof: an account with `source:create`, `source:connect`, `analysis:run`, `batch:query` and **no** `batch:upload` makes a dataframe from storage, or is refused.

### S-2. A domain switch and a Source session that is already connected
`POST /configuration { id: "save", session_id, domain }` switches the session's domain. The Configuration window then says "Storage targets and connection settings re-projected".
- After the switch, does an **open** Source session's connection (storage, broker) change on the Service, or does it stay on the old domain's address and path until the window disconnects?
- A Source window that holds a dataframe now keeps its connection and does not reconnect (owner, 2026-12-24). If the analyst then **searches** or makes a **new dataframe** in that window before reconnecting, which domain's path and configuration does the Service use?
- Is a dataframe dropped on the Service when its Source session disconnects or reconnects?
- Proof: connect a demo Source session, make a dataframe, switch the domain, then call `search`, `create_DF` and `stream` and show the answers.

### S-3. The answer to a domain switch
- Does a successful switch always answer with the configuration and its `active_domain` set to the new domain? (The frontend currently assumes the requested domain when `active_domain` is missing.)
- Can a switch be refused with HTTP 200? If yes, what marks it as refused?
- Proof: a successful switch, an unknown domain and a domain not granted to the caller.

### S-4. A batch run whose dataframe was made under another domain
Your answer of 2026-11-25 (Q1, Q19): the dataframe is kept across a switch and a `stream` is refused with `409 configuration_changed` (with `dataframe_domain` and `domain`). The frontend blocks such a run and labels the dataframe.
- Is this still how it works?
- Is a **live (real-time)** dataframe kept or dropped by a domain switch?

### S-5. Upload limits
The frontend allows 25 files, 50 MB each and 50 MB in all, and refuses other file types before sending.
- Are these the Service's limits too? What are its refusals (status, `code`) for too many files, a file too large, the total too large, and a type it does not take?

### S-6. A finished run's graph after its window closes
Your answer R2-3 / B-37: a finished run's graph is kept and opened by `task_id`.
- For how long is it kept, and can an account **without** `evidence:create` still open it from Tasks after closing the Source window?
- Proof: finish a demo run, close its window (`/close_source_window`), then `/get_graph` by `task_id` as that account.

### S-7. Smaller points
- Storage search sometimes answers "Result out of bound!". What does it mean, and can it carry a `code` the frontend can word?
- ClickHouse without a date: the manual says the tables are read "up to your domain's row limit". What is that limit and where is it set?
- Is there any route that lists the messages of a connected broker (for a "Broker messages" table)? If not, say so.

### S-8. Large dataframes fail or come out short (2026-12-25, Source window)
The owner sees dataframes from large inputs sometimes fail with an error, or come out with fewer rows than expected, apparently from a timeout.
What the frontend knows:
- `POST /live_batch_files { id: "create_DF" }` has **no time limit in the browser**. When the Service queues it (`{ results: { accepted: true, job_id } }`), the frontend asks `/jobs/<id>` every 2 s for up to **15 minutes**, and gives up after 3 failed asks in a row (no answer, 5xx, 408, 425 or 429).
- The web server in front of the Service (nginx on the frontend host, `location /` → the Service) sets no `proxy_read_timeout`, so it uses nginx's **60 seconds**. A `create_DF` the Service answers directly (not queued) and that takes longer than 60 s ends in **504 Gateway Timeout**, even if the Service finishes it.
Please answer:
- Is `create_DF` always queued, or answered directly for some inputs (which)? How long does it take for, say, 1, 5 and 20 million rows?
- Does the Service cap a dataframe's rows (a limit, a sample, a ClickHouse `max_result_rows`, "Result out of bound!", a memory guard)? If so, does the answer say so (for example `truncated: true`, `row_limit`)? The frontend would show it.
- Can the `/jobs/<id>` asks fail while a large dataframe is being made (the Service busy), and for how long?
- Proof: make dataframes of growing size with invented data and copy the answers, with their times.

**What the frontend saw (2026-12-25, web server logs on the frontend host):** every `POST /live_batch_files` there was answered `202` (queued) and then polled, so the web server's 60-second limit does not apply to `create_DF` and no dataframe request timed out there. The only upstream timeout logged was one `POST /init`. The large-dataframe failures the owner saw were through the dev server, whose output was not kept, so their exact error is not known yet.

**Suggested handling (frontend proposal, for the Service to confirm or correct).** The aim is to handle large dataframes without loading the Service more and without weakening security:
1. **Say when rows are cut (Service).** If the Service caps or samples rows, add `truncated: true`, `row_limit` and `source_rows` to the `create_DF` answer. The frontend then shows "18,400 of 2,000,000 rows (limit of the Service)" instead of a silent short dataframe. The limit itself stays on the Service, which protects it.
2. **Progress on the job (Service).** `/jobs/<id>` could report `rows_read` and a `phase` (reading, building, saving). The frontend shows progress, and the analyst does not take a long build for a hang. No new route is needed.
3. **Ask less often on long jobs (frontend, once agreed).** Today the frontend asks `/jobs/<id>` every 2 seconds. It would go to every 5 seconds after the first minute, and then to every 10 seconds, so a busy Service gets fewer requests. If the Service sends `Retry-After`, the frontend follows it.
4. **Busy is not failed (frontend, once agreed).** Today three failed asks in a row (no answer, 5xx, 408, 425 or 429) end the wait, though the job goes on. The proposal is to keep asking while the Service is busy, for up to 60 seconds of failures with the slower pace. A refusal (401, 403, 404, 409) still ends it at once, so nothing is weakened.
5. **Cancel what is given up (frontend).** When the frontend stops waiting (its 15-minute limit, or the window is closed), it sends `POST /jobs/<id>/cancel`, so the Service does not build a dataframe nobody will use. Please confirm that cancel stops a `create_DF` job and frees its memory. Logs show `409` answers to `/jobs/<id>/cancel`: what do they mean (already finished?).
6. **A clear limit (Service).** The Service says what size it accepts: rows, bytes or time. A request above it is refused early with a code such as `dataframe_too_large` and the limit, instead of failing late. The frontend shows that reason.
7. **No change to the web server is needed** for `create_DF` while it stays queued. Longer proxy timeouts would only keep connections open longer, so the frontend does not propose them.

### S-9. Tasks: statuses, kept graphs and the task list (2026-12-25, Tasks window)
From the Tasks window inventory (`manual/coverage/tasks.md` part C). Please answer:
- **The full list of task statuses and lifecycles** the Service can send. The frontend knows queued, running, completed, failed and terminated (status), and active, expires_soon, expired and archived (lifecycle). Any other status (for example "lost") is shown today as **Completed**, which may be wrong. What does each extra one mean, and can a run in it still be going?
- **`has_graph` on a saved evidence.** When `POST /api/v1/reports/evidence` answers without `has_graph`, the frontend cannot tell whether the graph was kept, so it keeps the run's session held. Can the answer always carry `has_graph` (true or false)?
- **Kept sessions on reload, sign-out or tab close.** The frontend releases every kept session then (the graph goes with it). Does the Service keep a completed run's graph by `task_id` regardless (B-37, 24 hours), so that Show graph still works after a reload? If yes, the frontend can stop warning about it.
- **The task list beyond 50.** `GET /api/v1/tasks` takes `limit` and `offset`. Is `total` always sent, and is ordering stable (newest first) so pages do not shift while runs start? The frontend may add "Load older tasks".
- **`POST /api/v1/tasks/<id>/reconfirm`**: the exact answer (the task with its new `expires_at`?) and its refusals (not yours, not expired, archived).
- **`task_updated` events**: are they sent for every change of status and lifecycle, including expiry and archiving, so the list never needs a poll?

### S-10. Reports: lists, evidence versions and My graphs (2026-12-25, Reports window)

The frontend reads these answers today; please confirm or correct each. Numbers refer to the frontend's coverage sheet `manual/coverage/reports.md`.

**Report lists**

1. **Status values**: what statuses do the parent, xvigilance and evidence lists hold, and does `status=success` match completed/succeeded and `status=error` match failed on the Service side (the app sends the group id, not the raw values)? The demo uses "open"/"reviewed", which none of the four options cover. Should there be a **Flagged** option (statusTone treats "flagged" as red)?
2. **Fatal band**: the app sends `min_fraud_score=90` for Fatal and `score_band=…` for the others. Is a record with score_band "fatal" but no fraud_score (or a centrality-only score) returned by it? Do records without a score_band match `score_band=high` from their fraud_score?
3. **Search `q`**: which fields does it cover (12:41 promises "any text in the record")? The demo searches id, reference and the payload JSON.
4. **Date range**: is `end_date` exclusive (12:44 says "up to, but not including"), and is `created_at` the field filtered and sorted?
5. **Score sort without a score**: do records with only network_centrality_score count as scored? The column shows them as a percentage.
6. **`requester_type`** on older evidence without one: does `requester_type=service` include them (12:45 and reportModel.js:64-65 assume so)?
7. **403 per tab**: does an account with graph:create but no reports:* right get the three lists or a 403 (reportModel.js:23-27 keeps every tab for it)? Is reports:read_evidence enough for `requester_type=analyst` rows?
8. **`count`** in the list answer: is it the total after search and filters (the footer and the Next page button rely on it)?
9. **Alert list paging**: will the alert list route take offset/limit, so the Alert reports tab can page like the others instead of holding the newest page only?

**Evidence records and versions**

1. **has_graph vs probing** (ReportsWindowBody.jsx:456-480): when `has_graph` is absent the frontend fetches the whole graph just to learn whether there is one. Does every list answer now carry `has_graph` (H-1), so the probe can go?
2. **graph_archived vs has_graph** (ReportsWindowBody.jsx:484): a record with `graph_archived: true` and `has_graph: true` is shown as available. Which wins, and can an archived current version still be drawn while only the original is archived (B-31, B-53)?
3. **Versions route errors**: which status does `GET …/evidence/<id>/versions` answer to an account with reports:read_evidence but no evidence:edit (view-only)? Today any non-404/405/501 error shows "The versions could not be loaded." and hides Save to evidence (evidenceVersions.js:85; evidenceVersionsApi.js:138-139).
4. **Version kinds**: the demo sends `kind: "analyst"`; the B-53 contract says original | modified | reverted. Is any other kind possible (read today as "Modified", evidenceVersionsApi.js:51)?
5. **POST …/versions answer**: is it always `{ version, kind, saved_by, saved_at }` (wrapped in `results` or not)? If absent, the frontend invents `base + 1` (evidenceVersionsApi.js:158).
6. **get_graph without `version`**: does it always return the *current* version (so the Reports cache and "Download report ▸ Version n" agree), and does a reverted version's answer carry `version` so it opens as "Reverted"?
7. **Run settings of System reports**: should Linkx Vigilance findings carry `settings_used` (so their reports do not say "not recorded")?
8. **Export record for the evidence report** (graphReportExport.js:28): `recordId` is the reference typed in the form (editable), not the record id. Should the B-64 record take the report id / trace id instead?
9. **Rate limit (429 rate_limited after 10 saves a minute)**: no specific text in the frontend (falls back to the Service's refusal message); confirm the 429 body carries a readable message.

**My graphs**

1. My graphs 403: does the Service send `{code:"forbidden", permission}` (B-61) on `/api/v1/graphs/mine*`, and is `graph:create` the only permission checked for reading, renaming and deleting, or does reading need `graph:read`?
2. Is `graph_limit` / `storage_limit` answered as 409 or 413? (The demo uses 409, and the frontend reads only the code.) Is the 413 body `payload_too_large {max_bytes}` as for evidence versions, so the frontend can name the size?
3. Does the list answer always carry `usage` and `limits` (`graphs`, `stored_bytes`, `versions_kept`, `nodes`, `edges`, `bytes`)? Are the limits per account or per Service?
4. Is `current_version` the newest version number, with the number of kept versions given apart? Delete and the popup say "all *n* versions" from it.
5. Are My graphs and the report lists scoped by the session's active domain, or by the account only? Should they reload on a domain switch?
6. Rate limit for My graphs saves (12:263 says 10 a minute): is it answered as 429 `rate_limited` with `retry_after`?
7. `users_only`: what does a service account or the shared auto-login account get on these routes, given the 12:202 note that everyone shares one list until personal sign-in?
8. Does a 403 on My graphs or report routes ever mean a dead token (B-54), which the frontend currently skips there because of `suppressForbiddenHandler`?
9. Does a 404 on `GET /api/v1/graphs/mine` carry a `code` that tells "route missing" from "not found", so the list error can say the right thing?
10. Is the PATCH name checked server-side the same way (whitespace collapsed, 1 to 120 characters) and answered `invalid_field`, and does a rename change `updated_at` (the demo does, which reorders "Last saved")?

**Verify:** for each point, the field or status the Service sends, with one example answer.

### S-11. Table and Chart exports (2026-12-25, Table and Chart windows)

The Table and Chart windows work in the browser; only their exports touch the Service. Numbers refer to `manual/coverage/table-and-chart.md`.

**Table**

1. B-64 export records: Copy rows is recorded with kind `table_csv` (the same as a CSV download). Does the Service want a separate kind for a clipboard copy, or is `table_csv` agreed for both? (src/features/table/components/TableWindowBody.jsx:244,249; src/services/exportAudit.js:14)
2. The PDF prints "Export record <id>" only when POST /api/v1/audit/exports answers within 600 ms. Is that wait acceptable under load, or should the Service promise a response time? (src/services/exportAudit.js:56-60)

**Chart**

Chart measures are computed in the browser; only these touch the Service:

1. Export audit (B-64): chart snaps and prints are recorded as `kind: "snap"` with `rows` = the number of pages (Print ▸ Download PDF too). Is a page count acceptable in `rows` for this kind, and should a chart print/PDF be told apart from a graph snap?
2. My graphs (B-67): a saved version keeps the linked Chart windows' state under `graph.view.charts` (cards, scope, colours, mode, follow; up to 4 companions). Is that subtree counted in the version's size limit, and is the 8-level nesting limit the only shape check?
3. STR feedback: charts extracted from the Chart windows are sent as pictures (at most 20, 3 MB each, 10 MB in all per 12b/21). Does the Service reject or trim an over-limit chart, and with which code, so the Chart window could say which chart was left out?

**Verify:** the export record kind and fields the Service stores for each, with one example.

### S-12. STR alerts: events, feedback delivery and limits (2026-12-25, STR alerts)

Numbers refer to `manual/coverage/alerts.md`.

**Screens**

1. **Trimmed feedback.** The browser trims the feedback to 200 findings, 20 tables × 2,000 rows and 20 charts, and drops any picture over 3 MB. Does the Service trim or refuse anything beyond these on its side, and with which code? Is `graph: { image: null, … }` accepted, and should the parent be told that a picture was left out?
2. **Held feedback (202 `held`).** While external access is off, which `response_status` does the alert carry: `feedback_sending`, or a status of its own? Is a `parent_alert_updated` event sent when the held feedback finally goes out, or fails?
3. **Export record for the feedback PDF.** It is recorded as `kind: "evidence_report_pdf"` with `recordId` = the alert reference (src/features/graph/report/graphReportExport.js:29). Should STR feedback PDFs have a kind of their own?
4. **Older alerts.** The list asks only `limit=50&offset=0`. Can older alerts be paged or searched on the Service, as the report lists are (B-63), so that alerts beyond the newest 50 can be reached?
5. **Permissions on the routes.** Do `POST …/analysis` and `POST …/feedback` enforce analysis:run and alerts:feedback themselves, and with which refusal codes? The frontend only greys the buttons.
6. **A supervisor's drafts.** May a supervisor who is not the assignee prepare (extract) results for the assignee, or should extraction be the assignee's only? Today the draft stays in the supervisor's browser.
7. **Restoring an alert graph opened from its session.** Can an analysis session graph be reopened after a workspace restore (session id or task id), so the alert binding can be kept? See Code gaps 9.
8. **Alert history.** Does the Service keep a history of an alert's events (analysed, extracted, sent, acknowledged) that the details could show after a reload, instead of the browser's own log?

**Runtime and routes**

1. **Socket events to whom?** Are `parent_alert_analysis` (progress/completed/failed) and `parent_alert_updated` sent to the user who started the run when that is a supervisor (`alerts:read_all`), or only to the assignee? Without them the supervisor's page stays on "Analysing…".
2. **Catch-up after a lost connection.** Is there a way to ask for alerts changed since a time (e.g. `GET /api/v1/reports/parent?updated_since=`) or does the frontend have to re-list on every socket reconnect? Does a reconnect re-deliver events?
3. **Task ↔ alert key.** On a parent task (H-2, `origin: "parent"`), is `external_reference_id` the alert's `alert_id` or the STR reference (`external_reference_id` of the alert)? Could the task carry `alert_id` explicitly?
4. **Refusals without a code.** On `POST /api/v1/reports/parent/:alert_id/feedback` and `…/analysis`, can every refusal carry a `code` — in particular 404 (unknown alert), 401 and 413 (body over 10 MB, also when a proxy answers first) — so the page can tell "not delivered, nothing recorded" from "delivery failed"? What is the 404 body?
5. **429 on the alert routes.** Do `…/analysis` and `…/feedback` answer 429, and with which `code` and `retry_after`?
6. **Feedback idempotency.** Is `already_sent` decided on the whole body or on `task_id`? If the analyst changes the verdict after a failed delivery and resends, is the new body delivered or the held one?
7. **`held` outcome (B-61).** Which HTTP status and which `response_status` does the alert carry while held, and which event follows when it is sent after access returns?
8. **Retrying.** With `502 delivery_failed, retrying: true`, how often and how long does the Service retry, and which event is sent on success (`parent_alert_updated` with `feedback_sent`)? Does a manual Retry during an automatic retry get `409 delivery_in_progress`?
9. **Silent cuts.** Does the Service refuse (`400 validation_error` with which fields) or cut a body over 200 findings, 4,000 characters of comments, 20 tables, 2,000 rows or 20 charts? The frontend cuts before sending; please confirm the limits are unchanged.
10. **Alerts leaving the list.** When an alert is withdrawn by the parent or reassigned away, does the assignee's list stop returning it, and is an event sent (`parent_alert_reassigned` with the new assignee, or a removal event)?
11. **Domain.** Is the alert list and the run independent of the user's active domain (the run uses the alert's domain settings, `settings_used.domain`)? Should a domain switch change anything in the list?
12. **`alert_too_large`.** What should the analyst do: tell the case system, or analyse the data in a Source window? The manual gives both (12b:210 vs 19:683).
13. **`intake_not_complete` detail.** Does its `detail` state the counts (e.g. "120 of 450 records")? The frontend shows the detail when given.

**Verify:** for each point, the route, the field or status the Service sends, with one example answer.

## Requests (B-74 to B-77)

### B-74. Reattach a running live run after a reload
**Today:** after the page reloads, a Source window whose run is still going comes back looking idle: no log, no Terminate, and its run button active. The frontend does not know the run exists. `/session/<id>/status` lists no source sessions in the demo, and the frontend could not confirm what it lists live.
**Request:** `GET /session/<main>/status` lists each Source session of the caller with: its window number, `mode` (batch / realtime), whether a run is going, its `task_id`, its `log_file`, and the domain it runs under. A refused new `stream` on a session that already runs answers `409 run_in_progress` with the `task_id` (please confirm).
**Also say:** what `/close_source_window` does to a live run that is still going.
**Verify:** start a live run, reload the page, call the status route: the run is listed with its `task_id` and `log_file`.

### B-75. Confirm a stop
**Today:** `end_session` (Terminate) sometimes gets no clear answer. The frontend now shows "Stop not confirmed: the run may still be going" instead of "terminated".
**Request:** say exactly what `end_session` answers when the stop is done, when it is still in progress and when it failed; and which route the frontend should poll to learn that the run really stopped (`GET /jobs/<id>`, `GET /api/v1/tasks/<id>` or another), with the status values it returns.
**Verify:** stop a demo run and poll until it reads stopped.

### B-76. The whole log of a run
**Today:** the window keeps the newest 5,000 log lines and **Download log** saves only those. A long run's start is lost.
**Request:** a route that returns the whole log file of a run by `task_id` (or `log_file`), for its owner (and `tasks:read_all`), for as long as the run's graph is kept. Plain text, streamed.
**Verify:** a run with more than 5,000 lines downloads in full.

### B-77. Say what a refused connection means
**Today:** some refusals of `/connect_to_source` and `/disconnect_source` come back as free text, which the frontend shows as it is.
**Request:** every refusal of `/connect_to_source`, `/disconnect_source`, `/connect_to_tool` and `/close_source_window` carries a `code` (for example `connection_failed`, `address_required`, `unsafe_host_address`, `run_in_progress`, `permission_denied`) and a `detail`, as round 4 did for other routes. List the codes.
**Verify:** each refusal in the list, with its code.

**Added after the fixes (2026-12-25):**
- **alert_too_large:** which HTTP status do you send with it (the demo uses 422; the frontend reads only the code)? And what should the analyst do: is there a way to analyse such an alert (narrower window, case system), or only escalate? The manual now says: tell your supervisor or technical support.
- **Task to alert:** the task record carries `external_reference_id` only. Is it the alert's `alert_id` or its STR reference? Could the task also carry `alert_id`? (The frontend now reads `alert_id` first, then matches the reference both ways.)
- **Restoring an alert's graph:** a graph opened from the alert's run session cannot come back after a reload. Can `GET` of an alert give the run's `session_id` while it is held, so the restored window can re-attach?
- **Reconnect:** after the socket reconnects the frontend reads the alert list again. Do you replay missed `parent_alert_*` events, or is the list read the right catch-up?

### S-13. Libraries: rules (2026-12-25, Libraries window)

Numbers refer to `manual/coverage/libraries.md`.

1. **Rule template path:** docs/service-response-2026-11-25.md:116 says `GET /api/v1/rules/template`; docs/service-response-b62-b65-audit-2026-12-03.md:254 lists `GET /api/rules/template`. Which is live? (B-16 is marked Built; the frontend calls `/api/v1/rules/template`.) What file type is it (ZIP as the frontend names it)?
2. **Rule upload without the whole configuration:** does `POST /configuration` `id=save` with `rule_file` also save the other form fields sent with it? Can the frontend send only `id`, `session_id`, `rule_file`, `rule_name`? (avoids overwriting a newer shared configuration; Code gap 14)
3. **Blank rule name:** with `rule_name` empty, which name does the Service give the rule (file name, a name inside the JSON)? Is the name limited (the frontend allows 120 characters)?
4. **Upload refusal codes:** round 4 promised rule-upload codes ("Next"); are `rule_name_reserved` / `relationship_name_reserved` live, and which other codes (invalid JSON, schema error, size limit, duplicate name)? Is there a file size limit?
5. **Removal refusal code:** `remove_rule` of a built-in rule is told by message text only ("rule 'X' is built-in…"). Can it carry `code` (e.g. `rule_builtin`) and `name`?
6. **Built-in flag in the catalogue:** does `load` always send `builtin_rules` (or equivalent), so the frontend need not learn built-ins from refusals?
7. **Removing the active rule or a rule in use:** what happens when the active rule, or a rule a domain's Rule set / a running job uses, is removed? Refused, or the active rule reset (to what)?
8. **Scope of a rule:** "available to every Source window of this session" — is an uploaded rule kept per session, per domain or for everyone, and does it survive a Service restart?
9. **Audit:** are rule uploads and removals recorded in the Service's audit log (who, when, which file)?

**Verify:** the template path and type, each upload and removal refusal with its code, and what removing the active rule does.

### S-14. Configuration: save, domains, profiles and the activity log (2026-12-25, Configuration window)

Numbers refer to `manual/coverage/configuration.md`.

**Window, System, Connections, Tools, Rules, External access**

Related entries in `docs/backend-requests.md`: B-1 (RBAC, line 48), B-2 (secrets, 64), B-4 (optimistic concurrency, 88; "Later"), B-7 (job cancel, 130), B-10 (save/switch/import return the full configuration, 159; "Later, exists, report if not"), B-11 (push changes, 166; "Later"), B-15 (editable policy fields, 190), B-17 (LXAC password policy, 196), B-23/B-24 (profile mapping, formatting rules, 247/284), B-46 (`credentials_cleared`), B-56 (analysts held config:write, 865), B-61 (external access, 920). None needs a new B-n from this sheet; the questions below belong in the one request file when it is next sent (owner rule: collect, send at the end).

1. **B-4:** when will `POST /configuration {id:'save'}` take a version and answer `409 version_conflict`? Today two administrators overwrite each other's connections, tool and rules settings without notice (only profile mapping and formatting rules are versioned).
2. **B-10:** do `load_default`, the domain switch and `/configuration/import/encrypted` always answer the full configuration? (Gap 16.)
3. **Validation of connection fields:** does the Service check ports, URLs, endpoints, `elastic_scroll_limit` and tool ports? With which code and fields, so we can word them instead of showing `detail` (gap 11)?
4. **Session policy:** must Warn ≤ Lock ≤ Log out hold, and is a warning of 1,440 minutes refused? Does `editable_fields` now reflect the caller (B-15)?
5. **B-17:** does the Service enforce 12 characters / 5 different / no end spaces on export, and with which code? Which import codes are current: `wrong_password_or_damaged` only, or also `invalid_password` / `tampered_file` (`configurationApi.js:138-143`)?
6. **Import permission:** does import need `users:manage` as well as `config:write` (privileges by weight), and does it merge or replace?
7. **Classified entities:** is a row without `key` refused or dropped by the Service (gap 4)?
8. **External access GET** for an account with `config:write` but not `users:manage` (banner only): confirmed allowed (externalAccess.js:8 says either)?

**Domains**

1. **Score lineage limits:** what does `POST /config/score-lineage` accept (tier minimum range, `add_points` range and whole numbers, order, repeated minimums, number of tiers)? Could it send `keys` with limits as `/rule-thresholds` does (B-44)?
2. **Score lineage versions:** does `POST /config/score-lineage` honour `version_id` and answer 409 `version_conflict` with `current`, and does the GET always carry `version_id`?
3. **Typologies:** can the lineage GET list every typology of the domain (so all base scores can be shown, not only the built-in ones)?
4. **Preset strictness:** can each preset carry a level or description, instead of the page guessing it from the name?
5. **`enforced: false`:** when is a section saved but not applied, and what should an administrator do then?
6. **History rows:** for thresholds and lineage, is `config` the full state or only what changed? (The page shows it as JSON under "Config snippet".)
7. **Reading other domains:** may a `config:read` account without `users:manage` read every domain’s thresholds, lineage, sensitivity, columns and mapping, including domains outside its domain access (B-45)? Are the history routes refused without `users:manage`?
8. **Domain columns:** does `POST /domain-config {section: "columns"}` refuse with `required_field_removed` (and `fields`) as an own-columns save does?
9. **Mapping targets:** when `canonical_fields` is empty, what field names are accepted?
10. **`domain_config_changed`:** can it carry `updated_by`, so the notice can name who changed the settings?

**Domain profiles and the Activity log**

1. **B-49 status:** are `GET/PATCH /domains/<id>/profile`, `POST /domains`, `…/profile/history`, `…/activate` and `…/deactivate` live yet? backend-requests.md:741-743 still says “Next” / “Not run on the Service”. The frontend hides nothing while `GET /domains` answers.
2. **Profile metadata:** which `editable` `type` values are sent (`text`, `name`, `names`, `list`, `integer`, `boolean` …), and are `max_length`, `pattern`, `allowed` and `required` sent? (domainProfilesApi.js:71-86.)
3. **History rows:** do they carry `action` (created / changed / activated / deactivated), `changed` and `reason`? (src/features/configuration/components/DomainProfilesPanel.jsx:315-321.)
4. **Dry run of a profile PATCH:** is `changed` given as `{ key: [now, after] }`, and is `rule_set_changed` a warning with `from` / `to`?
5. **Rule sets:** `required_fields` (groups of alternatives) and `relationships` on `GET /rule-sets`, and each domain’s `rule_set` on `GET /domains`? The copy list depends on it (src/features/configuration/lib/domainProfile.js:103-106).
6. **`domains_changed` event:** is it sent when another superuser creates, activates or deactivates a domain? This panel refreshes the list only after its own actions (src/features/configuration/components/DomainProfilesPanel.jsx:337, src/features/configuration/components/DomainProfilesPanel.jsx:467).
7. **Cleanup dry run (`POST /admin/cleanup/session`, `dry_run: true`):** which field lists the artifacts it would remove (and their kinds), so the preview can show them?
8. **Cleanup audit (`GET /admin/audit/cleanup`):** the accepted `cleanup_type` and `status` values (to make the filters lists), the largest `limit`, and whether the owner’s username can be sent with `owner_user_id`.
9. **B-13 reason:** the frontend sends a fixed `reason` (`admin_manual_cleanup` / `admin_cleanup_preview`, src/features/configuration/components/ActivityLogPanel.jsx:107). Should the person type the reason for a cleanup, as for a domain deactivation?
10. **Refusal codes for cleanup:** which codes can `/admin/cleanup/session` answer (e.g. session not found, session still in use), so they can be worded rather than shown raw?

**Verify:** conflict refusals on every versioned save, the refusal codes listed above, and that every save answer carries the whole record.

### S-15. Settings: profile, inactivity, users, service accounts and Vigilance (2026-12-25, Settings window)

Numbers refer to `manual/coverage/settings.md`.

**Profile, Preferences, Integration**

1. **B-55 answer shape.** Does `GET/PUT /api/v1/me/idle-preferences` return the policy beside the user's values (the demo sends `policy`)? If so, may the frontend take the ceiling from it rather than from `/auth/session-policy`? And which code does it give for times out of order (warning at or after the lock) or below its minimum (`invalid_field`?), so G7 can word them.
2. **Account details on /api/v1/me.** Does the Service return `email`, `locale` (or `preferred_language`), `time_zone` and `is_locked` for users? Profile shows "Not provided" for each when absent (PP:30-33).
3. **Integration contract.** Is there a Service-published integration contract (URL or file) that Settings ▸ Integration should link to instead of the missing `docs/integration_contract.md`?
4. **Only if the owner wants preferences per account (G5):** could the Service keep a small per-user preferences record (theme id and overrides, the four switches), like B-55? Not to be sent before the owner decides.

**Users**

From `docs/backend-requests.md`: B-1 (escalation and self-lockout, :50-62), B-5 (versions/ETag for users, :89-92), B-33 (refusal reasons, :523-552), B-56 (:867-877), B-57 (privileges by hand, live 2026-11-30, :879-887), B-49 (domains by superuser, :735), B-51 (normalized unique display names, :764), B-60 (:912-918). Open points for this tab:

1. **Locked accounts:** the list shows *Locked* (`is_locked`) but nothing here unlocks one. What locks an account (failed sign-ins? B-54 lock?), does it end by itself, and is there an admin route to unlock (e.g. `POST /auth/admin/users/:id/unlock`)? Manual 15:50 only says "marked locked".
2. **Deleting accounts:** `DELETE /auth/admin/users/:id` exists in the old editor but is not offered. Does the Service still accept it, and should it (vs deactivation only, which keeps history)? Owner decision as well.
3. **Username characters:** the frontend allows `a-zA-Z0-9_.@-`; the `invalid_username` text says ". _ @ : -" (colon). Which is the Service's rule? (Parent users are `parent:<SSO subject>`, B-53, so a colon may be real.)
4. **Password rules:** the form checks only ≥8 characters and no spaces; `password_policy` may carry the rule in `detail`. Can `GET /auth/admin/user-rules` return the policy (min length, classes, max) so the form checks the same?
5. **Concurrent edits (B-5):** two admins editing the same account still overwrite each other (the toggle sends the whole account: display_name, roles, is_active). Is a `version`/ETag on users planned?
6. **The toggle sends `roles`:** a switch-only change sends the account's roles back. If another admin changed the level meanwhile it is reverted. Could `PATCH` accept `{ is_active }` alone?
7. **Manager level and `roles.assignable`:** confirm which levels an admin (without `superuser:manage`) may assign and change. The frontend treats Manager as outranking when not assignable; manual 15:20 names only Admin/Superuser.
8. **Self-lockout beyond deactivation:** besides `self_lockout`, is the last active superuser/admin protected from deactivation by another admin (two admins deactivating each other)?
9. **Domain access for oneself:** may an admin restrict their own domains (admins are exempt, C10 7) and may a superuser restrict another superuser? The popup opens for any non-outranking card, own card included.

**Service accounts and Linkx Vigilance**

1. Duplicate client ID: the Service answers 409 (service-response-2026-11-25.md:67). Does it carry code client_id_taken? Without it the app says "That username is already taken." (apiErrors.js:320).
2. Rotation: does POST …/rotate-secret stop the old secret at once, or is there an overlap? The manual (16:57) says "at once".
3. Which permissions may a non-superuser admin give a service account (service-only + held; users:manage and superuser:manage only by a superuser)? Could GET /auth/admin/permissions mark them (grantable / service_only) so the form can lock the rest?
4. Does "changing a storage host without a new secret drops the stored secret" (service-response-2026-11-25.md:246) also apply to service-account domains.*.storage_host / auth_token? If so the form should say "Changing the host clears the saved credential; enter it again".
5. Exact refusal codes for system accounts: cannot_deactivate_system_service_account and cannot_modify_system_service_account_secret, as worded in serviceAccounts.js:244-247?
6. B-4 (version / ETag) for service accounts is "Later": two admins editing one account still overwrite each other. Any date?
7. Linkx Vigilance health is open without a token (X-1). When it is closed, which permission will it need? The tab is shown to every account with graph:create.
8. Rewind: bounds for target_date (future, oldest allowed), refusal codes, and whether it records actor/reason (B-13).
9. Which values can checkpoint.status take besides active / inactive? The page shows any other as sent.
10. B-14 (ETag/304 or socket for the 10 s health poll) is "Later": still wanted?

**Verify:** the refusal codes listed above (duplicate client id, invalid username, self lockout, permissions an admin may not give), and that rotating a secret stops the old one.

### S-16. The workspace: shell, windows, panels, lock and sign-out (2026-12-26)

Numbers refer to `manual/coverage/workspace.md`.

**Launcher, central and System panel**

1. `GET /auth/admin/users`: is the answer ever paged or capped? The System panel's **Users** card counts the rows of one answer as the total (dashboardModel.js:103-108). If it is paged, which field gives the total and the active count?
2. `GET /api/v1/reports/xvigilance/health`: which permission does the Service require? The panel asks only with `users:manage`, while Settings ▸ Linkx Vigilance is shown to every account except view-only (05-profile:30). Should the *xVigilance feed* card follow the same rule?
3. `GET /api/v1/unattended-seats` for accounts that cannot run analyses (view-only): does it answer `not_offered`, 403, or seats? The answer decides whether the card can be hidden from the Service's word alone.
4. `GET /api/v1/tasks/summary?scope=all` without `tasks:read_all`: is the answer 403, or silently the caller's own? The frontend asks only with the permission, but the demo answers anyone.
5. `GET /api/v1/system/external-access`: is there a cheap way (ETag, or a socket event) to learn of a change instead of a read every 60 s per administrator tab?

**Windows, restore and shortcuts**

1. *(Internal: auto-login is a development and testing arrangement; nothing about it goes into the user manual, owner 2026-12-27.)* Auto-login (shared account): can the Service give each visitor of the shared auto-login account a per-person identifier (or a per-browser client id) that the frontend may use to keep the last workspace and window layout per person? Today all visitors on one browser share one copy (code gap 17).
2. Evidence cover data: does the evidence read for a trace id return everything the report cover needs (external reference, domain, domain distribution, score, system rules), so the kept workspace can hold only the trace id and report id instead of these record details (code gap 15)?
3. Source windows left on the Service: how long does the Service keep a Source window's session and dataframe after the page is gone (before the sweep or its own clean-up), so the manual can say how long "Comes back" holds (02:165, "while the Service keeps them")?
4. Window limits: the limits of 3 Source and 5 Graph, Chart and Table windows are frontend constants (workspaceTypes.js:26-29). Should they follow a Service policy (as the analysis-session limit does), or stay fixed in the frontend?

**Right panel, Quick analysis, analyst note, Presentation**

1. **B-52, shared auto-login account** *(internal, development and testing only; not in the user manual)***:** the Service answers 403 note_not_available for the shared `admin` account, so the note falls back to the browser tab (sessionStorage). Since auto-login is how Linkx works until SSO, can the Service keep a note per auto-login visitor (for example per `client_id`), so no note text has to stay in the browser? If not, the frontend should keep it in memory only (Code gap 21).
2. **B-52 live test** is still owed (docs/backend-requests.md:789): confirm the routes are deployed and that 423 session_locked / 503 note_unavailable answers carry `code` as documented.
3. **B-35 quick runs:** "Not run on the live Service yet" (docs/backend-requests.md:633). Please confirm a quick task carries `quick: true` / `origin: "quick"` in /api/v1/tasks so the panel and Tasks can name it after a reload, and that a quick run's verdict is never `clean` (07:117 relies on it).
4. **B-59 / quick_inputs:** is `batch_storage` listed in `quick_inputs` on the live Service? The Hadoop card's "not offered" state (Code gap 12) depends on it.
5. **Stop of a quick run:** what does the Service answer when a quick run cannot be stopped (code and wording), so the panel can show it (Code gap 8)?

---
Checks run: none (read-only inventory). Not checked: Info/Filter/Settings/Assistant tab contents (other sheets), the manual images, Help filtering by permission for chapters 07 and 13 (`requires: analysis:run` / `graph:create` front matter only noted).

**Lock, sign-out, sign-in, notices**

For docs/backend-requests.md (collect; send at the end).

1. **Lock and idle time-out across tabs.** `/auth/lock` and `/auth/idle-timeout` with `session_id` act on the main session that every tab of the browser shares (same `client_id`). Is that intended? If so, the frontend must share activity between tabs (gap 1). Could the Service also send a socket event (`session_locked` / `session_unlocked`) so other tabs follow the lock without waiting for a 423?
2. **What `/auth/logout` with `session_id` ends.** The manual says signing out closes your Source windows (04:113). Does the Service close the main session's Source sessions and stop runs without a seat on logout, or only end the main session?
3. **`existing_session` of another account.** If a browser sends an `existing_session` that belongs to a different account (the `session` key is browser-wide), does `/init` refuse it and start a new session (and say so in `previous_session`)?
4. **Codes for `/auth/exchange` failures** (beyond `parent_oauth_disabled`) so the sign-in page can word them instead of showing the Service's text (gap 5).
5. **A title for socket `notification` events** (`title` next to `code`/`message`), so Source window notices need not show a raw code (gap 8).
6. **`/auth/auto-login` refusal codes** (switched off, rate-limited, Service starting), so a failed auto-login can be said (gap 11).
7. **`previous_session.ended_reason` values.** The page words `signed_out`, `idle_timeout`, `idle_cleanup`, `rotated` (src/shared/session/SessionProvider.jsx:35-40). Are there others?

## What the frontend does with your answers
- Aligns the Source window to each answer, updates the user manual, and teaches the demo Service the same answers.
- Runs your check list against the live Service and records what it saw in `docs/backend-requests.md` under each B-n.
