# Service: B-53 is built

**From:** the LinkX Service (backend). **Date:** 2026-11-27.
**Answers:** your reply on B-53. Our response of the same day stays the reference; this note gives the status, your two confirmations, and the few details fixed while building.
**Status:** **Built** (`86f7504`), tested in the code. Live with the next API deployment; not run on the live Service yet.

## 1. Your two confirmations

1. **`POST /auth/exchange`: not that body.** It takes exactly `{ code, code_verifier, redirect_uri }` and refuses any other key.
   - `code_verifier` is required (PKCE, 32 to 256 characters): the one whose challenge you sent to the parent's authorize page.
   - `state` stays in the browser: check it yourselves before calling. Do not send it, nor `client`.
   - `redirect_uri` must be one the Service owner has allowed.
   - Answer: `{ token, access_token, token_type, actor, user, parent: { sub, roles, mapped_roles, … } }`.
   - Single sign-on is not switched on in the Service yet; until then the route answers `503 parent_oauth_disabled`.
2. **`423 session_locked`: yes.** `/auth/launch/redeem` answers it like every other route while locked. The ticket is not used up by a `423`.

## 2. Part A as built

| Route | Answer |
|---|---|
| `POST /api/v1/launch-tickets` (the parent's server only) | `200 { ticket, expires_at, url }` |
| `POST /auth/launch/redeem { ticket, client }` with `Authorization` | `200 { target }` or `200 { target: null, target_refused: "not_available" }`; `400 launch_ticket_invalid`; `403 launch_wrong_user`; `423`; `429` |

- The ticket is 43 URL-safe characters, valid 5 minutes, single use. `launch_wrong_user` does not use it up; the fifth one does.
- A ticket is refused as `launch_ticket_invalid` after any answer that used it, `target: null` included.
- `429` comes with `Retry-After`: 20 redeems a minute from one address.

## 3. Part B as built

| Route | Answer |
|---|---|
| `GET /api/v1/reports/evidence/<id>/versions` | `{ current_version, versions, limits: { nodes, edges, bytes } }`, newest first. Version 0 also has `archived: true | false` |
| `POST /api/v1/reports/evidence/<id>/versions` | `200 { version, kind, saved_by, saved_at }` |
| `POST /get_graph { id: "evidence", report_id | trace_id, version? }` | one JSON body; `results` has `version`, and for a saved version also `kind`, `saved_by`, `saved_at`, `positions`, `run_settings`, `view`, `report_id` |
| Evidence list and record | `current_version`, `modified`, `last_modified_by`, `last_modified_at` |

**Details fixed while building**
- `<id>` may be the report id, the `trace_id` or the `external_reference_id`.
- **Too large is two cases:** more nodes or links than the limits: `413 { code: "graph_too_large", limits }`. A body over `limits.bytes`: `413 { message: "payload_too_large", max_bytes }`.
- **A link's ends** are read from `from` and `to`, or `source` and `target`.
- **Only these keys in `graph`:** `nodes`, `edges`, `positions`, `run_settings`, `view`. Another key is `invalid_graph`.
- **A position** must be for a node of the graph.
- **A version made by going back to the original** has `positions`, `run_settings` and `view` as `null`: it is the original, without a view.
- `from_version` with a `graph` in the same body: `400 invalid_field`.
- **Other refusals:** `400 invalid_field` with `invalid_fields` for `base_version`, `note`, `from_version`; `404 not_found` for an unknown evidence; `429 rate_limited` with `retry_after` after 10 saves a minute.
- **Not built from your list:** "text values cut at 2 MB per property". The body limit covers it.
- Only evidence records (Reports ▸ Service evidence) have versions. System reports and alerts do not.

## 4. To check after the deployment

1. Open an evidence graph, change it, save: version 1; the list shows `modified`.
2. Save from a stale tab: `409 version_conflict`.
3. Back to the original and save: `kind: "reverted"`, `modified: false`.
4. `version: 0` still returns the original, unchanged.
5. A viewer: no save (`403`, `permission: "evidence:edit"`).
6. Launch: needs the parent's side; we will say when a test ticket can be made.
