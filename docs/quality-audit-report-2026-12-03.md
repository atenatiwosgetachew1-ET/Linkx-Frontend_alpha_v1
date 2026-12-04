# Quality audit of the incubation frontend: closing report

Date: 2026-12-03. Scope: the repository root only. Plan and findings log: `quality-audit-plan-2026-12-02.md` (§11 holds every finding with its evidence and decision).

**This is an evaluation against criteria taken from ISO/IEC 25010, ISO/IEC 27002 and OWASP ASVS. It is not a certification and may not be described as one.**

## 1. Result

| Area | Before | Now | What moved it | What holds it back |
|---|---|---|---|---|
| Security | 5 | 6.5 | Chart tooltips escape record text; production builds use the HTTPS address; the workspace is inert behind the lock and the false "asks for the password" switch is gone; exports are recorded by the Service and marked CONFIDENTIAL | Auto-login on one shared account; token in `localStorage`; served headers not checked; analyst work kept device-wide; the serving host's certificate is self-signed and expired |
| Integrity | 7.5 | 8.5 | An error boundary per window; report sort, search and dates done by the Service; a malformed answer is no longer read as "nothing" or "saved"; cut lists say so; dashboard counts agree with Tasks; long ids keep their digits; a missed poll no longer fails a job | Tasks and alerts still load 50; none of it has been seen in a browser or run against the live Service |
| Performance | 6.5 | 7.5 | First download 663 kB to 409 kB (compressed); timers rest in a hidden tab; listener leaks closed; 4.2 MB unused image removed | One 1 MB stylesheet up front; windows re-render on any workspace change (both deferred) |
| Workflow and process | 4.5 | 6 | One-command gate (`npm run check`); release procedure drafted; settings example; Node version pinned | No automatic gate, no second reviewer, date-only commit messages; the release draft has open points |
| Maintainability | 6.5 | 7 | 1,698 tests (was 1,614), lint clean; build tools updated, known vulnerabilities 16 to 6 and none in what is shipped | Very large components and loose feature boundaries (deferred); the test runner needs a major upgrade |
| Handoff documents | 8 | 9 | README current; every finding carries its decision and owner; B-63, B-64 and B-66 requested, answered and aligned | Manual screenshots not refreshed for today's changes |

**Overall: 7.3 out of 10 (before: 6.2).** Scored the same way as the first evaluation.

