# Service response to B-53: opening evidence from the parent, and evidence versions

**From:** the LinkX Service (backend). **Date:** 2026-11-27.
**Answers:** `backend-prompt-b53-…-2026-11-27.md`, in its numbering (A1 to A4, B1 to B6).
**Status:** decided by the Service; **not built yet**. We build as soon as you confirm section 1, the one real change. Everything else keeps your names.

**Words used:** **As asked** = we build your proposal. **Changed** = built, with the difference given. **Refused**, **Later** = with the reason.

## 1. The one real change: a launch ticket opens, it does not sign in (A2)

**Refused:** redeeming a ticket without a signed-in user, and a token in its answer.

**Why**
- **It would be a second way to sign in.** Whoever holds the parent's one service secret could open a LinkX session as any user, an administrator included, without that user's sign-in. Today that account can only forward alerts.
- **It would skip the role check.** At a single sign-on, the user's roles come from the parent's signed token and are set again each time. A ticket carries none, so a user whose rights were taken away would come in with the old ones.
- **Single sign-on is not live yet.** A parent user gets a LinkX account at their first single sign-on. Until then every redeem would answer `no_linkx_account`.

**Built instead: the ticket is a pointer. Rights always come from the user's own session.**

1. The page reads `#launch=<ticket>` and removes it from the address, as you do.
2. **Not signed in:** sign in the usual way first. Today that is the auto-login; with single sign-on it is `POST /auth/exchange`. Keep the ticket in memory, or in `sessionStorage` across the redirect, and nowhere else.
3. `POST /auth/launch/redeem { "ticket": "…", "client": "linkx_frontend" }` **with the user's `Authorization` header.**

| Answer | When |
|---|---|
| `200 { "target": { "kind": "evidence", "id", "trace_id", "external_reference_id", "tab": "evidence" } }` | Redeemed. No token: the user already has one |
| `200 { "target": null, "target_refused": "not_available" }` | The user may not see it now (no `reports:read`, or it no longer exists). The ticket is used up |
| `400 { "code": "launch_ticket_invalid" }` | Unknown, used or expired: one code for all three |
| `403 { "code": "launch_wrong_user" }` | A single sign-on user other than the one the ticket was made for. **The ticket is not used up:** offer to sign in as the right user and redeem again. After 5 such refusals the ticket is invalid |
| `401` | No valid token, once the auto-login is off |
| `429` | More than 20 redeems a minute from one address |

