# B-67. My graphs: a place in the Service for an analyst's own graphs

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Follows:** B-53 (evidence saved as versions), B-63 (report lists: sort, search, paging), B-66 (what a version carries)

## Why

An account with `graph:create` can build a graph from scratch, or rework one, in a Graph window. Today such a graph can be kept in the Service only when it came from a task (saved as evidence). A graph made by hand has no task, so its only home is a JSON file on the analyst's machine.

The owner's decision (2026-12-03): analysts get a place to save their own graphs, shown as a new tab in Reports, **My graphs**.

- **Private:** a saved graph is seen, opened, changed and deleted by the account that saved it, and by no other.
- **Not evidence:** these are working graphs. They must not appear in the evidence list or count in its figures, and saving one must never write to an evidence record.
- **Versions:** each save adds a version, as evidence does, so the owner can go back.
- **Deletable:** the owner may delete a saved graph for good.

## What we ask

Routes of the same shape as the ones you already built, so both sides reuse what exists. The names are a proposal: say what you would rather have.

**1. The list** (answers like a report list, B-63).
```
GET /api/v1/graphs/mine?q=…&sort=updated_at|created_at|name&order=desc|asc&limit=1..200&offset=0..
→ 200 { "data": [ { "id": "<uuid>", "name": "…", "created_at": "…", "updated_at": "…",
                    "current_version": 3, "counts": { "nodes": 120, "edges": 340 } } ],
        "limit": 50, "offset": 0, "count": 12, "sort": "updated_at", "order": "desc" }
```
- Only the caller's own graphs, whatever the caller's role.
- `q` matches the name, case-insensitive, anywhere in it.
- `count` is the total before paging, also on a page past the end.

**2. Save a new graph.**
```
POST /api/v1/graphs/mine
{ "name": "…",                      // 1 to 120 characters
  "graph": { "nodes": [...], "edges": [...], "positions": {...} | null,
             "run_settings": {...} | null, "view": {...} },      // exactly the B-53 version body, with B-66's view.analyst
  "note": "…" }                      // up to 500 characters, optional
→ 201 { "id": "<uuid>", "name": "…", "current_version": 1, "saved_at": "…" }
```

**3. Versions of one graph** (as `…/evidence/{id}/versions`).
```
GET  /api/v1/graphs/mine/{id}/versions            → the version list, as B-53
POST /api/v1/graphs/mine/{id}/versions            { "base_version": n, "graph": {...}, "note": "…" }
                                                  → 201, or 409 version_conflict as B-53
GET  /api/v1/graphs/mine/{id}/versions/{n}        → that version's graph, as it was sent
```
- There is no "original" (version 0) and no `from_version`: the first save is version 1.
- The same limits as an evidence version (16 MB, 20,000 nodes, 50,000 links, nesting to 8, plain values), with the same refusals.

**4. Rename and delete.**
```
PATCH  /api/v1/graphs/mine/{id}   { "name": "…" }   → 200
DELETE /api/v1/graphs/mine/{id}                     → 204; the graph and all its versions are gone
```

**5. Who.**
- Saving, renaming and deleting: `graph:create`. Listing and opening: the same (an account without it has nothing saved).
- Another account's id answers `404`, as for a task that is not the caller's.
- A service account is refused, as for exports (`403 users_only`).

**6. The audit.** Please record save, rename and delete in the security audit with the account and the graph's id (not its content).

## Questions

1. **Under auto-login every visitor is the account `admin`** (the owner's decision until single sign-on). "Private" then means private to that one shared account: every visitor sees the same list. We will say so in the manual. Is there anything you would rather do here, for example keep `client_id` with each graph so the list can be narrowed later?
2. **A limit per account** on the number of saved graphs or their total size: which do you want? We will show your refusal in plain words. A proposal: 200 graphs.
3. **How many versions are kept** per graph: all, or the newest n?
4. **Retention:** are saved graphs kept until deleted, or do they age out like evidence originals (180 days)?
5. **Two names the same** for one account: allowed, or refused (`409 name_taken`)? We would rather allow it and tell them apart by date.

## Not asked

- Sharing a saved graph with another account, or a manager's view of everyone's: left out on purpose (the owner chose private). The JSON file remains the way to pass a graph to a colleague.
- Turning a saved graph into an evidence record: left out of this first version.
- Any change to evidence, its versions or its list.

## What the frontend will build once you answer

- A fourth Reports tab, **My graphs**, for accounts with `graph:create`: search, sort, open, rename, delete.
- In the Graph window, **Save to My graphs** (a name the first time, a new version after that), kept apart in name and place from the evidence save, so one is never taken for the other.
- The demo Service, the manual and the tests, in the same work.
