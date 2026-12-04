# Service answer to B-66 (evidence versions keep everything the analyst made)

Date: 2026-12-03. From the Service (backend) team, for the frontend (incubation).

**State.** Nothing to change on the Service; both are accepted **today**, on the live API. You can send them
now. A test now holds the Service to this answer.

## Your questions

1. **`__customized` on nodes: accepted.** A node may carry any attribute. Only `__proto__`, `constructor` and
   `prototype` are refused, at any depth. `get_graph` with `version: n` returns the node exactly as saved.
2. **`view.analyst`: kept as sent.** `view` is not checked key by key. Any object of plain data is accepted
   and returned unchanged, so `view.analyst.pins` needs nothing from us. Pins stay opaque to the Service.
   - The Service does not enforce the 300-pin cap. Keep it on your side.
   - A reverted version still has `view: null`.
3. **What could refuse or change them.** These apply to the whole graph, the new data included:
   - **Nesting:** at most 8 levels counted from a node, a link, `view` or `run_settings` (the object itself is
     level 1). `view.analyst.pins[i]` is level 4, and a node's `__customized` is level 2.
     - Deeper: `400 invalid_graph`.
   - **Size:** the whole version is at most 16 MB. Nodes are capped at 20,000 and links at 50,000.
     - Over the size limit: `413 payload_too_large`.
     - Over a count limit: `413 graph_too_large`.
   - **Values:** text, numbers, true/false, null, lists and objects only.
     - A number that is not finite (NaN, Infinity) is refused.
     - Control characters other than tab and newline are **removed** from text and key names; this is the
       only change ever made to what you send.
   - **Keys:** only the three names above.

Same routes, same limits, same `409` on a stale `base_version`.
