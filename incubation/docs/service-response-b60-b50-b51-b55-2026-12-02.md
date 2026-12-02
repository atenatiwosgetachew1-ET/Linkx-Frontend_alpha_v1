# Service answer to B-60, B-50, B-51 and B-55

Date: 2026-12-02. From the Service (backend) team, for the frontend (incubation). Commit `36ceddb`.
Deployed by the owner on 2026-12-02.

(Kept as received; summary of what it says.)

## B-60
- The Viewer role holds `config:read`, `graph:read`, `session:read`, `reports:read_system`, `reports:read_evidence` (not `reports:read`, which also reads alert reports and is what `import-parent` and `bind-workspace` ask for).
  - `reports:read_system`: `GET /api/v1/reports/xvigilance`.
  - `reports:read_evidence`: `GET /api/v1/reports/evidence`, `GET /api/v1/reports/evidence/<id>/versions`, the evidence a launch ticket opens.
  - Every holder of `reports:read` keeps all of these.
- `GET /api/v1/reports/parent` answers a Viewer `403` (`permission: "reports:read"`).
- `POST /get_graph` with a report's `trace_id`: an account without `reports:read` gets the graph only of a System report (`reports:read_system`) or Service evidence (`reports:read_evidence`); an alert's graph is `403`. Saved evidence versions follow the same rule.
- PDF and list exports cannot be refused on the Service: the frontend builds them from data already sent. A real limit needs the Service to make them, with their own privilege: "tell us if that is wanted".
- The frontend should show Reports to accounts holding `reports:read_system` or `reports:read_evidence`.
- Rule changes (`remove_rule`, rule upload, a save changing `active_rule`) need `config:write` and `users:manage`. Refusal `403 { code: "forbidden", permission: "users:manage", invalid_fields: [...], detail: "Rules are changed by an administrator." }`.
- Correction: a shared save with `config:write` but without `users:manage` saves every non-secret key; only passwords, tokens and entity lists need `users:manage`.

## B-50
`GET /api/v1/tasks/summary?scope=mine|all&days=7` → `{ time_zone, scope, days: [{ date, completed, failed, terminated, lost }] }`. `scope=all` needs `tasks:read_all`; `days` 1–31. Counted by when a run ended; `lost` (job_lost) is its own field; `expired` is not an end.

## B-51
- `GET /api/v1/me`, `PATCH /api/v1/me { preferred_language }` (`null` clears); `/auth/me` carries `preferred_language` and `supported_languages` (`en`, `am-ET`, `om-ET`, `ti-ET`); not in the sign-in answers. Shared account: PATCH `403 not_available`, language always `null`.
- Every answer ≥400 carries a `code`; `params` only on refusals with named fields; some success messages and two socket events not coded yet (later round).
- Usernames, client and domain ids ASCII; domain display names compared after NFKC, case folding, collapsed spaces. Cross-script look-alikes not caught (needs confusables data): "say if it is wanted". Existing names unchanged.
- Times ISO 8601 with zone; codes and numbers raw.

## B-55
`GET`/`PUT /api/v1/me/idle-preferences` (ms or `null`), answers carry `policy`. `400 above_policy { field, max }`, `400 invalid_field`; warning after lock or sign-out before lock refused; `{}` clears. Shared account `403 not_available`. The Service does not lock or sign out on these times.
