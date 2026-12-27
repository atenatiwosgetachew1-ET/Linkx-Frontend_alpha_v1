# Coverage sheet: the workspace areas

Status of this sheet: **done (2026-12-26).** Code gaps fixed in four parts (shell and Quick analysis with the demo Service, windows and restore, right panel / analyst note / Presentation, lock / session / Help / notices) plus the lock hold for the closing dialogs and top layers; chapters 00, 01, 02-windows, 02-workspace, 02c-presentation (new), 03, 04, 07, 13, 14 and the workspace parts of 19, 21, 22 rewritten so every Partial, Missing and CONFLICT row is covered; Service questions in S-16. Left on purpose: layout keys with no age limit and the shared auto-login account's single workspace copy (owner / Service decisions); Source setup values and evidence labels still kept in the workspace copy; no notification list. Written from the code, read-only, by four readers; each row is one thing a user can see or do, marked against the manual: **Covered**, **Partial**, **Missing**, **CONFLICT**. Manual lines are given as chapter:line (00 = about this manual, 01 = welcome, 02 = windows, 02w = workspace, 03 = shortcuts, 04 = lock and sign-out, 07 = quick analysis, 13 = analyst note, 14 = team work).

## Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Launcher, central and System panel, footer | 78 | 51 | 21 | 4 | 2 |
| B. Windows, tabs, restore, shortcuts | 137 | 84 | 35 | 17 | 1 |
| C. Right panel, Quick analysis, analyst note, Presentation | 108 | 62 | 29 | 14 | 3 |
| D. Lock and sign-out, tour, release notes, Help, notifications, team work | 143 | 74 | 42 | 23 | 3 |
| **All** | **466** | **271** | **127** | **58** | **9** |

## A. Launcher, central and System panel, footer

Status of this sheet: **inventory (2026-12-26), part A: launcher, central panel shell, System panel, footer and popups, external-access banner, background, other non-window items of WorkspaceFrame.** Read-only; nothing in the project was changed.

Manual keys: 00 = 00-about-this-manual, 01 = 01-welcome, 02w = 02-workspace, 02win = 02-windows, 03s = 03-shortcuts, 04 = 04-lock-and-sign-out, 05p = 05-preferences, 07 = 07-quick-analysis, 14 = 14-team-work, 17 = 17-configuration, 19 = 19-messages, 21 = 21-reference. The Quick analysis internals, right panel, analyst note, presentation, lock/sign-out and Help are other readers' work and appear only as boundary rows. 22-glossary has no launcher, sidebar, footer or dashboard entry, and 21-reference mentions only window limits (21:55, 21:70).

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| Launcher (left sidebar) | 26 | 24 | 1 | 1 | 0 |
| Canvas: name, notices line, banner, background | 4 | 0 | 4 | 0 | 0 |
| Central panel (WorkspaceHome.jsx), shell only | 7 | 4 | 1 | 1 | 1 |
| System panel (SystemDashboard.jsx, DashboardCharts.jsx) | 22 | 8 | 11 | 2 | 1 |
| Footer and its popups | 10 | 8 | 2 | 0 | 0 |
| Other things WorkspaceFrame shows (not windows) | 9 | 7 | 2 | 0 | 0 |
| **Total** | 78 | 51 | 21 | 4 | 2 |

### Launcher (left sidebar)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Brand button: opens the launcher out / closes it | WorkspaceFrame.jsx:1081-1094 | Tooltip/aria "Expand launcher" / "Collapse launcher"; label "Linkx" + "Web analyzer"; img alt "Linkx logo" | 02w:24 | Partial: "Collapse launcher" and the "Linkx · Web analyzer" label not named |
| 2 | Launcher closes after a choice or a click outside | WorkspaceFrame.jsx:402-416, 1022 | — | 02w:26 | Covered |
| 3 | **Source** button (gate: `source:create` + at least one usable path `canUseSourceWindow`; hidden when view-only) | launcherItems.js:7-16, 103-105 | Tooltip/label "Source" | 02w:32 | Covered |
| 4 | Source: no main session/token | WorkspaceFrame.jsx:1029-1032 | Notice line "Session is not ready yet." | 02w:220, 19:35 | Covered |
| 5 | Source: window cap (3) reached → newest Source window brought forward, notice from openWindow | WorkspaceFrame.jsx:1036-1039 | "You can have up to 3 Source windows open at a time. Close one to open another." | 02win:23, 21:55 | Covered |
| 6 | Source: all analysis sessions in use → notice + Tasks opens | WorkspaceFrame.jsx:1041-1045 | Notice **Analysis session limit reached**: "All 3 analysis sessions are in use (…). …" | 19:40, 02w:221 | Covered |
| 7 | Source: opens a session — `POST /init_source` (up to 5 tries on `session_id_in_use`), then the window | WorkspaceFrame.jsx:1047-1055; openSourceSession.js:9-17 | — | 21:70 | Covered |
| 8 | Source: 403 refusal | WorkspaceFrame.jsx:1057-1058 | "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." | 19:36 | Covered |
| 9 | Source: other failure (Service text passed through raw) | WorkspaceFrame.jsx:1059 | `error.message` or "Source window could not be initialized." | 19:37 | Covered |
| 10 | Source button greyed while its session is being opened | WorkspaceFrame.jsx:1102 | disabled; tooltip stays "Source"; no busy text | — | Missing |
| 11 | **Graph** button (gate `graph:create`) | launcherItems.js:17-24 | "Graph" | 02w:33 | Covered |
| 12 | **Chart** button (no permission; hidden when view-only) | launcherItems.js:25-31; workspaceTypes.js:22 | "Chart" | 02w:34 | Covered |
| 13 | **Table** button (no permission; hidden when view-only) | launcherItems.js:32-40 | "Table" | 02w:35 | Covered |
| 14 | **Reports** button (any of `graph:create`, `reports:read`, `reports:read_system`, `reports:read_evidence`) | launcherItems.js:41-54 | "Reports" | 02w:36, 02w:61 | Covered |
| 15 | **Tasks** button (no permission; hidden when view-only) | launcherItems.js:55-63 | "Tasks" | 02w:37 | Covered |
| 16 | **Libraries** button (always) | launcherItems.js:64-70 | "Libraries" | 02w:38 | Covered |
| 17 | **Configuration** button (gate `config:read`; hidden when view-only) | launcherItems.js:71-78 | "Configuration" | 02w:39 | Covered |
| 18 | **Settings** button (always) | launcherItems.js:79-85 | "Settings" | 02w:40 | Covered |
| 19 | Permission check on click (unreachable from the launcher: items are hidden) | WorkspaceFrame.jsx:1023-1026 | Notice **Permission denied**: "You need {permission} to use {label} windows." (source RBAC) | 19:42 | Covered |
| 20 | Tasks badge: own running tasks (foreign tasks not counted) | WorkspaceFrame.jsx:353, 1107-1115; taskRegistry.js:289 | Count; aria "{n} running task(s)" | 02w:56 | Covered |
| 21 | Reports badge: new reports/STR alerts since Reports was last in front; clears when Reports is active | WorkspaceFrame.jsx:328-349, 1107-1115 | Count; aria "{n} new report(s)" | 02w:57 | Covered |
| 22 | **Windows** switcher (floating only, ≥1 window) | WorkspaceFrame.jsx:1121-1129; WindowSwitcher.jsx:187-202 | Label "Windows"; tooltip "Switch window (` next window, Ctrl+` minimize all)"; aria "Switch window: {n} open" | 02w:46, 02win:108-120 | Covered |
| 23 | **Analyst note** button (hidden for view-only) — content covered by the analyst-note reader | WorkspaceFrame.jsx:1130-1145 | "Analyst note" | 02w:47 | Covered |
| 24 | **Dock** / **Float** toggle; stored per user in localStorage `linkx.windowLayout.v1` ({owner: {orientation, at}}, newest 20 users; owner key `id|username`); docked by default | WorkspaceFrame.jsx:1146-1163, 751-761; windowLayout.js:1-43 | Label "Dock"/"Float"; tooltip/aria "Switch to docked tabs" / "Switch to floating windows" | 02w:48, 02win:56 | Covered |
| 25 | **Presentation** button — covered by the presentation reader | WorkspaceFrame.jsx:1164-1178 | "Presentation" | 02w:49 | Covered |
| 26 | **Sign out** button — covered by the lock/sign-out reader | WorkspaceFrame.jsx:1179-1191 | "Sign out" | 02w:50 | Covered |

### Canvas: name, notices line, banner, background

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 27 | Current user chip (avatar letter + name; falls back to username, client_id, then "Analyst") | WorkspaceFrame.jsx:183-184, 1197-1200 | aria "Current user"; e.g. "D  Demo Analyst" | 01:35, 01:69 | Partial: 02-workspace does not list it; the "Analyst" fallback is not mentioned |
| 28 | Session notice line (Source open error, else session start error from SessionProvider) | WorkspaceFrame.jsx:1217-1221; SessionProvider.jsx:276, 283 | "Session initialization returned no session id." / raw `error.message` / "Session initialization failed." (plus the Source texts above) | 19:35-37 (Source texts only) | Partial: the three session-start texts are not in the manual |
| 29 | External access banner (gate: signed in and `users:manage` OR `config:write`); `GET /api/v1/system/external-access` at once and every 60 s (`suppressForbiddenHandler`); shown only while `enabled === false`; forgotten on sign-out | ExternalAccessBanner.jsx:12-45; externalAccess.js:20-79 | "External access is off" / "Since {date} by {who}. " + reason + "Turn it back on in Configuration ▸ System." (holder of both `users:manage` and `config:write`) or "Service accounts and external parties are refused." | 17:271-273 | Partial: the banner's words and the two endings by permission are not quoted |
| 30 | Network background (canvas, aria-hidden): animates only with the per-account preference on, motion allowed, tab visible, not presenting and no Graph window in front; else one still frame. Colours from `--network-node-color`, `--network-edge-color`, `--network-glow-color` | NetworkBackground.jsx:40-60, 204-218; WorkspaceFrame.jsx:1075-1076; backgroundAnimations.js:5-10 | — | 05p:41, 05p:48 | Partial: still frame while a Graph window is in front / presenting / reduced motion not mentioned |

