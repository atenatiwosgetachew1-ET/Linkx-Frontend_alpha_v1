# Coverage sheet: Settings

Status of this sheet: **done (2026-12-25).** Code gaps fixed (Settings shell, Preferences, Theme studio, Pick on screen, Users, Service accounts, Vigilance, demo Service); chapters 05-profile, 05-preferences, 05b-integration (new), 15-users, 16-service-accounts, 20-linkx-vigilance and the Settings parts of 19, 21, 22 rewritten so every Partial, Missing and CONFLICT row is covered; settings/integration is no longer a known gap; Service questions in S-15. Left on purpose: the Integration notes stay as written (G15); the switched-off old Users editor; locked-level reasons that cannot show today. Written from the code, read-only, by three readers; each row is one thing a user can see or do, marked against the manual: **Covered**, **Partial**, **Missing**, **CONFLICT**. Manual lines are given as chapter:line (05p = 05-preferences, 05r = 05-profile, 15 = users, 16 = service accounts, 20 = Linkx Vigilance).

## Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Window, Profile, Preferences, Theme studio, Integration | 94 | 69 | 18 | 7 | 0 |
| B. Users | 148 | 94 | 22 | 31 | 1 |
| C. Service accounts, Linkx Vigilance | 126 | 65 | 32 | 27 | 2 |
| **All** | **368** | **228** | **72** | **65** | **3** |

## A. Window, Profile, Preferences, Theme studio, Integration

Status of this sheet: **inventory (2026-12-25), part A (window shell, Profile, Preferences, Theme Studio, Integration); part B (Linkx Vigilance, Users, Service Accounts) is a separate sheet.** Read-only; nothing in the project was changed.

Manual keys: 05r = manual/chapters/05-profile.md, 05p = 05-preferences.md, 02w = 02-windows.md, 02ws = 02-workspace.md, 04 = 04-lock-and-sign-out.md, 03 = 03-shortcuts.md, 19 = 19-messages.md, 21 = 21-reference.md. Code paths are under src/ unless given in full; SWB = features/settings/components/SettingsWindowBody.jsx, SM = features/settings/lib/settingsModel.js, PP = features/settings/components/panels/ProfilePanel.jsx, PrefP = features/settings/components/panels/PreferencesPanel.jsx, TS = features/settings/components/theme/ThemeStudio.jsx, IP = features/settings/components/panels/IntegrationPanel.jsx, PI = shared/session/personalIdle.js.

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| Window shell | 18 | 15 | 3 | 0 | 0 |
| Profile | 21 | 18 | 3 | 0 | 0 |
| Preferences (incl. Inactivity) | 23 | 18 | 5 | 0 | 0 |
| Theme Studio | 24 | 17 | 7 | 0 | 0 |
| Integration | 8 | 1 | 0 | 7 | 0 |
| **Total** | **94** | **69** | **18** | **7** | **0** |

No CONFLICT found: where the manual speaks, it matches the code. Gaps are texts or behaviour the manual leaves out (Partial), the Integration tab (Missing, known gap `settings/integration` in shared/manual/manualCoverage.js:30-32), and code gaps listed below.

### Window shell

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| W1 | Open Settings from the launcher; always shown, one window | workspace launcher; 02w:21 | "Settings" | 02ws:40, 02w:21, 05r:20 | Covered |
| W2 | Window header | SWB:121-122 | "Settings" / "Your profile, preferences and workspace administration." | 05r:20 (described, not quoted) | Covered |
| W3 | Session chip, full id as tooltip | SWB:124-128, 65-67 | "Session" / the id, or "Not started" | 05r:35 | Covered |
| W4 | Tab Profile, everyone | SM:48 | "Profile" | 05r:24 | Covered |
| W5 | Tab Preferences, everyone | SM:49 | "Preferences" | 05r:25 | Covered |
| W6 | Tab Linkx Vigilance, every account except view-only (no permission key) | SM:50, 59 | "Linkx Vigilance" | 05r:26, 05r:119 | Covered |
| W7 | Tab Users, `users:manage` | SM:51 | "Users" | 05r:27, 05r:118 | Covered |
| W8 | Tab Service Accounts, `users:manage` | SM:52 | "Service Accounts" | 05r:28, 05r:118 | Covered |
| W9 | Tab Integration, `users:manage` | SM:54 | "Integration" | 05r:29, 05r:118 | Covered |
| W10 | Caption under each tab label | SM:69-76, SWB:152 | "Review identity, access, and current session details." / "Adjust local workspace behavior and visual motion." / "xVigilance engine health, audit runs and findings." / "Manage analyst accounts, roles, and permissions." / "Control service clients and generated secrets." / "Keep the interface and Service contract notes in view." | 05r:36 names only the footer line | Partial: captions under the tabs not mentioned, texts not quoted |
| W11 | Tabs an account cannot use are hidden, not shown locked (owner rule) | SM:57-67, SWB:61 | – | 05r:118-119 | Covered |
| W12 | Opens on Profile; the tab is kept with the window (restored workspace); a kept tab the account no longer sees falls back to the first | SWB:30, 62, 143-146 | – | 05r:20 | Partial: the fall-back to Profile is not said |
| W13 | Footer line = the open tab's caption | SWB:163-170 | captions of W10 (fallback "Manage workspace settings." unreachable) | 05r:36 | Covered |
| W14 | Refresh: session number again; lists of the admin tabs (refreshSignal) | SWB:88-91, 172 | "Refresh" | 05r:37 | Covered (see code gap G12) |
| W15 | Log out (red): the launcher's sign-out, which asks about running runs; logout() if no workspace frame | SWB:84-86, 173 | "Log out" | 05r:38, 04:78 | Covered |
| W16 | Help (?) in the window header / dock bar opens Help at the tab's section via `data-help-surface="settings/<tab>"`; tooltip | SWB:115; workspace/components/WindowHelpButton.jsx:14-35 | "Help for this window" (aria "Help for <title>") | 02w:36, 02w:68 | Partial: on Integration there is no section, so Help opens at the top of "Your profile" (known gap) |
| W17 | Help button hidden when the account may not read the chapter | WindowHelpButton.jsx:16-17 | – | 02w:36 | Covered |
| W18 | View-only (no `graph:create`): Profile and Preferences only | SM:59, auth/useViewOnly.js:15-18 | – | 05r:16, 05r:26, 05p:14 | Covered |

### Profile