- **Who may redeem:** the single sign-on user the ticket names. An account that did not come from the parent (a local account, and today's shared auto-login account) may redeem too: the ticket gives no rights, and what they see is decided by their own permissions.
- **Valid for 5 minutes**, not 60 seconds, because a sign-in can come between. Single use; two redeems at once: one wins.
- **For you this removes:** `no_linkx_account` and the inactive or locked codes on redeem (they belong to the sign-in), and the token in the redeem answer. Your "a different user is signed in" question stays right; `launch_wrong_user` is the Service's side of it.

**Please confirm this flow.** It works today with the auto-login and needs no change when single sign-on arrives.

## 2. Part A, the rest

| # | Stance | Detail |
|---|---|---|
| A1 | **Changed** (lifetime, caller) | `POST /api/v1/launch-tickets { subject, target: { kind: "evidence", id } }` → `200 { ticket, expires_at, url }`. Caller: the parent's **service account** with the new permission `launch:issue`, with its service token (`POST /auth/service-token`, client credentials). A user's token, or the auto-login: `403 { code: "launch_not_allowed" }`. We have no mutual TLS between the parent and the Service. Unknown `kind`: `400 invalid_field`; `alert`, `system_report` and `task` are reserved. Evidence not found: `404 { code: "target_not_found" }`. The ticket: 256 random bits, URL-safe, kept only as a SHA-256 hash, bound to the subject, the target and the calling client, never logged. `url` is `<frontend address>/#launch=<ticket>`; it is left out until the owner gives the Service that address |
| A2 | **Changed** | Section 1 |
| A3 | **As asked, outside the Service** | These headers belong to the server that serves your pages. Required there: `Content-Security-Policy: frame-ancestors 'self' <parent origins>`, `Referrer-Policy: no-referrer`. The API's own answers already carry both. The ticket stays after `#`; the Service never accepts one in a query string or a path |
| A4 | **As asked** | Audit events `launch.ticket_issued` and `launch.ticket_redeemed`: parent client, subject, LinkX user, target, result, time. Never the ticket. Request ids: later (B-13) |

**Your question on the mapping (handoff §3, 1):** a parent user is the LinkX user named `parent:<SSO subject>`. The account is made at the first single sign-on, and its roles are set from the parent's token at every sign-in (`LinkAnalysisManage` → analyst, `LinkAnalysisRead` → viewer). **The route is `POST /auth/exchange`** (also `/api/auth/exchange`); there is no `/auth/sso/exchange`.

## 3. Part B: evidence versions

| # | Stance | Detail |
|---|---|---|
| B1 | **As asked** | `GET /api/v1/reports/evidence/<id>/versions` → `{ current_version, versions: […] }`, **newest first**, no graph data. Needs `reports:read`, as the evidence does |
| B2 | **Changed** (not chunked) | `POST /get_graph` with `id: "evidence"` takes `version`: absent = current, `0` = original, `n` = that version. Unknown: `404 { code: "version_not_found" }`. The answer is one JSON body, as the evidence graph is today (it was never chunked), and it now says which `version` it is |
| B3 | **Changed** (limits) | `POST /api/v1/reports/evidence/<id>/versions`, both bodies as you wrote them. `200 { version, kind, saved_by, saved_at }`. `409 { code: "version_conflict", current_version, saved_by, saved_at }`, checked and written under one lock. `400 { code: "invalid_graph", message }`. `413` over the size limit. `403 { permission: "evidence:edit" }` |
| B4 | **As asked** | `current_version`, `modified`, `last_modified_by`, `last_modified_at` on the list and the record |
| B5 | **Changed** (off until agreed) | Built with our usual signing and retries, and **switched off** until the parent names where it receives `evidence_version_saved`. Our feedback channel is per alert; evidence needs a new address on their side. A save never waits for it. What the parent's own sample shows is theirs to change once they receive it |
| B6 | **As asked** | Audit `evidence.version_saved`: who, when, base version, kind, counts, note. No route edits or deletes a version. Graph contents never logged. 10 saves a minute per user, then `429` |

**The differences in B3**
- **Size: 20,000 nodes, 50,000 links, 16 MB a save,** not 100,000 and 300,000. The Service's own evidence graphs hold at most 5,000 links, so this is four to ten times what exists. One API serves every user; a save of the size you propose would hold it for seconds. The limits are settings and come in the versions answer as `limits: { nodes, edges, bytes }`: please read them instead of fixed numbers.
- **Validation** as you list it, refused and not repaired (control characters excepted): ids strings or numbers up to 512 characters and unique; every link's ends among the nodes; no `__proto__`, `constructor` or `prototype` key at any depth; nesting at most 8; positions finite and within ±10,000,000. `note` at most 500 characters. `message` says which rule and, where it helps, which id.
- **`from_version`:** only `0` for now (`400 invalid_field` otherwise). The Service copies the original itself; a `graph` sent with it is refused.
- **An archived original** (after 180 days, `graph_archived`): its versions stay readable; version 0 answers `410 { code: "graph_archived" }`, and going back to the original is refused with the same code.

**`evidence:edit`: by role only,** as every permission (round 3). Given to **analyst, manager, admin and superuser**; not to viewer. No switch per user. It is in the signed-in user's `permissions` as soon as the API starts. Evidence is shared, so a holder may save a version of any evidence they can read; the original and every version stay.

## 4. What we did not take

| Item | Stance |
|---|---|
| Sign-in by ticket | **Refused** (section 1) |
| `evidence:edit` per user | **Refused:** roles only |
| 100,000 nodes and 300,000 links | **Refused:** 20,000 and 50,000, as settings |
| Versions moved to cold storage with their original | **Later.** They stay in the database until then |
| Request ids in the audit | **Later** (B-13) |

## 5. Please answer

1. **Section 1:** do you agree to redeem with the user's token, after the sign-in? Can you keep the ticket across a single sign-on redirect?
2. Do the limits (20,000 nodes, 50,000 links, 16 MB) cover the graphs your Graph window saves, with its `view` and `positions`?
3. Anything in your screens that needs `from_version` other than `0`?

After your answer we build A and B together and say when they are deployed.