### Central panel (WorkspaceHome.jsx), shell only

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 31 | Central panel hidden (inert, aria-hidden) while any window is not minimized; kept mounted | WorkspaceHome.jsx:456-467; WorkspaceFrame.jsx:1202 | — | 02w:75 | Covered |
| 32 | Page dots at the right edge | WorkspaceHome.jsx:469-484; main.css:1262-1270 | Tooltips "Quick Analysis Panel" / "System Panel"; aria "Navigate to Quick Analysis Panel" / "Navigate to System Panel" | 02w:72 | Covered |
| 33 | Footer round button between pages | WorkspaceHome.jsx:890-898 | Tooltip "Scroll to system panel" / "Scroll to quick panel"; aria "Scroll workspace panel" | 02w:73 | Covered |
| 34 | Scrolling the panels container past 35 % switches the page marker | WorkspaceHome.jsx:223-232 | — | — | Missing |
| 35 | Quick analysis panel (first page) — inputs, Analyze, status line are the quick-analysis reader's | WorkspaceHome.jsx:493-828 | "Quick analysis panel"; "A short run with the session configuration: one file, the last hour of a Kafka topic, or the next 15 minutes of a live source. Use a Source window for more." | 02w:67, 07 | Covered |
| 36 | Shortcut options **Tasks** / **Reports** on the quick panel (Tasks greyed with no tasks; Reports only for the launcher's Reports permission) | WorkspaceHome.jsx:365-387, 328-343 | "Tasks" / "Tasks ({n})"; greyed tooltip "No tasks yet: runs you start appear here."; "Reports" | 07:40 | Partial: the greyed reason is not in the manual |
| 37 | Quick analysis panel shown to every account, view-only included; Analyze greyed with raw permission keys | WorkspaceHome.jsx:401-412, 493-828 | "Your account needs analysis:run, source:create, source:connect for this." | 07:16 (says so); 01:21 | CONFLICT: 01:21 says Linkx "hides what your account cannot use, rather than showing it greyed out"; the panel (and 07:16) show it greyed to a view-only account |

### System panel (SystemDashboard.jsx, DashboardCharts.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 38 | Header and subtitle | WorkspaceHome.jsx:832-839 | "System panel"; "What your windows hold, at a glance: your work, the session and, for your access, the team and the Service." | 02w:68, 02w:81 | Covered |
| 39 | Refresh button (spins 650 ms; re-reads the Service figures) | WorkspaceHome.jsx:197-204, 840-848 | Tooltip/aria "Refresh system panel" | 02w:109 | Covered |
| 40 | Service reads when the page is shown and on refresh: `GET /api/v1/unattended-seats` (all), `GET /api/v1/tasks/summary?scope=mine&days=7` (all), `…scope=all` (`tasks:read_all`), `GET /auth/admin/users` and `GET /api/v1/reports/xvigilance/health?limit=50` (`users:manage`); all with `suppressForbiddenHandler` | SystemDashboard.jsx:266-289; tasksApi.js:36-49; unattendedSeats.js:43-52 | — | 02w:109 | Partial: when, not which figures come from the Service |
| 41 | Level label from permissions (`users:manage` → Administrator; `tasks:read_all`/`alerts:read_all` → Supervisor; else Analyst) | SystemDashboard.jsx:590; dashboardModel.js:10-18 | "Analyst view" / "Supervisor view" / "Administrator view" | 02w:81, 14:69-70 | Covered |
| 42 | Connection state | SystemDashboard.jsx:585-589 | "Online" / "Offline" | 02w:108, 02w:227 | Covered |
| 43 | Section tabs (keyboard ←/→/Home/End), attention count per tab | SystemDashboard.jsx:543-583 | "Your work", "Session and this computer", "Team", "Administration"; count tooltip "{n} need attention" | 02w:83-88, 107, 111 | Covered |
| 44 | Section notes | SystemDashboard.jsx:323, 397, 445, 490 | "Your own analyses and the STR alerts assigned to you." / "The analysis session’s set-up and how graphs are drawn here." / "Everyone’s analyses and alerts, as loaded in the Tasks and Reports windows." / "Read from the Service when this page is shown." | — | Missing |
| 45 | Read time | SystemDashboard.jsx:602 | "Service figures as of {HH:MM}" | 02w:109 | Covered |
| 46 | Earlier/Later arrows (greyed and dimmed when all cards are in view, no tooltip); sideways scroll past the last/first card turns to the next/previous section | SystemDashboard.jsx:118-226 | aria "Earlier cards" / "Later cards" | 02w:110 | Partial: turning sections by scrolling past the end is not described |
| 47 | Card tone tag | SystemDashboard.jsx:72 | "Check" (danger) / "Attention" (warning) | 02w:107 | Partial: the tag words are not named |
| 48 | Card **Analysis sessions** (everyone) | SystemDashboard.jsx:325-343 | "{used} of {limit}" "in use"; rows "Source windows", "Background streams", "Quick and alert runs", "Kept for graphs" | 02w:94 | Covered |
| 49 | Card **Your tasks** (everyone); action opens Tasks at the latest task | SystemDashboard.jsx:344-358, 311 | "{n}" "running"; rows "Finished today", "Stopped or failed today", "Suspicious results"; note "Latest: {title} · {status}." / "No tasks yet." (+ "Counted from the latest {a} of {b} tasks."); "Open Tasks"; chart "Your tasks ended, last 7 days", series "Finished" / "Stopped or failed", empty "None in these days" | 02w:95, 113 | Partial: "No tasks yet." and the empty chart text not mentioned |
| 50 | Card **Your STR alerts** (when STR alerts are not off); Open Reports only with the Reports permission | SystemDashboard.jsx:359-380, 303-308 | "{n}" "awaiting analysis"; rows "Data arriving", "Feedback to send", "Feedback failed", "Assigned to you"; note "Sample alerts: not from the Service."; "Open Reports" | 02w:96 | Partial: the sample-alerts note is not mentioned |
| 51 | Card **Unattended runs** (everyone) | SystemDashboard.jsx:229-234, 381-390 | "{a} of {t} free" / "Not offered to you" / "Not offered by the Service" / "Could not be read" / "Not read yet"; row "Your run": title or "None"; note "A seat keeps one batch run going after you sign out."; seat map caption "Each seat shown: {n} seats" | 02w:97 | Partial: the four non-ready states are not in the manual |
| 52 | Card **Session** (everyone); Open Configuration with `config:read` | SystemDashboard.jsx:399-414 | "Connected"/"Offline", "to the Service"/"no session yet"; rows "Domain", "Rule" ("Not set"), "Domains available" ("Not read yet"), "Domains turned off"; note "The domain and rule the analyses here run with."; "Open Configuration" | 02w:98 | Partial: "Domains turned off", "no session yet", "Not set" not mentioned |
| 53 | Card **Graph drawing** (everyone) | SystemDashboard.jsx:415-438 | "GPU"/"Standard" "drawing"; rows "Nodes at once", "GPU benchmark" ("Measured"/"Not suitable"/"Not run yet"), "Open windows"; note "Run the GPU benchmark in Libraries to see how this computer draws."; "Open Libraries"; chart "GPU benchmark, frames per second by nodes", empty "Benchmark not run yet", caption "Dashed: {n} fps, the least usable" | 02w:99 | Partial: benchmark states, note and chart not described |
| 54 | Card **Team tasks** (only `tasks:read_all`, inside Team) | SystemDashboard.jsx:447-461 | As Your tasks, chart "Team tasks ended, last 7 days", "No team tasks yet."; before loading: "Not loaded" "yet", "Shown once All tasks is opened in the Tasks window." | 02w:100, 224 | Partial: the manual implies both Team cards show in the Team section; each needs its own permission (Team STR alerts also needs STR alerts on) |
| 55 | Card **Team STR alerts** (only `alerts:read_all` and alerts on) | SystemDashboard.jsx:462-483 | "{n}" "awaiting analysis, of {total}"; rows + "Not assigned"; "Not loaded" / "Shown once All alerts is opened in the Reports window." | 02w:101, 225 | Covered |
| 56 | Card **Users** (`users:manage`) | SystemDashboard.jsx:492-501; dashboardModel.js:103-108 | "Reading…" / "Could not be read" / "{n}" "accounts"; rows "Active", "Turned off"; half ring "{p}%" "active"; "Open Settings" | 02w:102, 226 | Partial: "Reading…" not mentioned; "Could not be read" also covers refusals, not only "did not answer" |
| 57 | Card **xVigilance feed** (`users:manage`) | SystemDashboard.jsx:502-515; dashboardModel.js:110-130 | "Reading…" / "Could not be read" / "Paused" / status / "Running"; rows "Graphs analysed", "Last window end", "Last run", "Failed of recent runs"; chart "Recent feed runs, time taken", legend "Completed"/"Failed", empty "No runs yet"; "Open Settings" | 02w:103, 226 | Partial: as Users |
| 58 | Chart tooltips on pointer or keyboard focus (each mark focusable, role img) | DashboardCharts.jsx:23-58 | Tip: title + rows | — | Missing |
| 59 | Task charts fall back to the app's own tasks when `/api/v1/tasks/summary` fails | SystemDashboard.jsx:311-316 | Caption "The app holds its last 50 tasks: earlier ones in these days are not counted." only when the store is full and the week may be short | 02w:115 | CONFLICT: the manual says the chart "say[s] so" whenever the Service cannot be reached; the code falls back silently unless `weekMayBeShort` |

### Footer and its popups

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 60 | Partner logos (NBE, INSA, CTMS as letters, Linkx), name as tooltip | WorkspaceHome.jsx:867-873; partners.js:14-26 | Tooltips "National Bank of Ethiopia", "Information Network Security Administration (INSA)", "Central Transaction Monitoring System (CTMS)", "Linkx WebAnalyzer" | 02w:163, 01:71 | Covered |
| 61 | Copyright line | partners.js:33 | "© 2026 INSA. All rights reserved. Authorized use only." | 02w:163 | Covered |
| 62 | Version button → What’s new | WorkspaceHome.jsx:155, 875-888; appVersion.js:7 | "Linkx v{version}"; tooltip "Linkx v{v} · {summary} · Build {commit}" | 02w:178, 01:71 | Covered |
| 63 | What’s new opens by itself once per announced version per user (localStorage `linkx_release_seen:{version}:{owner}`), after the restore offer and tour, not while locked/presenting or another footer popup is open | WorkspaceHome.jsx:151-164; releaseNotes.js:57-72 | Title "What’s new in Linkx v{v}"; subtitle = summary; sections; "Close"; for builds without notes "Release details are unavailable for this build." | 02w:178 | Partial: the "unavailable" text is not mentioned |
| 64 | Footer links | WorkspaceHome.jsx:31-36, 899-903 | "Privacy Policy", "Terms of Service", "Contact Us", "Help" | 02w:165-170 | Covered |
| 65 | Footer document popup (Close, ×, Esc, backdrop) | FooterDocumentPopup.jsx:18-46 | Title, subtitle, hint "Last updated 1 December 2026", draft line ("Draft for review: your organisation’s compliance or legal team confirms it before it is final." / "Contacts to be completed: …"), tag "To be completed", "Close" | 02w:174 | Partial: the draft line and "Last updated" hint are not mentioned |
| 66 | Privacy Policy text | footerDocuments.js:8-90 | Sections "Who is responsible" … "Legal basis and your rights" | 02w:167 | Covered (see Code gaps: its browser-storage list is incomplete) |
| 67 | Terms of Service text | footerDocuments.js:91-158 | Sections "About these terms" … "Breaches, changes and contact" | 02w:168 | Covered |
| 68 | Contact Us text | footerDocuments.js:159-206 | Sections "Your account and access" … "When you write" | 02w:169 | Covered |
| 69 | Help link — Help is the Help reader's | FooterDocumentPopup.jsx:17; WorkspaceHome.jsx:899-903 | "Help" | 02w:170, 182-203 | Covered |

### Other things WorkspaceFrame shows (not windows)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| 70 | Run-ended notices (quick runs in the foreground excepted) | WorkspaceFrame.jsx:361-375 | "{title} completed" (input or "The results are ready." + " Its session is kept for its graph: save it or release it in Tasks."); "{title} failed" ("The analysis failed."); "{title} stopped" ("The analysis was stopped."); action "View task" | 19:251-252, 358-360 | Covered |
| 71 | Session not closed notice | WorkspaceFrame.jsx:436-447 | **Session not closed**: "The Service did not confirm closing the session of {title}. It may still count as an analysis session in use." | 19:248 | Covered |
| 72 | Restore offer (no ×, Esc does nothing); calls `POST /init_source` (attach), `POST /init_source`, `GET /session/{id}/status` | RestoreWorkspaceDialog.jsx:23-69; WorkspaceFrame.jsx:807-879 | "Restore your last workspace?"; "You left {n} windows open ({when}). Point at one to see what comes back of it."; "Comes back" / "Comes back in part" / "Cannot come back"; "Start fresh"; "Restore" / "Restoring…" (both greyed while restoring) | 01:33, 02win:149-171, 03s:98 | Covered |
| 73 | Restore result notices | WorkspaceFrame.jsx:875-878 | "Source windows kept", "Source window data gone", "Source window not reattached", "Workspace restored in part" | 19:253-256 | Covered |
| 74 | Guided tour on first arrival per user (localStorage `linkx.walkthrough.seen.v1`, newest 20 users), 0.9 s after the restore question; steps filtered by what is on screen | WorkspaceFrame.jsx:766-788; Walkthrough.jsx:30-123; walkthrough.js:14-130 | "{i} of {n}", "Skip tour" (last step: "Close"), "Learn more", "Back", "Start"/"Next"/"Finish" | 01:77-88 | Partial: the last step's top button reads "Close", not mentioned |
| 75 | Opened from a parent link: `POST /auth/launch/redeem` once signed in; ticket in sessionStorage `linkx_launch_ticket` | WorkspaceFrame.jsx:921-1001; launchTicket.js:9-47 | Notices **Opened from the parent**: "This evidence is not available to your account." / "The link opened nothing this page can show." / wrong user + "Sign out" / kept + "Try again" / "This link has expired. Open it again from where you came." | 01:53-60, 99-102 | Partial: "The link opened nothing this page can show." and the notice title are not in the manual |
| 76 | Close all (Ctrl+Shift+`) with one confirmation — windows reader | WorkspaceFrame.jsx:590-660 | "Close all {n} windows?"; "Close all" / "Keep open"; "Nothing open would be lost." | 03s:56-77 | Covered |
| 77 | Close questions for single windows (Analysis still running, Save this run first?, Close without saving?) — windows reader | WorkspaceFrame.jsx:510-588; CloseAnalysisDialog.jsx; SaveBeforeCloseDialog.jsx | "Keep running in background" / "Stop analysis"; "Save as evidence" / "Close without saving" / "Cancel"; "Close and lose this run’s graph?" / "Close anyway" | 02win:136-139, 19:243-244 | Covered |
| 78 | Leaving the page with work at risk: the browser's own prompt | WorkspaceFrame.jsx:904-913 | Browser text | 04:118-120 | Covered |

### Code gaps

Paths are under `src/workspace/components/` unless given in full.

1. **Figures and actions shown to accounts that cannot use them (owner rule: hide, and keep disabled).**
   - SystemDashboard.jsx:356 and :303 — **Open Tasks** on *Your tasks* (and the Team cards) opens the Tasks window for a view-only account. The launcher hides Tasks for view-only (workspaceTypes.js:22), and `tasks` is not in `VIEW_ONLY_WINDOW_TYPES` (workspaceTypes.js:23). Fix: build the action from the launcher's rule (`getVisibleLauncherItems(can, viewOnly)` includes Tasks), as `openReports` does.
   - SystemDashboard.jsx:413 — **Open Configuration** is gated on `config:read` only. The demo viewer holds `config:read` (demoRules.json), so a view-only account gets a button to a window the launcher hides. Fix: use the launcher's visibility, not `can(CONFIG_READ)`.
   - SystemDashboard.jsx:325-343, 381-390 — *Analysis sessions* and *Unattended runs* are shown to accounts that cannot start a run (no `analysis:run`/`source:create`, e.g. view-only). `loadSeats` (SystemDashboard.jsx:271) also calls `GET /api/v1/unattended-seats` for them. Fix: show these cards (and make the call) only for accounts that may run analyses.
   - WorkspaceHome.jsx:401-412, 493-828 — The quick analysis panel is shown to view-only accounts with **Analyze** greyed (see row 37, CONFLICT). Fix: hide the panel's inputs for accounts missing `analysis:run`/`source:create`, or ask the owner whether the 07:16 behaviour stands. The quick-analysis reader owns the panel.
   - WorkspaceFrame.jsx:1269 / WorkspaceFrame.jsx:1130 — the analyst note is hidden for view-only, which is correct. Listed for contrast only.
2. **Greyed controls without a reason.**
   - WorkspaceFrame.jsx:1102 — **Source** is greyed while a Source session is being opened, but its tooltip still reads "Source", with no busy text. Fix: tooltip "Opening a Source window…" and a busy mark on the button.
   - SystemDashboard.jsx:214-219 — **Earlier cards** / **Later cards** are greyed (the whole head is dimmed) with no tooltip. Fix: tooltip "All cards are in view" / "First cards" / "Last cards".
   - launcherItems.js:102 — `item.disabled` is never set by any launcher item. The branch is dead; remove it, or give it a reason when it is used.
3. **Raw error texts.**
   - WorkspaceFrame.jsx:1059 — the Source open error shows `error.message` verbatim. Fix: `getServiceRefusalMessage(error)` with the existing fallback.
   - shared/session/SessionProvider.jsx:283 — the session start error shows `error.message` verbatim in the canvas notice (WorkspaceFrame.jsx:1217-1221). Fix: map it to plain words, and add the texts to 19-messages.
   - WorkspaceFrame.jsx:1024, WorkspaceHome.jsx:408 — "You need {permission}…" and "Your account needs analysis:run, …" show permission keys. 19:42 and 07:16 accept this. Flag only.
4. **Stuck states / no dismiss.**
   - WorkspaceFrame.jsx:1217-1221 — the canvas notice line (`sourceOpenError`) has no ×, and it clears only on the next launcher click. It is also hidden under windows, inside the canvas. Fix: send it as a notice (`notify`) or add a dismiss button.
   - ExternalAccessBanner.jsx:67 / externalAccess.js:69-79 — a failed re-read keeps the last value, so the banner can show a stale state without saying so. Fix: after N failures, show "Could not be checked since {time}", or keep the time it was last read.
5. **Wrong or misleading states.**
   - SystemDashboard.jsx:270 — **Service figures as of** is set when the requests start, not when the answers arrive. It moves forward even when every read failed, and an Analyst view shows it although its only Service figures are seats and day counts. Fix: set `readAt` when the first answer arrives, and skip it when none did.
   - SystemDashboard.jsx:281-286 — *Users* / *xVigilance feed* show "Could not be read" for a refusal (403), a network failure and an unreadable answer alike, without the Service's reason. Fix: keep `getServiceRefusalMessage(error)` as the card note. Also correct the cause in 02w:226.
   - SystemDashboard.jsx:311-316 — a failed `/api/v1/tasks/summary` falls back silently unless `weekMayBeShort` (row 59, CONFLICT with 02w:115). Fix: show a caption whenever `summary.mine`/`summary.all` is null ("Counted from the tasks this page holds"), or change the manual.
   - SystemDashboard.jsx:281-283 / dashboardModel.js:103-108 — *Users* counts the rows of one answer. If the Service pages `/auth/admin/users`, the total is the page size. See Service questions.
   - SystemDashboard.jsx:500, 513 — **Open Settings** on *Users* and *xVigilance feed* opens Settings on its default tab, not Users or Linkx Vigilance. Fix: pass the tab in `openWindow` options.
   - WorkspaceHome.jsx:547 — "{n} workspace window active." is never plural ("3 workspace window active."). This is quick-panel text, passed on to that reader.
6. **Missing busy states.**
   - WorkspaceHome.jsx:840-848 — the refresh button spins for a fixed 650 ms whatever the reads take. Values from the last read stay on screen, unmarked, while new ones load ("Reading…" shows only before the first answer). Fix: keep the spin, or show a "Reading…" mark, until the requests settle.
   - WorkspaceFrame.jsx:1102 — see 2.
7. **Destructive actions without confirmation.** None found in this area. Sign-out and Close all ask first, and Start fresh is one of two explicit answers.
8. **Browser storage** (no tokens found in any of it):
   - `linkx.windowLayout.v1` (localStorage): per user, newest 20 owners, owner key `id|username`. OK.
   - `linkx.walkthrough.seen.v1` (localStorage): per user, newest 20. OK.
   - `linkx_release_seen:{version}:{owner}` (localStorage, releaseNotes.js:59): per user, but one key per version per user, never pruned. On a shared workstation the keys grow without limit. Fix: one map key with newest-N owners, like the others.
   - Background animations (`linkx.backgroundAnimations.v1` via preferenceOwner.js): per account. OK.
   - `linkx_launch_ticket` (**sessionStorage**, launchTicket.js:9-19): not per user. It is a pointer, not a credential (B-53); the Service checks the user. The Privacy Policy does not list it.
   - footerDocuments.js:45-50 — the Privacy Policy's "What stays in your browser" leaves out the tour-seen and What's-new-seen marks and the launch link held for the tab. Fix: add a line such as "Marks that you have seen the tour and each release note".
9. **Demo Service routes.**
   - **Missing:** `POST /auth/launch/redeem` (services/launchApi.js:31). Nothing under src/dev/demo answers it, so a parent link in `?demo=` falls to the demo's default answer. Fix: add a route that redeems an invented ticket to a demo evidence record, plus 423/429/wrong-user refusals.
   - Present: `/init_source` (incl. attach), `/session/{id}/status`, `/close_source_window`, `/api/v1/tasks/summary`, `/api/v1/unattended-seats`, `/auth/admin/users`, `/api/v1/reports/xvigilance/health`, `/api/v1/system/external-access`, `/domain-config?section=presentation`, `/api/v1/me/analyst-note`.
   - Weak: demoService.js:686-692 answers `/api/v1/tasks/summary?scope=all` for any role, with no `tasks:read_all` check. demoAdminService.js:241-244 answers `/xvigilance/health` without a permission check. `/api/v1/unattended-seats` never answers `not_offered` or an error, so the card's "Not offered to you" / "Could not be read" states cannot be shown in the demo.

### Service questions

1. `GET /auth/admin/users`: is the answer ever paged or capped? The System panel's **Users** card counts the rows of one answer as the total (dashboardModel.js:103-108). If it is paged, which field gives the total and the active count?
2. `GET /api/v1/reports/xvigilance/health`: which permission does the Service require? The panel asks only with `users:manage`, while Settings ▸ Linkx Vigilance is shown to every account except view-only (05-profile:30). Should the *xVigilance feed* card follow the same rule?
3. `GET /api/v1/unattended-seats` for accounts that cannot run analyses (view-only): does it answer `not_offered`, 403, or seats? The answer decides whether the card can be hidden from the Service's word alone.
4. `GET /api/v1/tasks/summary?scope=all` without `tasks:read_all`: is the answer 403, or silently the caller's own? The frontend asks only with the permission, but the demo answers anyone.
5. `GET /api/v1/system/external-access`: is there a cheap way (ETag, or a socket event) to learn of a change instead of a read every 60 s per administrator tab?

## B. Windows, tabs, restore, shortcuts

Status of this sheet: **inventory (2026-12-26), part B: window frame and header, docked tabs, the window list, window limits, closing and leaving, restore workspace and browser storage, and every keyboard shortcut in the app.** Read-only; nothing in the project was changed.

Manual references are chapter:line, for example 02:40 for 02-windows.md, 03:12 for 03-shortcuts.md, 02-workspace:46, 19:39 for 19-messages.md, 21:55 for 21-reference.md; other chapters by their number (01 welcome, 04 lock and sign-out, 05 preferences, 08b graph canvas, 08c graph panel, 10a chart window, 10b co-analyst, 11c tasks keeping, 12 reports, 12b alerts, 12c report record, 12d my graphs, 12e alerts feedback, 13 analyst note, 15 users, 16 service accounts, 17 configuration, 18 libraries, 18a libraries defaults, 20 vigilance). Code paths are under src/ (src/workspace/components unless another folder is given).

Permission gates in this part: the window Help button is hidden when the account may not read that chapter (WindowHelpButton.jsx:15-17); launcher items are hidden by permission and view-only (WorkspaceFrame.jsx:263-264); Configuration also refuses to open without config:read from any link (WorkspaceContext.jsx:10-14); view-only accounts open only Reports, Settings, Libraries and a report's Graph, Table and Chart (workspaceTypes.js:18-23). The frame, dock, list, Dock / Float and the shortcuts need no permission (owner rule: personal controls need none).

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Floating window frame and header | 19 | 10 | 5 | 4 | 0 |
| B. Docked tabs (WindowDock.jsx) | 12 | 8 | 2 | 2 | 0 |
| C. Launcher layout controls and the window list (WindowSwitcher.jsx) | 14 | 10 | 2 | 2 | 0 |
| D. Window limits and opening | 11 | 8 | 1 | 2 | 0 |
| E. Closing and leaving | 13 | 10 | 2 | 1 | 0 |
| F. Restore workspace and what is stored | 22 | 13 | 6 | 2 | 1 |
| G. Keyboard shortcuts (whole app) | 46 | 25 | 17 | 4 | 0 |
| **Total** | **137** | **84** | **35** | **17** | **1** |

### A. Floating window frame and header

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| A1 | Move: drag the title bar (3 px threshold before a drag starts; a plain click only focuses); kept inside the workspace bounds | WorkspaceWindow.jsx:52-53, 371-438, 410-415, 623-629 | — | 02:33, 02:43 | Covered |
| A2 | Dragging or resizing a maximized window drops the maximized state (the button reads Maximize again) | WorkspaceWindow.jsx:401-405, 454-458 | — | — | Missing |
| A3 | Title: kind and number; Source windows are numbered by their Service session id, multi-instance windows otherwise by count | WorkspaceWindow.jsx:631; workspaceReducer.js:47-53 | "Graph 1", "Source <session id>" | 02:23, 02:34 | Partial (Source windows are numbered by session id, not 1, 2, 3) |
| A4 | Label field in the header; kept as typed, 120 characters | WorkspaceWindow.jsx:632-642; workspaceReducer.js:218-230 | placeholder "Add a label"; aria-label "Window custom title" | 02:35, 02:49-52 | Covered |
| A5 | Help (?) button: opens Help over the windows at the window's chapter, or at the tab it shows (data-help-surface: Settings, Configuration and Libraries); hidden when the account may not read that chapter | WindowHelpButton.jsx:14-36; WorkspaceWindow.jsx:646; LibrariesWindowBody.jsx:274; ConfigurationWindowBody.jsx:643; SettingsWindowBody.jsx:118 | tooltip "Help for this window"; aria-label "Help for {title}" | 02:36; 02-workspace:197; 18:65; 05-profile:42 | Partial (02:36 names Settings and Configuration only; Libraries is tab-aware too) |
| A6 | Maximize / Restore: Graph, Chart and Table only; aria-pressed | WorkspaceWindow.jsx:8-12, 572-598, 647-661 | tooltip "Maximize" / "Restore"; aria-label "Maximize {title}" / "Restore {title}" | 02:37, 02:45, 02:197 | Covered |
| A7 | Maximize fills the centre plus the right panel only when the panel is expanded; with it collapsed, the centre only | WorkspaceWindow.jsx:116-120, 221-233 | — | 02:37 | Partial (collapsed case not said) |
| A8 | Restore goes back to the exact pre-maximize layout, else a centred default | WorkspaceWindow.jsx:582-587, 100-114 | — | 02:37, 02:45 | Covered |
| A9 | Close ×: goes through the close checks (section E) | WorkspaceWindow.jsx:600-603, 662-671; WorkspaceFrame.jsx:510-588 | tooltip and aria-label "Close {title}"; text "×" | 02:38 | Covered |
| A10 | Resize from left, right, bottom edges and both bottom corners | WorkspaceWindow.jsx:36-50, 444-564, 675-689 | aria-label "Resize window" (5 per window) | 02:39, 02:44 | Covered |
| A11 | Size limits: at least 640 × 420 (or the space there is); at most 1800 × 1200 when opened or resized | WorkspaceWindow.jsx:29-34, 138-151, 494-541, 618-619 | — | 02:44 | Partial (the 1800 × 1200 maximum is not stated) |
| A12 | New window placement: default 1179 × 823; the first centred in the central canvas, later ones cascade 30/24 px in cycles of 6, shifted 60 px each cycle; never over the right panel at first | WorkspaceWindow.jsx:19-27, 65-76, 299-328 | — | — | Missing |
| A13 | Clicking anywhere on a window brings it to the front and highlights it (stacking follows focus history) | WorkspaceWindow.jsx:57-63, 336-340, 613 | — | 02:27 | Covered |
| A14 | Windows follow the panel: when the right panel expands they are pushed left and shrunk to fit; with the panel expanded they may be dragged over it | WorkspaceWindow.jsx:221-233, 251-297, 342-358 | — | 02:43 | Partial (being pushed or shrunk, and extending over an expanded panel, not said) |
| A15 | Position and size saved with the window (and in the kept workspace) | WorkspaceWindow.jsx:360-369 | — | 02:175 | Covered |
| A16 | No minimize button on a window; Ctrl+` minimizes all; a minimized window is hidden and inert, state kept | WorkspaceWindow.jsx:608-611; workspaceReducer.js:193-197 | — | 02:126 | Covered |
| A17 | Loading screen while the window's code loads | WorkspaceWindowBody.jsx:17-21; WindowLoadScreen.jsx | (WindowLoadScreen) | — | Missing |
| A18 | A window that fails shows its own error; the others go on | WorkspaceWindowBody.jsx:86-95; ErrorBoundary.jsx:35-45 | "This window ran into a problem." "Close it and open it again. Your other windows are not affected." | 02:202 | Covered |
| A19 | Fallback body for an unknown window type (unreachable today) | WorkspaceWindowBody.jsx:79-83 | "{title} workspace placeholder" | — | Missing (developer text; see Code gaps) |

### B. Docked tabs (WindowDock.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| B1 | Docked is the default layout; one window shown, the others as tabs | WindowManager.jsx:10-12; workspaceReducer.js:18-20; windowLayout.js:12 | — | 02:56 | Covered |
| B2 | Tab: icon and title; native tooltip "{title} - {label}", or "{title} - {status}" when there is no label | WindowDock.jsx:129-167; windowSwitcher.js:32-37 | tooltip e.g. "Graph 1 - Case 42" | 02:64 | Partial (the tooltip shows the window's status when there is no label) |
| B3 | Choosing a tab shows its window (and brings a minimized one back) | WindowDock.jsx:157-167; workspaceReducer.js:181-191 | — | 02:64 | Covered |
| B4 | Label field in each tab; focusing it also switches to that tab | WindowDock.jsx:168-179 | placeholder "Add a label"; aria-label "{title} custom title" | 02:65 | Partial (switching on focus not said) |
| B5 | × on a tab: same close checks as floating | WindowDock.jsx:180-189 | tooltip and aria-label "Close {title}"; "×" | 02:66, 02:131 | Covered |
| B6 | Drag a tab onto another to reorder (mouse only) | WindowDock.jsx:98-118, 136-156; workspaceReducer.js:199-216 | — | 02:67 | Covered |
| B7 | The active tab is scrolled into view | WindowDock.jsx:68-81 | — | — | Missing |
| B8 | Help (?) on the tab bar, for the window shown or its tab | WindowDock.jsx:194-195 | tooltip "Help for this window" | 02:68 | Covered |
| B9 | Show all windows button and its menu (title and label or status per window) | WindowDock.jsx:196-233 | tooltip "Show all windows"; aria-label "Show all open windows"; menu "Open windows overview" | 02:69 | Covered |
| B10 | Closing the tab in view shows the one viewed before it (not minimized first) | workspaceReducer.js:71-77, 169-179 | — | 02:71 | Covered |
| B11 | Ctrl+` hides the whole dock (tabs and window), kept mounted | WindowDock.jsx:36-42, 121-125 | — | 03:29 | Covered |
| B12 | Chart windows, once shown, stay mounted (hidden) for speed | WindowDock.jsx:83-96, 240-248 | — | — | Missing (behind the scenes; no manual text needed) |

### C. Launcher layout controls and the window list (WindowSwitcher.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | Windows button: floating only, at least one window, hidden during Presentation; count badge | WindowSwitcher.jsx:187, 192-204; WorkspaceFrame.jsx:1121-1129 | label "Windows"; tooltip "Switch window (` next window, Ctrl+` minimize all)"; aria-label "Switch window: {n} open" | 02:109; 02-workspace:46; 02:196 | Covered |
| C2 | Opens with the previous window highlighted; most recently used first; order kept for the session only | WindowSwitcher.jsx:40, 66-71; windowSwitcher.js:6-29 | — | 02:122 | Covered |
| C3 | Search field, 80 characters; matches every word in title, label or status, kind and Source session id | WindowSwitcher.jsx:208-219; windowSwitcher.js:39-43 | placeholder and aria-label "Find a window" | 02:115; 03:85 | Partial (status and session id are searched too) |
| C4 | Row: title, label or status; choose to switch | WindowSwitcher.jsx:222-243 | — | 02:116 | Covered |
| C5 | Running badge | WindowSwitcher.jsx:241 | "Running"; title "An analysis is running in this window" | 02:117 | Covered |
| C6 | Current badge | WindowSwitcher.jsx:242 | "Current" | 02:118 | Covered |
| C7 | × on a row (not while Alt-cycling; mouse only, tabIndex -1) | WindowSwitcher.jsx:244-255 | aria-label and title "Close {title}" | 02:119 | Covered |
| C8 | Empty result | WindowSwitcher.jsx:260 | "No window matches." | — | Missing |
| C9 | Hint line | WindowSwitcher.jsx:261 | "↑ ↓ to choose · Enter to switch · ` next window" / "Release Alt to switch · ` next · Shift+` back" | 02:120 | Partial (the open list's hint offers ` but ` does nothing there; see Code gaps) |
| C10 | A click outside closes the list | WindowSwitcher.jsx:77-85 | — | — | Missing |
| C11 | Name tag while stepping with `: title, label or status, "n / N", about 1.1 s | WindowSwitcher.jsx:27-28, 106-113, 264-271 | e.g. "2 / 4" | 03:42 | Covered |
| C12 | Dock / Float button: toggles layout and remembers it per user | WorkspaceFrame.jsx:1146-1163 | label "Dock" / "Float"; tooltip and aria-label "Switch to docked tabs" / "Switch to floating windows"; aria-pressed | 02:27, 02:56-58; 02-workspace:48 | Covered |
| C13 | Preferences switch for the same choice | PreferencesPanel.jsx:136-140 | "Dock windows as tabs" | 02:27, 02:58 | Covered |
| C14 | Each user's layout applied at sign-in; a restored workspace then brings its own layout | WorkspaceFrame.jsx:751-761; workspaceReducer.js:316 | — | 02:58, 02:175 | Covered |

### D. Window limits and opening

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| D1 | Source windows: 3 at once | workspaceTypes.js:27 | — | 02:19; 21:55; 02-workspace:210 | Covered |
| D2 | Graph, Chart and Table: 5 together | workspaceTypes.js:28 | — | 02:20; 21:76; 02-workspace:211 | Covered |
| D3 | Reports, Tasks, Libraries, Configuration, Settings: one each; opening again brings it forward (and un-minimizes it) | workspaceReducer.js:25-30, 116-139 | — | 02:21 | Covered |
| D4 | At a limit: notice, and the newest window of that kind (or group) comes forward | WorkspaceContext.jsx:125-131; workspaceReducer.js:141-148 | title "{label} window limit reached"; "You can have up to {limit} {label} windows open at a time. Close one to open another." | 02:23, 02:192-193; 19:39, 19:576 | Covered |
| D5 | Analysis sessions all in use: notice and Tasks opens | WorkspaceFrame.jsx:1040-1045 | "Analysis session limit reached" + sessionLimitMessage | 02:194; 19:40 | Covered |
| D6 | Source launcher button greyed while a Source window is being opened; its tooltip still reads "Source", no reason given | WorkspaceFrame.jsx:1096-1104 | tooltip "{label}" | — | Missing |
| D7 | Source opening errors (status line on the canvas) | WorkspaceFrame.jsx:1028-1031, 1056-1059, 1217-1221 | "Session is not ready yet." / "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." / the error's own message / "Source window could not be initialized." | 19:35-37 | Covered |
| D8 | Launcher fallback when a permission is missing (launcher hides such items) | WorkspaceFrame.jsx:1023-1026 | title "Permission denied"; "You need {permission} to use {label} windows." | 19:42 | Covered |
| D9 | View-only account opening another window | WorkspaceContext.jsx:117-124 | title "Not available"; "Your account can view reports and their graphs, not open {Label} windows." | 02:13, 02:195 | Covered |
| D10 | Configuration without config:read, from any link | WorkspaceContext.jsx:10-14, 109-116 | title "Permission denied"; "You need {permission} to open {Label}." | 19:43 (generic "You need … to ….") | Partial (this exact text is not listed) |
| D11 | Restore applies the same limits and one-of-a-kind rules; windows over a limit are skipped without a word | workspaceReducer.js:283-307 | — | — | Missing |

### E. Closing and leaving

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| E1 | Analysis still running dialog (Source window with a live stream); Escape, × and a click outside keep the window | CloseAnalysisDialog.jsx:9-55; WorkspaceFrame.jsx:567-571, 683-690, 1223-1231 | title "Analysis still running"; body "… has not finished. Keep it running as a background task (follow it in the Tasks window), or stop it now. It keeps its analysis session after it completes, until you save it with its graph or release it."; buttons "Stop analysis", "Keep running in background" (focused); × "Keep the window open" | 02:131, 02:135, 02:143; 19:243; 03:201 | Covered |
| E2 | Save this run first? (finished run not saved, account can save evidence) | SaveBeforeCloseDialog.jsx:39-61; WorkspaceFrame.jsx:572-577 | title "Save this run first?"; body "… is not saved as evidence. Once the window is closed, its graph can no longer be shown or saved. The task itself stays in Tasks."; "Cancel", "Close without saving", "Save as evidence" (focused) | 02:136, 02:141; 19:244 | Covered |
| E3 | Close and lose this run's graph? (no evidence:create, graph not kept by the Service) | SaveBeforeCloseDialog.jsx:39, 49-52, 62-64; WorkspaceFrame.jsx:578-585 | title "Close and lose this run’s graph?"; "Cancel" (focused), "Close anyway" | 19:245 | Partial (missing from the 02 dialog table) |
| E4 | Save as evidence from the close dialog, then the window closes | WorkspaceFrame.jsx:668-681, 1256-1267 | "Saved as evidence"; "Saved without its graph": "… The Source window was left open." | 19:246-247 | Covered |
| E5 | Evidence Graph window changed, not saved as a version | WorkspaceFrame.jsx:531-540 | "Close without saving?" "This window changed {ref}. Close it, and those changes are lost: …"; "Close anyway" / "Keep open" | 02:137; 12c:315 | Covered |
| E6 | Configuration window with unsaved changes | WorkspaceFrame.jsx:521-530 | "Close without saving?" "Configuration has changes that are not saved. Close it, and they are lost."; "Close anyway" / "Keep open" | 02:138; 19:935 | Covered |
| E7 | STR alert's Graph/Table/Chart window not saved to the results | WorkspaceFrame.jsx:541-552 | "Close without saving?" (two texts); "Close anyway" / "Keep open" | 02:139; 12b:258-260; 19:748-749 | Covered |
| E8 | A Graph window drawn or changed here (not evidence, not an alert) closes at once, though Close all and a reload count it as work lost | WorkspaceFrame.jsx:553-565 vs 611-615; leaveReasons.js:27, 33 | — | 02:131 ("Most windows close at once") | Partial (not said that such a graph is lost without a question; see Code gaps) |
| E9 | Source session not confirmed closed | WorkspaceFrame.jsx:436-448 | "Session not closed": "The Service did not confirm closing the session of {title}. It may still count as an analysis session in use." | 19:248 | Covered |
| E10 | Close all (Ctrl+Shift+`): one question listing what would be lost | WorkspaceFrame.jsx:594-649 | title "Close all {n} window(s)?"; lines as listed; "Nothing open would be lost."; "Close all" / "Keep open" | 03:56-77; 02:127; 17:121; 12d:246 | Covered |
| E11 | Close all does nothing during Presentation | WorkspaceFrame.jsx:654 | — | — | Missing |
| E12 | Reload or tab close with work to lose: the browser asks in its own words | WorkspaceFrame.jsx:881-913; leaveReasons.js:21-39 | (browser text) | 02:186 | Covered |
| E13 | The same reasons in the sign-out dialog | leaveReasons.js:28-38; WorkspaceFrame.jsx:914-919, 1236-1245 | "1 running analysis will be stopped." … "Configuration has changes that are not saved: they will be lost." | 04:100-108 | Covered |

### F. Restore workspace and what is stored

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| F1 | Offered after a reload or a sign-in, once the session is ready | useWorkspaceCopy.js:23-102; WorkspaceFrame.jsx:764, 1233-1235 | — | 02:147 | Covered |
| F2 | Dialog heading and lead | RestoreWorkspaceDialog.jsx:30-35 | "Restore your last workspace?"; "You left {1 window \| n windows} open ({date, time}). Point at one to see what comes back of it." | 02:153-154 | Covered |
| F3 | A pill per window, focusable, tooltip with what comes back | RestoreWorkspaceDialog.jsx:8-12, 37-59 | "Comes back" / "Comes back in part" / "Cannot come back" + note | 02:154 | Covered |
| F4 | Outcome notes | workspaceCopy.js:233-252 | e.g. "Its setup returns in a new session. Choose its files again, and type any password that was not saved. A running analysis does not come back." | 02:163-173; 19:583 | Covered |
| F5 | Pills ignore permissions and free sessions: a window the account can no longer open shows "Comes back", then is left out | workspaceCopy.js:233-252 vs WorkspaceFrame.jsx:820-827 | "Comes back" | 02:154, 02:199 | Partial (see Code gaps) |
| F6 | Buttons; both greyed while restoring | RestoreWorkspaceDialog.jsx:62-65 | "Start fresh", "Restore" (focused), "Restoring…" | 02:155 | Partial (the busy state is not described) |
| F7 | No ×; Escape and a click outside do nothing | RestoreWorkspaceDialog.jsx:20-22, 27 | — | 02:159; 03:98 | Covered |
| F8 | Start fresh forgets the kept copy | useWorkspaceCopy.js:92-100 | — | 02:155 | Covered |
| F9 | Restore results | WorkspaceFrame.jsx:807-879 | "Source windows kept", "Source window data gone", "Source window not reattached", "Workspace restored in part" ("a window you have no permission for", "a Source window (all analysis sessions are in use)") | 02:199-201; 19:253-256 | Covered |
| F10 | Right panel tab, layout, front window, positions and sizes come back | workspaceCopy.js:221-230; workspaceReducer.js:310-320 | — | 02:157, 02:175 | Covered |
| F11 | A maximized window comes back at full size but not maximized | WorkspaceWindow.jsx:169, 594; workspaceCopy.js:135-141 | — | — | Missing |
| F12 | Kept: localStorage "linkx.workspace.last.v1", one copy per user, 7 days, 20 windows, at most 5 users; tab copy in sessionStorage | workspaceCopy.js:20-31, 289, 299-337 | — | 02:179-182; 21:22 | Partial (5-user cap and the tab copy not said) |
| F13 | Allow-list: Reports keeps its filter choices (requester, status, alert status, band, from, to, sort), page offset and the selected record | workspaceCopy.js:167-179 | — | 02:172, 02:181 | CONFLICT (02:181 says filter values are never kept) |
| F14 | Allow-list: Source setup (connection type, topic, paths, ports, database, columns, rule, tool user name, addresses without a login, at most 300 characters; defaults left out) | workspaceCopy.js:44-95 | — | 02:166, 02:181 ("plain settings") | Partial (user names and addresses not named) |
| F15 | Allow-list: evidence references and cover data (trace id, report id, external reference, domain, domain distribution, score, system rules) and the alert id and reference | workspaceCopy.js:121-131, 142-153 | — | 02:181 | Partial (not named; see Code gaps and Service questions) |
| F16 | Never kept: passwords, files, graph contents, searches, formatting rules; Settings keeps its tab only (no Users drafts) | workspaceCopy.js:6-9, 97-118, 133, 160-166 | — | 02:181 | Covered |
| F17 | Remember window layout off: nothing kept; forgets this account's copy only (key "linkx.workspace.remember.v1\|<owner>") | workspaceCopy.js:21-27, 257-273, 342-361 | "Remember window layout" | 02:184; 02:198 | Covered |
| F18 | Several tabs of one user | useWorkspaceCopy.js:40-84 | — | 02:182 | Covered |
| F19 | Saved 600 ms after a change, on leaving the page and on sign-out | useWorkspaceCopy.js:7, 71-90 | — | — | Missing |
| F20 | Layout choice: localStorage "linkx.windowLayout.v1", per user, newest 20 users, no age limit | windowLayout.js:1-43 | — | 02:58 | Partial (the cap and keeping without an age limit not said) |
| F21 | A Graph window that could not come back says so | WorkspaceFrame.jsx:853-856 | "This graph could not be restored" | 19:398 | Covered |
| F22 | The guided tour waits for the restore question | WorkspaceFrame.jsx:772-782 | — | 01:79 | Covered |

### G. Keyboard shortcuts (whole app)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| G1 | ` (floating): back to the previous window, then older, press after press; not while typing or with focus in a dialog; at least 2 windows | WindowSwitcher.jsx:91-115, 135-138; windowSwitcher.js:46-55 | — | 03:25, 03:32, 03:36-42, 03:222-223 | Covered |
| G2 | Shift+` (floating): the same, backwards | WindowSwitcher.jsx:137 | — | 03:26 | Covered |
| G3 | ` / Shift+` (docked): next / previous tab, round at the ends | WindowDock.jsx:43-66 | — | 03:25-26 | Covered |
| G4 | Alt+` / Alt+Shift+` (floating): list open while Alt is held, release switches; Escape cancels; leaving the browser window cancels | WindowSwitcher.jsx:121-170 | — | 03:27-28, 03:46-52, 03:224 | Covered |
| G5 | Ctrl+` minimizes every window / brings them back (floating and docked), also while typing | WindowSwitcher.jsx:128-134; WindowDock.jsx:49-55 | — | 03:29; 02:126; 01:86; 10b:71 | Covered |
| G6 | Ctrl+Shift+` closes every window after one question | WorkspaceFrame.jsx:590-660 | — | 03:30, 03:56-77 | Covered |
| G7 | During Presentation: docked ` / Shift+` / Ctrl+` still act on the windows behind; floating ones do nothing; Ctrl+Shift+` does nothing | WindowDock.jsx:47-66; WorkspaceFrame.jsx:654, 1121 | — | — | Missing (and inconsistent; see Code gaps) |
| G8 | "` and Shift+` do nothing while a dialog is open": the code checks only whether the focused element is inside the dialog | windowSwitcher.js:49-55 | — | 03:32; 03:222 | Partial (see Code gaps) |
| G9 | Window list: ↑ ↓, Enter, Escape (focus inside the list) | WindowSwitcher.jsx:172-185, 206 | — | 03:83-88; 02:122 | Covered |
| G10 | Confirmation dialogs: Escape = cancel, Enter = confirm (even with Cancel focused) | NotificationContext.jsx:167-185 | — | 03:94-95 | Covered (see Code gaps) |
| G11 | Message dialogs: Escape or Enter close | NotificationContext.jsx:110-121 | — | 03:96 | Covered |
| G12 | Popups built on Modal: Escape closes; Tab kept inside | Modal.jsx:44-67 | — | 03:97 | Partial (Tab kept inside not said) |
| G13 | Restore offer: no keys | RestoreWorkspaceDialog.jsx:20-22 | — | 03:98 | Covered |
| G14 | Analysis still running / Save this run first?: Escape keeps the window | CloseAnalysisDialog.jsx:10-19; SaveBeforeCloseDialog.jsx:12-21 | — | 03:201; 02:131 | Covered |
| G15 | Sign-out dialog: Escape = Stay | SignOutDialog.jsx:10-19 | — | 04:94 | Partial (not in 03) |
| G16 | System panel tabs: ← → Home End | SystemDashboard.jsx:547 | — | 03:99; 02-workspace:111 | Covered |
| G17 | Preferences ▸ Inactivity: Enter keeps the time | PreferencesPanel.jsx:99 | — | 03:100; 05:76 | Covered |
| G18 | Lock screen slider: → ↑ ← ↓ Home End | SlideToUnlock.jsx:63-66 | — | 03:101; 04:64-67 | Covered |
| G19 | Guided tour: Escape ends; → or Enter (on the card) next; ← back | Walkthrough.jsx:68-77 | — | 01:83 | Partial (not in 03; Enter on the card not said) |
| G20 | Analyst note: arrow keys on the top bar move it, on the folded corner resize it; Clear the note? Escape cancels | AnalystNote.jsx:35, 82-95, 170-180 | — | 13:32, 13:39 | Partial (not in 03) |
| G21 | Presentation: Escape steps back (alert card, focused pane, exit) | WorkspacePresentation.jsx:939-972 | — | 02:87, 02:97, 02:101 | Partial (not in 03) |
| G22 | Presentation grips: arrow keys resize panes (16 px a press) | WorkspacePresentation.jsx:36, 432-437, 1408-1424 | aria-keyshortcuts "ArrowLeft ArrowRight ArrowUp ArrowDown" | 02:79 | Partial (not in 03) |
| G23 | Presentation pane window picker: ↓ / ↑ on the button opens it; ↑ ↓ Home End move; Escape closes | PresentationWindowPicker.jsx:57-108 | — | — | Missing |
| G24 | Co-analyst: Enter sends, Shift+Enter new line | WorkspaceAssistantTab.jsx:381 | — | 10b:47 | Partial (not in 03) |
| G25 | Graph canvas: End, Ctrl+End, Ctrl+A, Ctrl+C, Ctrl+V, Delete, Ctrl+Z, Ctrl+Shift+Z, with the stated exceptions | GraphWindowBody.jsx:2102-2148 | — | 03:107-130; 08b:74-81 | Covered |
| G26 | Graph: Ctrl (Cmd) held drags an entity without selecting it first | GraphCanvas.jsx:561-575 | — | 08b:29-30 | Partial (not in 03) |
| G27 | Graph right-click menu: ↑ ↓ move, → opens a submenu, ← goes back, Escape closes | GraphContextMenu.jsx:118-155 | — | 08b:136; 03:136 (Escape only) | Partial (arrows not in 03) |
| G28 | Graph popups: Escape closes (Adjust, Formatting, Add entity, Area box and handles, Overlay panel, Dialog, Toolbar popovers, Property popup, Zoom box, File menu, Overlay menu, Node profile, Event popup, Customize, Snap, Report) | GraphAdjustBox.jsx:236; GraphFormattingBox.jsx:296; GraphAddEntityBox.jsx:42; GraphAreaHandles.jsx:83; GraphAreaBox.jsx:82; GraphOverlayPanel.jsx:260; GraphDialog.jsx:24; GraphToolbarPopover.jsx:23; GraphPropertyPopup.jsx:77; GraphZoomBox.jsx:20; GraphFileMenu.jsx:16; GraphOverlayMenu.jsx:27; GraphNodeProfile.jsx:70; GraphEventPopup.jsx:63; GraphCustomizeBox.jsx:517; GraphSnapDialog.jsx:48; GraphReportDialog.jsx:72 | — | 03:132-140 | Covered |
| G29 | Graph relationship tabs: ← → Home End | GraphRelationshipTabs.jsx:41-49 | — | 03:146-148 | Covered |
| G30 | Layout button: Shift+F10 or the menu key opens the picker; Escape closes it | GraphLayoutMenu.jsx:32-40, 67 | aria-keyshortcuts "Shift+F10" | 03:149-150 | Covered |
| G31 | On-graph edit: Enter saves, Shift+Enter new line, Escape cancels | GraphInlineEdit.jsx:48-86 | — | 03:151-153 | Covered |
| G32 | Picking entities for an event frame: Escape or Enter ends | GraphWindowBody.jsx:1500-1505 | — | 03:154 | Covered |
| G33 | Enter commits Graph fields (Adjust box, panel number fields, property values with Escape to cancel; Event popup: Enter adds the typed entity) | GraphAdjustBox.jsx:42; panel/GraphPanels.jsx:441, 469-472, 517; PropertyValueInput.jsx:35-40; GraphEventPopup.jsx:243-248 | — | 08c:144, 08c:629-635; 08b:532-541 | Partial (not in 03) |
| G34 | Customize: holding Space or Enter on Preview compares with the current look | GraphCustomizeBox.jsx:588-595 | aria-label "Preview: hold to compare with the current look" | 08c:399 | Partial (not in 03) |
| G35 | Search range sliders commit on arrow, Page, Home, End key release | panel/SearchRange.jsx:11 | — | — | Missing |
| G36 | Table window keys (rows, Columns, right-click menu, Print table) | TableWindowBody.jsx:69, 148, 364, 578-580; TablePrintDialog.jsx:71 | — | 03:160-172 | Covered |
| G37 | Chart window keys (New chart menu, full screen, snap popups, Ctrl zoom) | ChartWindowBody.jsx:440-485; ChartCard.jsx:99, 163-168; ChartSnapDialog.jsx:59 | — | 03:176-188 | Covered |
| G38 | Chart right-click menu: Escape closes | ChartWindowBody.jsx:130-141 | — | 10a:445 | Partial (not in 03) |
| G39 | Source window keys (busy screen Esc, search Enter, Filter dataframe Escape and ← →, Map columns Escape) | WindowLoadScreen.jsx:37-48; SearchResultTable.jsx:67-71; SearchResultBrowser.jsx:63-67; DataframeFilterDialog.jsx:32, 96-98; DataframeMappingDialog.jsx:24 | — | 03:190-203 | Covered |
| G40 | Tasks keys (list, kept-session notice) | TasksWindowBody.jsx:1030-1035; KeptSessionsDialog.jsx:14-20 | — | 03:205-216 | Covered |
| G41 | Save as evidence popup: Escape closes; Tab kept inside | TaskEvidenceDialog.jsx:42-63 | — | 11c:119, 11c:158 | Partial (not in 03) |
| G42 | Reports keys: a row Enter/Space; menus Escape; version choice Escape; record tabs ← →; My graphs row Enter/Space; save dialog Escape; STR verdict ← → ↑ ↓ Home End | ReportsWindowBody.jsx:108, 158, 826; ReportDetail.jsx:336; MyGraphsTab.jsx:284; MyGraphSaveDialog.jsx:29; AlertWorkflow.jsx:185 | — | 12:192; 12c:69; 12d:71, 12d:105; 12e:77 | Partial (03 has no Reports section) |
| G43 | Settings keys: Users row Enter/Space; forms Escape; Service accounts Enter / comma; Vigilance run Enter/Space; theme menus Escape; element picker Escape and Ctrl/Alt/Cmd pass-through | UsersPanel.jsx:1432-1436; SettingsPage.jsx:177; ServiceAccountsPanel.jsx:117, 280, 413; VigilancePanel.jsx:368; ThemeStudio.jsx:223; VisualElementPicker.jsx:159, 346-370 | — | 15:142; 16:111, 16:126; 20:75; 05:134, 05:194-198 | Partial (03 lists only Inactivity) |
| G44 | Libraries keys: GPU benchmark Escape and Tab kept inside; Enter commits defaults and icon-set names | GpuBenchmarkPage.jsx:108-113; GraphDefaultsPanel.jsx:101; IconSetsPanel.jsx:63 | — | 18:244, 18:251; 18a:91, 18a:367, 18a:374 | Partial (not in 03) |
| G45 | Shared form field: Enter commits | form/FormFields.jsx:22 | — | — | Missing |
| G46 | 03 entries checked against the code: every key listed in 03-shortcuts.md has a handler that matches (backquote by position, event.code "Backquote"; Backspace not handled on the graph) | 03-shortcuts.md:17-227 | — | 03 | Covered |

### Code gaps

Each with where it is and a suggested fix. Nothing was changed.

1. **The open window list advertises a key that does not work there.** WindowSwitcher.jsx:261 shows "↑ ↓ to choose · Enter to switch · ` next window", but :136 ignores ` while the list is open, and the focus is in **Find a window**, so ` types a backquote into the search. Fix: drop "· ` next window" from the open-list hint, or handle ` in onListKeyDown (:172) as "next".
2. **Shortcuts act on the windows behind Presentation, docked only.** WindowDock.jsx:47-66 has no Presentation check, so with docked tabs ` / Shift+` change the window in front (which Presentation uses to fill panes, WorkspaceFrame.jsx:199-201) and Ctrl+` minimizes everything; with floating windows the list is unmounted (WorkspaceFrame.jsx:1121) and nothing happens; Ctrl+Shift+` is off in both (:654). Fix: pass a disabled flag (presenting) to WindowDock and skip its handler, matching floating; then say in 03 that the window shortcuts are off during Presentation.
3. **"Do nothing while a dialog is open" holds only when the focus is in the dialog.** windowSwitcher.js:51 checks target.closest('[aria-modal="true"]'); with a dialog open and the focus on the page (after clicking its text, for example) ` still switches windows behind it. Fix: also return true when document.querySelector('[aria-modal="true"]') exists, as GraphWindowBody.jsx:2109 does.
4. **Enter confirms a destructive question even when Cancel has the focus.** NotificationContext.jsx:176-179 resolves true on any Enter (capture listener), so tabbing to **Keep open** and pressing Enter still runs **Close anyway** (Close without saving?) or **Close all**: work lost without the answer the user chose. Fix: on Enter, resolve true only when the focus is on the OK button or outside the dialog's buttons; let a focused button act on its own.
5. **A changed Graph window closes without a question.** WorkspaceFrame.jsx:553-565 closes a Graph window drawn or changed here (not evidence, not an alert) at once, while Close all (:611-615) and leaving the page (leaveReasons.js:27, 33) count the same graph as work that will be lost. Fix: ask "Close without saving?" with "This graph has changes not saved or exported. Close it, and they are lost." (**Close anyway** / **Keep open**), reusing the Close-all test; or, if intended, say so in 02:131.
6. **Restore offer promises windows that will not come back.** windowOutcome (workspaceCopy.js:233-252) ignores permissions, view-only and free analysis sessions; restore then drops those windows (WorkspaceFrame.jsx:820-827) and says "Workspace restored in part". Fix: pass can / viewOnly / sessionUsage into windowOutcome and mark such pills "Cannot come back" with "Your account cannot open this window now." or "All analysis sessions are in use."
7. **Restore skips windows over a limit without a word.** workspaceReducer.js:295 returns silently when getWindowLimitBlock blocks a kept window. Fix: report them with the "Workspace restored in part" notice.
8. **Floating windows cannot be moved or resized from the keyboard, yet each has five focusable "Resize window" buttons that do nothing from it.** WorkspaceWindow.jsx:675-689 (and the header drag, :623-629). Tab stops on controls that cannot be used. Fix: arrow keys on the handles and on the title bar, as AnalystNote.jsx:82-95 and the Presentation grips do; or tabIndex -1 and aria-hidden on the handles.
9. **The docked "Show all windows" menu does not close by itself.** WindowDock.jsx:209-233 has no Escape, no click outside, no arrow keys although it has role="menu"; it stays open until its button is pressed again or a window is chosen. Fix: the same close and arrow-key handling as GraphOverlayMenu / PresentationWindowPicker.
10. **After Ctrl+` with docked tabs nothing on screen brings the windows back.** WindowDock.jsx:121-125 hides the whole dock and there is no Windows button when docked (WorkspaceFrame.jsx:1121). Help opened from the co-analyst and Take the tour minimize too (WorkspaceFrame.jsx:254-258, 783-788). A mouse-only user must reopen a window from the launcher. Fix: a visible "Show windows (n)" control while all windows are minimized, in both layouts.
11. **The window list is mouse-only for closing, and stays open when the focus leaves it.** WindowSwitcher.jsx:235, 248 (tabIndex -1); Escape only works inside the panel (:206). Fix: Delete on the highlighted row closes that window; close the list on focusout.
12. **Source launcher button greyed without a reason.** WorkspaceFrame.jsx:1102 disables it while a Source window opens; its tooltip still says "Source". Fix: tooltip "Opening a Source window…" while disabled.
13. **Raw error text on the canvas.** WorkspaceFrame.jsx:1059 shows error?.message as is when opening a Source window fails. Fix: map through getServiceRefusalMessage (as restore does, :840, :850) and fall back to "Source window could not be initialized."
14. **Maximized state is not kept.** isMaximized lives only in the component (WorkspaceWindow.jsx:169); persistLayout (:594) stores the maximized geometry, so after a reload, a restore or a Dock/Float switch the window fills the area but the button says **Maximize**, and **Restore** cannot return to the earlier size; the initial size is also clamped to 1800 × 1200 (:144-150). Fix: keep windowMaximized and the pre-maximize layout in metadata and add them to the copy allow-list.
15. **Stored data broader than the manual says.** workspaceCopy.js:167-179 keeps Reports filter choices, page offset and the selected record id (02:181 says "never … filter values", and the file's own header, :7-9, says the same); :121-131 and :153 keep evidence trace id, report id, external reference, domain, domain distribution, score and system rules, and an alert's id and reference; :50-51 keep the tool user name, topic, paths and addresses. None is a token or typed filter text, but record references and scores of AML cases sit in localStorage for up to 7 days. Fix: keep only the ids needed to reload (trace id, report id) and read the rest from the Service; correct the header and 02:181 to "filter choices are kept; typed searches never".
16. **Usernames kept without an age limit.** windowLayout.js:9-10, 31-42 keeps "{id}\|{username}" keys (workspaceCopy.js:292-296) for the newest 20 users, with no expiry, unlike the 7-day copy. Fix: expire entries (for example 90 days) or key by a hash of the owner.
17. **The shared auto-login account shares one kept workspace.** workspaceOwnerKey (workspaceCopy.js:292-296) is the account's id and name, so every visitor signed in by auto-login on one browser is offered the same last workspace and layout: not per person. Fix: depends on Service question 1; until then, consider not keeping a copy for authMethod "auto" (WorkspaceFrame.jsx:700-702).
18. **Dialogs on closing and restoring do not keep the focus inside.** SaveBeforeCloseDialog.jsx, CloseAnalysisDialog.jsx and RestoreWorkspaceDialog.jsx are aria-modal but have no Tab trap (Modal.jsx:52-66 has one); Tab reaches the launcher behind the restore offer, which can then open windows before the question is answered. Fix: reuse Modal's trap, or make the frame inert while one is open.
19. **Alt release may open the browser menu.** WindowSwitcher.jsx:154-158 switches on Alt keyup without preventDefault; Firefox on Windows and Linux then shows its menu bar. Fix: preventDefault on that keyup while cycling. (Alt+` itself is the GNOME "windows of this app" switch: 03:227 covers clashes in general.)
20. **Help button comment out of date.** WindowHelpButton.jsx:11 says Settings and Configuration mark their tab; Libraries does too (LibrariesWindowBody.jsx:274). Fix: comment and 02:36.
21. **Developer text possible in a window.** WorkspaceWindowBody.jsx:79-83 would show "{title} workspace placeholder" for an unknown type. Fix: render WindowFailedScreen instead.

### Manual gaps (for the manual update, not code)

- 02-windows: add the 1800 × 1200 maximum (A11), placement of new windows (A12), being pushed or shrunk when the right panel opens (A14), dragging a maximized window un-maximizes it (A2), "Close and lose this run’s graph?" in the dialog table (E3), the 5-user cap and the tab copy (F12), what Source and evidence windows keep (F14, F15), "No window matches." (C8), and fix 02:181 (F13) and 02:36 (Libraries).
- 03-shortcuts: add sections or rows for the guided tour, analyst note, Presentation (Escape, grips, pane picker), sign-out dialog, co-analyst, Save as evidence popup, Reports, Settings, Libraries, the Graph right-click menu arrows and Ctrl-drag, the Chart right-click menu; say that the window shortcuts are off during Presentation (after code gap 2) and that Ctrl+Shift+` does nothing there.

### Service questions

1. Auto-login (shared account): can the Service give each visitor of the shared auto-login account a per-person identifier (or a per-browser client id) that the frontend may use to keep the last workspace and window layout per person? Today all visitors on one browser share one copy (code gap 17).
2. Evidence cover data: does the evidence read for a trace id return everything the report cover needs (external reference, domain, domain distribution, score, system rules), so the kept workspace can hold only the trace id and report id instead of these record details (code gap 15)?
3. Source windows left on the Service: how long does the Service keep a Source window's session and dataframe after the page is gone (before the sweep or its own clean-up), so the manual can say how long "Comes back" holds (02:165, "while the Service keeps them")?
4. Window limits: the limits of 3 Source and 5 Graph, Chart and Table windows are frontend constants (workspaceTypes.js:26-29). Should they follow a Service policy (as the analysis-session limit does), or stay fixed in the frontend?

## C. Right panel, Quick analysis, analyst note, Presentation

Status of this sheet: **inventory (2026-12-26), part C: right panel shell and Overview tab, the quick analysis panel, the analyst note, Presentation mode.** Read-only; nothing in the project was changed.

Manual references: `02w` = 02-workspace.md, `02win` = 02-windows.md, `07` = 07-quick-analysis.md, `10b` = 10b-co-analyst.md, `13` = 13-analyst-note.md, `19` = 19-messages.md, `21` = 21-reference.md, `22` = 22-glossary.md, `08` = 08-graph.md. Code paths are relative to /var/www/linkx-frontend. Info/Filter/Settings/Assistant tab contents are out of scope (Graph and co-analyst chapters); only the strip, availability and collapse are checked.

### Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Right panel shell (tab strip, rail, collapse, inactive state) | 13 | 7 | 3 | 3 | 0 |
| B. Overview tab | 12 | 6 | 5 | 1 | 0 |
| C. Quick analysis panel (central panel, first page) | 34 | 19 | 9 | 4 | 2 |
| D. Analyst note | 18 | 14 | 3 | 0 | 1 |
| E. Presentation mode | 31 | 16 | 9 | 6 | 0 |
| **Total** | **108** | **62** | **29** | **14** | **3** |

### A. Right panel shell (tab strip, rail, collapse, inactive state)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| A1 | Panel inactive when no Source/Graph/Chart/Table window is open: whole panel greyed, notice shown | src/workspace/components/RightWorkspace.jsx:37-42, 132-144 | "Analysis Panel Inactive" / "Open a **Source**, **Graph**, **Chart** or **Table** window to use this panel." | 02w:119, 02w:222, 10b:19 | Covered |
| A2 | Tab strip: five icon tabs; only the active tab shows its label | src/workspace/components/right/WorkspaceContextTabs.jsx:49-55, 91 | Labels "Overview", "Assistant", "Info", "Filter", "Settings"; tooltips "Session Overview", "Co-Analyst", "Graph info", "Filter nodes", "Analysis settings" | 02w:125-131 | Partial: the table gives labels and tooltips; that only the chosen tab shows its name (others are icons) is not said |
| A3 | Which tabs are enabled: Overview with any analysis window; Assistant/Info/Filter/Settings only when a Graph, Chart or Table window is in front | src/workspace/components/RightWorkspace.jsx:53-60 | — | 02w:127-131, 02w:223, 10b:19 | Covered |
| A4 | Greyed tab tooltip, analysis window open but wrong window in front | src/workspace/components/right/WorkspaceContextTabs.jsx:69-71; src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:16-18 | "<tooltip> (select a Graph, Chart or Table window)" | 02w:133, 10b:19 | Covered |
| A5 | Greyed tab tooltip while the whole panel is inactive | src/workspace/components/right/WorkspaceContextTabs.jsx:67-68; src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:14-15 | "<tooltip> (Disabled)" e.g. "Session Overview (Disabled)" | — | Missing: the "(Disabled)" tooltip (no reason given; see Code gaps) |
| A6 | Falls back to Overview when the chosen tab becomes unavailable (any non-Graph/Chart/Table window in front: Source, Reports, Tasks, Settings…) | src/workspace/components/RightWorkspace.jsx:62-68 | — | 02w:133 | Partial: manual says "When you bring a Source window to the front"; code does it for any window that is not Graph, Chart or Table |
| A7 | Chosen tab kept in the workspace and brought back by Restore workspace; opening a window does not change it | src/workspace/components/RightWorkspace.jsx:30-33; src/workspace/state/workspaceReducer.js:137,161; src/workspace/lib/workspaceCopy.js:227 | — | 02w:133 | Covered |
| A8 | A window can switch the panel to Info (e.g. after focusing a graph alert); obeyed only if the tab is enabled; expands a collapsed panel | src/workspace/components/RightWorkspace.jsx:81-84; src/workspace/state/contextTabRequests.js:7; src/features/graph/components/GraphWindowBody.jsx:931,946; src/features/graph/components/useGraphAlerts.js:150 | — | — | Missing in 02w (right panel); the Graph chapters may mention Info opening, not checked here |
| A9 | Collapse button at the right of the tab strip | src/workspace/components/RightWorkspace.jsx:113-122 | tooltip/aria "Collapse right panel" | 02w:148 | Covered |
| A10 | Collapsed rail: tab icons with the same tooltips; choosing an enabled icon opens the panel on that tab | src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:4-46; src/workspace/components/RightWorkspace.jsx:72-79 | nav "Right workspace navigation rail"; same tooltips as the strip | 02w:148 | Covered |
| A11 | Rail has no separate Expand button (onExpand/logoSrc passed but unused): with only greyed icons the panel cannot be reopened until a usable tab exists | src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:4 (props ignored); src/workspace/components/RightWorkspace.jsx:96-97 | — | 02w:148 ("Choose any icon") | Partial: "any icon" is not true for greyed icons; see Code gaps |
| A12 | Collapsed/expanded state is per page load only (React state, not stored) | src/workspace/components/WorkspaceFrame.jsx:187, 399 | — | — | Missing: manual does not say the panel opens again after a reload |
| A13 | Overview button "Open co-analyst" puts a draft question in the Assistant box (not sent) | src/workspace/components/RightWorkspace.jsx:70-79; src/workspace/components/right/WorkspaceOverviewTab.jsx:64-66,81 | "This graph has N alerts (M high). Which should I look at first, and why?" | 10b:38 | Covered (10b) |

### B. Overview tab

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| B1 | Page name and hero: eyebrow, active window name or none; connection pill | src/workspace/components/right/WorkspaceOverviewTab.jsx:116-128 | eyebrow "Overview"; title = window name or "No window selected"; pill "Connected" / "Offline" | 02w:139, 02w:227 | Partial: "No window selected" not quoted |
| B2 | Figures row | src/workspace/components/right/WorkspaceOverviewTab.jsx:129-133 | "Windows" N "open"; "Sessions" used/limit "in use"; "Tasks" N "running" (own tasks only) | 02w:140 | Covered |
| B3 | Session block (foldable, starts folded) | src/workspace/components/right/WorkspaceOverviewTab.jsx:136-150 | rows "Signed in as", "Domain", "Source windows" "n of 3", "Graph, Chart and Table windows" "n of 5" | 02w:141 | Covered |
| B4 | Graph block (only when the window in front is a Graph, or a Chart/Table following one) | src/workspace/components/right/WorkspaceOverviewTab.jsx:28-48, 152 | rows "Window", "Data" (Loading / Not loaded / Empty / Incomplete / Ready), "Nodes shown" "x of y", "Edges shown" "x of y", "Search" "“kw”" or "None" | 02w:142 | Partial: the Data values (Loading, Not loaded, Empty, Incomplete, Ready) and that the block is absent without a graph are not given |
| B5 | Co-analyst card: "Graph Alerts" box, summary, chips, hint | src/workspace/components/right/WorkspaceOverviewTab.jsx:52-80 | summary "No graph selected" / "No graph loaded" / "Not scanned yet" / scan summary; chips "N high", "N medium"; hints "Select a Graph, Chart or Table window to ask about its graph." / "Ask the co-analyst which to look at first." / "Ask the co-analyst about this graph." / "Load a graph to ask about it." | 02w:143, 10b:28-38 | Covered (10b:30-38) |
| B6 | Co-analyst card header pill when alerts exist | src/workspace/components/right/WorkspaceOverviewTab.jsx:68 | "Suspicious" (tooltip "The graph's alert rules flagged something here") | 10b:28-38 | Partial: the "Suspicious" pill and its tooltip are not mentioned |
| B7 | "Open co-analyst" button, greyed when the Assistant tab is unavailable | src/workspace/components/right/WorkspaceOverviewTab.jsx:81; src/workspace/components/RightWorkspace.jsx:153 | "Open co-analyst" | 10b:38, 10b:100 | Covered (10b); greyed with no tooltip/reason on the button itself, see Code gaps |
| B8 | Activity block: last 3 own analyses; title, origin + since/ended time, state (state carries a tooltip with how it ended) | src/workspace/components/right/WorkspaceOverviewTab.jsx:87-101, 160-169 | list "Recent analyses"; detail "<origin> · since\|ended <d Mon hh:mm>"; empty "No analysis has run yet."; "N more in Tasks." | 02w:144, 02w:213 | Partial: empty text, the origin/time line and the state tooltip are not described |
| B9 | Fold / unfold any block (Session, Graph, Co-analyst, Activity) by its heading or chevron | src/workspace/components/right/PanelParts.jsx:23-61 | tooltip "Collapse <title>" / "Expand <title>" | 02w:141 (Session only) | Partial: only Session is said to fold; all four fold |
| B10 | Values cut to one line show the whole text in a tooltip (hover or keyboard focus) | src/workspace/components/right/OneLine.jsx:3-31; src/workspace/components/right/PanelParts.jsx:123-139 | — | — | Missing |
| B11 | Copy button on panel rows (used by Info tab rows, not Overview) | src/workspace/components/right/PanelParts.jsx:97-118 | "Copy <label>" → "Copied" | 08c (not checked here) | Covered elsewhere (Graph panel chapter); not part of Overview |
| B12 | Service calls / storage of the panel and Overview | src/workspace/components/RightWorkspace.jsx; src/workspace/components/right/WorkspaceOverviewTab.jsx | none: reads session, task and graph stores only; nothing written to browser storage (tab kept through the workspace copy, see row A7) | — | Covered (nothing to document) |

### C. Quick analysis panel (central panel, first page)

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | Panel badge, subtitle and page dot | src/workspace/components/WorkspaceHome.jsx:470-476, 501-504 | badge "Quick analysis panel"; subtitle "A short run with the session configuration: one file, the last hour of a Kafka topic, or the next 15 minutes of a live source. Use a Source window for more."; dot "Quick Analysis Panel" | 07:10, 02w:67, 02w:72 | Partial: subtitle omits the storage (Hadoop) input the manual (07:10) lists |
| C2 | Reset button (top right) | src/workspace/components/WorkspaceHome.jsx:506-514, 317-326 | tooltip "Reset quick analysis panel" | 07:106 | Covered |
| C3 | Who may analyse: panel shown to every account; Analyze greyed with missing permissions listed | src/workspace/components/WorkspaceHome.jsx:400-408 | "Your account needs <perm, perm…> for this." ; "Sign in to run an analysis." | 07:16 | CONFLICT with owner rule (hide what cannot be used): manual documents it, code shows the inputs to accounts that cannot run; "Sign in to run an analysis." not in manual |
| C4 | File drop zone / browse | src/workspace/components/WorkspaceHome.jsx:521-551 | "File upload"; "Drop one file here or click to browse (up to 5 MB)."; "One file chosen. It is uploaded when you analyze."; "<n> workspace window active." | 07:34, 07:42 | Partial: the "<n> workspace window active." line is not described (and is ungrammatical for n>1) |
| C5 | File refused on choose/drop | src/workspace/components/WorkspaceHome.jsx:267-277; src/features/quick/lib/quickRun.js:58-65 | "One file at a time." / "Only CSV, JSON, PARQUET, XLSX files." / "The file is empty." / "The file is over 5 MB. Use a Source window for larger files." / "Choose a file." | 07:138-141, 19:263 | Covered |
| C6 | Chosen file row with size and remove ✕ | src/workspace/components/WorkspaceHome.jsx:553-572 | title "Remove file" / "Locked while the quick analysis runs." | — | Missing: how to remove a chosen file |
| C7 | Inputs locked while a run gets ready or goes (drop zone, ✕, mode and cards) | src/workspace/components/WorkspaceHome.jsx:187-189, 366-367, 521-525 | title "Locked while the quick analysis runs." | 07:92 | Partial: locking said, the tooltip text is not |
| C8 | Mode options "Real-time Source", "Batch Source (1hr)" | src/workspace/components/WorkspaceHome.jsx:365-367, 575-596 | "Real-time Source", "Batch Source (1hr)" | 07:35-36 | Covered |
| C9 | "Tasks" shortcut with running count and unseen badge; greyed when there are no tasks | src/workspace/components/WorkspaceHome.jsx:368-377 | "Tasks" / "Tasks (n)"; greyed title "No tasks yet: runs you start appear here." | 07:40 | Partial: greyed state and its reason not described; badge vs count not distinguished |
| C10 | "Reports" shortcut, hidden for accounts the launcher hides Reports from; unseen badge | src/workspace/components/WorkspaceHome.jsx:378-387 | "Reports" | 07:40 | Partial: that it is hidden without Reports access, and its badge, are not said |
| C11 | Choosing another input clears the last result or refusal | src/workspace/components/WorkspaceHome.jsx:328-363 | — | — | Missing |
| C12 | Real-time sub-menu | src/workspace/components/WorkspaceHome.jsx:600-638 | header "Real-time, next 15 minutes" / "What to listen to"; cards "Kafka broker" ("The configured topic, for the next 15 minutes."), "REST API" ("The configured endpoint, for the next 15 minutes.") | 07:35 | Covered |
| C13 | Batch sub-menu: Kafka | src/workspace/components/WorkspaceHome.jsx:641-661 | header "Batch, last hour" / "What to read the last hour from"; card "Kafka Broker" ("The last hour of the configured topic.") | 07:36 | Covered |
| C14 | Batch REST API card, always greyed | src/workspace/components/WorkspaceHome.jsx:663-671 | "Use a Source window: its data cannot be limited to the last hour." (title "Not for quick runs: the Service cannot tell the last hour of it. Use a Source window.") | 07:38 | Covered |
| C15 | Batch Hadoop Cluster card: offered / greyed (ClickHouse) / greyed (not offered by Service) | src/workspace/components/WorkspaceHome.jsx:675-711; src/features/quick/lib/quickRun.js:46-55 | "Hadoop Cluster"; "The configured storage: files written in the last hour, kept to that hour." / "This session searches ClickHouse: use a Source window." / "Use a Source window: its files cannot be limited to the last hour yet." (title contains "(requested, B-59)") | 07:36, 07:38 | Covered (B-number in the tooltip is a code gap) |
| C16 | Session configuration card (folded by default; badges; Read only) | src/workspace/components/WorkspaceHome.jsx:719-754; src/workspace/lib/quickReview.js:11-31 | "Session configuration", "Read only"; rows Input/Kafka broker/REST API/Storage, "Domain", "Active rule", "Graph tool"; values "Not set", "Not chosen", "File", "Path <p>", "Configured", "Saved" | 07:57-78 | Partial: values "Not chosen", "Configured" (storage without path) and "Saved" (graph tool without name/database) not given |
| C17 | "Not set" blocks the run | src/features/quick/lib/quickRun.js:68-81 | — | 07:78 ("the analysis cannot start until it is set") | CONFLICT: a "Not set" Domain does not block (quickBlocker never checks the domain) |
| C18 | Analyze button (label from theme token, default "Analyze"); greyed with reason in tooltip and status line; hidden while a run goes | src/workspace/components/WorkspaceHome.jsx:195, 234-257, 759-769 | "Analyze" | 07:85-92, 07:130 | Covered |
| C19 | Status line before a run: the limit for the chosen input, or why it cannot start | src/workspace/components/WorkspaceHome.jsx:448-454, 813-818 | "One file, up to 5 MB and 20,000 rows." / "The last hour of the topic, up to 20,000 rows." / "Storage files written in the last hour, their rows kept to that hour by the domain’s date column; up to 20,000 rows, 50 files and 512 MB." / "New messages for 15 minutes, analysed as they arrive." / "New data for 15 minutes, analysed as it arrives." | 07:85, 07:46-53 | Covered |
| C20 | Blockers shown in the status line | src/features/quick/lib/quickRun.js:68-81; src/workspace/components/WorkspaceHome.jsx:406-412 | "Choose a file or a source." / "Set the Kafka broker and topic in Configuration first." / "Set the storage in Configuration first." / "Set the REST API address in Configuration first." / "Set the graph tool’s address and user in Configuration first." / "Choose the active rule in Configuration first." / sessions-full text / ClickHouse text | 07:142-147 | Partial: "Choose a file or a source." not listed (19:264-266 cover the Service refusals no_storage / storage_unavailable, src/services/apiErrors.js:158-159) |
| C21 | Preparing steps with Cancel | src/features/quick/lib/quickRun.js:182-237; src/workspace/components/WorkspaceHome.jsx:779-788 | "Opening a session…", "Uploading the file…", "Connecting to the source…", "Connecting to the graph tool…", "Reading the file…" / "Reading the last hour…" / "Reading the last hour from storage…", "Starting the analysis…"; button "Cancel" | 07:88 | Covered |
| C22 | Start refused / failed | src/features/quick/lib/quickRun.js:173-179, 191-255, 292-301 | "The domain or the active rule was changed while this was getting ready. Analyze again to use the new one."; "… Connect it once in a Source window, or save its password in Configuration."; "The active rule “X” does not fit this data. Choose another in Configuration, or use a Source window."; fallback "The quick analysis could not be started." / "The data could not be read." | 07:131, 07:145-146, 07:99 | Partial: fallbacks "The quick analysis could not be started." and "The data could not be read." not listed |
| C23 | Running state line | src/workspace/components/WorkspaceHome.jsx:789-800 | state (Queued / Running) + "<input label> · <rows>" | 07:96 | Covered |
| C24 | Flags while running | src/workspace/components/WorkspaceHome.jsx:803 | "Flags so far: …" / "No flags so far" | 07:97 | Covered |
| C25 | Ended: verdict, flags, detail | src/workspace/components/WorkspaceHome.jsx:794-795, 804 | verdict label ": <flags>"; detail = ended text or verdict detail | 07:98, 07:114-118 | Covered |
| C26 | "View task" | src/workspace/components/WorkspaceHome.jsx:806 | "View task" | 07:103 | Covered |
| C27 | "Stop" (only when the task can be terminated) | src/workspace/components/WorkspaceHome.jsx:807; src/features/tasks/lib/taskRegistry.js:245-252 | "Stop" | 07:104 | Partial: no confirmation, no busy state, and a refused stop shows nothing here (see Code gaps); manual says only "Ends the run." |
| C28 | "Drop analysis" (ended only) | src/workspace/components/WorkspaceHome.jsx:809 | "Drop analysis" (title "Clear this result from the panel. The task stays in Tasks.") | 07:105 | Covered |
| C29 | End notice (12 s) with View | src/workspace/components/WorkspaceHome.jsx:416-439 | "Quick analysis finished" / "Quick analysis failed"; message verdict + up to 3 flags, or ended text / "The analysis stopped with an error."; action "View" | 07:110 | Covered |
| C30 | Storage window line in the run log | src/features/quick/lib/quickRun.js:113-123, 271-272 | "From HH:MM to HH:MM UTC by <col>: n of m rows kept, from k files." | — | Missing in 07 (it shows in Tasks ▸ log / dataframe) |
| C31 | Quick task naming in Tasks | src/features/quick/lib/quickRun.js:257-270 | title "Quick analysis"; window "Quick analysis panel" | 07:12, 19:295 | Covered |
| C32 | Sign-out clears the panel state | src/workspace/components/WorkspaceFrame.jsx:103-104; src/features/quick/lib/quickRun.js:103-107 | — | — | Missing (minor) |
| C33 | Service calls of a run | src/features/quick/lib/quickRun.js:182-288 | POST /init_source → POST /upload_batch_files (file) or POST /connect_to_source → POST /connect_to_tool → POST /live_batch_files {id:create_DF, quick:true[, window:"last_hour"]} (batch only) → POST /live_batch_files {id:stream, value.quick:true[, listen_realtime:true]}; GET <pollPath> when queued; POST /jobs/<id>/cancel on cancel; /close_source_window (keepalive) on end/abort; end_session for an abandoned start | 07:12 | Covered (behaviour); all routes answered by the demo Service |
| C34 | Browser storage | src/features/quick/lib/quickRun.js:85-107 | none (module memory only) | — | Covered (nothing stored) |

### D. Analyst note

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| D1 | Launcher button, hidden for view-only accounts (no graph:create); nothing loaded for them | src/workspace/components/WorkspaceFrame.jsx:1130-1145, 707, 1269; src/auth/useViewOnly.js:15-18 | "Analyst note" (aria-pressed when open) | 02w:47, 13:16, 13:26 | Covered |
| D2 | Opens at top right or last place in this tab; reopening re-reads the Service copy | src/workspace/lib/analystNote.js:98-104, 236-242 | — | 13:27, 13:57 | Covered |
| D3 | Bar: title, drag to move, arrow keys move | src/workspace/components/AnalystNote.jsx:106-107 | "Analyst note"; title "Drag to move"; aria "Move the note (arrow keys)" | 13:32 | Covered |
| D4 | Clear (bin), greyed when empty or not editable | src/workspace/components/AnalystNote.jsx:108-117 | tooltip "Clear"; aria "Clear the note" | 13:33, 13:63 | Partial: greyed state and why are not said (no reason on the button either) |
| D5 | Clear confirmation | src/workspace/components/AnalystNote.jsx:170-197 | "Clear the note?" / "Its text is removed. This cannot be undone." / buttons "Clear", "Keep" (Keep focused); ✕ "Keep the note"; Escape or click outside keeps | 13:63-65 | Covered (Escape/outside-click/✕ = keep not stated, minor) |
| D6 | Close (×) | src/workspace/components/AnalystNote.jsx:118-120 | tooltip "Close"; aria "Close the note" | 13:28, 13:34 | Covered |
| D7 | Text area with placeholders; read-only while not loaded or in conflict | src/workspace/components/AnalystNote.jsx:131-140 | placeholders "Jot down a remark…" / "Loading your note…"; aria "Note text" | 13:35, 13:53, 13:79 | Partial: placeholders not quoted |
| D8 | Word count and cut notice | src/workspace/components/AnalystNote.jsx:142-145; src/workspace/lib/analystNote.js:76-91, 256-260 | "n / 300 words"; "Cut to 300 words." | 13:36, 13:85, 13:103 | Covered |
| D9 | Sync state line + tooltips | src/workspace/components/AnalystNote.jsx:23-32, 146-153 | "Kept in this tab only" (tooltip "The Service does not keep this note: it is gone when the tab closes or you sign out."), "Loading…", "Not loaded, retrying" (tooltip "The Service could not be reached. The note can be edited once it is loaded."), "Not saved, retrying" (tooltip "The Service could not save it. Your text stays here."), "Saving…", "Changed elsewhere", "Saved" (tooltip "Kept privately for you by the Service, until <d Mon> unless changed again." or "…, 30 days after its last change.") | 13:47-55 | Covered |
| D10 | Retry button (failed save or failed load) | src/workspace/components/AnalystNote.jsx:154; src/workspace/lib/analystNote.js:276-279 | "Retry" | 13:38, 13:52 | Covered |
| D11 | Conflict banner and choice | src/workspace/components/AnalystNote.jsx:122-130; src/workspace/lib/analystNote.js:264-273 | "Changed in another tab or on another computer. Which one do you keep?" / "This one" / "The other" | 13:69-79 | Covered |
| D12 | Resize by folded corner; arrow keys | src/workspace/components/AnalystNote.jsx:156-162; src/workspace/lib/analystNote.js:22-23, 98-104 | title "Drag to resize"; aria "Resize the note (arrow keys)"; 200×160 to 640×720 | 13:39, 13:89 | Covered |
| D13 | Autosave ~0.8 s after typing; retry every 10 s; expired note saved again | src/workspace/lib/analystNote.js:26-27, 117-161 | — | 13:45, 13:90, 13:92 | Covered |
| D14 | Leave warning when a change is unsaved | src/workspace/components/WorkspaceFrame.jsx:886; src/workspace/lib/leaveReasons.js:36 | "The Analyst note has a change that is not saved yet: it may be lost." | 13:59 | Partial: warning text not quoted; no warning at all in "Kept in this tab only" mode (see Code gaps) |
| D15 | Sign-out flushes pending save (keepalive) and forgets the note on the page | src/workspace/lib/analystNote.js:282-296; src/workspace/components/WorkspaceFrame.jsx:121, 716 | — | 13:59 | Covered |
| D16 | "Text kept by the Service, never in the browser" | src/workspace/lib/analystNote.js:61-67, 202-212 | sessionStorage key "linkx_analyst_note" = {owner, note:{open, box, text (tab mode only)}} | 13:18, 22:21 | CONFLICT: in "Kept in this tab only" mode (404/405/501, or 403 note_not_available, i.e. the shared auto-login account used today) the text IS written to sessionStorage and read back after a reload; the manual and glossary say never in the browser |
| D17 | Service calls | src/services/analystNoteApi.js:46-57 | GET /api/v1/me/analyst-note; PUT /api/v1/me/analyst-note {text, version}; DELETE /api/v1/me/analyst-note?version=n (empty text saves as DELETE); 409 version_conflict → conflict; 404/405/501 or 403 note_not_available → tab mode | 13:45-57, 21:23 | Covered (demo answers all three; see Code gaps for demo fidelity) |
| D18 | Private, 30 days, one note per account | src/services/analystNoteApi.js; docs/backend-requests.md:771-791 (B-52) | — | 13:18-20, 13:87-88, 21:23, 22:21 | Covered |

### E. Presentation mode

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| E1 | Launcher button, always shown (also to view-only accounts); opens full-screen dialog and asks for fullscreen + Escape keyboard lock | src/workspace/components/WorkspaceFrame.jsx:146-149, 211-228, 1164-1178 | "Presentation" | 02w:49, 02win:77, 02win:101 | Covered |
| E2 | Leaves Presentation by itself when the screen locks or the layout (Dock/Float) changes | src/workspace/components/WorkspaceFrame.jsx:207-209 | — | — | Missing |
| E3 | Grid presets | src/workspace/components/WorkspacePresentation.jsx:1038-1065 | "2 × 1", "2 × 2", "3 × 2", "3 × 3"; tooltip "<c> columns × <r> rows" (e.g. "2 columns × 1 rows") | 02win:77 | Covered (tooltip grammar "1 rows" is a code gap) |
| E4 | Auto-fill: open Graph/Chart/Table windows fill panes; grid chosen to fit until a preset is picked | src/workspace/components/WorkspaceFrame.jsx:199-201, 215; src/workspace/lib/presentationPanes.js; src/workspace/components/WorkspacePresentation.jsx:779-781 | — | 02win:77 | Covered |
| E5 | Reset pane sizes (greyed while locked or a pane is focused) | src/workspace/components/WorkspacePresentation.jsx:1066-1080 | "Reset pane sizes" | 02win:79 | Partial: greyed state not explained; no reason on the button |
| E6 | Exit presentation | src/workspace/components/WorkspacePresentation.jsx:1083-1094, 907-912 | "Exit presentation" | 02win:105 | Covered |
| E7 | Board title and pane count | src/workspace/components/WorkspacePresentation.jsx:1101-1107 | board name or "Presentation"; "n / m panes" | — | Missing: the "n / m panes" count |
| E8 | Boards menu: open saved board | src/workspace/components/WorkspacePresentation.jsx:1108-1115, 855-875 | "Boards"; "Open “<name>”" | 02win:103 | Covered |
| E9 | Boards menu: name and save / replace | src/workspace/components/WorkspacePresentation.jsx:1116-1129, 824-853 | "Board name"; "Save board" / "Replace saved board" (greyed while name empty); "Saved “<name>” in this browser." / "The board could not be saved in this browser." | 02win:103 | Partial: "Replace saved board" overwrites without asking (code gap); messages not quoted |
| E10 | Board storage | src/workspace/lib/presentationBoards.js:12, 53-70 | localStorage "linkx.presentation.v1.<owner>.<domain>": name, preset, pane sizes, slot titles/options, cleaned window copies | 02win:103 ("in this browser … setup and references only") | Covered (cap/cleanup is a code gap) |
| E11 | Restoring a board reopens evidence/run graphs the account may open; missing slots keep their place | src/workspace/components/WorkspaceFrame.jsx:238-245; src/workspace/lib/presentationBoards.js:80-126 | pane "Saved window unavailable. Choose a replacement above."; issue "Saved window unavailable" | 02win:103 | Partial: texts not quoted |
| E12 | Status summary | src/workspace/components/WorkspacePresentation.jsx:1134-1137 | "<n> queued, updating, or waiting"; "<n> source(s) protected from refresh" | 02win:83 | Partial: "protected from refresh" not explained here (08:669 explains the refusal) |
| E13 | Source issues menu | src/workspace/components/WorkspacePresentation.jsx:1138-1145, 250-406 | "Source issues" <count>; groups "Errors"/"Warnings"; footer "Shared graph sources are listed once." / "No source problems reported."; locked "Unlock the display to jump to a pane." | 02win:85-87 | Covered |
| E14 | Analysis alerts menu | src/workspace/components/WorkspacePresentation.jsx:1146-1158, 195-248, 359-370 | "Analysis alerts" <count>; "Sources with high alerts" / "Sources with medium alerts"; "Show\|Hide alerts for <title>"; "Close analysis alerts"; note "Expand a source to see its findings. Select a finding to zoom to it in its Graph pane."; hint "Show this source in an interactive Graph pane to zoom to a finding." | 02win:85-89 | Partial: the hint for non-interactive panes is not given |
| E15 | Refresh sources (greyed when nothing can be refreshed) | src/workspace/components/WorkspacePresentation.jsx:1159-1166, 806-812 | "Refresh sources" / "Refreshing sources…" | 02win:91 | Partial: why it is greyed is not said, and the button has no reason |
| E16 | Auto refresh | src/workspace/components/WorkspacePresentation.jsx:62-99, 1167-1198 | "Auto refresh": "Off", "30 sec", "1 min", "2 min", "5 min"; "Pause" / "Resume"; "Next <time>" | 02win:93 | Partial: the four intervals not listed |
| E17 | Display lock | src/workspace/components/WorkspacePresentation.jsx:1200-1216 | aria "Display lock"; title "Lock display" / "Unlock display" | 02win:95 | Covered |
| E18 | About preview mode (info) | src/workspace/components/WorkspacePresentation.jsx:1217-1225 | "About preview mode": "Panes show content from open windows. Graphs reuse saved entity positions and fit when opened. Preview controls apply within Presentation. Large graphs can show a limited set of nodes. “Last loaded” is the time Linkx last completed a data request for the source graph." | — | Missing: the (i) button is not mentioned |
| E19 | Pane header: Interactivity switch (Graph, Chart, Table) | src/workspace/components/WorkspacePresentation.jsx:1269-1341 | "Interactivity"; title "Interactivity on\|off · node dragging and actor profile cards" | 02win:81 | Covered |
| E20 | Graph pane: Layout menu and Fit graph (greyed while Interactivity is off) | src/workspace/components/WorkspacePresentation.jsx:1283-1316 | Layout menu; "Fit graph" | 02win:79, 02win:81 | Covered |
| E21 | Graph pane: actor profile cards on node click (up to 4 with add) | src/workspace/components/WorkspacePresentation.jsx:658-688 | — | 02win:81 (tooltip only) | Partial: profile cards in panes not described |
| E22 | Chart pane: Color schema | src/workspace/components/WorkspacePresentation.jsx:1328 | "Color schema" "As saved" + schema names | 02win:81 | Covered |
| E23 | Focus pane / Return to grid | src/workspace/components/WorkspacePresentation.jsx:1342-1365 | "Focus pane <n>" / "Return to grid" | 02win:97-99 | Covered |
| E24 | Window picker per pane | src/workspace/components/PresentationWindowPicker.jsx:72-140 | trigger "Choose window for pane <n>: <title>", tooltip "Window: <title>"; menu "Windows for pane <n>": "Empty pane", window titles, ● for current; title fallback "Choose a window" | 02win:77 | Covered |
| E25 | Empty pane texts | src/workspace/components/WorkspacePresentation.jsx:713-717 | "Choose a window above to fill this pane." / "Open a Graph, Chart, or Table window to present it here." | — | Missing |
| E26 | Graph pane states | src/workspace/components/WorkspacePresentation.jsx:38-42, 634-640, 718 | "Loading graph preview…" (and chart/table); "The graph preview could not be loaded."; "No graph data is visible."; "Waiting for the Graph window…" | 19:607, 19:644 (table/chart only) | Missing: graph preview messages and loading labels |
| E27 | Pane footer: freshness, last loaded, details, counts | src/workspace/components/WorkspacePresentation.jsx:125-138, 408-430, 624-633 | "Source unavailable", "Waiting for source", "Refresh failed", "Load failed", "Queued", "Updating", "Partial data", "Updates may be pending", "Reload needed", "Snapshot", "Loaded", "No data", "Waiting for data"; "Last loaded <time>"; "All loaded data"/"Drawn items"/"Selected items"; "Filter: …"; "<n> nodes · <m> links · <k> selected" | 02win:83 | Partial: only "Snapshot" and "Refresh failed" are named; the other states are not |
| E28 | Pane resize grips (pointer, arrow keys) | src/workspace/components/WorkspacePresentation.jsx:1404-1426 | aria "Resize pane <n> · top left\|top right\|bottom left\|bottom right\|shared divider" | 02win:79 | Covered |
| E29 | Escape steps back (alert card → grid → exit); browser fullscreen exit counts as Escape | src/workspace/components/WorkspacePresentation.jsx:923-973 | — | 02win:97, 02win:101 | Covered |
| E30 | Right-click menu suppressed inside Presentation | src/workspace/components/WorkspacePresentation.jsx:747 | — | — | Missing (minor) |
| E31 | Service calls | src/workspace/components/WorkspacePresentation.jsx:806-813; src/features/graph/components/useGraphLoading.js:226-247 | Refresh: POST /get_graph (task or relationship payload) through the Graph window; no other route. Demo answers /get_graph | 02win:91 | Covered |

### Code gaps

Each: what, where, suggested fix. None was changed.

### Greyed controls without a reason
1. **Right panel tabs while the panel is inactive** say only "<tooltip> (Disabled)". src/workspace/components/right/WorkspaceContextTabs.jsx:67-68, src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:14-15. Fix: "<tooltip> (open a Source, Graph, Chart or Table window)", matching the inactive notice.
2. **"Open co-analyst"** is greyed with no tooltip. src/workspace/components/right/WorkspaceOverviewTab.jsx:81. Fix: `title`/tooltip "Bring a Graph, Chart or Table window to the front." when `!canOpen` (the card's hint already says it only when no graph window is selected).
3. **Analyst note "Clear"** is greyed with no reason when the note is empty or not editable. src/workspace/components/AnalystNote.jsx:108-117. Fix: tooltip "Nothing to clear" / "Wait until the note is loaded" / "Choose This one or The other first".
4. **Presentation "Reset pane sizes"** greyed while locked or a pane is focused, no reason. src/workspace/components/WorkspacePresentation.jsx:1066-1080. Fix: tooltip "Unlock the display first" / "Return to grid first".
5. **Presentation "Refresh sources"** greyed when nothing is eligible, no reason. src/workspace/components/WorkspacePresentation.jsx:1159-1166. Fix: title "No pane shows a graph that can be refreshed (snapshots and locally changed graphs are skipped)."
6. **Presentation grid presets and pane controls** greyed/inert while the display is locked; only the lock button says why. src/workspace/components/WorkspacePresentation.jsx:1047, 1270, 1349, 1370. Fix: tooltip "Unlock the display to change this."
7. **Presentation Layout / Fit graph / Color schema** greyed while Interactivity is off, no reason. src/workspace/components/WorkspacePresentation.jsx:1290, 1310, 1328. Fix: tooltip "Turn Interactivity on to use this."

### Destructive actions without confirmation
8. **Quick analysis "Stop"** ends the run at once, with no confirmation, no busy state, and the result of `terminateTask` (false when the Service did not confirm) is ignored, so a refused stop shows nothing in the panel. src/workspace/components/WorkspaceHome.jsx:807; src/features/tasks/lib/taskRegistry.js:245-252. Fix: confirm ("Stop the quick analysis? Its results so far stay in Tasks."), show "Stopping…" while waiting, and show the Tasks wording "Stop not confirmed: …" (19:318) when it returns false.
9. **Presentation "Replace saved board"** overwrites the one saved board (per account and domain) without asking. src/workspace/components/WorkspacePresentation.jsx:824-853, 1127. Fix: confirm "Replace the saved board “X”?" when a saved board with another name/id exists.

### Controls shown to accounts that cannot use them (owner rule: hide what cannot be used)
10. **Quick analysis panel inputs** (drop zone, Real-time/Batch options, cards, Analyze) are shown to accounts without analysis:run / source:create / source:connect (including view-only); only Analyze is greyed, with raw permission names ("Your account needs analysis:run, source:create, source:connect for this."). src/workspace/components/WorkspaceHome.jsx:400-408, 521-769. Manual 07:16 documents this, so it is a deliberate exception or a rule breach for the owner to decide. Fix if the rule applies: hide the inputs and show one line ("Your account cannot run analyses"), keep Tasks/Reports shortcuts; at least replace permission keys with readable names.
11. **Presentation** launcher button shows for every account, even when no Graph/Chart/Table window can be opened or is open (02w:49 says "Always"). src/workspace/components/WorkspaceFrame.jsx:1164-1178. Acceptable (it can present read-only graphs), but note it for the owner.

### Raw or internal text on screen
12. **B-number in a tooltip:** "Not for quick runs yet: the Service cannot keep storage files to the last hour (requested, B-59). Use a Source window." src/workspace/components/WorkspaceHome.jsx:702. Working guide: B-numbers only in comments. Fix: drop "(requested, B-59)". (B-59 is live since 2026-12-01; this card now shows only when the Service does not list batch_storage in quick_inputs, so "yet" and "requested" are also out of date.)
13. **Grammar:** "${openWindowsCount} workspace window active." reads "2 workspace window active." src/workspace/components/WorkspaceHome.jsx:547. Fix: plural ("2 workspace windows open.") or drop the line (the drop zone is hidden under windows anyway).
14. **Grammar:** preset tooltips "2 columns × 1 rows". src/workspace/components/WorkspacePresentation.jsx:1044. Fix: singular for 1.
15. **Panel subtitle omits storage:** "one file, the last hour of a Kafka topic, or the next 15 minutes of a live source" while the Hadoop Cluster card is offered. src/workspace/components/WorkspaceHome.jsx:503. Fix: "the last hour of a Kafka topic or the storage".

### Stuck states / missing busy states
16. **Collapsed right panel has no Expand control:** the rail receives `onExpand` and `logoSrc` but ignores them; the only way back is an enabled tab icon. src/workspace/components/right/WorkspaceRightCollapsedRail.jsx:4; src/workspace/components/RightWorkspace.jsx:93-100. Fix: an "Expand right panel" button on the rail (aria-expanded=false), always enabled.
17. **"A quick analysis is going."** is listed as a symptom (07:151) but the Analyze button and the blocker line are hidden while a run goes, so the text is not reachable from the panel. src/workspace/components/WorkspaceHome.jsx:406, 759, 772-819. Fix: drop the manual row or keep the text for a second tab (the run state is module-level, so another tab does not see it either).
18. **Quick "Domain: Not set" does not block** although the manual says any Not set blocks (07:78). src/features/quick/lib/quickRun.js:68-81. Fix: add `if (!defaults.domain) return 'Choose the domain in Configuration first.';` or change the manual.

### Unsaved text lost silently
19. **Analyst note in "Kept in this tab only" mode:** `isAnalystNoteUnsaved` is false for the TAB place, so closing the tab or signing out loses the text with no warning. src/workspace/lib/analystNote.js:232-234; src/workspace/components/WorkspaceFrame.jsx:882-886. Today this is every user of the shared auto-login account (403 note_not_available, B-52 note). Fix: count TAB text as a leave reason ("The Analyst note is kept in this tab only: it will be lost.").
20. **Presentation board name typed but not saved** is dropped on Exit without notice (minor, local only). src/workspace/components/WorkspacePresentation.jsx:768, 907.

### Stored where it should not be
21. **Analyst note text in sessionStorage** in tab mode: `writeTab` stores `text` under "linkx_analyst_note" when place is TAB, and `loadAnalystNote` reads it back after a reload. src/workspace/lib/analystNote.js:61-67, 202-212. Conflicts with the working guide ("never record contents or the analyst note") and manual 13:18 / 22:21 ("never in the browser"). B-52 (docs/backend-requests.md:791) documents the tab fallback, so the rule and the fallback disagree. Fix: keep tab-mode text in memory only (lost on reload, which the state line already says), or get the owner's explicit exception and change 13:18 and 22:21.
22. **Presentation boards in localStorage** ("linkx.presentation.v1.<owner>.<domain>"): one key per account × domain with no cap and no clean-up at sign-out; slots keep window titles typed by the analyst (they may hold names). src/workspace/lib/presentationBoards.js:12, 53-70. Fix: cap the number of owner keys (as workspaceCopy.js does with COPY_MAX_USERS = 5) and say in the Privacy Policy that board titles are kept.
23. **Stale header comment:** "PROPOSED routes, not built on the Service yet" — B-52 was answered and built on 2026-11-27. src/services/analystNoteApi.js:1-4. Fix: update the comment (not user-visible).

### Demo Service
24. **Analyst note demo does not remember a save:** GET always answers the fixed text "Check the hub account DEMO-0100200 with the bank on Monday." with version 3, so after typing, closing and reopening (which re-reads, src/workspace/lib/analystNote.js:241) the demo puts its own text back; conflict (409), expiry and 403 note_not_available cannot be shown. src/dev/demo/demoService.js:724. Fix: keep the text and a version counter in the demo module; a query flag for 409/403 to photograph "Changed elsewhere" and "Kept in this tab only".
25. **Quick analysis demo task is not a quick task:** the stream answer starts "demo-task-new" with `quick: false`, `input: 'batch'`, so a quick run in the demo is reported as an ordinary run once the Service task list refreshes. src/dev/demo/demoService.js:68, 837-840. Fix: carry `quick: true` and the input label when `body.value.quick` is set.
26. **Routes:** every route these parts call is answered by the demo: /init_source, /upload_batch_files, /connect_to_source, /connect_to_tool, /live_batch_files (create_DF with `window: "last_hour"`, stream, end_session), /close_source_window, /jobs/<id>/cancel (falls to the generic `ok({})` with a console note, demoService.js:854-858), GET/PUT/DELETE /api/v1/me/analyst-note, /get_graph (Presentation refresh), /domain-config section presentation. No route is missing; /jobs polling is never reached because the demo never queues.

### Service questions

1. **B-52, shared auto-login account:** the Service answers 403 note_not_available for the shared `admin` account, so the note falls back to the browser tab (sessionStorage). Since auto-login is how Linkx works until SSO, can the Service keep a note per auto-login visitor (for example per `client_id`), so no note text has to stay in the browser? If not, the frontend should keep it in memory only (Code gap 21).
2. **B-52 live test** is still owed (docs/backend-requests.md:789): confirm the routes are deployed and that 423 session_locked / 503 note_unavailable answers carry `code` as documented.
3. **B-35 quick runs:** "Not run on the live Service yet" (docs/backend-requests.md:633). Please confirm a quick task carries `quick: true` / `origin: "quick"` in /api/v1/tasks so the panel and Tasks can name it after a reload, and that a quick run's verdict is never `clean` (07:117 relies on it).
4. **B-59 / quick_inputs:** is `batch_storage` listed in `quick_inputs` on the live Service? The Hadoop card's "not offered" state (Code gap 12) depends on it.
5. **Stop of a quick run:** what does the Service answer when a quick run cannot be stopped (code and wording), so the panel can show it (Code gap 8)?

---
Checks run: none (read-only inventory). Not checked: Info/Filter/Settings/Assistant tab contents (other sheets), the manual images, Help filtering by permission for chapters 07 and 13 (`requires: analysis:run` / `graph:create` front matter only noted).

## D. Lock and sign-out, tour, release notes, Help, notifications, team work

Status of this sheet: **inventory (2026-12-26), part D: lock and sign-out, sign-in page, B-54 session calls, guided tour, release notes, Help popup, notices, and 14-team-work.md checked against the code.** Read-only; nothing in the project was changed.

Compared with manual/chapters/04-lock-and-sign-out.md, 00-about-this-manual.md, 01-welcome.md, 14-team-work.md, and the mentions in 19-messages.md, 21-reference.md, 22-glossary.md, 03-shortcuts.md. The Help popup, notices and What's new are described in 02-workspace.md (§ Notices, § The footer, § What’s new, § Help), so those lines are cited too. Manual references are chapter:line (04:40 = 04-lock-and-sign-out.md line 40; 02 = 02-workspace.md; 11c = 11c-tasks-keeping.md; 17a = 17a-configuration-domains.md).

Statuses: Covered; Partial (what is missing is named); Missing; **CONFLICT** (the manual says X, the code does Y); n/a (dev-only, not counted).

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Inactivity, lock and unlock | 26 | 16 | 5 | 3 | 2 |
| Signing out | 17 | 15 | 2 | 0 | 0 |
| Sign-in page and sign-in state | 18 | 5 | 7 | 6 | 0 |
| Session notices and B-54 calls | 13 | 3 | 2 | 8 | 0 |
| Guided tour | 22 | 5 | 17 | 0 | 0 |
| Release notes | 6 | 2 | 2 | 1 | 0 |
| Help popup | 16 | 10 | 4 | 2 | 0 |
| Notifications | 14 | 10 | 1 | 3 | 0 |
| Team work (14-team-work.md) | 11 | 8 | 2 | 0 | 1 |
| **Total** | **143** | **74** | **42** | **23** | **3** |

(1 n/a row, dev only, is in the rows but in no status column.)

Not covered anywhere in 19-messages.md: **Sign-in required**, **New session**, **Slow down**, **Connection blocked**, **STR Report Analysis**, **Service Notice**, **Manual not downloaded**, the single sign-on errors, and the second **Session expired** text. 03-shortcuts.md has no row for the tour's keys (→/Enter, ←, Esc) or for **Sign out now?** (Esc = Stay). 21-reference.md and 22-glossary.md need nothing new for this part (21:21 idle limits 1-1,440 min match src/shared/session/idlePolicy.js:8-9; 22:106 Session timeout policy matches).

### Inactivity, lock and unlock

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Default times until the Service policy loads: warning 12 min, lock 15 min, sign-out 30 min | src/shared/session/idlePolicy.js:5-7, 26 | — | 04:15-21 | Covered |
| 2 | What counts as activity: mouse move, mouse down, key down, touch start, scroll (this tab only); checked every 5 s | src/auth/useIdleTimeout.js:3, 33-61 | — | 04:23 (no "this tab only") | Partial |
| 3 | Organisation policy read from the Service once the session is ready (`GET /auth/session-policy` with the main session); idle clock follows it | src/shared/session/SessionProvider.jsx:438-450; src/shared/session/idlePolicy.js:28-43 | — | 04:13 | Covered |
| 4 | Own times: lower of own and policy, kept in order; read at sign-in from `GET /api/v1/me/idle-preferences` into localStorage `linkx.idle.personal.v1` (per owner key, newest 20); the shared auto-login account keeps them in the browser only | src/shared/session/personalIdle.js:16-147; src/app/SessionLifecycle.jsx:56-70 | — | 04:13, 05-preferences (Inactivity) | Covered |
| 5 | Inactivity warning notice (warning, 9 s) | src/app/SessionLifecycle.jsx:132-135 | **Inactivity warning**: "Your session will lock in about N minute(s) if it stays inactive." | 04:31 | Covered |
| 6 | Running-analysis sentence added to the warning and lock notices (runs without a seat only) | src/app/SessionLifecycle.jsx:120-123 | " Signing out stops your running analysis." / " Signing out stops N running analyses." | 04:35 (singular only) | Covered |
| 7 | Unsaved graphs, evidence, STR results, configuration or note are not mentioned in the warning/lock notices before an idle sign-out | src/app/SessionLifecycle.jsx:120-123 (stopNotice counts runs only) | — | 04:33 says only "as if you had signed out yourself" | Partial |
| 8 | Idle lock: lock screen shown, `POST /auth/lock` {id:"lock_session", reason:"idle_lock", session_id} (skipped for the shared account without its own session) | src/app/SessionLifecycle.jsx:136-145; src/shared/session/SessionProvider.jsx:377-381 | — | 04:32 | Covered |
| 9 | Lock notice (warning, 10 s) | src/app/SessionLifecycle.jsx:143-144 | **Workspace locked**: "Your workspace is preserved. It will sign out in about N minute(s) if it remains locked." | 04:32 | Covered |
| 10 | Lock coming from the Service: any 423 answer locks this screen, with no notice (for example another tab of the same browser locked the shared main session) | src/app/App.jsx:59-60, 75; src/shared/session/SessionProvider.jsx:165 | — (no notice) | — | Missing |
| 11 | Each tab runs its own idle clock: activity in one tab does not count in another; the idle tab locks the shared main session (other tabs then lock on 423) and its idle sign-out signs every tab out | src/auth/useIdleTimeout.js:40-61; src/app/SessionLifecycle.jsx:146-151; src/auth/AuthContext.jsx:193-201, 207-211 | — | 04:23 "counted from your last activity"; 04:126 "signing out … on one tab is followed by the others" | **CONFLICT** |
| 12 | Lock screen title and logo | src/auth/WorkspaceLockOverlay.jsx:35, 66-67 | **Workspace locked** (dialog label "Workspace locked"; logo alt "Linkx logo") | 04:43 | Covered |
| 13 | Who is signed in (display name, else username, else client id, else "Analyst"; avatar letter) | src/auth/WorkspaceLockOverlay.jsx:19-20, 70-76 | "Welcome back, **<name>**." / "Your windows and their work are kept as they were." | 04:44-45 | Covered |
| 14 | Times line | src/auth/WorkspaceLockOverlay.jsx:77-79 | "Locked after N minute(s) without activity. You are signed out after N minute(s)." | 04:46 | Covered |
| 15 | Background video, or still image when background animations are off or the video fails | src/auth/WorkspaceLockOverlay.jsx:36-58 | — | — | Missing |
| 16 | Error banner on the lock screen (role alert) | src/auth/WorkspaceLockOverlay.jsx:24, 80, 84 | (never filled: `unlockError` is only ever cleared) | — | Missing |
| 17 | **Sign out** on the lock screen: greyed while unlocking; signs out at once, without the **Sign out now?** list | src/auth/WorkspaceLockOverlay.jsx:83; src/app/SessionLifecycle.jsx:171 | **Sign out** | 04:47 (no word that nothing is asked, or that it is greyed while unlocking) | Partial |
| 18 | Slide to unlock: drag the handle to 92 % of the track; let go earlier and it slides back; a click or tap never unlocks | src/auth/SlideToUnlock.jsx:8, 31-59 | **Slide to unlock** / **Unlocking…** (aria-valuetext "N%: slide to the end to unlock", "Unlocked") | 04:48, 56-60, 69, 135-136 | Covered |
| 19 | Slider keys: → ↑ +10 %, ← ↓ −10 %, Home, End; reaching the end unlocks; Enter and Space do nothing; not focusable while busy | src/auth/SlideToUnlock.jsx:60-72, 87 | — | 04:62-67; 03:101 | Covered |
| 20 | Unlock: `POST /auth/unlock` {id:"unlock_session", reason:"idle_lock", session_id}; a left-over account lock is released with a second call without session_id; a returned token is verified; `/init` binds the session again | src/app/SessionLifecycle.jsx:94-107; src/shared/session/SessionProvider.jsx:324-340, 385-403 | — | 04:60 | Covered |
| 21 | Unlocked notice (success, 3.5 s): hidden when **Enable notifications** is off | src/app/SessionLifecycle.jsx:108; src/shared/notifications/NotificationContext.jsx:282 | **Session unlocked**: "Your workspace is ready." | 04:60 (says it always shows) | Partial |
| 22 | Unlock refused: warning (2.5 s), then signed out (reason unlock_failed) | src/app/SessionLifecycle.jsx:109-113 | **Unlock failed**: "Unlock failed. Signing out for a fresh session." | 04:71, 137 | Covered |
| 23 | Behind the lock the workspace is inert, but layers drawn on `document.body` stay above the lock screen and usable: the guided tour (z 10500), **Sign out now?** and confirmation dialogs (10001), message dialogs (10001), notices (10000); lock screen is 9999 | src/app/SessionLifecycle.jsx:161; src/main.css:9709-9712, 10415-10418, 10614-10618, 10826-10829, 13403-13408; src/workspace/components/WorkspaceFrame.jsx:1232, 1236-1245 | — | 04:50 "nothing behind the lock screen can be clicked, typed into or reached" | **CONFLICT** |
| 24 | Idle sign-out: `POST /auth/idle-timeout` {id:"idle_timeout", reason:"max_idle_expired", cleanup:true, session_id} (skipped for the shared account without its own session), notice (warning, 8 s), then sign-out (reason idle_timeout) | src/app/SessionLifecycle.jsx:146-151; src/shared/session/SessionProvider.jsx:414-421 | **Signed out**: "You were signed out after inactivity." | 04:33, 138 | Covered |
| 25 | Idle sign-out does not ask about unsaved work (graphs, evidence versions, STR extracted results, configuration): it is lost | src/app/SessionLifecycle.jsx:146-151 (leaveReasons not consulted) | — | 04:33 | Partial |
| 26 | "Require re-auth after lock" not offered; unlock never asks for a password | src/features/configuration/components/ConfigurationPanels.jsx:158-163 | — | 04:52 | Covered |

### Signing out

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 27 | Launcher **Sign out** (tooltip and aria "Sign out"); collapses the launcher first | src/workspace/components/WorkspaceFrame.jsx:158-162, 1179-1191 | **Sign out** | 04:77, 84; 01:68 | Covered |
| 28 | Settings **Log out** (danger button): the launcher's flow through the `linkx:sign-out-request` event; plain local sign-out (no `/auth/logout`) only when no workspace frame takes it | src/features/settings/components/SettingsWindowBody.jsx:85-89, 176; src/workspace/lib/signOutRequest.js:4-19 | **Log out** | 04:78; 05-profile:45 | Covered |
| 29 | Nothing would be lost: signed out at once, no question | src/workspace/components/WorkspaceFrame.jsx:915-919 | — | 04:80 | Covered |
| 30 | **Sign out now?** dialog with the list of what would be lost; remembered-layout line | src/workspace/components/SignOutDialog.jsx:21-31; src/workspace/components/WorkspaceFrame.jsx:1236-1245 | **Sign out now?** / "Your windows can be restored when you sign in again." | 04:80, 109 | Covered |
| 31 | Buttons without a seated run | src/workspace/components/SignOutDialog.jsx:36-37 | **Sign out anyway**, **Stay** (focused) | 04:86 | Covered |
| 32 | Buttons with a seated run of this page | src/workspace/components/SignOutDialog.jsx:33-37; src/workspace/lib/leaveReasons.js:15 | **Stop it and sign out**, **Keep running and sign out**, **Stay** | 04:88-92 | Covered |
| 33 | Escape, × (aria "Stay signed in") and a click on the backdrop mean Stay | src/workspace/components/SignOutDialog.jsx:10-22, 26 | — | 04:94 | Covered |
| 34 | Reason lines (singular and plural forms) | src/workspace/lib/leaveReasons.js:29-37 | "1 running analysis will be stopped." / "# running analyses will be stopped."; "1 running analysis keeps running (it has a seat)."; "1 finished background run keeps its session: its graph will be lost." / "# finished background runs keep their sessions: their graphs will be lost."; "1 completed run is not saved as evidence: its graph will be lost." / "# completed runs are not saved as evidence: their graphs will be lost."; "1 graph was drawn or changed here: those changes will be lost." / "# graphs were drawn or changed here: those changes will be lost."; "1 evidence graph was changed and not saved to evidence: those changes will be lost." / plural; "1 STR alert has extracted results that were not sent: they will be lost." / "# STR alerts have extracted results that were not sent: they will be lost."; "The Analyst note has a change that is not saved yet: it may be lost."; "Configuration has changes that are not saved: they will be lost." | 04:100-108 (singular forms); 19:936; 11c:267 | Covered |
| 35 | **Stop it and sign out**: running runs marked stopped ("Stopped at sign-out."), streams ended (`reason: user_logout`), then sign-out; the dialog closes first and nothing shows it is busy | src/workspace/components/WorkspaceFrame.jsx:1004-1009 | task message "Stopped at sign-out." | 04:91 (task message not named) | Partial |
| 36 | Sign-out calls: `/auth/unlock` first when locked (quiet), then `POST /auth/logout` {id:"logout", reason, session_id} (skipped for the shared account without its own session), then the local sign-out; guarded against a double run | src/app/SessionLifecycle.jsx:79-92; src/shared/session/SessionProvider.jsx:405-412 | — | 04:111-116 | Covered |
| 37 | What the page does at sign-out: runs without a seat ended (keepalive, `reason: signed_out` / `workspace_closed`), task sessions released, the shared account closes this browser's idle Source sessions, page data cleared, away runs remembered for the next sign-in | src/workspace/components/WorkspaceFrame.jsx:722-749 | — | 04:113-116; 11c:269-275 | Covered |
| 38 | Next sign-in: runs that ended while away (success when all finished, else warning; 15 s; button). A success is hidden when **Enable notifications** is off, and the list is used up | src/workspace/hooks/useAwayRuns.js:16-29 | **A run ended while you were away** / **N runs ended while you were away**: "<title> (<input>) finished/failed/was stopped…" ("And N more"); button **View tasks** | 04:114; 21:49 | Partial |
| 39 | A seated run lost its seat (warning, 15 s) | src/workspace/hooks/useAwayRuns.js:31-42 | **A run lost its seat**: "<title> #N goes on while you are here, and stops about 2 minutes after you leave. You can ask for a seat again." button **View task** | 04:140; 11c:89 | Covered |
| 40 | Reload or tab close: the browser asks in its own words when something would be lost | src/workspace/components/WorkspaceFrame.jsx:904-913 | (browser text) | 04:120 | Covered |
| 41 | Page hidden (reload, close): runs left to the Service, task sessions released (keepalive), analyst note flushed; Source windows stay for reattach | src/workspace/components/WorkspaceFrame.jsx:709-721 | — | 04:120-122 | Covered |
| 42 | Sign-out followed by the other tabs of this browser (BroadcastChannel `linkx-auth`, "signed-out") | src/auth/AuthContext.jsx:193-201, 207-211; src/auth/tokenShare.js:10, 84 | — | 04:126 | Covered |
| 43 | Link made for another user: notice button **Sign out** runs the same sign-out flow | src/workspace/components/WorkspaceFrame.jsx:963-971; src/services/launchApi.js:52 | **Opened from the parent**: "This link was made for another user. Sign out, sign in as that user, and it opens." button **Sign out** | 01:60, 99 | Covered |

### Sign-in page and sign-in state

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 44 | Waiting screen while the sign-in is restored (not with auto-login) | src/app/App.jsx:117-134 | "Preparing login" / "Preparing sign-in…" | — | Missing |
| 45 | Brand block | src/auth/LoginPage.jsx:169-175 | **Linkx** / "Web Analyzer" | 01:25 (picture only) | Partial |
| 46 | Username field: required, 3-120 characters, sanitised as typed | src/auth/LoginPage.jsx:103-108, 177-188; src/utils/inputSecurity.js:58-67 | **Username**; "Username is required." / "Username must be at least 3 characters." / "Username contains unsupported characters." / "Username must be 120 characters or less." | 01:30, 41, 94-96 (last message not listed) | Partial |
| 47 | Password field: required, at most 256, no whitespace or control characters | src/auth/LoginPage.jsx:104, 189-200; src/utils/inputSecurity.js:73-74 | **Password**; "Password is required." / "Password contains unsupported whitespace or control characters." | 01:31, 42, 94-96 | Covered |
| 48 | Sign-in button and its states; greyed while signing in or completing SSO | src/auth/LoginPage.jsx:202-204 | **Sign in** / **Signing in…** / **Completing SSO…** | 01:32, 50 | Covered |
| 49 | Any refused or failed password sign-in | src/auth/LoginPage.jsx:20, 117-121 | "Unable to sign in at this time. Please try again later." | 01:44, 97 | Covered |
| 50 | Single sign-on errors in the same red line | src/auth/AuthContext.jsx:264-270, 282-286; src/auth/LoginPage.jsx:201; src/services/authApi.js:51 | "Single sign-on could not be checked. Sign in again." / "Single sign-on is not switched on in the Service yet." / the Service's own message, or "Auth request failed with status N", or "Single sign-on failed." | — | Missing |
| 51 | Auto-login installations, after a sign-out: note and button (button greyed while signing in, not while SSO completes) | src/auth/LoginPage.jsx:205-210; src/app/App.jsx:108-113 | "You are signed out. Sign in with your own username and password, or continue with the default account." / **Continue with the default account** | 01:51 (note text not quoted) | Partial |
| 52 | Footer: partner logos (names as tooltips) and the copyright line with the warning | src/auth/LoginPage.jsx:214-225 | "<copyright> Unauthorized access is prohibited and may be monitored." | 01:25 (logos only) | Partial |
| 53 | Background video (WebM, then MP4) over a still image; still image when background animations are off | src/auth/LoginPage.jsx:128-165 | — | — | Missing |
| 54 | Token in page memory only; old stored token keys removed; tabs hand it over (250 ms ask); refresh cookie (B-69) on reload; a person's own sign-in with nothing to restore shows the sign-in page, never the default account | src/auth/AuthContext.jsx:21-67, 128-132, 301-366; src/auth/tokenLifetime.js:14-18; src/auth/tokenShare.js | — | 04:126-128 | Covered |
| 55 | Token renewed 2 min before its end (this computer's clock) and on focus after a lapse; a refused renewal of a person's own sign-in signs out with no notice | src/auth/AuthContext.jsx:408-471 (logout at 431, 448) | — (no notice) | 04:128 (12 hours) only | Partial |
| 56 | Token ended while working (own sign-in): notice, then signed out | src/app/App.jsx:63-67 | **Session expired**: "Your sign-in ended. Please sign in again." | 19:17 quotes a different text | Partial |
| 57 | 401 on `/auth/me`, `/auth/verify`, `/init`: notice and sign-out | src/shared/session/SessionProvider.jsx:146-150 | **Session expired**: "Your session expired. Please sign in again." | 19:17 | Covered |
| 58 | Other 401 | src/shared/session/SessionProvider.jsx:151 | **Sign-in required**: "Your sign-in could not be verified for this action." | — | Missing |
| 59 | Auto-login account: renewed in place every half hour (refresh cookie first), workspace and session kept | src/auth/AuthContext.jsx:227-245, 413-449 | — | 01:51 (default account named only) | Partial |
| 60 | Auto-login fails (Service down or refused): the workspace opens with no sign-in and nothing is said | src/auth/AuthContext.jsx:356-363; src/app/App.jsx:108-115 | — (log only) | — | Missing |
| 61 | Sign-in page asked for (auto-login on) is kept for the tab: sessionStorage `linkx_sign_in_requested`; the sign-in method is kept browser-wide in localStorage `linkx_auth_method` (no credential) | src/auth/AuthContext.jsx:28-38, 141-148, 176 | — | — | Missing |

### Session notices and B-54 calls

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 62 | Service did not go on with the main session (B-54 E2): warning 15 s when replaced, info 9 s after a reload | src/shared/session/SessionProvider.jsx:34-49, 195-209 | **New session**: "The Service started a new session (<id>) in place of <old>: it was signed out / it was idle too long / it was unused for hours / it was too old. Its configuration was kept. Not kept: Source windows, source connections, Neo4j connections, dataframes, runs, graphs, uploaded rules. Source windows opened before belong to the earlier session: close them and open new ones." | — | Missing |
| 63 | Main session ended by the Service (409 `session_ended` or socket notification): `/init` again once | src/shared/session/SessionProvider.jsx:351-375 | (the New session notice) | — | Missing |
| 64 | Session start failure shown on the central panel | src/workspace/components/WorkspaceFrame.jsx:1217-1220; src/shared/session/SessionProvider.jsx:188, 276, 283 | "Session initialization returned no session id." / "Your sign-in ended. It is being renewed." / the raw error message / "Session initialization failed." | — | Missing |
| 65 | 403 without a code of its own | src/shared/session/SessionProvider.jsx:153-164 | **Not allowed**: the Service's message, or "Your account does not have permission for this action." | 19:18 quotes a different text | Partial |
| 66 | 429 | src/shared/session/SessionProvider.jsx:166-170 | **Slow down**: "Too many requests. Retry after N seconds." ("a few" when unnamed) | — | Missing |
| 67 | 413 | src/shared/session/SessionProvider.jsx:171-175 | **Upload too large**: "The request is larger than the server accepts." | 19:24 quotes a different text | Partial |
| 68 | Security policy block | src/shared/session/SessionProvider.jsx:177-181 | **Connection blocked**: the Service's message, or "Connection rejected by security policy." | — | Missing |
| 69 | STR report analysis routed to this session | src/shared/session/SessionProvider.jsx:303-312 | **STR Report Analysis**: "Analysis session <id> is ready." (source SOCKET) | — | Missing |
| 70 | Notices of each open Source window's session (socket `notification`, 7 s) | src/app/SessionLifecycle.jsx:254-297 | title = the raw code or **Service Notice**; message, or "[<code>]", or "Notification received."; source "Session <id>" | — | Missing |
| 71 | Domain settings changed by an administrator (info, 8 s) | src/app/SessionLifecycle.jsx:183-190, 214-244 | **<Domain> settings changed**: "An administrator changed the <thresholds/sensitivity/score lineage/columns/column mapping/domain profile>. <effect>" | 17a:372 | Covered |
| 72 | Session policy save refused | src/shared/session/SessionProvider.jsx:470-475 | **Session policy save failed**: the error message, or "Could not save the Service session policy." | 19:972-973 | Covered |
| 73 | Lock, unlock, sign-out and idle time-out name this browser's main session (B-54 E11); `/init` sends `client_id` (localStorage `linkx_client_id`, browser-wide, no credential) and `existing_session` (localStorage `session`, cleared at sign-out) | src/shared/session/SessionProvider.jsx:342-349; src/services/sessionApi.js:1-30, 60-86; src/auth/AuthContext.jsx:62-67 | — | 04:126 | Covered |
| 74 | Shared auto-login account: `/auth/logout`, `/auth/idle-timeout` and `/auth/lock` only when this browser has its own session; otherwise only this screen locks / signs out | src/app/SessionLifecycle.jsx:39-42, 65-68, 84, 142, 148 | — | — | Missing |

### Guided tour

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 75 | Starts on a user's first arrival in this browser, once the restore question is settled (900 ms); not during a presentation; marked seen when it starts | src/workspace/components/WorkspaceFrame.jsx:766-782, 1232 | — | 01:79, 88 | Covered |
| 76 | Steps shown only when their part is on screen; Quick analysis also needs `analysis:run` | src/workspace/lib/walkthrough.js:6-8, 50, 128-130 | — | 01:85 | Covered |
| 77 | Step 1 | src/workspace/lib/walkthrough.js:27-32 | **Welcome to Linkx**: "A short tour of your workspace: where things are and what they are for. It takes about a minute. Use the arrow keys, or Esc to leave it at any time." | 01:79-88 (steps not listed) | Partial |
| 78 | Step: launcher | src/workspace/lib/walkthrough.js:33-39 | **The launcher**: "Every window opens from here. It shows only what your account can use, so a colleague may see more or fewer buttons than you." | 01:79-88 | Partial |
| 79 | Step: Source | src/workspace/lib/walkthrough.js:40-46 | **Source windows**: "A full analysis: choose where the data comes from, prepare it as a dataframe, and run Link Analysis, a mapping or a store. Up to three analysis sessions at once." | 01:79-88 | Partial |
| 80 | Step: Quick analysis | src/workspace/lib/walkthrough.js:47-54 | **Quick analysis**: "A short run with the session’s settings: one file, the last hour of a source, or the next 15 minutes of a live one. For anything bigger, use a Source window." | 01:79-88 | Partial |
| 81 | Step: Reports | src/workspace/lib/walkthrough.js:55-61 | **Reports**: "Service evidence and system reports, and the STR alerts sent to you. Open a record to read it, open its graph, or download its report." | 01:79-88 | Partial |
| 82 | Step: Tasks | src/workspace/lib/walkthrough.js:62-68 | **Tasks**: "Every analysis is a task here: follow it while it runs, then read its verdict, flags and log, open its graph, or save it as evidence." | 01:79-88 | Partial |
| 83 | Step: right panel | src/workspace/lib/walkthrough.js:69-75 | **The right panel**: "Your session at a glance, and, with a Graph, Table or Chart window in front, its details, filters, settings and the co-analyst." | 01:79-88 | Partial |
| 84 | Step: system panel | src/workspace/lib/walkthrough.js:76-82 | **The system panel**: "This button scrolls to the system panel: your work, your session and, for your access, the team and the Service, in figures." | 01:79-88 | Partial |
| 85 | Step: layout | src/workspace/lib/walkthrough.js:83-89 | **Floating or docked**: "Switch between docked tabs and floating windows. Use the Presentation button just below to show graphs, charts and tables in a full-screen grid." | 01:79-88 | Partial |
| 86 | Step: analyst note | src/workspace/lib/walkthrough.js:90-96 | **Your analyst note**: "A private sticky note for your own reminders, saved as you type and kept for 30 days." | 01:79-88 | Partial |
| 87 | Step: Settings | src/workspace/lib/walkthrough.js:97-103 | **Settings**: "Your profile and preferences: the theme and your own inactivity times." | 01:79-88 | Partial |
| 88 | Step: footer | src/workspace/lib/walkthrough.js:104-110 | **Help, always at hand**: "Help holds the whole manual, with a search. The Privacy Policy, Terms of Service and Contact Us are here too." | 01:79-88 | Partial |
| 89 | Step: sign out | src/workspace/lib/walkthrough.js:111-117 | **Locking and signing out**: "An idle workspace warns, then locks, then signs you out. Sign out here when you are done; Linkx says first if anything would be lost." | 01:79-88 | Partial |
| 90 | Last step | src/workspace/lib/walkthrough.js:118-123 | **You are all set**: "That is the workspace. Find everything else in Help, where you can also take this tour again." | 01:79-88 | Partial |
| 91 | Card: count, skip, progress dots, buttons | src/workspace/components/Walkthrough.jsx:103-117 | "N of M"; **Skip tour** (reads **Close** on the last step); **Learn more**; **Back** (not on the first step); **Start** / **Next** / **Finish** | 01:83-84 (the last step's **Close** not named) | Partial |
| 92 | Keys: → or Enter (on the card) next, ← back, Esc leaves | src/workspace/components/Walkthrough.jsx:68-77 | — | 01:83 (Enter not named); not in 03-shortcuts | Partial |
| 93 | The page is veiled: clicks outside the card do nothing | src/workspace/components/Walkthrough.jsx:90-92 | — | 01:80 ("dims the screen") | Partial |
| 94 | **Learn more**: ends the tour and opens Help at that chapter/section | src/workspace/components/Walkthrough.jsx:82-86, 113 | **Learn more** | 01:84 | Covered |
| 95 | **Take the tour** from Help: Help closes, windows minimized, marked seen, starts after 350 ms | src/workspace/components/HelpPopup.jsx:389; src/workspace/components/WorkspaceFrame.jsx:783-788 | **Take the tour** | 01:86; 02:193 | Covered |
| 96 | Seen mark: localStorage `linkx.walkthrough.seen.v1` {owner key: time}, newest 20 owners | src/workspace/lib/walkthrough.js:14-15, 134-155 | — | 01:88 | Covered |

### Release notes

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 97 | Footer version button with tooltip | src/workspace/components/WorkspaceHome.jsx:154-155, 875-888; src/shared/appVersion.js:5-7 | **Linkx v<version>**; tooltip "Linkx v<version> · <summary> · Build <commit>" | 01:71; 02:178 | Covered |
| 98 | **What’s new** opens by itself once per version per account in this browser; waits for the restore offer, the tour (and needs the tour seen), any footer document, the lock and a presentation | src/workspace/components/WorkspaceHome.jsx:158-164; src/workspace/components/WorkspaceFrame.jsx:1212 | — | 02:178 ("in this browser"; per account, lock and presentation not said) | Partial |
| 99 | What’s new popup: title, summary subtitle, sections with items, **Close**, ×, Escape, backdrop; focus returns to the version button | src/workspace/components/WorkspaceHome.jsx:905-921; src/workspace/components/FooterDocumentPopup.jsx:18-46 | **What’s new in Linkx v<version>**; **Close** | 02:174, 178 | Covered |
| 100 | Where notes come from: the app's own table (1.1.3, 1.2.0), else the CHANGELOG section `## v<version>` (first item ≤140 characters as summary), else not announced | src/workspace/lib/releaseNotes.js:4-55; src/workspace/lib/changelogReleaseNotes.js:3-21; vite.config.js:9, 61 | "Release details are unavailable for this build." (tooltip and popup) | — | Missing |
| 101 | Dev preview `?release-preview=1` (dev server only) | src/workspace/components/WorkspaceHome.jsx:151-156, 912 | "What’s new in Linkx v<next> (preview)" | — (dev only) | n/a |
| 102 | Seen mark: localStorage `linkx_release_seen:<version>:<owner>` = "1" (and for this visit in memory); never pruned | src/workspace/lib/releaseNotes.js:57-72 | — | 02:178 | Partial |

### Help popup

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 103 | Footer **Help** opens Help over the central panel; the other links open their documents | src/workspace/components/WorkspaceHome.jsx:31-36, 899-903 | **Privacy Policy**, **Terms of Service**, **Contact Us**, **Help** | 02:165-174, 190 | Covered |
| 104 | A window's Help (?) opens Help over the windows at that section, its topic opened in the list | src/workspace/state/helpRequests.js:10-17; src/workspace/components/HelpPopup.jsx:46-49, 85-87, 380-381 | — | 02:197 | Covered |
| 105 | Help asked for at a topic (co-analyst **Open in Help**, tour **Learn more**) | src/workspace/components/WorkspaceHome.jsx:165-174 | — | 01:84; 10b | Covered |
| 106 | Popup heading, subtitle and hint | src/workspace/components/HelpPopup.jsx:374-379 | **Help**; subtitle = the open chapter's title, else "Using Linkx"; hint "The same text as the Linkx user manual." | 02:184 (hint not quoted) | Partial |
| 107 | Only the chapters and sections the account may read (any listed privilege, `a+b` needs both); links to hidden ones become plain text; same set for search and download | src/workspace/lib/useHelpChapters.js:9-12; src/shared/manual/manualAccess.js:1-60 | — | 00:10; 02:186 | Covered |
| 108 | Search: every typed word must be in the chapter's title, summary or text | src/workspace/components/HelpPopup.jsx:93-97, 395-402 | **Search the help** (placeholder and label) | 02:191 | Covered |
| 109 | Empty states | src/workspace/components/HelpPopup.jsx:403, 420, 447 | "The help is being written." / "Nothing matches “<query>”." / "Choose a topic." | — | Missing |
| 110 | Topics grouped by part, each with an icon | src/workspace/components/HelpPopup.jsx:36-42, 410-419 | **General**, **Analysts**, **Managers**, **Administrators**, **Appendix** | 00:28-32; 02:184 | Covered |
| 111 | Pins: localStorage `linkx.help.view.v1` keyed by username (else id), ≤50 pins, newest 20 users | src/workspace/components/HelpPopup.jsx:74-83, 337, 404-409; src/workspace/lib/helpView.js:4-32 | pin title "Pin this topic to the top" / "Unpin this topic"; aria "Pin <title>" / "Unpin <title>"; section **Pinned** | 02:195 | Covered |
| 112 | Sections of a topic: chevron, section list, the section being read highlighted, the list follows the reading | src/workspace/components/HelpPopup.jsx:84-92, 114-184, 320-360 | title "Show its sections" / "Hide its sections"; aria "Show the sections of <title>" / "Hide the sections of <title>" | 02:192 (highlight and follow not said) | Partial |
| 113 | Links in a chapter open the other chapter (and section) in the popup | src/workspace/components/HelpPopup.jsx:442-445 | — | 02:192 | Covered |
| 114 | Scroll on past the end or top of a topic: a bar fills, then the next/previous topic opens | src/workspace/components/HelpPopup.jsx:217-319, 362-371 | "End of this topic. Keep scrolling for <next>" / "Keep scrolling for <next>" / "Top of this topic. Keep scrolling up for <previous>" / "Keep scrolling up for <previous>" | 02:201-203 (only the first text quoted) | Partial |
| 115 | Partners' logos above the About chapter, their descriptions as tooltips | src/workspace/components/HelpPopup.jsx:430-439 | — | — | Missing |
| 116 | Footer buttons | src/workspace/components/HelpPopup.jsx:383-391 | **Close**, **Download manual** (greyed, **Preparing…**, while it is made), **Take the tour** | 02:193, 199 | Covered |
| 117 | Download manual: PDF made in the browser from the chapters the account may read, stamped "Prepared for <name> on <date>" (else "an authorised user"), CONFIDENTIAL watermark, file `Linkx-User-Manual-YYYY-MM-DD.pdf`; failure notice (error) | src/workspace/lib/manualDownload.js:58-78; src/workspace/components/HelpPopup.jsx:55-68 | **Manual not downloaded**: "The manual could not be prepared. Try again." | 02:199 (file name and failure notice not said) | Partial |
| 118 | Close with Escape, × or a click outside | src/features/settings/components/SettingsPage.jsx (SettingsPopup) | — | 03:97; 02:174 | Covered |

### Notifications

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 119 | Notice stack at the bottom right (region "Notifications") | src/shared/notifications/NotificationContext.jsx:54-108; src/main.css:10614-10624 | — | 01:73; 02:152 | Covered |
| 120 | Levels success, warning, error, info, each with its icon; an unknown level is info; errors are announced as alerts | src/shared/notifications/NotificationContext.jsx:8, 21-26, 64, 275-276 | — | 02:152 (levels not listed) | Partial |
| 121 | Title (≤80 characters) with a fallback; message ≤500 characters, `<` `>` removed, "Warning:"-type prefixes removed; an empty message shows nothing | src/shared/notifications/NotificationContext.jsx:28-52, 277-288 | fallback titles **Error**, **Warning**, **Success**, **Notice** | — | Missing |
| 122 | Source line, upper case, default "Linkx" | src/shared/notifications/NotificationContext.jsx:87-88, 288; src/main.css:10784-10790 | e.g. **WORKSPACE**, **AUTH** | 02:152 | Covered |
| 123 | How long: errors and warnings 8 s, success and info 4 s, unless the caller says (e.g. 15 s, 2.5 s); a timer bar shows | src/shared/notifications/NotificationContext.jsx:10-12, 102, 289 | — | 02:155 | Covered |
| 124 | Pointing at (or focusing) a notice pauses it; leaving resumes it with at least 0.8 s | src/shared/notifications/NotificationContext.jsx:66-69, 307-320 | — | 02:156 (focus not said) | Covered |
| 125 | At most 5 on screen; the oldest is dropped | src/shared/notifications/NotificationContext.jsx:296-301 | — | 02:154, 212 | Covered |
| 126 | Dismiss | src/shared/notifications/NotificationContext.jsx:76-84 | × (**Dismiss notification**) | 02:157 | Covered |
| 127 | Action button (≤24 characters): closes the notice and acts | src/shared/notifications/NotificationContext.jsx:89-100, 290-294 | e.g. **View task**, **View tasks**, **View**, **Open in Reports**, **Open Libraries**, **Open Settings**, **Sign out**, **Try again** | 01:73; 02:152 | Covered |
| 128 | Routine notices off (Settings ▸ Preferences ▸ **Enable notifications**, per account: `linkx.notices.routine.v1\|<owner>`): success and info hidden unless marked `routine: false` (only **User created** is) | src/shared/notifications/NotificationContext.jsx:14-19, 280-282; src/features/settings/components/panels/PreferencesPanel.jsx:131-167; src/features/settings/components/panels/UsersPanel.jsx:839 | **Enable notifications**: "Show routine notices, such as done, saved or linked. Warnings and errors always show." | 05-preferences:40; 15-users:102 | Covered |
| 129 | Unread count: counted for every notice and message; `markAllRead` exists; nothing reads or shows either | src/shared/notifications/NotificationContext.jsx:246, 302, 334, 385-389 | — | — | Missing |
| 130 | Notification list / history: none; a notice that has gone cannot be read again | (no component) | — | — | Missing |
| 131 | Message dialog (replaces `window.alert`): up to 3 queued; Escape or Enter closes | src/shared/notifications/NotificationContext.jsx:110-165, 322-336, 367-372 | title **Notice** (fallback **Message**…); **OK**; × **Close message** | 02:159; 03:96 | Covered |
| 132 | Confirmation dialog defaults; Escape cancels, Enter confirms, backdrop cancels | src/shared/notifications/NotificationContext.jsx:167-240, 342-355 | **Confirm Action**, **Continue**, **Cancel**; × **Cancel** | 02:159; 03:94-95 | Covered |

### Team work (14-team-work.md)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 133 | Manager privileges as shown in Settings | src/features/settings/components/UserGrantsEditor.jsx:31-37; src/features/settings/components/panels/UsersPanel.jsx:279 | "Tasks · read all", "Alerts · read all" (grants); the level picker shows "read all" under its area | 14:16-19 | Covered |
| 134 | Tasks **Scope** list, only with `tasks:read_all` | src/features/tasks/components/TasksWindowBody.jsx:1093-1101 | **Scope**: **My tasks** / **All tasks** | 14:27, 33-34 | Covered |
| 135 | **Archived** check box and the filters | src/features/tasks/components/TasksWindowBody.jsx:1102-1105; src/features/tasks/lib/taskFormat.js:8 | **Archived**; **Active**, **Completed**, **Stopped / failed** | 14:35-36 | Covered |
| 136 | Reports ▸ Alert reports **Assigned** list, only with `alerts:read_all` and alerts on (a select with an aria label, no visible label) | src/features/reports/components/ReportsWindowBody.jsx:1056-1061 | **Assigned to me** / **All alerts** | 14:43, 100 | Covered |
| 137 | Alert refusals | src/services/apiErrors.js:114, 122, 133 | "Only the assignee of this alert (or a supervisor) can do that." / "The alert was reassigned; you can no longer send its feedback." / "Your account cannot see every alert." | 14:61, 101-102 | Covered |
| 138 | View label of the system panel: Administrator with `users:manage`, else Supervisor with `tasks:read_all` or `alerts:read_all`, else Analyst. The **Team** tab needs a read-all privilege even for an administrator | src/workspace/lib/dashboardModel.js:10-18; src/workspace/components/SystemDashboard.jsx:441, 486, 590 | "<Analyst/Supervisor/Administrator> view" | 14:67-71 ("Administrator view … As above, and Administration") | **CONFLICT** |
| 139 | Team tab note | src/workspace/components/SystemDashboard.jsx:441-446 | "Everyone’s analyses and alerts, as loaded in the Tasks and Reports windows." | 14:77 | Covered |
| 140 | Team tasks card: only with `tasks:read_all`; rows, chart, note, button; "Not loaded" until All tasks is opened | src/workspace/components/SystemDashboard.jsx:447-461 | **Team tasks**, "running"; Finished today / Stopped or failed today / Suspicious results; "Team tasks ended, last 7 days"; "No team tasks yet." / "Latest: …"; **Not loaded** "yet" "Shown once All tasks is opened in the Tasks window."; **Open Tasks** | 14:81, 84 (card hidden without `tasks:read_all`; "No team tasks yet." not said) | Partial |
| 141 | Team STR alerts card: only with `alerts:read_all` and alerts on | src/workspace/components/SystemDashboard.jsx:462-483 | **Team STR alerts**, "awaiting analysis, of N"; Data arriving / Feedback to send / Feedback failed / Not assigned; "Sample alerts: not from the Service."; **Not loaded** "Shown once All alerts is opened in the Reports window."; **Open Reports** | 14:82, 84 (hidden when alerts are off; sample note not said) | Partial |
| 142 | Opening the system panel | src/workspace/components/WorkspaceHome.jsx:481, 890-898 | page dots "Navigate to System Panel"; round button tooltip "Scroll to system panel" / "Scroll to quick panel" | 14:73 | Covered |
| 143 | What a manager cannot do (Configuration, accounts, Vigilance, feedback for others) | gated in their windows (not re-checked control by control here) | — | 14:88-93 | Covered |

### Code gaps

Each with where it is and a suggested fix. Nothing was changed.

### Work lost without a question
1. **An idle second tab signs every tab out.** Each tab keeps its own idle clock (src/auth/useIdleTimeout.js:40-61), counting only its own mouse/key events. A tab left in the background locks the shared main session (`/auth/lock` with the session id, src/app/SessionLifecycle.jsx:142), so the tab in use gets 423 and locks (src/app/App.jsx:75); after the sign-out time the idle tab calls `/auth/idle-timeout` and `logout()`, which broadcasts "signed-out" to every tab (src/auth/AuthContext.jsx:197, 207-211). The user is signed out mid-work, unsaved graphs and STR results included. *Fix:* share activity between tabs (post a throttled "active" message on the existing `linkx-auth` BroadcastChannel, or a timestamp; each tab takes the newest), and let only the tab with the latest activity run lock/time-out. Manual 04:23 / 04:126 then stay true.
2. **Sign out from the lock screen skips "Sign out now?".** src/auth/WorkspaceLockOverlay.jsx:83 → src/app/SessionLifecycle.jsx:171 calls `performLogout` directly; unsaved graphs, evidence versions, STR extracted results and configuration go without the list. *Fix:* route it through the frame's `requestSignOut` (the `linkx:sign-out-request` event, src/workspace/lib/signOutRequest.js) and show the dialog above the lock screen, or at least list the reasons on the lock screen.
3. **Idle sign-out drops unsaved work with no forewarning beyond runs.** The warning and lock notices only add the running-analysis sentence (src/app/SessionLifecycle.jsx:120-123). *Fix:* add a short "Unsaved: …" from `leaveReasons` (src/workspace/lib/leaveReasons.js) to the warning and lock notices.
4. **"Ended while you were away" can vanish unseen.** It is level `success` when all runs finished (src/workspace/hooks/useAwayRuns.js:25) and is used up by `takeEndedAwayRuns` (line 17), so with routine notices off it is never shown. *Fix:* pass `routine: false`, as **User created** does.

### Raw error texts
5. Sign-in page shows the Service's raw SSO error or "Auth request failed with status N" (src/services/authApi.js:51 → src/auth/AuthContext.jsx:285 → src/auth/LoginPage.jsx:201). *Fix:* map codes to app wording; fall back to "Single sign-on failed.".
6. **Not allowed** and **Connection blocked** notices print `data.message` from the Service (src/shared/session/SessionProvider.jsx:161, 179). *Fix:* use `getServiceRefusalMessage` (src/services/apiErrors.js) as elsewhere.
7. Session start errors on the central panel use `error.message` (src/shared/session/SessionProvider.jsx:283; shown at src/workspace/components/WorkspaceFrame.jsx:1217-1220). Session-policy errors likewise (SessionProvider.jsx:444, 471). *Fix:* app wording plus a log line.
8. Source-session socket notices use the raw `code` as the title and "[code]" as the message (src/app/SessionLifecycle.jsx:280-282). *Fix:* a code→title table; "Service Notice" otherwise.

### Controls shown that cannot be used / layers that escape the lock
9. The lock makes the workspace `inert` (src/app/SessionLifecycle.jsx:161), but body-level layers sit above it: tour 10500 (src/main.css:13403-13408), confirmation and **Sign out now?** 10001 (10826-10829), message dialog 10001 (9709-9712), notices 10000 (10614-10618) vs lock 9999 (10415-10418). An open tour or dialog stays usable over the lock screen; the tour's window-level keys also fire while the slider has focus (src/workspace/components/Walkthrough.jsx:68-77 vs src/auth/SlideToUnlock.jsx:60-72). *Fix:* end the tour and close the sign-out dialog on lock (WorkspaceFrame already gets `locked`, line 182; render `<Walkthrough />` only when `!locked`, line 1232), and raise the lock overlay above dialogs (keep notices above it, by design).
10. Dead error banner on the lock screen: `unlockError` is never set (src/auth/WorkspaceLockOverlay.jsx:24, 80, 84). *Fix:* remove it, or set it from `handleUnlock`'s refusal.

### Stuck or silent states
11. **Auto-login failure is silent.** With auto-login on, a failed `/auth/auto-login` only logs (src/auth/AuthContext.jsx:360-362) and the workspace renders with no token (src/app/App.jsx:108-115); Source and everything else then fail without saying why. *Fix:* a banner/notice "Linkx could not sign in to the Service. Try again." with a **Try again** action, or the sign-in page.
12. **Silent sign-out on a refused renewal.** A person's own sign-in whose renewal is refused calls `logout()` with no notice (src/auth/AuthContext.jsx:431, 448). *Fix:* the same **Session expired** notice as App.jsx:65.
13. **Lock from the Service has no notice.** A 423 locks the screen (src/app/App.jsx:75) without "Workspace locked" or a reason (e.g. another tab locked the session). *Fix:* a notice "Locked: this session was locked in another tab or by the Service."
14. **Stop it and sign out** has no busy state: the dialog closes, then `endAllAbandonedStreams` is awaited before sign-out (src/workspace/components/WorkspaceFrame.jsx:1004-1009); the workspace looks idle meanwhile. *Fix:* keep the dialog open with "Stopping…" and buttons greyed until done.
15. **Unlock failed** shows for 2.5 s only (src/app/SessionLifecycle.jsx:112), shorter than the 8 s of every other warning. *Fix:* drop the override.
16. Unread count is kept and never shown; there is no notification list (src/shared/notifications/NotificationContext.jsx:246, 302, 334, 385-389). Long notices such as **New session** (15 s) cannot be read again. *Fix:* either remove the count, or add a small notices list (bell) that reads it and calls `markAllRead`; owner to decide.

### Browser storage
17. No token is stored anywhere: `linkx_auth_token` and `linkx_auth_token_until` are removed at start (src/auth/AuthContext.jsx:56-60; src/auth/tokenLifetime.js:16-18); the token passes between tabs over BroadcastChannel only (src/auth/tokenShare.js). Checked with a search of every `setItem`: none carries a token. Stored for this area: `linkx_auth_method` (browser-wide, no credential), `linkx_sign_in_requested` (sessionStorage, tab), `linkx_sso_flow` (sessionStorage, PKCE verifier, 10 min, used once), `linkx_launch_ticket` (sessionStorage, ≤5 min), `session` and `linkx_client_id` (localStorage, browser-wide; session cleared at sign-out), `linkx.idle.personal.v1`, `linkx.walkthrough.seen.v1`, `linkx.help.view.v1`, `linkx.notices.routine.v1|<owner>`, `linkx_release_seen:<version>:<owner>` (all per user).
18. `linkx_release_seen:<version>:<owner>` keys are never pruned (src/workspace/lib/releaseNotes.js:59-72): one key per version per account, for ever, on a shared workstation. *Fix:* one bounded map like `linkx.walkthrough.seen.v1` (newest 20 owners), or a `linkx.release.seen.v1|<owner>` preference via `userPreference` (src/shared/session/preferenceOwner.js) so dropped owners are cleaned.
19. Help pins are keyed by username (else id) (src/workspace/components/HelpPopup.jsx:76) while every other per-user value uses `workspaceOwnerKey` (`<id>|<username>`, src/workspace/lib/workspaceCopy.js:292-296). Two accounts with the same username in different realms (a service account's client id, the shared default account) would share pins, and the owner clean-up never removes them. *Fix:* use `workspaceOwnerKey(user)`.
20. Main session id `session` is browser-wide (src/services/sessionApi.js:1, 60-62, 84). It is cleared at sign-out, but after a tab is simply closed the next account on that browser sends the previous account's id as `existing_session`. The Service should refuse it (owner check, B-54); see the Service questions.

### Demo gaps (src/dev/demo/**)
21. `/auth/lock`, `/auth/unlock`, `/auth/logout`, `/auth/idle-timeout` always succeed (src/dev/demo/demoService.js:663): **Unlock failed** cannot be shown. *Fix:* `?demo=…&unlockfail` → 401 on `/auth/unlock`.
22. No 423 answers: the lock-from-the-Service path cannot be shown. *Fix:* a demo switch that answers 423 until `/auth/unlock`.
23. `/init` always reuses the session (demoService.js:672): **New session** (`previous_session`, `carried`, `dropped`) and `session_ended` cannot be shown.
24. The demo socket's `emit` does nothing and only task/alert events are pushed (demoService.js:115, 217-269, 861-881): **Service Notice**, **STR Report Analysis**, **<Domain> settings changed** (`domain_config_changed`) and `domains_changed` never occur. *Fix:* push `domain_config_changed` after a demo Domains save, and a sample `notification` for a Source window.
25. `/auth/me` always accepts (demoService.js:662) and the token is not a JWT (`demo-token`, line 19), so **Session expired**, renewal and its refusal cannot be shown. Acceptable for screenshots; note for live tests.
26. Covered by the demo: sign-in page (`?demo=<role>&signin`), default-account page (sign out with auto-login), inactivity warning and lock (scripts/manual-shots/everyone.mjs with a fast-forwarded clock), tour, What's new (`?release-preview=1`, dev), Help, own idle times (src/dev/demo/demoAdminService.js:260-285) and the session policy (src/dev/demo/demoConfigService.js:725).

### Service questions

For docs/backend-requests.md (collect; send at the end).

1. **Lock and idle time-out across tabs.** `/auth/lock` and `/auth/idle-timeout` with `session_id` act on the main session that every tab of the browser shares (same `client_id`). Is that intended? If so, the frontend must share activity between tabs (gap 1). Could the Service also send a socket event (`session_locked` / `session_unlocked`) so other tabs follow the lock without waiting for a 423?
2. **What `/auth/logout` with `session_id` ends.** The manual says signing out closes your Source windows (04:113). Does the Service close the main session's Source sessions and stop runs without a seat on logout, or only end the main session?
3. **`existing_session` of another account.** If a browser sends an `existing_session` that belongs to a different account (the `session` key is browser-wide), does `/init` refuse it and start a new session (and say so in `previous_session`)?
4. **Codes for `/auth/exchange` failures** (beyond `parent_oauth_disabled`) so the sign-in page can word them instead of showing the Service's text (gap 5).
5. **A title for socket `notification` events** (`title` next to `code`/`message`), so Source window notices need not show a raw code (gap 8).
6. **`/auth/auto-login` refusal codes** (switched off, rate-limited, Service starting), so a failed auto-login can be said (gap 11).
7. **`previous_session.ended_reason` values.** The page words `signed_out`, `idle_timeout`, `idle_cleanup`, `rotated` (src/shared/session/SessionProvider.jsx:35-40). Are there others?
