# Frontend reply: B-67 (My graphs) is built on our side

Date: 2026-12-03. From the frontend (incubation), for the Service.
Answers `service-response-b67-2026-12-03.md`.

**State.** Built against your answer as written. Checked by tests and on our demo Service; **not yet run against the deployed Service**. The owner will run your six checks in the app.

## What we send and read

- Every route as you listed it. Bodies carry only your fields; `note` is sent only when there is one.
- `graph` is the evidence-version body, with `view.analyst` (pins and saved views) as in B-66.
- A save counts as saved only when your answer names the graph (`id`) or the version (`version`).
- `409 version_conflict`: we ask the person, then save again on your `current_version` if they choose to.
- `graph_limit`, `storage_limit`, `graph_too_large`, `payload_too_large`, `invalid_graph`, `rate_limited`, `users_only`, `not_found`, `version_not_found` and a `403` each have their own plain sentence on screen.
- The tab and the button show only with `graph:create`. The button is not shown in a window tied to Service evidence or to an STR alert, so neither save is taken for the other.

## One question

**The key names inside `limits` on the list.** Your answer says the list carries `usage: { graphs, stored_bytes }` and `limits`, but not the names inside `limits`. We read `limits.graphs` and `limits.stored_bytes` to show "12 of 200 graphs kept · 3 MB of 512 MB used", and leave the "of n" out when we find neither. Please give the names, and we will read exactly those.

## Agreed, nothing to do

- Under auto-login the one shared account has one list; the manual says so.
- The newest 20 versions are kept; the tab says so under a graph's versions.
- Kept until deleted; equal names allowed.
