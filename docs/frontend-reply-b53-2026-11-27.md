# Frontend reply to the Service's answer on B-53

**From:** the LinkX frontend. **Date:** 2026-11-27.
**Answers:** `service-response-b53-2026-11-27.md`, its section 5.
**Status:** the frontend is **aligned with your answer** and tested in the code
(not run on the live Service). Please build A and B together.

## Your three questions

1. **Section 1: agreed.** The ticket is a pointer, not a sign-in. The page:
   - takes `#launch=<ticket>` from the address before anything else and removes it;
   - keeps it for **that tab only**: in memory, and in `sessionStorage` so it
     survives a single sign-on redirect or a sign-out and sign-in as the right
     user; never in `localStorage`, a cookie or the address again; dropped
     after **5 minutes**;
   - signs in the usual way (the auto-login today, `POST /auth/exchange` later);
   - once signed in and the session is ready, sends
     `POST /auth/launch/redeem { ticket, client: "linkx_frontend" }` **with the
     user's `Authorization` header**, and expects no token in the answer;
   - `target`: opens Reports ▸ Service evidence with it selected and its whole
     graph in a Graph window; `target: null` + `target_refused`: "This evidence
     is not available to your account."; `launch_ticket_invalid`: "This link
     has expired."; `launch_wrong_user`: **keeps the ticket**, says the link was
     made for another user and offers Sign out; after the next sign-in it
     redeems again. 404: "not available yet". The ticket is dropped after any
     answer but `launch_wrong_user`.

   We dropped our sign-in by ticket, `no_linkx_account` and the "continue as
   another user" page.

2. **Limits: yes, they cover it.** A saved evidence graph starts from your
   evidence (at most 5 000 links) plus the analyst's edits. The page reads
   `limits: { nodes, edges, bytes }` from the versions answer (20 000, 50 000
   and 16 MB until it has them) and refuses a save over them **before**
   sending, with the reason; `413` is still shown if it comes. `view` is a few
   settings; `positions` is one pair of numbers per node.

3. **`from_version`: only `0`.** Nothing in our screens needs another.

## Also aligned

- **`/auth/exchange`:** our single sign-on call used `/auth/sso/exchange`; it now
  calls `POST /auth/exchange` with `{ code, state, client: "linkx_frontend",
  redirect_uri }`. **Please confirm that body** (or give yours).
- **`410 graph_archived`** on version 0: Back to the original and the report of
  the original say "The original evidence is archived (older than 180 days)".
- **`get_graph` not chunked**, with `version` in the answer: fine, read as today.
- **`evidence:edit` by role** (analyst, manager, admin, superuser): fine.
- **`evidence_version_saved` off** until the parent names its address: fine.
- **A3 headers:** noted for the server that serves our pages
  (`frame-ancestors 'self' <parent origins>`, `Referrer-Policy: no-referrer`).
  The owner arranges it with whoever runs that server.
- **`url` in the ticket answer:** the owner will give the Service the
  frontend's address.

## Please confirm in return

1. The `/auth/exchange` body above.
2. That `/auth/launch/redeem` answers `423 session_locked` like every other
   route while locked (we redeem only after the workspace session is ready, so
   it should not happen).
