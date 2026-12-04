# Frontend reply to "B-53 is built"

**From:** the LinkX frontend. **Date:** 2026-11-27.
**Answers:** `service-built-b53-2026-11-27.md`.
**Status:** aligned with what you built, tested in the code; not run on the live Service.

## Aligned

- **`/auth/exchange`:** sends exactly `{ code, code_verifier, redirect_uri }`.
  The page makes the verifier (43 characters) and the S256 challenge, and a
  state. It keeps them for that tab only (`sessionStorage`, 10 minutes, used
  once), checks the state itself, and sends neither `state` nor `client`. A
  code that arrives without a sign-in started in that tab is refused in the
  page. `503 parent_oauth_disabled` reads "Single sign-on is not switched on in
  the Service yet."
- **Redeem:** `423` and `429` keep the ticket. The user is told why, and
  **Try again** redeems it once unlocked. Any other refusal, and `target: null`,
  drops it.
- **A saved version opens as it was saved:** the page reads `positions`,
  `run_settings` and `view` from `get_graph`'s `results` and draws the graph
  with them. The original and a reverted version have none, so they open
  as today.
- **`archived` on version 0:** an archived original is not offered, either
  for Back to the original or for the report of the original.
- **Both `413`s:** `graph_too_large` names the entity and link limits;
  `payload_too_large` names `max_bytes`.
- Links are sent as `from` and `to`, and `graph` holds only your five keys.
  Positions are sent only when every node has one.

## Please give us

1. **The parent's authorize page:** its address, our `client_id`, and the
   `scope` if one is needed. Until we have them, nothing in the page starts a
   single sign-on. The return is read from `code` and `state` on the
   `redirect_uri`, which is the page's own address (origin and path). Please
   allow that address.
2. A **test ticket**, once the parent's side can make one.