The figure rests on code reading, tests and builds. **Nothing was viewed in a browser or run against the live Service by the auditor** (the owner's own run-through on the dev instance followed: §6), and all of the work is uncommitted. A live run-through that finds no fault would support the figure; one that finds faults would lower it.

## 2. The 28 findings

| State | Findings |
|---|---|
| Fixed | F-002, F-005, F-006, F-007, F-009 (the frontend's part), F-012, F-014, F-016 |
| Fixed in part | F-004, F-013, F-015, F-017, F-018, F-024, F-025, F-027, F-028 |
| Accepted by the owner as it is | F-001 (auto-login required until single sign-on), F-003 (analyst work stays on the device; it now travels with the graph file and evidence versions instead), F-026 |
| Deferred by the owner | F-020, F-021, F-022, F-023 (`post-sale-backlog.md` §8) |
| Left | F-019 (sign-in video: needs a smaller file from the owner) |
| Open | F-008 |
| Decided after this report was written (2026-12-03) | F-010 accepted as the parent and host's to set; F-011 fixed (`.env` no longer tracked) |

### The three still open

- **F-008. The token is in `localStorage`, and signing out in one tab leaves the others signed in.** A cookie session is the Service's to offer (B-65). The interim step named in the log, a sign-out signal across tabs, was not built: it changes sign-out behaviour, so it waits for the owner's word.
- **F-010. No content security policy or framing policy was confirmed.** The headers the serving host sends were not checked. The parent app must stay allowed to frame Linkx.
- **F-011. `.env` is tracked in git** with internal addresses and the auto-login default. No credential is in it. Untracking it changes how a fresh checkout builds, so it waits for the owner's word.

## 3. Checks run at the end

- `npm run check` (last run at the end of 2026-12-03, after the additions in §6): lint 0 errors (5 standing warnings), 207 test files and 1,698 tests passed, theme check clean, production build made.
- Dependency audit (owner's approval): 16 known vulnerabilities before, 6 after the non-breaking updates. The 6 are in the test runner and in the server side of the socket library, which is not in the built files.
- Secret scan (local pattern search, tracked files and the folder's history): no token, key or password found. Not a dedicated scanner.
- Manual rebuilt after the additions in §6 (27 chapters, web and PDF). Four images it names are not in `manual/images/`; screenshots were not refreshed.

## 4. Not checked

- The app in a browser: the new popups (Reports **Download list**, xVigilance **Download summary**), the lock, the error screen, the cut-list notes.
- The live Service: a list answer without `count` now shows "could not load"; evidence versions carrying pins and saved views (B-66) were aligned from the Service's written answer only.
- First paint was not timed; the size figures come from the build.
- The served response headers, TLS and the serving host.
- Anything outside the repository root.

## 5. What would raise the rating

| Step | Whose | Effect |
|---|---|---|
| A live run-through of the windows touched, in the parent app's iframe | Owner, with the frontend | Confirms or corrects the figure above |
| Commit the work; write the release's mode (auto-login) in its notes | Owner | The state rated here becomes a known release |
| A valid certificate on the serving host; framing and content headers set there | Owner (host) | Closes F-010 and the open part of F-009 |
| Single sign-on paired | Owner, Service, parent app | Ends the shared account (F-001), allows a real lock (F-004), per-user storage (F-003) and a cookie session (F-008). The largest single step |
| An automatic gate and a second reviewer | Owner | Closes F-025 |
| The four deferred restructurings | After the sale | Performance and maintainability |

With the first three, about 8. With single sign-on and the gate, 8.5 to 9.

## 6. After the report: the owner's run-through and what followed (2026-12-03)

The owner ran the dev instance against the live Service. The rating in §1 is not rescored here.

| What | Result |
|---|---|
| Reports dates reversed or equal showed the Service's message | Fixed: "Check the dates", no request sent. Confirmed by the owner |
| Tasks history count | Shown in the section title ("History 50/95"). Confirmed by the owner |
| `session_locked` notice stayed after unlock | Fixed. Confirmed by the owner |
| Viewer export in Graph, Table and Chart | Hidden in all three |
| **My graphs** (B-67, new) | Reports tab plus save and open icons in the Graph window; private, deletable, versioned, kept apart from evidence. Service live. Confirmed working by the owner |
| Sign-out signed the default account straight back in | Fixed: the Service ending the session during a sign-out is no longer taken for a lost session, and a late renewal is discarded. Owner's check owed |
| STR feedback PDF did not say its results were modified | Fixed: `MODIFIED` in every page header, a line in the Method appendix, and every section drawn from the graph as the analyst saved it. Owner's check owed. The mark is sent to the Service and recorded in LinkX (B-68, deployed 2026-12-03); the parent is not told until its team confirms the field |
| F-010 | Accepted by the owner as the parent and host's to set |
| F-011 | Fixed: `.env` no longer tracked |
| STR feedback PDF picture and options | The picture of results saved from the alert's Graph window is that window's (same entities, same places); **Options** beside **Download PDF** sets the report size and entity naming. Confirmed by the owner |

Still open: the token half of F-008 (in `localStorage` until the Service offers a cookie session, B-65). Its tab half is closed as observed by the owner: tabs of one browser sign out and in together, and the owner chose to keep that. Screenshots retaken at double density on 2026-12-03 (97, with four new ones for My graphs and the PDF options); 4 images remain the owner's to place. Still owed: a preview-build pass for the split loading, the release procedure's open points, the commit.


## 7. Re-rating after the owner's run-through (2026-12-03, evening)

Scored the same way as §1 (the mean of the six areas, Security counted twice). What changed since §1: the owner ran the dev instance against the live Service and confirmed each item in §6; the work is committed and pushed; the screenshots are retaken.

| Area | §1 | Now | Why it moved | What still holds it back |
|---|---|---|---|---|
| Security | 6.5 | 7 | Sign-out no longer signs the default account back in; tabs of one browser sign out together (observed by the owner); `.env` no longer tracked; viewer exports hidden in all three windows | The shared auto-login account; the token in `localStorage` (B-65); the serving host's certificate and headers, which are the host's to set |
| Integrity | 8.5 | 9 | The items of §6 were seen working by the owner against the live Service, which §1 lacked; the STR feedback PDF follows the analyst's graph and says it is modified; the mark is recorded by the Service (B-68) | Tasks and alerts still load 50; the parent is not told of modified results until its team confirms the field |
| Performance | 7.5 | 7.5 | Nothing new | The split loading has not been tried from a preview build; first paint not timed; the two deferred items |
| Workflow and process | 6 | 6.5 | The rated state is now a commit on the remote, the first with a message that says what is in it | No automatic gate, no second reviewer; the commit after it is date-only again; the release procedure's open points |
| Maintainability | 7 | 7 | 1,698 tests; My graphs came with its own tests | As in §1 |
| Handoff documents | 9 | 9.5 | All 97 screenshots retaken at double density, four new; manual and findings log current | Four images are the owner's to place |

**Overall: 7.6 out of 10 (§1: 7.3; first evaluation: 6.2).**

The run-through did find faults (the reversed-dates message, the lock notice, the sign-out, the PDF not matching the adjusted graph). Each was fixed and then confirmed by the owner, which is why Integrity rises and does not fall. The auditor still viewed nothing in a browser except the manual's demo screenshots.

What would raise it further is unchanged from §5: a valid certificate and headers on the serving host (about 8), then single sign-on and an automatic gate with a second reviewer (8.5 to 9).

**This remains an evaluation against criteria taken from ISO/IEC 25010, ISO/IEC 27002 and OWASP ASVS. It is not a certification.**

## 8. Re-rating after v1.1.1 (2026-12-04)

Scored the same way as §1 and §7: the mean of the six areas, with Security counted twice.

What changed since §7:
- The repository was cleaned up, and the app moved to its root.
- The token left browser storage, and the Service's refresh cookie went live (B-69).
- An automatic check, versions and a one-command release with rollback were added.
- Three releases went out: v1.0.0, v1.1.0 and v1.1.1.

The owner confirmed v1.1.1 in the parent app: the version shown, sign-in kept across reloads, tabs aligned, and sign-out followed.

| Area | §7 | Now | Why it moved | What still holds it back |
|---|---|---|---|---|
| Security | 7 | 7.5 | The token is never in browser storage. The Service's `HttpOnly; Secure; SameSite=None; Partitioned` cookie rotates, detects reuse, and refuses other origins (403, checked live). Sign-out reaches every tab. F-008 is closed on both sides | The open auto-login account, the largest exposure, closes with single sign-on. The host's certificate and headers are the host's to set. The CDR copy shares the origin (F-029, new) |
| Integrity | 9 | 9 | Nothing lost or misreported | v1.1.0 shipped a fault: reloading one of two tabs signed both out. The owner's check found it and v1.1.1 fixed it, with tests. That is why this does not rise |
| Performance | 7.5 | 7.5 | Nothing new; first load not timed | Main file is 1.5 MB (410 kB compressed) |
| Workflow and process | 6.5 | 7.5 | GitHub check on every push. Versions, tags and changelog. `scripts/release.sh <version>`: it checks before it commits, and rollback takes a second. `develop` for work, `main` for live. Three releases and one rollback point, all used. F-024 closed, F-025 mostly | No second reviewer. Releasing v1.1.0 briefly took the CDR site down (a checkout of an old branch), restored within minutes; the procedure now warns against it |
| Maintainability | 7 | 7.5 | One app at the repository root, the old app only in a tag, about 26,400 stray files gone. 1,712 tests | As in §1 otherwise |
| Handoff documents | 9.5 | 9.5 | The owner's four images placed and sized. Release, branch and changelog documents written and used | — |

**Overall: 8.0 out of 10 (§7: 7.6; §1: 7.3; first evaluation: 6.2).**

What would raise it further:
- a valid certificate and headers on the host, and the CDR copy moved off the origin: about 8.3;
- single sign-on, which closes the open auto-login, and a second reviewer: 8.5 to 9;
- a timed first load, and the main file split: Performance 8 or more.

**This remains an evaluation against criteria taken from ISO/IEC 25010, ISO/IEC 27002 and OWASP ASVS. It is not a certification.**
