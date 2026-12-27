# Coverage sheet: Libraries

Status of this sheet: **done (2026-12-25).** Code gaps fixed the same day (window defaults and icon sets kept per account, shown as Personal; Reset and Remove icon ask first; countdowns shown; greyed reasons; failed saves and list reloads said; built-in rules without Remove; template download busy; GPU cautions shown; readable layout names; view-only hides Print table defaults and Icon sets; Help opens at the section; Source link hidden without config:read; demo rules upload/remove/template); chapters 18 (libraries) and 18a (libraries-defaults) rewritten from it, with messages (19), limits (21) and glossary (22). Open: S-13 of docs/service-request-source-window-2026-12-24.md (rule template path, upload without the whole configuration, refusal codes). Written from the code, read-only, by two readers; each row is one thing a user can see or do, marked against the manual: **Covered**, **Partial**, **Missing**, **CONFLICT**. Manual lines are given as 18:NN (chapter 18-libraries) and so on.

## Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Window shell, Rules, Report templates | 93 | 44 | 22 | 25 | 1 |
| B. Device libraries and window defaults | 200 | 56 | 64 | 76 | 4 |
| **All** | **293** | **100** | **86** | **101** | **5** |

## A. Window shell, Rules, Report templates

Status of this sheet: **inventory (2026-12-25), part A — window shell, Rules, Report templates, their Service routes and the demo Service.** Read-only; nothing in the project was changed.

Manual references are `chapter:line` in manual/chapters (18 = 18-libraries.md, 17 = 17-configuration.md, 19 = 19-messages.md, 21 = 21-reference.md, 22 = 22-glossary.md, 02 = 02-windows.md, 06c = 06c-source-dataframe.md, 00 = 00-about-this-manual.md). 03-shortcuts.md has no Libraries or rule entry (no shortcut opens Libraries; none exists in code either). Glossary entries that fit: 22:15 Active rule, 22:41 Device library, 22:83 Rule, 22:84 Rule set, 22:101 System library — all consistent with the code.

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Window shell | 28 | 14 | 4 | 9 | 1 |
| Rules | 45 | 22 | 13 | 10 | 0 |
| Report templates | 16 | 8 | 5 | 3 | 0 |
| Demo Service routes | 4 | 0 | 0 | 3 | 0 |
| **Total** | **93** | **44** | **22** | **25** | **1** |

### Window shell (src/features/libraries/components/LibrariesWindowBody.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| S1 | Launcher button opens Libraries; no permission; offered to view-only accounts too | src/workspace/components/launcherItems.js:65-70; src/workspace/state/workspaceTypes.js:22 | **Libraries** | 02:13, 02:21 | Covered |
| S2 | Who may open the window: everyone (device sections and Report templates have no gate); chapter sits in Part 4 "Administrators" | src/features/libraries/components/LibrariesWindowBody.jsx:34-42, 71 | — | 18:16-19; 00:21, 00:31 | Partial: chapter 18 never says that every account can open the window (00:34 says each chapter states who can use it); Part 4 placement suggests administrators only |
| S3 | One Libraries window; opening again brings it to the front | src/workspace/state/workspaceReducer.js:121-136 (existingWindow) | — | 02:21 | Covered |
| S4 | Opened from Configuration ▸ Rules | src/features/configuration/components/ConfigurationPanels.jsx:622; ConfigurationWindowBody.jsx:570 | **Manage rules** (tooltip "Upload or remove rules in the Libraries window") | 17:193 | Covered |
| S5 | Opened from Source ▸ dataframe step quick link, on Rules, window titled "Rules library" | src/features/source/components/steps/DataframeStep.jsx:230-237; SourceWindowBody.jsx:444-447 | **Rules library** / "Browse, create or edit the analysis rules available to this dataframe." | 06c:118-120 | CONFLICT: the manual repeats the link text "Browse, create or edit the analysis rules…", but Libraries can only list, upload and remove rules (no create, no edit) |
| S6 | Quick link greyed for Source / Target Mapping | DataframeStep.jsx:214-217, 230 | "Not used by Source / Target Mapping" | 19:173 | Covered |
| S7 | Window opened from Source keeps the title "Rules library" on every section (also Icon sets, Graph rendering…) | SourceWindowBody.jsx:446; workspaceReducer.js:58 | Rules library | 06c:120 | Partial: manual does not say the title stays when the section changes |
| S8 | A section request for a section the account cannot see is ignored; the window shows the first section it can see (Graph rendering without config:read) | src/features/libraries/components/LibrariesWindowBody.jsx:61-69, 71-73 | — | — | Missing |
| S9 | Last section remembered per window and kept on workspace restore (tab only) | src/features/libraries/components/LibrariesWindowBody.jsx:54, 74-78; src/workspace/lib/workspaceCopy.js:153-154 | — | 02:172 | Partial: "Where they were, as they were" does not say the section is kept |
| S10 | Header title and subtitle | src/features/libraries/components/LibrariesWindowBody.jsx:260-261 | "Libraries" / "Rule sets, window defaults, icon sets, rendering and report templates." | 18:10 | Covered |
| S11 | Header chip: Session (full id on hover) | src/features/libraries/components/LibrariesWindowBody.jsx:264-267 | "Session" / id or "not initialized" | — | Missing |
| S12 | Header chip: Scope of the section shown | src/features/libraries/components/LibrariesWindowBody.jsx:268-271 | "Scope" / "System" or "Device" | 18:14 | Covered |
| S13 | Section bar (aria "Library sections"), 7 sections with scope and description under each name | src/features/libraries/components/LibrariesWindowBody.jsx:34-42, 275-295 (290) | "Rules — System · Rule sets available to this session." · "Graph rendering — Device · GPU rendering for large graphs." · "Graph defaults — Device · Default graph settings." · "Table defaults — Device · Default table settings." · "Chart defaults — Device · Default chart settings." · "Icon sets — Device · Node icons for graphs." · "Report templates — System · Report and chart snap layouts." | 18:14, 18:23-31 | Covered |
| S14 | Rules section hidden without `config:read` | src/features/libraries/components/LibrariesWindowBody.jsx:35, 71 | — | 18:21; 21:211 | Covered |
| S15 | Footer scope text, System section, writer (`config:write`+`users:manage`) | src/features/libraries/components/LibrariesWindowBody.jsx:197, 307 | "System library. Applies to the whole session." | 18:21 | Covered |
| S16 | Footer scope text, System section, other accounts | src/features/libraries/components/LibrariesWindowBody.jsx:197, 307 | "System library. Applies to the whole session; read only." | 18:21 | Covered |
| S17 | Footer scope text, Device sections | src/features/libraries/components/LibrariesWindowBody.jsx:198, 307 | "Device library. Applies to this browser on this device only." | 18:21 | Covered |
| S18 | Footer on Report templates for a writer says the library applies to the session without "read only", though no one can change templates | src/features/libraries/components/LibrariesWindowBody.jsx:197 | "System library. Applies to the whole session." | 18:18 ("Report templates: no one yet") | Partial: manual and footer disagree in spirit for writers (see Code gaps) |
| S19 | Footer **Reload** (Rules section only) | src/features/libraries/components/LibrariesWindowBody.jsx:310-312, 94-105 | **Reload** | 18:48 | Covered |
| S20 | Reload greyed while busy or before the session exists, without saying why | src/features/libraries/components/LibrariesWindowBody.jsx:311 | — | — | Missing |
| S21 | Rule catalogue loaded automatically once when the session carries none | src/features/libraries/components/LibrariesWindowBody.jsx:107-113 | — | — | Missing |
| S22 | Busy overlay while the list loads | src/features/libraries/components/LibrariesWindowBody.jsx:95, 316 | "Loading rules…" | — | Missing |
| S23 | Busy overlay while a rule uploads | src/features/libraries/components/LibrariesWindowBody.jsx:139, 316 | "Uploading rule…" | — | Missing |
| S24 | Busy overlay while a rule is removed | src/features/libraries/components/LibrariesWindowBody.jsx:165, 316 | "Removing rule “…”…" | — | Missing |
| S25 | Notice when the load answer is refused (warning) | src/features/libraries/components/LibrariesWindowBody.jsx:99 | **Rules not loaded**: Service message, or "Could not load configuration. Try again." | — | Missing (neither 18 Troubleshooting nor 19) |
| S26 | Notice when the load request fails (error) | src/features/libraries/components/LibrariesWindowBody.jsx:101; configModel.js:469-486 | **Rules not loaded**: e.g. "Could not load configuration. Try again." or a refusal such as "Your account lacks the “…” permission." | 19:19 (generic refusal only) | Missing |
| S27 | Window Help button (title bar and dock) | src/workspace/components/WindowHelpButton.jsx:14-35; WorkspaceWindow.jsx:646; WindowDock.jsx:195 | tooltip "Help for this window", aria "Help for Libraries" | 02:36, 02:68; 18:7 (windows: window/libraries) | Covered |
| S28 | Help opens chapter 18 at its top whatever section is shown (the body sets no data-help-surface) | src/features/libraries/components/LibrariesWindowBody.jsx:254; WindowHelpButton.jsx:20-21 | — | 02:36 ("In Settings and Configuration, it opens at the tab you are on") | Covered (consistent: Libraries not named as section-aware) |

### Rules (RulesLibraryPanel.jsx, lib/rulesLibrary.js)

