# Prompt for the Service team: B-53, opening evidence from the parent, and evidence versions

Give the block below to the Service (backend) agent as it is. Its answer
should come back as `service-response-b53-2026-11-27.md` in this folder.
Design on the frontend side: `parent-launch-and-evidence-versions-plan.md`.

---

```text
You are working on the LinkX Service (the backend). The frontend has built two
connected features against a proposed API. Implement it exactly, reliably and
securely, or say precisely where you differ. This is a national AML system:
evidence is audit material, and a launch link signs a person in.

######################################################################
## PART A. Opening evidence from the parent ("Open app")
######################################################################

The parent platform shows a 25-node sample of an evidence graph. Its "Open
app" button must open LinkX in a new browser tab, sign the user in through the
parent's single sign-on when they have a LinkX account, and show that evidence
with its whole graph open. Owner's decision: a launch ONLY OPENS. It never
starts a run, sends feedback, changes or deletes anything.

### A1. The parent asks for a ticket (server to server)

POST /api/v1/launch-tickets
Caller: the parent's SERVICE ACCOUNT only (client credentials; mutual TLS or a
signed request as you already use for the parent). Never callable from a
browser token; refuse with 403 { "code": "launch_not_allowed" }.
Body:
  { "subject": "<the parent user's SSO subject>",
    "target": { "kind": "evidence", "id": "<evidence report id>" } }
  (kind "evidence" now; reserve "alert", "system_report", "task" for later
  and refuse unknown kinds with 400 invalid_field.)
200 -> { "ticket": "<opaque>", "expires_at": "<ISO 8601 with zone>",
         "url": "https://<linkx frontend>/#launch=<ticket>" }

The ticket:
- at least 128 bits from a cryptographic random source, URL-safe;
- stored HASHED (for example SHA-256), never in clear, never logged;
- SINGLE-USE: redeeming marks it used atomically (two redeems at the same time:
  exactly one succeeds);
- valid 60 seconds;
- bound to the subject, the target and the calling parent client.
Do not check the target's existence at this step in a way that leaks it to the
parent beyond what the parent already knows; do check it exists (404
target_not_found to the parent's server is fine: it named it).

### A2. The browser redeems it

POST /auth/launch/redeem   body { "ticket": "...", "client": "linkx_frontend" }
No Authorization header (the user may not be signed in yet).
200 -> the SAME shape as POST /auth/sso/exchange (token, user, with its
       permissions), plus:
       "target": { "kind": "evidence", "id": "...", "trace_id": "...",
                   "external_reference_id": "...", "tab": "evidence" }
Refusals:
- ticket unknown, already used or expired: 400 { "code": "launch_ticket_invalid" }
  (one code for all three; never say which);
- the subject has no LinkX account: 403 { "code": "no_linkx_account" };
- account inactive / locked: the same codes as your sign-in uses;
- the user exists but may not see the target now (permission, domain): sign
  them in anyway and answer 200 with "target": null and
  "target_refused": "not_available".
Map the parent subject to the LinkX user the same way /auth/sso/exchange does.
Tell us that mapping (handoff §3 question 1: SSO subject, username, or a table).
Rate limit redeems per client IP (for example 20 a minute) and answer 429.

### A3. Headers on the frontend's pages (your web server / proxy)

- Content-Security-Policy: frame-ancestors 'self' <the parent's origins>
  (and X-Frame-Options: SAMEORIGIN for old browsers when no parent embeds it);
- Referrer-Policy: no-referrer.
The ticket is after "#", so it is never sent to a server; keep it that way:
never move it into a query string or a path.

### A4. Audit

Record each ticket issued and each redeem: parent client, subject, LinkX user,
target, result, time, request id. Never the ticket itself.

######################################################################
## PART B. Evidence versions
######################################################################

Evidence is changed the way STR alert results are: the analyst edits the
graph, then SAVES explicitly; each save is a new version with a history.
Owner's decisions:
1. The ORIGINAL is never overwritten. Every version is kept, immutable, for
   audit, with the evidence's retention.
2. Saving needs a NEW permission, "evidence:edit", granted per role/user by
   you and listed in the signed-in user's permissions. Without it the user can
   open and explore, not save.
3. The parent is told of each new version (B5).

### B1. The history

GET /api/v1/reports/evidence/<id>/versions
-> { "current_version": 3,
     "versions": [
       { "version": 0, "kind": "original", "saved_by": null, "saved_at": "...", "note": "", "counts": { "nodes": 812, "edges": 1940 } },
       { "version": 1, "kind": "modified", "saved_by": "<username>", "saved_at": "...", "note": "Merged duplicates", "counts": {...} },
       { "version": 2, "kind": "reverted", "saved_by": "...", "saved_at": "...", "note": "", "from_version": 0, "counts": {...} }
     ] }
Newest first is fine; say which. Same read permission as the evidence itself.
No graph data in this answer.

### B2. A version's graph

The existing graph route (POST /get_graph with id "evidence", trace_id,
report_id) takes an optional "version": absent = the CURRENT version, 0 = the
original, n = that version. Same chunked answer as today. Unknown version:
404 { "code": "version_not_found" }.

### B3. Saving a version

POST /api/v1/reports/evidence/<id>/versions
Permission: evidence:edit (else 403 { "permission": "evidence:edit" }).
Body, a modified graph:
  { "base_version": 3,
    "graph": { "nodes": [...], "edges": [...],
               "positions": [[ "<node id>", { "x": 1, "y": 2 } ], ...] | null,
               "run_settings": {...} | null,
               "view": { ...the Graph window's settings, filters, search... } },
    "note": "optional, at most 500 characters" }
Body, back to the original (the page sends this when the analyst reset to the
original and changed nothing after):
  { "base_version": 3, "from_version": 0, "note": "" }
  -> you COPY version 0 yourselves; the page sends no graph, so a changed
     graph can never be passed off as the original. kind "reverted".
200 -> { "version": 4, "kind": "modified" | "reverted", "saved_by", "saved_at" }
Refusals:
- base_version is not the current version (someone saved in between):
  409 { "code": "version_conflict", "current_version": 5, "saved_by", "saved_at" }
  Check and write atomically, so two saves from the same base never both win.
- graph invalid: 400 { "code": "invalid_graph", "message" }.
- too large: 413.
Validate the graph YOURSELVES, as the frontend does for imported files:
at most 100 000 nodes and 300 000 links; ids strings or numbers up to 512
characters, unique; every link's source and target among the nodes; no keys
"__proto__", "constructor" or "prototype" at any depth; nesting at most 8
levels; text values cut at 2 MB in total per property; positions finite and
within ±10 000 000; strip control characters except tab and line breaks.
Refuse rather than repair silently, except for the control characters.

### B4. The evidence list and record

On GET /api/v1/reports/evidence (and the record), add per evidence:
"current_version" (0 when never changed), "modified" (current_version > 0 and
its kind is not "reverted"), "last_modified_by", "last_modified_at".

### B5. The parent is told

After each saved version, send the parent (the channel you already use for
alert feedback) an "evidence_version_saved" message:
  { "evidence_id", "external_reference_id", "version", "kind",
    "saved_by", "saved_at" }
with your usual retries. The parent's sample should then show the current
version. Never block the save on the parent's answer.

### B6. Security and audit

- Every version: who, when, base version, kind, counts, note, request id, in
  the audit trail. Versions are immutable: no route edits or deletes one.
- Graph contents never in logs or error reports.
- Rate limit saves per user (for example 10 a minute; 429).
- The evidence's existing read rules apply to every version.

######################################################################
## What the frontend already does
######################################################################

- Reads "#launch=<ticket>", removes it from the address at once, and redeems
  it. 404/405/501 on the redeem route: "Opening from the parent is not
  available yet." and the ordinary sign-in page.
- On success: signs in (as /auth/sso/exchange), opens Reports ▸ Service
  evidence with the record selected, and its graph in a Graph window. A
  different user already signed in on that browser is asked first.
- Evidence Graph windows show a save icon (with evidence:edit), mark unsaved
  changes, ask before closing unsaved, warn before leaving the page.
- Saves with base_version; on 409 offers "Keep mine" (POST again with the new
  base) or "Take theirs" (draws the current version).
- Reset graph offers "View only" or "Back to the original evidence" (draws
  version 0; saved with from_version 0 if untouched after).
- Shows "Modified · version n" in the list, and a History tab per evidence.
- The Evidence Report PDF draws the current version, stamped
  "MODIFIED · VERSION n", with the history in its appendix, or the original.
- While the versions route answers 404: evidence windows work as before (no
  save icon, Reset view only).

######################################################################
## Tests we expect
######################################################################

- A ticket: redeemed once; a second redeem, an expired one and a made-up one
  all give launch_ticket_invalid; two concurrent redeems: one wins.
- A browser token cannot create a ticket.
- No LinkX account -> no_linkx_account; a target the user may not see ->
  signed in, target null.
- The ticket never appears in any log line.
- Versions: save from the current base; a stale base -> 409; two concurrent
  saves from the same base -> one wins; from_version 0 copies the original
  exactly; version 0 is unchanged after any number of saves.
- Without evidence:edit -> 403. Invalid graphs (each rule in B3) -> 400.
- The parent receives evidence_version_saved; a parent that is down does not
  block the save.

######################################################################
## Your answer
######################################################################

Reply with a document (service-response-b53-2026-11-27.md) giving, for A1 to
A4 and B1 to B6: Built / Built with changes / Refused / Later, and why; the
exact names, codes and statuses where they differ from this proposal; the
subject-to-user mapping; how evidence:edit is granted by default (which
roles); when it is deployed and where to test it. Do not rename anything
silently: the frontend is built against these names.
```
