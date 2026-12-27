# Backend requests from the incubation frontend review

**Date:** 2026-11-13. These come from a review of the incubation frontend: the Source, Settings and Configuration windows.

**What this list contains:**
- Problems the frontend cannot fix, or can only work around unsafely, because the server owns the rule, the data or the state.
- Each item gives the current behaviour, the problem, the request, and how to verify the change.

**Status 2026-11-20 (the Service's alignment note):** B-20, B-21 and B-22 are covered by H-2, H-7 and the handoff; B-27 and B-28 are done (the optional `columns` part of B-28 is not). The remaining items are ranked in `frontend-reply-2026-11-20.md` §10. B-29 is new.

**What is out of scope:** the frontend has its own phased plan in `frontend-hardening-plan.md`. Items there that depend on this list are marked **[needs B-n]**.

**Endpoints in use today** (the current contract, matching the production monolith `src/App.jsx`):
- **Session and auth:**
  - `POST /init`
  - `POST /auth/login`
  - `GET /auth/me`
  - `GET` and `PATCH /auth/session-policy`
- **Configuration:**
  - `POST /configuration` with `{id: load | load_default | save | remove_rule, session_id, configuration | domain | rule_name}`
  - `POST /configuration/lxac/verify`
  - `POST /configuration/export/encrypted`
  - `POST /configuration/import/encrypted`
- **Source windows:**
  - `POST /init_source`
  - `POST /connect_to_source`
  - `POST /disconnect_source`
  - `POST /connect_to_tool`
  - `POST /disconnect_tool`
  - `POST /upload_batch_files`
  - `POST /live_batch_files` with `{id: search | create_DF | stream | end_session}` (`stream` may carry `dataframe_filter`, B-27; `preview_DF_filter` proposed, B-28)
  - `GET /jobs/:id`
- **Admin:**
  - `/auth/admin/users[/:id]`
  - `/auth/admin/service-accounts[/:id]`
  - `GET /api/v1/rules/catalog`
  - `/admin/cleanup/session`
  - `GET /admin/audit/cleanup`
- **Detection and vigilance:**
  - `/rule-thresholds[/history]`
  - `/config/score-lineage`
  - `/api/v1/reports/xvigilance/{health,state,rewind}`

---

## P0 — Security and data integrity

### B-1. Enforce RBAC on the server for every mutation
**Today:** permissions are checked only in the UI.
- **Users:** a non-superuser admin can pick the `superuser` role and grant themselves `users:manage` or "all privileges".
- **Configuration:**
  - `load_default` (Reset) needs only `config:read` in the UI.
  - Encrypted import, the domain switch (`{id:'save', domain}`) and `PATCH /auth/session-policy` have no server-side permission guarantee that the frontend can rely on.

**Request:**
- Reject role or permission escalation. An actor may only assign roles and permissions they hold themselves. `superuser` is assignable only by holders of `superuser:manage`.
- Require `config:write` for `save`, `remove_rule`, `load_default`, the domain switch and encrypted import.
- Require `config:write` (or a dedicated `session:policy`) for the session-policy PATCH.
- Block self-lockout: an admin may not deactivate or delete themselves, or remove their own `users:manage`.
- Return `403 {code:"forbidden", permission:"<perm>"}`.

**Verify:** call each endpoint with a token that lacks the permission and confirm it returns 403. A non-superuser admin cannot create a superuser, and an admin cannot deactivate their own account.

### B-2. Never return secrets; accept an "unchanged" secret
**Today:**
- **Service-account tokens:** each domain's `auth_token` comes back from `GET /auth/admin/service-accounts`. Either the bearer token is visible in the browser, or a mask (`***`) is returned. In the second case the frontend sends the mask back on save and overwrites the real token.
- **Tool password:** `active_tool_password` is masked, with a `*_password_ref`, which works. But a raw `active_tool_password` / `neo4j_password` can still arrive in the configuration when no ref exists.

**Request:**
- **Responses:** never return raw secrets. Return `{auth_token_set: true}`, or the mask plus a `*_ref`.
- **Saves:** treat an omitted secret, or the mask value, as "keep the current secret". Treat an explicit `null` as "clear".
- **Configuration:** never include raw tool passwords.

**Verify:** after GET then save without touching the token, the stored token is unchanged. The token never appears in any response body.

### B-3. Generate client secrets on the server
**Today:**
- **Generation:** the browser generates the client secret on create and on rotate. It uses `crypto.getRandomValues`; if that is unavailable, it fails open and produces all zeros.
- **Rotate request:** `PATCH {client_secret}`.

**Request:**
- **Create:** `POST /auth/admin/service-accounts` without `client_secret` generates one and returns it once.
- **Rotate:** add `POST /auth/admin/service-accounts/:id/rotate-secret`, which returns the new secret once.
- **Strength:** enforce minimum secret strength on any client-supplied secret.

**Verify:** a create without a secret returns a strong secret exactly once, and a later GET does not include it.

### B-4. Optimistic concurrency for configuration and admin edits
**Today:** it is last write wins. Two admins, or a stale tab, silently overwrite each other's configuration, user, role or service-account changes.

**Request:**
- Return a `version` (or an `ETag`) with the configuration, users and service accounts.
- Accept `If-Match` / `version` on save.
- Reply `409 {code:"version_conflict", current:{...}}` on a mismatch.

**Verify:** two saves made from the same version produce one success and one 409.

### B-5. Server-side guards on `create_DF`
**Today:** the frontend can send `create_DF` in invalid states:
- an empty `value` array;
- `kind:"address"` for a broker that was never connected;
- `kind:"hdfs"` or `kind:"hybrid"` after a disconnect.

The frontend is fixing its own state leak, but the server should not accept these.

**Request:** reject empty `value` arrays, and reject kinds whose source connection is not active for that `session_id`. Return `400 {code:"source_not_connected"}` or `400 {code:"empty_selection"}`.

---

## P1 — Contract clarity (removes fragile frontend heuristics)

### B-6. Structured, user-safe error and success contract
**Today:**
- **Status from English text:** the frontend infers status from English strings: `"Connection established!"`, `"Dataset uploaded!"`, `"Result out of bound!"`, `"Failed!"`, `"Connected!"`.
- **Success check:** `{message:"Failed!", results:{...}}` is treated as success because `results` is set.
- **Raw error bodies:** some errors come back as an HTML or proxy page, or as raw stack text. Search diagnostics expose internal paths (`base_path`, `errors`).

**Request:**
- **Every JSON response includes:**
  - `success: boolean`
  - `code` (a stable machine code, e.g. `connected`, `uploaded`, `out_of_bounds`, `source_not_connected`)
  - `message` (user-safe, no paths, ids or stack traces)
  - optional `field`
  - optional `detail` (debug only)
- **Errors:** never send HTML or plain text with a 4xx/5xx from the API. Return JSON even for proxy or timeout errors where possible.
- **Diagnostics:** hide raw diagnostics behind a debug flag or admin role.

**Verify:** every endpoint listed at the top returns `success` and `code` in both success and failure cases.

### B-7. Job cancellation
**Today:** there is no cancel endpoint.
- **Cancel is cosmetic:** the UI's "Esc or click here to cancel" only stops the browser waiting. Queued search, `create_DF` and upload jobs keep running.
- **Domain switch:** a cancelled domain switch still switches on the server, so the UI and the backend end up on different domains.

**Request:**
- Add `POST /jobs/:id/cancel`. Workers stop at the next checkpoint, and `GET /jobs/:id` then reports `cancelled`.
- Make the domain switch synchronous and idempotent, or return the job id so it can be cancelled too.

**Verify:** a cancelled job reaches `cancelled` and produces no dataframe or search result.

### B-8. Search pagination fields
**Today:** the frontend computes the next `offset` from the number of results it keeps. When rows are filtered out (for example rows without a name), pages drift: rows are duplicated or skipped.

**Request:** add `next_offset` (raw), `total` (or `total_estimate`) and `has_more` to `/live_batch_files {id:"search"}` responses, for both raw and hybrid searches. Never return nameless rows.

### B-9. One definitive endpoint per resource (remove fallbacks)
**Today:** the frontend copies production fallbacks that hide real errors:
- `PATCH` → `PUT` → `PUT /auth/service-accounts/:id` on 404 or 405. A 404 because the account was deleted turns into a PUT, which may upsert it.
- Service-account `config` is retried without `config` whenever an error message contains "config".
- `/rule-thresholds?domain_id=cdr` and `/config/score-lineage?domain_id=cdr` fall back to the unscoped endpoint on any error, including for POSTs. This risks duplicate writes.

**Request:**
- Confirm the single supported method and path for each of these.
- Support the `domain_id` query on rule-thresholds and score-lineage, for both GET and POST, on all deployed backends.
- If `config` is not supported on service accounts, return `400 {code:"unknown_field", field:"config"}`.

Once confirmed, the frontend removes the fallbacks.

### B-10. Domain switch and configuration save return the full configuration
**Today:**
- **Domain registry:** the save and switch responses omit `domain_connections` / `registered_domains`. The frontend keeps the old registry or re-loads it. This happens in `preserveDomainRegistry`.
- **Save response:** a save sometimes returns no configuration at all, so the frontend reloads after an arbitrary 1 s delay.

**Request:** `save`, the domain switch, `load_default` and import always return the complete normalised configuration, registry included.

### B-11. Push configuration and connection changes over the socket
**Today:**
- **Other windows go stale:** a domain switch or configuration save in one window, browser tab or by another admin is not pushed. Other windows only notice after reloading.
- **Connections stay on the old domain:** after a domain switch, existing source connections still point at the old domain's endpoints. The frontend now disconnects and reconnects them itself.

**Request:**
- Emit `configuration_changed {session_id, version, active_domain}` on the session's socket room.
- On a domain switch, invalidate active source connections for the session and emit `source_connection_closed {source_session_id, reason:"domain_changed"}`. Alternatively, document that the client must reconnect.

### B-12. Connection status endpoint
**Today:** the frontend cannot ask whether a source or tool is connected. After a cancel, a crash or a reload, the UI can disagree with the server.

**Request:** add `GET /connect_to_source/status?session_id=` and the equivalent for the tool, returning `{source:{connected, address_type, address_masked}, tool:{connected}}`.

---

## P2 — Nice to have

### B-13. Audit context for admin mutations
Accept an `X-Request-Id` header and an optional `reason` on user, role, secret, cleanup and configuration mutations. Log the actor, target, before/after diff, request id and reason to the audit log. Expose them via `/admin/audit/*`.

### B-14. Lightweight vigilance health polling
The frontend polls `/api/v1/reports/xvigilance/health?limit=50` every 10 s. Support `ETag`/`If-None-Match` (304), or push health over the socket.

### B-15. Session policy: editable fields per role
`/auth/session-policy` returns `editable_fields`. Make it reflect the caller's permissions, so read-only users get `[]`.

### B-16. Rule template download
The "Get the latest rule template" link points to `temp_rules/Linkx_Rules_Template.zip`, which no deployment serves (it 404s in production too). Serve it from the backend, for example `GET /api/v1/rules/template`, or provide the file.

### B-17. LXAC export password policy
Enforce minimum strength for the export password on the server, and document whether passwords are trimmed. The frontend will stop trimming.

### B-18. Streaming contract confirmation
**Background:** the frontend is about to wire these:
- `/live_batch_files {id:"stream"}` and `{id:"end_session"}`
- the `log_stream_plug` / `stream_logs` socket events
- `/graph_link`
- `/close_source_window`

**Request:** confirm the payloads and job and status semantics, especially that `end_session` actually stops the stream.

### B-19. Date range for the Elastic (hybrid) search
**Background:** the Elastic Search page now asks for a record date range (start and end, either optional) instead of a single date. Today `/live_batch_files {id:"search"}` only filters on `value.date` (one day).

**Request:** accept `value.start_date` and `value.end_date` (`YYYY-MM-DD`, inclusive, either may be `null` for an open range) for hybrid and raw searches.

**Frontend behaviour until then:**
- A one-day range is also sent as `value.date`, so it filters today.
- Open or multi-day ranges are sent only as `start_date`/`end_date`, and are ignored by the current backend (results are not date-filtered).

**Also:** confirm `end_session` returns `message: "success"` only when a stream was stopped. The frontend now treats any other reply (e.g. "No streaming found") as not stopped.

### B-20. Analysis task list (Tasks window)
> **Superseded by H-2** in `docs/backend-handoff-analysis-results.md`.

**Background:** the new Tasks window records every analysis run (Source window streams and quick-panel analyses), with status, parameters, log and timings. "Show results" now opens it, and it opens the run's Graph or Chart. Streams can keep running in the background after their Source window is closed. The list is held in the browser only, so it is lost on reload, and a reload also ends background streams (the page sends `end_session` on `pagehide`).

**Request:**
1. `GET /jobs?session_id=<main session id>` returning the analysis jobs of the signed-in analyst's session, newest first:
   `{ job_id, source_session_id, window_id, action, rule, source, target, relationship, mode, status (queued|running|completed|terminated|failed), log_file, started_at, ended_at, message }`.
2. Keep a stream's ingestion running after `/close_source_window` when the stream is still active, or confirm the frontend must keep the source session open until the stream ends (what it does today: `/close_source_window` is sent when a background stream finishes).
3. Confirm the analysis-session limit the backend enforces, if any. The frontend allows at most 3 at once: open Source windows + background streams + running quick analyses.

**Frontend behaviour until then:** tasks are in memory only. A background stream's backend source session stays open until its stream completes, fails or is terminated, and `/close_source_window` is sent then.

### B-21. Analysis verdict in the stream log
> **Superseded by H-7** in `docs/backend-handoff-analysis-results.md`.

**Background:** the Tasks window shows each run's verdict next to its actions: **Clean**, **Suspicious** with the flagged rules and their counts, **Analysing** while it runs, or **Not determined** when the run was stopped or failed. It reads the backend's per-batch summary lines (`src/features/tasks/lib/taskFlags.js`):
`[Info] Incremental analysis for batch <id> flags: {'FUND_FLOW': 9, 'LATE_NIGHT_TX': 417, ...}` and the identical `[Info] Live analysis batch <n> flags: {...}`.
The counts are treated as running totals (they only grow from batch to batch), so the latest value per rule is shown.

**Please confirm:**
1. The counts are cumulative for the run (not per batch). If they are per batch, the frontend must add them up instead.
2. A run with no flags logs `flags: {}` (or all zeros), so it can be shown as **Clean** with certainty rather than "no flags reported".
3. The summary line format is stable. Better still, include the final `flags` dict in the job result (`/jobs/:id`) and in B-20's job list.

### B-22. Analysis tasks, evidence records and parent alert feedback
Tracked as a separate handoff: `docs/backend-handoff-analysis-results.md` (H-1…H-9: one evidence record shape, persisted tasks, parent alert assignment, start analysis and send feedback for an alert, save runs as evidence, verdict and flags in job results, session limit, permissions). Frontend plan: `docs/analysis-results-plan.md`.

### B-23. Keep the actor profile mapping (`actor_profile`) in the domain configuration
**New frontend feature (2026-11-16, not in production):** clicking a node in a Graph window shows an **actor profile** card: a portrait beside the person's details (Full name, ID, Acc No., Tel, Address). Which node property fills each part is set per domain in **Configuration ▸ Rules ▸ Profile mapping fields**, so every graph of a domain shows the same card.

**Today:** the frontend already sends the mapping with `POST /configuration {id: 'save', configuration}` as a new top-level key, `actor_profile`. As far as the frontend knows, the server does not keep unknown keys: after the save, the reloaded configuration has no `actor_profile`. As a stopgap, the frontend keeps a copy in the browser (`localStorage` `linkx_actor_profile_v1`, per domain). That copy does not follow the analyst to another browser or device, and other analysts never see it.

**Request:**
- Store `actor_profile` with the domain's configuration on `save`, and return it on `load` (and, once B-10 is done, in the save response).
- Keep it per domain, like `column_mapping`: switching domain loads that domain's mapping.
- `load_default` (Reset) may drop it or return the default below.
- Shape (all strings are node property names, as they appear in the graph's node data; empty means not set):
  ```json
  "actor_profile": {
    "enabled": true,
    "portrait_property": "PHOTO_URL",
    "fields": [
      { "field": "fullName",      "property": "FULL_NAME",  "shown": true },
      { "field": "idNumber",      "property": "ID_NUMBER",  "shown": true },
      { "field": "accountNumber", "property": "ACCOUNT_NO", "shown": true },
      { "field": "phone",         "property": "MSISDN",     "shown": true },
      { "field": "address",       "property": "",           "shown": false }
    ]
  }
  ```
  - `field` is one of `fullName`, `idNumber`, `accountNumber`, `phone`, `address`. The frontend ignores unknown ones, so more can be added later.
  - `portrait_property` points to a node property holding an `https://` or `data:image/` link. The frontend shows nothing else as a picture.
  - Treat the property names as plain text, at most 120 characters each.
- Permissions: the same as the rest of the configuration (`config:write` to save, B-1).

**Later (not blocking):** the node data has no portrait or identity fields today. If the backend can add them to graph nodes (for example a portrait link and the ID number from the customer record), the mapping can point at them.

**Verify:**
1. Save a configuration with `actor_profile`, then `load` it: the same object comes back.
2. Switch domain and back: each domain keeps its own `actor_profile`.
3. Save without `actor_profile`: an existing one is kept, not wiped.

**Frontend once done:** drop the browser copy (`linkx_actor_profile_v1`). The configuration's value is already used whenever the configuration has one.

### B-24. Keep the domain's formatting rules (`formatting_rules`) in the configuration
**New frontend feature (2026-11-16, not in production):** conditional formatting in the Graph windows. These are rules of the form "when a node or link matches these conditions, draw it like this", re-applied as the view changes and view only (the graph data is never changed).
- **Per graph:** each Graph window keeps its own rules in its window settings. These need nothing from the backend.
- **Per domain:** the domain's shared rules are edited in **Configuration ▸ Rules ▸ Formatting rules**. Every Graph window of the domain applies them below its own rules, unless that window turns them off.

**Today:** the frontend sends the domain's rules with `POST /configuration {id: 'save', configuration}` as a new top-level key, `formatting_rules`. As with `actor_profile` (B-23), the server is not expected to keep unknown keys. The frontend therefore also keeps a copy in the browser (`localStorage` `linkx_domain_formatting_v1`, per domain). That copy does not reach other browsers, devices or analysts.

**Request:**
- Store `formatting_rules` with the domain's configuration on `save`, and return it on `load` (and in the save response once B-10 is done).
- Keep it per domain, like `column_mapping` and `actor_profile`.
- A save without the key keeps the existing value.
- `load_default` may drop it.
- Shape: an ordered array, at most 50 rules. Order matters: when two rules set the same style, the earlier one wins.
  ```json
  "formatting_rules": [
    {
      "id": "rule_m3x1_1",
      "name": "PEP customers",
      "on": true,
      "target": "node",
      "match": "all",
      "conditions": [
        { "key": "CATEGORY", "op": "eq", "value": "PEP", "value2": "" },
        { "key": "@degree", "op": "gte", "value": "5", "value2": "" }
      ],
      "style": { "fill": "#e74c3c", "size": 30, "shape": "diamond" }
    },
    {
      "id": "rule_m3x1_2",
      "name": "Large transfers",
      "on": true,
      "target": "edge",
      "match": "any",
      "conditions": [{ "key": "AMOUNT", "op": "gt", "value": "100000", "value2": "" }],
      "style": { "color": "#c0392b", "width": 4, "lineStyle": "dashed" }
    }
  ]
  ```
  - **Rule fields:**
    - `target`: `node` or `edge`.
    - `match`: `all` or `any`.
    - at most 12 `conditions` per rule.
    - `id`: a free string (max 80) that the frontend generates.
  - **Condition fields:**
    - `key`: a node or link property name, or a built-in fact: `@type`, `@degree`, `@alerted`, `@pinned`.
    - `op`: one of `eq`, `neq`, `contains`, `starts`, `in`, `gt`, `gte`, `lt`, `lte`, `between`, `before`, `after`, `dateBetween`, `exists`, `empty`.
    - `value` and `value2`: plain strings, max 200 each.
  - **Style fields** (all optional):
    - nodes: `fill`, `border`, `labelColor` (`#rrggbb`), `size` (5–60), `shape` (`dot` / `box` / `diamond`), `icon` (an icon path or an image data URL), `hide` (`true`);
    - links: `color` (`#rrggbb`), `width` (0.5–12), `lineStyle` (`solid` / `dashed` / `dotted` / `dashdot`), `hide`.
  - The frontend normalizes and bounds every field on load, so the server may store the array as given. A size limit on the whole key is welcome: an `icon` may be an uploaded image.
- **Permissions:** `config:write` to save, as for the rest of the configuration (B-1).

**Verify:**
1. Save a configuration with `formatting_rules`, then `load` it: the same array comes back, in the same order.
2. Switch domain and back: each domain keeps its own rules.
3. Save without the key: the existing rules are kept.

**Frontend once done:** drop the browser copy (`linkx_domain_formatting_v1`). The configuration's value is already used whenever the configuration has one.

### B-25. Encrypted LinkX graph files (`.lxg`): export and import through the server
**New frontend feature (2026-11-17, not in production):** the Graph window's toolbar has **Import graph** and **Export ▸ Export JSON** (G4.1). Export writes production's plain JSON shape (`{ graphData: { type: 'Graph', nodes, edges }, networkOptions }`), so files move between production and this frontend. Import reads only `.json` (analyst decision 2026-11-17: HTML graph files are no longer read). It is size-bounded and cleaned in the browser.

Evidence graphs are sensitive. A plain JSON file left in Downloads, on a share or on a USB stick can be read by anyone, and edited without trace. The analyst asked for a protected LinkX format of our own, done the way encrypted configurations (`.lxac`, `/configuration/export/encrypted`) already are: encrypted and checked by the server, so keys never sit in the browser.

**Request:**
- **Export:** `POST /graph/export/encrypted` with JSON `{ graph: { nodes, edges }, settings, meta: { title, source_window, exported_at } }` returns an encrypted file (`application/octet-stream`, name `LinkxGraph_<ts>.lxg`). The file must be:
  - encrypted at rest (e.g. AES-256-GCM with a server-held key);
  - authenticated, so a file changed outside LinkX is rejected;
  - stamped with who exported it, when, and from which domain / session, for the audit trail.
- **Verify:** `POST /graph/lxg/verify` (multipart `file`) returns `{ valid: true, meta }` or `{ valid: false, error }`, as `/configuration/lxac/verify` does. This lets the frontend show what a file holds before replacing a graph.
- **Import:** `POST /graph/import/encrypted` (multipart `file`) returns `{ graph: { nodes, edges }, settings, meta }`, or a clear error (`not_lxg_file`, `tampered`, `forbidden`, `expired` if expiry is supported).
- **Limits:** the frontend caps imports at 50 MB, 100 000 nodes and 300 000 links; the server may enforce the same or lower.
- **Permissions:** suggest `graph:create` to export and import. Optionally, restrict opening to the same domain or organisation. Log both actions in the activity log.

**Verify:**
1. Export a graph, import it back: the same nodes, links and positions return.
2. Change one byte of the file: import and verify reject it as tampered.
3. Open the file in a text editor: no node data is readable.
4. A user without the permission gets `forbidden`, and the attempt is logged.

**Frontend once done:**
- Export menu: add **Export encrypted (.lxg)**.
- Import: accept `.lxg` (verified first, with its meta shown in the confirmation).
- Plain JSON stays for exchanging files with production, unless the analysts decide to hide it behind a permission.

### B-26. Actor profile portraits readable by the report (same origin or CORS)
**New frontend feature (2026-11-17, not in production):** the graph report's Profiles cards (Export ▸ Generate report…) show each entity's actor profile with its portrait. The portrait is the node property chosen in Configuration ▸ Profile mapping fields (an image link, or an embedded `data:image/...`). To put a picture into the PDF, the browser must read its pixels. It can only do that for an image from the same origin, or one served with CORS headers. Otherwise the card shows the placeholder silhouette. The on-screen actor profile card is not affected, since it only displays the image.

**Request (either is enough):**
- **Preferred:** serve portraits through the API on the same origin, e.g. `GET /media/portrait/<id>`. It should use the user's session, check that they may see that entity, and log the access. Graph nodes then carry that path in the mapped property.
- **Or:** have the image host send `Access-Control-Allow-Origin` for the LinkX frontend origin (not `*` for personal data), along with the image's `Content-Type`.
- **Limits:** JPEG or PNG; about 1 MB at most (the report scales them to 320 × 400 px).

**Verify:**
1. Map a portrait property, open a graph whose top entities have portraits, and generate the report: the photos appear in the Profiles cards.
2. A portrait the user may not see returns 403, and its card shows the placeholder.

**Frontend once done:** nothing further. `loadPortrait` already loads with `crossOrigin="anonymous"` and no referrer, and falls back to the placeholder after 5 s or on any error.

### B-27. Apply the analyst's dataframe filter before ingestion (`dataframe_filter` on `stream`)
> **Done** (2026-11-20).

**New frontend feature (2026-11-19, not in production):** the Source window's Dataframe page has **Filter dataframe…** in its "Actions and Dataframe information" card. Before starting the stream, the analyst can:
- strip columns (they are not ingested or analysed);
- keep or remove rows by conditions;
- clean up (trim spaces, drop rows with empty values in chosen columns, drop duplicate rows).

The browser only knows the dataframe's column names (`create_DF` returns no values), so it cannot filter the data itself. It sends the filter as a specification with the stream request, and the Service must apply it.

**What the frontend sends:** the existing `POST /live_batch_files { id: 'stream', session_id, value: { …, dataframe_filter } }`. `dataframe_filter` is present only when the analyst set a filter:

```jsonc
{
  "version": 1,
  "drop_columns": ["NOTE"],                       // columns not ingested
  "row_filter": {                                  // or null
    "match": "all" | "any",                        // AND / OR across conditions
    "action": "remove" | "keep",                   // remove matching rows, or keep only them
    "conditions": [
      { "column": "CHANNEL", "operator": "in", "values": ["ATM", "test"] },
      { "column": "AMOUNT", "operator": "between", "values": ["100", "5,000"] },
      { "column": "DATE", "operator": "is_empty" },
      { "column": "NAME", "operator": "contains", "value": "ltd" }
    ]
  },
  "trim_whitespace": true,
  "drop_empty": ["ACCOUNT"],                       // rows with an empty value here are removed
  "drop_duplicates": true                          // across the kept columns
}
```

- **Operators:**
  - `equals`, `not_equals`, `contains`, `not_contains`, `starts_with`, `ends_with` take `value`;
  - `in` and `not_in` take `values` (at most 50);
  - `gt`, `gte`, `lt` and `lte` take `value`;
  - `between` takes `values: [low, high]`, inclusive;
  - `is_empty` and `not_empty` take nothing.
- **Comparisons:**
  - text compares case-insensitively, after trimming when `trim_whitespace` is on;
  - ordered operators take a number (thousands commas allowed) or an ISO date `YYYY-MM-DD[THH:MM[:SS]]`;
  - "empty" means null, NaN or a blank string.
- **Order of application:** trim, then strip columns, then drop rows with empty values, then the row conditions, then drop duplicates.
- **Validation the frontend already does** (please enforce it too):
  - every column named exists;
  - at least one column is kept;
  - the action's own columns (mapping source and target) are not stripped;
  - at most 20 conditions;
  - values are at most 200 characters.
- **Realtime:** apply the same filter to every incoming batch.
- **The source data is never changed:** the filter applies to what this stream ingests.

**Request:**
1. Read and apply `value.dataframe_filter` in the `stream` handler, before ingestion, the mapping and the rules.
2. Reject a bad filter with a clear message before ingesting anything: `400 { message: "invalid_dataframe_filter", detail: "<what is wrong>" }`. The frontend shows it in the Dataframe page.
3. Report the effect in the stream log and in the job result: `[Info] Dataframe filter: kept <rows> of <total> rows, <columns> of <total> columns`. Also include `filter: { total_rows, kept_rows, kept_columns }` in `/jobs/:id`.
4. Record the filter with the run (H-2 task record, `dataframe_filter`), so an audit shows what was excluded from the analysis.

**Verify:**
1. Strip a column and remove rows where `CHANNEL is one of ATM`. The ingested data has neither the column nor those rows, and the log line gives the counts.
2. A filter naming a column that does not exist is refused with `invalid_dataframe_filter`, and nothing is ingested.
3. A stream without `dataframe_filter` behaves exactly as today.

**Frontend once done:** nothing further. The filter and its validation are already built (`src/features/source/lib/dataframeFilter.js`, `DataframeFilterDialog.jsx`).

### B-28. Preview a dataframe filter's effect (`preview_DF_filter`, P2)
> **Done** (2026-11-20). The optional `columns` part is not built yet.

**Same feature as B-27.** The filter popup has a **Count rows** button, so the analyst can see how many rows a filter keeps before starting the stream. Until the Service answers it, the popup says "The Service cannot preview a filter yet; it is applied when the stream starts".

**Request:** `POST /live_batch_files { id: 'preview_DF_filter', session_id, value: { session_id, dataframe_filter } }`. It is the same filter as B-27, counted on the session's dataframe without ingesting anything. It returns:

```jsonc
{ "message": "success", "results": { "total_rows": 12500, "kept_rows": 9800, "kept_columns": 11 } }
```

- Same validation and error as B-27 (`invalid_dataframe_filter`).
- **Realtime (broker) dataframes:** answer `{ message: "preview_not_available", detail: "live source" }`. The popup then shows the message.
- **Optional, for later:** `columns: [{ name, type, empty, distinct_sample: [...] }]`. This would let the popup offer value pickers instead of free text.

**Verify:** the counts match what B-27 then ingests for the same filter.

**Frontend once done:** nothing further. `previewDataframeFilter` in `src/services/sourceApi.js` already reads `kept_rows` / `total_rows` / `kept_columns`, and treats 404 / 405 / 501, or an answer without counts, as "not available yet".

### B-29. Use a manual run as an alert's analysis ("Use as feedback for alert…", P2)
**Background:** analysis-results-plan Phase 5 has two actions on a finished manual run in Tasks. **Save as evidence** is H-6 and is built. The second, **Use as feedback for alert…**, lets the analyst attach a run they already made to one of their assigned STR alerts, so the alert can go straight to Extract results and Report back without running again. The Service has no way to do this: H-5 refuses a `task_id` that is not the alert's latest run (`stale_task`), and only H-4 runs create an alert's run.

**Request:** `POST /api/v1/reports/parent/<alert_id>/analysis { task_id }`. It adopts the caller's completed task as the alert's run:
- the alert becomes `analysed`, with the task's `flags`, `verdict` and session;
- `parent_alert_updated { alert }` follows;
- the same refusals as H-4, plus `409 task_not_completed` and `409 task_expired`.

Or say this should not be offered.

**Frontend until then:** the action is not shown.

### B-30. Count analysis sessions as the frontend does (H-8, P1)
**Analyst decision 2026-11-20:** the Service's limit must be at least as strict as the frontend's, since the Service is what enforces it.
- **The frontend counts** toward the 3 sessions per analyst:
  - every open Source window, idle or not (each holds a source session on the Service);
  - every background stream;
  - every running quick analysis (none exist on the Service yet: B-35);
  - every alert run.
- **The Service counts today:** running streams and alert runs only.

**Request:** count the same things: open source sessions (`/init_source` until `/close_source_window` or cleanup), running streams and alert runs, plus quick analyses once B-35 exists.
- Refuse with `429 { code: "session_limit", limit, in_use, detail }`.
- Return it from `/init_source` too, so opening a fourth Source window is refused.

**Verify:** with 3 Source windows open and idle, a 4th `/init_source` and an alert run are each refused with `session_limit` (and a quick analysis, once B-35 exists).

**Frontend:** already counts this way (`getSessionUsage`, `src/features/tasks/lib/taskRegistry.js`). `429 session_limit` is shown with its `detail`.

### B-31. Say when a graph is archived (`graph_archived`, H-1, P2)
**Analyst decision 2026-11-20:** a graph moved to cold storage after 180 days is shown as **archived**, not as "no graph".

**Request:** every report record carries `graph_archived: true` when its graph was archived (`has_graph` is then `false`); `false` otherwise.

**Frontend:** reads `graph_archived` already. The evidence detail shows a disabled **Graph archived** button that explains it.


### B-32. Row progress on a running task (`rows_done` / `rows_total`, H-2, P2)
**Background:** a running task in Tasks now shows **In progress (400/10,000)**: rows analysed out of rows to analyse. The Service has no progress field, so the frontend reads two stream log lines:
- `Dataframe filter: kept <rows> of <total> rows, …` gives the total;
- `Inserted Neo4j batch <n> (<rows> rows)` adds to the done count.

This is fragile:
- a change in wording silently removes the count;
- it only works where the log is streamed into this browser: not for a task loaded from `GET /api/v1/tasks`, another device, or an alert run;
- live (continuous) streams write no such line.

**Request:**
1. Put `rows_done` and `rows_total` on the task, `null` when unknown. `rows_total` is the row count after the dataframe filter.
2. Send them in `task_updated`, at most about once per batch.

**Until then:** please keep those two log lines' wording stable.

**Frontend once done:** read the task fields first; keep the log reading only as a fallback (`src/features/source/lib/rowProgress.js`).

### B-33. Say why a user create or update is refused (`/auth/admin/users`, P1)
**Reported 2026-11-21:** creating a user from Settings ▸ Users fails with a bare `validation_error`. The frontend sends the same body as production `src/App.jsx`:
- `username`: 3–120 characters;
- `password`: at least 8 characters, no whitespace or control characters;
- `display_name`;
- `roles`: one of `superuser`, `admin`, `analyst`, `viewer`;
- `permissions`: keys from `GET /auth/admin/permissions`;
- `is_active`.

The answer carries no reason, so neither the analyst nor we can tell which field is wrong.

**Request:**
1. Put the reason in the refusal: `400 { message: "validation_error", code, detail, invalid_fields: [...] }`. Example codes: `username_taken` (or `409`), `invalid_username`, `password_policy` (with the rule in `detail`), `unknown_permissions` (list them), `invalid_roles`, `cannot_grant_permissions`.
2. Publish the rules the frontend must check before sending:
   - the password policy;
   - the username pattern;
   - the roles each caller may create;
   - whether an admin may grant permissions they don't hold;
   - whether service-only keys (`alerts:ingest`, `auth:verify`) may be assigned.
3. Say which field this particular refusal was about.

4. Say whether an escalation rule exists today. We asked for one in B-1, and you have not confirmed it: an actor may grant (and remove) only permissions it holds, on create and on update. The frontend already behaves as if it does; that may or may not explain this refusal. Say whether `superuser:manage` holders are exempt. Confirm that an account without `superuser:manage` may not change an `admin` or `superuser` account.
5. Is there an admin endpoint to unlock an account (`is_locked`)?

**Frontend:**
- Shows whatever `detail`, `code` or `invalid_fields` the Service sends, worded (`getUserAdminErrorMessage`, `src/services/apiErrors.js`).
- Since 2026-11-21:
  - grants only permissions the signed-in account holds (others are locked in the picker);
  - locks Edit and the on/off switch for `admin`/`superuser` accounts without `superuser:manage`;
  - no longer sends the username as the display name of an account that has none.
- Will tighten its checks once the rules are published.

### B-34. Keep icon sets on the Service, shared by everyone (`/libraries/icon_sets`, P2)
**Reported 2026-11-23 (analyst request).** Libraries ▸ Icon sets lets an analyst make sets of node icons by uploading images, and offers them in the Graph window's icon album beside the built-in set.

**Today (frontend only, no backend involved):**
- The built-in set is static files (`public/graph_icons`, 103 icons), organised by category in the frontend.
- Custom sets are kept in the browser (`localStorage`, key `linkx.graph.icon_sets.v1`): up to 20 sets, 200 icons a set, 100 KB an image, 3 MB in all.
- A custom icon is put on a node as a `data:image/…` value in the node's `image`, exactly as the existing "Upload an image" does. So a graph that uses one is self-contained: saving, exporting or opening it elsewhere needs nothing from the library.
- A set moves between browsers as a file (`*.lxicons.json`: `{ kind: "linkx-icon-set", version: 1, name, description, icons: [{ name, src }] }`).

**The gap:** a set exists only in the browser it was made in. Two analysts do not see each other's sets, a cleared browser loses them, and there is no one to decide which sets an organisation uses. The tab is therefore labelled **Device**; the plan (`libraries-plan.md` §3) has it as **System**.

**Request:**
1. Store icon sets on the Service, per deployment (not per session):
   - `GET /libraries/icon_sets` → `{ sets: [{ id, name, description, enabled, updated_at, updated_by, icons: [{ id, name, url, bytes }] }] }`. Needs `config:read`.
   - `POST /libraries/icon_sets` `{ name, description }` → the new set. Needs `config:write`.
   - `PATCH /libraries/icon_sets/{id}` `{ name?, description?, enabled? }`.
   - `DELETE /libraries/icon_sets/{id}`.
   - `POST /libraries/icon_sets/{id}/icons` (multipart, one or more files) → the icons added, and for each file refused, why.
   - `PATCH` and `DELETE /libraries/icon_sets/{id}/icons/{icon_id}` (rename, remove).
2. Serve each icon from the Service's own origin (`url` above), with a cache lifetime and a content type of the image. The frontend never loads icons from another host.
3. Check uploads on the server, with the same rules the frontend applies, so they cannot be bypassed:
   - types: SVG, PNG, JPEG, WebP, by content and not by extension;
   - size: 100 KB an image (say if you prefer another limit, and publish it);
   - SVG cleaned: no `<script>`, `<foreignObject>`, event attributes, external references or embedded documents.
4. Publish the limits (sets, icons per set, bytes) in the list answer, so the frontend shows the Service's numbers instead of its own.
5. Say who may manage sets. We suggest `config:write`; a dedicated `libraries:manage` permission is welcome if you prefer.

**Decision we need from you:** how a graph refers to a shared icon.
- **(a) Keep embedding** the image in the node (`data:image/…`), as today. Graphs stay self-contained and nothing else changes; the cost is a larger graph when one icon is on many nodes.
- **(b) Refer to it** (`icon_set_id` + `icon_id`, or the `url`). Graphs are smaller and an icon can be updated in one place; but a graph then depends on the library, so deleting a set, exporting a graph (`.lxg`, B-25) and the report's images (B-26) all need a rule.
We recommend (a) for now, and (b) only if graph size becomes a problem.

**Until then:** the feature works as described under "Today".

**Frontend once done:**
- Read and write sets through these endpoints instead of `localStorage` (`src/features/graph/lib/iconSets.js` is the only place that stores them).
- Label the tab **System**, show who last changed a set, and lock the management actions without the permission.
- Offer a one-time "Send this browser's sets to the Service" for sets made before.

### B-35. Time-limited runs for the quick analysis panel (`stream` limits, P2)
**Analyst decisions 2026-11-24.** The quick analysis panel is a light way to check a small amount of data. It uses the **formal analysis pipeline** (same rules, permissions, tasks and evidence), not a second one, with these limits:
- **File:** one file, 5 MB at most.
- **Batch:** the last hour.
- **Realtime:** the next 15 minutes, counted from the start of the run.
- **Rule and connections:** the session configuration's defaults, as in a Source window (Link Analysis with the configured rule).

**Today:** the panel runs nothing. It used to show simulated progress and findings; those were removed on 2026-11-24. No call to the Service has ever come from it.

**Why the Service has to do this:**
- A realtime stream ended by a browser timer keeps running when the tab closes or the network drops.
- A time limit made with `dataframe_filter` (B-27) needs a date column and, as far as we can tell, is applied after the source is read, so the run is not light.

**Request:** an optional `limits` on `POST /live_batch_files { id: 'stream', value: { …, limits } }`, proposed as:

```jsonc
{ "max_duration_seconds": 900 }                 // realtime: stop after this long
```

and, on `create_DF` for a batch source, `limits: { "last_seconds": 3600, "time_column": "optional" }`.

1. **Realtime:** start from new messages only. Stop the run when the time is up, whether or not the browser is connected, and finish it as a normal `completed` task with its verdict and flags. Not `terminated` or `failed`. A run that received no rows completes with 0 rows.
2. **Batch:** read only the last hour from the source. Say which time you use for each source: Kafka message time, the domain's `date_column`, or the file time on HDFS. Say what happens where a source has no usable time (REST API). Refuse it rather than reading everything.
3. **File:** say whether you want a row limit as well. A 5 MB Parquet or XLSX file can hold many rows.
4. **Task:** mark the run (`origin: "quick"`, or a `quick: true` flag) and record the limits and the time covered (`window_start`, `window_end`), so the result can say what it covers.
5. **Enforce the limits on the Service** for a marked run, and refuse with `400 { code: "quick_limit", detail }`. The frontend's own checks can be bypassed.
6. **Session limit:** a quick run counts as one session (B-30) and frees it when it ends.

**Questions:**
- Which of these inputs can do it today: Kafka, REST API, HDFS?
- Does a realtime stream already have any way to end by itself?
- Is the rule in the session configuration enough to start, or must the rule come from `create_DF`'s list?

**What the result will say:** "No flags in this window", never "Clean". A short window cannot show patterns that need history (dormant-to-active) or longer periods (smurfing). Please do not return the verdict `clean` for a quick run; `undetermined` with empty `flags` is right, unless you prefer another word.

**Verify:**
1. Start a realtime quick run and close the browser. It ends by itself after 15 minutes as `completed`, and its session is free.
2. A batch quick run ingests only rows from the last hour, and the log gives the time range.

**Built by the Service (round 1, section D), and in the frontend 2026-11-25** (`src/features/quick/lib/quickRun.js`, `WorkspaceHome.jsx`): file, Kafka last hour, Kafka and REST live. Not run on the live Service yet.
- `create_DF` carries top-level `quick: true`; `stream` carries `value.quick: true`, and `listen_realtime: true` when live. No limits are sent. A live run makes no `create_DF`.
- Result wording: "No flags raised, in this short run only", never Clean.

### B-36. Send the "GPU drawing allowed" setting (`graph_gpu_allowed` in the configuration, P3)
**Found 2026-11-24.** Libraries ▸ Graph rendering reads `graph_gpu_allowed` from the session configuration, so an administrator can turn GPU drawing off for everyone (L-B2 in `libraries-plan.md`). We found no request to the Service for it, and do not know that it sends it.

**Today:** when the key is missing, GPU drawing is not restricted and the page says "Not set".

**Request:**
1. Say whether the configuration carries `graph_gpu_allowed`. If not, add it (`true` / `false`, default `true`), saved like other configuration keys with `config:write`.
2. Keep it in the answers of `/init`, `/configuration` load and save.

**Frontend once done:** nothing to change to honour it: `false` already turns GPU drawing off, and open graphs follow. A control to change it would be added to the Configuration window.

### B-37. Open a finished run's graph without its Source session (`task_id` on `/get_graph`, P1)
**Reported 2026-11-24:** Tasks ▸ Show graph on a completed run failed with "Neo4j tool_credentials missing for session 1_111378". On another run, with its Source window still open, the graph came back with no nodes.

**What the frontend does (tested):**
- A finished run's graph is asked for by its Source session only: `/get_graph { id: "relationship", source_id, relationship: "*" }`.
- It sends `/close_source_window` when the Source window closes, and when a background run ends. That may end the session's credentials; please confirm.
- Source session ids are `<window number>_<main session>`. Window numbers restart at 1 on every page load, while the main session is kept. So after a reload, or in a second tab, a new Source window sends `/init_source` for an id an earlier run already used. Production numbers its windows the same way.
- Two runs with the same id send identical graph requests.

**Changed in the frontend (2026-11-24):**
- Show graph is offered only while the run is going in this page, or once it has completed while its Source window is open. It is not offered for tasks listed by the Service.
- Source window numbers are no longer reused: each `/init_source` sends a number this main session has not used before, counted in the browser across reloads and tabs. Numbers therefore grow past 3. A browser that stores nothing still restarts at 1, so request 2 below still matters.
- When the page goes away (reload, tab closed), it sends `/close_source_window` (`reason: "page_closed"`, keepalive) for each open Source window, next to the `end_session` of a running stream; the two may arrive in either order. A completed background run keeps its session until it is saved with its graph or released (`reason: "background_task_released"`).
- **Restore workspace:** after a reload or sign-in the analyst may restore the last windows. Each Source window is opened with a new `/init_source`, one after the other.
- For a completed run it now sends `/graph_link { id: "link" }` first, then `/get_graph`. Production does too: it has no "completed" stream state, so a completed run stays linkable until it is terminated, fails or its window closes.

**Request:**
1. Accept `task_id` on `/get_graph`, and answer with that run's graph only, using the task owner's saved Neo4j login. It should work after the Source window is closed, after a reload, and until the task is archived. Same permissions as reading the task.
2. Say what `/init_source` does to an id already in use: does it clear its credentials or its data? Please refuse it or return a new id instead.
   Please also confirm that window numbers above 3 are accepted, and that `/close_source_window` is safe before, after or without an `end_session`.
3. Say exactly when a session's `tool_credentials` are removed: `/close_source_window`, sign-out, idle timeout, a restart, or a time limit.
4. Confirm that `/graph_link` is accepted for a completed run, and that `*` then returns its nodes even when it has no relationships (follow-up item 6).
5. Confirm that a configuration save **merges**: the frontend, like production, leaves out masked passwords, their `*_ref` and `tool_credentials`. They must not be removed by a save that omits them.

**Verify:** run an analysis, close its Source window, reload, and open its graph from Tasks. Then run a second analysis: the first task still opens the first run's graph.

**Frontend once done:** send `task_id` and offer Show graph for every completed task again.

### B-38. Seats for unattended runs ("Keep running while I'm away", P1)
**Decided by the analyst (2026-11-25).** A run goes on without its owner's browser only with a seat granted by the Service; asked for on purpose, run by run; one run per user. The frontend is built and stays disabled until these exist.

**Requests**
1. `GET /api/v1/unattended-seats` (any signed-in analyst with `analysis:run`) -> `200 { seats: { total, available } }`, whole numbers. `404` means "not offered".
2. `POST /api/v1/tasks/<task_id>/unattended { "on": true | false }` (the task's owner) -> `200 { task, seats }`, with `task.unattended` as it now is.
   - Grant it atomically: two requests for the last seat give one seat.
   - Turning off is always allowed, and asking twice for the same run changes nothing.
   - Refusals: `409 { code: "unattended_no_seat" }`, `409 { code: "unattended_limit" }` (the user has another run with a seat), `409 { code: "unattended_not_allowed", detail }` (this kind of run), `409 { code: "task_not_running" }`, `403` for someone else's run.
3. `unattended` (boolean) on every task, in `task_updated` and `GET /api/v1/tasks`. Send `task_updated` when a seat is given, turned off or taken back.
4. A socket event `unattended_seats { seats: { total, available } }` when the numbers change (optional; the screens ask every 30 seconds while the switch is in sight).
5. A run with a seat is not stopped by a disconnect, a closed tab, a token's end, `/auth/idle-timeout` or `/auth/logout`. Its source session is kept until it ends (and its graph, B-37).
6. The seat is free when the run ends, is turned off, or reaches your maximum time.

**Checks**
1. Turn it on, close the browser for 5 minutes, sign in again: the run went on or ended by itself.
2. The same without it: the run was stopped.
3. With every seat taken: refused, and the switch says so.
4. A second run of the same user: `unattended_limit`.

### B-39. A live quick run analyses while it listens (Question, P2)
**Analyst decision 2026-11-25:** a live quick run (Kafka or REST, 15 minutes) ingests and analyses at the same time, as a Source window's realtime run does, and not only at the end.

- **What we found:** realtime runs log `Live analysis batch <n> flags: {…}`, and the task's `flags` are provisional per batch (H-7). Your round 1 answer says a live quick run ends "with the full analysis"; your round 2 table says "as batch or realtime". Neither says whether a **quick** live run does the per-batch analysis.
- **Please confirm** that it does, with the same log lines and `task_updated` flags. If not, please build it.
- **Please also say** whether a live quick run needs a `create_DF` first. We send none, as your table says; a Source window's realtime run makes one.

**Verify:** start a live quick run on a topic with messages that match the active rule. Flags show in the panel before the 15 minutes are over.

**Frontend:** built. The panel shows the rows and flags of each batch while the run goes on, from the task and, until it has them, the log.

---

**Status after the Service's response of 2026-11-25** (`service-response-2026-11-25.md`, reviewed in `service-response-review-2026-11-25.md`). "Built" is the Service's word and live once it is deployed; not tested by us.

| Status | Items |
|---|---|
| Built | B-1, B-2, B-3, B-5, B-6 (Source routes), B-7, B-9, B-15, B-16, B-17, B-19, B-23 and B-24 (as `/domain-config` `presentation`), B-31, B-32, B-33, B-35 (narrowed) |
| Refused | B-26, B-29, B-30, B-36 |
| Later | B-4, B-8, B-10, B-11, B-12, B-13, B-14, B-25, B-34 |
| Answered before | B-18 (H-11 to H-17) |
| Built in round 2 | B-37, B-38 |

**Round 2 answered 2026-11-25** (`service-response-round-2-2026-11-25.md`, reviewed in `service-response-review-round-2-2026-11-25.md`): B-37 **built** (24 hours), B-38 **built** with the Service's limits (a quarter of the workers' capacity, 60 minutes, batch only).

**Round 3 written 2026-11-25** (`backend-round-3-2026-11-25.md`): B-39 as R3-1, quick run questions, Phase 6 decisions (C0), requests and questions (C1 to C11; own column mapping and `settings_used` are new). Our plan: `phase6-plan.md`. Waiting for the answer.

**Round 3 answered 2026-11-25** (`service-response-round-3-2026-11-25.md`). All eight stances agreed (`frontend-reply-round-3-2026-11-25.md`).

| Status | Items |
|---|---|
| Live | B-39 (live quick runs analyse per batch), B-40 (account saves, alert runs on domain settings only, WANGIRI), B-44 (Domains page: versions, presets, keys, mapping lists, history), B-45 (domain access), B-46 (`credentials_cleared`), B-47 (`domain_config_changed`, audit; B-11 and B-13 for domain settings), B-48 (`rule_not_available`) |
| Live (second deployment of 2026-11-25) | B-41 (`dataframe_mapping`, one dataframe, only missing fields), B-42 (`settings_used`), B-43 (`columns:override`, `mapping:override`, restore) |
| Later | B-4, B-10 (exists, report if not), B-11 and B-13 for the session |

Frontend for B-40 to B-48: built 2026-11-25, not run on the live Service. Next free number: **B-49**.

---

### B-49. Domains managed by a superuser (Service round 4, `domains:manage`)

**Asked by the Service** on 2026-11-26 (`service-request-round-4-2026-11-26.md`); our answer is `frontend-reply-round-4-2026-11-26.md`. Proposed routes: `GET /domains`, `GET /rule-sets`, `GET/PATCH /domains/<id>/profile`, `POST /domains`, `…/profile/history`, `…/deactivate`, `…/activate`; events `domain_config_changed` `section: "profile"` and `domains_changed`; refusal `domain_inactive`.

**We asked in return:** confirm `/auth/login` with auto-login on and the token lifetime; whether `/auth/logout` of the shared auto-login account ends other visitors' sessions; unique display names; what deactivation does to open sessions; refuse deactivating a domain still in use; field names and `type` values; `domains_changed` payload; a code for refused rule uploads.

**Frontend:** built 2026-11-26 against the proposal (Configuration ▸ Domain profiles; selectors read `GET /domains`; sign-in page after Sign out when auto-login is on). Hidden while the routes answer 404. Not run on the Service.

**Answered 2026-11-26** (`service-response-round-4-2026-11-26.md`): all **Next** (live with the Service's next deployment). Display names unique, `domain_in_use`, rule-upload codes: Next. Our field names refused (we use theirs); no refresh route for password sign-ins. `/auth/logout` ends every session of the account, so the auto-login account now signs out without it (and without `/auth/idle-timeout`); this browser's Source window sessions are closed instead. Frontend aligned the same day.

---

### B-50. Tasks ended per day, counted by the Service (Live 2026-12-02)

**Why:** the System panel's "tasks ended, last 7 days" chart is counted from the tasks the app holds, and it holds its last 50 (`MAX_TASKS`, `taskRegistry.js`). For a busy analyst, and for a supervisor's "All tasks", the earlier days of the week can be short. The panel says so on the card when that can be the case (`weekMayBeShort`, `dashboardModel.js`), but cannot give the true count.

**Asked:** a count by day, for example `GET /api/v1/tasks/summary?scope=mine|all&days=7` → `{ days: [{ date: "2026-11-26", completed, failed, terminated }] }`, with `scope=all` under `tasks:read_all` as for `GET /api/v1/tasks`. Days in the Service's time zone, named in the answer. Running tasks are not needed.

**Frontend until then:** the chart counts what the app holds and carries the note. Asked 2026-11-26; **sent 2026-12-02** in `backend-prompt-b50-b51-b55-bundle-2026-12-02.md`; **live 2026-12-02** (`service-response-b60-b50-b51-b55-2026-12-02.md`).

---

### B-51. Multi-language: the user's language and coded messages (Live 2026-12-02)

**Why:** the frontend is becoming multi-language (English, Amharic, Afaan Oromo, Tigrinya first; more later), chosen per user. Plan: `multi-language-delivery-plan.md`.

**Asked:**
1. A `preferred_language` on the user (BCP 47 tag, e.g. `am-ET`), returned with the signed-in user and changeable by the user themselves (for example `PATCH` on the user's own profile). The Service accepts only tags from a list it holds, so the two lists match.
2. A `code` and named `params` on every message a user may see (refusals, `detail`, socket notices), so the frontend can translate it. The English text stays as a fallback.
3. Display names that must be unique (domains, users) compared in a normalized form (NFKC, case-folded, look-alike characters treated as the same), so names that only look alike are refused.
4. Exports and audit records keep locale-neutral values (ISO 8601 with time zone, codes, raw numbers).

**Frontend until then:** the choice is kept per user in the browser; Service text that has no code is shown as it arrives under a translated generic line. Written 2026-11-27; **sent 2026-12-02** in `backend-prompt-b50-b51-b55-bundle-2026-12-02.md`; **live 2026-12-02** (`service-response-b60-b50-b51-b55-2026-12-02.md`).

---

### B-52. The Analyst note, kept by the Service (private to its user)

**Why:** the Analyst note (a sticky note over the workspace, 300 words at most) must follow the user to any computer and come back at every sign-in. Keeping its text in the browser was refused: on a shared computer anyone could read it there, and it can hold names and account numbers. Owner's decisions 2026-11-27: it is a **private scratchpad**, not a record (only its user can read it; supervisors and auditors cannot), and it comes back on its own, not through the "Restore your last workspace?" question.

**Asked:**
1. `GET /api/v1/me/analyst-note` → `{ text, version, updated_at, expires_at }`; no note: `text: ""`, `version: 0` (200, not 404).
2. `PUT /api/v1/me/analyst-note { text, version }` → `{ version, updated_at, expires_at }`. `version` is the one last read; another one answers **409 `version_conflict`** with `current: { text, version, updated_at }` (changed in another tab or on another computer; the user chooses which to keep).
3. `DELETE /api/v1/me/analyst-note?version=<n>` (the note cleared); none there: 200 as well.
4. One note per user, for the signed-in user only: no route reads another user's note, whatever the permission. A user removed or without access: their note is deleted.
5. The Service checks the text itself: at most 300 words (`\S+` runs) and 6000 characters (**400 `note_too_long`** `{ limit_words }`); control characters but line break and tab removed.
6. Encrypted at rest. **Deleted 30 days after its last change** (`expires_at`); the figure is the owner's to change.
7. Audit: who read, saved or cleared their note, and when, **never the text**. The text is never written to logs or error reports.
8. A rate limit per user (saves come about a second after typing stops; one a second is plenty), answered 429 as elsewhere.
9. Saves may arrive with `keepalive` as the page closes: no other header than the usual ones.
10. The shared auto-login account (and any other shared account): no note. All three routes answer **403 `note_not_available`**; the frontend then keeps the note in the tab only.

**Sent:** the prompt for the Service is `backend-prompt-b52-analyst-note-2026-11-27.md` (2026-11-27); its answer is expected as `service-response-b52-2026-11-27.md`.

**Answered 2026-11-27: Built** (Service `8efa11c`, live with the next API deployment; `service-response-b52-2026-11-27.md`). Differences, all already handled by the frontend: `DELETE` needs `version` and answers `409` too; `400 validation_error` for a bad version; `503 note_unavailable` without an encryption key (shown as not saved, retried); `429 rate_limited` at 5 saves per 5 seconds; `423 session_locked` while locked (retried after the unlock). Aligned the same day: a note that expired while shown (`409` with `current.version: 0`) is saved again as a new note instead of showing a conflict. **Note:** everyone on the shared auto-login `admin` account gets `note_not_available`, so their note stays in the tab until they sign in with their own account. Live test owed.

**Frontend:** built 2026-11-27 against this proposal (`services/analystNoteApi.js`, `workspace/lib/analystNote.js`): saved about a second after typing stops, retried every 10 seconds when not saved, sent at once when the page closes or the user signs out, and leaving with an unsaved change is warned about. The browser keeps only where the note sits and whether it is open. **Until the routes exist (404):** the text is kept in that browser tab only, gone when the tab closes or the user signs out, and moved to the Service once the routes answer if the Service has none. Not run on the Service.

---

### B-53. Opening evidence from the parent, and evidence versions

**Why:** the parent and sibling services see only a 25-node sample of an evidence graph. **Open app** on the parent must open LinkX in a new tab, sign the user in through the parent's single sign-on, and show that evidence with its whole graph open. Evidence is then changed the way STR results are: saved explicitly, as a new version, with a history; Reset can put back the original, saved the same way. Owner's decisions 2026-11-27: the original is never overwritten; the Evidence Report draws the current version marked and with its history; saving needs `evidence:edit`; the parent is told of each version; a launch only opens. Design: `parent-launch-and-evidence-versions-plan.md`.

**Asked (full contract in `backend-prompt-b53-parent-launch-2026-11-27.md`):**
1. `POST /api/v1/launch-tickets` (parent's service account only) → a single-use, 60-second ticket tied to one parent user and one record, and the URL `…/#launch=<ticket>`.
2. `POST /auth/launch/redeem { ticket }` → the `/auth/sso/exchange` answer plus `target`; `launch_ticket_invalid` (used, expired or unknown alike), `no_linkx_account`, `target_not_available`.
3. The parent user → LinkX user mapping (handoff §3 question 1).
4. Evidence versions: `GET …/evidence/<id>/versions`, `POST …/evidence/<id>/versions { base_version, graph | from_version: 0, note }`, `409 version_conflict`, `403 evidence:edit`; `version` on the graph route; `current_version` and `modified` on the evidence list.
5. The parent told of each version (`evidence_version_saved`).
6. `Content-Security-Policy: frame-ancestors`, `Referrer-Policy: no-referrer` on the frontend's pages; audit of launches and versions; rate limits.

**Frontend:** built 2026-11-27 against this proposal, dormant while the routes answer 404. Not run on the Service. Sent: the prompt above.

**Answered 2026-11-27** (`service-response-b53-2026-11-27.md`): decided, **not built yet**; built once we confirm. **Refused:** sign-in by ticket. The ticket is a pointer, redeemed with the signed-in user's own token (`403 launch_wrong_user` keeps it for the right user), valid 5 minutes. **Changed:** ticket issued only to a service account with `launch:issue`; `get_graph` for evidence not chunked; save limits 20 000 nodes, 50 000 links, 16 MB (given as `limits` in the versions answer); `from_version` only 0; an archived original answers `410 graph_archived`; `evidence:edit` by role (analyst, manager, admin, superuser); `evidence_version_saved` off until the parent names its address. The SSO route is `POST /auth/exchange`; a parent user is `parent:<SSO subject>`. **Frontend aligned the same day** (owner: follow the Service), reply `frontend-reply-b53-2026-11-27.md`.

**Built 2026-11-27** (`86f7504`, `service-built-b53-2026-11-27.md`), live with the next API deployment. Confirmed: `423 session_locked` on redeem does not use the ticket. **Changed:** `/auth/exchange` takes exactly `{ code, code_verifier, redirect_uri }` (PKCE; the state is checked in the browser); `503 parent_oauth_disabled` until single sign-on is on. Fixed while building: `413 graph_too_large { limits }` or `413 payload_too_large { max_bytes }`; version 0 says `archived`; `get_graph` results carry a saved version's `positions`, `run_settings`, `view`; `<id>` may be the report id, the trace id or the reference. **Frontend aligned the same day:** PKCE verifier and state made and checked in the tab (`auth/ssoPkce.js`), exchange body as built; `423`/`429` on redeem keep the ticket with Try again; a saved version opens with its positions and view; an archived original is not offered; both `413` read. **Still owed by the Service / owner:** the parent's authorize address and client id (nothing starts a single sign-on until then), the frontend's address for `url`, the A3 headers, a test ticket. Reply `frontend-reply-b53-built-2026-11-27.md`.

---

### B-54. Sessions and credentials that get lost (investigation, P0)

**Reported by the owner 2026-11-29:** a session loses its configuration and its credentials (the Neo4j login) during work, mostly with several browsers, tabs or analyses.

**Measured on the live Service the same day** (full list and how to repeat it: `backend-prompt-b54-session-credentials-2026-11-29.md`):
1. A request without a valid token is answered as the default actor (`admin`, no permissions), never `401`; `/init` then hands out a new session, and `/api/v1/tasks` and the whole configuration are readable without a token.
2. `/init` answers an `existing_session` it does not continue with a new session and `200 success`: no reason, nothing carried over.
3. One main session per account: every browser of an account (every visitor of the auto-login account) gets the same one.
4. `/init_source` on a window number already open answers `200`: two browsers share a Source session, and either one's close or disconnect removes the other's Neo4j login.
5. The configuration shows a saved Neo4j password (`***` and a ref) that `/connect_to_tool` refuses (`password_required_for_new_host`) in every session.

6. `/auth/lock` locks the account: one idle browser answers `423` to every browser and visitor of the account.

**Asked:** `401` with a code for a dead token (E1); `/init` says why a session was not continued, and a replaced session keeps its content (E2, E3); a true saved-password marker (E4); `409 session_id_in_use` for an open Source session, or ids chosen by the Service (E5); where a typed Neo4j password is kept (E6); `session_ended` events and a status route (E7, E8); a renewal for password sign-ins (E9). Suspicions S1 to S6 and security concerns SEC1 to SEC8 are in the prompt.

**Frontend, changed 2026-11-29** (F1 to F10 in the prompt): `auth/tokenLifetime.js` (a token's length on the browser's clock), `auth/AuthContext.jsx` (a network fault no longer ends the sign-in or drops the session id; a lapsed auto-login token is renewed in the same session), `shared/session/SessionProvider.jsx` (no `/init` with a dead token; the session in use is the one asked for; a replaced session is said; a renewal keeps the session ready; no stale `/init` without a socket id), `services/sourceApi.js` and `SourceWindowBody.jsx` (a refused saved password empties the field). Tests: `auth/tokenLifetime.test.js`, `auth/AuthContext.test.jsx`, `shared/session/SessionProvider.test.jsx`.

`app/SessionLifecycle.jsx`: the shared auto-login account no longer sends `/auth/lock` (F10); a lock per browser is asked as E11.

**Answered and deployed 2026-11-29** (`service-response-b54-2026-11-29.md`; live at 12:35 UTC, checked item by item). All measurements confirmed, with four causes behind them: a window's disconnect or close cleared the main session's login and the window's data; a sign-out or idle time-out ended every session of the account, which `/init` then handed back as reused; the saved-password mark was always `***`; the tokenless default actor owned nothing. Built: `401` with a token code; `previous_session`, `carried`, `dropped` on `/init`; `client_id` for a main session per browser; window numbers chosen by the Service; the Neo4j login kept for account and host, `active_tool_password_set`, `credential_source`; `409 session_ended` and its notification; `GET /session/<id>/status`; `POST /auth/refresh` (12 hours at most); lock, unlock, sign-out and idle time-out per session with `session_id`. Not changed: `/auth/auto-login` stays open until single sign-on (SEC2); TLS is the owner's to schedule (SEC7); ids stay short.

**Aligned 2026-11-29** (`frontend-reply-b54-2026-11-29.md`): `client_id` on `/init` (`services/sessionApi.js`); no `window_id` for a new Source window, our own counter removed (`workspace/lib/sourceWindowIds.js` deleted, `openSourceSession.js`); `session_id` on the four auth calls, which the shared auto-login account sends again (`SessionProvider.jsx`, `SessionLifecycle.jsx`); `active_tool_password_set` (`source/lib/sourceConfig.js`); token codes on `401`, `session_ended` followed by `/init` and a notice of what was kept and dropped; `/auth/refresh` for a person's own sign-in (`AuthContext.jsx`). Run on the live Service with the frontend's own API functions: a session of its own, two windows numbered by the Service, Neo4j connected with the saved login, renewed, signed out per session.

**Found while aligning:** `/disconnect_tool` refuses `session_id` (`400 unknown_field`), so Disconnect tool failed; the frontend now sends `{ tool_name, source_id }`. Asked in the reply, with three smaller questions.

**Second round 2026-11-29** (`service-reply-b54-round-2-2026-11-29.md`, our answer `frontend-reply-b54-round-2-2026-11-29.md`): `/disconnect_tool` accepts `session_id` equal to `source_id` (`41d7beb`, live); `session_ended` is always the main session; a sign-out revokes only its own token; a session a browser keeps sending is continued however old. **Open:** the Service asks for the old window number on restore; we answered that the page closes its windows on leaving, that the number then answers `409` for some seconds and comes back empty, and that the stored layout keeps no number (owner's decision 2026-11-24), and asked which way it wants. **Owner's decision 2026-11-29: option A for now** (restored windows stay new sessions; nothing stored, nothing built). Production's Disconnect tool sends its whole form to `/disconnect_tool` and has most likely been failing; not changed.

**Not built yet:** the status route on screen (E8). **Confirmed by the owner in the browser, 2026-11-29:** two browsers on the same auto-login account work apart; the three checks passed (one's close or disconnect, one's idle lock, one's sign-out leave the other working), the sign-out seen separated.

---

**Round 4 (2026-11-30):** the owner chose to keep Source windows through a reload: `attach: true` on `/init_source` (Service commit `e76c7ca`), no close on `pagehide`, unshown windows closed after the restore. Built; falls back to a new window until deployed. Request `service-request-b54-round-4-2026-11-30.md`, reply `frontend-reply-b54-round-4-2026-11-30.md` (asks for the dataframe outline in the status).
Service reply (same day, `service-reply-b54-round-4-2026-11-30.md`): `attach` live 14:16; the status now carries each Source session's `dataframe` outline (commit `93e3b4a`, live once deployed). Frontend uses it when present; the tab-storage outline is only the fallback and is to be removed once `93e3b4a` is confirmed live. **Done 2026-11-30:** `93e3b4a` deployed (checked: the status carries `dataframe`); the browser keeps nothing of a dataframe any more.

### B-55. Each user's own inactivity times (Live 2026-12-02)

**Owner's decision 2026-11-29:** the idle warning, lock and sign-out times are a personal preference, like the theme, that any signed-in user sets for themselves. The session policy (`/auth/session-policy`, `config:write`) stays the organisation's and is the **ceiling**: a user may choose shorter times, never longer, so an idle workstation still locks within the organisation's limits.

**Today (frontend, built 2026-11-29):** Settings ▸ Preferences ▸ Inactivity; kept in the browser per user (`shared/session/personalIdle.js`), so it does not follow the user to another computer. The idle timer uses the user's times, each at most the policy's. Configuration ▸ System still edits the policy (with `config:write`) and says it is the ceiling.

**Request:**
1. `GET /api/v1/me/idle-preferences` → `{ idle_warning_ms, idle_lock_ms, max_idle_timeout_ms }`, each `null` when the user has set none (the policy's applies). Any signed-in user, for themselves only; never another user's.
2. `PUT /api/v1/me/idle-preferences` with the same fields (`null` clears one). Refuse a value above the policy's (`400 { code: "above_policy", field, max }`) rather than lowering it silently; refuse values out of range like the policy route does.
3. Say whether the Service itself acts on these times anywhere (it does not lock or sign out on its own today, as we understand round 2): if not, nothing else changes on your side.
4. The shared auto-login account: one preference for every visitor would be wrong; answer `403 { code: "not_available" }` for it, and the frontend keeps the times in the browser as today.

**Frontend once done:** read them at sign-in and save there instead of the browser; keep the browser copy only for the shared account. **Sent 2026-12-02** in `backend-prompt-b50-b51-b55-bundle-2026-12-02.md`; **live 2026-12-02**: frontend reads them at sign-in and saves changes there; the shared account keeps them in the browser.

---

### B-56. Analysts hold `config:write`, though their role does not (Done 2026-11-30)

**Found 2026-11-29** (read-only calls with the admin token): `GET /auth/admin/user-rules` gives the `analyst` role 18 permissions, without `config:write`, as round 2 said ("The `analyst` role does not hold `config:write`"). But `GET /auth/admin/users` lists `analyst`, `analyst1` and `analyst2` with 19, **with** `config:write`. `user_permissions_assignable` is `false`, so it is not a per-user grant made on screen. `manager` has no `config:write` either way.

**Effect:** an analyst who signs in sees Configuration as a writer (Tools, Rules, connection settings, Save). A save then carried the entity lists and was refused: `sensitive_keys` ("Only an administrator can change passwords and the trusted and risk lists. (pep_entities, sanction_entities)").

**Fixed in the frontend the same day:** a save by an account without `users:manage` leaves out all four entity lists (only `trusted_entities` and `risk_entities` were left out before), and the tool password is shown as saved or not, never to type, without `users:manage`.

**Request (2026-11-30):** please remove `config:write` from `analyst`, `analyst1` and `analyst2`, and from any other account that holds a privilege its roles do not give. The handoffs say analysts do not hold it: R2-18 ("The `analyst` role does not hold `config:write`, and neither does `manager`"; with `config:read` and `analysis:run` a save accepts only `domain`, `active_domain`, `fetch_columns`, `search_columns_strict`, `search_columns_fuzzy`), and round 3 (an analyst's own runs go through `columns:override` and `mapping:override`, D3/D4).

**It cannot be fixed on screen:** privileges are not assignable per user (`permissions_not_assignable`), and the Users screen never sends them (B-33). The owner tried changing `analyst2` to Viewer and back to Analyst: the account still has 19 privileges with `config:write` (checked read-only on 2026-11-30, all three accounts, `extra: ["config:write"]`). So a role change does not rebuild an account's privileges from its role.

**Please also say:** where the extra privilege is stored (a seed, a migration, a per-user field), and whether a role change should rebuild the privileges from the role. An account whose privileges differ from its roles' should not exist while `user_permissions_assignable` is `false`.

### B-57. Privileges by hand, on top of the role (Live 2026-11-30)

**Decided by the owner on 2026-11-30.** A `users:manage` holder may add a privilege the role does not give, or take away one it gives, for one account. Each change has a reason and is recorded; an addition may end on a date. The changes are kept apart from the role. Some privileges are never given by hand (`users:manage`, `superuser:manage`, `domains:manage`). No one gives what they do not hold, or changes their own. A role change says `keep` or `drop`.

**Full request:** `backend-prompt-b57-user-privilege-grants-2026-11-30.md` (contract, refusal codes, history route, questions, checks).

**Frontend:** built and tested (`lib/userGrants.js`, `UserGrantsEditor.jsx`, `UsersPanel.jsx`), switched off until `GET /auth/admin/user-rules` returns `grants.enabled: true`. Already live: the account list marks privileges that neither the role nor a grant explains (B-56's case).

**Answered and live 2026-11-30** (`service-response-b57-2026-11-30.md`, commit `3460320`): built as asked, with `config:write` role-only, UTC end dates, `role_permissions` on users, `invalid_grants`. B-56 fixed the same day (roles now give exactly what the code lists; analysts lose `config:write`, viewers `reports:read`). Frontend aligned; reply: `frontend-reply-b57-and-b54-round-3-2026-11-30.md`. The write checks of §7 are the owner's.

### B-58. A finished run's task stays "queued" for ever (Done 2026-12-01)

**Found 2026-11-30** (read-only calls). `GET /api/v1/tasks?scope=mine` lists task `e4ca48b3f6e542dd98ab9e0965494349` (user `admin`, `origin: analyst`, Link Analysis, batch, `source_session_id: 1_166432`) with `status: "queued"`, `lifecycle: "active"`, `started_at` and `updated_at` 2026-11-20 06:39:29, `expires_at` 2026-11-21 06:39:29. But its job `0fe1ddbe-0654-4c41-ae54-c204d4f3f09c` (`GET /jobs/<id>`) ended with `job_succeeded` ("analysis completed") at 06:43:43 the same day. The task record was never updated from its job, and it is still listed ten days after its `expires_at`.

**Effect:** every Tasks window (and its badge) shows one queued analysis that does not exist. The frontend shows the Service's status as it is; it is not a mock.

**Please:**
1. Correct this record: `completed`, with its `ended_at` from the job.
2. Say why the job's success did not reach the task (a worker restart? the deployment of that day?), and whether other tasks are in the same state. Of the 34 tasks we can see, this is the only one.
3. A task that is `queued` or `running` past its `expires_at`, or whose job has ended, should be reconciled from the job (or ended as `expired`) rather than listed as active.

### B-59. A quick batch from storage, kept to the last hour (Live 2026-12-01)

**Decided by the owner on 2026-11-30.** The quick panel should read the last hour from the session's configured storage (HDFS), as it does from Kafka. Proposal: today's files under the storage path, their rows kept to the last hour by the domain's date column, within the quick limits. The request is `create_DF { kind: "hdfs", value: [], quick: true, window: "last_hour" }`; the answer gains a `window` block; there are two new refusals (`no_time_column`, `no_files_in_window`); and the session configuration lists `quick_inputs`.

**Full request:** `backend-prompt-b59-quick-storage-batch-2026-11-30.md` (it also carries B-58, §9).

**Frontend:** built and tested; the Hadoop card stays disabled until `quick_inputs` lists `batch_storage`.

**Answered and live 2026-12-01** (`service-response-b59-b58-2026-12-01.md`, commit `a11edc8`): the files written in the last hour (not today's), two more job-result codes (`storage_unavailable`, `no_storage`), and `window` in the job result. Frontend aligned the same day: wording, messages, and the hour, files and rows shown with the run. B-58 fixed by a reconciliation every minute; the frontend words `job_lost`.

### B-60. Viewers read System reports and Service evidence; rule changes weigh as much as the shared configuration (Live 2026-12-02)

**Decided by the owner on 2026-12-01.** (1) Since the B-56 fix the Viewer role has no `reports:read`, so view-only accounts can reach no graph. We ask for `reports:read` on the Viewer role, limited to System reports and Service evidence (not STR alerts), `get_graph` of those with `graph:read`, and the PDF and list exports refused to Viewers. (2) `remove_rule`, a rule upload and choosing the active rule should need `config:write` **and** `users:manage`, like a shared configuration save.

**Full request:** `backend-prompt-b60-viewer-reports-and-rule-weight-2026-12-01.md`.

**Frontend:** done the same day. View-only Reports shows only System reports and Service evidence, without Download list, Download report or Copy JSON. Libraries rule changes need both privileges. The demonstration Viewer holds `reports:read`.

**Answered and live 2026-12-02** (`service-response-b60-b50-b51-b55-2026-12-02.md`, commit `36ceddb`): the Viewer gets `reports:read_system` and `reports:read_evidence` instead of `reports:read` (which also writes); `get_graph` of a report now needs the matching privilege; the PDF and list exports cannot be refused on the Service (the frontend builds them), so hiding them stays a convenience; rule upload, removal and the active rule need `users:manage`. Frontend aligned the same day: Reports and each tab by these privileges; reply `frontend-reply-b60-b50-b51-b55-2026-12-02.md`.

### B-61. One switch for external access, for emergencies (Live 2026-12-03)

**Decided by the owner on 2026-12-03.** One control that cuts every outside party off at once when a leak is suspected, instead of revoking service accounts one by one. The Configuration ▸ System card **Remote requests** (`remote`) was meant for this, but nothing acted on it.

**Full request:** `backend-prompt-b61-external-access-switch-2026-12-03.md`.

**Answered and live 2026-12-03** (`service-response-b61-2026-12-03.md`):
- A dedicated route, `GET`/`PUT /api/v1/system/external-access`. `remote` is not the switch and stays off the screens.
- Changing it needs both `config:write` and `users:manage`, a person (`users_only`) and a reason of 1 to 500 characters. Each change goes to the security audit.
- While it is off, service-account tokens, the external API key and the parent's shared-secret sign-in are refused (`external_access_off`). Feedback to the parent is held and sent later; results to outside callers are kept, not sent. People signed in to the app go on working.
- Running work finishes.

**Frontend aligned the same day:**
- The **External access** switch (with both privileges, a reason dialog), and the administrators' banner.
- Refusal wording; held feedback worded.
- `external_access` never sent back in a save.
- The demo answers the route (`&external=off` starts it off).
- The manual chapter is updated.

Reply with three questions: `frontend-reply-b61-2026-12-03.md`.

### B-62 to B-65. From the quality audit's first survey (open, written 2026-12-03 for the owner to pass on)

**Found 2026-12-03** by the first survey of `quality-audit-plan-2026-12-02.md` (findings F-001 to F-028). The frontend fixes its own part; these need the Service.

- **B-62 (P1). A credential to unlock** when `lock_requires_reauth` is on; every route but unlock and sign-out answers `423` while locked (F-004). **Today:** unlock is a slide with the existing token. **Frontend until then:** the switch's wording is corrected. **Once done:** a password or SSO step replaces the slide.
- **B-63 (P1). Reports sort and search over the whole set, and one written rule for dates without a zone** (F-006, F-015). **Until then:** the screen says "this page". **Once done:** sort and search ask the Service; filters send UTC.
- **B-64 (P2). A record of exports** (`POST /api/v1/audit/exports`), since the browser builds them (F-017). **Once done:** each export sends it and can print the returned id.
- **B-65 (P2). The token out of `localStorage`** (cookie session or cookie-only refresh), asked as a question first (F-008). If refused or late: accepted risk for the owner, post-sale backlog.

The same file carries **18 checks (C-1 to C-18)** for the Service to answer (sign-in and sessions, permissions, data, records and transport): its answers are the audit's evidence for the checks marked [Service].

**Full request:** `backend-prompt-b62-b65-audit-bundle-2026-12-03.md`.

**Corrected the same day** (`backend-prompt-b62-b65-correction-2026-12-03.md`), on the owner's direction: auto-login is required today (Linkx runs in the parent's iframe, no sign-in page) and there is no single sign-on, so nothing may break that. B-62's credential is withdrawn until single sign-on (its `423` list stays as a check; the frontend hides the re-auth switch). B-65's cookie session is withdrawn (it would not work inside the iframe); it stays as a question. C-1 is reworded (auto-login stays on); framing headers must allow the parent. B-63 and B-64 stand.

**Answered 2026-12-03** (`service-response-b62-b65-audit-2026-12-03.md`, Service code at `a724539`; nothing changed on the Service). **B-62:** later, with single sign-on; the lock answers `423` only for requests that name the locked session, never for jobs, uploads, analyses or sockets. **B-63: accepted, not built**, with the Service's shape (`sort`, `order`, dates refused without a zone, `limit` up to 200, `time_zone` named); it also found that `start_date` and `end_date` are **not read today**, so the date filter we send does nothing, and that `q` already searches the whole set but only the stored payload. **B-64: accepted, not built** (`POST /api/v1/audit/exports` → `201 { id, recorded_at }`). **B-65: not possible today** (no cookie sign-in; pointless while auto-login is open): accepted condition for the owner. C-1 to C-18 answered item by item, plus nineteen findings of its own (X-1 to X-19) for the owner. Reply: `frontend-reply-b62-b65-audit-2026-12-03.md` (four questions on B-63). **Frontend until B-63 and B-64 are live:** the Reports screen says its sort, search and dates apply to the loaded page.

**B-63 and B-64 live 2026-12-03** (`service-response-b63-b64-built-2026-12-03.md`, Service commit `4cbf77d`), on the owner's word. B-63 as proposed, with two differences: a `limit` above 200 is answered with 200 rows, and a plain day means the start of that day in the reporting zone. `q` now also covers `id` and `external_reference_id`; `%` and `_` are plain characters; `count` stays the total past the end; `time_zone` is in every list answer. The Service also ran the four tests with two throwaway accounts (made and deleted): another account's data is refused; the lock refuses only requests naming the locked session; a token from before the last refresh and an open socket outlive a sign-out. X-7 withdrawn; **X-2 confirmed** (three analysis routes need no credential on the deployed Service); the certificate on node-18 is the owner's to replace.

**Frontend aligned to B-63 the same day:** `reports/lib/reportModel.js` (`sort`, `order`, dates as UTC with `Z`), `ReportsWindowBody.jsx` (search asks the Service after a pause, from the first page; report lists are no longer filtered or sorted in the browser; the alert service's list still is), the demo Service (`demoReportList`), tests, manual chapter 12. Not run on the live Service. **B-64: frontend not built yet.**

**Changed by the Service 2026-12-03** (`service-reply-b63-zoneless-dates-2026-12-03.md`, commit `e1325fc`, the owner's decision): a time without a zone is accepted again and read in the reporting zone, because the production app sends such times; the refusal returns when the incubation build replaces it, and the Service will say so first. The frontend keeps sending `Z`; the demo Service follows the deployed behaviour.

**Frontend aligned to B-64, 2026-12-03:** `services/exportAudit.js` (`recordExport`, installed by `SessionProvider`), called from the Evidence Report and graph report PDF, Reports **Download list** and **Copy JSON**, Table CSV, copied rows and PDF, the graph's JSON export, graph and chart snaps, prints and their PDFs, and the task and stream log downloads. The export never depends on the call; the record's id is printed on the report, list and table PDFs when it arrives within 600 ms. Not recorded, on the owner's word: single-value copy buttons, the rule template, icon sets, the manual, the co-analyst's messages, the xVigilance summary PDF, a node's attachment; the encrypted configuration export is already recorded by the Service. The demo Service answers the route. Tests: `services/exportAudit.test.js`. Manual: chapter 21. Not run on the live Service.

## B-66. Evidence versions keep everything the analyst made on the graph

**Owner decision 2026-12-03:** whatever an analyst makes on a graph travels with it: in the JSON file, and, for an evidence graph, in the saved version.

- **Frontend, done 2026-12-03 (no Service change):** the graph file now carries the hand-style marks (`__customized`), the pins on what is drawn and the element filter (`linkx.analyst`), and import reads them and the file's settings (`linkx.settings`, written before but never read). `graph/lib/graphFile.js`, `GraphWindowBody.jsx`.
- **Asked of the Service:** (1) confirm a node attribute `__customized` passes version validation (the evidence save and the alert results leave it out until then); (2) may `view` carry `analyst: { pins: [...] }` and return it unchanged?
- **Until answered:** pins and `__customized` are not sent with evidence versions.

**Full request:** `backend-prompt-b66-evidence-analyst-work-2026-12-03.md` (written 2026-12-03 for the owner to pass on).

**Answered 2026-12-03** (`service-response-b66-2026-12-03.md`): nothing to change on the Service. A node may carry `__customized`; `view` is not checked key by key, so `view.analyst` is kept as sent. The 300-pin cap is the frontend's to keep. Limits that apply to it as to the rest: nesting 8, 16 MB a version, plain values only.

**Frontend aligned the same day:** `graph/lib/analystWork.js` (the pins on a graph and its saved views, read and bounded); the evidence save sends `__customized` on nodes and `view.analyst: { pins, savedViews }` (`reports/lib/evidenceVersions.js`); opening a version puts them on the analyst's device once its graph is drawn (`GraphWindowBody.jsx`, `graphAnalystWork`); a pin or a saved view on an evidence graph now counts as a change to save. The same travels in the JSON file (`linkx.analyst`). STR alert results still leave `__customized` out (a different route, not asked). Saved views carry node positions, so a version with many views of a large graph is larger: over 16 MB the save is refused with the size message, as before.

## B-67. My graphs: a place in the Service for an analyst's own graphs

**Owner decision 2026-12-03:** analysts with `graph:create` get a place to save the graphs they build or rework, shown as a new Reports tab, **My graphs**. Private to the account that saved it; deletable by it; saved as versions; kept apart from evidence. Sharing and "turn into evidence" are left out of the first version.

- **Asked of the Service:** a list route (B-63 shape), save, versions (B-53 shape and limits, B-66 content), rename, delete; five questions (the shared auto-login account, a limit per account, versions kept, retention, equal names).
- **Answered 2026-12-03** (`service-response-b67-2026-12-03.md`): built as proposed and live (commit `b4fc6d3`). Own tables, so nothing touches evidence. Differences: answers have no `results` wrapper; versions carry `kind: "saved"`; the list carries `usage` and `limits`. Limits: 200 graphs and 512 MB per account, the newest 20 versions kept, 10 saves a minute. Kept until deleted. Equal names allowed. Under auto-login the one shared account has one list; no `client_id` is kept.
- **Frontend aligned the same day:** `services/myGraphsApi.js` (the calls, the refusals in plain words); `reports/lib/myGraphs.js` (save and open); the Reports tab **My graphs** (`MyGraphsTab.jsx`: search, sort, open, versions, rename, delete, usage); in the Graph window's toolbar a save icon that opens a naming popup (`MyGraphSaveButton.jsx`, `MyGraphSaveDialog.jsx`) and a **My graphs** icon that opens a saved graph in that window (`MyGraphOpenButton.jsx`; owner, 2026-12-03), neither shown in an evidence or alert window; the demo Service's routes; manual chapters 08 and 12; tests.
- **Not built:** a tied window is not drawn again after the page is reloaded (the restored workspace does not keep it: reopen it from the tab); no question on closing a window with unsaved changes.
- **The keys inside `limits`, answered 2026-12-03:** `graphs`, `stored_bytes`, `versions_kept`, `nodes`, `edges`, `bytes`; they follow the owner's settings. Aligned: the footer reads `graphs` and `stored_bytes`; the versions list says "newest n" from `versions_kept`; a save is checked against `nodes`, `edges` and `bytes` as last answered.
- **Reply:** `frontend-reply-b67-built-2026-12-03.md`. **Not run against the live Service.**

**Full request:** `backend-prompt-b67-my-graphs-2026-12-03.md`.

## B-68. STR feedback says when its results were modified by the analyst

**Found 2026-12-03 (owner's run-through):** results saved from the alert's windows are marked **Modified** in Reports, but neither the feedback PDF nor the feedback sent to the parent said so.

- **Done in the frontend:** the STR Feedback PDF carries **MODIFIED** in every page header and a "Modified results" line in its Method appendix (`graphReportModel.js`, `resultsModified`). Its sections are drawn from the graph kept with the modified results, so text and pictures agree.
- **Asked of the Service** (`backend-prompt-b68-feedback-modified-2026-12-03.md`): accept one more field in the feedback body, `results_modified` (boolean), keep it with the feedback record and pass it to the parent. Not sent until the Service answers (an unknown field may be refused).
- **Answered 2026-12-03** (`service-response-b68-2026-12-03.md`): built, **not live until the owner deploys the API**. `results_modified` (`true` / `false`, absent = false; anything else `400 validation_error`). Unknown fields were dropped without a word before. Stored and shown in LinkX from the deployment; sent on to the parent only once their team confirms (`LINKX_PARENT_FEEDBACK_RESULTS_MODIFIED=true` on the API). Each STR alert record then carries `results_modified` (`true` / `false` / `null`). The Service takes the frontend's word: it keeps no record of results saved from the windows.
- **Frontend aligned the same day:** the field is sent only when the alert record names `results_modified` (even as `null`), which only a Service of that deployment does, so nothing is sent early and nothing needs changing when it goes live (`alertModel.js`). A sent alert whose record says `true` reads "recorded as holding modified results" in Report back. No reply needed.
- **Deployed 2026-12-03** (owner): the Service side is live, so the field is now sent and recorded in LinkX.
- **Still open, the parent's side (owner, 2026-12-03: "not reachable now"):** the parent's team has not confirmed the field, so deliveries to the parent do not carry it. When they confirm, the owner sets `LINKX_PARENT_FEEDBACK_RESULTS_MODIFIED=true` on the API; nothing changes in the frontend. Until then the parent learns of modified results only from the PDF. **The frontend's part was not run against the live Service by the frontend.**


**Parent request written 2026-12-04** (`parent-request-b68-results-modified-2026-12-04.md`), the parent being reachable again: it asks whether their receiver accepts the field, whether they keep it, and when to switch it on (`LINKX_PARENT_FEEDBACK_RESULTS_MODIFIED=true`).

## B-69. The sign-in token out of browser storage: a refresh cookie the page cannot read

Written 2026-12-04 (`backend-prompt-b69-token-out-of-browser-storage-2026-12-04.md`). Replaces B-65's question: the owner ruled it a security issue that is not negotiable, to be done on both sides (F-008).

- **Frontend, built 2026-12-04:**
  - the token is kept in memory only (never in `localStorage` or `sessionStorage`), and what earlier builds stored is erased;
  - open tabs hand it over to each other (`src/auth/tokenShare.js`), so tabs stay aligned;
  - a reload with no other tab signs in again (auto-login, or the sign-in page after a person's own sign-in).
- **Asked of the Service:**
  - an `HttpOnly; Secure; SameSite=None; Partitioned` refresh cookie on every sign-in;
  - `POST /auth/refresh` reading it, with rotation and reuse detection;
  - an Origin check and the `X-Linkx-Client` header against other sites;
  - sign-outs clearing the cookie, and the lock kept;
  - possibly 10 to 15 minute tokens.
- **Answered 2026-12-04** (`service-response-b69-2026-12-04.md`): built, **not live yet**. The cookie is set only for sign-ins that send `X-Linkx-Client: web` from an allowed origin. Logout still takes the bearer token and always clears the cookie. `409 refresh_raced` (two tabs within 10 s) is retried once. A session sign-out ends this browser's value; an account sign-out ends every browser's. `client_id` is recorded (`X-Linkx-Client-Id`), not enforced. Token life is set by `LINKX_AUTH_TOKEN_SECONDS` (default 3600; 900 recommended once our build is live).
- **Path confirmed:** in production the browser reaches `https://172.27.23.21/auth/refresh` (nginx passes `/` to the Service with no prefix), so the default `Path=/auth` is right.
- **Live 2026-12-04** (owner deployed the Service). Checked from the host: the cookie is set with `Secure; HttpOnly; Path=/auth; SameSite=None; Partitioned`, about 12 h; a cookie-only refresh answers 200 with `refresh_cookie: true`; another origin gets 403. Token life on the server is 1800 s. `.env.production` now has `VITE_REFRESH_COOKIE=true`; it reaches users with the next release.
- **Owner's check 2026-12-04 and fix:** reloading one of two tabs signed both out. The cause was in the frontend: a new tab's first requests went out before the open tab's sign-in arrived, and their `token_missing` answers were taken as the sign-in ending. Also, auto-login (GET) carried no `Origin`, so the default account got no cookie. Now auto-login is sent as `POST` (the Service takes both; checked live). Requests wait for the sign-in, and a refusal for an older or missing token is ignored. Checked against the live Service with two tabs: no sign-out; a lone reload signs in from the cookie.
- **Frontend built 2026-12-04:** `VITE_REFRESH_COOKIE=true` turns it on. Sign-ins then ask for the cookie. A reload with no other tab gets the sign-in back from the cookie, a person's own included. Renewals use the cookie for every kind of sign-in: a refusal ends a person's sign-in, and the auto-login account signs in again. **Owner, in order:** deploy the Service; set `VITE_REFRESH_COOKIE=true` in `.env.production`; release; then set `LINKX_AUTH_TOKEN_SECONDS=900` on the API.

## B-70. ClickHouse storage beside HDFS (asked by the Service, live 2026-12-04)

**From the Service 2026-12-04** (`service-request-b70-clickhouse-storage-2026-12-04.md`, Service commit `33c6e1d`, live on the API and workers): a second storage, read like HDFS raw files. Connect with `addressType: "clickhouse"`, search with `value.storage_kind`, `create_DF` with the tables as returned and the search's dates. Today the clients' server refuses the Service's nodes, so every connect answers `connection_failed`.

- **Today:** the Storage page connects ClickHouse, searches its tables and makes the dataframe from them; the quick panel greys out **Hadoop Cluster** while the session searches ClickHouse.
- **Frontend, built 2026-12-04:** `services/sourceApi.js` (`buildClickHouseSourcePayload`, `storage_kind`, items passed unchanged, a failed table's reason), `services/apiErrors.js` (`connection_failed`, `address_required`, `unsafe_host_address`), `features/source/lib/sourceModel.js` and `sourceConfig.js` (`storageKind`, the configuration's keys), `steps/StorageStep.jsx` and `SearchResultTable.jsx` (the choice, the form, the table list), `SourceWindowBody.jsx` (switching, search, `create_DF` dates), `quick/lib/quickRun.js`, `WorkspaceHome.jsx`, the demo Service, manual chapters 06, 07 and 19, tests.
- **Verify:** Storage ▸ ClickHouse ▸ Connect answers "could not be reached" until the clients open their server; then search with and without a date, tick tables, Continue: the dataframe is made, and a table without a date column names its reason.
- **Reply:** `frontend-reply-b70-clickhouse-2026-12-04.md` (answers the five questions; asks four). **Not run against the live Service.**

## B-71. Street-level maps for the geo location halo, from our own network

Written 2026-12-07 (owner's decision the same day). **Not asked of the Service yet; nothing in the frontend waits on it.**

- **Today (frontend only, built 2026-12-07):** the Graph window finds entities whose properties hold coordinates (`features/graph/lib/graphGeo.js`) and draws a ring of map around the selected ones. The map is an outline map served with the app (`public/graph_maps/world-50m.json`: country borders at 1:50 million, from Natural Earth). No route is called and no outside map service is asked anything.
- **The problem:** an outline map shows the country and its neighbours, not the town, the streets or the buildings. A public map service would give those, but each request says where an investigation's subject is, so none may be used.
- **The request:** map tiles served from inside the network, behind the Service's sign-in, for example `GET /maps/tiles/{z}/{x}/{y}` (PNG or vector tiles) from map data installed on the clients' side (an OpenStreetMap extract of the countries needed), with the usual permission check and nothing logged beyond what other reads log. Also say which zoom levels and which area are installed, so the frontend offers only those.
- **Frontend when it is there:** the halo draws those tiles in place of the outline map at the closer settings; the detection, the halo and the settings stay as they are; the demo Service is taught the route.
- **Verify:** with the tiles installed, a selected entity with coordinates shows streets around its place; with the network's outside access closed, it still does.

## B-72. The user manual served by permission (frontend, 2026-12-24)

- **Today:** the manual's chapters (`manual/chapters/*.md`) are built into the app's code. Since 2026-12-24, Help, the co-analyst's manual answers and Help ▸ Download manual show only the chapters and sections the account may read: `requires:` in a chapter's front matter, `{#id requires=...}` on a heading, checked against `/auth/me` privileges (`src/shared/manual/manualAccess.js`). The owner made this strict, as a security measure. But anyone signed in can still read every chapter in the app's JavaScript files, so the text itself is not protected.
- **Request:** the Service serves the manual by permission.
  - `GET /manual/chapters` returns `[{ id, title, part, order, summary, windows, requires }]` for the chapters the caller may read.
  - `GET /manual/chapters/<id>` returns the chapter's Markdown with the sections the caller may not read already removed (the same rule: any one listed term; `a+b` needs both). It answers `404 not_found` for a chapter the caller may not read, so nobody can tell it exists.
  - Images go through the same check, `GET /manual/images/<file>`.
  - The chapters and images are delivered to the Service with each frontend release (for example, a folder the release script copies).
- **Verify:** as a viewer, `GET /manual/chapters` does not list `users`, and `GET /manual/chapters/users` answers 404. As an analyst, `configuration` comes without the **Tools** section.
- **Frontend once done:** `helpChapters.js` loads from the Service instead of the bundle. `manualAccess.js` stays as a second layer. The chapters leave the production build.

## B-73. Which privilege makes a dataframe (frontend, 2026-12-24)

- **Found:** the Service's own audit table (`service-response-b62-b65-audit-2026-12-03.md`, `/live_batch_files` row) says `create_DF` needs `batch:upload` (and `mapping:override` for a mapping). The frontend has always offered the dataframe on `batch:query` (`src/features/source/lib/sourceAccess.js`): Storage, Search and Broker paths need `batch:query`, and only Upload file adds `batch:upload`. The live (real-time) path also makes a dataframe, but was offered without `batch:query`, so an account without it reached a dead end ("You need batch:query to prepare the dataframe.").
- **Frontend, 2026-12-24:** the live path now needs `batch:query` like the batch paths, so no account is led to a step it cannot pass. Nothing else changed.
- **Question to the Service:** is `batch:upload` really required for every `create_DF` (storage, search, broker and live too), or only when the input was uploaded? If every one, the frontend will require `batch:upload` on every path (an analyst with `batch:query` only would then lose Storage and Search). If only for uploads, please correct the audit table.
- **Verify:** an account with `source:create`, `source:connect`, `analysis:run` and `batch:query` but no `batch:upload` makes a dataframe from Storage and runs it, or is refused with the privilege named.
- **Answered 2026-12-27** (`service-response-source-window-2026-12-24.md`, S-1, proved live): `batch:upload` is checked on every `create_DF`, whatever the input; `batch:query` only on `id: "search"`. **Frontend aligned 2026-12-27:** every path needs `batch:upload`; Storage and Elasticsearch need `batch:query` too (`sourceAccess.js`, manual 06/06c/21).

## B-74 to B-77. Source window: reattach a live run, confirm a stop, the whole log, refusal codes (frontend, 2026-12-24)

Asked in `service-request-source-window-2026-12-24.md`, with seven questions (S-1 to S-7, B-73 among them).
- **B-74:** `/session/<main>/status` lists the caller's Source sessions with their running run (`task_id`, `log_file`, mode, domain), so a reloaded window can show its log and Terminate.
- **B-75:** what `end_session` answers when a stop is done, pending or failed, and which route confirms it.
- **B-76:** the whole log of a run by `task_id` (Download log holds only the newest 5,000 lines today).
- **B-77:** a `code` and `detail` on every refusal of the connect, disconnect, tool and close routes.
- **Frontend meanwhile (2026-12-24):** a stop the Service does not confirm reads "Stop not confirmed"; the log says when lines were dropped; refusals are shown as the Service words them.
- **Answered 2026-12-27, all built and live on node-19** (`service-response-source-window-2026-12-24.md`, with live proofs and a 21-step check list; steps 20 and 21 not yet run by the Service). **Frontend aligned 2026-12-27:**
  - B-75: `end_session` reads `results.status` (stopped / not_running = done; stopping = poll `poll_url` every 2 s until terminated, completed or failed, up to 60 s); "Stop not confirmed" only on a failed request or no end in time (`sourceApi.js` endStreamRequest).
  - B-76: **Download log** (Tasks and the Source window) saves `GET /api/v1/tasks/<id>/log`, else the lines kept here with a notice (`features/tasks/lib/downloadRunLog.js`); demo route added.
  - B-77: connection refusals are worded from `code`, then `detail_text`, then `detail`; `invalid_host_address` added (`apiErrors.js`).
  - B-74: the status fields are read (`readSessionStatus`: running, mode, task_id, log_file, stopping, domain). **Done 2026-12-27:** a restored window with `running` and a `task_id` opens on its run step, follows `log_file` over the socket, links the task and offers Terminate (`sourceAttach.js` marker `reattachRun`, read once by `SourceWindowBody.jsx` `adoptRunningStream`); a 409 `run_in_progress` on Run follows its `task_id`/`log_file` instead of failing. Demo Service teaches both.
  - Also from S-1..S-16: unknown task status shown as "Status unknown" (not Completed); Reports status filters are the stored values (New, Flagged, Investigating, Resolved); export password 10 characters and the import codes; Users have no account lock; the Analyst note is kept in memory only when the Service keeps none; Linkx Vigilance needs reports:read, reports:read_system or users:manage; cleanup preview is queued (result in the activity log) and takes a reason; upload limit is 50 MB in all; a Hive fetch answer (`type: "hive", has_more: 1`) is said.
- **Still open on the Service side:** a feedback resend reuses its `feedback_id` (S-12, waits for the parent team; owner 2026-12-27: not now, it needs the parent side). `create_DF` row cap (S-8): owner 2026-12-27, no limit; nothing to ask.
- **Live check list (21 steps):** run by the owner 2026-12-27, all passed.

Next free number: **B-78**.