Service routes: `POST /configuration {id:"load", session_id}` (list; configurationApi.js:25-28), multipart `POST /configuration` `id=save` + `rule_file` + `rule_name` + the session configuration's fields (upload; :61-80), multipart `POST /configuration` `id=remove_rule` + `rule_name` (remove; :82-91), `GET /api/v1/rules/template` as a blob (template; LibrariesWindowBody.jsx:180). Backend entries: B-16 (rule template, Built per service-response-2026-11-25 §B-16, `config:read`), B-60 (rule upload/removal/active rule need `config:write`+`users:manage`, live 2026-12-02), round 4 (docs/backend-requests.md:739, 743: "a code for refused rule uploads" — Next), docs/backend-requests.md:20, 57 (routes, `config:write` for `remove_rule`). B-34 concerns icon sets (part B).

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| R1 | Rules page header | src/features/libraries/components/RulesLibraryPanel.jsx:21-34, 84 | eyebrow "Rules library", title "Rule sets", "The rule sets loaded for this session. The active one is chosen in Configuration → Rules." | 18:35, 18:48 | Covered |
| R2 | Figure: Loaded | src/features/libraries/components/RulesLibraryPanel.jsx:86 | "Loaded" n "rule sets" | 18:37 | Covered |
| R3 | Figure: Built-in | src/features/libraries/components/RulesLibraryPanel.jsx:87 | "Built-in" n "kept by the Service" | 18:37 | Covered |
| R4 | Figure: Custom | src/features/libraries/components/RulesLibraryPanel.jsx:88 | "Custom" n "uploaded" | 18:37 | Covered |
| R5 | Figure: Active rule, with empty state | src/features/libraries/components/RulesLibraryPanel.jsx:89 | "Active rule" name "in use" / "—" "none chosen" | 18:37 | Partial: "none chosen" state not described |
| R6 | Block heading | src/features/libraries/components/RulesLibraryPanel.jsx:94-95 | "Rule sets" / "Every rule set this session can apply." | 18:37 | Covered |
| R7 | **Choose active rule** (writers only: `config:write`+`users:manage`) opens Configuration ▸ Rules | src/features/libraries/components/RulesLibraryPanel.jsx:97-101; src/features/libraries/components/LibrariesWindowBody.jsx:191-195 | **Choose active rule** (tooltip "Choose the active rule in Configuration → Rules") | 18:48; 17:187 | Partial: 18:48 does not say only accounts with `config:write` and `users:manage` see it |
| R8 | Filter box (case-insensitive, part of the name, 120 characters) | src/features/libraries/components/RulesLibraryPanel.jsx:103-113, 61-62 | placeholder "Filter rules" | 18:37 | Partial: the 120-character limit is not in 18 or 21 |
| R9 | Table columns | src/features/libraries/components/RulesLibraryPanel.jsx:117 | "Rule" · "Type" · "Status" | 18:37 | Covered |
| R10 | Type badge | src/features/libraries/components/RulesLibraryPanel.jsx:125 | "Built-in" / "Custom" | 18:37 | Covered |
| R11 | Status | src/features/libraries/components/RulesLibraryPanel.jsx:126 | "Active" / "Available" | 18:37 | Covered |
| R12 | Empty list | src/features/libraries/components/RulesLibraryPanel.jsx:121 | "No rules loaded for this session." | — | Missing |
| R13 | No filter match | src/features/libraries/components/RulesLibraryPanel.jsx:121 | "No rule matches the filter." | — | Missing |
| R14 | A rule the Service refused as built-in is marked Built-in from then on, until sign-out (learned from the refusal text) | src/features/libraries/lib/rulesLibrary.js:27-54; src/features/libraries/components/LibrariesWindowBody.jsx:159-161; WorkspaceFrame.jsx:26 | — | — | Missing |
| R15 | **Remove** on every row, built-in rows too (writers only) | src/features/libraries/components/RulesLibraryPanel.jsx:127-140 | **Remove** | 18:46 ("To remove a custom rule…") | Partial: manual implies only custom rows have it; built-in rows show it too (refused by the Service) |
| R16 | Remove tooltip | src/features/libraries/components/RulesLibraryPanel.jsx:134 | "Built-in rules are kept by the Service; removal will be refused." / "Remove <name>" | 18:124 | Covered |
| R17 | Two-click confirmation | src/features/libraries/components/RulesLibraryPanel.jsx:66-73, 137 | **Confirm remove** | 18:46 | Covered |
| R18 | Confirmation hint | src/features/libraries/components/RulesLibraryPanel.jsx:146 | "Click “Confirm remove” to permanently remove “…”." | 18:46 | Covered |
| R19 | Confirmation lapses after 6 seconds | src/features/libraries/components/RulesLibraryPanel.jsx:45-50 | — | — | Missing |
| R20 | Remove greyed while busy | src/features/libraries/components/RulesLibraryPanel.jsx:133 | — | — | Missing |
| R21 | Removal success notice | src/features/libraries/components/LibrariesWindowBody.jsx:171 | **Rule removed**: "Rule “…” was removed." | 18:46 | Partial: notice not quoted |
| R22 | Removal of a built-in rule refused (warning) | src/features/libraries/components/LibrariesWindowBody.jsx:159-162, 168, 173 | **Built-in rule**: the Service message (any message matching "built-in") | 18:46 | Partial: title and that the row is then marked Built-in are not said |
| R23 | Other removal refusal (warning) | src/features/libraries/components/LibrariesWindowBody.jsx:162, 168, 173; src/services/configurationApi.js:82-91 | **Rule removal**: Service message, or "Could not remove the selected rule. Try again." | — | Missing |
| R24 | Permission notice on remove | src/features/libraries/components/LibrariesWindowBody.jsx:155-157 | **Permission denied**: "Removing a rule needs config:write and users:manage." | 18:123 | Covered (unreachable today: the button is hidden without both) |
| R25 | Upload block shown only with `config:write`+`users:manage` | src/features/libraries/components/RulesLibraryPanel.jsx:149-150, 182 | — | 18:18 | Partial: the procedure 18:39-44 does not say who sees **Upload a rule** |
| R26 | Upload block heading | src/features/libraries/components/RulesLibraryPanel.jsx:152-153 | "Upload a rule" / "A JSON rule file. It becomes available to every Source window of this session." | 18:42, 18:44 | Covered |
| R27 | Rule file field (.json, application/json) | src/features/libraries/components/RulesLibraryPanel.jsx:158-166 | "Rule file (JSON)" | 18:42 | Covered |
| R28 | Rule name field (optional, 120 characters, sanitised; sent empty when blank) | src/features/libraries/components/RulesLibraryPanel.jsx:168-176; configurationApi.js:76 | "Rule name" (placeholder "Rule name") | 18:43 | Partial: limit and what a blank name means (file name? Service default?) not said |
| R29 | **Upload rule** greyed until a file is chosen and while busy | src/features/libraries/components/RulesLibraryPanel.jsx:154 | **Upload rule** | 18:44 | Partial: greyed state not explained |
| R30 | Form cleared after a successful upload | src/features/libraries/components/RulesLibraryPanel.jsx:75-79 | — | — | Missing |
| R31 | Rule template link (writers only) downloads `Linkx_Rules_Template.zip` from `GET /api/v1/rules/template` | src/features/libraries/components/RulesLibraryPanel.jsx:179; src/features/libraries/components/LibrariesWindowBody.jsx:177-190; src/features/libraries/lib/rulesLibrary.js:80-81 | **Get the latest rule template** | 18:41 | Partial: manual does not say it is a ZIP file nor that only writers see it |
| R32 | Template not on the Service (404) | src/features/libraries/components/LibrariesWindowBody.jsx:188 | **Rule template**: "The Service has no rule template." | 18:125 | Covered |
| R33 | Template download failed otherwise | src/features/libraries/components/LibrariesWindowBody.jsx:188 | **Rule template**: "The rule template could not be downloaded." | — | Missing |
| R34 | Upload success notice | src/features/libraries/components/LibrariesWindowBody.jsx:145 | **Rule uploaded**: "Rule uploaded successfully." | 18:44 | Covered |
| R35 | Upload answer refused (warning) | src/features/libraries/components/LibrariesWindowBody.jsx:141-143; configurationApi.js:77-79 | **Rule upload**: Service message, or "Rule upload failed." | 19:938 | Partial: title **Rule upload** and that the Service text is shown are not said |
| R36 | Upload request fails (error), reserved rule name | src/features/libraries/components/LibrariesWindowBody.jsx:149; src/services/apiErrors.js:171, 212-215 | **Rule upload failed**: "“<name>”: This rule name belongs to a built-in rule set. Choose another." (without a name: no prefix) | 19:939 | Partial: the “name”: prefix and the notice title are not shown |
| R37 | Upload request fails (error), reserved relationship name | src/features/libraries/components/LibrariesWindowBody.jsx:149; apiErrors.js:212-215 | **Rule upload failed**: "“<name>”: A relationship in this rule is a built-in pattern. Rename it." | 19:940 | Partial: as above |
| R38 | Upload request fails (error), other | src/features/libraries/components/LibrariesWindowBody.jsx:149; configModel.js:480, 482-485 | **Rule upload failed**: refusal text, Service detail, or "Rule upload failed." | 19:938; 19:19 | Covered |
| R39 | Permission notice on upload | src/features/libraries/components/LibrariesWindowBody.jsx:134-137 | **Permission denied**: "Uploading a rule needs config:write and users:manage." | 18:123 | Covered (unreachable today: the block is hidden without both) |
| R40 | Session not ready (upload or remove) | src/features/libraries/components/LibrariesWindowBody.jsx:116-119 | **Session not ready**: "The analysis session is not initialized yet." | 18:126 | Covered |
| R41 | After an upload or removal: rule list taken from the answer, or loaded again; only the rule keys are taken (Configuration's unsaved draft is left alone) | src/features/libraries/components/LibrariesWindowBody.jsx:80-90, 123-126 | — | — | Missing |
| R42 | Upload sends the session's confirmed configuration (domain included, column lists left out) with the file as a `save` | src/features/libraries/lib/rulesLibrary.js:67-78; configurationApi.js:59-80 | — | — | Missing (not visible, but a shared-configuration write: see Service questions) |
| R43 | Who may change rules: `config:write` and `users:manage` | src/features/libraries/components/LibrariesWindowBody.jsx:48-51 | — | 18:18; 21:212 | Covered |
| R44 | Who may read rules: `config:read` | src/features/libraries/components/LibrariesWindowBody.jsx:47, 35 | — | 18:21; 21:211 | Covered |
| R45 | Locked page (unreachable: section is hidden without `config:read`) | src/features/libraries/components/RulesLibraryPanel.jsx:52-59 | "Rule sets", pill "Requires config:read", "You need config:read to view the rules library." | 18:21 | Covered (manual says hidden; this page never shows) |

### Report templates (ReportTemplatesPanel.jsx)

No Service route: the templates are built into the app (reportTemplates.js, chartSnapTemplates.js).

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| T1 | Section shown to every account, scope System, nothing to change | src/features/libraries/components/LibrariesWindowBody.jsx:41 | "Report templates" | 18:18, 18:31 | Covered |
| T2 | Page header | src/features/libraries/components/ReportTemplatesPanel.jsx:18-20, 28-37 | eyebrow "Reports", title "Report templates", "The layouts graph reports, tabular reports and chart snaps are drawn in. Built-in templates cannot be changed or removed." | 18:117 | Covered |
| T3 | Figure: Templates | src/features/libraries/components/ReportTemplatesPanel.jsx:39 | "Templates" n "available" | — | Missing |
| T4 | Figure: Built-in | src/features/libraries/components/ReportTemplatesPanel.jsx:40 | "Built-in" n "cannot be changed" | 18:117 | Partial: figure not named |
| T5 | Figure: Defaults | src/features/libraries/components/ReportTemplatesPanel.jsx:41 | "Defaults" n "one per kind of report" | 18:117 | Partial: figure not named |
| T6 | Figure: Kinds | src/features/libraries/components/ReportTemplatesPanel.jsx:42 | "Kinds" "Graph report, Table, Chart snap" / "3 kinds" | — | Missing |
| T7 | Block heading | src/features/libraries/components/ReportTemplatesPanel.jsx:45 | "Available templates" / "Each with a preview of a page drawn in it." | 18:117 | Covered |
| T8 | The three templates | src/features/graph/report/reportTemplates.js:12-36; src/features/chart/lib/chartSnapTemplates.js:13-21 | "NBE LinkX Graph Report" (Graph report) · "NBE LinkX Table" (Table) · "NBE LinkX Chart Snap" (Chart snap) | 18:117 | Partial: names and kinds not listed |
| T9 | Preview image | src/features/libraries/components/ReportTemplatesPanel.jsx:49 | alt "<name> preview" | 18:117 | Covered |
| T10 | Default badge | src/features/libraries/components/ReportTemplatesPanel.jsx:53 | "Default" | 18:117 | Covered |
| T11 | Origin badge | src/features/libraries/components/ReportTemplatesPanel.jsx:54 | "Built-in" / "Uploaded" | 18:117 | Partial: badge not named |
| T12 | Template description | src/features/libraries/components/ReportTemplatesPanel.jsx:56 | per template | 18:117 | Covered |
| T13 | Facts | src/features/libraries/components/ReportTemplatesPanel.jsx:57-64 | "Kind" · "Version" · "Used by" (e.g. "Graph window ▸ Export ▸ Generate report…; Reports ▸ Download report", "Table window ▸ Export ▸ Print table…", "Chart window ▸ Export ▸ Take snaps… and Print charts") | 18:117 | Covered |
| T14 | Expandable section list | src/features/libraries/components/ReportTemplatesPanel.jsx:65-70 | "<n> sections" | — | Missing |
| T15 | Coming-later hint | src/features/libraries/components/ReportTemplatesPanel.jsx:75 | "Uploading your own templates and choosing one per kind are coming later." | 18:117 | Covered |
| T16 | No screenshot of Report templates | manual/images (libraries-rules.png, libraries-icons.png only) | — | — | Partial: optional; no image |

### Demo Service (src/dev/demo/)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| D1 | Rules list: `POST /configuration {id:"load"}` answered with `rule_names`, `builtin_rules`, `active_rule` | src/dev/demo/demoService.js:515-520, 566; demoData.js:83-84 | — | n/a | Answered |
| D2 | Rule upload: multipart `POST /configuration` (`id=save`, `rule_file`, `rule_name`) | demoService.js:22-25 (readBody reads only string bodies), 520 | — | n/a | MISSING: FormData body read as null, answered as a load: "Rule uploaded" shows, list unchanged |
| D3 | Rule removal: multipart `POST /configuration` (`id=remove_rule`) | demoService.js:22-25, 520 | — | n/a | MISSING: answered as a load: "Rule removed" shows, rule stays; built-in refusal never shown |
| D4 | Rule template: `GET /api/v1/rules/template` | demoService.js:802-806 (fallback `ok({})`) | — | n/a | MISSING: fallback JSON `{"message":"success","results":{}}` is saved as Linkx_Rules_Template.zip |

### Code gaps

1. **Demo Service cannot upload or remove rules** — src/dev/demo/demoService.js:22-25 reads only string bodies, so the multipart `POST /configuration` of an upload (src/services/configurationApi.js:61-80) or a removal (:82-91) reaches configurationRoute (demoService.js:515-520) with `body = null` and is answered as a load. The demo shows **Rule uploaded** / **Rule removed** while the list does not change, and never shows the built-in refusal. *Fix:* read `FormData` in readBody (`init.body instanceof FormData` → `Object.fromEntries`), then in configurationRoute handle `id=remove_rule` (refuse built-ins with the Service's message, e.g. `rule 'FUND_FLOW' is built-in…`; check `config:write`+`users:manage`) and `id=save` with `rule_file` (add `rule_name` or the file name to a per-session rule list; refuse a built-in name with `code: 'rule_name_reserved', name`).
2. **Demo Service has no rule template** — `GET /api/v1/rules/template` falls to the fallback `ok({})` (demoService.js:802-806); the browser saves a JSON body as `Linkx_Rules_Template.zip`. *Fix:* answer with a small invented ZIP (or a 404 to demonstrate "The Service has no rule template.").
3. **Source link promises what Libraries cannot do** — src/features/source/components/steps/DataframeStep.jsx:234 "Browse, create or edit the analysis rules available to this dataframe." Libraries only lists, uploads and removes. *Fix (Source window, owner to decide; not part of Libraries):* "Browse, upload or remove the rule sets of this session." and update 06c:120.
4. **Source "Rules library" link shown to accounts without `config:read`** — DataframeStep.jsx:230 has no gate (unlike **Open configuration** at :220). Without `config:read` the request for Rules is ignored (LibrariesWindowBody.jsx:67) and the window opens on Graph rendering but titled "Rules library". Owner rule: hide what cannot be used. *Fix (Source window):* pass `onOpenLibrary` only when `configAccess.canRead` (SourceWindowBody.jsx:2140), as for onOpenConfiguration.
5. **Window title "Rules library" sticks** — SourceWindowBody.jsx:446 sets `customTitle` on a new Libraries window; it stays when the user moves to Icon sets, Graph rendering, etc. *Fix:* drop the custom title (open plain Libraries on Rules), or clear it on the first section change.
6. **Remove offered on built-in rules** — RulesLibraryPanel.jsx:128-139: the button is enabled on rows already known to be built-in and only the tooltip warns; the user arms and confirms an action the Service will refuse. *Fix:* hide Remove on `rule.builtin` rows (or disable it with a visible reason), per "hide what an account cannot use".
7. **Success told even when the list could not be refreshed** — LibrariesWindowBody.jsx:123-126 calls refreshRules, which swallows failure (:87, `.catch(() => null)`), then :145/:171 notify success; the list can then show a removed rule or miss an uploaded one with no hint. *Fix:* when `refreshRules()` returns false, add "…; the list could not be reloaded. Use Reload." to the notice.
8. **Greyed controls without a reason** — Reload (LibrariesWindowBody.jsx:311: busy or no session), Upload rule (RulesLibraryPanel.jsx:154: no file), Remove (:133: busy). *Fix:* `title` texts, e.g. "Choose a rule file first", "Waiting for the analysis session".
9. **No busy state for the template download** — LibrariesWindowBody.jsx:178-190: no overlay or disabled link; a slow download can be clicked repeatedly. *Fix:* set busy "Downloading rule template…" around the fetch.
10. **Template link hidden from readers although the Service allows `config:read`** — RulesLibraryPanel.jsx:150, 179 (writers only); docs/service-response-2026-11-25.md:116 gives `GET /api/v1/rules/template` to `config:read`. Not a defect under the owner rule (readers cannot upload), but the link's `disabled={!canWrite}` (:179) and the inputs' `disabled={!canWrite}` (:164, :174) are dead code inside a block rendered only when canWrite. *Fix:* none needed; optional clean-up.
11. **Unreachable texts** — the locked page (RulesLibraryPanel.jsx:52-59), the **Permission denied** notices (LibrariesWindowBody.jsx:134-137, 155-157) and the pending "Coming soon / Not here yet" page (:202-224, :290; no section has `pending`) cannot show today. The manual still lists the permission notices (18:123). *Fix:* keep as defensive guards but drop 18:123 from Troubleshooting, or keep it with "(should not appear)"; remove the pending branch and the stale comment at :28-30 ("Only Rules is live").
12. **Stale comment** — RulesLibraryPanel.jsx:96 "Configuration ▸ Rules is shown with config:write only (2026-11-29)" — since B-60 it needs `config:write`+`users:manage` (manual 17:187). Code is right (canWrite); comment only.
13. **Footer on Report templates** — LibrariesWindowBody.jsx:197: a writer reads "System library. Applies to the whole session." on Report templates, which no one can change (18:18). *Fix:* give sections a `readOnly` flag so templates always say "; read only." (or "Built in; cannot be changed.").
14. **Rule upload is also a full configuration save** — src/features/libraries/lib/rulesLibrary.js:70-78 + configurationApi.js:61-80 send the session's confirmed configuration fields with `id=save`. If another administrator saved a newer configuration meanwhile, an upload from an older session copy may write it back. *Fix:* Service question (below); frontend could send only `id`, `session_id`, `rule_file`, `rule_name` if the Service accepts that.
15. **Built-in detection by text match** — LibrariesWindowBody.jsx:160 (`/built-?in/i`) and rulesLibrary.js:51-54 (`rule\s+'([^']+)'`) depend on the wording of the Service's message. *Fix:* use a refusal `code` once the Service sends one (round 4 "rule-upload codes: Next"; none for remove_rule).
16. **Remove confirmation lapses silently after 6 s** — RulesLibraryPanel.jsx:46-50; the hint disappears with no notice. Minor; mention in the manual (18:46) rather than change.
17. **Help opens at the top of chapter 18** — the Libraries body sets no `data-help-surface` (LibrariesWindowBody.jsx:254), so Help never lands on the section shown, unlike Settings/Configuration. *Fix:* `data-help-surface={'libraries/' + activeSection.id}`, add `libraries/rules` … to the chapter front matter and give the 18 headings matching ids (`{#rules}` exists implicitly only if the slug matches).

### Service questions

1. **Rule template path:** docs/service-response-2026-11-25.md:116 says `GET /api/v1/rules/template`; docs/service-response-b62-b65-audit-2026-12-03.md:254 lists `GET /api/rules/template`. Which is live? (B-16 is marked Built; the frontend calls `/api/v1/rules/template`.) What file type is it (ZIP as the frontend names it)?
2. **Rule upload without the whole configuration:** does `POST /configuration` `id=save` with `rule_file` also save the other form fields sent with it? Can the frontend send only `id`, `session_id`, `rule_file`, `rule_name`? (avoids overwriting a newer shared configuration; Code gap 14)
3. **Blank rule name:** with `rule_name` empty, which name does the Service give the rule (file name, a name inside the JSON)? Is the name limited (the frontend allows 120 characters)?
4. **Upload refusal codes:** round 4 promised rule-upload codes ("Next"); are `rule_name_reserved` / `relationship_name_reserved` live, and which other codes (invalid JSON, schema error, size limit, duplicate name)? Is there a file size limit?
5. **Removal refusal code:** `remove_rule` of a built-in rule is told by message text only ("rule 'X' is built-in…"). Can it carry `code` (e.g. `rule_builtin`) and `name`?
6. **Built-in flag in the catalogue:** does `load` always send `builtin_rules` (or equivalent), so the frontend need not learn built-ins from refusals?
7. **Removing the active rule or a rule in use:** what happens when the active rule, or a rule a domain's Rule set / a running job uses, is removed? Refused, or the active rule reset (to what)?
8. **Scope of a rule:** "available to every Source window of this session" — is an uploaded rule kept per session, per domain or for everyone, and does it survive a Service restart?
9. **Audit:** are rule uploads and removals recorded in the Service's audit log (who, when, which file)?

## B. Device libraries and window defaults

Status of this sheet: **inventory (2026-12-25), part B: Graph rendering, GPU benchmark, Graph defaults, Table defaults, Chart defaults, Icon sets, and the Libraries theme tokens as far as users see them.** Read-only; nothing in the project was changed.

Abbreviations (all under src/features/libraries/components/ unless a path is given): LWB = LibrariesWindowBody.jsx · GRP = GraphRenderingPanel.jsx · GBP = GpuBenchmarkPage.jsx · GDP = GraphDefaultsPanel.jsx · TDP = TableDefaultsPanel.jsx · CDP = ChartDefaultsPanel.jsx · ISP = IconSetsPanel.jsx. Other files: benchmarkView.js = src/features/libraries/lib/; gpuBenchmark.js, rendererPreference.js, graphDefaults.js, overlayPrefs.js, iconSets.js, graphSettings.js, graphGeo.js, useActiveGraph.js, useGraphLoading.js = src/features/graph/lib/ (useGraphLoading in components/); GraphWindowBody.jsx, GraphAdjustBox.jsx, panel/GraphPanels.jsx = src/features/graph/components/; tableDefaults.js, tableRows.js = src/features/table/lib/; TableWindowBody.jsx = src/features/table/components/; chartDefaults.js, chartState.js, chartColors.js, chartMetrics.js = src/features/chart/lib/; ChartWindowBody.jsx = src/features/chart/components/; gpuCapability.js = src/shared/device/; useViewOnly.js = src/auth/; launcherItems.js = src/workspace/components/; configuration.css = src/styles/features/. Manual references are chapter:line, where 18 = manual/chapters/18-libraries.md, 08 = 08-graph.md, 08c = 08c-graph-panel.md, 10 = 10-table-and-chart.md, 10a = 10a-chart-window.md, 19 = 19-messages.md, 21 = 21-reference.md, 22 = 22-glossary.md, 03 = 03-shortcuts.md (03, 06c and 19 hold nothing on these sections apart from the Graph notices in 19:407-409).

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Device sections in the window frame (LibrariesWindowBody.jsx) | 9 | 8 | 1 | 0 | 0 |
| Graph rendering (GraphRenderingPanel.jsx) | 42 | 7 | 17 | 18 | 0 |
| GPU benchmark page (GpuBenchmarkPage.jsx, benchmarkView.js) | 23 | 3 | 5 | 15 | 0 |
| Graph defaults (GraphDefaultsPanel.jsx) | 39 | 12 | 15 | 12 | 0 |
| Table defaults (TableDefaultsPanel.jsx) | 20 | 8 | 4 | 5 | 3 |
| Chart defaults (ChartDefaultsPanel.jsx) | 20 | 7 | 6 | 6 | 1 |
| Icon sets (IconSetsPanel.jsx, iconSets.js) | 42 | 11 | 16 | 15 | 0 |
| Theme tokens (libraries-tokens.css, librariesThemeTokens.js) — only what users see | 5 | 0 | 0 | 5 | 0 |
| **Total** | **200** | **56** | **64** | **76** | **4** |

### Device sections in the window frame (LibrariesWindowBody.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Tab "Graph rendering" in the section rail, with scope and description | LWB:36, LWB:289-290 | Graph rendering · Device · GPU rendering for large graphs. | 18:26 | Covered |
| 2 | Tab "Graph defaults" | LWB:37 | Graph defaults · Device · Default graph settings. | 18:27 | Covered |
| 3 | Tab "Table defaults" | LWB:38 | Table defaults · Device · Default table settings. | 18:28 | Covered |
| 4 | Tab "Chart defaults" | LWB:39 | Chart defaults · Device · Default chart settings. | 18:29 | Covered |
| 5 | Tab "Icon sets" | LWB:40 | Icon sets · Device · Node icons for graphs. | 18:30 | Covered |
| 6 | Gate: device sections carry no permission; every account that opens Libraries sees them (launcher item has no permission) | LWB:31-41, launcherItems.js:65-70 | — | 18:19 ("Who changes it: You") | Covered |
| 7 | Header scope chip shows "Device" on these tabs | LWB:268-270 | Scope · Device | 18:14 | Covered |
| 8 | Footer note on device tabs | LWB:198, LWB:307 | Device library. Applies to this browser on this device only. | 18:21 | Covered |
| 9 | Last section kept per window (reopening shows the same tab); request from a Graph notice opens Graph rendering directly | LWB:54, LWB:63-69, LWB:74-78; GraphWindowBody.jsx:366-368 | Open Libraries | 08:225-226, 19:407-408 (button named); tab memory not said | Partial |

### Graph rendering (GraphRenderingPanel.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Hero eyebrow / title, switches with GPU state | GRP:113-114 | Graph rendering — "GPU drawing" or "Standard drawing" | 18:52 (topic only) | Partial |
| 2 | Hero pill, three states | GRP:104-106, 115 | GPU off · GPU on · GPU chosen, not in use | — | Missing |
| 3 | Hero meta | GRP:116 | How Graph windows are drawn. The choice applies to this browser only. | 18:52 | Covered |
| 4 | Stat "GPU drawing" with status word (green only when usable without cautions) | GRP:124, GRP:25-54 | Available · Available, may be slow · Not in use · Not confirmed · Not available now · Test failed · Paused — note "in this browser" | 18:127 (only "Not available now") | Partial |
| 5 | Stat "Last checked" (time of last capability check, per tab) | GRP:125 | Last checked · — · kept for this browser tab | — | Missing |
| 6 | Status text: hardware | GRP:26 | The browser draws with the graphics card. | — | Missing |
| 7 | Status text: unnamed hardware | GRP:27 | The browser draws with graphics hardware, but hides which card. | — | Missing |
| 8 | Status text: caveat | GRP:28 | The browser can draw with the graphics card, but expects it to be slow. | — | Missing |
| 9 | Status text: software (shown as reason when not usable) | GRP:31 | The browser is drawing in software, without the graphics card. This does not mean the computer has none. | — | Missing |
| 10 | Status text: unconfirmed | GRP:36 | The browser will not confirm that it draws with a graphics card. This does not mean the computer has none. | — | Missing |
| 11 | Status text: no WebGL 2 | GRP:41 | The browser is not offering WebGL 2 to this page. It may be turned off, blocked after a fault, or not supported. This does not mean the computer has no graphics card. | 18:127 (symptom only) | Partial |
| 12 | Status text: draw test failed | GRP:46 | The browser offers the graphics card, but the draw test did not finish. | — | Missing |
| 13 | Status text: paused after a GPU failure in a graph | GRP:51 | A graph could not be drawn with the GPU, so GPU drawing is paused in this browser tab. This can follow sleep, a driver restart or a browser fault. | 08:227, 08:667, 19:409 (the notice, not this page state) | Partial |
| 14 | "What you can try" list (browser steps) | GRP:17-22, 147-151 | In the browser settings, turn on graphics (hardware) acceleration, then restart the browser. · Update the graphics driver. · A remote desktop or virtual machine often cannot use the computer's graphics card. · To see what the browser uses, open chrome://gpu, edge://gpu or about:support (Firefox). | 18:60 (acceleration, driver only) | Partial |
| 15 | Retry steps (no WebGL 2 / test failed) | GRP:23 | Restart the browser, then press Check again. (+ the list above) | 18:60, 18:127 | Partial |
| 16 | Paused steps | GRP:52 | Press Check again to try once more. · If it keeps happening, turn GPU drawing off or update the graphics driver. | 08:667 | Partial |
| 17 | Block "Drawing" description | GRP:131 | GPU drawing is off by default. It can be turned on when the browser can use the graphics card. | 18:52 | Covered |
| 18 | Button "Check again" (only while not usable; re-probes; no busy text) | GRP:132-134 | Check again | 18:60, 18:127 | Covered |
| 19 | Switch "Use the GPU for graphs" with description (benchmark sentence only until measured) | GRP:137-144 | Use the GPU for graphs — Can be faster for large graphs. Turning it on first runs a short benchmark that sets how many nodes this computer can show. If the GPU fails, graphs switch back to standard drawing on their own. | 18:56-57 | Covered |
| 20 | Switch greyed when GPU not usable and not chosen; a chosen switch can always be turned off | GRP:142 | (reason shown below it) | 18:52 ("can be turned on when…"); "can always be turned off" not said | Partial |
| 21 | Turning the switch on without a measured benchmark opens the benchmark page (turnOn) instead of switching | GRP:96-99 | — | 18:57 | Covered |
| 22 | Turning it off: immediate, no question | GRP:98; rendererPreference.js:22-28 | — | — | Missing |
| 23 | Reason line under the switch when not usable | GRP:101-102, 146 | (the status text) | 18:60 | Partial |
| 24 | Hint when chosen but unusable | GRP:152-154 | You chose GPU drawing, but it cannot be used now, so standard drawing is used. You can leave the choice on or turn it off. | 18:60 ("falls back to standard drawing") | Partial |
| 25 | Current renderer line | GRP:155-157 | Graphs are drawn with the GPU. / Graphs are drawn with standard drawing. | — | Missing |
| 26 | Temporary limit hint (GPU on, no benchmark) | GRP:158-162; gpuBenchmark.js:101 | GPU graphs use a temporary limit of 5,000 nodes until the benchmark is run. | 08:217, 21:78 (limit), not the hint | Partial |
| 27 | Block "Benchmark" description | GRP:167 | Sets how many nodes a GPU graph may show on this computer. Kept in this browser; run it again whenever you like. | 18:60 | Covered |
| 28 | Button "Copy details" (plain text for support to clipboard) with feedback, back after 2.5 s | GRP:60-76, 170; benchmarkView.js:11-27 | Copy details → Copied / Could not copy | — | Missing |
| 29 | What "Copy details" copies: browser user agent, screen size, GPU check, reasons, choice, limits, benchmark steps (no names, addresses or session) | benchmarkView.js:11-27 | Linkx graph rendering details … | — | Missing |
| 30 | Button "Run benchmark" / "Run again" (greyed when the GPU is not usable; no own reason) | GRP:171-173 | Run benchmark · Run again | 18:60 | Partial |
| 31 | Unfinished-run warning (browser froze or closed during a run, mark older than 60 s) | GRP:178-182; gpuBenchmark.js:149-157 | The last benchmark did not finish: the browser stopped at N nodes. The result below is from before. | — | Missing |
| 32 | Measured result | GRP:183-187 | Up to N nodes; may be slow above M. | 18:57 (what it sets), 21:78 | Partial |
| 33 | Unsuitable result | GRP:188-190 | Standard drawing suits this computer better: 2,000 nodes were too slow with the GPU. | — | Missing |
| 34 | Never run | GRP:191 | Not run yet. | — | Missing |
| 35 | Out-of-date notice (card or browser version changed) | GRP:192; gpuBenchmark.js:125-130 | This result may be out of date: the graphics card in use changed, and the browser was updated (Chrome 156 to Chrome 157). | 18:62 (only the map-halo case) | Partial |
| 36 | Per-size result list | GRP:195-201 | N nodes: F frames a second (smooth/usable/too slow/failed) | — | Missing |
| 37 | Run line + guide | GRP:202-204 | Run <date time> with <card> in <browser>. A guide: graphs with many labels, icons or links run slower. | — | Missing |
| 38 | Storage: GPU choice in localStorage linkx.device.graphRenderer.v1 (per browser, all users of the browser, kept after sign-out) | rendererPreference.js:9-28 | — | 18:19, 18:52 ("this browser"); not "shared by every account on this browser" | Partial |
| 39 | Storage: benchmark result linkx.device.gpuBenchmark.v1, running mark …running, one-time notice marks …prompted and linkx.device.gpuSuggested.v1 (per browser, kept after sign-out; nothing sensitive) | gpuBenchmark.js:16-18; rendererPreference.js:54 | — | 18:60 ("kept in this browser") | Partial |
| 40 | Capability check result kept per browser tab only (memory) | GRP:82-84, 125 | kept for this browser tab | — | Missing |
| 41 | When the choice applies: at once to every open Graph window in this tab (renderer is subscribed) | GraphWindowBody.jsx:225; GraphPanels.jsx:533 | — | 08:153 (Standard/GPU badge), not "at once, open windows too" | Partial |
| 42 | Turning the switch on is a device setting: no permission, shown to every account | LWB:36 | — | 18:19 | Covered |

### GPU benchmark page (GpuBenchmarkPage.jsx, benchmarkView.js)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Full-page dialog title and subtitle (card name, or that it is hidden) | GBP:140-141 | GPU benchmark — <card name> / The browser hides the name of the graphics card | 18:57 ("A short benchmark runs first") | Partial |
| 2 | Header button: Cancel while running, Close otherwise | GBP:143 | Cancel · Close | — | Missing |
| 3 | Card "Before you start" text | GBP:148-149 | Sample graphs are drawn at growing sizes and moved, with geo location maps around some of their entities, to find how many nodes this computer can show. It usually takes 15 to 30 seconds and stops at the first size that is too slow. | 18:57, 18:62 | Partial |
| 4 | "Before you start" bullets | GBP:150-154 | Keep this tab in front. · Close other heavy programs, and plug a laptop in. · The page may pause for a few seconds on the larger sizes. | 18:57 (tab in front only) | Partial |
| 5 | Button "Start benchmark" (run does not start until pressed) | GBP:155 | Start benchmark | — | Missing |
| 6 | Card "Sizes": 1,000 / 2,000 / 5,000 / 10,000 / 20,000 nodes with live note | GBP:158-175; gpuBenchmark.js:8 | Waiting · Drawing… · Measuring… · N frames a second · Not run | — | Missing |
| 7 | Per-size verdict word | GBP:171; benchmarkView.js:4-8 | Smooth · Usable · Too slow · Failed | — | Missing |
| 8 | Legend | GBP:176 | Smooth: 30 frames a second or more. Usable: 15 or more. | — | Missing |
| 9 | Screen-reader progress | GBP:179 | Testing N nodes | — | Missing |
| 10 | Result OK (limit + slow level, or all smooth) | GBP:116-123 | Up to N nodes — GPU graphs on this computer can show up to N nodes at once. Above M, they are marked “may be slow”. / All of them ran smoothly. | 18:57 | Partial |
| 11 | Result OK when started from the switch | GBP:121; GBP:76 | GPU drawing is now on. | 18:58 | Covered |
| 12 | Result unsuitable: GPU choice is turned OFF, also when run with "Run again" while GPU was on | GBP:77, 124-130 | Standard drawing suits this computer better — With the GPU, 2,000 nodes ran below 15 frames a second. Standard drawing already allows 2,000, so GPU drawing is off. | — | Missing |
| 13 | Result failed (smallest size could not be drawn; nothing saved) | GBP:75, 131-132 | The smallest graph could not be drawn with the GPU, so there is no result and nothing was changed. | — | Missing |
| 14 | Stopped: cancelled (Cancel or Escape) | GBP:15, 96 | The benchmark was cancelled. Nothing was changed. | — | Missing |
| 15 | Stopped: tab hidden | GBP:16, 37-39 | The benchmark stopped because this tab was not visible, which would make the result wrong. Keep it in front and run it again. | 18:128 | Covered |
| 16 | Stopped: browser throttling frames | GBP:17 | The browser is holding frames back (a battery saver, or a very busy computer), so nothing could be measured. Plug the computer in, close other heavy programs, and run it again. | — | Missing |
| 17 | Stopped: other error | GBP:18, 83 | The benchmark could not run. Nothing was changed. | — | Missing |
| 18 | Buttons after the end | GBP:182-187 | Run again · Done | 18:60 ("Run again") | Partial |
| 19 | Footnote | GBP:188 | A guide, not a promise: graphs with many labels, icons or links run slower than the sample. | — | Missing |
| 20 | Stage notes | GBP:194 | The sample graphs are drawn here. · Finished. | — | Missing |
| 21 | Keys: Escape cancels the run, then closes; Tab stays inside the page; focus returns to the opener | GBP:100-113, 50 | — | 03 (no entry) | Missing |
| 22 | Leaving the page during a run is not recorded as a crash | GBP:41-43 | — | — | Missing |
| 23 | Limits: at most 20,000 (largest size), never under 2,000 (else unsuitable); "may be slow" from largest smooth size | gpuBenchmark.js:29-47 | — | 08:217-218, 21:78 | Covered |

### Graph defaults (GraphDefaultsPanel.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Hero eyebrow / title / meta | GDP:114-117 | Graph defaults — Graph window defaults — How a new Graph window starts: how much it shows first, how it is laid out, what it draws, which helpers are on, and how the geo location is shown. | 18:66 | Covered |
| 2 | Hero pill | GDP:116 | Built-in defaults · Customised | — | Missing |
| 3 | Button "Reset to built-in" (greyed when untouched; no confirmation; no undo) with tooltip | GDP:124; graphDefaults.js:97-102 | Reset to built-in — "Put every graph setting on this page back as it was built in (the on-graph components are not changed)" | 18:76 (not: greyed when untouched; asks nothing) | Partial |
| 4 | Stat "Shown first" | GDP:127 | Shown first · N · nodes | — | Missing |
| 5 | Stat "Layout" (direction note for hierarchical/layered) | GDP:128 | Layout · <name> · left to right / top to bottom / starting layout | — | Missing |
| 6 | Stat "Performance mode" | GDP:129 | Performance mode · On/Off · labels, weights and physics off / draws labels, titles, link weights / nothing extra drawn | — | Missing |
| 7 | Stat "On-graph components" | GDP:130 | On-graph components · N · of 7 shown | — | Missing |
| 8 | When defaults apply (new windows, until their first change; windows already set up keep theirs) | GDP:134; useActiveGraph.js:28-31; GraphWindowBody.jsx:217-221 | A Graph window follows these until it has settings of its own (its first change); windows already set up keep what they have. What depends on the data (a label's property, link aggregation, formatting rules) is set in each graph. | 18:66; 08c:201 | Covered |
| 9 | Block "First view" description | GDP:136 | How much of a graph is drawn when it opens, and how it is arranged. | 18:70 | Covered |
| 10 | Field "Nodes shown first" with info tip; typed, kept on blur or Enter; out of range clamped silently; non-numbers revert | GDP:139-141, 76-97 | Nodes shown first — How many nodes a graph draws when it is fetched. Range 1 to 2,000 · Default 25 · Above 300 the Graph window warns that it may slow down. | 18:70; 21:80; 08:197 | Covered |
| 11 | Warning under it above 300 | GDP:147 | More than 300 nodes at once can make standard drawing slow. | 18:70 (Graph window warns) | Partial |
| 12 | Choice "Order of the nodes" with info tip | GDP:142-145 | First to last · Last to first — Which end of the graph's own order the first nodes are taken from. | 18:70 | Covered |
| 13 | Choice "Layout" (pills) with hover hints and hint line under it | GDP:148-150, 22-36 | Concentric · Hierarchical · Layered · Circle · Star · Radial · Grid · Spiral · Peacock · Grouped · minimize_crossed_links · Timeline | 18:70 ("Layout", values not listed) | Partial |
| 14 | Layout pill for "Minimize crossed links" shows the raw id and no hint | GDP:22-36 (no entry); graphSettings.js:41, 55 | minimize_crossed_links | — | Missing |
| 15 | Hierarchical hint | GDP:24 | Levels, top down. Needs fewer than 300 shown nodes; layered is used above that. | — | Missing |
| 16 | Choosing Hierarchical resets Direction to Top to bottom and Order levels by to Edge direction | GDP:149 | — | — | Missing |
| 17 | Timeline: "Links along the chart" choice | GDP:151-156; graphTimelineChart.js | Links along the chart — (TIMELINE_SPACING_LABELS) | — | Missing |
| 18 | "Direction" (shown for Hierarchical and Layered) | GDP:157-162 | Direction — Top to bottom · Left to right | 18:70 ("for a hierarchical layout") | Partial |
| 19 | "Order levels by" (Hierarchical only) | GDP:163-168 | Order levels by — Edge direction · Hub size | 18:70 | Covered |
| 20 | Block "Drawing" description | GDP:174 | What a new graph draws. Performance mode keeps large graphs quick by leaving the rest off. | 18:71 | Covered |
| 21 | Switch "Performance mode" | GDP:176 | Performance mode — Labels, titles, link weights and physics stay off while it is on. | 18:71 | Covered |
| 22 | Switches Show labels / Show titles / Show link weights / Physics, greyed and shown off while Performance mode is on | GDP:177-180 | Show labels — The name beside each node. · Show titles — The title over each link. · Show link weights — Each link's weight, drawn on it. · Physics — Nodes settle by themselves after a layout. | 18:71 (greying not said) | Partial |
| 23 | Physics note from 300 | GDP:180 | Nodes settle by themselves. Off anyway from 300 shown nodes. | 18:71 | Covered |
| 24 | Block "Helpers" description | GDP:184 | What a new graph has turned on. | 18:72 | Covered |
| 25 | Switch "Alert rules" | GDP:186 | Alert rules — Scan the graph for alerts as it loads. | 18:72 | Partial |
| 26 | Switch "Actor profile card" | GDP:187 | Actor profile card — Open the profile card when a node is clicked. | 18:72 | Partial |
| 27 | Switch "Domain formatting rules" | GDP:188 | Domain formatting rules — Apply the domain's rules (Configuration ▸ Rules) under the graph's own. | 18:72 | Partial |
| 28 | Switch "Edge bundling" | GDP:189 | Edge bundling — Draw links between the same pair as one bundle. | 18:72 | Partial |
| 29 | Field "Smallest bundle" (only when Edge bundling is on) | GDP:191-199 | Smallest bundle — How many links a pair needs before they are bundled. Range 2 to 50 · Default 2 | 18:72 (range; default 2 not said) | Partial |
| 30 | Block "Geo location" description | GDP:202 | The ring of map around an entity whose properties hold where it is. | 18:73 | Partial |
| 31 | Choice "Show the location" with hint | GDP:205-209, 39-44; graphGeo.js:169-174 | Follow pointer · Selected entities · Off — The map appears around the entity the pointer is on, and moves on with the pointer. / The map appears around each selected entity, faint until the pointer is over it. / No map is shown. | 18:73 (name only; refers to chapter 08) | Partial |
| 32 | Field "Map shown (km across)" (greyed when Off) with info tip | GDP:210-212; graphGeo.js:164 | Map shown (km across) — How much of the map the ring shows, from side to side. Range 1 to 20,000 km · Default 1,500 · A few kilometres shows streets; thousands show countries. | 18:73 (name); 08c:583 (range, default) | Partial |
| 33 | Geo hint: where coordinates come from; map kept with Linkx; detail only for Ethiopia | GDP:214 | Entities with coordinates in their properties (latitude and longitude, lat and lon, location, a plus code…) get the ring of map. The map is kept with Linkx: nothing is asked of an outside map service. Roads, rivers and place names are shown where the detailed map is installed (Ethiopia); elsewhere only coasts and country borders. | — | Missing |
| 34 | Map attribution | GDP:215 | Map data © OpenStreetMap contributors. | — | Missing |
| 35 | Block "On-graph components" description | GDP:219 | The cards and marks drawn over a graph. These apply at once to every Graph window on this device, open ones too. | 18:74 | Covered |
| 36 | On-graph component switches (7) with hints and defaults (all on except Grid lines) | GDP:221-223; overlayPrefs.js:9-21 | Minimap — Shown while part of the graph is outside the view. · Relationship legend — Line types, bottom-left. · Node badges — Alert, pinned, flag, note, group and merged badges on nodes. · Graph Alerts — Alert card, bottom-right. · Pinned Evidence — Pinned items card, top-right. · Merged & Grouped — Merged and grouped nodes card, top-left. · Grid lines — A reference grid behind the graph; on screen only. | 18:74 (no list) | Partial |
| 37 | Storage: linkx.graph.defaults.v1 and linkx_graph_overlays_v1 in localStorage (per browser, shared by every account on it, kept after sign-out); other tabs follow | graphDefaults.js:14, 91-93, 104-115; overlayPrefs.js:7, 47-49, 61-74 | — | 18:19; 22:41 | Partial |
| 38 | Storage failure is silent (kept for this visit only) | graphDefaults.js:93 | — | — | Missing |
| 39 | Where else the defaults are used: Settings ▸ "Reset this graph" goes back to them; a fresh fetch takes "Nodes shown first" | GraphPanels.jsx:607; useGraphLoading.js:38; GraphWindowBody.jsx:753 | Reset this graph — Back to Libraries ▸ Graph defaults; this graph's own rules are cleared too | 08c:219; 08:197; 08:268 | Covered |

### Table defaults (TableDefaultsPanel.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Hero eyebrow / title / meta | TDP:122-125 | Table defaults — Table window defaults — How a new Table window starts: the rows it opens on, its columns and their order, and how Print table begins. | 18:80 | Covered |
| 2 | Hero pill | TDP:124 | Built-in defaults · Customised | — | Missing |
| 3 | Button "Reset to built-in" (greyed when untouched; no confirmation; no undo) | TDP:132; tableDefaults.js:93-98 | Reset to built-in — "Put every setting on this page back as it was built in" | 18:80 | Partial |
| 4 | Stats: Opens on / Scope / Built-in columns / Sorted by | TDP:134-139 | Opens on · first tab — Scope · which rows are listed — Built-in columns · N of 10 shown — Sorted by · Graph order · no sorting / ascending / descending | — | Missing |
| 5 | When defaults apply | TDP:142; TableWindowBody.jsx:128-129 | A Table window follows these until it has settings of its own (its first change); windows already set up keep what they have. Property columns come from each graph’s data and are shown or hidden in the window. | 10:243 | Covered |
| 6 | Block "Starting point" description | TDP:144 | Which rows a new Table window lists first. | 18:80 | Covered |
| 7 | Choice "Opens on" with hint | TDP:147-151, 18-21 | Nodes · Links — The graph’s entities as rows. / The graph’s links as rows. | 18:80 | Covered |
| 8 | Choice "Scope" with hint | TDP:152-156; tableRows.js:11-15 | Drawn · Selected · All — What the graph draws now (after its limit, filters, timeline and hidden items). / What is selected on the graph. / Everything in the graph, drawn or not. | 18:80; 10:134 | Covered |
| 9 | Switch "Follow selection" | TDP:160-166 | Follow selection — Scroll to what is selected on the graph. | 18:80 | Covered |
| 10 | Block "Columns and order" description | TDP:170 | The built-in columns each tab shows first, and how its rows are sorted. | 18:80 | Covered |
| 11 | Column toggles per tab with count; tooltips | TDP:59-86; tableRows.js:18-31 | Nodes N of 5 shown: Label · ID · Type · Links · Flags; Links N of 5 shown: Label · From · To · Type · Flags — "Shown: click to hide it by default" / "Hidden: click to show it by default" | 18:80 ("Built-in columns", names not listed) | Partial |
| 12 | The last shown column cannot be hidden (greyed, no reason given) | TDP:77-78; tableDefaults.js:30 | — | — | Missing |
| 13 | Select "Sort nodes by" / "Sort links by" | TDP:88-97 | No sorting (the graph’s order) · <column> | 18:80 ("how they are sorted") | Partial |
| 14 | Direction choice, greyed until a sort column is chosen | TDP:98-101 | Direction — Ascending · Descending | — | Missing |
| 15 | Block "Print table" description | TDP:177 | How Export ▸ Print table… starts. Both can still be changed in the dialog. | 18:80; 10:218 | Covered |
| 16 | Choice "Rows" with hint (manual calls it "Rows to print", which is only the accessible name) | TDP:181-184, 23-27 | Rows — As shown · All in the scope · Selected on the graph — Filtered and sorted as in the window. / Without the filter. / Only what is selected. | 18:80 says **Rows to print**; 10:218 says **Rows** | **CONFLICT** |
| 17 | Choice "Page" with hint (manual: "Page orientation", the accessible name) | TDP:185-189, 28-32 | Page — Auto · Portrait · Landscape — Landscape once there are many columns. / A4 upright. / A4 on its side. | 18:80 says **Page orientation**; 10:218 says **Page** | **CONFLICT** |
| 18 | Print choices are read from Libraries at every Print, in every Table window (open ones too); they are not kept per window | TableWindowBody.jsx:611-612 | — | 10:243 says the window keeps its own Print table choices after its first change | **CONFLICT** |
| 19 | Storage: linkx.table.defaults.v1 (per browser, shared by every account, kept after sign-out); other tabs follow | tableDefaults.js:13, 87-89, 100-111 | — | 18:19; 10:243 ("kept in this browser") | Partial |
| 20 | Print table block shown to view-only accounts, which have no Print table (File menu hidden) | TDP:177-192; TableWindowBody.jsx:524 | — | — | Missing |

### Chart defaults (ChartDefaultsPanel.jsx)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Hero eyebrow / title / meta | CDP:71-74 | Chart defaults — Chart window defaults — How a new Chart window starts: what it measures, which charts come up by themselves, and how they are coloured. | 18:84 | Covered |
| 2 | Hero pill | CDP:73 | Built-in defaults · Customised | — | Missing |
| 3 | Button "Reset to built-in" (greyed when untouched; no confirmation; no undo) | CDP:81; chartDefaults.js:79-84 | Reset to built-in — "Put every setting on this page back as it was built in" | 18:84 | Partial |
| 4 | Stats: Scope / Generation / Starting charts / Colours | CDP:83-88 | Scope · what a chart measures — Generation · charts come up by themselves / the board starts empty — Starting charts · N · of N charts (N = the charts this version offers) / 0 · manual generation — Colours · <schema> / Greyscale · colour schema / colour off | — | Missing |
| 5 | When defaults apply | CDP:91; ChartWindowBody.jsx:106-107; chartState.js:74-82 | A Chart window follows these until it has settings of its own (its first change, or its first charts coming up); windows already set up keep what they have. | 10a:59, 72, 78 (per setting) | Partial |
| 6 | Block "Starting point" description | CDP:93 | What a new Chart window measures, and whether it fills its board by itself. | 18:84 | Covered |
| 7 | Choice "Scope" with hint | CDP:96-100 | Drawn · Selected · All (+ hint) | 18:84; 10a:59 | Covered |
| 8 | Choice "Generation" with hint | CDP:101-105, 21-24 | Automatic · Manual — The starting charts come up by themselves once the window is linked to a graph. / The board starts empty; charts are added in the window (New chart). | 18:84; 10a:69-72 | Covered |
| 9 | Block "Starting charts" description, changes with Generation | CDP:111-112 | The charts that come up by themselves once a Chart window is linked to a graph. Others are added in the window. / Generation is Manual, so none come up by themselves. Switch to Automatic to choose them. | 18:84 | Partial |
| 10 | Button "Global only" (back to the built-in set; greyed under Manual) | CDP:115 | Global only | — | Missing |
| 11 | Button "None" (greyed under Manual or when none chosen) | CDP:116 | None | — | Missing |
| 12 | Group headings with count and All/Clear button (greyed under Manual) | CDP:121-130; chartMetrics.js:36-40 | Global-Level Charts · Node-Level Charts · Edge-Level Charts — n of N — All / Clear | — | Missing |
| 13 | Chart pills with hint tooltip and "specialist" tag; greyed and dimmed under Manual | CDP:131-146; configuration.css:2004-2007 | <chart name> specialist | 18:84; 10a:69 (built in: the 9 Global-Level Charts) | Partial |
| 14 | Block "Colours and selection" description | CDP:153 | How new charts are coloured, and whether they follow what is selected on the graph. | 18:84 | Covered |
| 15 | Switch "Colour charts by a schema" | CDP:155-161 | Colour charts by a schema — Off: charts are drawn in shades of grey. | 18:84 | Covered |
| 16 | Switch "Follow selection" | CDP:162-168 | Follow selection — Each chart zooms to what is selected on the graph. | 18:84; 10a:78 | Covered |
| 17 | Select "Colour schema" (greyed while colour is off) | CDP:172-176; chartColors.js:5-18 | Viridis · Inferno · Magma · Coolwarm · Sunset · Emerald · Ocean · Pastel · Cubehelix · Grayscale | 18:84; 10a:349 | Partial |
| 18 | Preview strip | CDP:177-181 | Preview — Low values on the left, high on the right. | — | Missing |
| 19 | A new Chart window takes colour on/off from the defaults too | chartState.js:77 | — | 10a:351 says "New windows start with colour on and the schema set in Libraries ▸ Chart defaults" (colour can be off) | **CONFLICT** |
| 20 | Storage: linkx.chart.defaults.v1 (per browser, shared by every account, kept after sign-out) | chartDefaults.js:11, 73-75 | — | 18:19 | Partial |

### Icon sets (IconSetsPanel.jsx, iconSets.js)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Hero eyebrow / title / meta | ISP:231-234 | Icon sets — Node icons — The icons a node can be given in a Graph window: the set that comes with LinkX, and sets of your own images. | 18:90 | Covered |
| 2 | Hero pill | ISP:233 | Built-in only · N custom set(s) | — | Missing |
| 3 | Stats: Sets / Built-in icons / Custom icons / Space used | ISP:241-246 | Sets · N · n in the icon album — Built-in icons · 103 · 9 categories — Custom icons · N · in n sets — Space used · N KB · of 3 MB in this browser | 18:88 (screenshot caption only) | Partial |
| 4 | Page hint | ISP:249 | Custom sets are kept in this browser. An icon put on a node is saved with the graph, so graphs stay whole when a set is changed, deleted or missing on another device. | 18:113 | Covered |
| 5 | Block "Sets" description | ISP:253 | Turn a set on to offer its icons in the Graph window's icon album. | 18:90 | Covered |
| 6 | Button "Import set…" with tooltip; file picker accepts .json | ISP:256, 261 | Import set… — Add a set from an exported file | 18:102 | Covered |
| 7 | Button "New set" (greyed at 20 custom sets, no reason shown) | ISP:257 | New set | 18:94; 18:109 (limit) | Partial |
| 8 | Set row: preview, name, icon count and size, badge | ISP:263-275 | <name> · N icons · N KB · Built-in / Custom | — | Missing |
| 9 | Album switch per set, also for the built-in LinkX Standard set | ISP:276-279; iconSets.js:225-228 | In album / Off — "Offered in the icon album" / "Not offered in the icon album" | 18:90 (In album); turning LinkX Standard off not said | Partial |
| 10 | Sets without icons are not offered in the album even when on | iconSets.js:264-267 | — | — | Missing |
| 11 | Built-in set description | iconSets.js:51 | The icons that come with LinkX. They follow the theme (white on dark graphs) and cannot be changed or removed. | 18:90 | Partial |
| 12 | Custom set description fallback | ISP:287 | Your own images. Choose an icon to rename or remove it. | — | Missing |
| 13 | Button "Add icons" (greyed at 200 icons, no reason shown) | ISP:290 | Add icons | 18:100 | Covered |
| 14 | Button "Export" (greyed when the set is empty, no reason shown) with tooltip; file <name>.lxicons.json | ISP:291, 214-217; iconSets.js:240 | Export — Save this set as a file, to import in another browser | 18:102 | Covered |
| 15 | Button "Delete set" → "Confirm delete" (second click within 6 s; expires silently; changing set disarms) | ISP:292, 186-196, 218-225 | Delete set · Confirm delete | 18:100 (6 s expiry not said) | Partial |
| 16 | Notice after delete | ISP:224 | Icon set deleted — “<name>” was removed. Graphs that use its icons keep them. | 18:113 | Partial |
| 17 | Inline "Set name" and "Description" fields (custom sets), saved on blur or Enter; empty name becomes "Icon set" | ISP:297-308, 48-62 | Set name · Description — What these icons are for | — | Missing |
| 18 | Search "Find an icon" with count | ISP:310-314 | Find an icon — n of N | — | Missing |
| 19 | Built-in category filter | ISP:316-325; iconSets.js:32-42 | All · People · Money & trade · Communication · Transport · Places · Technology · Documents & time · Marks & symbols · Weather (with counts) | — | Missing |
| 20 | Empty texts | ISP:345-347 | No icon matches. · This set has no icons yet. Use Add icons to upload some. | — | Missing |
| 21 | Choose a custom icon → edit panel: "Icon name" field (empty becomes "Icon"), size, "Remove icon" (no confirmation) | ISP:336, 349-359 | Icon name · N KB · Remove icon | — | Missing |
| 22 | Upload popup title / subtitle / hint | ISP:99-103 | New icon set — Name it, then add its images / Add icons to <set> — n of 200 icons used — SVG, PNG, JPEG or WebP · up to 100 KB each | 18:94-96; 18:106-107 | Covered |
| 23 | Popup fields "Set name" (max 60) and "Description (optional)" (max 200) | ISP:117-124 | Set name — e.g. Telecom equipment · Description (optional) — What these icons are for | 18:95; 18:111 (60); description 200 not said | Partial |
| 24 | Drop zone with busy state | ISP:127-138 | Choose images, or drop them here / Reading… — Square images on a clear background work best. Each file becomes one icon, named after the file. | 18:96 (busy text not said) | Partial |
| 25 | Chosen list: editable name per good image, refused images with reason, "Leave out" button | ISP:140-160 | Name of <file> · Leave out | 18:97 | Covered |
| 26 | Per-file refusal reasons | iconSets.js:100-111 | Not an SVG, PNG, JPEG or WebP image. · Larger than 100 KB. · Not a valid SVG image. · The image could not be read. · The file could not be read. | 18:106-107 (limits, not the texts) | Partial |
| 27 | Refused images stay in the list and are left out silently on Create/Add | ISP:88 | — | — | Missing |
| 28 | Over-capacity hint | ISP:161 | Only the first N fit: a set holds up to 200 icons. | 18:129 | Covered |
| 29 | Error inside the popup | ISP:162; iconSets.js:178, 183, 207, 214, 232 | The icon library is full (3 MB in this browser). Remove some icons first. · This browser has no room left to keep the icons. · No more than 20 icon sets. · A set holds up to 200 icons. · That icon set no longer exists. | 18:109-110 (limits, not the texts) | Partial |
| 30 | Footer buttons (primary greyed until a name / a good image, and while reading) | ISP:105-112 | Cancel · Create set with N icon(s) · Create empty set · Add N icon(s) | 18:98 ("Create set with N icons") | Partial |
| 31 | Notices after create / add | ISP:370 | Icon set created — The set is ready with N icons, and is offered in the icon album. · Icons added — N icons added. | — | Missing |
| 32 | Import notice and errors | ISP:212; iconSets.js:254-258 | Icon set imported — N icons added as a new set. · That is not an icon set file. · The file holds no usable icons. | 18:102 (no texts) | Partial |
| 33 | Export notice | ISP:216 | Icon set exported — “<name>” was saved as a file. Import it in another browser to use it there. | 18:102 | Partial |
| 34 | Other failures shown as a warning notice titled "Icon sets" | ISP:201-205 | Icon sets — <reason> | — | Missing |
| 35 | Duplicate icon names in a set get a number ("Phone 2") | iconSets.js:124-128 | — | — | Missing |
| 36 | SVG uploads are cleaned (scripts, event attributes, outside links removed) | iconSets.js:67-80 | — | — | Missing |
| 37 | Limits: 100 KB a file, 200 icons a set, 20 sets, 3 MB total, 60-character names | iconSets.js:20-26 | — | 18:104-111; 21:175 | Covered |
| 38 | Space used counts the stored text of each image (about a third more than the file) | ISP:44, 245; iconSets.js:86, 154 | N KB of 3 MB in this browser | 18:110 ("Up to 3 MB") | Partial |
| 39 | Imported icons up to 150 KB stored text each are accepted (upload: 100 KB file) | iconSets.js:257 | — | 18:107 | Partial |
| 40 | Storage: linkx.graph.icon_sets.v1 in localStorage, per browser, shared by every account using it, kept after sign-out (holds user images, up to 3 MB) | iconSets.js:16, 175-188 | — | 18:113 ("kept in this browser"); not "every account on this browser sees them" | Partial |
| 41 | Change of a set shows at once in every open Graph window's icon album (and other tabs) | GraphAdjustBox.jsx:85-89; iconSets.js:190-203 | — | 08c:384 | Covered |
| 42 | Icon sets shown to view-only accounts, which cannot put icons on nodes | LWB:40; useViewOnly.js:15-18 | — | — | Missing |

### Theme tokens (libraries-tokens.css, librariesThemeTokens.js) — only what users see

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Libraries frame and page tokens start as the Settings window's values (same look until restyled); 262 tokens listed in Theme Studio under "📚 Libraries — …" | libraries-tokens.css:12-165; librariesThemeTokens.js:1-15 | 📚 Libraries — Window Frame | — | Missing |
| 2 | Verdict colours: measured result green, unfinished run red | libraries-tokens.css:239-241; configuration.css:2384-2398 | — | — | Missing |
| 3 | Built-in / Custom set badges coloured by accent | libraries-tokens.css:218-226; configuration.css:1826-1840 | Built-in · Custom | — | Missing |
| 4 | Icon plates always white (icons readable on dark themes) | libraries-tokens.css:264 | — | — | Missing |
| 5 | Starting-chart pills dimmed to 50 % under Manual (literal opacity, not a token) | configuration.css:2004-2007 | — | — | Missing |

### Code gaps

| # | Gap | Where (file:line) | Suggested fix |
|---|---|---|---|
| 1 | Storage: every device library is kept in localStorage under one key per browser, not per user, and is not cleared at sign-out. The next account on the same browser inherits the GPU choice, all window defaults and, above all, the previous analyst's **icon sets (up to 3 MB of uploaded images)**, which it can browse, export and delete. docs/working-guide.md §3 says stored preferences are "per user". | iconSets.js:16, 175-188; graphDefaults.js:14; tableDefaults.js:13; chartDefaults.js:11; overlayPrefs.js:7; rendererPreference.js:9; auth/AuthContext.jsx:57-65 (sign-out clears only auth keys) | Owner decision first. Suggested: suffix the keys with the user id (as personalIdle.js keeps per-user values), or at least scope icon sets per user until B-34 moves them to the Service. GPU choice and benchmark may stay per device (they describe the computer). Then update 18:19 / 22:41 to say whose they are. |
| 2 | Table Print defaults apply to every Table window, open ones included, at each Print; they are never kept per window. The page hint (TDP:142) and manual 10:243 say windows that have settings keep their own. | TableWindowBody.jsx:611-612; TDP:142, 177 | Either store the print choices in tableState on first change (as the other fields), or reword the hint and 10:243: "Print table always starts from these." |
| 3 | Graph defaults layout list shows the raw id "minimize_crossed_links" with no hint (the panel's own LAYOUTS map has no entry for it; the Stat would show the raw id too). | GDP:22-36, 104, 128; graphSettings.js:41, 55 | Add an entry (label from LAYOUT_LABELS: "Minimize crossed links", plus a one-line hint), or build labels from LAYOUT_LABELS. |
| 4 | "Copy details" copies "System setting: undefined": gpuDetails prints a `system` value the panel never passes (B-36 was refused, so there is none). | benchmarkView.js:19; GRP:170 | Drop the line from gpuDetails (and the `system` parameter). |
| 5 | GPU cautions (slow draw test, browser expects a slow card, low memory) are worked out but never shown on the page: "GPU drawing" reads "Available" in neutral colour with no reason. | GRP:89, 124; gpuCapability.js:82-86 | List capability.cautions under the switch (as the steps list), or as the stat note. |
| 6 | Running the benchmark with "Run again" while GPU drawing is on can turn GPU drawing off (unsuitable result) — said only inside the benchmark page; the manual is silent. | GBP:77, 128 | Fine as behaviour; document it in 18 (and keep the result text). |
| 7 | Reset to built-in (Graph, Table, Chart defaults) acts at once: no question, no undo. Graph defaults reset also covers 30+ settings. | GDP:124; TDP:132; CDP:81 | Ask first via requestConfirmation (as Clear Pinned Evidence and Reset graph do), or offer an Undo action on a notice. |
| 8 | Remove icon acts at once, without a question or undo. | ISP:357 | Two-step like Delete set, or an Undo notice. |
| 9 | Delete set: the "Confirm delete" arm expires after 6 s silently; nothing says so. | ISP:186-190, 292 | Add a title on the armed button ("Click again within a few seconds to delete"). |
| 10 | Greyed controls that do not say why: "New set" at 20 sets; "Add icons" at 200 icons; "Export" on an empty set; "Run benchmark" when the GPU is not usable (reason is in the block above only); last shown Table column; Table "Direction" with no sort; Chart "None" when none chosen. | ISP:257, 290, 291; GRP:171; TDP:78, 100; CDP:116 | Add a title/hint per control: "No more than 20 icon sets.", "A set holds up to 200 icons.", "The set has no icons to export.", "GPU drawing cannot be used now (see above).", "At least one column stays shown.", "Choose a column to sort by first." |
| 11 | Refused images in the upload popup are silently left out when the set is created; the button count is right but nothing says the red rows will be dropped. | ISP:88, 109, 140-160 | Add a line under the list: "N images cannot be used and will be left out." |
| 12 | Import accepts SVG icons without cleaning them again (only uploads go through sanitizeSvg); imported files are accepted up to 150 KB of stored text per icon, and icons dropped for size or type are not counted in the notice. | iconSets.js:249-260, 118-131 | Run SVG data URLs through sanitizeSvg on import; use the same per-icon limit as upload; say "N icons added, M left out". |
| 13 | Write failures of Graph / Table / Chart defaults and the GPU choice are silent ("kept for this visit only"). | graphDefaults.js:93; tableDefaults.js:89; chartDefaults.js:75; overlayPrefs.js:49; rendererPreference.js:26 | Tell the user once (warning notice) that the choice could not be kept in this browser. |
| 14 | Chart defaults cross-tab sync breaks: the storage listener is added only for the first subscriber, but removed by whichever unsubscribes first; later subscribers get no updates from other tabs. | chartDefaults.js:86-97 | Add a listener per subscriber, as graphDefaults.js:104-115 does. |
| 15 | GPU choice and benchmark result do not follow other browser tabs (no storage listener), unlike the defaults. | rendererPreference.js:30-33; gpuBenchmark.js:52-55 | Add a window "storage" listener for linkx.device.graphRenderer.v1 / gpuBenchmark.v1. |
| 16 | Controls shown to accounts that cannot use them (owner rule: hide what cannot be used): Table defaults ▸ Print table for view-only accounts (no Print table in their Table window); Icon sets for view-only accounts (they cannot set node icons). Possibly also Graph defaults Helpers that edit (Actor profile card, Alert rules) — needs the owner's reading, since these are personal settings. | TDP:177-192; LWB:40; TableWindowBody.jsx:524; useViewOnly.js:15-18 | Hide the Print table block (and keep disabled) when useViewOnly(); consider hiding the Icon sets tab for view-only. Ask the owner whether device defaults count as "personal settings" (no gate) here. |
| 17 | "Check again" has no busy state; the probe runs synchronously, so only "Last checked" changing shows it ran. | GRP:133; gpuCapability.js:258-262 | Optional: a short "Checked" confirmation (role=status) after the click. |
| 18 | Spelling: "Greyscale" (stat, preview label) vs schema "Grayscale" in the list; "LinkX" in the Icon sets page vs "Linkx" elsewhere. | CDP:87, 179; chartColors.js:15; ISP:234; iconSets.js:49-51 | Pick one spelling each (owner's choice). |
| 19 | Starting-chart pills dimmed with a literal opacity (0.5), not a token. | configuration.css:2004-2007 | Make it a --libraries-… token registered in themeCategories (only if the owner wants it tunable). |
| 20 | Manual lacks screenshots for Graph rendering, the benchmark page and the three defaults pages (only libraries-rules.png and libraries-icons.png exist for chapter 18). | manual/chapters/18-libraries.md:35, 88 | Capture from ?demo=<role> when the chapter is updated. |

### Service questions

No new question. Related open items only:
- **B-34** (icon sets on the Service, status "Later"): would settle gap 1 for icon sets, the import cleaning (gap 12, server-side checks) and who may manage sets. Nothing to send now.
- **B-36** (refused): the GPU "system setting" no longer exists; gap 4 removes its leftover line from Copy details.

For the owner (not the Service): whether device libraries should be per user (gap 1), and whether view-only accounts should see Print table defaults and Icon sets (gap 16). docs/graph-chart-plan.md:292 still calls graph and chart defaults "personal", while the code and manual call them Device.