All read-only; nothing is sent to the Service. Data: the signed-in user object (`useAuth().user`), read at sign-in (/api/v1/me; demo answers it at dev/demo/demoService.js:722).

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| P1 | Initial of the display name in the hero | PP:34-35, 81 | first letter, "A" if none | 05r:48 | Covered |
| P2 | Display name, tooltip; falls back to username / client id, then "unknown" | PP:29, 82-83 | tooltip "Display name"; "unknown" | 05r:49 | Partial: "unknown" fallback not said |
| P3 | Username or client id · account type | PP:27-28, 84-90 | tooltips "Username / Client ID", "Account type"; "user" / "service"; "unknown account" / "unknown" | 05r:50 | Covered |
| P4 | Status pill | PP:33, 92 | "Active" / "Locked" / "Inactive", tooltip "Account status" | 05r:51 | Covered |
| P5 | Sign-in pill | PP:93 | "Authenticated" / "No token" | 05r:52, 05r:117 | Covered |
| P6 | Figure Permissions | PP:96 | "Permissions", "of N granted" | 05r:58 | Covered |
| P7 | Figure Roles | PP:97 | "Roles", note = role names or "none assigned" | 05r:59 | Partial: "none assigned" not said |
| P8 | Figure Areas | PP:98 | "Areas", "of N with access" | 05r:60 | Covered |
| P9 | Figure Domain pillar (active domain, else account's, else bank) | PP:99 | "Domain pillar", "active domain" | 05r:61 | Covered (see G13) |
| P10 | Block Account | PP:103 | "Account" / "Contact and regional details of the signed-in actor." | 05r:63-65 | Covered |
| P11 | Email, Locale, Time zone; empty = Not provided; time zone falls back to this computer's | PP:30-32, 69-73, 105-110 | "Email", "Locale", "Time zone", "Not provided" | 05r:65, 05r:114 | Covered |
| P12 | Permissions card starts folded, every time | PP:25-26 | – | 05r:69 | Covered |
| P13 | Fold/unfold arrow | PP:117-127 | aria "Expand permissions" / "Collapse permissions", tooltip "Expand" / "Collapse"; heading "Permissions" | 05r:75, 05r:78 | Covered |
| P14 | Folded summary sentence | PP:64-68, 139 | "Full access to N areas, partial access to N areas, no access to N areas." / "No permissions to show." | 05r:69 | Partial: "No permissions to show." not said |
| P15 | Folded list of areas with n/m and tooltip | PP:140-148 | "<Area> n/m", tooltip "<Area>: full access" etc. | 05r:69 | Covered |
| P16 | Legend (open only) | PP:130-135 | "Granted" / "Not granted" | 05r:76 | Covered |
| P17 | Area rows: icon, title (tooltip "Full access" / "Partial access" / "No access"), actions ticked or struck through, count n/m | PP:151-178, styles/features/settings.css:618-641 | – | 05r:76, 05r:96 | Covered |
| P18 | Permission tooltip | PP:167 | "graph:create · granted" / "… · not granted" | 05r:77 | Covered |
| P19 | The 11 areas (Session … Auth) | auth/permissions.js:8-18 | as listed | 05r:82-94 | Covered |
| P20 | Granted permissions outside the catalog under an area of their scope | PP:47-54 | e.g. "Evidence" | 05r:96 | Covered |
| P21 | Not refreshed by Refresh; a change shows after signing in again | SWB:88-91 | – | 05r:12, 05r:108 | Covered |

### Preferences

No control is gated or greyed (personal settings, owner rule). Storage per control in the Storage column of the code gaps.

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| R1 | Hero | PrefP:125-134 | "Preferences" / "Workspace behaviour" / "Local workspace behavior and visual preferences, kept in this browser." | 05p:10 | Covered |
| R2 | Figure Enabled | PrefP:136 | "Enabled", "of N options" (5, or 4 without a workspace) | 05p:27 | Covered |
| R3 | Figure Theme | PrefP:137 | "Theme", note "active theme" | 05p:28 | Covered |
| R4 | Figure Scheme | PrefP:138 | "Dark" / "Light" / "Custom", note "colour scheme" | 05p:29 | Partial: "Custom" (unknown theme) not said |
| R5 | Figure Kept in | PrefP:139 | "Kept in" "This browser", note "inactivity times: with your account" | 05p:30 | Covered (see G11) |
| R6 | Dock windows as tabs (only inside a workspace); per user, localStorage `linkx.windowLayout.v1` (20 users); default On | PrefP:96-102, 113; workspace/lib/windowLayout.js:9-43 | "Dock windows as tabs" / "Windows open as tabs side by side in the workspace. Off: floating windows you can move and resize. The launcher’s Dock / Float button changes it too." | 05p:38, 02w:27, 02w:58 | Covered |
| R7 | Remember window layout; localStorage `linkx_settings_remember_layout` (browser-wide); default On; Off forgets every kept copy in this browser (all accounts) and this tab's copy | PrefP:91, 104-106, 114; workspace/lib/workspaceCopy.js:19-24, 249-251, 317-322 | "Remember window layout" / "Offer to restore your windows after a reload or sign-in. Kept in this browser for 7 days, without passwords, files or graph contents." | 05p:39, 05p:46, 02w:184, 21:22 | Partial: the switch and the forgetting act for every account on this browser; manual says only "the workspace already kept" |
| R8 | Enable notifications; localStorage `linkx_settings_enable_notifications` (browser-wide); default On; read at each notice | PrefP:92, 108-110, 115; shared/notifications/NotificationContext.jsx:16-23 | "Enable notifications" / "Show routine notices, such as done, saved or linked. Warnings and errors always show." | 05p:40 | Covered |
| R9 | Enable background animations; `linkx_enable_background_animations` (browser-wide); default Off | PrefP:116; utils/backgroundAnimations.js:3-17 | "Enable background animations" / "Animate the workspace background and the Source window’s data path." | 05p:41 | Covered |
| R10 | Enable glass blur effects; `linkx_enable_glass_effects` (browser-wide); default Off | PrefP:117; utils/glassEffects.js:4-28 | "Enable glass blur effects" / "Blur what lies behind translucent panels." | 05p:42 | Covered |
| R11 | Option card state word | features/settings/components/SettingsPage.jsx:148 | "On" / "Off" | 05p:34 | Covered |
| R12 | A switch applies at once, no Save | PrefP:98-117 | – | 05p:34 | Covered |
| R13 | Inactivity block (shown when a policy and an owner exist: always in practice) | PrefP:46-50, 147 | "Inactivity" / "When the workspace warns, locks and signs you out while you are away. Your own times, up to your organisation’s." | 05p:52, 04:13 | Covered |
| R14 | Warn after (min 0, max = policy) | PrefP:22, 57-66 | "Warn after", aria "Warn after (min)" | 05p:56 | Partial: what 0 does (no warning / warning at once) not said |
| R15 | Lock after (min 1) | PrefP:23 | "Lock after" | 05p:57 | Covered |
| R16 | Sign out after (min 1) | PrefP:24 | "Sign out after" | 05p:58 | Covered |
| R17 | Unit and limit hint | PrefP:68, 70 | "min" / "At most N min" | 05p:52 | Covered |
| R18 | Commit on blur or Enter; above the limit → the limit, below → the smallest; blank or not a number → the smallest | PrefP:37-45, 65-66 | – | 05p:64, 05p:66, 03:100 | Partial: blank/non-number becoming the smallest (Warn after → 0) not said |
| R19 | Times kept in order (warning < lock ≤ sign-out) | PI:54-64, shared/session/idlePolicy.js:13-24 | – | 05p:66 | Covered |
| R20 | Use the organisation’s (only with own times; no confirmation) → PUT with all nulls | PrefP:50 | "Use the organisation’s" | 05p:68, 05p:139 | Covered |
| R21 | Saved at once: local copy `linkx.idle.personal.v1` per owner (20), then `PUT /api/v1/me/idle-preferences` {idle_warning_ms, idle_lock_ms, max_idle_timeout_ms} (null clears); read at sign-in with GET; shared auto-login account: browser only | PI:15-50, 107-144; app/SessionLifecycle.jsx:55-64 | – | 05p:70, 05p:10 | Covered |
| R22 | Refusal notice (warning) | PrefP:33; PI:121-126 | title "Times not saved"; "That is longer than your organisation allows: at most N minutes." / "That is longer than your organisation allows." / the Service's detail or message / "Your times could not be saved. Try again." | 05p:70 (paraphrase) | Partial: notice title and texts not in 19-messages or 05p |
| R23 | Help at this tab | SWB:115 | – | 02w:36 | Covered |

### Theme Studio

Shown at the foot of Preferences for every account; no permission. Storage: localStorage `linkx_theme_mode` and `linkx_theme_overrides_by_theme` ({themeId: {"--var": value}}), browser-wide (not per user), migrated once from `linkx_theme_custom_overrides`; saved 300 ms after a change and on pagehide (shared/theme/ThemeContext.jsx:123-169; shared/theme/themeRegistry.js:21-38). Calls no Service route. 47 categories, 3,062 tokens; every category sits in one of the four menus (no "Other" menu today).

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| T1 | Header | TS:298-302 | "Theme Studio" / "Restyle the app to your taste. Every change shows at once and is kept in this browser." | 05p:74 | Covered |
| T2 | Change count | TS:304-306 | "N change" / "N changes" / "No changes yet" | 05p:113 | Covered |
| T3 | Notice line (3.5 s, red when bad) | TS:208-211, 309 | see T21-T23 | 05p:127, 05p:129, 05p:140 | Covered |
| T4 | Start from a theme: 8 theme pills (radio) | TS:311-321; shared/theme/ThemePicker.jsx:14-29 | "Start from a theme" / "Your changes are kept per theme, so each one can be tuned on its own."; NBE Daylight, Deep Space, Emerald Dark, Cyberpunk Neon, Solarized Dark, Daylight Clean, Solarized Light, NBE Darknight | 05p:78-93 | Covered |
| T5 | Theme and changes kept in this browser for everyone | ThemeContext.jsx:126, 154-156 | – | 05p:131 | Covered |
| T6 | NBE Daylight's sealed notice values (removed from changes) | ThemeContext.jsx:19-47 | – | 05p:95 | Covered |
| T7 | Customise step | TS:323-328 | "Change what you like" / "Choose a part of the app from the menus, search by name, or point at it on screen." | 05p:99 | Covered |
| T8 | Search box and its clear button | TS:332-347 | aria "Search all settings", placeholder "Search everything: border, hover, footer, tab…", clear aria "Clear search" | 05p:102 | Partial: clear (×) not mentioned |
| T9 | Search results and empty result | TS:274-283, 461-477 | crumb "Search", "Results for “x”", "N settings in M parts of the app."; section link tooltip "Open this section"; "Nothing is called “x”." / "Try a shorter word (border, text, hover), or use Pick on screen and click the part itself." | 05p:102 | Partial: empty-result texts and the "Open this section" link not mentioned |
| T10 | Show more (40 at a time) | TS:88, 285-289 | "Show more (N left)" | 05p:102 | Covered |
| T11 | Pick on screen toggle | TS:348-357 | "Pick on screen" / "Picking… click to stop", tooltip "Click any part of the app to see and change its colours" | 05p:103 | Covered |
| T12 | Picker overlay (shared/theme/VisualElementPicker.jsx) | VisualElementPicker.jsx:146, 317-322, 433-443, 520-576 | "Hover & click any element • Hold Ctrl to click normally (open tabs, pages, menus) • ESC to exit"; "Ctrl held: clicks work as usual — release to pick again"; "Click to inspect CSS variables"; "Picked element"; "No CSS variables found on this element." / "This element might use inherited styles. Try clicking a parent or child element instead."; "It has no colours of its own: it shows what is around it."; "Around it"; reset tooltip "Reset to theme default" | 05p:103, 05p:111 | Partial: Escape to stop, the picked-element panel, its reset and empty texts not described |
| T13 | Four area menus; one open at a time; Escape / outside click closes; dot or match badge | TS:157-168, 361-410; lib/themeStudioModel.js:7-32 | "Workspace" ("The page behind the windows and the bars around it."), "Windows" ("The floating windows and what each one shows."), "Settings window" ("This window, part by part."), "Notices & tooltips" ("What appears over everything else."); dot tooltip "Has changes of yours" | 05p:101 | Partial: change dots and search badges not mentioned |
| T14 | Parts in each menu (tooltip = part description; dot "N changed"; dim when no match) | TS:385-406; themeStudioModel.js:41-45 | e.g. "Background & Central Workspace" | 05p:101 | Covered |
| T15 | Your changes view | TS:412-422, 459-477 | "Your changes" + count, tooltip "Everything you changed in this theme"; crumb "Overview"; "Everything you changed in this theme, wherever it is."; empty "Nothing changed yet." / "Choose a part of the app from the menus above, or use Pick on screen and click what you want to restyle." | 05p:113 | Partial: empty texts not quoted |
| T16 | Part card: crumb, title, description, counts, Reset this part (no confirmation) | TS:426-440 | "N settings · M changed", "Reset this part" | 05p:109 | Covered (see G3) |
| T17 | Groups in a part (more than 16 tokens), closed until clicked | TS:224-226, 441-455; themeStudioModel.js:62-120 | group name, "N changed", count | 05p:101 | Covered |
| T18 | Token row: name + CSS key; colour (swatch, α 0-100 %, text), range 0-1 (slider + text), text (angle etc.) | TS:9-63, 92-131 | placeholders "#hex, rgba(...), or linear-gradient(...)", "0.0 — 1.0", "e.g. 180deg, 45deg"; label "α" | 05p:108 | Covered (see G4) |
| T19 | Per-setting reset, shown once changed | TS:132-136 | tooltip "Back to the theme's value", aria "Reset <name>" | 05p:109 | Covered |
| T20 | Keep or share step | TS:487-493 | "Keep or share it" / "Copy your changes as text to keep them safe or pass them on; import to bring them back." | 05p:117 | Covered |
| T21 | Copy configuration (greyed with no changes, no tooltip) | TS:230-234, 496 | "Copy configuration"; "Theme configuration copied to the clipboard." | 05p:121, 05p:127, 05p:141 | Covered (see G1, G18) |
| T22 | Import… → textarea → Apply (greyed while empty); replaces this theme's changes and may switch theme | TS:236-245, 497, 509-521; ThemeContext.jsx:106-119 | "Import…"; aria "Theme configuration JSON"; placeholder "Paste a copied configuration, e.g. {"theme": "nbe-daylight", "customOverrides": {"--app-bg": "#F4F7FA"}}"; "Apply"; "Theme configuration imported." / "That is not a theme configuration: check the JSON and try again." | 05p:122, 05p:129, 05p:140 | Partial: that Import replaces the current changes and switches to the pasted theme is not said (see G2) |
| T23 | Reset all changes (greyed with no changes) → inline confirmation | TS:247-251, 499-507 | "Reset all changes"; "Remove all N changes?" "Yes, reset" / "Keep them"; "All changes removed: the theme is back to its own values." | 05p:123, 05p:141 | Partial: the done notice not quoted |
| T24 | Every change shows at once, kept on its own (no Save) | ThemeContext.jsx:133-161 | – | 05p:74 | Covered |

### Integration

| # | What | Where (file:line) | Text | Manual | Status |
| --- | --- | --- | --- | --- | --- |
| I1 | Tab shown only with `users:manage` (hidden otherwise) | SM:54 | "Integration" | 05r:29, 05r:118 | Covered |
| I2 | Hero | IP:16-25 | "Integration" / "Service contract" / "Notes for service contract boundaries and frontend tokens." | – | Missing |
| I3 | Note Auth token | IP:6 | "Auth token" — "Kept in the page’s memory only, never in browser storage; open tabs share it" | – | Missing |
| I4 | Note Linkx session | IP:7 | "Linkx session" — "Stored separately as session" | – | Missing |
| I5 | Note Socket auth | IP:8 | "Socket auth" — "io(API_URL, auth token)" | – | Missing |
| I6 | Note Forbidden handling | IP:9 | "Forbidden handling" — "Central auth fetch handles 403 responses" | – | Missing |
| I7 | Reference block and link (new tab) | IP:32-34 | "Reference" / "Service account API details are documented for sibling-service developers." / "Open integration_contract.md" | – | Missing (link broken, G14) |
| I8 | Help on this tab | manualCoverage.js:30-32 | – (opens "Your profile") | – | Missing (known gap) |

### Code gaps

- **G1 Copy says "copied" when nothing was copied.** TS:230-234: `navigator.clipboard?.writeText(json)` is not awaited and its absence is ignored; on a page served without HTTPS (TLS still open, SEC7) `navigator.clipboard` is undefined, yet "Theme configuration copied to the clipboard." shows. Fix: await it; on failure say so (tone bad) and show the JSON in a read-only box to copy by hand.
- **G2 Import: no check, no confirmation.** ThemeContext.jsx:106-119, TS:236-245. Any JSON object passes (`{}` → "Theme configuration imported." with nothing changed; `null` fails only by a caught TypeError). It replaces every change of the target theme and switches theme without asking. Keys are not checked against the known tokens; values are not checked (a pasted `url(https://…)` in a background token would make the browser fetch an outside address). Fix: accept only `{theme?, customOverrides}`, keep keys from THEME_COMPONENT_CATEGORIES, refuse `url(`/`expression(`, ask "Replace your N changes in <theme>?" when there are some, and name the theme switched to.
- **G3 "Reset this part" without confirmation or undo.** TS:437 removes every change of a part at once. Fix: the same inline confirmation as Reset all (TS:499-507), or an Undo in the notice.
- **G4 Free-text values not validated.** TS:58 (colour text), 113-117 (range text), 121-128 (text tokens): anything typed is applied and stored; a typo blanks a colour with no message; range text is not clamped to 0-1. Fix: `CSS.supports` check before applying, mark the field invalid, do not store an invalid value.
- **G5 Browser-wide, not per user.** Theme (`linkx_theme_mode`, `linkx_theme_overrides_by_theme`), `linkx_settings_enable_notifications`, `linkx_enable_background_animations`, `linkx_enable_glass_effects`, `linkx_settings_remember_layout` are shared by every account on the browser, while Dock (`linkx.windowLayout.v1`) and inactivity (`linkx.idle.personal.v1`) are per user. Nothing sensitive in them. The manual says so only for the theme (05p:131); 05p:10 calls them "choices that are yours alone". Fix: key them by `workspaceOwnerKey` like windowLayout.js, or say it in 05p (owner's call).
- **G6 Remember window layout Off forgets every account's copy, without asking.** workspaceCopy.js:317-322 (`writeAll({})` and the tab copy), triggered by PrefP:104-106. Fix: confirm "Forget the workspace kept in this browser?" and, once per user (G5), forget only this account's copy.
- **G7 Inactivity save: no busy state, raw refusal text.** PrefP:31-34, PI:121-126: while the PUT runs nothing shows; a refusal other than `above_policy` shows the Service's `detail`/`message` verbatim (e.g. "forbidden"). Fix: map known codes (`above_policy`, `invalid_field`, `not_available`) to sentences, generic text otherwise; disable the three fields while saving.
- **G8 Blank or non-number becomes the smallest.** PrefP:42 (`parseInt(raw) || min`): clearing Warn after saves 0, Lock/Sign out save 1 minute. Fix: blank = put the value back (no save), or clear that one field to the organisation's (null).
- **G9 "Use the organisation’s" without confirmation.** PrefP:50 discards all three own times at once. Low risk (retype); an Undo in a notice would do.
- **G10 Greyed without a reason.** TS:496 "Copy configuration", TS:506 "Reset all changes", TS:519 "Apply": disabled with no tooltip. Fix: `title` "No changes in this theme yet" / "Paste a configuration first".
- **G11 "Kept in" note wrong for the shared account.** PrefP:139 says "inactivity times: with your account"; for the auto-login account they stay in this browser (PI:7-10, SessionLifecycle.jsx:61-64). Fix: pass the auth method and say "inactivity times: this browser".
- **G12 Refresh reads the session differently from the first read.** SWB:65 uses metadata → `mainSessionId` → localStorage/sessionStorage `session`; SWB:89 skips `mainSessionId`. localStorage `session` (written by services/sessionApi.js:84) is browser-wide, so after Refresh the chip can show another tab's or account's main session. Fix: same order as :65.
- **G13 Domain pillar falls back to "bank".** PP:99: with no active domain and none on the account, the figure says the bank domain. Fix: show "Not known".
- **G14 Integration link is broken.** IP:33 links `docs/integration_contract.md`; no such file exists in the repo or in public/ (checked with find), so it opens the app fallback or a 404 in a new tab. Fix: ship the document under public/ or drop the link; write the Integration section (I2-I8) and remove `settings/integration` from MANUAL_KNOWN_GAPS.
- **G15 Integration notes are developer shorthand.** IP:5-10 ("io(API_URL, auth token)", "Stored separately as session"). Suggest plain words when the chapter is written; "session" there is the localStorage key of G12.
- **G16 Spelling.** "behavior" in SM:71 and PrefP:128 vs "behaviour" in PrefP:127 and the manual. Fix: one spelling.
- **G17 Demo Service, idle preferences.** dev/demo/demoService.js:698-702 answers GET with nulls and keeps nothing: a time saved in the demo is wiped at the next sign-in sync; PUT never refuses `above_policy`, so G7/R22 cannot be shown in the demo; its `policy` (13/15/30 min) differs from `/auth/session-policy` (dev/demo/demoConfigService.js:690, 725-734). Fix: keep values per actor in demo state; refuse above the session policy with `400 {code: "above_policy", field, max}`.
- **Demo routes, otherwise:** every route part A calls is answered: `GET/PUT /api/v1/me/idle-preferences` (demoService.js:698), `GET /auth/session-policy` (demoConfigService.js:725), `GET /api/v1/me` (demoService.js:722). Profile, Theme Studio and Integration call no route of their own. No missing route.
- **Checked and fine:** no part-A control is shown to an account that cannot use it (Users/Service Accounts/Integration hidden without `users:manage`; Vigilance hidden for view-only); no personal setting is gated; no token or password is written to browser storage by these panels; Reset all has a confirmation; unsaved inactivity typing is committed on blur (switching tab blurs first).

### Service questions

1. **B-55 answer shape.** Does `GET/PUT /api/v1/me/idle-preferences` return the policy beside the user's values (the demo sends `policy`)? If so, may the frontend take the ceiling from it rather than from `/auth/session-policy`? And which code does it give for times out of order (warning at or after the lock) or below its minimum (`invalid_field`?), so G7 can word them.
2. **Account details on /api/v1/me.** Does the Service return `email`, `locale` (or `preferred_language`), `time_zone` and `is_locked` for users? Profile shows "Not provided" for each when absent (PP:30-33).
3. **Integration contract.** Is there a Service-published integration contract (URL or file) that Settings ▸ Integration should link to instead of the missing `docs/integration_contract.md`?
4. **Only if the owner wants preferences per account (G5):** could the Service keep a small per-user preferences record (theme id and overrides, the four switches), like B-55? Not to be sent before the owner decides.

## B. Users

Status of this sheet: **inventory (2026-12-25), part B: Settings ▸ Users (`users:manage`)**, code against manual chapters 15, 14, 17b, 19, 21, 22 (and 05, 16 where they mention users). Read-only; nothing in the project was changed.

Code read: `src/features/settings/components/panels/UsersPanel.jsx` (UP), `src/features/settings/components/UserGrantsEditor.jsx` (GE), `src/features/settings/components/UserDomainsPopup.jsx` (DP), `src/features/settings/lib/{userGrants,userDomains,userRules,settingsModel}.js`, `src/auth/permissions.js`, `src/services/apiErrors.js` (user codes), `src/utils/inputSecurity.js`, `src/features/settings/components/SettingsPage.jsx` (SettingsPopup), `src/dev/demo/demoService.js`, `demoData.js`, `demoRules.json`. Note: `UserGrantsEditor.jsx` and `UserDomainsPopup.jsx` live in `components/`, not `components/panels/`.

Manual references are chapter:line (15 = `manual/chapters/15-users.md`, 19 = `19-messages.md`, 21 = `21-reference.md`, 14 = `14-team-work.md`, 17b = `17b-configuration-admin.md`, 05 = `05-profile.md`).

### Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| A. Entry and page | 12 | 7 | 2 | 3 | 0 |
| B. Existing users popup (the list) | 16 | 9 | 1 | 6 | 0 |
| C. Card actions | 8 | 4 | 3 | 1 | 0 |
| D. Create user / Modify User: account step | 14 | 10 | 3 | 1 | 0 |
| E. Access level step | 13 | 8 | 3 | 1 | 1 |
| F. Footer, save and outcome | 11 | 6 | 1 | 4 | 0 |
| G. Privileges popup and privileges by hand (B-57) | 23 | 15 | 7 | 1 | 0 |
| H. Domain access popup (C10 / B-45) | 14 | 10 | 1 | 3 | 0 |
| I. Self limits, superuser vs admin | 8 | 6 | 0 | 2 | 0 |
| J. Service refusal texts (getUserAdminErrorMessage) | 27 | 17 | 1 | 9 | 0 |
| K. Built but switched off (not shown) | 2 | 2 | 0 | 0 | 0 |
| **Total** | **148** | **94** | **22** | **31** | **1** |

What does **not** exist in the visible UI: deleting an account, unlocking a locked account, a separate "reset password" action (a new password is set in Modify User), paging or sorting of the list, bulk actions. Delete, Discard, Save changes and the per-user privilege matrix are built but switched off (part K).

### A. Entry and page

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| A1 | Users tab in Settings, only with `users:manage` (hidden otherwise; also hidden for view-only) | settingsModel.js:51, :59-67 | "Users"; description "Manage analyst accounts, roles, and permissions." | 15:15, 05:27, 05:118 | Covered |
| A2 | Page when reached without `users:manage` (e.g. privilege lost while the window was open) | UsersPanel.jsx:819-829 | "Users" / "Access restricted" / "You need users:manage to open this tab." / pill "Locked" | — | Missing |
| A3 | Page head | UsersPanel.jsx:838 | "Users" / "Application users" / "Manage application users and their permissions." | 15:26-28 (figures and actions only) | Partial (title and line not named) |
| A4 | Figure Users | UsersPanel.jsx:840 | "Users" · "accounts in total" | 15:32 | Covered |
| A5 | Figure Active | UsersPanel.jsx:841 | "Active" · "can sign in" | 15:33 | Covered |
| A6 | Figure Inactive | UsersPanel.jsx:842 | "Inactive" · "switched off" | 15:34 | Covered |
| A7 | Figure Locked, red when >0; note counts superusers | UsersPanel.jsx:843 | "Locked" · "N superuser(s)" | 15:35 | Covered |
| A8 | Page error line (shown when no popup is open; load failure) | UsersPanel.jsx:846, :434 | raw `err.message` or "Failed to load users." | — | Missing |
| A9 | Launch card Create user | UsersPanel.jsx:849-857 | "Create user" / "Create a new analyst account and assign access." | 15:37 | Covered |
| A10 | Launch card Existing users (toggles the popup; closes Create) | UsersPanel.jsx:858-866, :528-536 | "Existing users" / "Review, search, update, or remove current user accounts." | 15:38 | Partial (card says "remove": no removal exists, see Code gaps) |
| A11 | Reload of list and rules on Settings ▸ Refresh (refreshSignal) | UsersPanel.jsx:396, :442; SettingsWindowBody.jsx:172 | "Refresh" | 15:221-222 | Covered |
| A12 | Loads at open: `GET /auth/admin/users`, `GET /auth/admin/user-rules`, `GET /auth/admin/permissions` (catalog) | UsersPanel.jsx:384, :425; permissions.js:81 | — | — | Missing (manual never says the levels and privileges come from the Service at open; only 15:62, 15:72) |

### B. Existing users popup (the list)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| B1 | Popup title and count | UsersPanel.jsx:1160-1161 | "Existing users" · "N account(s)" | 15:44 | Covered |
| B2 | Popup foot hint | UsersPanel.jsx:1162 | "Every account in this workspace." / "Showing N of M." | 15:44 | Covered |
| B3 | Search field (160 chars max; username, display name, roles, privileges, active/inactive/locked) | UsersPanel.jsx:1170-1183, :768-789 | label "Search"; placeholder "Name, role or permission" | 15:44 | Covered |
| B4 | Status filter pills | UsersPanel.jsx:77, :1184-1188 | "All" "Active" "Inactive" "Locked" | 15:44 | Covered |
| B5 | Loading (only when list empty) | UsersPanel.jsx:1250-1251 | "Loading users…" | — | Missing |
| B6 | Empty states | UsersPanel.jsx:1253 | "No users to show." / "No matching users." | — | Missing |
| B7 | Error inside popup | UsersPanel.jsx:1169 | same text as A-8 | — | Missing |
| B8 | Paging / sorting / column headers | — | none: every account in one list, Service order; own account put first when the Service omits it (:427-429) | — | Missing (manual does not say the list is unpaged or that the own account is added) |
| B9 | Card: initial + username | UsersPanel.jsx:1203-1205 | first letter, username | 15:48 | Covered |
| B10 | Card: display name · roles | UsersPanel.jsx:1206 | "<display> · <roles>" or "no role" | 15:49 | Partial ("no role" not mentioned; shows raw role keys, not level labels) |
| B11 | Card: modified badge | UsersPanel.jsx:1208 | "modified" (title "This user has unsaved changes") | — | Missing (practically unreachable, see Code gaps) |
| B12 | Card: Locked mark | UsersPanel.jsx:1209 | "Locked" | 15:50 | Covered |
| B13 | Card: privileges held | UsersPanel.jsx:1210 | "N of M" (title "Privileges granted") | 15:51 | Covered |
| B14 | Card: privileges by hand | UsersPanel.jsx:1211 | "+ x · − y" (title "By hand: …") | 15:52 | Covered |
| B15 | Card: drift (B-56) | UsersPanel.jsx:1212-1220 | "N not from its level"; title "Holds without its role or a grant: …. Lacks what its role gives: …" | 15:53 | Covered |
| B16 | Card: inactive cards dimmed | UsersPanel.jsx:1202 | class is-off | — | Missing |

### C. Card actions

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| C1 | Domains button (only when the Service lists `domains` on the account; not for outranking accounts) | UsersPanel.jsx:1227-1231 | "N domain(s)" / "All domains"; title "Domain access: …"; aria "Domain access of <u>" | 15:54, 15:171 | Partial (manual does not say it is absent when the Service sends no domains) |
| C2 | Domains as plain text for an account above the actor | UsersPanel.jsx:1222-1226 | same text, not clickable | 15:58 | Covered |
| C3 | Edit pencil (hidden for an account above the actor) | UsersPanel.jsx:1235-1239 | tooltip "Edit"; aria "Edit <u>" | 15:55, 15:109, 15:223 | Covered |
| C4 | Active switch, saved at once: `PATCH /auth/admin/users/:id` {display_name, roles, is_active} | UsersPanel.jsx:1240-1243, :599-621 | "Active"/"Inactive"; titles "Active: switch off to deactivate" / "Inactive: switch on to activate" | 15:56, 15:127-129 | Covered |
| C5 | Switch on own card: shown, aria-disabled, refused with a notice | UsersPanel.jsx:1240-1241, :596-603 | title "You cannot deactivate yourself."; notice **Not allowed**: "You cannot deactivate your own account. Ask another administrator to do it." | 15:195, 19:1149 | Partial (notice title "Not allowed" and the hover text not named) |
| C6 | Notice after switching | UsersPanel.jsx:612 | **User activated** "<u> can sign in again." / **User deactivated** "<u> can no longer sign in." | 15:129 | Covered |
| C7 | Notice when switching fails | UsersPanel.jsx:617 | **User not updated** + Service reason (fallback "The user could not be updated.") | — | Missing (title and fallback not in 15 or 19) |
| C8 | Pencil and switch hidden for accounts holding superuser/admin/manager the actor cannot assign | UsersPanel.jsx:404, :1235 | — | 15:58, 15:223 | Partial (manual names admin only; a **Manager** account is also locked when the Service does not let you assign Manager) |

### D. Create user / Modify User: account step

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| D1 | Popup title and subtitle | UsersPanel.jsx:1031-1032 | "Create user" · "Step N of 2"; "Modify User" · "<u> · step N of 2" | 15:80, 15:109 | Covered |
| D2 | Popup foot hints per step | UsersPanel.jsx:88-97, :1033 | "Who the account is for and how it signs in." / "The level is the account’s role, and the role sets its privileges. Open Privileges to see them." / (grants on) "… Under Privileges, some can be added or taken away by hand." / modify: "What the account is called and whether it may sign in." "The account’s level: its role, which sets its privileges." / busy "Creating the account…" "Updating the account…" | — | Missing |
| D3 | Step headers (1 Account, 2 Access level, 3 Privileges opens a popup) with ✓ and summaries | UsersPanel.jsx:885-889, :1069-1083 | "Account", "Access level", "Privileges"; summary "<u> · <display> · active\|switched off", "<Level>", "N of M · + x" | 15:86-88 | Partial (summaries beside done steps not described) |
| D4 | Step reset buttons | UsersPanel.jsx:88-89, :891-902, :1084-1088 | tooltip "Clear the account fields" / "Back to the level it started with" | 15:95 | Partial (in Modify the first one restores the saved account, not "clear"; level reset greyed for own account without a reason) |
| D5 | Username field (create only; 3–120; a-z A-Z 0-9 _ . @ -; other characters dropped as typed) | UsersPanel.jsx:908-915; inputSecurity.js:3, :56-62 | label "Username"; placeholder "e.g. a.kebede"; hint "At least 3 characters. It cannot be changed later." | 15:81, 15:99, 21:161 | Covered |
| D6 | Username locked in Modify | UsersPanel.jsx:911-913, :945 | hint "Usernames cannot be changed."; mark "Cannot be changed." | 15:110 | Covered |
| D7 | Display name (optional, ≤120) | UsersPanel.jsx:916-923 | placeholder "e.g. Abebe Kebede"; hint "Optional. Shown in the workspace instead of the username." | 15:82, 15:100 | Covered |
| D8 | Password / New password (≥8; spaces and control characters removed as typed; ≤256) | UsersPanel.jsx:924-932 | "Password" hint "At least 8 characters, without spaces."; "New password" hint "Leave empty to keep the current password." | 15:83, 15:101, 15:111 | Partial (spaces vanish while typing; 256 max not stated) |
| D9 | Confirm password (never sent) | UsersPanel.jsx:933-940, :354-356 | hint "The same password again, to catch a slip." / "Only when setting a new password."; errors "Type the password again." "The passwords do not match." | 15:84, 15:102 | Covered |
| D10 | Field state mark and texts | UsersPanel.jsx:944-958 | titles "Looks good." "Optional." "Required." "Cannot be changed."; error beside name | 15:95 | Covered |
| D11 | Field errors | inputSecurity.js:58-82 | "Username is required." "Username must be at least 3 characters." "Display name contains unsupported characters." "Password is required." "Password must be at least 8 characters." | 15:97-102 | Covered |
| D12 | Active switch | UsersPanel.jsx:963-969 | "Active"; "Can sign in once created." / "Created switched off." / "Can sign in." / "Cannot sign in." | 15:85, 15:112 | Covered |
| D13 | Active switch on own account (Modify): aria-disabled, refused with notice | UsersPanel.jsx:963-966 | title "You cannot deactivate yourself." | 15:195 | Covered |
| D14 | Next (stops on step 1 with errors on fields) | UsersPanel.jsx:1043-1045, :514-526 | "Next" | 15:86 | Covered |

### E. Access level step

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| E1 | Level choices, only those the actor may assign (Service `roles.assignable`; fallback: all five with `superuser:manage`, else Analyst + Viewer); the current level of a modified account always shown | UsersPanel.jsx:364-366, :972-1002 | radiogroup "Access level" | 15:62, 15:72 | Covered |
| E2 | Viewer description | UsersPanel.jsx:50 | "Reads graphs and reports; changes nothing." | 15:66 says "Reads System reports, Service evidence and their graphs; changes and exports nothing." | **CONFLICT** |
| E3 | Analyst description | UsersPanel.jsx:51 | "Connects sources, runs analyses, builds graphs and evidence." | 15:67 | Covered |
| E4 | Manager description | UsersPanel.jsx:52 | "Defined by the Service; its privileges show once chosen." | 15:68, 14:14 | Covered |
| E5 | Admin description | UsersPanel.jsx:53 | "Everything an analyst does, plus configuration and user management." | 15:69 | Covered |
| E6 | Superuser description | UsersPanel.jsx:54 | "Every privilege, including the service-level ones." | 15:70 | Covered |
| E7 | Count beside each level (tooltip lists the privileges) | UsersPanel.jsx:997 | "N privileges" / "Current" / "Locked" | 15:62 | Partial ("Current" and "Locked" not described) |
| E8 | Current level the actor cannot assign (Modify), locked | UsersPanel.jsx:981, :989, :995 | note "Needs superuser:manage to assign."; title "Assigning this level needs the superuser:manage permission." | 15:20, 15:203 | Partial (text not quoted) |
| E9 | Own level fixed (Modify self) | UsersPanel.jsx:978, :981, :995 | title "You cannot change your own access level."; note "Not your level." | 15:196 | Partial ("Not your level." not quoted) |
| E10 | Default level for a new account | UsersPanel.jsx:98, :366 | Analyst (or the first assignable) | 15:72 | Covered |
| E11 | Keep or drop privileges by hand on a level change | UsersPanel.jsx:1003-1023 | legend "Privileges by hand: <summary>"; "The level changes. Keep these additions and removals on top of the new level, or drop them?"; "Keep them" "What the new level already gives, or does not give, falls away."; "Drop them" "The account gets exactly what the new level gives." | 15:118-124 | Covered |
| E12 | Update refused until chosen | UsersPanel.jsx:669 | "The level changes and the account has privileges by hand: choose to keep or drop them (Access level)." | 15:125 | Covered |
| E13 | Roles that are not levels kept on save; new level replaces the old one | UsersPanel.jsx:646-651 | — | — | Missing |

### F. Footer, save and outcome

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| F1 | Back | UsersPanel.jsx:1038 | "Back" | — | Missing |
| F2 | Cancel (Modify only; back to Existing users) | UsersPanel.jsx:1042, :465-482 | "Cancel" | 15:114 | Covered |
| F3 | Create user (step 2): `POST /auth/admin/users` {username, password, display_name, roles, is_active, grants?} | UsersPanel.jsx:1048-1050, :720-766 | "Create user" / "Creating…" | 15:89 | Covered |
| F4 | Update user (any step): `PATCH /auth/admin/users/:id` {display_name, roles, is_active, password?, grants?, on_role_change?} | UsersPanel.jsx:1046-1047, :680-719 | "Update user" / "Updating…" | 15:114 | Covered |
| F5 | Role missing error | UsersPanel.jsx:737, :745 | "At least one allowed role is required." | 15:103 | Covered |
| F6 | Created notice | UsersPanel.jsx:757 | **User created** "<u> was created." | 15:91 | Covered |
| F7 | Updated notice | UsersPanel.jsx:709 | **User updated** "<u> was updated." | 15:116 | Covered |
| F8 | Create refused notice | UsersPanel.jsx:762 | **User not created** + reason (fallback "The user could not be created.") | — | Missing |
| F9 | Update refused notice | UsersPanel.jsx:715 | **User not updated** + reason (fallback "The user could not be updated.") | — | Missing |
| F10 | × / Esc / click outside closes the form (blocked while saving) | SettingsPage.jsx:177, :189, :197 | title "Close (Esc)" | — | Missing (Modify changes are dropped without asking; Create keeps its draft except Confirm password) |
| F11 | After saving: Create closes the popup; Update (or Cancel) reopens Existing users | UsersPanel.jsx:759, :712, :474 | — | 15:114 | Partial |

### G. Privileges popup and privileges by hand (B-57)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| G1 | Privileges popup | UsersPanel.jsx:1097-1108 | title "Privileges"; subtitle "<u> · <Level>"; button "Done" | 15:88, 15:139 | Covered |
| G2 | Popup hints | UsersPanel.jsx:1101-1103 | "N of M: the role’s, with what is added or taken away by hand." / "Set by the role, with what is added or taken away by hand." / "N of M, given by the role. They cannot be given one by one." / "Set by the role." | — | Missing |
| G3 | Read-only overview by area (incl. "Other") | UsersPanel.jsx:235-289, :1124, :1128 | area names, pills; tooltip = key | 15:141, 21:262 | Covered |
| G4 | No rules from the Service | UsersPanel.jsx:1130 | "The Service has not said which privileges this role gives." | 15:222 | Covered |
| G5 | Grants offered only when user-rules has `grants.enabled: true` | userGrants.js:32-35; UsersPanel.jsx:389 | — | 15:163 | Partial (manual does not say the whole part is absent when the Service allows none) |
| G6 | Sum | UserGrantsEditor.jsx:214-222 | "N from the <Level> level" + "added" − "taken away" = "held" | 15:142 | Covered |
| G7 | Card Added | UserGrantsEditor.jsx:225-232 | "Added for this account"; note "Privileges the <Level> level does not give."; empty "Nothing beyond what the <Level> level gives." | 15:143 | Partial (empty text not quoted) |
| G8 | Card Taken away | UserGrantsEditor.jsx:233-240 | "Taken away from the <Level> level"; note "Privileges the <Level> level gives that this account does not get."; empty "Everything the <Level> level gives is kept." | 15:144 says "Taken away from the level" | Partial (title carries the level name; empty text missing) |
| G9 | Add picker (only privileges allowed by hand, held by the actor, not role-only, not in the role; hidden when none or self) | UserGrantsEditor.jsx:197-207, :231; userGrants.js:110-131 | "Privilege to add…" + "Add" | 15:150, 15:163-167 | Covered |
| G10 | Take-away picker | UserGrantsEditor.jsx:239 | "Privilege to take away…" + "Take away" | 15:155 | Covered |
| G11 | Row: key, words, tag | UserGrantsEditor.jsx:124-131 | "batch:upload" "Batch · upload"; "Recorded" / "New" | 15:157 | Covered |
| G12 | Row: end tag | UserGrantsEditor.jsx:132-136 | "until <date>"; title "Ends at 00:00 UTC on <yyyy-mm-dd>" | 15:152 | Covered |
| G13 | Row: Withdraw / Give back (only when the actor may change it) | UserGrantsEditor.jsx:122, :137-141 | "Withdraw" / "Give back" | 15:157 | Covered |
| G14 | Reason field (new rows) | UserGrantsEditor.jsx:99-115 | "Reason n/300"; placeholder "Why, at least 10 characters" | 15:151 | Covered |
| G15 | Reason of a recorded row | UserGrantsEditor.jsx:90-97 | quote; "No reason recorded."; "by <u> on <date>" | 15:157 | Partial ("No reason recorded." not quoted) |
| G16 | Until date (optional; min tomorrow UTC; max max_days) | UserGrantsEditor.jsx:148-164 | "Until optional" | 15:152, 21:165 | Covered |
| G17 | Requirement warning | UserGrantsEditor.jsx:143-145 | "Needs …, which the account would not hold: without it, this does nothing." | 15:166 | Covered |
| G18 | Footnote | UserGrantsEditor.jsx:243-246 | "Each change needs a reason of 10 to 300 characters and is recorded. An addition may end on a date, at most 90 days ahead; it ends at 00:00 UTC that day." | 15:151-152 | Covered |
| G19 | Own account | UserGrantsEditor.jsx:247 | "You cannot change your own privileges." | 15:165, 15:197 | Covered |
| G20 | Editor greyed until keep/drop chosen | UsersPanel.jsx:1122, :1125 | "The level changes: choose under Access level whether to keep or drop the privileges by hand first." | 15:125 (different text) | Partial |
| G21 | History card (folded; `GET /auth/admin/users/:id/grants/history` when `grants.history`) | UserGrantsEditor.jsx:249-264; UsersPanel.jsx:493-497 | "History" "Every change by hand, newest first."; actions "Added" "Taken away" "Given back" "Withdrawn" "Ended (date reached)" "Dropped on a role change" "Changed"; empty "No changes by hand yet." | 15:145 | Partial (action words and empty text missing) |
| G22 | Grant checks before saving | userGrants.js:144-166 | "<key>: give a reason of at least 10 characters." / "…: the reason is longer than 300 characters." / "…: the end date is not a date." / "…: the end date must be tomorrow (UTC) or later." / "…: the end date is more than 90 days away." | 15:217-219 | Partial (longer-than and not-a-date not listed) |
| G23 | Grants on a new account (sent with POST) | UsersPanel.jsx:730-731 | — | 15:149, 15:153 | Covered |

### H. Domain access popup (C10 / B-45)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| H1 | Popup | UserDomainsPopup.jsx:69-75 | title "Domain access"; subtitle username | 15:171 | Covered |
| H2 | Hint | UserDomainsPopup.jsx:73 | "Applies from the account’s next request. Runs that go on are not stopped." / "Saving…" | 15:185 | Covered |
| H3 | Loads `GET /auth/admin/users/:id/domains` and `GET /domains` | UserDomainsPopup.jsx:22-40 | "Loading the domains…" | — | Missing |
| H4 | Load failure | UserDomainsPopup.jsx:29, :36 | "The Service’s answer could not be read." / reason or "The domains could not be loaded." | — | Missing |
| H5 | Administrators exempt | UserDomainsPopup.jsx:44, :88 | "Administrators always have every domain." | 15:187 | Covered |
| H6 | Not enforced | UserDomainsPopup.jsx:89 | "The Service does not enforce domain access at the moment." | 15:189 | Covered |
| H7 | All domains switch | UserDomainsPopup.jsx:93-101 | "All domains" / "Every domain, and the ones added later." | 15:178, 15:182 | Covered |
| H8 | Domain list head | UserDomainsPopup.jsx:102-105 | "Domains" · "Covered by All domains" / "N of M chosen" | 15:179 | Partial ("Covered by All domains" not quoted) |
| H9 | Domain rows | UserDomainsPopup.jsx:107-126 | domain label; "Inactive: takes no new work" | 15:179, 15:188 | Covered |
| H10 | Empty choice | UserDomainsPopup.jsx:128 | "Choose at least one domain. To block the account, deactivate it." | 15:186, 15:131 | Covered |
| H11 | Scope hint | UserDomainsPopup.jsx:129 | "It limits sessions and runs. Tasks, reports, evidence and alerts of other domains stay visible." | 15:184 | Covered |
| H12 | Cancel / Save domains: `PUT /auth/admin/users/:id/domains` {domains: [..] \| null} | UserDomainsPopup.jsx:55-66, :78-79 | "Cancel"; "Save domains" / "Saving…" (greyed: not ready, exempt, unchanged, none chosen) | 15:180 | Covered |
| H13 | Saved notice | UsersPanel.jsx:1147 | **Domain access saved** "<u>: <domains>." | 15:182 | Covered |
| H14 | Save failure | UserDomainsPopup.jsx:63 | reason or "The domains could not be saved." | — | Missing |

### I. Self limits, superuser vs admin

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| I1 | Cannot deactivate self (card, Modify; also checked in updateUser) | UsersPanel.jsx:600-603, :695-698 | "You cannot deactivate yourself." / notice text | 15:195 | Covered |
| I2 | Cannot change own level | UsersPanel.jsx:978 | "You cannot change your own access level." | 15:196 | Covered |
| I3 | Cannot change own privileges (never sent for self) | UsersPanel.jsx:664; UserGrantsEditor.jsx:247 | "You cannot change your own privileges." | 15:197 | Covered |
| I4 | Admin without `superuser:manage` sees own card without pencil or switch (own role outranks) | UsersPanel.jsx:404, :1235 | — | — | Missing (manual implies an admin can open their own account in Modify User; 15:191-197) |
| I5 | Own password and display name can be changed by a superuser in Modify User | UsersPanel.jsx:688 | — | — | Missing |
| I6 | Superuser: `superuser:manage` unlocks Admin/Superuser (fallback list) and editing admin/superuser accounts | UsersPanel.jsx:365, :404 | — | 15:20, 15:203 | Covered |
| I7 | Superuser: `domains:manage` (Configuration, not here) | — | — | 15:204, 17b:22 | Covered |
| I8 | Service-side self-lockout refusal | apiErrors.js:295 | "That would lock you out of your own account." | 15:220, 19:1148 | Covered |

### J. Service refusal texts (getUserAdminErrorMessage)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| J1 | missing_field | apiErrors.js:280 | "A required field is missing." + detail | — | Missing |
| J2 | unknown_field | apiErrors.js:281 | "The Service does not know a field that was sent." + detail | — | Missing |
| J3 | invalid_field | apiErrors.js:282 | "A field is not accepted." + detail | — | Missing |
| J4 | invalid_username | apiErrors.js:283 | "The username is not accepted: 3 to 120 letters, digits, or . _ @ : -" | 15:211 (19 lacks it) | Partial |
| J5 | password_policy | apiErrors.js:284 | "The password does not meet the Service’s password rules." + detail | 15:212, 19:1142 | Covered |
| J6 | invalid_roles | apiErrors.js:285 | "A selected role is not accepted by the Service." | 19:1143 | Covered |
| J7 | permissions_not_assignable | apiErrors.js:286 | "Privileges come from the role and cannot be given one by one." | 19:1147 | Covered |
| J8 | unknown_permissions | apiErrors.js:287 | "A selected permission is not accepted by the Service." + detail | — | Missing |
| J9 | role_scope_exceeded | apiErrors.js:289 | "Your account cannot give that role." | 15:213, 19:1144 | Covered |
| J10 | cannot_manage_account | apiErrors.js:290 | "Your account cannot change this account." | 15:214, 19:1145 | Covered |
| J11 | cannot_grant_permissions | apiErrors.js:291 | "Your account cannot give those permissions." + detail | 19:1146 | Covered |
| J12 | not_found | apiErrors.js:292 | "The account no longer exists." | 15:221, 19:1150 | Covered |
| J13 | username_taken / 409 | apiErrors.js:293, :320 | "That username is already taken." | 15:210, 19:1140 | Covered |
| J14 | grants_disabled | apiErrors.js:297 | "The Service does not allow privileges by hand." | — | Missing |
| J15 | invalid_grants | apiErrors.js:298 | "The privileges by hand were not sent in a form the Service accepts." + detail | — | Missing |
| J16 | grant_not_grantable | apiErrors.js:299 | "That privilege cannot be given or taken by hand." + detail | 19:1152 | Covered |
| J17 | grant_role_only | apiErrors.js:300 | "That privilege comes with a role only." + detail | 15:215, 19:1151 | Covered |
| J18 | grant_not_held | apiErrors.js:301 | "Your account cannot give or take a privilege it does not hold." + detail | 15:216, 19:1153 | Covered |
| J19 | grant_self | apiErrors.js:302 | "You cannot change your own privileges." | 19:1154 | Covered |
| J20 | grant_redundant | apiErrors.js:303 | "The role already gives that privilege, or does not give the one taken away." + detail | — | Missing |
| J21 | grant_requires | apiErrors.js:304 | "An added privilege needs another one the account would not hold." + detail | 19:1155 | Covered |
| J22 | reason_required | apiErrors.js:305 | "Each privilege added or taken away needs a reason." + detail | 19:1156 | Covered |
| J23 | invalid_expiry | apiErrors.js:306 | "The end date is not accepted." + detail | 19:1157 | Covered |
| J24 | grants_on_role_change | apiErrors.js:307 | "The level changes: say whether to keep or drop the privileges by hand." | 19:1158 | Covered |
| J25 | Uncoded detail words | apiErrors.js:256-264 | "A selected permission is not accepted by the Service." / "The username is not accepted (3–120 letters, digits, dots, dashes or underscores)." / "The display name is not accepted." / "Your account cannot give that role or those permissions." | — | Missing |
| J26 | Generic fallbacks | apiErrors.js:329, :337, :339, :340 | "The Service refused it: <Code words>." / "The Service refused these fields: …." / "<fallback> The Service said the request was invalid but gave no reason." | — | Missing |
| J27 | 403 without code | apiErrors.js:26 | "You do not have access to do that." | 19:18 | Covered |

### K. Built but switched off (not shown)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| K1 | Old Existing-users editor: Display name, Roles chips, Status, "Reset password", Delete user (confirm "Delete user" / "Delete user \"<u>\"? This action cannot be undone." / Delete / Cancel), Discard, Save changes; `DELETE /auth/admin/users/:id` | UsersPanel.jsx:75, :553-591, :622-641, :1259-1418 | SHOW_USER_EDITOR = false | not in manual (correct) | Covered |
| K2 | Privilege matrix (per-user checkboxes) | UsersPanel.jsx:43, :111-209, :1402-1410 | SHOW_PRIVILEGES = false | not in manual (correct) | Covered |

### Code gaps

Each with file:line and a suggested fix. Nothing was changed.

### Destructive actions without confirmation
1. **Deactivating an account is one click, saved at once, no question.** `UsersPanel.jsx:1241` → `toggleUserActive` `:599-621`. It signs the person out of future requests. Suggest `requestConfirmation` ("Deactivate <u>? They can no longer sign in.") for switching off only; switching on can stay one click.
2. **Modify User loses unsaved changes silently** on ×, Esc or a click outside the popup (`SettingsPage.jsx:177, :189, :197` → `closeCreate` `UsersPanel.jsx:476-482` → `leaveModify` drops the draft, grants and keep/drop choice). Cancel does the same, which is stated. Suggest asking "Discard the changes to <u>?" when the draft differs from the saved account (display name, password, level, active, grants).
3. **Create user keeps the typed password in memory after the popup closes** but clears Confirm password (`:459` vs `:330`): reopening shows dots in Password and an empty Confirm, which reads as a fault. Suggest clearing `draft.password` in `closeCreate` too.

### Greyed controls without a reason
4. Level reset button greyed for one's own account (`UsersPanel.jsx:1085`, `modifyingSelf && index === 1`) while its tooltip still reads "Back to the level it started with". Suggest tooltip "You cannot change your own access level." when disabled.
5. Grant rows the actor may not change: Until date greyed (`UserGrantsEditor.jsx:159`) and Withdraw / Give back simply absent (`:137`), no reason shown although `grantLock()` (`userGrants.js:110-117`) returns one ("Comes with a role only.", "Your account does not hold it, so it cannot give or take it.", …). Suggest a title on the row with `grantLock(...)`.
6. Reason input greyed for self (`UserGrantsEditor.jsx:109`), only the general line at :247 explains. Acceptable; a title would help.
7. **Save domains** greyed with no reason when nothing changed (`UserDomainsPopup.jsx:79`). Suggest title "Nothing changed." (exempt and empty cases already have a note).
8. Domains popup: after a load failure (`:34-38`) the popup shows only the error, Save stays greyed, and there is no **Retry** (stuck until closed and reopened). Suggest a Retry button.

### Raw or misleading texts
9. **List load failure shows the raw error**: `setError(err?.message || 'Failed to load users.')` `UsersPanel.jsx:434` (not passed through `getUserAdminErrorMessage`/`getSharedApiErrorMessage`). Suggest `getUserAdminErrorMessage(err, 'The users could not be loaded.')`.
10. **Rules load failure is silent**: `GET /auth/admin/user-rules` `.catch(() => {})` (`:394`) — levels fall back to a guess (`:365`), privileges by hand vanish, and the Privileges popup says "The Service has not said which privileges this role gives." with no cause. Grant history failure is silent too (`:496`). Suggest a line in the form ("The Service’s rules could not be loaded; Refresh to try again.").
11. Locked level reason always blames `superuser:manage` ("Needs superuser:manage to assign." / "Assigning this level needs the superuser:manage permission.", `:981, :995`) but the list comes from the Service's `roles.assignable`; e.g. an admin modifying a **Manager** account sees the superuser:manage reason. Suggest "Your account cannot assign this level." when `assignableRoles` came from the Service.
12. Three different statements of the allowed username characters: input filter `a-zA-Z0-9_.@-` (`inputSecurity.js:3`), Service code text ". _ @ : -" (`apiErrors.js:283`), uncoded detail text "letters, digits, dots, dashes or underscores" (`apiErrors.js:261`). Manual 15:81 follows the filter, 15:211 the Service. Suggest one rule, confirmed with the Service (see questions).
13. Card counts and labels show raw role keys ("analyst, viewer", `:1206`) while the form shows level labels ("Analyst"). Suggest level labels on the card.
14. "Existing users" launch card says "Review, search, update, or remove current user accounts." (`:864`) but removal is not offered (part K). Suggest "Review, search and update accounts."; the Create card says "Create a new analyst account" (`:855`) though any assignable level can be chosen.
15. Step-1 reset tooltip "Clear the account fields" in Modify User actually restores the saved account (`:893-898`). Suggest a Modify-specific text ("Back to the saved account").
16. Characters dropped as typed with no word: spaces in Password (`sanitizeSecret`), anything outside `a-zA-Z0-9_.@-` in Username (`sanitizeIdentifier`). Suggest a hint flash ("Spaces are not allowed.").

### Controls shown to accounts that cannot use them (owner rule: hide and keep disabled)
17. The own card's **Active** switch is shown (aria-disabled, not `disabled`) and answers with a "Not allowed" notice (`:1240-1241`); the Modify form's Active switch likewise (`:966`). It is explained, but by the rule it should be hidden (or at least truly disabled). Owner's call; flagging only.
18. The "Access restricted" page (`:819-829`) is reachable only if `users:manage` is lost while the tab is open; fine, but it is a locked page rather than a hidden tab.

### Busy and stuck states
19. Switching a card on/off shows no busy mark on the card itself; the whole popup becomes `busy` (× disabled) and every switch/pencil greys (`:1228, :1237, :1241`). Acceptable; a spinner on the touched card would show which one is saving.
20. After a create/update failure the reason is only a corner notice (`:715, :762`); the form shows nothing inline. Suggest also `setError(...)` so the reason stays in the form.
21. "modified" badge on cards (`:1193, :1208`) is fed by `editDrafts`, which only the switched-off editor changes and which `loadUsers` resets (`:432`): practically dead. Suggest removing it with the old editor or wiring it to nothing.
22. An admin without `superuser:manage` cannot open their own account (own role outranks, `:404, :1235`), so cannot change their own display name or password here. If intended, say so in 15 "Your own account".

### Demo Service (src/dev/demo/**)
Routes the Users tab calls, and what the demo answers (`demoService.js:678-682`, fallback `:875` `ok({})`):

| Route | Demo answer | Gap |
|---|---|---|
| `GET /auth/admin/users` | 5 invented accounts (`demoData.js:40-51`) | ok |
| `POST /auth/admin/users` | matched by the same `pathname` test: answers the **list** with 200, creates nothing | not modelled: no new account appears; no `username_taken`, `invalid_username`, `password_policy` refusals |
| `PATCH /auth/admin/users/:id` | no handler → fallback `ok({})` | not modelled: the list does not change (switch snaps back after reload; Modify "succeeds" without effect); no `cannot_manage_account`, `self_lockout`, grant refusals |
| `DELETE /auth/admin/users/:id` | fallback `ok({})` | only used by the switched-off editor |
| `GET /auth/admin/user-rules` | `{ roles, grants }` from `demoRules.json` | `roles.assignable` is `["analyst","viewer"]` for **every** demo role, even `?demo=superuser`; so the demo superuser cannot show Admin/Superuser/Manager levels (manual image `users-create-level.png`). Not 403 for accounts without `users:manage` |
| `GET /auth/admin/permissions` | catalog | ok |
| `GET /auth/admin/users/:id/domains` | always `['bank','microfinance']`, `unrestricted:false` | same answer for admin/superuser (exempt note never shows); ignores the account (`domains: null` accounts open as two domains) |
| `PUT /auth/admin/users/:id/domains` | same fixed GET answer | the saved choice is ignored: the card shows "2 domains" whatever was saved; empty list not refused |
| `GET /auth/admin/users/:id/grants/history` | one fixed entry for every account | fine for screenshots; same history on accounts without grants |
| `GET /domains` | `demoConfigService.js:212` | ok |

Suggest a small in-memory user store in `src/dev/demo/` (POST/PATCH/PUT domains change it; a few coded refusals such as `username_taken` and `self_lockout`), and `assignable` by actor (superuser: all five).

### Service questions

From `docs/backend-requests.md`: B-1 (escalation and self-lockout, :50-62), B-5 (versions/ETag for users, :89-92), B-33 (refusal reasons, :523-552), B-56 (:867-877), B-57 (privileges by hand, live 2026-11-30, :879-887), B-49 (domains by superuser, :735), B-51 (normalized unique display names, :764), B-60 (:912-918). Open points for this tab:

1. **Locked accounts:** the list shows *Locked* (`is_locked`) but nothing here unlocks one. What locks an account (failed sign-ins? B-54 lock?), does it end by itself, and is there an admin route to unlock (e.g. `POST /auth/admin/users/:id/unlock`)? Manual 15:50 only says "marked locked".
2. **Deleting accounts:** `DELETE /auth/admin/users/:id` exists in the old editor but is not offered. Does the Service still accept it, and should it (vs deactivation only, which keeps history)? Owner decision as well.
3. **Username characters:** the frontend allows `a-zA-Z0-9_.@-`; the `invalid_username` text says ". _ @ : -" (colon). Which is the Service's rule? (Parent users are `parent:<SSO subject>`, B-53, so a colon may be real.)
4. **Password rules:** the form checks only ≥8 characters and no spaces; `password_policy` may carry the rule in `detail`. Can `GET /auth/admin/user-rules` return the policy (min length, classes, max) so the form checks the same?
5. **Concurrent edits (B-5):** two admins editing the same account still overwrite each other (the toggle sends the whole account: display_name, roles, is_active). Is a `version`/ETag on users planned?
6. **The toggle sends `roles`:** a switch-only change sends the account's roles back. If another admin changed the level meanwhile it is reverted. Could `PATCH` accept `{ is_active }` alone?
7. **Manager level and `roles.assignable`:** confirm which levels an admin (without `superuser:manage`) may assign and change. The frontend treats Manager as outranking when not assignable; manual 15:20 names only Admin/Superuser.
8. **Self-lockout beyond deactivation:** besides `self_lockout`, is the last active superuser/admin protected from deactivation by another admin (two admins deactivating each other)?
9. **Domain access for oneself:** may an admin restrict their own domains (admins are exempt, C10 7) and may a superuser restrict another superuser? The popup opens for any non-outranking card, own card included.

## C. Service accounts, Linkx Vigilance

Status of this sheet: **inventory (2026-12-25), part C: Settings ▸ Service Accounts and Settings ▸ Linkx Vigilance against manual chapters 16 and 20 (with 05, 12, 19, 21, 22).** Read-only; nothing in the project was changed.

Manual references are chapter:line (16 = 16-service-accounts.md, 20 = 20-linkx-vigilance.md, 05 = 05-profile.md, 12 = 12-reports-and-evidence.md, 19 = 19-messages.md, 21 = 21-reference.md, 22 = 22-glossary.md). Code paths are from the repository root. Related backend items: B-2 (secrets never returned; built), B-3 (secret made by the Service, rotate route; built), B-4 (versions; later), B-13 (audit context; later), B-14 (health polling; later), B-33 (refusal codes; built), B-61 (external access switch refuses service accounts; live).

### Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Service accounts ▸ Access and page | 13 | 8 | 1 | 4 | 0 |
| Service accounts ▸ Secret | 10 | 4 | 3 | 3 | 0 |
| Service accounts ▸ Create / modify form | 19 | 8 | 4 | 7 | 0 |
| Service accounts ▸ Storage targets | 21 | 6 | 14 | 1 | 0 |
| Service accounts ▸ Permissions | 6 | 6 | 0 | 0 | 0 |
| Service accounts ▸ Existing accounts, rotate, activate, delete | 16 | 9 | 3 | 4 | 0 |
| Service accounts ▸ Service refusals | 5 | 0 | 2 | 2 | 1 |
| Linkx Vigilance | 36 | 24 | 5 | 6 | 1 |
| **Service accounts (all)** | **90** | **41** | **27** | **21** | **1** |
| **Linkx Vigilance (all)** | **36** | **24** | **5** | **6** | **1** |
| **Total** | **126** | **65** | **32** | **27** | **2** |

### Service accounts: Access and page

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Tab shown only with users:manage (hidden, not locked) | src/features/settings/lib/settingsModel.js:52, src/features/settings/lib/settingsModel.js:64-67 | "Service Accounts" | 16:15, 05:28, 05:118 | Covered |
| 2 | Tab description (timeline + footer) | src/features/settings/lib/settingsModel.js:74, src/features/settings/components/SettingsWindowBody.jsx:152,169 | "Control service clients and generated secrets." | — | Missing |
| 3 | Locked page when users:manage is missing (unreachable: tab hidden) | src/features/settings/components/ServiceAccountsPanel.jsx:616-626 | "Service accounts" · "Access restricted" · "You need users:manage to manage service accounts." · "Locked" | 16:15 (tab hidden) | Covered |
| 4 | Page hero | src/features/settings/components/ServiceAccountsPanel.jsx:785 | eyebrow "Service accounts", title "Service clients", meta "Service clients, their permissions and per-domain storage targets." | 16:17-19 (heading and screenshot only) | Partial (hero title "Service clients" and meta line not quoted) |
| 5 | Figure Accounts | src/features/settings/components/ServiceAccountsPanel.jsx:787 | "Accounts" · note "service clients" | 16:23 | Covered |
| 6 | Figure Active | src/features/settings/components/ServiceAccountsPanel.jsx:788 | "Active" · note "N inactive" | 16:24 | Covered |
| 7 | Figure System | src/features/settings/components/ServiceAccountsPanel.jsx:789 | "System" · note "protected by the platform" | 16:25 | Covered |
| 8 | Figure Domains | src/features/settings/components/ServiceAccountsPanel.jsx:790 | "Domains" · note "with storage targets" | 16:26 | Covered |
| 9 | Launch card Create | src/features/settings/components/ServiceAccountsPanel.jsx:798-806 | "Create service account" · "Register a sibling service with a secret, permissions and storage targets." | 16:28, 16:35 | Covered |
| 10 | Launch card Existing | src/features/settings/components/ServiceAccountsPanel.jsx:807-815 | "Existing service accounts" · "Review, update, rotate the secret of, or remove current clients." | 16:29 | Covered |
| 11 | Page error banner (outside popups) | src/features/settings/components/ServiceAccountsPanel.jsx:794 | the last error (e.g. "Failed to load service accounts." or the Service's text) | — | Missing |
| 12 | Load accounts on open and on Settings ▸ Refresh | src/features/settings/components/ServiceAccountsPanel.jsx:500-504, src/features/settings/components/SettingsWindowBody.jsx:172 | GET /auth/admin/service-accounts; GET /api/v1/rules/catalog?domain=all&format=summary | — | Missing (Refresh reloading the list not said) |
| 13 | Load failure text | src/features/settings/components/ServiceAccountsPanel.jsx:494 | err.message, else "Failed to load service accounts." | — | Missing |

### Service accounts: Secret

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 14 | Secret is made by the Service (no client_secret sent on create) | src/features/settings/components/ServiceAccountsPanel.jsx:533-534, src/features/settings/components/ServiceAccountsPanel.jsx:762 | "The Service makes the client secret. It is shown once, after the account is created." | 16:11, 16:47 | Covered |
| 15 | New client secret notice (page top, and inside the Existing popup) | src/features/settings/components/ServiceAccountsPanel.jsx:58-82, src/features/settings/components/ServiceAccountsPanel.jsx:793, src/features/settings/components/ServiceAccountsPanel.jsx:906 | "New client secret" · "Copy it now and update the client: it cannot be shown again." | 16:47 | Partial (manual says top of the page only; it also shows inside Existing service accounts) |
| 16 | Copy button | src/features/settings/components/ServiceAccountsPanel.jsx:61-65, src/features/settings/components/ServiceAccountsPanel.jsx:78 | "Copy" → "✓ Copied" (2.2 s) | 16:51 | Covered |
| 17 | Dismiss × | src/features/settings/components/ServiceAccountsPanel.jsx:74 | aria-label/title "Dismiss", "×" | 16:53 | Covered |
| 18 | Secret only in React state (never in browser storage); gone on Dismiss or when the panel unmounts | src/features/settings/components/ServiceAccountsPanel.jsx:448, src/features/settings/components/ServiceAccountsPanel.jsx:535, src/features/settings/components/ServiceAccountsPanel.jsx:587 | — | — | Missing (manual does not say the secret is lost on leaving the tab/closing Settings) |
| 19 | Create notice (success) | src/features/settings/components/ServiceAccountsPanel.jsx:540-545 | title "Service account created" · "Copy the secret before closing this panel. It is shown once." | — | Missing |
| 20 | Create notice (no secret) | src/features/settings/components/ServiceAccountsPanel.jsx:542 | "The Service returned no secret. Rotate it to get one." | 16:55, 16:137 | Covered |
| 21 | Rotate notice (success) | src/features/settings/components/ServiceAccountsPanel.jsx:588 | title "Secret rotated" · "Copy the new secret now. It will not be shown again." | 16:116 | Partial (notice text not quoted) |
| 22 | Rotate notice (no secret) | src/features/settings/components/ServiceAccountsPanel.jsx:588 | "The Service rotated it but returned no secret. Rotate it again." | — | Missing |
| 23 | Rotation warning | — | manual: "Rotating a secret stops the old one at once." | 16:57 | Partial (not checked in code or Service answer; see Service questions) |

### Service accounts: Create / modify form

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 24 | Form popup title / subtitle | src/features/settings/components/ServiceAccountsPanel.jsx:821-822 | "Create service account" · "Step N of 2"; "Modify Service Account" · "<client_id> · step N of 2" | 16:35, 16:108 | Covered |
| 25 | Popup hint per step / busy | src/features/settings/components/ServiceAccountsPanel.jsx:37-41, src/features/settings/components/ServiceAccountsPanel.jsx:823 | "Who the client is and how it authenticates." · "Optional: storage endpoints per forensic domain. Open Permissions to set what the client may do." · busy "Creating the account…" / "Updating the account…" | — | Missing |
| 26 | Step strip (Client, Storage targets, Permissions) with ✓/number and summaries | src/features/settings/components/ServiceAccountsPanel.jsx:843-872, src/features/settings/components/ServiceAccountsPanel.jsx:776-780 | "Client" · "Storage targets" · "Permissions"; summaries "N domains", "N of M" | 16:38-40 | Partial (summaries and that a step head is clickable not said) |
| 27 | Client ID field | src/features/settings/components/ServiceAccountsPanel.jsx:734-743 | label "Client ID", placeholder "e.g. data_pipeline_service", hint "At least 3 characters. Sibling services authenticate with it.", maxLength 80 | 16:36, 21:167 | Covered |
| 28 | Client ID: unsupported characters dropped as typed (letters, digits, _ . @ - only) | src/features/settings/components/ServiceAccountsPanel.jsx:742, src/utils/inputSecurity.js:3,15 | — | — | Missing |
| 29 | Client ID locked when modifying | src/features/settings/components/ServiceAccountsPanel.jsx:740-741 | hint "Client IDs cannot be changed."; state note "Cannot be changed." | 16:36, 16:109 | Covered |
| 30 | Client ID errors | src/features/settings/components/ServiceAccountsPanel.jsx:694, src/utils/inputSecurity.js:56-62 | "Client ID is required." · "Client ID must be at least 3 characters." | 16:136 | Partial ("Client ID is required." missing) |
| 31 | Display name field | src/features/settings/components/ServiceAccountsPanel.jsx:744-753 | label "Display name", placeholder "e.g. Data Pipeline Service", hint "Optional. A readable name for this client.", maxLength 120 | 16:37, 21:162 | Covered |
| 32 | Display name errors | src/utils/inputSecurity.js:64-69 | "Display name contains unsupported characters." · "Display name must be 120 characters or less." | — | Missing |
| 33 | Field state marks (icon tooltip) | src/features/settings/components/ServiceAccountsPanel.jsx:714-715 | "Looks good." · "Required." · "Optional." · "Cannot be changed." | — | Missing |
| 34 | Active switch (modify only) | src/features/settings/components/ServiceAccountsPanel.jsx:754-761 | "Active" · "Can authenticate." / "Cannot authenticate." / system: "Always active (system account)." | 16:109 | Partial (hint texts not quoted) |
| 35 | Next (step 1 → 2), blocked with field problems | src/features/settings/components/ServiceAccountsPanel.jsx:697-705, src/features/settings/components/ServiceAccountsPanel.jsx:832 | "Next" | 16:38 | Covered |
| 36 | Back | src/features/settings/components/ServiceAccountsPanel.jsx:829 | "Back" | — | Missing |
| 37 | Create button (only from step 2) | src/features/settings/components/ServiceAccountsPanel.jsx:835-837, src/features/settings/components/ServiceAccountsPanel.jsx:512-552 | "Create service account" / "Creating…"; POST /auth/admin/service-accounts {client_id, display_name, permissions[, config]} | 16:41 | Covered |
| 38 | Update button (either step) | src/features/settings/components/ServiceAccountsPanel.jsx:833-834, src/features/settings/components/ServiceAccountsPanel.jsx:554-578 | "Update" / "Updating…"; PATCH /auth/admin/service-accounts/:id {display_name, permissions, is_active, config} (system: display_name, config) | 16:110 | Covered |
| 39 | Update notice | src/features/settings/components/ServiceAccountsPanel.jsx:568 | "Service account updated" · "<client_id> was updated." | 16:110 | Covered |
| 40 | Invalid permissions silently dropped before sending | src/features/settings/components/ServiceAccountsPanel.jsx:34, src/features/settings/components/ServiceAccountsPanel.jsx:516, src/features/settings/components/ServiceAccountsPanel.jsx:558 | regex area:action | — | Missing |
| 41 | Closing the form (×, Esc, outside; not while busy); a modified account returns to the list | src/features/settings/components/ServiceAccountsPanel.jsx:655-665, SettingsPage.jsx:177,189,197 | "Close (Esc)" | — | Missing |
| 42 | Form error banner | src/features/settings/components/ServiceAccountsPanel.jsx:842 | Service-worded error (formatServiceAccountError) | 16:133-141 | Partial (see Service refusal rows) |

### Service accounts: Storage targets

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 43 | Editor header | src/features/settings/components/ServiceAccountsPanel.jsx:221-225 | "Multi-domain storage configuration" · "Storage targets and column schemas per forensic domain. N active." | 16:61 | Partial (header texts not quoted) |
| 44 | Catalog badge | src/features/settings/components/ServiceAccountsPanel.jsx:213-217, src/features/settings/components/ServiceAccountsPanel.jsx:226-229 | "Syncing catalog…" · "Live catalog (N)" · "Standard domains" · "Domains not available!" | 16:67, 16:140 | Partial ("Syncing catalog…" missing) |
| 45 | Catalog refresh ⟳ (hidden while loading) | src/features/settings/components/ServiceAccountsPanel.jsx:228, src/features/settings/components/ServiceAccountsPanel.jsx:467-478 | title "Refresh the domain catalog"; GET /api/v1/rules/catalog?domain=all&format=summary | 16:67 | Covered |
| 46 | Domain cards | src/features/settings/components/ServiceAccountsPanel.jsx:232-255, src/features/settings/lib/serviceAccounts.js:33-51 | "Banking"/"Core banking", "Microfinance"/"MFI & wallets", "CDR / Telecom"/"Call detail records", "Insurance"/"Claims & policies", "Social media"/"Network graph"; "✓ Active" (+ " · :port") / "+ Register"; titles "Registered. Click to edit." / "Click to register <label>" | 16:65 | Partial ("+ Register", port shown on the card, tooltips missing) |
| 47 | Register a custom domain | src/features/settings/components/ServiceAccountsPanel.jsx:257-272, src/features/settings/components/ServiceAccountsPanel.jsx:159-165 | placeholder "Register a custom domain, e.g. crypto, logistics, customs", maxLength 40, button "Add domain" (greyed while empty); a–z 0–9 _ only; known aliases turned to the Service's name (telecom→cdr, mfi→microfinance…) | 16:66 | Partial (allowed characters and alias mapping not said) |
| 48 | No domain registered (empty state) | src/features/settings/components/ServiceAccountsPanel.jsx:274-275 | "No forensic domains registered. Select one or more domains above to configure their storage endpoints and schema mappings." | — | Missing |
| 49 | Domain tabs with configured/pending dot; ✕ unregisters (settings kept) | src/features/settings/components/ServiceAccountsPanel.jsx:278-291, src/features/settings/components/ServiceAccountsPanel.jsx:143-157 | aria "Unregister <label>", "✕" | 16:68 | Partial (the dot meaning configured/pending not said) |
| 50 | Domain banner | src/features/settings/components/ServiceAccountsPanel.jsx:295-298 | "<Label> storage target · key <key> · recommended port <port>" | 16:70 | Covered |
| 51 | Storage host / IP | src/features/settings/components/ServiceAccountsPanel.jsx:300-303 | "Storage host / IP", placeholder "e.g. 10.0.0.10", maxLength 160 | 16:69 | Covered |
| 52 | Storage port | src/features/settings/components/ServiceAccountsPanel.jsx:304-307, src/features/settings/lib/serviceAccounts.js:7 | "Storage port", placeholder recommended port, maxLength 10 | 16:70 | Covered |
| 53 | Storage endpoint | src/features/settings/components/ServiceAccountsPanel.jsx:308-311, src/features/settings/lib/serviceAccounts.js:12 | "Storage endpoint", placeholder "api/search/uii" (default value) | 16:71 | Partial (default "api/search/uii" not said) |
| 54 | Auth token (optional): never received from or kept in the browser; sent only when typed; Clear sends null | src/features/settings/components/ServiceAccountsPanel.jsx:312-334, src/features/settings/lib/serviceAccounts.js:131-133, src/features/settings/lib/serviceAccounts.js:176-182 | "Auth token (optional)" (+ " · saved"), placeholders "Bearer token" / "Saved; type to replace" / "Will be cleared on save"; "Clear" / "Keep"; maxLength 256 | 16:72 | Partial ("Will be cleared on save" and that the token is never shown back missing) |
| 55 | Advanced schema & column mapping opener | src/features/settings/components/ServiceAccountsPanel.jsx:338-344 | "Advanced schema & column mapping (optional)" (+ "Template" tag) · "Custom column names and Elasticsearch schema overrides for <key>. N columns · M mappings." | 16:73 | Partial ("Template" tag not said) |
| 56 | Bin: drop all columns and mappings (greyed when none) | src/features/settings/components/ServiceAccountsPanel.jsx:346-357 | tooltip "Drop all columns and mappings" | 16:74 | Covered |
| 57 | Load template (banner and popup); greyed while the form already holds the template | src/features/settings/components/ServiceAccountsPanel.jsx:206-211, src/features/settings/components/ServiceAccountsPanel.jsx:297, src/features/settings/components/ServiceAccountsPanel.jsx:369 | "Load template"; titles "Fill the columns and mappings from this domain’s template" / "The columns and mappings are already the template’s. Change one to load it again." | 16:75 | Partial (greyed state and its reason missing) |
| 58 | Advanced popup frame | src/features/settings/components/ServiceAccountsPanel.jsx:361-373 | title "Advanced schema & column mapping", subtitle domain label, hint "N columns · M mappings. Changes are kept with the account's form.", "Done" | 16:77 | Partial ("kept with the form" / Done not said) |
| 59 | Fetch columns + Clear all | src/features/settings/components/ServiceAccountsPanel.jsx:375-389 | "Fetch columns (N)" · "Clear all" · "Elasticsearch source projections. Leave empty to use the domain defaults."; chip ✕ "Remove <col>" | 16:79 | Partial (removing one chip not said) |
| 60 | Add columns | src/features/settings/components/ServiceAccountsPanel.jsx:390-405, src/features/settings/components/ServiceAccountsPanel.jsx:176-181 | placeholder "Add columns, e.g. RECORD_ID, SENDER_ID, AMOUNT", Enter or comma, "Add column" (greyed while empty), maxLength 160; capitals, a–z 0–9 _ | 16:79 | Partial (comma key, capitals, character rule not said) |
| 61 | Canonical column mapping + Clear all | src/features/settings/components/ServiceAccountsPanel.jsx:407-412 | "Canonical column mapping (N)" · "Clear all" · "Map raw storage columns to LinkX canonical fields." · empty "No custom mapping overrides (using domain defaults)." | 16:80 | Partial ("Clear all" missing) |
| 62 | Mapping row | src/features/settings/components/ServiceAccountsPanel.jsx:86-116, src/features/settings/lib/serviceAccounts.js:53-71 | source placeholder "e.g. SENDER_ID" (maxLength 80), field list (bank labels e.g. "ACCOUNTNO (source account / sender)"; CDR labels e.g. "CALLING_NO (calling number / MSISDN)"), remove "Remove" | 16:80 | Partial (removing a pair, CDR labels missing) |
| 63 | Add mapping pair | src/features/settings/components/ServiceAccountsPanel.jsx:423, src/features/settings/components/ServiceAccountsPanel.jsx:189-194 | "Add mapping pair" (adds SOURCE_COL, SOURCE_COL_1…) | 16:80 | Covered |

### Service accounts: Permissions

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 64 | Permissions popup | src/features/settings/components/ServiceAccountsPanel.jsx:876-893 | title "Permissions", subtitle client ID, hint "N of M granted. Kept with the account's form." | 16:84 | Covered |
| 65 | Pills by area; area name switches the area | src/features/settings/components/ServiceAccountsPanel.jsx:890, UsersPanel.jsx:235-247 | PrivilegePicker (every catalog permission offered; canGrant not passed) | 16:84 | Covered |
| 66 | Clear / Done | src/features/settings/components/ServiceAccountsPanel.jsx:884-885 | "Clear" · "Done" | 16:84, 16:40 | Covered |
| 67 | System account: permissions read-only | src/features/settings/components/ServiceAccountsPanel.jsx:880, src/features/settings/components/ServiceAccountsPanel.jsx:889 | "System daemon permissions are managed by the platform." · title "System daemon permissions are immutable and managed by the platform." | 16:126 | Covered |
| 68 | Advice: give only what the service needs (alerts:ingest, launch:issue) | — | — | 16:86, 21:258-260 | Covered |
| 69 | Permission catalog from the Service | src/features/settings/components/SettingsWindowBody.jsx:39-41, src/features/settings/components/ServiceAccountsPanel.jsx:465 | GET /auth/admin/permissions | 21:262 | Covered |

### Service accounts: Existing accounts, rotate, activate, delete

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 70 | Existing popup frame | src/features/settings/components/ServiceAccountsPanel.jsx:895-903 | title "Existing service accounts", subtitle "N account(s)", hint "Loading service accounts…" / "Every service client of this workspace." / "Showing X of Y." | 16:88-92 | Partial (hint texts not quoted) |
| 71 | Search | src/features/settings/components/ServiceAccountsPanel.jsx:907-913, src/features/settings/components/ServiceAccountsPanel.jsx:706-709 | "Search", placeholder "Client, permission or domain", maxLength 160 | 16:92 | Covered |
| 72 | Card line | src/features/settings/components/ServiceAccountsPanel.jsx:929-937 | <client_id> · "<display name> · N permissions · <domains>" | 16:96 | Covered |
| 73 | System badge | src/features/settings/components/ServiceAccountsPanel.jsx:938 | "System", title "Protected system service account" | 16:97 | Covered |
| 74 | Edit / Inspect (pencil) | src/features/settings/components/ServiceAccountsPanel.jsx:940-942 | tooltip "Edit" / "Inspect" | 16:98, 16:108 | Covered |
| 75 | Rotate secret (key), greyed for system with reason | src/features/settings/components/ServiceAccountsPanel.jsx:943-945 | tooltip "Rotate secret" / "System secret is protected" | 16:99, 16:113-116 | Covered |
| 76 | Rotate confirmation | src/features/settings/components/ServiceAccountsPanel.jsx:582 | title "Rotate secret" · "Rotate secret for "<id>"? Sibling services must be updated with the new secret immediately." · "Rotate secret"; POST /auth/admin/service-accounts/:id/rotate-secret {} | 16:115 | Covered |
| 77 | Active switch on the card (saved at once, no confirmation) | src/features/settings/components/ServiceAccountsPanel.jsx:946-949, src/features/settings/components/ServiceAccountsPanel.jsx:667-681 | "Active" / "Inactive"; titles "Active: switch off to deactivate" / "Inactive: switch on to activate" / "Protected system accounts cannot be deactivated."; PATCH {is_active} | 16:100, 16:118 | Covered |
| 78 | Activate / deactivate notices | src/features/settings/components/ServiceAccountsPanel.jsx:674 | "Service account activated" · "<id> can authenticate again." / "Service account deactivated" · "<id> can no longer authenticate." | 16:118 | Partial (titles not quoted) |
| 79 | Brief (one at a time) | src/features/settings/components/ServiceAccountsPanel.jsx:929, src/features/settings/components/ServiceAccountsPanel.jsx:951-976 | titles "Show a brief of this account" / "Hide the brief"; "Permissions" (area counts / "None granted"), "Storage" (host:port / "not set" / "No domain registered"), "Account" ("ID", "Type" "Client" / "System (protected)") | 16:102 | Partial ("None granted", "No domain registered" missing) |
| 80 | Loading state | src/features/settings/components/ServiceAccountsPanel.jsx:981-982 | "Loading service accounts…" | — | Missing |
| 81 | Empty states | src/features/settings/components/ServiceAccountsPanel.jsx:984 | "No service accounts found." · "No matching service accounts." | — | Missing |
| 82 | Inactive card dimmed | src/features/settings/components/ServiceAccountsPanel.jsx:927 | class is-off | — | Missing |
| 83 | Delete (modify form footer, not for system) | src/features/settings/components/ServiceAccountsPanel.jsx:828, src/features/settings/components/ServiceAccountsPanel.jsx:597-614 | "Delete"; DELETE /auth/admin/service-accounts/:id | 16:120 | Covered |
| 84 | Delete confirmation | src/features/settings/components/ServiceAccountsPanel.jsx:599 | title "Delete service account" · "Delete service account "<id>"? This action cannot be undone." · "Delete" | 16:120 | Covered |
| 85 | Delete notice | src/features/settings/components/ServiceAccountsPanel.jsx:604 | "Service account deleted" · "<id> was removed." | — | Missing |

### Service accounts: Service refusals

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 86 | "Action restricted" notice (warning) for every refused update/rotate/delete/toggle | src/features/settings/components/ServiceAccountsPanel.jsx:507-510 | title "Action restricted", source "Service Accounts" | — | Missing |
| 87 | System refusals (client side and Service codes) | src/features/settings/components/ServiceAccountsPanel.jsx:581, 598, 668, 758; src/features/settings/lib/serviceAccounts.js:244-247 | "Protected system account permissions cannot be modified." · "Protected system accounts cannot be deleted." · "Protected system accounts cannot be deactivated." · "Protected system account secret cannot be modified." | 16:126-129, 19:1159-1160 | Partial ("…permissions cannot be modified." and "…cannot be deleted." not in 19) |
| 88 | Service codes (B-33) worded | src/features/settings/lib/serviceAccounts.js:241-242, src/services/apiErrors.js:279-308 | "That client ID is already taken." · "Your account cannot give those permissions." · "A selected permission is not accepted by the Service." · "The client secret is too weak." · "A required field is missing." etc. | 16:135-139, 19:1141,1146 | Partial (missing_field / unknown_field / invalid_field / not_found texts not in 16) |
| 89 | 409 without a code | src/services/apiErrors.js:320 | "That username is already taken." | 16:135 says "That client ID is already taken." | CONFLICT (depends on whether the Service sends client_id_taken) |
| 90 | Fallback texts | src/features/settings/components/ServiceAccountsPanel.jsx:548, 573, 591, 609, 677; src/features/settings/lib/serviceAccounts.js:248 | "Failed to create service account." · "Failed to update service account." · "Failed to rotate secret." · "Failed to delete service account." (or the raw error message) | — | Missing |

### Linkx Vigilance

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 91 | Tab gate: every account except view-only (no graph:create) | src/features/settings/lib/settingsModel.js:50, src/features/settings/lib/settingsModel.js:59, src/auth/useViewOnly.js:15-18 | "Linkx Vigilance" | 20:8, 20:17, 20:22, 05:26, 05:119 | Covered |
| 92 | Tab description | src/features/settings/lib/settingsModel.js:72 | "xVigilance engine health, audit runs and findings." | 05:26 | Covered |
| 93 | Health poll every 10 s while the browser tab is visible; no overlap | src/features/settings/components/VigilancePanel.jsx:17, src/features/settings/components/VigilancePanel.jsx:49-95 | GET /api/v1/reports/xvigilance/health?limit=50 | 20:51, 20:113, 21:180 | Covered |
| 94 | Loading state | src/features/settings/components/VigilancePanel.jsx:193 | "Loading xVigilance health…" | — | Missing |
| 95 | Error with nothing loaded | src/features/settings/components/VigilancePanel.jsx:194-201 | section "Linkx Vigilance", error (Service text or "Failed to load xVigilance health data"), "Retry request" | 20:108 | Covered |
| 96 | No checkpoint | src/features/settings/components/VigilancePanel.jsx:202-209 | "No data available." · "Refresh" | 20:109 | Covered |
| 97 | Error with data kept | src/features/settings/components/VigilancePanel.jsx:228 | "<error> (showing the last loaded data)" | 20:108 | Covered |
| 98 | Hero: feed name (titleHint), tracker, last window end | src/features/settings/components/VigilancePanel.jsx:231-249, src/features/settings/lib/vigilanceSummary.js:13-16 | eyebrow "Linkx Vigilance"; feed or "BDR Transaction Stream" / "CDR Voice/SMS Stream"; hint "Feed name" / "Data stream"; "Progress tracker" / "CDR ingestion progress tracker"; "Last window end" / "Last window end time"; value or "N/A" | 20:28 | Partial (default feed names, "Progress tracker", "N/A" missing) |
| 99 | State pill | src/features/settings/components/VigilancePanel.jsx:212, src/features/settings/components/VigilancePanel.jsx:250 | "active" / "paused" / "inactive" (other Service values shown as sent) | 20:30-34 | Covered |
| 100 | Engine switch (users:manage; hidden otherwise) | src/features/settings/components/VigilancePanel.jsx:251-256, src/features/settings/components/SettingsWindowBody.jsx:101 | "Engine on" / "Engine off" / "Updating…"; title "Pause engine" / "Resume engine"; POST /api/v1/reports/xvigilance/state {is_paused} | 20:20, 20:36, 20:86-89 | Covered |
| 101 | Engine switch notices | src/features/settings/components/VigilancePanel.jsx:104, src/features/settings/components/VigilancePanel.jsx:106 | "Engine state updated" · "Engine paused." / "Engine resumed."; error "Engine state" · "Failed to toggle engine state: <message>" | 20:87-89, 20:110 | Covered |
| 102 | Figure Total digested | src/features/settings/components/VigilancePanel.jsx:259 | "Total digested counter" / "Total digested calls & sessions" · note "records analyzed" / "calls / sessions analyzed" | 20:42, 20:47 | Covered |
| 103 | Figures Succeeded / Failed / Average duration | src/features/settings/components/VigilancePanel.jsx:260-262 | "Succeeded" "of N finished runs"; "Failed" "open a run for its error" / "none in the log"; "Average duration" "ms per run" ("–") | 20:43-45 | Covered |
| 104 | Audit log header, count, live badge | src/features/settings/components/VigilancePanel.jsx:267-271 | "Audit log" / "CDR stream audit log"; "N run(s)"; "Live · 10s" (title "Refreshes every 10 seconds.") | 20:51 | Partial ("CDR stream audit log" not said) |
| 105 | Log note | src/features/settings/components/VigilancePanel.jsx:279 | "Click a run to open its findings. Refreshes every 10 seconds." | 20:68 | Covered |
| 106 | Re-analyze button (users:manage; hidden otherwise) | src/features/settings/components/VigilancePanel.jsx:273-278 | "Re-analyze history" / "Re-analyze CDR history" | 20:22, 20:99 | Partial (CDR label missing) |
| 107 | Download summary button (everyone who sees the tab) | src/features/settings/components/VigilancePanel.jsx:281-284 | "Download summary" | 20:18, 20:74 | Covered |
| 108 | Show findings (only with a Reports permission; always true here since the tab needs graph:create) | src/features/settings/components/VigilancePanel.jsx:285-290, src/features/settings/components/SettingsWindowBody.jsx:48, src/features/settings/components/SettingsWindowBody.jsx:101 | "Show findings" → Reports "Vigilance findings", tab xvigilance | 20:19, 20:67, 12:49 | Covered |
| 109 | Run table columns | src/features/settings/components/VigilancePanel.jsx:296-303 | "Run ID" · "Window" · "Duration (ms)" · "Records" / "Calls (CDRs)" · "Status" | 20:53-59 | Covered |
| 110 | Running runs first; status tone running/succeeded/failed | src/features/settings/components/VigilancePanel.jsx:213-216, src/features/settings/components/VigilancePanel.jsx:309-311 | status as sent | 20:51, 20:59 | Covered |
| 111 | Empty log | src/features/settings/components/VigilancePanel.jsx:306-307 | "No runs found." | — | Missing |
| 112 | Click / Enter / Space on a run opens its findings (window ±5 min) | src/features/settings/components/VigilancePanel.jsx:166-191, src/features/settings/components/VigilancePanel.jsx:313-327 | title "View findings for this run"; GET /api/v1/reports/xvigilance?limit=1&start_date&end_date | 20:68-70, 21:119, 12:50 | Covered |
| 113 | Run with 0 records | src/features/settings/components/VigilancePanel.jsx:168-171 | "No records" · "This audit run processed 0 records, so there are no findings to display." (CDR: "call records") | 20:70 | Covered |
| 114 | Run without reports | src/features/settings/components/VigilancePanel.jsx:180-183 | "No reports found" · "No flagged reports are available for this audit window." | 20:70 | Covered |
| 115 | Check failed | src/features/settings/components/VigilancePanel.jsx:185-187 | "Check failed" · "Could not verify reports; opening the findings anyway." | — | Missing |
| 116 | View error / Engine error trace | src/features/settings/components/VigilancePanel.jsx:339-341, src/features/settings/components/VigilancePanel.jsx:374-378 | "View error" → "Engine error trace" · "Close" | 20:61 | Covered |
| 117 | Rewind dialog | src/features/settings/components/VigilancePanel.jsx:352-372 | "Re-analyze history (rewind)" / "Re-analyze history (rewind CDR stream)"; "Warning: rewinding clears the audit log after the selected date and forces the engine to re-process all transactions (CDR: call records (CDRs)). This may cause high CPU usage."; "Select date & time" | 20:95-100 | Covered |
| 118 | Rewind buttons | src/features/settings/components/VigilancePanel.jsx:359-360, src/features/settings/components/VigilancePanel.jsx:112-126 | "Cancel" · "Confirm rewind" (greyed until a date is chosen) / "Rewinding…"; closing blocked while rewinding; POST /api/v1/reports/xvigilance/rewind {target_date ISO} | 20:101 | Partial (greyed until date chosen not said) |
| 119 | Rewind notices | src/features/settings/components/VigilancePanel.jsx:117, src/features/settings/components/VigilancePanel.jsx:122 | "Clock rewound" · "The xVigilance engine was rewound and will re-process history."; "Rewind failed" · <message> / "Unknown error" | 20:102, 20:111 | Covered |
| 120 | Summary dialog | src/features/settings/components/VigilancePanel.jsx:380-396, src/features/settings/lib/vigilanceSummary.js:21-25, src/features/settings/lib/vigilanceSummary.js:32-41 | title "Download summary", subtitle "NBE LinkX xVigilance summary"; rows "All runs" / "Successful" / "Failed / incomplete" with counts; columns (Error "Optional", unticked) | 20:74-78 | Covered |
| 121 | Summary PDF frame | src/features/settings/lib/vigilanceSummary.js:61-69 | "LINKX · XVIGILANCE HEALTH SUMMARY"; "Feed: … · State: … · Last window end: …"; "Total records analysed: … · <mode>: N · <date>"; counts not sent → "not reported" | 20:80 | Partial (State printed from status, not "paused"; "not reported" not said) |
| 122 | Summary file name | src/features/settings/lib/vigilanceSummary.js:71 | xvigilance_summary_<ISO time>.pdf | — | Missing |
| 123 | Print fallback | src/features/settings/components/VigilancePanel.jsx:157 | "The browser did not open a new tab: the PDF was downloaded instead; print it from there." | — | Missing |
| 124 | Summary failure | src/features/settings/components/VigilancePanel.jsx:162 | "Failed to generate the PDF. Please try again." | 20:112 | Covered |
| 125 | Permission denied for findings (unreachable from this tab) | src/features/settings/components/SettingsWindowBody.jsx:50-52, src/features/settings/components/SettingsWindowBody.jsx:101 | "Permission denied" · "Your account cannot read reports." | 20:114, 19:815 | CONFLICT (manual lists it as a Vigilance symptom; the panel gets no opener without a Reports right, and the tab already needs graph:create, so it never shows here) |
| 126 | Settings ▸ Refresh does not reload the Vigilance tab | src/features/settings/components/SettingsWindowBody.jsx:101 (no refreshSignal) | "Refresh" | — | Missing |

### Code gaps

| # | Kind | Where (file:line) | What | Suggested fix |
|---|---|---|---|---|
| G1 | Destructive action without confirmation | src/features/settings/components/ServiceAccountsPanel.jsx:946-947, src/features/settings/components/ServiceAccountsPanel.jsx:667-681 | Switching a service account off on its card is saved at once and cuts the sibling service off ("can no longer authenticate"). Same for the Active switch in the form (saved on Update, no confirmation). | Ask before deactivating (requestConfirmation, title "Deactivate service account", text naming the client), as Rotate and Delete do; activating needs none. |
| G2 | Destructive action without confirmation | src/features/settings/components/VigilancePanel.jsx:251-255, src/features/settings/components/VigilancePanel.jsx:99-110 | Pausing the engine (system-wide: no new windows analysed for anyone) needs no confirmation. | Confirm on pause ("Pause Linkx Vigilance? No new windows are analysed until it is resumed."); resume needs none. |
| G3 | Controls shown to an account that cannot use them | src/features/settings/components/ServiceAccountsPanel.jsx:890, UsersPanel.jsx:235 | PrivilegePicker gets no canGrant: every catalog permission is offered, including users:manage and superuser:manage, which the Service lets only a superuser give (service-response-2026-11-25.md:66-68); a non-superuser admin is refused only on save (cannot_grant_permissions). | Pass canGrant as the Users panel does (actor holds it, or it is service-only; users:manage/superuser:manage only with superuser:manage), so the rest show locked. |
| G4 | Raw error texts | src/features/settings/lib/serviceAccounts.js:248, src/features/settings/components/ServiceAccountsPanel.jsx:494 | Without a Service code, formatServiceAccountError returns error.message as is; a failed list load shows err.message. | Route both through getUserAdminErrorMessage / the shared message helper with the fallback text. |
| G5 | Raw error texts | src/features/settings/components/VigilancePanel.jsx:62, src/features/settings/components/VigilancePanel.jsx:106, src/features/settings/components/VigilancePanel.jsx:122 | Health load, engine switch ("Failed to toggle engine state: <message>") and rewind ("Rewind failed" · <message>) show the raw error message. | Use the shared API message helper (forbidden → "needs users:manage", etc.). |
| G6 | Wrong refusal text | src/services/apiErrors.js:320 | A 409 without a code reads "That username is already taken." also for a service account; the manual (16:135, 19:1141) says "That client ID is already taken.". | Pass a 409 wording to formatServiceAccountError (map 409 to client_id_taken) or confirm the Service sends code client_id_taken. |
| G7 | Refusal code not worded | src/features/settings/lib/serviceAccounts.js:242 | Only codes starting with cannot_modify_system / cannot_delete_system are worded locally; a code cannot_deactivate_system_service_account goes to getUserAdminErrorMessage, which has no entry for it. | Add the system codes to the exclusion (any code starting with "cannot_") or to USER_CODES. |
| G8 | Secrets kept longer than needed | src/features/settings/components/ServiceAccountsPanel.jsx:655-665, src/features/settings/components/ServiceAccountsPanel.jsx:312-327 | A typed storage Auth token stays in the create draft / editDrafts after the form is closed without saving (closeForm does not reset them); it is dropped only after a save reloads the list or the panel unmounts. Reopening Edit also shows the earlier unsaved edits. | On close without save, reset the draft (or at least blank auth_token in every domain). |
| G9 | Secrets kept longer than needed | src/features/settings/components/ServiceAccountsPanel.jsx:58-82, src/features/settings/components/ServiceAccountsPanel.jsx:448 | The new client secret stays on screen until Dismiss (no time limit), in two places (page and Existing popup). | Optional: clear it after copy + a delay, or when the user leaves the popup; the owner decides. |
| G10 | False confirmation | src/features/settings/components/ServiceAccountsPanel.jsx:61-64 | Copy shows "✓ Copied" even when navigator.clipboard is missing or writeText rejects (not awaited). | Await writeText; on failure show "Could not copy: select the secret and copy it by hand." |
| G11 | Greyed control without a reason | src/features/settings/components/VigilancePanel.jsx:360 | "Confirm rewind" is greyed until a date is chosen, with no title. | title "Choose a date and time first." |
| G12 | Greyed control without a reason | src/features/settings/components/ServiceAccountsPanel.jsx:268, src/features/settings/components/ServiceAccountsPanel.jsx:401 | "Add domain" / "Add column" greyed while the field is empty; tooltip names the action only. | Minor: tooltip "Type a domain first" / "Type a column first" while greyed. |
| G13 | Missing validation | src/features/settings/components/VigilancePanel.jsx:113-116, src/features/settings/components/VigilancePanel.jsx:369 | The rewind date has no min/max: a future date or a very old one is sent as is. | max = now; ask the Service for its bounds (Service questions). |
| G14 | Inconsistency | src/features/settings/lib/vigilanceSummary.js:66, src/features/settings/components/VigilancePanel.jsx:212 | The page shows "paused" when is_paused, the summary PDF prints State from checkpoint.status (e.g. ACTIVE while paused). | Use the same status rule in vigilanceFrame (is_paused → PAUSED). |
| G15 | Wrong labels for the domain edited | src/features/settings/components/ServiceAccountsPanel.jsx:126, src/features/settings/components/ServiceAccountsPanel.jsx:771 | Canonical field labels follow the session's active domain (isCdr), not the domain tab being edited: a CDR target edited while the session is on bank shows bank labels, and vice versa. | getCanonicalColumns(activeDomain === "cdr"). |
| G16 | Dead code / redundant guards | src/features/settings/components/ServiceAccountsPanel.jsx:118 (readOnly never passed), src/features/settings/components/VigilancePanel.jsx:254, src/features/settings/components/VigilancePanel.jsx:274, src/features/settings/components/VigilancePanel.jsx:286 | StorageTargetEditor readOnly is never set; disabled={!canManage} / disabled={!onOpenFindings} can never be true where rendered. | Leave or tidy; no visible effect. |
| G17 | Refresh does nothing on the Vigilance tab | src/features/settings/components/SettingsWindowBody.jsx:101, src/features/settings/components/SettingsWindowBody.jsx:172 | The Settings footer Refresh bumps refreshSignal, which VigilancePanel does not take; the tab only refreshes on its 10 s poll. | Pass refreshSignal and call fetchHealth on change. |
| G18 | Findings check can fail by permission | src/features/settings/components/VigilancePanel.jsx:177, src/features/settings/components/SettingsWindowBody.jsx:48 | Run findings check calls GET /api/v1/reports/xvigilance (Service: reports:read or reports:read_system). An account with only graph:create or reports:read_evidence is refused, sees "Check failed", and Reports opens on a tab it cannot read. | Offer run/Show findings only with reports:read or reports:read_system (follow the Service's table, service-response-b62-b65-audit-2026-12-03.md:269). |
| G19 | Missing busy state | src/features/settings/components/ServiceAccountsPanel.jsx:786-791 | While the list loads, the page figures show 0 with no loading mark (the popup has one). | Show "–" or a loading note in the Stats while loading. |
| G20 | Demo route missing | src/dev/demo/demoService.js:683 | POST /auth/admin/service-accounts is answered with the list (method ignored), no client_secret: Create in the demo ends with "The Service returned no secret. Rotate it to get one." and adds nothing. | Answer POST with the new account and a demo client_secret (invented), keep it for the page. |
| G21 | Demo route missing | src/dev/demo/demoService.js:871-875 | PATCH /auth/admin/service-accounts/:id, DELETE /auth/admin/service-accounts/:id and POST /auth/admin/service-accounts/:id/rotate-secret have no route: the fallback ok({}) answers, nothing changes, rotate returns no secret ("…returned no secret. Rotate it again."). | Add the three routes (rotate returns an invented secret once; system account refusals with cannot_* codes). |
| G22 | Demo data thin | src/dev/demo/demoService.js:683 | The one demo account has no config (no storage targets) and there is no system account, so Inspect, the System badge/figure and the brief's Storage cannot be shown or captured. | Add a system account (is_system) and a bank storage target with auth_token_set to the demo list. |
| G23 | Demo state not kept | src/dev/demo/demoService.js:755-757 | xvigilance/state and /rewind are answered by the generic line 757; health always says is_paused false, so after "Engine off" the switch flips back while the notice says "Engine paused." | Keep is_paused for the page in the demo and send it in health. |
| G24 | Demo data mismatch | src/dev/demo/demoService.js:749, src/dev/demo/demoData.js:159 | Demo runs are fixed on 2026-12-01 08:00-09:00 UTC while demo system reports are dated relative to now (170 min apart): clicking a run very likely gives "No reports found". | Date the demo runs relative to now, inside the system reports' span. |
| G25 | Demo permission checks missing | src/dev/demo/demoService.js:683, 757 | No 403 for service-account routes without users:manage, nor for state/rewind without users:manage. | Refuse as the Service does (403 forbidden, permission users:manage). |

Checked and fine: Rotate and Delete ask first (src/features/settings/components/ServiceAccountsPanel.jsx:582, src/features/settings/components/ServiceAccountsPanel.jsx:599); Rotate is greyed for system accounts with a reason (src/features/settings/components/ServiceAccountsPanel.jsx:943); the secret and storage tokens are never written to browser storage (React state only; src/features/settings/lib/serviceAccounts.js:131-133 keeps only auth_token_set; src/features/settings/lib/serviceAccounts.js:176-182 sends the token only when typed, null on Clear, as B-2); the create sends no client_secret (B-3); busy states exist for create/update ("Creating…"/"Updating…"), the engine switch ("Updating…"), rewind ("Rewinding…", close blocked) and popups (no close while busy); the Service Accounts tab is hidden without users:manage and the engine switch / Re-analyze are hidden without users:manage (owner rule); the 10 s poll stops while the browser tab is hidden and never overlaps. generateClientSecret/tryGenerateClientSecret (src/features/settings/lib/serviceAccounts.js:221-237) are no longer used by the panel.

Demo routes used by these tabs: answered: GET /auth/admin/service-accounts (683), GET /api/v1/rules/catalog?domain=all&format=summary (674), GET /auth/admin/permissions (680), GET /api/v1/reports/xvigilance/health (747), GET /api/v1/reports/xvigilance?… (736-741), POST …/xvigilance/state and /rewind (757, generic). Missing (fallback ok({}) at 871-875 or wrong answer): POST /auth/admin/service-accounts (answered with the list), PATCH /auth/admin/service-accounts/:id, DELETE /auth/admin/service-accounts/:id, POST /auth/admin/service-accounts/:id/rotate-secret. See G20-G25.

### Service questions

1. Duplicate client ID: the Service answers 409 (service-response-2026-11-25.md:67). Does it carry code client_id_taken? Without it the app says "That username is already taken." (apiErrors.js:320).
2. Rotation: does POST …/rotate-secret stop the old secret at once, or is there an overlap? The manual (16:57) says "at once".
3. Which permissions may a non-superuser admin give a service account (service-only + held; users:manage and superuser:manage only by a superuser)? Could GET /auth/admin/permissions mark them (grantable / service_only) so the form can lock the rest?
4. Does "changing a storage host without a new secret drops the stored secret" (service-response-2026-11-25.md:246) also apply to service-account domains.*.storage_host / auth_token? If so the form should say "Changing the host clears the saved credential; enter it again".
5. Exact refusal codes for system accounts: cannot_deactivate_system_service_account and cannot_modify_system_service_account_secret, as worded in serviceAccounts.js:244-247?
6. B-4 (version / ETag) for service accounts is "Later": two admins editing one account still overwrite each other. Any date?
7. Linkx Vigilance health is open without a token (X-1). When it is closed, which permission will it need? The tab is shown to every account with graph:create.
8. Rewind: bounds for target_date (future, oldest allowed), refusal codes, and whether it records actor/reason (B-13).
9. Which values can checkpoint.status take besides active / inactive? The page shows any other as sent.
10. B-14 (ETag/304 or socket for the 10 s health poll) is "Later": still wanted?
