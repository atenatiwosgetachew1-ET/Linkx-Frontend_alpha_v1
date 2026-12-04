# B-66. Evidence versions keep everything the analyst made on the graph

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Follows:** B-53 (evidence saved as versions; `service-built-b53-2026-11-27.md`)

## Why

The owner's decision (2026-12-03): whatever an analyst makes on a graph travels with the graph. In a JSON file it now does (the frontend's own part, done). For an **evidence graph**, the saved version must carry all of it too.

Most of it already does, because it lives on the nodes and links: added and merged elements, groups, notes and attachments, Customize edits, icons, positions, the window's settings and the element filter (`view`). Two things do not travel yet, and we do not want to send them before you confirm, so that no save that works today starts failing.

## What we ask

**1. A key `__customized` on nodes (from now on).**
It is a small object naming which of a node's styles were set by hand, for example `{ "color": true, "size": true }`, so formatting rules leave those alone. Links already carry `__edits` in saved versions. The frontend does **not** send `__customized` to you yet (not in evidence versions, not in alert results): it waits for your answer.
- Please confirm that a node attribute named `__customized` passes your validation and comes back unchanged from `get_graph?version=n`. Your B-53 answer names only `__proto__`, `constructor` and `prototype` as refused keys, so we expect yes.
- If it would be refused, say so and we keep leaving it out.

**2. The analyst's pins, inside `view`.**
Pinned evidence is the list of nodes and links an analyst marked as the ones that matter. We would send:
```
"view": {
  "graphSettings": { ... },            // as today
  "graphElementFilters": { ... },      // as today
  "analyst": {
    "pins": [ { "type": "node" | "edge", "id": "<the node's or link's id>", "pinnedAt": "<ISO time>" } ]   // at most 300
  }
}
```
- Does `view` accept a key you do not know (`analyst`) and return it unchanged, or is `view` checked key by key? No document on our side lists the keys allowed inside `view`.
- If it is checked: please allow `view.analyst` as an object of plain data (nesting and size within the limits a version already has), or tell us where you would rather have the pins.
- A reverted version (`from_version: 0`) keeps `view: null`, as today: the original has no pins.

**3. Nothing else changes.** Same routes, same limits, same `409` on a stale `base_version`.

## Not asked

- Pins as something the Service understands or searches. To you they are opaque data that belongs to a version.
- Any change to the original (version 0).

## Please answer

1. `__customized` on nodes: accepted as it is today, or refused?
2. `view.analyst`: kept as sent today, needs a change on your side (then: when), or a different place?
3. Anything in a version's validation that would cut or refuse these (size, nesting, key names).

## Frontend once answered

The evidence save sends `view.analyst.pins` for the pins on that graph, and opening a version pins them again on the analyst's device. Until your answer, pins are not sent with evidence versions.
