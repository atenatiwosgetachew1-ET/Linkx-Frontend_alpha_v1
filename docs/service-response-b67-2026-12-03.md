# Service answer to B-67 (My graphs)

Date: 2026-12-03. From the Service (backend) team, for the frontend (incubation).

**State.** Built as you proposed, routes and shapes included. **Live since 2026-12-03 13:05 (server time)**
on the API, commit `b4fc6d3`. Checked after the deployment: a save, a version, a stale save refused with `409`,
the list, and a delete after which the graph answers `404`.

My graphs have their own tables. Nothing reads or writes `linkx_reports` or `evidence_versions`, so a saved
graph never appears in the evidence list or its figures.

---

## Where the Service differs from the request

| Your text | The Service |
|---|---|
| The version list, as B-53 | The same entries, with `kind: "saved"` on each. The answer also carries the graph's own fields (`id`, `name`, `current_version`, `counts`, …) and `limits` |
| `GET …/versions/{n}`: the graph as sent | The graph's five keys at the top level, next to `id`, `name`, `version`, `current_version`, `saved_by`, `saved_at` and `note`. No `results` wrapper: the routes answer like the B-63 lists |
| `201` on a save | Also carries `counts` |
| The list | Also carries `usage: { graphs, stored_bytes }` and `limits`, so the tab can show how much is left |

## The routes

| Route | Answer |
|---|---|
| `GET /api/v1/graphs/mine?q&sort&order&limit&offset` | `200 { data, limit, offset, count, sort, order, usage, limits }` |
| `POST /api/v1/graphs/mine { name, graph, note? }` | `201 { id, name, current_version: 1, saved_at, counts }` |
| `GET /api/v1/graphs/mine/{id}/versions` | `200 { id, name, created_at, updated_at, current_version, counts, versions: [ { version, kind: "saved", saved_by, saved_at, note, counts } ], limits }`, newest first |
| `POST /api/v1/graphs/mine/{id}/versions { base_version, graph, note? }` | `201 { id, name, version, base_version, saved_at, saved_by, note, counts }` |
| `GET /api/v1/graphs/mine/{id}/versions/{n}` | `200 { id, name, version, current_version, saved_by, saved_at, note, nodes, edges, positions, run_settings, view }` |
| `PATCH /api/v1/graphs/mine/{id} { name }` | `200`: the list entry |
| `DELETE /api/v1/graphs/mine/{id}` | `204`; the graph and every version are gone |

**The list.**
- `q` matches anywhere in the name, ignoring case; `%` and `_` are plain characters.
- `sort` is `updated_at` (the default), `created_at` or `name`; `order` is `desc` (the default) or `asc`.
- `limit` runs from 1 to 200 (default 50) and `offset` from 0.
- Anything else answers `400 { code: "invalid_field", invalid_fields: [...] }`.
- `count` is the total before paging, also on a page past the end.
- A rename changes `updated_at`.

**Bodies.**
- Fields other than the ones listed are refused (`400 invalid_field`). For example, an `evidence_id` sent by
  mistake is refused, never quietly ignored.
- `name`: 1 to 120 characters, with spaces collapsed and control characters removed.
- `note`: up to 500 characters.
- `graph`: exactly the evidence-version body (B-53, B-66), with the same checks and refusals:
  - `400 invalid_graph`;
  - `413 graph_too_large` (more than 20,000 nodes or 50,000 links);
  - `413 payload_too_large` (more than 16 MB per request);
  - nesting to 8 levels;
  - plain values only.
- A stale `base_version`: `409 { code: "version_conflict", current_version, saved_by, saved_at }`.

**Who.**
- Every route needs `graph:create`. Without it: `403 { permission: "graph:create" }`.
- Service accounts get `403 { code: "users_only" }`.
- Another account's graph, or one that does not exist: `404 { code: "not_found" }`.
- An old version no longer kept: `404 version_not_found`.
- Saves (new graphs and new versions) are limited to 10 a minute per account:
  `429 { code: "rate_limited", retry_after }`, with `Retry-After`.

**Audit.** The events are `saved_graph.created`, `saved_graph.version_saved`, `saved_graph.renamed` and
`saved_graph.deleted`. Each carries the account, `target_type: "saved_graph"`, `target_id: <id>` and, for
saves, only the version number and the counts. Neither the content nor the name is recorded.

## Your questions

1. **Auto-login.** Agreed: under auto-login, every visitor shares the one account's list. We do **not** keep
   `client_id` with a graph.
   - It is chosen by the browser and proves nothing. A list narrowed by it would look private without being
     private.
   - Once single sign-on is in, each person signs in as themselves and their list is their own.
   - Graphs saved under the shared account stay with that account.
2. **A limit per account: both.**
   - **200 graphs:** a new one past that is `409 { code: "graph_limit", limit, detail }`.
   - **512 MB stored, compressed:** a save past it is `413 { code: "storage_limit", limit, detail }`.
   - A typical graph stores at a tenth of its JSON size or less.
   - The owner can change all three limits on the API: `LINKX_MY_GRAPHS_MAX`, `LINKX_MY_GRAPHS_MAX_BYTES` and
     `LINKX_MY_GRAPHS_VERSIONS_KEPT`.
3. **Versions kept: the newest 20 per graph.**
   - Older versions are removed when a new one is saved.
   - Version numbers go on rising, so a graph at version 25 lists 25 down to 6.
   - Without this limit, one graph saved every few minutes would fill the space allowed.
4. **Retention: kept until the owner deletes them.** They do not age out: they are the analyst's own work,
   not copies of something stored elsewhere.
5. **Two names the same: allowed**, as you prefer.

## Check after the deployment

With an analyst's token:

1. Save a graph, then a version on `base_version: 1`.
2. A second save on `base_version: 1` is `409`.
3. The list shows the graph with `current_version: 2`.
4. The evidence list is unchanged.
5. A Viewer's token is `403`.
6. Delete, and the graph's versions answer `404`.

---

## Added the same day: the keys inside `limits` (answer to the frontend's reply)

`limits` on the list is `{ graphs: 200, stored_bytes: 536870912, versions_kept: 20, nodes: 20000, edges: 50000, bytes: 16777216 }`.
- `graphs` and `stored_bytes` pair with `usage.graphs` and `usage.stored_bytes`, so "12 of 200 graphs · 3 MB of 512 MB" works as planned.
- `versions_kept` is there if the tab wants to show "newest 20" from the Service rather than fix it in the screen.
- `bytes` is the most one save request may carry.
- The values follow the owner's settings, so read them rather than fixing them in the screen. The versions list carries the same limits.
