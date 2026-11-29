# Opening evidence from the parent, and evidence versions

Owner's decisions, 2026-11-27. Service request: **B-53** (`backend-requests.md`);
the prompt for the Service is `backend-prompt-b53-parent-launch-2026-11-27.md`,
its answer `service-response-b53-2026-11-27.md`, our reply
`frontend-reply-b53-2026-11-27.md`. **Aligned with the Service's answer the same
day** (owner: follow the Service): the ticket opens, it does not sign in.
**Built by the Service** (`86f7504`, `service-built-b53-2026-11-27.md`) and
aligned again the same day (reply `frontend-reply-b53-built-2026-11-27.md`).

## 1. What the owner asked for

The parent platform and the sibling services only see a **sample** of an
evidence graph (25 nodes). An analyst who wants the whole graph clicks
**Open app** on the parent:

1. LinkX opens in a **new tab**.
2. The user is **signed in automatically** when they have a LinkX account (the
   parent's single sign-on).
3. They land on the **evidence**, with its **whole graph already open** in a
   Graph window.
4. From there it is ordinary LinkX: they do whatever their account's
   permissions allow.

Evidence is then changed **the way STR alert results are**: what is touched
counts only once **saved**; a save updates the evidence and leaves a **history**
entry. **Reset** can put the graph back to the **original evidence**, which
again counts only once saved.

## 2. Decisions

| # | Decision |
|---|---|
| 1 | The original evidence is **never overwritten**. A save makes a **new version**; the original and every version are kept for audit. Saving after a reset makes a version equal to the original ("Reverted to the original"). |
| 2 | The **Evidence Report PDF** draws the **current version**, marked "Modified · version n", with the version history in its Appendix A. The **original** can be drawn too. (Replaces "an Evidence Report is always original", 2026-11-18, for modified evidence.) |
| 3 | Saving evidence needs its own permission, **`evidence:edit`**, granted by the Service. Without it the graph opens and can be explored, but not saved. |
| 4 | The **parent is told** when a version is saved, so its sample follows. |
| 5 | **Reset graph** in an evidence window offers both: **View only** (today's reset) and **Back to the original evidence**. |
| 6 | A launch **only opens**. It never starts a run, sends feedback or deletes anything. |
| 7 | ~~The launch ticket signs the user in.~~ **Replaced by the Service's answer:** the ticket is a pointer. The user signs in the usual way (auto-login today, single sign-on `POST /auth/exchange` later); the page then redeems the ticket with the user's own token, and what opens is decided by that user's permissions. |

## 3. Opening from the parent (launch), as the Service built it

```
Parent server ──POST /api/v1/launch-tickets──► LinkX Service   (service account with launch:issue)
      ◄── { ticket, expires_at, url } ──
Parent page opens url in a new tab:  https://<linkx>/#launch=<ticket>
LinkX page: the ticket is taken from the address at once, kept for this tab
            (memory and sessionStorage, 5 minutes at most).
            Signed in the usual way (auto-login; later single sign-on).
LinkX page ──POST /auth/launch/redeem { ticket } + the user's token──► Service
      ◄── { target: { kind: "evidence", id, trace_id, … } } ──
LinkX page: Reports ▸ Service evidence with the record selected; its whole
            graph in a Graph window.
```

- **The ticket gives no rights.** It is single-use, valid **5 minutes** (a
  sign-in can come between), tied to the parent user and the record, kept
  hashed by the Service and never logged. After `#`, so it never reaches a
  server's logs or another site; the page removes it from the address first.
- **Redeemed once signed in and the session is ready**, with the signed-in
  user's token. The page trusts no id it is given: only the Service's `target`.
- **Answers:**
  - `target`: opens it.
  - `target: null`, `target_refused: "not_available"`: "This evidence is not
    available to your account." (the ticket is used up).
  - `launch_ticket_invalid` (used, expired or unknown alike): "This link has
    expired. Open it again from where you came."
  - `launch_wrong_user` (a single sign-on user other than the ticket's): "This
    link was made for another user. Sign out, sign in as that user, and it
    opens." with **Sign out**. The ticket is kept in the tab and redeemed after
    the next sign-in (the Service makes it invalid after 5 such refusals).
  - `423` (locked) and `429` (too many): kept, with **Try again** (not used up).
  - 404 (no route yet): "Opening from the parent is not available yet."
- **Who may redeem:** the parent user the ticket names; an account that did not
  come from the parent (a local account, the shared auto-login account) too,
  as the ticket gives no rights.
- The restore question (last workspace) still comes after a reload; a launch
  opens its record in addition to what is restored, never instead.
- Production's `linkx_header_trigger` message is not carried over.
- Single sign-on with PKCE (`src/auth/ssoPkce.js`): the page makes the
  verifier and state, sends the user to the parent's authorize page, checks the
  state on return and sends exactly `{ code, code_verifier, redirect_uri }`.
  Not started anywhere until the Service gives the authorize address and
  client id; `503 parent_oauth_disabled` until it is switched on.
- Single sign-on: the route is `POST /auth/exchange` (not `/auth/sso/exchange`);
  a parent user is the LinkX user `parent:<SSO subject>`, made at the first
  single sign-on, with roles from the parent's token at every sign-in
  (`LinkAnalysisManage` → analyst, `LinkAnalysisRead` → viewer).

## 4. Evidence versions (the STR pattern)

| STR alert results (today) | Evidence (new) |
|---|---|
| The Graph window is tied to the alert (`metadata.alert`) | Tied to the evidence (`metadata.evidence.reportId`) |
| Save to STR results, the icon beside Redo | **Save to evidence**, the same icon, same place |
| Results marked **Modified** | Evidence marked **Modified · version n** (Reports list and details) |
| The alert's history ("Results saved … (modified)") | The evidence's **History** tab: each version, who, when, note |
| Extract again drops the modified results | **Reset graph ▸ Back to the original evidence**, then Save |
| Closing unsaved asks first | The same, and leaving the page warns |

- **What a version holds:** the graph (entities, links and their edits), the
  entity positions, the run settings it was made with, and the Graph window's
  view settings (formatting, filters, search). Not its linked Table and Chart
  windows.
- **Saving:** the page sends the graph with the **version it started from**.
  If someone saved in between, the Service refuses (`version_conflict`), and the
  user chooses: **Keep mine** (saved over theirs as the next version) or **Take
  theirs** (their version is drawn; mine is lost).
- **Reverting:** after **Back to the original evidence** and nothing else, the
  save asks the Service to copy the original itself (`from_version: 0`), so the
  page cannot pass a changed graph off as the original. Changed after the
  reset: an ordinary modified version.
- **Opening** an evidence graph draws its current version. The Service's graph
  route takes `version` (absent: current; `0`: the original). A saved version
  comes back with its positions and view (`get_graph` results), drawn through
  `graphRestore` as STR results are; the original and reverted versions have
  none.
- **Limits** (the Service's, read from its versions answer, `limits`):
  20 000 entities, 50 000 links and 16 MB a version by default. Over them, the
  page says so before sending and suggests Export instead.
- **An archived original** (after 180 days): version 0 answers `410
  graph_archived`; Back to the original and the report of the original say
  "The original evidence is archived (older than 180 days)". Version 0 says
  `archived` in the list, so neither is offered then. `413 graph_too_large`
  / `payload_too_large` name the limit.
- **`evidence:edit`** comes with the analyst, manager, admin and superuser
  roles (not viewer); a holder may save a version of any evidence they can read.
- **The parent is told** (`evidence_version_saved`): built by the Service and
  switched off until the parent names where it receives it.
- **Without `evidence:edit`:** no save icon; Reset ▸ Back to the original is
  still offered to look at it, labelled "not saved".
- **The Evidence Report PDF** (Reports ▸ Download report and Generate report in
  an evidence window): the current version, its stamp "MODIFIED · VERSION n"
  under the title and its history in Appendix A; the form offers "Original
  evidence" instead.

## 5. Until the Service has it

Built against the proposal and dormant while the routes answer 404:
- no `#launch=`: nothing changes; with one and no route: "Opening from the
  parent is not available yet." and the ordinary sign-in;
- no versions route: evidence windows work as today (no save icon, Reset is
  view only).

## 6. Files

- `src/auth/launchTicket.js`: taking the ticket from the address and keeping
  it for the tab; `src/auth/AuthContext.jsx` takes it at start.
- `src/services/launchApi.js`: the redeem with the user's session.
- `src/workspace/components/WorkspaceFrame.jsx`: redeeming once signed in, and
  opening the record.
- `src/services/evidenceVersionsApi.js`, `src/features/reports/lib/evidenceVersions.js`:
  the versions store, save, revert, conflict.
- `src/features/reports/components/EvidenceSaveButton.jsx`: the icon.
- `GraphWindowBody.jsx` (one line for the icon, the Reset choice),
  `ReportsWindowBody.jsx` / `ReportDetail.jsx` (badge, History tab),
  the report model (stamp and appendix).

## 7. Live test (owed)

1. Open app from the parent: new tab, signed in, evidence selected, whole graph.
2. With an expired link (after 5 minutes); signed in as another single sign-on user (`launch_wrong_user`, Sign out, sign in as the right user: it opens); the shared auto-login account (it opens, with its own permissions).
3. Change the graph, close: asked. Save: Modified · version 2, history entry, parent told.
4. Reset ▸ Back to the original, save: version 3 "Reverted to the original".
5. Two tabs save the same evidence: the second is asked.
6. A Viewer account: no save icon.
7. Download report: stamped and with history; Original evidence: as before.
