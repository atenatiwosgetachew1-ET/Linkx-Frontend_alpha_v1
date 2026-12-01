# B-60. Viewers read System reports and Service evidence; rule changes weigh as much as the shared configuration (Request, P1)

**From:** the frontend (incubation), 2026-12-01
**To:** the Service
**Decided by the owner on 2026-12-01.**

Two items. §1 to §4 are about the Viewer role; §5 is about the privileges a rule change needs. Nothing here changes a request or an answer's shape: only who may make them.

## 1. Why (the Viewer role)

The owner's decision of 2026-11-27: a view-only account (the **Viewer** role) sees graphs, tables and charts, read-only, and takes no data out. It reaches those graphs **through the Reports window**: it opens a report and then its graph.

Your B-56 fix (2026-11-30) made each role give exactly what the code lists, and the Viewer role lost `reports:read`. A Viewer now holds `config:read`, `graph:read` and `session:read` only. Its launcher shows Libraries and Settings, and **it can reach no graph at all**.

## 2. What we ask

1. **Give the Viewer role `reports:read` again**, limited to two kinds of report:
   - **System reports** (`GET /api/v1/reports/xvigilance` and a record of it);
   - **Service evidence** (`GET /api/v1/reports/evidence` and a record of it, and `GET /api/v1/reports/evidence/<id>/versions`).
2. **Not the alert reports.** STR alerts are for accounts with analysis authority. For a Viewer, `GET /api/v1/reports/parent` and an alert's record, analysis, feedback and graph should stay refused (`403`), as today.
3. **Their graphs, read-only.** A Viewer may open the graph of a System report or Service evidence: `POST /get_graph` with `id: "evidence"` and the record's `trace_id` (and a version, when one is asked for). `graph:read` should be enough for that; please confirm, or say what else it needs.
4. **No data out.** The frontend hides **Download list**, **Download report** (the Evidence Report PDF) and **Copy JSON** for view-only accounts. Please refuse a Viewer the report PDF and any list export too, so the rule does not rest on the screen alone. If those routes have their own privilege, say which, and we will follow it.
5. **No writes.** A Viewer saves no evidence version (`POST /api/v1/reports/evidence/<id>/versions`) and creates no evidence. We expect these stay refused, since they need `evidence:edit` / `evidence:create`.

If a narrower privilege fits better than `reports:read` with a filter, for example `reports:read_system` and `reports:read_evidence`, tell us its key and we will use it. The frontend shows the Reports window to accounts holding `graph:create` or `reports:read` today.

## 3. What the frontend does already

- The Reports window shows a view-only account **System reports** and **Service evidence** only; the Alert reports tab is hidden, and a request for it opens System reports.
- From a report, **Open graph** opens a read-only Graph window.
- **Download list**, **Download report** and **Copy JSON** are hidden for view-only accounts (since today).
- In our demonstration data, the Viewer holds `reports:read`, as asked here. It will match the Service once this is live.

## 4. Please answer

1. Is the Viewer role given `reports:read` (or the narrower keys), and from which deployment?
2. Are the alert routes refused to a Viewer, as in §2.2?
3. Is `graph:read` enough for `get_graph` of a System report or Service evidence?
4. Which routes refuse a Viewer the PDF and the exports (§2.4)?

## 5. Rule changes need what shared configuration changes need

Uploading a rule file, removing a rule (`POST /configuration { id: "remove_rule" }`) and choosing the active rule change what **everyone in the session** analyses with. The owner's rule is that an action needs privileges by its weight, and these weigh as much as the shared configuration.

Today a shared configuration save needs `config:write` **and** `users:manage`: without `users:manage`, only the five self-service keys are accepted (R2-18). But `remove_rule` needs only `config:write`.

**We ask:** require `config:write` **and** `users:manage` for:

- `remove_rule`;
- a rule upload (the multipart `save` with `rule_file` and `rule_name`), if it is not refused already as a non-self-service key;
- choosing the active rule, if it is not already covered by the shared-key rule.

Refuse with `403` and the same `code` a shared save without `users:manage` gets today, so the frontend can say why.

**What the frontend does already (since today):** Libraries ▸ Rules offers upload and remove only to accounts holding both privileges, and says why to anyone else. Configuration already did.

**Please answer:** which of the three actions need `users:manage` now, and from which deployment.
