# Coverage sheet: Configuration

Status of this sheet: **done (2026-12-25).** Code gaps fixed the same day (unsaved changes, Domains drafts included, asked about on Reload, close, leave and Sign out; empty Service answers keep the configuration; keyless rows named; rule placeholder; greyed reasons; worded codes; score lineage checks, built-in marks and conflicts; Discard asks first; profile and New domain drafts kept or asked; activity log filters checked; demo answers the whole window); chapters 17 (configuration), 17a (configuration-domains) and 17b (configuration-admin) rewritten from it, with messages (19), limits (21) and glossary (22). Open: S-14 of docs/service-request-source-window-2026-12-24.md; Import says "merge" while the notice says it replaces (Service question). Written from the code, read-only, by three readers; each row is one thing a user can see or do, marked against the manual: **Covered**, **Partial**, **Missing**, **CONFLICT**. Manual lines are given as 17:NN (chapter 17-configuration) and so on.

## Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Window, System, Connections, Tools, Rules, External access | 134 | 72 | 24 | 37 | 1 |
| B. Domains | 125 | 55 | 29 | 39 | 2 |
| C. Domain profiles, Activity log | 98 | 29 | 18 | 50 | 1 |
| **All** | **357** | **156** | **71** | **126** | **4** |

## A. Window, System, Connections, Tools, Rules, External access

Status of this sheet: **inventory (2026-12-25), part A (window shell and shared behaviour, System, Connections, Tools, Rules, External access)**. Domains, Domain profiles, Activity log and the detail of Own columns belong to part B. Read-only; nothing in the project was changed.

Sources read: `src/features/configuration/components/ConfigurationWindowBody.jsx`, `ConfigurationPanels.jsx`, `ExternalAccessCard.jsx`, `LxacDialog.jsx`, `lib/configAccess.js`, `lib/configDraft.js`, `lib/configModel.js`, `lib/externalAccess.js`, `src/services/configurationApi.js`, `src/services/domainConfigApi.js` (savePresentation), `src/services/apiErrors.js`, `src/shared/session/SessionProvider.jsx` (session policy), `src/shared/components/form/FormFields.jsx`, `src/dev/demo/demoService.js`, `docs/backend-requests.md`. Manual: `manual/chapters/17-configuration.md` (cited as 17:line), `19-messages.md` (19:), `21-reference.md` (21:), `22-glossary.md` (22:), `06-source-window.md` (06:), `06b-source-input.md`, `14-team-work.md`. Paths in "Where" are relative to `src/features/configuration/components/` unless they name a folder.

Who is meant by *administrator*: `config:read` + `config:write` + `users:manage` (configAccess.js:19). Tools, Rules, the Connections settings, the footer's Reset/Export/Import/Save, the timeout policy, Services, Notes and External access are all shown only to administrators; so the read-only branches inside them never show (see Code gaps 9).

### Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Window shell and access | 19 | 9 | 6 | 4 | 0 |
| Save, reload, reset, unsaved changes, conflicts | 26 | 11 | 4 | 10 | 1 |
| Export and import (.lxac) | 20 | 12 | 3 | 5 | 0 |
| System tab | 19 | 12 | 1 | 6 | 0 |
| External access (System ▸ Services) | 13 | 8 | 2 | 3 | 0 |
| Connections tab | 13 | 8 | 3 | 2 | 0 |
| Tools tab | 6 | 4 | 1 | 1 | 0 |
| Rules tab | 18 | 8 | 4 | 6 | 0 |
| **Total** | **134** | **72** | **24** | **37** | **1** |

### Window shell and access

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 1 | Window opens only with `config:read` (launcher, every link) | workspace/state/WorkspaceContext.jsx:13; configAccess.js:2-7 | — | 17:15 | Covered |
| 2 | Header title and subtitle | ConfigurationWindowBody.jsx:591-592 | "Configuration" · "The session's domain, connections, tools and analysis rules." | 17:31 (header named, subtitle not quoted) | Partial |
| 3 | Header chip Session (full id in tooltip) | ConfigurationWindowBody.jsx:595-597 | "Session" · id or "not initialized" | 17:31 | Partial (the "not initialized" state is not described) |
| 4 | Header chip Domain | ConfigurationWindowBody.jsx:599-601 | "Domain" · domain display name | 17:31 | Covered |
| 5 | Tab strip: only tabs the account can read or act in | configAccess.js:37-97; ConfigurationWindowBody.jsx:606-626 | — | 17:15-25 | Covered |
| 6 | Tab System: shown with config:read | configAccess.js:38-44 | "System" · "Domain pillar, session timeout policy and service toggles." (reader: "The session’s domain pillar.") | 17:19 | Partial (tab descriptions not quoted) |
| 7 | Tab Connections: config:write+users:manage, or columns:override + analysis:run; reader label | configAccess.js:23, 45-53 | "Connections" · "Broker, storage and search endpoints used by Source windows." / reader "Your columns" · "The search and fetch columns you use in this domain." | 17:20 | Partial (manual omits that `analysis:run` is needed too; header line 17:152 has it) |
| 8 | Tab Tools: administrators only | configAccess.js:54-59 | "Tools" · "Graph tool (Neo4j) connection defaults." | 17:21 | Covered |
| 9 | Tab Rules: administrators only | configAccess.js:60-65 | "Rules" · "Analysis rules, classified entities, profile mapping and formatting rules." | 17:22 | Covered |
| 10 | `config:write` without `users:manage` = reader (B-56) | configAccess.js:15-19 | — | 17:27 | Covered |
| 11 | Domain switch allowed to readers with `analysis:run` | configAccess.js:21 | — | 17:19, 06:210 | Covered |
| 12 | Kept tab restored per window; unseen tab falls back to the first visible tab; old "sensitivity" tab maps to Domains | ConfigurationWindowBody.jsx:82-89, 149-153 | — | — | Missing (minor; restore behaviour not described) |
| 13 | Opened again with a tab request (Libraries ▸ Choose active rule, Source ▸ Save in Configuration) switches tab | ConfigurationWindowBody.jsx:137-147 | — | 06:164 (Source side only) | Partial |
| 14 | Without config:read (defensive) | ConfigurationWindowBody.jsx:521-522 | "You need config:read to view the configuration." | 17:15 | Covered |
| 15 | Footer note per state | ConfigurationWindowBody.jsx:638-642 | "Unsaved changes. Save to apply them to the session and new Source windows." / "Changes apply to the session after Save." / else the tab description | 17:31, 17:45 | Partial (second text not quoted; on non-draft tabs the footer shows the tab description) |
| 16 | Busy overlay: whole body inert, label, Esc or click cancels (loads only) | ConfigurationWindowBody.jsx:197-220, 662; shared/components/WindowLoadScreen.jsx | "Loading configuration…", "Saving configuration…", "Loading default configuration…", "Switching domain to X…", "Saving profile and formatting…" | — | Missing |
| 17 | Cancel a load | ConfigurationWindowBody.jsx:215-220 | **Cancelled**: "The configuration request was cancelled." | — | Missing |
| 18 | No session yet | ConfigurationWindowBody.jsx:222-226 | **Session initializing**: "Session is still initializing. Please try again in a moment." | 17:287 | Covered |
| 19 | Permission refused before a call (race only) | ConfigurationWindowBody.jsx:228-232 | **Permission denied**: "You need ${permission} to use ${actionName}." (e.g. "You need config:write to use configuration changes.") | — | Missing |

### Save, reload, reset, unsaved changes, conflicts

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 20 | Draft kept across tab switches and docking (module memory, never workspace storage); rebased onto session changes | ConfigurationWindowBody.jsx:91-120, 179-194; configDraft.js:1-52 | — | 17:45 | Covered |
| 21 | Draft lost on page reload / sign-out | configDraft.js:19-22; workspace/components/WorkspaceFrame.jsx:113 | — | 17:45 | Covered |
| 22 | Closing the window with unsaved changes: no question, draft orphaned | ConfigurationWindowBody.jsx:118-120; workspace/lib/leaveReasons.js:20-41 | — | — | Missing |
| 23 | Save button (System, Connections, Tools, Rules only; config:write+users:manage); primary style when dirty; greyed while busy | ConfigurationWindowBody.jsx:517-518, 655-657 | "Save" | 17:39, 17:47-52 | Covered |
| 24 | Save refused: nothing loaded | ConfigurationWindowBody.jsx:307-311 | **Configuration notice**: "The configuration has not been loaded, so it cannot be saved. Reload it first." | 17:282, 19:925 | Covered |
| 25 | Save keeps admin-only keys out for non-admins | ConfigurationWindowBody.jsx:316-321 | **Not all of it can be saved**: "Only an administrator can change: … The rest is saved." | 17:281, 19:924 | CONFLICT (manual lists it as a message you may see; the code can no longer show it: Save is offered only with users:manage, so `canManageUsers` is always true there) |
| 26 | Save never sends the domain from the draft (session domain used) | ConfigurationWindowBody.jsx:322-327 | — | — | Missing (minor, internal) |
| 27 | Profile mapping + formatting rules saved first, to /domain-config (B-23/B-24) | ConfigurationWindowBody.jsx:328-335, 271-303 | busy "Saving profile and formatting…" | 17:51 | Partial (busy text not quoted) |
| 28 | Conflict on profile/formatting: Keep mine / Take theirs | ConfigurationWindowBody.jsx:280-296 | **Changed meanwhile**: "${who} saved this domain’s profile mapping or formatting rules since you opened them. Replace theirs with yours?" · "Keep mine" · "Take theirs" | 17:51 | Covered |
| 29 | Take theirs | ConfigurationWindowBody.jsx:289-293 | **Configuration notice**: "Theirs were loaded. Save again to keep your other changes." | 17:51 | Covered |
| 30 | Profile/formatting refused or changed again | ConfigurationWindowBody.jsx:297-300 | **Profile and formatting not saved**: Service reason or "They were changed again meanwhile. Try once more." | — | Missing |
| 31 | Profile/formatting over 1 MB | services/domainConfigApi.js:30-32 | "The profile and formatting settings are over 1 MB together. Use smaller or fewer icons." | — | Missing |
| 32 | Save not cancellable (no Esc) | ConfigurationWindowBody.jsx:336-337 | — | — | Missing (minor) |
| 33 | Save answered without success | ConfigurationWindowBody.jsx:339-342 | **Configuration notice**: Service reason (getConfigurationErrorMessage) | 19:923 (sensitive_keys) | Partial |
| 34 | Password dropped because an address changed (B-46) | ConfigurationWindowBody.jsx:343-345 | **Saved password cleared**: "The address changed, so the Service dropped: X. Enter it again." | 17:56, 19:927 | Covered |
| 35 | Save success | ConfigurationWindowBody.jsx:353-355 | **Configuration saved**: "Configuration saved successfully." | 17:52 | Covered |
| 36 | Saved but no configuration came back | ConfigurationWindowBody.jsx:356-371 | **Configuration saved**: "Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows." | 17:283, 19:926 | Covered |
| 37 | Save error | ConfigurationWindowBody.jsx:372-374; configModel.js:469-486 | **Configuration error**: Service reason or "Could not save configuration. Try again."; also "Configuration payload must be an object.", "Trusted entities are invalid.", "Risk entities are invalid." | — | Missing |
| 38 | Main configuration save has no conflict check (last write wins, B-4 "Later") | services/configurationApi.js:43-46 | — | — | Missing (manual implies conflicts are caught only for profile/formatting; does not say other settings are overwritten silently) |
| 39 | Reload button (everyone; greyed while busy) | ConfigurationWindowBody.jsx:645 | "Reload" · title "Reload the saved session configuration" | 17:35 | Partial (manual does not say Reload throws away unsaved changes without asking) |
| 40 | Reload success / failure | ConfigurationWindowBody.jsx:234-249 | **Configuration loaded**: "Latest session configuration loaded." · **Configuration notice**: reason · **Configuration error**: "Could not load configuration. Try again." | — | Missing |
| 41 | First load is quiet (no notice) | ConfigurationWindowBody.jsx:251-255 | — | — | Missing (minor) |
| 42 | Reset button (administrators) | ConfigurationWindowBody.jsx:648-650 | "Reset" · title "Load the default configuration" | 17:36, 17:58 | Covered |
| 43 | Reset confirmation | ConfigurationWindowBody.jsx:380-386 | **Reset to defaults?** "Load the default configuration for this session? It replaces the current settings for every Source window[ and discards your unsaved changes]." · "Reset" | 17:58 | Covered |
| 44 | Reset success / failure | ConfigurationWindowBody.jsx:387-398 | **Configuration reset**: "Default configuration loaded for this session." · **Configuration error**: "Could not reset configuration. Try again." | — | Missing |
| 45 | Session config change elsewhere (Source window domain switch) flows in; untouched keys follow | ConfigurationWindowBody.jsx:179-194; configDraft.js:38-52 | — | 06:214 (Source side) | Partial |

### Export and import (.lxac)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 46 | Export button (administrators) | ConfigurationWindowBody.jsx:651 | "Export" · title "Export an encrypted configuration file" | 17:37, 17:66-71 | Covered |
| 47 | Export with unsaved changes | ConfigurationWindowBody.jsx:461 | **Unsaved changes**: "Export uses the saved session configuration. Save first to include your edits." | 17:68 | Covered |
| 48 | Export dialog title and hints | LxacDialog.jsx:58, 64-70 | "Export configuration" · "Enter a password to encrypt this configuration. You will need it to import the file into another session." · "It holds your own columns of this session, if you have any." | 17:64-73 | Covered |
| 49 | Encryption password + rule hint | LxacDialog.jsx:86-98 | "Encryption password" · "At least 12 characters, 5 of them different, and no space at either end. It cannot be recovered." | 17:69, 21:168 | Covered |
| 50 | Confirm password | LxacDialog.jsx:99-111 | "Confirm encryption password" | 17:70 | Covered |
| 51 | Show password characters | LxacDialog.jsx:112-115 | "Show password characters" | — | Missing |
| 52 | Export validation | LxacDialog.jsx:20-40 | "Use at least 12 characters for the encryption password." · "Use at least 5 different characters." · "The password cannot start or end with a space." · "Passwords do not match." | 17:286, 19:933-935 | Partial ("Passwords do not match." not in the manual) |
| 53 | Export/Import submit greyed until a password (and for import a file) is given; no reason shown | LxacDialog.jsx:119 | "Export" / "Import" · "Exporting…" / "Importing…" | — | Missing |
| 54 | Export success (file Linkx_config_YYYYMMDD_HHMMSS.Lxac) | ConfigurationWindowBody.jsx:495-497; services/configurationApi.js:118-136 | **Configuration exported**: "Encrypted configuration exported as ${filename}. Keep your password safe." | 17:71 | Partial (file name not given) |
| 55 | Export failure | ConfigurationWindowBody.jsx:498-500 | "Failed to export encrypted configuration. Try again." (or Service reason) | — | Missing |
| 56 | Import button (administrators) | ConfigurationWindowBody.jsx:652 | "Import" · title "Import an encrypted configuration file" | 17:38, 17:75-80 | Covered |
| 57 | Import with unsaved changes asks first | ConfigurationWindowBody.jsx:467-472 | **Discard unsaved changes?** "Importing a configuration replaces the current settings and discards your unsaved changes. Continue?" · "Continue" | 17:77 | Covered |
| 58 | Wrong file type | ConfigurationWindowBody.jsx:480-483 | **Invalid file type**: "Only LinkX encrypted configuration files (.lxac) are supported." | 17:284, 19:931 | Covered |
| 59 | File checked by the Service (verify); unreachable verify lets it through | ConfigurationWindowBody.jsx:484-488; services/configurationApi.js:102-116 | **Invalid file format**: Service error or "The selected file is not a valid LinkX encrypted configuration file." | 17:78, 19:932 | Covered |
| 60 | Import dialog: file badge, size, drop file, select file | LxacDialog.jsx:72-82 | file name · "(N KB)" · ✕ ("Drop selected file") · "Select file…" | — | Missing |
| 61 | Import dialog hints | LxacDialog.jsx:64-70 | "Enter the decryption password to import and merge this multi-domain configuration into the active session." · "Column lists in it that differ from the domain’s become your own columns (Connections ▸ Own columns, where they can be restored)." | 17:82 | Covered |
| 62 | Decryption password | LxacDialog.jsx:86-97 | "Decryption password" | 17:79 | Covered |
| 63 | Import refusals | services/configurationApi.js:138-143; ConfigurationWindowBody.jsx:503-509 | "The password is wrong, or the file is damaged." · "Incorrect password. Please verify the password and try again." · "Integrity check failed: the file appears to be damaged or modified." · "Could not decrypt configuration file. Try again." | 17:285, 19:930, 19:936 | Partial ("Incorrect password…" and "Could not decrypt configuration file. Try again." not in the manual) |
| 64 | Import success | ConfigurationWindowBody.jsx:510-512 | **Configuration imported**: "Configuration decrypted and imported. Multi-domain settings applied." | 17:80 | Covered |
| 65 | Dialog cannot be closed while submitting | LxacDialog.jsx:61 | — | — | Missing (minor) |

### System tab

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 66 | Domain hero | ConfigurationPanels.jsx:76-87 | "Domain pillar (session)" · domain name · "Configured" / "Unconfigured" · "The active investigative pillar. Switching re-projects database catalogs, ports, storage paths and schema mappings on the Service." | 17:88 | Covered |
| 67 | Domain facts | ConfigurationPanels.jsx:88-94 | "Target DB", "Storage port" (default "5000"), "Date field", "Source / target" ("Auto" when unset), "Storage path" | 17:88 | Partial ("Auto" and the 5000 default not explained) |
| 68 | Tables line | ConfigurationPanels.jsx:97-102 | "Tables" · table names | 17:88 | Covered |
| 69 | Switch domain pillar block (config:write+users:manage, or analysis:run); only granted domains | ConfigurationPanels.jsx:33, 104-131 | "Switch domain pillar" · "Takes effect immediately for this session and every Source window." / "Switching pillar and projecting configuration…" | 17:90 | Covered |
| 70 | Domain buttons (Ready / Unconfigured; greyed while switching) | ConfigurationPanels.jsx:110-128 | name · "Ready" / "Unconfigured" | 17:90 | Covered |
| 71 | Switch with unsaved changes | ConfigurationWindowBody.jsx:406-411 | **Discard unsaved changes?** "Switching the domain pillar discards unsaved configuration changes. Continue?" · "Switch domain" | 17:90 | Covered |
| 72 | Switch success | ConfigurationWindowBody.jsx:431-436 | **Domain pillar switched**: "Session domain switched to X. Storage targets and connection settings re-projected." | — | Missing |
| 73 | Switch refused | ConfigurationWindowBody.jsx:421-424 | **Domain switch failed**: Service reason (e.g. "You don’t have access to the domain “x”.", "There is no such domain.") or "Could not switch to X." | 19:66 | Covered |
| 74 | Switch error | ConfigurationWindowBody.jsx:437-439 | **Domain switch error**: "Failed to switch domain pillar." | 19:66 quotes the Source window's "Failed to switch the domain. Please try again." | Missing |
| 75 | Session timeout policy block (administrators) | ConfigurationPanels.jsx:135-161 | "Session timeout policy" · "The organisation’s limits: each user may choose shorter times for themselves in Settings ▸ Preferences. Saved to the Service session policy. Source: X." | 17:92-94 | Covered |
| 76 | Warn after / Lock after / Log out after (minutes, ⓘ tips) | ConfigurationPanels.jsx:53-57, 143-151 | "Warn after" (0–1,439), "Lock after" (1–1,440), "Log out after" (1–1,440) · ⓘ "Minutes without activity before … Range … · whole minutes" · "min" | 17:96-100, 21:20-21 | Covered |
| 77 | Timeout values clamped, saved at once (PATCH after 450 ms), not with Save | ConfigurationPanels.jsx:47-51; shared/session/SessionProvider.jsx:455-482 | — | — | Missing (manual does not say these apply at once, outside Save/Reset/Reload) |
| 78 | Fields the Service marks not editable are greyed | ConfigurationPanels.jsx:42-45, 147 | — | 17:102 | Covered |
| 79 | Policy notes | ConfigurationPanels.jsx:67-71, 159 | "Auth token lifetime: N minute(s)." · "Refreshing session policy…" · "Saving session policy…" | — | Missing |
| 80 | Policy error | ConfigurationPanels.jsx:160; SessionProvider.jsx:476-479 | error text in the block · **Session policy save failed**: Service text or "Could not save the Service session policy." · "Could not refresh the Service session policy." | — | Missing |
| 81 | Services block description | ConfigurationPanels.jsx:163 | "Services" · "Auto fill is saved with the configuration; External access applies at once." | 17:104-117 | Covered |
| 82 | Auto fill fields switch | ConfigurationPanels.jsx:64-66 | "Auto fill fields" · "Fill Source window fields from this configuration." | 17:108, 17:111 | Covered |
| 83 | Notes block (administrators) | ConfigurationPanels.jsx:171-178 | "Modifications apply to the next instances (new connections and Source windows)." · "Removing a rule deletes it permanently." · "Saving is required to add new rules." · "Remember to back up (Export)." | — | Missing (and two of the notes are out of date: see Code gaps) |
| 84 | Hidden: "Automate across services", "Remote requests", "Require re-auth after lock" (saved values kept) | ConfigurationPanels.jsx:58-63, 153-158 | — | — | Covered (nothing visible; correctly absent) |

### External access (System ▸ Services)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 85 | Card shown only with config:write and users:manage | ConfigurationPanels.jsx:166; ConfigurationWindowBody.jsx:532; externalAccess.js:24-25 | — | 17:109, 17:294 | Covered |
| 86 | State read on open (GET /api/v1/system/external-access) | ExternalAccessCard.jsx:74-80; externalAccess.js:69-79 | — | 17:117 | Covered |
| 87 | Switch, on | ExternalAccessCard.jsx:84-88, 92-99 | "External access" · "Turn off to refuse every request from service accounts and external parties at once. For emergencies." | 17:109, 17:117 | Covered |
| 88 | Switch, off | ExternalAccessCard.jsx:88 | "Off since <date> by <user>: <reason>. Service accounts and external parties are refused." | 17:142 | Covered |
| 89 | Switch greyed while the state is unknown (loading or unreadable) | ExternalAccessCard.jsx:97 | — | — | Missing |
| 90 | State could not be read | ExternalAccessCard.jsx:100; externalAccess.js:77 | Service reason or "The state of external access could not be read." | — | Missing |
| 91 | Reason popup: turn off | ExternalAccessCard.jsx:40-61 | "Turn external access off?" · "Refuses every request from service accounts and external parties, and holds what Linkx would send out. People signed in to Linkx go on working; running work runs to its end." · "This stops traffic; it does not withdraw credentials. If a secret may have been stolen, also deactivate that service account or change its secret before turning access back on." | 17:119-138, 17:148 | Covered |
| 92 | Reason popup: turn on | ExternalAccessCard.jsx:40-43 | "Turn external access back on?" · "Service accounts and external parties are accepted again, and held feedback is sent." | 17:140 | Covered |
| 93 | Reason field (1–500, spaces collapsed); audit hint | ExternalAccessCard.jsx:44, 53-58; externalAccess.js:47-48, 82-84 | "Reason" · "Why it is turned off\|back on. At most 500 characters." · "The reason is written to the Service’s security audit, with your name and the time." | 17:137, 17:142 | Covered |
| 94 | Buttons; primary greyed until a reason is typed (no reason shown) | ExternalAccessCard.jsx:48-49 | "Cancel" · "Turn off" / "Turn on" / "Saving…" | 17:138, 17:140 | Partial (greyed state not described) |
| 95 | Change refused | externalAccess.js:83-95 | "Give the reason for the change." · "The reason is longer than 500 characters." · "The reason is not accepted: give 1 to 500 characters." · "Only a person signed in to Linkx can do that, not a service account." · "Your account lacks the “…” permission." · "External access could not be changed. Try again." | 17:292-293, 19:939-941 | Partial ("The reason is not accepted…" and "External access could not be changed. Try again." not in the manual) |
| 96 | Change done | ExternalAccessCard.jsx:29-34 | **External access is off**: "Every request from service accounts and external parties is refused. People signed in to Linkx go on working." · **External access is on**: "Service accounts and external parties are accepted again." | — | Missing |
| 97 | Workspace banner while off (users:manage or config:write) | externalAccess.js:12-14, 24 | — | 17:144-146 | Covered |

### Connections tab

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 98 | Without config:write+users:manage only Own columns (tab "Your columns") | ConfigurationPanels.jsx:224-227 | — | 17:20, 17:167 | Covered |
| 99 | Hero | ConfigurationPanels.jsx:233-243 | "Connections" · "Broker, storage and search" · "The endpoints offered to Source windows. Saved with the configuration." | 17:156 | Covered |
| 100 | Figures | ConfigurationPanels.jsx:244-249 | "Broker" (address, "topic X" / "no topic chosen") · "Storage" ("database X" / "no database chosen") · "Tables" ("storage tables") · "Search endpoints" ("of 5 set · Elastic scroll\|Hive / Spark") | — | Missing |
| 101 | Broker: IP address + Topic, each a list and a custom box | ConfigurationPanels.jsx:253-282; shared/components/form/FormFields.jsx:85-117 | "Broker" · "Kafka addresses and topics offered to realtime Source windows." · "IP address", "Topic" · "Select…" / "No saved values" · "Custom Kafka / API address", "Custom Kafka topic" | 17:160 | Covered |
| 102 | A custom value becomes the chosen one and joins the list on Save | configModel.js:393-402 | — | — | Missing |
| 103 | Storage: IP address + Database (lists with custom boxes) | ConfigurationPanels.jsx:284-311 | "Storage" · "HDFS / Hive storage used by batch Source windows." · "Custom HDFS address", "Custom database name" | 17:161 | Partial (custom boxes not mentioned for Storage) |
| 104 | Ports (free text, no check) | ConfigurationPanels.jsx:187-193, 312-319 | "Ports" · "Hadoop RPC", "Hadoop Web", "Spark", "Hive", "API" · placeholder "port" | 17:161 | Covered |
| 105 | Storage path | ConfigurationPanels.jsx:322-324 | "Storage path" · "Base folder searched by the Storage step. Switching the domain pillar re-projects it." · placeholder "/user/<domain>/cleaned_partitioned" | 17:161 | Partial (re-projection on switch not mentioned here; 17:90 says it generally) |
| 106 | Tables (comma separated) | ConfigurationPanels.jsx:325-327 | "Tables" · "Comma separated." · "table_a, table_b" | 17:161 | Covered |
| 107 | Search endpoints (5, free text) | ConfigurationPanels.jsx:195-201, 332-341 | "Search" · "Endpoints used by file, Elastic and Hive searches." · "API search endpoint", "Elasticsearch fuzzy endpoint", "Elasticsearch strict endpoint", "Hive fuzzy endpoint", "Hive strict endpoint" | 17:162 | Covered |
| 108 | Large search retrieval | ConfigurationPanels.jsx:342-349 | "Large searches" · "Large search retrieval" · "Hive / Spark query" / "Elasticsearch scroll" | 17:163 | Covered |
| 109 | Elasticsearch scroll limit (min 1, step 1000, default 1,000,000; greyed unless scroll) | ConfigurationPanels.jsx:350-360; configModel.js:25, 115-119 | "Elasticsearch scroll limit" · "Used when large fuzzy search results are converted into a dataframe." | 17:163 | Partial (default and the meaning are not given) |
| 110 | Own columns at the foot (detail in part B: OwnColumns.jsx) | ConfigurationPanels.jsx:365; ConfigurationWindowBody.jsx:545-557 | — | 17:165-173 | Covered (see part B) |

### Tools tab

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 111 | Hero | ConfigurationPanels.jsx:443-454 | "Tools" · tool name or "Analysis tool" · "Graph tool (Neo4j) defaults used when Source windows connect a tool." | 17:179 | Covered |
| 112 | Figures | ConfigurationPanels.jsx:455-460, 437-439 | "URL address" ("port X" / "no protocol port") · "Database" ("graph database") · "Account" ("password will be cleared" / "new password on save" / "password saved" / "no password") · "Tables" ("tool tables") | — | Missing |
| 113 | Connection: Tool, URL address, Protocol port, Web UI port | ConfigurationPanels.jsx:466-488 | "Connection" · "Which tool, and where it is reached." · "Tool" · "URL address" ("bolt://host:7687") · "Protocol port" ("Tool port") · "Web UI port" ("UI port") | 17:183 | Covered |
| 114 | Sign-in: Username | ConfigurationPanels.jsx:490-495 | "Sign-in" · "The account the tool is opened with." · "Username" | 17:184 | Covered |
| 115 | Password: saved state, replace, keep, clear/keep | ConfigurationPanels.jsx:402-430 | "Password · saved" · placeholders "Saved; type to replace" / "Password" / "Will be cleared on save" · "Clear" / "Keep" · "Leave empty to keep the saved password." | 17:184 | Partial ("Keep", which undoes Clear before saving, is not mentioned) |
| 116 | Data: Database (current + custom), Tables | ConfigurationPanels.jsx:501-521 | "Data" · "The database and tables the tool works on." · "Database" · "Custom database name" · "Tables" · "Comma separated." | 17:185 | Covered |

### Rules tab

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| 117 | Hero | ConfigurationPanels.jsx:589-606 | "Active rule" · rule or "No active rule" · "Built-in" · "The rule this session applies by default, and how its data is mapped, classified and drawn." | 17:193 | Partial (hero not described) |
| 118 | Figures | ConfigurationPanels.jsx:607-613 | "Rules" ("loaded") · "Column mapping" ("of N rows filled") · "Classified entities" ("N passing through") · "Profile fields" ("of N shown" / "profile card off") · "Formatting rules" ("N on") | — | Missing |
| 119 | Active rule block + Manage rules | ConfigurationPanels.jsx:619-623 | "Active rule" · "The rule this session applies by default. N rule(s) loaded." · "Manage rules" (title "Upload or remove rules in the Libraries window") | 17:193 | Covered |
| 120 | Active rule card | ConfigurationPanels.jsx:624-640 | "Applied to this session by default" / "Nothing is applied by default" · "No rule chosen" · "In use" / "Choose a rule" · "Built-in" | 17:193 | Partial |
| 121 | Change the active rule (select; built-ins marked) | ConfigurationPanels.jsx:641-657 | "Change the active rule" · "No rules loaded" · "<name> (Built-in)" · "Rule sets are uploaded and removed in Libraries → Rules." | 17:193, 22:15 | Covered |
| 122 | Column mapping, read-only + Open in Domains | ConfigurationPanels.jsx:663-687 | "Column mapping" · "Which source column is which field of the domain. It is the domain's, for everyone, and is changed in Domains." · "Open in Domains" · "#", "Database column", "Data model column", "From" · "not mapped" · "No column mapping entries yet." | 17:194 | Covered |
| 123 | Classified entities table | ConfigurationPanels.jsx:689-738 | "Classified entities" · "Entity name", "Key", "Value", "Category", "Pass through" · "No classified-entity entries yet." | 17:199-201 | Covered |
| 124 | Call-data (cdr) wording | ConfigurationPanels.jsx:690, 704-708 | "Classified entities (telecom whitelist / watchlist)" · "Subscriber / contact", "Identifier (MSISDN)", "Phone / contact number", "Telecom classification", "Pass through (suppress alerts)" | — | Missing |
| 125 | Category list (domain's, "(risk)" marked) and Other… (typed, max 80) | ConfigurationPanels.jsx:571-573, 747-776 | "Trusted", "Risk", "PEP", "Sanction" / cdr "Emergency / Service Hotlines", "SIM_BOX", "WANGIRI", "HIGH_RISK", "Trusted", "Risk" · "(risk)" · "Other…" · placeholder "Category name" | 17:201 | Partial ("Other…" and typed categories not mentioned) |
| 126 | Pass through switch (risk: greyed with reason) | ConfigurationPanels.jsx:722-727 | "Passing" / "Restricted" · title "A risk is never passed through." | 17:201 | Covered |
| 127 | Add row; Load emergency presets (cdr) | ConfigurationPanels.jsx:692-697, 561-569 | "Add row" · "Load emergency presets" | 17:201 | Covered |
| 128 | Presets already there | ConfigurationPanels.jsx:564-566 | **Presets**: "Emergency hotlines (911, 994, 991, 980) are already present." | — | Missing |
| 129 | Remove row (bin, no confirmation, unsaved until Save) | ConfigurationPanels.jsx:728-732, 779-787 | title "Remove" · aria "Remove entity row N" | — | Missing |
| 130 | Field limits: name and value 500, key 160 | ConfigurationPanels.jsx:555-559 | — | — | Missing |
| 131 | Rows without a Key are dropped on Save | configModel.js:258-260 | — | — | Missing |
| 132 | Profile mapping fields | ConfigurationPanels.jsx:840-910 | "Profile mapping fields" · "What the actor profile card shows when a node is clicked in a Graph window: the node property behind the portrait and each detail." · "Show the actor profile on node click" · "Open the profile card when a node is clicked in a Graph window." · "Portrait", "Full name", "ID", "Acc No.", "Tel", "Address" · "Shown" | 17:197, 22:17 | Covered |
| 133 | Profile mapping placeholders and hint; inputs greyed while the card is off | ConfigurationPanels.jsx:874, 892, 908 | "An image link property, e.g. PHOTO_URL (empty: no portrait)" · "Node property (empty: —)" · "Property names as they appear in the graph's node data (exact spelling). The portrait takes an https or data:image link." | 17:197 | Partial (exact spelling, https/data:image rule, greyed-while-off not mentioned) |
| 134 | Formatting rules | ConfigurationPanels.jsx:797-834 | "Formatting rules" · "Conditional formatting every Graph window of this domain applies, below its own rules: when a node or link matches, how it is drawn." · "Edit rules…" · "off" · "No formatting rules for this domain yet." · editor "Formatting rules · <domain>" | 17:196 | Covered |

### Code gaps

Each with where it is and a suggested fix. Nothing was changed.

### Unsaved changes lost silently

1. **Reload throws away unsaved changes without asking.** `ConfigurationWindowBody.jsx:234-249, 645`: `reload()` adopts the loaded configuration as the new draft. Reset (380-386), Import (467-472) and the domain switch (406-411) all ask first; Reload does not. *Fix:* when `dirtyRef.current`, ask "Discard unsaved changes?" ("Reloading discards your unsaved configuration changes. Continue?", confirm "Reload") before `runBusy`; manual 17:35 to say so.
2. **Closing the Configuration window with unsaved changes asks nothing.** `ConfigurationWindowBody.jsx:118-120` keeps the draft per window id in module memory (`configDraft.js:9-17`); when the window is closed its id is gone, so the draft cannot come back, and it stays in memory (it may hold a typed tool password) until sign-out (`WorkspaceFrame.jsx:113`). *Fix:* ask on close when the window has a dirty draft, and drop the draft (`keepConfigurationDraft(id, null)`) when the window closes.
3. **Page reload / sign-out does not count an unsaved Configuration draft.** `workspace/lib/leaveReasons.js:20-41` lists graphs, notes, evidence and STR results, not configuration drafts. The manual says so (17:45), but the leave question does not warn. *Fix:* add "The Configuration window has unsaved changes: they will be lost." when `configDraft` holds a dirty entry.
4. **Rows of Classified entities without a Key vanish on Save.** `configModel.js:258-260` (`if (!item.key) return acc;`). A row with a name and value but no key is dropped without a word. *Fix:* on Save, name such rows ("Row 3 has no Key, so it was not saved") or refuse the save until filled; manual 17:201 to say the Key is required.
5. **Session timeout policy is saved at once, while the footer says "Changes apply to the session after Save."** `ConfigurationPanels.jsx:47-51` → `SessionProvider.jsx:455-482` PATCHes after 450 ms; Save, Reset and Reload do not touch it. *Fix:* add to the block's description "Saved at once." (as External access does) and to manual 17:92.

### Destructive actions without confirmation

6. **Import replaces the session configuration with no warning when there are no unsaved changes.** `ConfigurationWindowBody.jsx:465-474`; the dialog says "import and merge" (`LxacDialog.jsx:67`) while the success notice and manual say it replaces. Reset asks "It replaces the current settings for every Source window". *Fix:* one line in the import dialog: "It replaces the current settings for every Source window of this session."
7. **Remove entity row** (`ConfigurationPanels.jsx:728-732`) has no confirmation; acceptable because nothing is saved until Save, but there is no undo short of Reload (which then discards everything else, gap 1). *Fix (optional):* none needed if gap 1 is fixed; mention in manual 17:201.

### Greyed controls that do not say why

8. a. **External access switch** greyed while its state is loading or unreadable (`ExternalAccessCard.jsx:97`), description still reads "Turn off to refuse …". `Option` already takes a `reason` (`SettingsPage.jsx:135-138`). *Fix:* `reason={loadError || 'Reading the state of external access…'}`.
   b. **Timeout fields** greyed when the Service does not list them as editable (`ConfigurationPanels.jsx:147`) or while the policy is being read or saved. *Fix:* `title` "The Service does not let this be changed." / "Saving session policy…".
   c. **Elasticsearch scroll limit** greyed unless "Elasticsearch scroll" is chosen (`ConfigurationPanels.jsx:357`). *Fix:* `title` "Used only with Elasticsearch scroll."
   d. **Profile mapping inputs and Shown switches** greyed while "Show the actor profile on node click" is off (`ConfigurationPanels.jsx:875, 893, 899`). *Fix:* `title` "Turn on Show the actor profile on node click first."
   e. **Export / Import submit** greyed until a password (and a file) is given (`LxacDialog.jsx:119`); the matching texts at 20-23 and 41-43 can never show because the button is greyed. *Fix:* `title` with those texts, or keep the button live and let the existing checks speak.
   f. **External access Turn off / Turn on** greyed until a reason is typed (`ExternalAccessCard.jsx:49`). *Fix:* `title` "Give the reason for the change."

### Things shown to accounts that cannot use them / dead branches

9. Since `canWrite` needs `users:manage` (`configAccess.js:19`), these never show, and two carry wrong wording (`config:write` alone is not enough): `ConfigurationPanels.jsx:390-400` (password "Changed by an administrator."), 447 and 597 ("Read-only" pills), 464 and 617 ("Read-only: you need config:write to change these settings."), 691 ("Only an administrator (users:manage) can edit classified entities."); `ConfigurationWindowBody.jsx:318-321` ("Not all of it can be saved", documented in manual 17:281 and 19:924, hence the CONFLICT row), 651 (alternate Export title), 404 (domain switch `requirePermission`). *Fix:* remove the dead branches, or keep and correct the wording to "config:write and users:manage"; drop "Not all of it can be saved" from the manual if the branch goes.
10. **Notes block is out of date** (`ConfigurationPanels.jsx:173-176`): "Removing a rule deletes it permanently." and "Saving is required to add new rules." Rules are uploaded and removed in Libraries now, and an upload saves itself. *Fix:* replace with "Rule sets are uploaded and removed in Libraries ▸ Rules." or drop the two lines (owner to confirm the wording).

### Raw or wrong error texts

11. **Raw Service `detail` shown as is.** `configModel.js:484` returns any `detail` other than two known codes, so a snake_case code (e.g. a validation code for a port) reaches the user. *Fix:* pass it through `sanitizeBackendUserMessage(detail, fallback)` and drop it when it looks like a code (`/^[a-z0-9_]+$/`).
12. **"Permission denied" wording** (`ConfigurationWindowBody.jsx:230`): "You need config:write to use configuration changes." Raw permission and odd grammar (only reached in a race). *Fix:* "Your account lacks the “config:write” permission." as `apiErrors.js` words it.
13. **Domain switch error differs from the Source window's.** `ConfigurationWindowBody.jsx:438` "Failed to switch domain pillar." vs `SourceWindowBody.jsx:2002` "Failed to switch the domain. Please try again." (the one in manual 19:66). *Fix:* use one text in both.
14. **Session policy errors show `error.message`** (`SessionProvider.jsx:444, 476`), which can be a raw fetch/Service text. *Fix:* `getServiceRefusalMessage(error) || 'Could not save the Service session policy.'`.

### Stuck or wrong states

15. **Active rule select shows the first rule when no rule (or an unknown rule) is active.** `ConfigurationPanels.jsx:643-655`: the controlled value `''` matches no option when rules exist, so the browser shows the first rule; choosing that rule fires no change, so it cannot be made active without picking another first. *Fix:* add `<option value="" disabled>Choose a rule…</option>` when `activeRule` is empty or not in `ruleNames`.
16. **Import, Reset and domain switch trust the answer to carry the configuration.** `ConfigurationWindowBody.jsx:394, 430, 510` adopt `result.configuration` even when `result.returned` is false (`configurationApi.js:17-21` then gives `{}`), which would empty the draft and the session configuration Source windows read. Save already guards with `mutateAndLoad` (259-263). B-10 is "Later". *Fix:* run Reset, Import and switch through `mutateAndLoad` too.
17. **Warn after accepts 1,440.** `ConfigurationPanels.jsx:49` clamps every field to 1,440, while the field and manual say 0–1,439 (`max` 1439 is only a browser hint). No check that Warn ≤ Lock ≤ Log out either. *Fix:* clamp to the row's own max; check order or follow the Service (question 4).
18. **Save is live with nothing changed** (`ConfigurationWindowBody.jsx:656`) and posts the whole configuration again. Harmless; optional *fix:* grey it with `title` "Nothing to save." when not dirty.

### Missing busy states

19. **Checking an import file** (`ConfigurationWindowBody.jsx:484`, `verifyLxacFile`) runs with no busy state: nothing shows between choosing the file and the dialog. *Fix:* `runBusy('Checking the file…', …)`.
20. **External access state loading** shows no "Loading…" (gap 8a).

### Demo Service (`src/dev/demo/demoService.js`)

21. **Missing routes** (they fall through to `ok({})` at demoService.js:897):
    - `POST /configuration/lxac/verify`: every file passes.
    - `POST /configuration/export/encrypted`: downloads the JSON `{"message":"success","results":{}}` named `.Lxac`.
    - `POST /configuration/import/encrypted`: "succeeds" without a configuration, so (gap 16) the draft is emptied; wrong-password and damaged-file answers cannot be shown.
    *Fix:* teach the three routes: verify by extension/marker, export an invented blob, import that checks the password (`wrong_password_or_damaged`) and answers the demo configuration.
22. **`/configuration` save keeps nothing** (`demoService.js:604-645`): every answer is the fixed `demoSessionConfiguration`, so after Save the edits disappear; no `sensitive_keys` refusal for non-admins, no `credentials_cleared`, and `load_default` is the same as `load` with no permission check. *Fix:* keep saved keys per session; refuse password/entity keys without `users:manage`; answer `credentials_cleared` when `active_tool_url` changes.
23. **`/auth/session-policy`** (demoService.js:654): GET and PATCH answer the same fixed policy, without `editable_fields` and without a permission check; PATCH keeps nothing. *Fix:* keep the policy, answer `editable_fields` by role (B-15).
24. **`/api/v1/system/external-access`** (demoService.js:694-703): no permission check on GET or PUT, no `users_only` refusal. *Fix:* 403 `{code:'forbidden', permission}` as the Service does.

### Service questions

Related entries in `docs/backend-requests.md`: B-1 (RBAC, line 48), B-2 (secrets, 64), B-4 (optimistic concurrency, 88; "Later"), B-7 (job cancel, 130), B-10 (save/switch/import return the full configuration, 159; "Later, exists, report if not"), B-11 (push changes, 166; "Later"), B-15 (editable policy fields, 190), B-17 (LXAC password policy, 196), B-23/B-24 (profile mapping, formatting rules, 247/284), B-46 (`credentials_cleared`), B-56 (analysts held config:write, 865), B-61 (external access, 920). None needs a new B-n from this sheet; the questions below belong in the one request file when it is next sent (owner rule: collect, send at the end).

1. **B-4:** when will `POST /configuration {id:'save'}` take a version and answer `409 version_conflict`? Today two administrators overwrite each other's connections, tool and rules settings without notice (only profile mapping and formatting rules are versioned).
2. **B-10:** do `load_default`, the domain switch and `/configuration/import/encrypted` always answer the full configuration? (Gap 16.)
3. **Validation of connection fields:** does the Service check ports, URLs, endpoints, `elastic_scroll_limit` and tool ports? With which code and fields, so we can word them instead of showing `detail` (gap 11)?
4. **Session policy:** must Warn ≤ Lock ≤ Log out hold, and is a warning of 1,440 minutes refused? Does `editable_fields` now reflect the caller (B-15)?
5. **B-17:** does the Service enforce 12 characters / 5 different / no end spaces on export, and with which code? Which import codes are current: `wrong_password_or_damaged` only, or also `invalid_password` / `tampered_file` (`configurationApi.js:138-143`)?
6. **Import permission:** does import need `users:manage` as well as `config:write` (privileges by weight), and does it merge or replace?
7. **Classified entities:** is a row without `key` refused or dropped by the Service (gap 4)?
8. **External access GET** for an account with `config:write` but not `users:manage` (banner only): confirmed allowed (externalAccess.js:8 says either)?

## B. Domains

Status of this sheet: **inventory (2026-12-25), part B (Configuration ▸ Domains, with Own columns and the active domain in Source windows)**. Read-only; nothing in the project was changed.

Code read: `src/features/configuration/components/{DomainsPanel,DomainSection,DomainHistory,DomainSensitivity,DomainColumns,DomainMapping,OwnColumns,ConfigurationWindowBody}.jsx`, `hooks/useDomainSection.js`, `lib/{domainDrafts,domainChanges,domainFields,configAccess,configModel}.js`, `src/services/{domainConfigApi,configurationApi,apiErrors}.js`, `src/app/SessionLifecycle.jsx`, `src/features/source/components/SourceWindowBody.jsx`, `src/dev/demo/demoService.js`. Manual: chapters 17, 06, 06b, 08, 14, 19, 21, 22. "Where" is relative to `src/features/configuration/components/` unless a path is given. Manual references are chapter:line (17 = 17-configuration.md, 06b = 06b-source-input.md, 19 = 19-messages.md, …). {Domain} is the domain’s display name.

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| A. Page frame, domain picker, figures and part tabs | 16 | 10 | 4 | 2 | 0 |
| B. Thresholds | 22 | 11 | 4 | 7 | 0 |
| C. Sensitivity | 16 | 7 | 4 | 5 | 0 |
| D. Score lineage | 19 | 6 | 2 | 9 | 2 |
| E. Columns | 17 | 4 | 4 | 9 | 0 |
| F. Column mapping | 16 | 7 | 7 | 2 | 0 |
| G. Shared: audit trail, missing parts, changes by others | 6 | 2 | 1 | 3 | 0 |
| H. The active domain in other windows | 5 | 5 | 0 | 0 | 0 |
| I. Related: Own columns (Connections tab; listed in the task) | 8 | 3 | 3 | 2 | 0 |
| **Total** | **125** | **55** | **29** | **39** | **2** |

### A. Page frame, domain picker, figures and part tabs

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| A1 | Domains tab in the tab bar, with its description in the tab and footer | configAccess.js:66-72; ConfigurationWindowBody.jsx:621,642 | "Domains" · "Each domain’s thresholds, sensitivity, score lineage, columns and column mapping." (reader: "…, to read.") | 17:23 | Covered |
| A2 | Tab shown to every `config:read` account; editing needs `users:manage` (canManageDomains) | configAccess.js:32,71; ConfigurationWindowBody.jsx:576 | — | 17:23, 17:211 | Covered |
| A3 | Domain picker (radio group "Domain to show"), one button per registered domain | DomainsPanel.jsx:560-567 | Display name of each domain | 17:209 | Covered |
| A4 | Marks on a domain button: "unsaved" (a draft in any part) or "active" (the session’s domain) | DomainsPanel.jsx:565 | "unsaved" / "active" | 17:211 (unsaved on the part tab only) | Partial: the marks on the domain buttons, and "active", are not described |
| A5 | The page follows the session’s domain until one is picked; a domain with edits stays shown when the session switches elsewhere | DomainsPanel.jsx:550-557 | — | 17:209 ("looking at a domain does not switch the session") | Partial: following the session and pinning an edited domain are not described |
| A6 | Page hero: eyebrow, domain name, sentence on the active domain | DomainsPanel.jsx:504-508 | "Domain" · "What detection uses for everyone in this domain. It is this session’s active domain." / "… It is not this session’s active domain: looking here does not switch it." | 17:209 | Covered |
| A7 | "Read-only" pill for an account without `users:manage` | DomainsPanel.jsx:507 | "Read-only" | 17:211 ("others read them") | Partial: the pill is not named |
| A8 | Figure Thresholds | DomainsPanel.jsx:516 | value, or "–" · "in N groups" / "not loaded" | 17:209 | Covered |
| A9 | Figure Latest version (taken from the threshold history only) | DomainsPanel.jsx:105-111,517 | "vN" / "—" · "by …" / "no saved version" / "needs users:manage" | 17:209 | Partial: does not say it is the thresholds’ version only, or that readers see "needs users:manage" |
| A10 | Figure Typologies | DomainsPanel.jsx:518 | count / "–" · "base scores" | 17:209 | Covered |
| A11 | Figure Score tiers | DomainsPanel.jsx:519 | count / "–" · "scale multipliers" | 17:209 | Covered |
| A12 | Part tabs | DomainsPanel.jsx:476-482,522-527 | "Thresholds", "Sensitivity", "Score lineage", "Columns", "Column mapping" | 17:211, 17:215-245 | Covered |
| A13 | "unsaved" mark on a part tab (Thresholds, Score lineage, Columns, Column mapping; never Sensitivity) | DomainsPanel.jsx:494,525 | "unsaved" | 17:211 | Covered |
| A14 | Loading screens | DomainsPanel.jsx:530; DomainSensitivity.jsx:49; DomainColumns.jsx:46; DomainMapping.jsx:37 | "Loading the domain’s settings…", "Loading the domain’s sensitivity…", "Loading the domain’s columns…", "Loading the domain’s column mapping…" | — | Missing |
| A15 | Unsaved edits kept per window, domain and part (across domains, parts, docking); lost on page reload and sign-out | domainDrafts.js:1-22; WorkspaceFrame.jsx:113 | — | 17:45 (describes the System…Rules draft only) | Missing |
| A16 | Footer on the Domains tab: tab description; Reload (and Reset, Export, Import for config:write) still shown; no Save | ConfigurationWindowBody.jsx:518,638-657 | description text · "Reload" … | 17:41 | Covered |

### B. Thresholds

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| B1 | Block title and description | DomainsPanel.jsx:185-187 | "Rule thresholds" · "What a rule must see before it raises a finding, for everyone in this domain. Only what you change is saved." / reader: "You need users:manage to change detection thresholds." | 17:217, 17:225 | Covered |
| B2 | Groups of fields: banking (4) and call data (4); keys the Service sends outside the known groups go to "Other thresholds" (or "Thresholds") | configModel.js:543-601; domainFields.js:46-62 | Banking: "Global baseline floor", "Per-rule amount floors (false positive suppression)", "Structural & ratio settings", "Regulatory limits & operating hours"; CDR: "Call patterns & relays", "Durations & night activity", "Network dispersion & towers", "Telecom fraud & telephony exploits" | 17:217 | Partial: CDR groups and "Other thresholds" not named |
| B3 | Number fields (min, max, step from the Service’s `keys` or the built-in list) and on/off switches | DomainsPanel.jsx:201-224; domainFields.js:36-41 | field labels from configModel.js | 17:217, 17:221 | Covered |
| B4 | ⓘ of a field | DomainsPanel.jsx:34-40,204,209 | hint · "Range X to Y" · "Whole number" · "Step N" · "Default N" / "Default on\|off" | 17:217 ("range and default") | Partial: hint, "Whole number" and step not mentioned |
| B5 | Mark on a field the Service sent no value for, with tooltip | DomainsPanel.jsx:204,209 | "default" / "not set" · tooltip "The Service sent no value for this one. It is saved only if you change it." | 17:217 | Covered |
| B6 | Changed field highlighted | DomainsPanel.jsx:203,208 | (is-changed style) | 17:221 | Covered |
| B7 | Checks on a typed value, shown under the field; Save greyed while one fails | domainDrafts.js:48-55; DomainsPanel.jsx:98,192,221 | "Enter a number." / "Enter a whole number." / "At least N." / "At most N." | — | Missing |
| B8 | The Service’s reason for a refused field, under that field (`errors: [{field, message}]`, 200 chars) | DomainsPanel.jsx:47-50,155,171,221 | Service text | — | Missing |
| B9 | Fill in defaults (nothing saved) and its notice | DomainsPanel.jsx:162-166,191 | "Fill in defaults" (Service keys) / "Fill in built-in defaults" · notice "Defaults filled in" "Not saved yet." | 17:222 | Covered |
| B10 | Discard changes (only with edits; no confirmation) | DomainsPanel.jsx:167-170,190 | "Discard changes" | 17:225 | Covered |
| B11 | Save button; greyed with nothing changed, a failing field, or while saving | DomainsPanel.jsx:192 | "Save thresholds" / "Save N changed" / "Saving…" | 17:223 | Covered |
| B12 | Save confirmation (up to 12 changes listed, then "and N more") | DomainsPanel.jsx:124-132; domainFields.js:21-26 | "Change {Domain} thresholds?" · "Everyone working in {Domain} gets this from their next run. {label}: {from} → {to}; …" · "Save" | 17:223 | Covered |
| B13 | Request: `POST /rule-thresholds` with the changed keys only, `version_id` when known, `domain` | DomainsPanel.jsx:136-141; configurationApi.js:181 | — | 17:225 | Covered |
| B14 | Success notice | DomainsPanel.jsx:143 | "Thresholds saved" · "{Domain}: N changed. They apply from the next run." | 17:225 (effect only) | Partial: notice not listed (17 or 19) |
| B15 | Refusal notice | DomainsPanel.jsx:155-156 | "Save failed" · Service reason, or raw `error.message`, or "Failed to save detection thresholds." | — | Missing |
| B16 | Another admin saved first (409 `version_conflict`): theirs become the base, edits kept | DomainsPanel.jsx:148-153 | "Not saved: changed meanwhile" · "{who\|Someone else} saved {Domain} thresholds since you opened them. Theirs are shown now and your edits are kept. Check them, then save again." | 17:213, 19:928 | Covered |
| B17 | Load failure: block with reason and Retry; nothing editable | DomainsPanel.jsx:64-79,175-180 | "{reason} The current thresholds are unknown, so they cannot be edited or saved." · "Retry" (fallback reason "Could not load detection thresholds.") | 17:288 | Partial: only the fallback text is listed; the shown reason is usually the raw error |
| B18 | No thresholds | DomainsPanel.jsx:228 | "This domain has no thresholds yet." | — | Missing |
| B19 | Open domain (`closed: false`): add a numeric key; added keys appear under "Added" | DomainsPanel.jsx:87-88,229,246-256; domainFields.js:65-68 | placeholder "new_threshold_name" · "Add threshold" · "Use small letters, digits and underscores, starting with a letter." / "It is there already." (max 80) | — | Missing |
| B20 | Thresholds the page has no field for, listed read-only (up to 100) | DomainsPanel.jsx:230-237; domainDrafts.js:41-45 | "Other thresholds of this domain (read-only here)" · lists shown joined, "none" | — | Missing |
| B21 | Readers: fields disabled, no buttons, no history | DomainsPanel.jsx:188,205,217,240 | — | 17:211 | Covered |
| B22 | Read again when someone else (or a preset) changes them (socket `domain_config_changed`) | DomainsPanel.jsx:63,82; domainChanges.js:46-54 | — | — | Missing |

### C. Sensitivity

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| C1 | Block title and description | DomainSensitivity.jsx:98 | "Sensitivity" · "A preset sets many thresholds at once, for everyone in this domain. What it changes is listed before it is applied." / reader: "You need users:manage to apply a preset." | 17:229 | Covered |
| C2 | Preset card: strictness guessed from the name, gauge icon, name with underscores as spaces | DomainSensitivity.jsx:15-40,112-118 | "Relaxed" / "Balanced" / "Strict" / "Strictest" / "Preset" | 17:229 | Covered |
| C3 | Tags on a preset | DomainSensitivity.jsx:119-122 | "In use" / "In use, changed by hand" · "N thresholds" | 17:229 | Covered |
| C4 | Apply button; all greyed while one is being checked; "Apply again" greyed (no reason) when the preset in use is unchanged | DomainSensitivity.jsx:124-126 | "Apply…" / "Apply again" / "Checking…" | 17:229 | Partial: not said that "Apply again" works only after hand changes |
| C5 | What a preset changes: dry run `POST /domain-config {domain, section:"sensitivity", preset, dry_run:true}` where versioned, else worked out from the preset’s values | DomainSensitivity.jsx:53-61; domainConfigApi.js:141-149 | — | 17:229 ("read what it changes") | Covered |
| C6 | Already on the preset, nothing changed | DomainSensitivity.jsx:67-69 | "Nothing to change" · "{Domain} is on the preset “x” already." | — | Missing |
| C7 | Apply confirmation | DomainSensitivity.jsx:71-82 | "Apply “x” to {Domain}?" · "Everyone working in {Domain} gets this from their next run. It changes N thresholds, those set by hand too: …" / "The Service did not say which thresholds it changes." / "No threshold changes value." · "Apply" | 17:229 | Partial: that hand-set thresholds are overwritten is not said |
| C8 | Request: `POST /domain-config {domain, section:"sensitivity", preset, version_id}` | DomainSensitivity.jsx:83; domainConfigApi.js:138 | — | 17:229 | Covered |
| C9 | Success notice | DomainSensitivity.jsx:88 | "Preset applied" · "{Domain} uses “x” from the next run." | — | Missing |
| C10 | Another admin changed it first | DomainSensitivity.jsx:84-86 | "Not applied: changed meanwhile" · "{who} changed {Domain} meanwhile. It is shown now; apply the preset again if you still want it." | 17:213 (as "Not saved: changed meanwhile") | Partial: this title and "apply again" are not given |
| C11 | Refusal notice | DomainSensitivity.jsx:89-90 | "Preset not applied" · reason / raw message / "The preset could not be applied." | — | Missing |
| C12 | Service stores but does not apply (`enforced: false`); same alert on Columns and Column mapping | DomainSensitivity.jsx:99; DomainColumns.jsx:112; DomainMapping.jsx:117 | "Saved, but the Service does not apply it at the moment." | — | Missing |
| C13 | Thresholds changed by hand since the preset (12 named, then "and N more") | DomainSensitivity.jsx:100-104 | "Changed by hand since the preset was applied: …." | 17:229 (tag only) | Partial |
| C14 | Unsaved thresholds in this domain | DomainSensitivity.jsx:105 | "You have unsaved thresholds in this domain. A preset does not include them, and they stay unsaved." | 17:229 | Covered |
| C15 | No presets | DomainSensitivity.jsx:131 | "This domain has no presets. Set its thresholds one by one." | — | Missing |
| C16 | Readers: presets listed without buttons; no history | DomainSensitivity.jsx:124,133 | — | 17:211 | Covered |

### D. Score lineage

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| D1 | Block title and description | DomainsPanel.jsx:436-438 | "Score lineage" · "How a finding's risk score is built, for everyone in this domain: points per typology, then points added by scale. Each save is a new version." / reader: "You need users:manage to change the score lineage." | 17:233 | Covered |
| D2 | Base score slider per typology (0–100), value, ⓘ | DomainsPanel.jsx:448-456 | "Base scores by typology" · ⓘ "Points a finding of this typology starts with, before the multipliers. Range 0 to 100 · Default N" | 17:233, 21:172, 22:25 | Covered |
| D3 | Typologies the Service sends that have no slider: kept and sent back, never shown | DomainsPanel.jsx:275,313,363 | — | — | Missing |
| D4 | Tier lists: banking / call data, with labels, ⓘ and (CDR) a duration note | DomainsPanel.jsx:459-468,423 | Bank: "Node count multipliers" (Min nodes), "Financial value multipliers" (Min amount); CDR: "Network scale / subscriber multipliers" (Min contacts / MSISDNs), "Cumulative duration volume score tiers" (Min duration (sec)), note "~N hrs" / "~N min" / "Ns" | 17:233 | Partial: CDR list names and the duration note are not given |
| D5 | Add points field | DomainsPanel.jsx:404-407 | "Add points" · ⓘ "Points added to the risk score once the minimum beside it is reached. A whole number." | 17:233 | Covered |
| D6 | Add a tier | DomainsPanel.jsx:419 | "+ Add threshold" | 17:233 | Covered |
| D7 | Remove a tier (bin icon; no confirmation) | DomainsPanel.jsx:409-415 | title "Remove", aria "Remove threshold" | — | Missing |
| D8 | No tiers | DomainsPanel.jsx:418 | "No tiers yet." | — | Missing |
| D9 | No checks on tier values: an emptied field becomes 0; negative, decimal, unordered or repeated minimums are accepted | DomainsPanel.jsx:387,402,406 | — | — | Missing |
| D10 | Discard changes (reads the Service’s version again) | DomainsPanel.jsx:338-342,441 | "Discard changes" | 17:225 (thresholds only) | Partial |
| D11 | Save button; greyed with nothing changed or while saving | DomainsPanel.jsx:442 | "Save new version" / "Saving…" | 17:233 | Covered |
| D12 | Save confirmation | DomainsPanel.jsx:344-360 | "Change {Domain} score lineage?" · "[Someone saved another version since you began: this replaces it. ]Everyone working in {Domain} gets a new version. {typology}: a → b; node count tiers: …; value tiers: …" · "Save" | — | Missing |
| D13 | Request: `POST /config/score-lineage {domain_id, base_scores (with the kept typologies), node_thresholds, money_thresholds \| duration_thresholds, version_id?, domain}` | DomainsPanel.jsx:263-268,363-368; configurationApi.js:183 | — | 17:233 | Covered |
| D14 | Success notice | DomainsPanel.jsx:370 | "Score lineage saved" · "{Domain}: saved as a new version." | — | Missing |
| D15 | Refusal notice | DomainsPanel.jsx:381 | "Save failed" · reason / raw message / "Error saving score lineage." | — | Missing |
| D16 | Another admin saved first (409): your edits stay on screen on top of theirs; theirs are not displayed | DomainsPanel.jsx:373-379 | "Not saved: changed meanwhile" · "{who} saved {Domain} score lineage since you opened it. Your edits are kept. Check them, then save again to replace theirs." | 17:213 says "Theirs is shown" | CONFLICT: manual says theirs is shown; code shows only your edits and a banner |
| D17 | Kept edits older than the saved version: banner, and Save replaces the newer version (sent with the fresh version_id, so no 409) | DomainsPanel.jsx:316-317,446,302,367 | "Someone saved another version since you began these edits. Saving replaces it; Discard changes shows it." | 17:213 ("Linkx does not overwrite it") | CONFLICT: manual says no overwrite; code overwrites after the confirmation |
| D18 | Load failure | DomainsPanel.jsx:425-431 | "Could not load the score lineage. The current values are unknown, so they cannot be edited or saved." · "Retry" | — | Missing |
| D19 | Values the Service did not send are filled with built-in defaults, unmarked (CDR node tiers only when `domain_id` matches) | DomainsPanel.jsx:298-311 | — | — | Missing |

### E. Columns

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| E1 | Block title and description | DomainColumns.jsx:101-103 | "Columns" · "The search and fetch columns everyone in this domain starts from. A user’s own columns come before these, for that user only." / reader: "You need users:manage to change a domain’s columns." | 17:239 | Covered |
| E2 | Three lists with hints | DomainColumns.jsx:14-18,114-143 | "Fetch columns" (What a search or a dataframe reads from the source.), "Search columns – strict" (Where an exact search looks.), "Search columns – fuzzy" (Where a fuzzy search looks.) | 17:239 (names only in 17:169-171 for Own columns) | Partial: the three lists are not named under Columns |
| E3 | Origin badge per list | DomainHistory.jsx:38-47; DomainColumns.jsx:122 | "Profile" / "Admin" / "Service account" / "Own" / raw value with "The Service did not say more." | 17:245 (for mapping only) | Missing |
| E4 | Count per list | DomainColumns.jsx:117,123 | "N column" / "N columns" | — | Missing |
| E5 | Text box: names split by comma or new line; repeated names (any case) dropped silently | DomainColumns.jsx:126-138; domainFields.js:76-84 | — | — | Missing |
| E6 | Checks on names; Save greyed while one fails | domainFields.js:72-89; DomainColumns.jsx:49,108,139 | "Not accepted: “x”, … and N more. Use letters, digits, _ . and - only." (1–128 chars) / "At most 200 columns (N now)." | — | Missing |
| E7 | Profile hint under a list | DomainColumns.jsx:141 | "… Profile: a, b." / "none" / "not sent" | — | Missing |
| E8 | Another admin changed a list you are editing | DomainColumns.jsx:50,140 | "Someone changed this list since you began: it is now … / empty." | 17:213 (general) | Partial |
| E9 | Discard changes (no confirmation) | DomainColumns.jsx:106 | "Discard changes" | — | Missing |
| E10 | Reset to profile: all lists (greyed when no list is admin-set, no reason) or one list (link only on admin-set lists) | DomainColumns.jsx:98,107,124 | "Reset to profile" | 17:239 | Covered |
| E11 | Reset confirmation and request `POST /domain-config/reset {domain, section:"columns", keys?, version_id}` | DomainColumns.jsx:87-96; domainConfigApi.js:139 | "Reset all columns of {Domain}?" / "Reset fetch columns of {Domain}?" · "Everyone working in {Domain} without columns of their own goes back to the domain’s profile. Fetch columns: N columns → the profile’s M" · "Reset" | 17:239 | Partial: the confirmation is not described |
| E12 | Save button | DomainColumns.jsx:108 | "Save columns" / "Saving…" | — | Missing |
| E13 | Save confirmation and request `POST /domain-config {domain, section:"columns", columns:{changed lists}, version_id}` | DomainColumns.jsx:74-85 | "Change {Domain} columns?" · "Everyone working in {Domain} without columns of their own gets this. [X and Y would be empty. ]Fetch columns: added …, removed … / another order" · "Save" | — | Missing |
| E14 | Success notices and Service warnings | DomainColumns.jsx:62-65 | "Columns saved" / "Columns reset" · "{Domain}: it applies from the next search and dataframe." · "Check the columns" (Service warning) | — | Missing |
| E15 | Another admin saved first | DomainColumns.jsx:58-60 | "Not saved: changed meanwhile" · "{who} changed {Domain} columns since you opened them. Theirs are shown beside your edits. Check them, then save again." | 17:213 | Covered |
| E16 | Refusal notice, reason under the refused list | DomainColumns.jsx:66-68 | "Columns not saved" · reason (e.g. "The fetch columns no longer hold a field the rules need. (…)") / raw / "The columns could not be saved." | 17:290, 19:929 | Partial: the title is not listed |
| E17 | Readers: read-only boxes, no buttons, no history | DomainColumns.jsx:104,124,131,147 | — | 17:211 | Covered |

### F. Column mapping

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| F1 | Block title and description | DomainMapping.jsx:105-107 | "Column mapping" · "Which source column is which field of the domain. Only the rows you change are saved." / reader: "Managed by an administrator (users:manage)." | 17:245 | Covered |
| F2 | Note above the table | DomainMapping.jsx:116 | "The mapping decides which source field is the account, amount or date in analyses. Changes apply to all users and service accounts of this domain." | 17:245 | Covered |
| F3 | Required fields with no row (always shown, also before a save) | DomainMapping.jsx:48,118 | "No row is mapped to: A or B; C. Data must have that field under its own name, or rules that need it cannot run." | 17:245 (confirmation warning only) | Partial |
| F4 | Table with source column, field, origin; sorted; empty state | DomainMapping.jsx:119-148 | "Source column" · "Field of the domain" · "From" · "not mapped" · "No rows yet." | 17:245 | Covered |
| F5 | Field of a row: list of the domain’s fields (an unknown current value kept as an extra option), or free text (≤128) when the Service sends none; picking "Choose a field" removes the row | DomainMapping.jsx:95-101,131-133 | "Choose a field" | 17:245 ("Change a row's field") | Partial: the free-text case and that "Choose a field" removes the row are not said |
| F6 | From column | DomainMapping.jsx:136 | origin badge, or "unsaved" · "profile: X" when the row differs from the profile | 17:245 (origins) | Partial: "unsaved" and "profile: X" not described |
| F7 | Row actions | DomainMapping.jsx:137-143 | "Undo" (changed row) · "Back to profile" (adjusted row) · "Remove" | 17:245 | Partial: "Undo" missing |
| F8 | Add a row, with its checks | DomainMapping.jsx:150-157; domainFields.js:113-117 | placeholder "Source column" · "Field of the domain" · "Add row" · "Use letters, digits, _ . and - only (at most 128)." / "This column is in the list already." | 17:245 | Partial: the checks are not described |
| F9 | Discard changes (no confirmation) | DomainMapping.jsx:110 | "Discard changes" | — | Missing |
| F10 | Reset to profile (greyed with no adjustments, no reason), confirmation, `POST /domain-config/reset {domain, section:"mapping", version_id}` | DomainMapping.jsx:84-93,111 | "Reset to profile" · "Reset {Domain} column mapping?" · "Every adjustment is dropped and {Domain} goes back to its profile, for all its users and service accounts. …" · "Reset" | 17:245 | Covered |
| F11 | Save button | DomainMapping.jsx:112 | "Save column mapping" / "Save N changed" / "Saving…" | 17:245 | Partial: the button is not named |
| F12 | Save confirmation and request `POST /domain-config {domain, section:"mapping", column_mapping:{changed rows: field \| null \| "__inherit__"}, version_id}` | DomainMapping.jsx:73-82 | "Change {Domain} column mapping?" · "The mapping decides … It applies to all users and service accounts of {Domain}. [Nothing would be mapped to … any more, so rules that need it may not run. ]SRC: a → b" · "Save" | 17:245 | Covered |
| F13 | Success notices and Service warnings | DomainMapping.jsx:62-63; domainConfigApi.js:117-125 | "Column mapping saved" / "Column mapping reset" · "{Domain}: it applies to dataframes made from now on. One made before must be made again." · "Check the column mapping" · "Nothing is mapped to … any more." | 17:245 (effect) | Partial: notices not listed |
| F14 | Another admin saved first | DomainMapping.jsx:56-58 | "Not saved: changed meanwhile" · "… Theirs is shown now and your edits are kept. Check them, then save again." | 17:213 | Covered |
| F15 | Refusal notice, reason beside the refused row | DomainMapping.jsx:64-66,134 | "Column mapping not saved" · reason / raw / "The column mapping could not be saved." | — | Missing |
| F16 | Readers: fields as text, no actions, no add row, no history | DomainMapping.jsx:121,131-133,150,159 | — | 17:211 | Covered |

### G. Shared: audit trail, missing parts, changes by others

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| G1 | Audit trail per part (users:manage only; hidden when empty; last 50, newest first). Routes: `GET /rule-thresholds/history`, `/config/score-lineage/history`, `/domain-config/history?section=` | DomainHistory.jsx:12-36; DomainsPanel.jsx:240,471; DomainSensitivity.jsx:133; DomainColumns.jsx:147; DomainMapping.jsx:159 | "Audit trail" · "Version", "Updated by", "Date", "Config snippet" / "Preset" (x · thresholds vN) / "Columns" / "Adjustments" (SRC → field / removed) | 17:211, 22:23 | Covered |
| G2 | A part the Service does not offer (404 or `feature_disabled`) | DomainSection.jsx:7-9; useDomainSection.js:31 | "The Service does not offer this." | 19:930 has a different text | Missing |
| G3 | A part that could not be read: reason and Retry | DomainSection.jsx:10-14; useDomainSection.js:25,32 | "{reason} The current values are unknown, so they cannot be edited or saved." · fallbacks "The Service’s answer could not be read." / "It could not be loaded." | — | Missing |
| G4 | Notice when an administrator changes the active domain’s settings (not one’s own saves; once per preset) | SessionLifecycle.jsx:183-190,214-230 | "{Domain} settings changed" · "An administrator changed the {thresholds \| sensitivity \| score lineage \| columns \| column mapping \| domain profile}. {Runs that start from now on use them. \| … use it. \| The next search and dataframe use them. \| Dataframes made before must be made again.}" | — | Missing |
| G5 | After a columns or mapping change, the session configuration is read again for Source windows | SessionLifecycle.jsx:231-240 | — | 19:169 (dataframe notice) | Partial |
| G6 | Rules ▸ Column mapping "Open in Domains" opens this page on the active domain’s Column mapping | ConfigurationWindowBody.jsx:571 | "Open in Domains" | 17:194 | Covered |

### H. The active domain in other windows

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| H1 | A session domain switch (System) reaches Source windows: they reconnect with the new domain’s values | SourceWindowBody.jsx:1680-1745 | "Domain changed to …: reconnecting the storage…" · "Reconnected to …" / "Disconnected after domain change" | 06:213, 06b:171, 06b:187, 19:68-69 | Covered |
| H2 | A window holding a dataframe keeps its domain; footer chip with the full notice as tooltip | SourceWindowBody.jsx:476-478,496-498,2195-2200 | "Window domain" · "{Kept} · session on {Session}" | 06b:185 | Covered |
| H3 | Run greyed for a dataframe of another domain | SourceWindowBody.jsx:480-483 | "This dataframe was made under …; the session is on …. Switch back to analyse it, or go back and create it again." | 06:215, 19:168 | Covered |
| H4 | Run greyed after the domain’s column mapping changed | SourceWindowBody.jsx:479,484 | "The column mapping has changed since this dataframe was made. Go back and create it again to use the new one." | 19:169 | Covered |
| H5 | Source reads the domain’s required fields from `GET /domain-config?section=mapping` (config:read) for Map columns and the filter | SourceWindowBody.jsx:1286-1308 | "Read by the domain’s rules" | 19:189 | Covered |

### I. Related: Own columns (Connections tab; listed in the task)

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| I1 | Block title and description | OwnColumns.jsx:98-101 | "Own columns" · "The search and fetch columns you use in {Domain}. The domain’s, for everyone, are in Domains ▸ Columns." / without columns:override: "The columns in use. You need columns:override to change them for yourself." | 17:167-173 | Covered |
| I2 | Three lists with origin badge and hint | OwnColumns.jsx:11-15,111-136 | hints … "The domain’s: …" | 17:169-171 | Partial: badge and "The domain’s" hint not described |
| I3 | Restore one list (only on own lists); Restore all (greyed when none is own, no reason) | OwnColumns.jsx:105,119 | "Restore" · "Restore all" | 17:173 | Covered |
| I4 | Restore confirmation and requests (Restore all: `POST /configuration {id:"save", lists: null}` then `POST /account/configuration/reset {section:"columns", domain}`) | OwnColumns.jsx:85-96; configurationApi.js:50-57 | "Restore the columns of {Domain}?" / "Restore the fetch columns of {Domain}?" · "Back to the domain’s. …" · "Restore" | 17:173 | Partial: confirmation not described |
| I5 | Save own columns with confirmation (`POST /configuration {id:"save", session_id, configuration:{changed lists}}`) | OwnColumns.jsx:73-83,106 | "Save own columns" / "Saving…" · "Use your own columns in {Domain}?" · "For your own work in {Domain} only, until you restore them. What you make from a search under them (runs, evidence, reports, snaps, prints, exports) says so. …" · "Save" | 17:173 | Covered |
| I6 | Discard changes | OwnColumns.jsx:104 | "Discard changes" | — | Missing |
| I7 | Notices | OwnColumns.jsx:52-70 | "Own columns saved" / "Columns restored" · "{Domain}: it applies from your next search and dataframe." · "Own columns not saved" (reason; `required_field_removed` shown under Fetch columns) | 19:929 (reason only) | Partial |
| I8 | Name checks (as Columns) | OwnColumns.jsx:44,113,133 | as E6 | — | Missing |

### Code gaps

**Greyed controls without a reason**
1. Columns **Reset to profile** greyed when no list is admin-set — `DomainColumns.jsx:107`. Fix: `title="Every list is the profile’s: nothing to reset."`.
2. Column mapping **Reset to profile** greyed with no adjustments — `DomainMapping.jsx:111`. Fix: `title="No adjustments: the mapping is the profile’s."`.
3. Sensitivity **Apply again** greyed on the preset in use when nothing was changed by hand; the label still says "Apply again" — `DomainSensitivity.jsx:125`. Fix: label "In use" or a title "Already on this preset; nothing was changed by hand."
4. Own columns **Restore all** greyed when no list is one’s own — `OwnColumns.jsx:105`. Fix: title "You use the domain’s columns already."
5. **Add threshold** / **Add row** greyed while empty, no hint — `DomainsPanel.jsx:252`, `DomainMapping.jsx:154` (minor). Fix: title "Type a name first." / "Choose a source column and a field."

**Destructive actions without confirmation**
6. **Discard changes** drops every edit of a part at once, no question and no undo — `DomainsPanel.jsx:190` (thresholds), `:441` (lineage; also re-reads the Service), `DomainColumns.jsx:106`, `DomainMapping.jsx:110`, `OwnColumns.jsx:104`. Fix: ask "Discard N unsaved changes?" when more than one change.
7. Removing a score tier (bin icon) has no confirmation — `DomainsPanel.jsx:410` (acceptable while unsaved, but there is no per-row undo; only Discard all).

**Raw error texts**
8. Thresholds load error shows `error.message` as is — `DomainsPanel.jsx:75` ("{reason} The current thresholds are unknown…"). Save/apply failures fall back to `error.message` after `getServiceRefusalMessage`: `DomainsPanel.jsx:156,381`, `DomainSensitivity.jsx:90`, `DomainColumns.jsx:68`, `DomainMapping.jsx:66`, `OwnColumns.jsx:65`, `useDomainSection.js:32`. Fix: pass the message through `sanitizeBackendUserMessage` (apiErrors.js) and fall back to the fixed sentence for transport errors.

**Validation missing**
9. Score lineage tiers are not checked: `Number('')` turns an emptied field into 0, negatives and decimals pass although the ⓘ says "A whole number", minimums may be unordered or repeated; Save is never blocked — `DomainsPanel.jsx:387,402,406,442`. Fix: per-field checks like `thresholdProblem` (min ≥ 0, add_points whole 0–100 or the Service’s limits, unique ascending minimums), keep '' while typing, grey Save with the reason.
10. Column mapping field typed as free text (Service sent no `canonical_fields`) is not checked — `DomainMapping.jsx:101,153`. Fix: apply the column-name rule (`COLUMN_NAME`) to the target as to the source.
11. Choosing "Choose a field" in a row’s list silently turns into **Remove** — `DomainMapping.jsx:97,132`. Fix: leave the empty option out of row lists (keep it in the add-row list only).

**Shown to accounts that cannot use it / wrong wording**
12. Footer description of the Domains tab is picked by `!canWrite` — `configAccess.js:95-96`: an account with `users:manage` but not `config:write` can edit Domains yet reads "…, to read." Fix: choose the reader text by `canManageDomains` for this tab.
13. The domain picker lists every registered domain, not filtered by the account’s domain access (B-45) — `ConfigurationWindowBody.jsx:576` (`getRegisteredDomains(draft)`). See Service question 7.
14. Footer **Reload / Reset / Export / Import** stay on the Domains tab although they act on the session configuration, not on the domain parts — `ConfigurationWindowBody.jsx:645-653`. "Reload" there does not reload the page’s parts (minor; the manual 17:41 says Domains has its own buttons).
15. Column mapping reader text "Managed by an administrator (users:manage)." differs from the other parts ("You need users:manage to …") — `DomainMapping.jsx:107` (wording only).

**Unsaved changes lost silently / stuck states**
16. Closing the Configuration window, or reloading the page, drops Domains drafts without a question; the window’s "Unsaved changes" footer counts only System…Rules (`DRAFT_TABS`) — `ConfigurationWindowBody.jsx:47,518,638`, `domainDrafts.js:5-14`. Drafts of a closed window stay orphaned in memory under its id. Fix: include `hasDomainDraft(windowId, …)` in the window’s dirty state / close guard.
17. Thresholds: inputs are not disabled while saving and success clears **all** edits (`setEdits({})`), so a value typed during the save is lost — `DomainsPanel.jsx:144-145,217`. Same for sliders/tiers during a lineage save (`:454,402-419`, `reload()` at `:371`), columns text boxes (`DomainColumns.jsx:131`, forget at `:84`) and Own columns (`OwnColumns.jsx:126`). Fix: disable fields while saving.
18. An added key on an open domain can only be removed with **Discard changes** (all edits) — `DomainsPanel.jsx:87-88,229`. Fix: a per-row remove for "Added" keys.
19. Score lineage shows built-in defaults when the Service sent nothing, unmarked, and Save would push them as if they were the Service’s — `DomainsPanel.jsx:298-311` (contrast with thresholds, `:74`, "Never show defaults as if they were the server’s"). Fix: mark them "default" as thresholds do.
20. Lineage conflict handling (rows D16, D17): after a 409 theirs are not shown; a draft kept from before is saved with the fresh `version_id`, so a newer version is replaced without a 409 — `DomainsPanel.jsx:302,316-317,367,373-379`. Fix: keep the draft’s own version id with the draft, so the Service refuses, and show theirs beside the edits as Columns does.
21. Typologies the Service sends without a slider are kept and resent but never shown — `DomainsPanel.jsx:313,363`. Fix: list them read-only, like "Other thresholds of this domain (read-only here)".
22. Latest version figure reads the threshold **history** (needs users:manage), so readers always see "needs users:manage" even though the GET carries `version_id`/`updated_by` — `DomainsPanel.jsx:105-111,517`. Fix: take it from `answer.versionId` / `answer.updatedBy`.

**Missing busy states**
23. Retry buttons (`DomainsPanel.jsx:177,428`, `DomainSection.jsx:11`) are not greyed while the new read runs (thresholds keep the error block until the answer is in; a double click sends two reads). Minor.

**Demo Service: routes missing** (`src/dev/demo/demoService.js`; unknown routes fall to `ok({})` at `:893-898`, which the page reads as "nothing sent")
24. `GET /rule-thresholds?domain=` — missing: every threshold shows "default". `GET /rule-thresholds/history` — missing: no audit trail, Latest version "no saved version". `POST /rule-thresholds` — missing: "Thresholds saved" is shown, the next read shows defaults again.
25. `GET /config/score-lineage`, `GET /config/score-lineage/history`, `POST /config/score-lineage` — all missing (built-in defaults shown, saves not kept).
26. `POST /domain-config` for `section: sensitivity` (dry run and apply), `columns` and `mapping` — missing (only `presentation` is answered, `:764`): the dry run says "The Service did not say which thresholds it changes."; saves "succeed" and nothing changes.
27. `POST /domain-config/reset` — missing.
28. `POST /account/configuration/reset` (Own columns ▸ Restore all) — missing.
29. Answered but thin: `/domain-config/history` (`:794-799`) returns the same two rows for every domain and section with no `config`/`preset`, so the last column shows "—"; `columns` (`:787-792`) sends `origins: {}` and `profile: {}` (badge "unknown", "Profile: not sent", **Reset to profile** always greyed); `sensitivity` presets are `null` (no "N thresholds" tag); every domain (CDR too) gets the bank answer; no 409 `version_conflict`, `feature_disabled` or `domain_config_changed` is ever produced. Manual screenshots `configuration-domains.png` and `configuration-lineage.png` (scripts/manual-shots.mjs:263) are therefore taken from defaults.

### Related B-n entries (docs/backend-requests.md)

- **B-9** (:146-154): one endpoint per resource; `/rule-thresholds` and `/config/score-lineage` scoped by domain (the doc says `domain_id` query; the code sends `domain=`, configurationApi.js:178).
- **B-10 / B-11** (:159-173): save/switch answers carry the full configuration; `configuration_changed` events for other windows.
- **B-23 / B-24** (:247-342): presentation on `/domain-config` (Rules tab, not this page).
- **B-43** (status table :728): `columns:override`, `mapping:override`, restore — Live.
- **B-44** (status table :727): Domains page versions, presets, keys, mapping lists, history — Live.
- **B-45** (:727): domain access. **B-47** (:727): `domain_config_changed`, audit. **B-49** (:735-743): `domains_changed`, `section: "profile"`.
- B-43, B-44 and B-47 have no section of their own in the file, only status-table entries.

### Service questions

1. **Score lineage limits:** what does `POST /config/score-lineage` accept (tier minimum range, `add_points` range and whole numbers, order, repeated minimums, number of tiers)? Could it send `keys` with limits as `/rule-thresholds` does (B-44)?
2. **Score lineage versions:** does `POST /config/score-lineage` honour `version_id` and answer 409 `version_conflict` with `current`, and does the GET always carry `version_id`?
3. **Typologies:** can the lineage GET list every typology of the domain (so all base scores can be shown, not only the built-in ones)?
4. **Preset strictness:** can each preset carry a level or description, instead of the page guessing it from the name?
5. **`enforced: false`:** when is a section saved but not applied, and what should an administrator do then?
6. **History rows:** for thresholds and lineage, is `config` the full state or only what changed? (The page shows it as JSON under "Config snippet".)
7. **Reading other domains:** may a `config:read` account without `users:manage` read every domain’s thresholds, lineage, sensitivity, columns and mapping, including domains outside its domain access (B-45)? Are the history routes refused without `users:manage`?
8. **Domain columns:** does `POST /domain-config {section: "columns"}` refuse with `required_field_removed` (and `fields`) as an own-columns save does?
9. **Mapping targets:** when `canonical_fields` is empty, what field names are accepted?
10. **`domain_config_changed`:** can it carry `updated_by`, so the notice can name who changed the settings?

## C. Domain profiles, Activity log

Status of this sheet: **inventory (2026-12-25), part C: Configuration ▸ Domain profiles (superuser, `domains:manage`) and Configuration ▸ Activity log (`users:manage`), checked against the manual.** Read-only; nothing in the project was changed.

Code read: src/features/configuration/components/DomainProfilesPanel.jsx, src/features/configuration/lib/domainProfile.js, src/features/configuration/components/ActivityLogPanel.jsx, src/features/configuration/components/DomainHistory.jsx, src/features/configuration/lib/configAccess.js, src/features/configuration/components/ConfigurationWindowBody.jsx (mounting, footer), src/services/domainProfilesApi.js, src/services/configurationApi.js:188-207, src/services/apiErrors.js, src/services/apiClient.js, src/shared/domains/domainRegistry.js, src/features/configuration/lib/domainChanges.js, src/dev/demo/demoService.js, src/dev/demo/demoData.js, src/dev/demo/demoRules.json. Manual: 17-configuration.md (13-41, 247-274, 289), 15-users.md, 16-service-accounts.md, 19-messages.md (910-916), 20-linkx-vigilance.md, 21-reference.md (162, 169-173, 230, 250), 22-glossary.md (16, 23, 45). Related Service entries: B-49 (backend-requests.md:735-743, routes PROPOSED/“Next”), B-13 (:184-185, audit reason), B-1 (:38-39 lists `/admin/cleanup/session`, `GET /admin/audit/cleanup`).

Demo: the `superuser` demo role holds `domains:manage` (demoRules.json:281); `admin` and `superuser` hold `users:manage`. Domain profiles have **no screenshot** in the manual (only configuration-activity.png exists for these two tabs).

### Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
|---|---|---|---|---|---|
| Domain profiles: tab, gates and page states | 6 | 2 | 1 | 3 | 0 |
| Domain profiles: domain picker and masthead | 10 | 0 | 1 | 9 | 0 |
| Domain profiles: the profile editor | 29 | 2 | 4 | 23 | 0 |
| Domain profiles: activate / deactivate | 5 | 1 | 3 | 1 | 0 |
| Domain profiles: history | 2 | 0 | 1 | 1 | 0 |
| Domain profiles: New domain | 12 | 5 | 5 | 2 | 0 |
| Domain profiles: Service refusal texts | 7 | 5 | 0 | 2 | 0 |
| Activity log | 27 | 14 | 3 | 9 | 1 |
| **Total** | **98** | **29** | **18** | **50** | **1** |

The biggest gap: chapter 17 explains how to create a domain and switch it on or off, but not how to **change a profile** (fields, Back to built in, Preview, Save new version, conflicts, history). Nor does it cover the domain picker, the masthead or the loading and error states.

### Domain profiles: tab, gates and page states

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-1 | Tab shown only with config:read + domains:manage | src/features/configuration/lib/configAccess.js:33, src/features/configuration/lib/configAccess.js:74-78 | “Domain profiles” · “Create domains and change what each one is: rule set, graph shape, storage.” | 17:24, 17:247-249, 15:22, 15:204, 21:230 | Covered |
| DP-2 | Tab description shown in the footer on this tab (no draft Save on this tab) | src/features/configuration/components/ConfigurationWindowBody.jsx:638-642, src/features/configuration/components/ConfigurationWindowBody.jsx:518 | “Create domains and change what each one is: rule set, graph shape, storage.” | 17:41 | Partial: manual says the tab has its own buttons; the footer text and that Reload/Reset/Export/Import still show there are not said |
| DP-3 | Loading the domain list | src/features/configuration/components/DomainProfilesPanel.jsx:559-560 | “Loading the domains…” | — | Missing |
| DP-4 | Service has no /domains route | src/features/configuration/components/DomainProfilesPanel.jsx:566-567 | “The Service does not offer this yet. When it does, a superuser creates domains and changes their profiles here.” | — | Missing |
| DP-5 | Domain list failed + Retry | src/features/configuration/components/DomainProfilesPanel.jsx:568-569 | “The list of domains could not be loaded.” · **Retry** | — | Missing |
| DP-6 | Read-only fallback (unreachable: tab hidden without domains:manage) | src/features/configuration/components/DomainProfilesPanel.jsx:610, src/features/configuration/components/DomainProfilesPanel.jsx:234 | “A domain’s profile is changed by a superuser (domains:manage). Sign in with that account to change it.” · “You need domains:manage to change a domain’s profile.” | n/a (hidden) | Covered |

### Domain profiles: domain picker and masthead

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-7 | Domain chips (radio group “Domain to show”), active domains first then by name; default = picked, else session’s domain, else first | src/features/configuration/components/DomainProfilesPanel.jsx:575-589 | display name or id | — | Missing |
| DP-8 | Chip marker for the session’s domain / an inactive domain | src/features/configuration/components/DomainProfilesPanel.jsx:587 | “active” · “inactive” | — | Missing |
| DP-9 | **New domain** chip; greyed when no rule sets, with tooltip | src/features/configuration/components/DomainProfilesPanel.jsx:590 | “+ New domain” · title “The Service sent no rule sets.” | 17:253 (button); greyed state not said | Partial: greyed state and its reason missing |
| DP-10 | Hero eyebrow | src/features/configuration/components/DomainProfilesPanel.jsx:596 | “Created domain” / “Built-in domain” | — | Missing |
| DP-11 | Hero title + description fallback | src/features/configuration/components/DomainProfilesPanel.jsx:597-599 | display name · description or “Id {id}. Runs, evidence and access point at it.” | — | Missing |
| DP-12 | Hero pill | src/features/configuration/components/DomainProfilesPanel.jsx:598 | “Inactive” / “Read-only” | — | Missing |
| DP-13 | Stat: Rule set | src/features/configuration/components/DomainProfilesPanel.jsx:602 | “Rule set” · note “for new runs” | — | Missing |
| DP-14 | Stat: Profile version | src/features/configuration/components/DomainProfilesPanel.jsx:603 | “Profile version” · “v{n}” or “—” · note “latest” / “as built in” | — | Missing |
| DP-15 | Stat: Domains | src/features/configuration/components/DomainProfilesPanel.jsx:604 | “Domains” · note “{n} created” | — | Missing |
| DP-16 | Stat: Inactive | src/features/configuration/components/DomainProfilesPanel.jsx:605 | “Inactive” · note “take no new work” | — | Missing |

### Domain profiles: the profile editor

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-17 | Loading a profile | src/features/configuration/components/DomainProfilesPanel.jsx:153 | “Loading the domain’s profile…” | — | Missing |
| DP-18 | Profile load error + Retry | src/features/configuration/components/DomainProfilesPanel.jsx:125, src/features/configuration/components/DomainProfilesPanel.jsx:129, src/features/configuration/components/DomainProfilesPanel.jsx:146-150 | “{reason} The profile is unknown, so it cannot be edited.” (fallbacks “The Service’s answer was not a domain profile.” / “The profile could not be loaded.”) · **Retry** | — | Missing |
| DP-19 | Block “Profile” and its description | src/features/configuration/components/DomainProfilesPanel.jsx:233-234 | “What the domain is: its rule set, graph shape and storage. Every change is a new version and applies to new runs only.” | 17:249 | Covered |
| DP-20 | Sections About / Graph / Storage (tooltips on each label) | src/features/configuration/components/DomainProfilesPanel.jsx:71-75, src/features/configuration/components/DomainProfilesPanel.jsx:256 | “About” “What the domain is called and which rules it runs.” · “Graph” “How the domain’s records become nodes and links.” · “Storage” “Where the domain’s data is kept.” | 17:249 | Partial: section tooltips not described |
| DP-21 | Section “Other” for fields the Service adds | src/features/configuration/components/DomainProfilesPanel.jsx:79 | “Other” · “Further fields the Service sends.” | — | Missing |
| DP-22 | Field labels (13) | src/features/configuration/lib/domainProfile.js:20-34 | “Display name”, “Description”, “Rule set”, “Source column”, “Target column”, “Relationship name”, “Node label”, “Date column”, “Storage databases”, “Storage database in use”, “Storage tables”, “Storage tables in use”, “Storage path” | 17:249 | Partial: Storage fields given only as “databases, tables, path”; “… in use” fields not named |
| DP-23 | Field help (“i” tips) | src/features/configuration/lib/domainProfile.js:21-33, src/features/configuration/components/DomainProfilesPanel.jsx:45-53 | e.g. “The detection rules new runs use. Running runs keep theirs.”; “One per line. The address and login stay in the connection settings.” | — | Missing |
| DP-24 | Origin badge per field | src/features/configuration/components/DomainProfilesPanel.jsx:42, src/features/configuration/components/DomainProfilesPanel.jsx:47-51 | “Built in” (“From the Service’s code.”) · “Superuser” (“Changed by a superuser.”) · unknown: “The Service did not say more.” | — | Missing |
| DP-25 | Read-only field marker | src/features/configuration/components/DomainProfilesPanel.jsx:270, src/features/configuration/components/DomainProfilesPanel.jsx:275 | “shown only” + the value as text | — | Missing |
| DP-26 | Input kinds by Service metadata: list (select), checkbox, number (min/max), textarea (lists one per line; Description 3 rows, max 1,000), text (Display name max 120) | src/features/configuration/components/DomainProfilesPanel.jsx:84-103, src/features/configuration/lib/domainProfile.js:43-49 | — | 17:249 (fields only); 21:162 (display name 120); 21:170 (description 1,000) | Partial: how list fields are typed (one per line) not said |
| DP-27 | Changed field highlighted | src/features/configuration/components/DomainProfilesPanel.jsx:266 | CSS is-changed | — | Missing |
| DP-28 | **Back to built in** (built-in domain, superuser-changed field) | src/features/configuration/components/DomainProfilesPanel.jsx:263, src/features/configuration/components/DomainProfilesPanel.jsx:271, src/features/configuration/components/DomainProfilesPanel.jsx:273 | “Back to built in” → “The built-in value, once saved.” | — | Missing |
| DP-29 | Rule-set change hint | src/features/configuration/components/DomainProfilesPanel.jsx:276 | “New runs only. Thresholds and columns stay as the admin set them.” | — | Missing |
| DP-30 | Field checks before sending | src/features/configuration/lib/domainProfile.js:53-81 | “{Label} must be a number.” · “… must be a whole number.” · “… is at least {min}.” · “… is at most {max}.” · “{Label} cannot be empty.” · “{Label}: at most {n}.” · “{Label}: choose one the Service offers.” · “{Label} is at most {n} characters.” · “The display name cannot be empty.” · “{Label}: letters, digits and _ only.” · “{Label} is not in the form the Service accepts.” | — | Missing |
| DP-31 | Field refused by the Service | src/features/configuration/components/DomainProfilesPanel.jsx:57-58, src/features/configuration/components/DomainProfilesPanel.jsx:277 | “The Service refused this value.” | — | Missing |
| DP-32 | Patterns of the rule set (read only) | src/features/configuration/components/DomainProfilesPanel.jsx:229, src/features/configuration/components/DomainProfilesPanel.jsx:284-287 | “Patterns (shown only)” (title “What the rule set produces. It changes only with another rule set.”) · “None named.” | — | Missing |
| DP-33 | **Discard changes** (only when changed; no confirmation) | src/features/configuration/components/DomainProfilesPanel.jsx:161, src/features/configuration/components/DomainProfilesPanel.jsx:237 | “Discard changes” | — | Missing |
| DP-34 | **Preview** (only when the profile is versioned) | src/features/configuration/components/DomainProfilesPanel.jsx:163-182, src/features/configuration/components/DomainProfilesPanel.jsx:238 | “Preview” / “Checking…” | — | Missing |
| DP-35 | Preview popup | src/features/configuration/components/DomainProfilesPanel.jsx:290-306 | “Saving would change” · “{name} · {id}” · “Nothing is saved yet.” · “{Label} {from} → {to}” / “Nothing.” · warnings · **Close** | — | Missing |
| DP-36 | Preview conflict | src/features/configuration/components/DomainProfilesPanel.jsx:168-172 | **Changed meanwhile**: “Someone saved another version of this profile. Check your changes against it.” | — | Missing |
| DP-37 | Preview refused | src/features/configuration/components/DomainProfilesPanel.jsx:176-178 | **No preview**: reason or “The Service could not show what would change.” | — | Missing |
| DP-38 | **Save** (count of changes); greyed with no change, a field problem or while busy | src/features/configuration/components/DomainProfilesPanel.jsx:144, src/features/configuration/components/DomainProfilesPanel.jsx:239 | “Save” / “Save {n} changed” / “Saving…” | — | Missing |
| DP-39 | Save confirmation (rule-set change: dry run first for warnings) | src/features/configuration/components/DomainProfilesPanel.jsx:186-203 | title “Change the profile of {name}?” · “New runs in this domain use it; running runs keep what they started with. {Label: from → to; …}. Note: {warnings}” · **Save new version** | 17:249 (“Every change is a new version”) | Partial: no steps for changing a profile; confirmation and its warning not described |
| DP-40 | Rule-set warning text | src/services/domainProfilesApi.js:112-113 | “The thresholds, scoring, columns and column mapping saved for this domain were made for {old}, not {new}.” | — | Missing |
| DP-41 | Save conflict | src/features/configuration/components/DomainProfilesPanel.jsx:208-212 | **Not saved**: “{user|Someone} saved another version meanwhile. Your changes are kept: check them, then save again.” | — | Missing |
| DP-42 | Stale banner (someone else saved; also on socket `domain_config_changed` section profile) | src/features/configuration/components/DomainProfilesPanel.jsx:119, src/features/configuration/components/DomainProfilesPanel.jsx:134-138, src/features/configuration/components/DomainProfilesPanel.jsx:250 | “Someone saved another version since you began. The values below are theirs; your changes are kept until you discard them.” | — | Missing |
| DP-43 | Saved | src/features/configuration/components/DomainProfilesPanel.jsx:219-220 | **Profile saved**: “New runs in this domain use it.” + per warning **Check the domain’s settings** | — | Missing |
| DP-44 | Save refused | src/features/configuration/components/DomainProfilesPanel.jsx:221-223 | **Profile not saved**: reason or “The profile could not be saved.” | — | Missing |
| DP-45 | Inactive banner | src/features/configuration/components/DomainProfilesPanel.jsx:251 | “This domain takes no new work: no new searches, dataframes or runs. Its runs, evidence and reports stay readable; switch it on to take work again.” | 17:259 | Covered |

### Domain profiles: activate / deactivate

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-46 | **Active** switch (label shows state; tooltip; greyed while busy) | src/features/configuration/components/DomainProfilesPanel.jsx:243-246 | “Active” / “Inactive” · title “Takes new searches, dataframes and runs.” / “Takes no new work. Its records stay readable.” · aria “Deactivate” / “Activate” | 17:259 | Covered |
| DP-47 | Reason popup | src/features/configuration/components/DomainProfilesPanel.jsx:346-366 | title “Activate {name}?” / “Deactivate {name}?” · subtitle “It takes new work again.” / “No new searches, dataframes or runs. Running runs go on.” · hint “The reason is kept in the domain’s history.” · “Reason” · “Why it is activated|deactivated. At most 500 characters.” | 17:259, 21:171 | Partial: “Running runs go on” and that the reason goes to the history not said |
| DP-48 | Popup buttons; confirm greyed until a reason is typed (no tooltip) | src/features/configuration/components/DomainProfilesPanel.jsx:354-355 | **Cancel** · **Activate** / **Deactivate** / “Saving…” | 17:259 | Partial: greyed-until-reason not said |
| DP-49 | Done | src/features/configuration/components/DomainProfilesPanel.jsx:338 | **Domain activated** “{name} takes new work again.” / **Domain deactivated** “{name} takes no new work. Its records stay readable.” | — | Missing |
| DP-50 | Refused | src/features/configuration/components/DomainProfilesPanel.jsx:341 | **Not changed**: reason or “The domain could not be changed.” | 19:915 (domain_in_use) | Partial: only domain_in_use listed; title “Not changed” and the “Used by: …” tail (apiErrors.js:213-220) not said |

### Domain profiles: history

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-51 | “Audit trail” block (hidden when there is no history) | src/features/configuration/components/DomainProfilesPanel.jsx:309, src/features/configuration/components/DomainHistory.jsx:12-18 | title “Audit trail” · “Every saved version of the profile, newest first.” · columns Version · Updated by · Date · Changed | 22:23 (glossary only) | Partial: chapter 17 does not mention the profile’s history |
| DP-52 | History row text | src/features/configuration/components/DomainProfilesPanel.jsx:315-321 | “Created” / “Changed” / “Deactivated” / “Activated” · fields · “{reason}” (raw JSON when unknown) | — | Missing |

### Domain profiles: New domain

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-53 | Popup | src/features/configuration/components/DomainProfilesPanel.jsx:487-492 | title “New domain” · subtitle “On a rule set that exists, as a copy of a domain on it.” · hint “The id can never be changed afterwards.” / “Asking the Service…” / “Creating the domain…” | 17:253-254 | Covered |
| DP-54 | Field state marks | src/features/configuration/components/DomainProfilesPanel.jsx:393 | “Looks good.” · “Optional.” · “Required.” | — | Missing |
| DP-55 | **Id** (lower-cased as typed, max 40) | src/features/configuration/components/DomainProfilesPanel.jsx:502-503, src/features/configuration/components/DomainProfilesPanel.jsx:448 | help “2 to 40 lower case letters, digits or _. It never changes.” · placeholder “e.g. retail_bank” | 17:254, 21:169 | Covered |
| DP-56 | Id checks | src/features/configuration/lib/domainProfile.js:91-97, src/features/configuration/lib/domainProfile.js:13 | “Give the domain an id.” · “The id is 2 to 40 lower case letters, digits or _.” · “A domain with this id exists.” · “This id is another name of an existing domain.” | 17:254 | Partial: alias names (banking, mfi, telecom …) refused not said |
| DP-57 | **Display name** | src/features/configuration/components/DomainProfilesPanel.jsx:505-506, src/features/configuration/components/DomainProfilesPanel.jsx:433 | help “What every screen calls it. No two domains share one.” · placeholder “e.g. Retail banking” · “Give the domain a display name.” | 17:255, 21:162 | Covered |
| DP-58 | **Description** (optional, max 1,000) | src/features/configuration/components/DomainProfilesPanel.jsx:508-509 | help “What it is for, at most 1,000 characters.” | 17:255, 21:170 | Covered |
| DP-59 | **Rule set** (select) | src/features/configuration/components/DomainProfilesPanel.jsx:511-514, src/features/configuration/components/DomainProfilesPanel.jsx:482-484, src/features/configuration/components/DomainProfilesPanel.jsx:435 | help “Needs {fields}. Produces {patterns}.” / “The detection rules its runs use.” · “Choose a rule set.” | 17:256 | Partial: the help naming required fields and patterns not said |
| DP-60 | **Start as a copy of** (domains on the chosen rule set) | src/features/configuration/components/DomainProfilesPanel.jsx:516-519, src/features/configuration/lib/domainProfile.js:103-106, src/features/configuration/components/DomainProfilesPanel.jsx:436 | help “Its thresholds, scoring, entity lists, presets, columns and column mapping.” · option “{name} (inactive)” · “No domain uses this rule set.” | 17:256 | Partial: only domains on the chosen rule set are offered; inactive ones may be chosen |
| DP-61 | Cancel / Preview / Create domain (all greyed while busy); Preview/Create with problems marks every field | src/features/configuration/components/DomainProfilesPanel.jsx:452-457, src/features/configuration/components/DomainProfilesPanel.jsx:494-497 | **Cancel** · **Preview** / “Checking…” · **Create domain** / “Creating…” | 17:257 | Covered |
| DP-62 | Preview popup | src/features/configuration/components/DomainProfilesPanel.jsx:526-538 | “The Service would create” · “{name} · {id}” · “Nothing is saved yet.” · field list (max 30) · “Copied from {domain} ({settings})” · **Close** | 17:257 | Partial: popup contents not described |
| DP-63 | Created | src/features/configuration/components/DomainProfilesPanel.jsx:465-470 | **Domain created**: “{name} starts as a copy of {from} ({settings}). An admin can now tune its thresholds and columns on the Domains page.” → new domain selected | — | Missing |
| DP-64 | Refused (field marked) | src/features/configuration/components/DomainProfilesPanel.jsx:411-417, src/features/configuration/components/DomainProfilesPanel.jsx:471-476 | **No preview** / **Domain not created**: reason or “The domain could not be created.” · field notes “Taken, or another name of a domain.” · “Another domain has this name.” · “Refused by the Service.” | 19:913-914 | Partial: message titles and field notes not said |

### Domain profiles: Service refusal texts

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| DP-65 | domain_exists | src/services/apiErrors.js:167 | “A domain with this id, or with this id as another name, exists already.” | 19:913 | Covered |
| DP-66 | display_name_exists (+ detail) | src/services/apiErrors.js:168, src/services/apiErrors.js:211 | “Another domain has this display name.” | 19:914 | Covered |
| DP-67 | domain_in_use (+ “Used by: …”) | src/services/apiErrors.js:169, src/services/apiErrors.js:213-220 | “This domain still has work tied to it, so it cannot be deactivated.” | 19:915 | Covered |
| DP-68 | field_not_editable (+ field names) | src/services/apiErrors.js:173, src/services/apiErrors.js:225-229 | “This part of a domain’s profile cannot be changed from a screen.” | 19:916 | Covered |
| DP-69 | version_conflict | src/services/apiErrors.js:163 | “Someone saved another version meanwhile.” | — | Missing |
| DP-70 | 403 with permission | src/services/apiErrors.js:196-197 | “Your account lacks the “domains:manage” permission.” | — | Missing |
| DP-71 | domain_inactive (elsewhere in the app) | src/services/apiErrors.js:166, src/services/apiErrors.js:207-210 | “The domain “…” is inactive: …” | 19:912, 17:289 | Covered |

### Activity log

| # | What | Where (file:line) | Text | Manual | Status |
|---|---|---|---|---|---|
| AL-1 | Tab shown only with config:read + users:manage | src/features/configuration/lib/configAccess.js:79-84, src/features/configuration/components/ConfigurationWindowBody.jsx:580 | “Activity log” · “Session cleanup and cleanup audit trail.” | 17:25, 17:261-265, 21:250 | Covered |
| AL-2 | Fallback without users:manage (unreachable: tab hidden) | src/features/configuration/components/ActivityLogPanel.jsx:129-135 | pill “Requires users:manage” · “You need users:manage to view cleanup activity logs.” | n/a (hidden) | Covered |
| AL-3 | Hero | src/features/configuration/components/ActivityLogPanel.jsx:29-41 | eyebrow “Activity log” · title “Session cleanup” · “Preview or queue the cleanup of session artifacts (dataframes, graphs, Neo4j data), and review what was cleaned.” | 17:263-265 | Covered |
| AL-4 | Stats | src/features/configuration/components/ActivityLogPanel.jsx:157-162 | “Log entries” (“match the filters”) · “Succeeded” · “Failed” · “Artifacts removed” (each “on this page”) | — | Missing |
| AL-5 | Block “Manual cleanup” | src/features/configuration/components/ActivityLogPanel.jsx:165-167 | “Preview first to see what would be removed; queue to remove it.” | 17:269 | Covered |
| AL-6 | **Session ID** (pre-filled with this window’s session; invalid characters dropped; max 128) | src/features/configuration/components/ActivityLogPanel.jsx:54, src/features/configuration/components/ActivityLogPanel.jsx:177-178, src/features/configuration/components/ActivityLogPanel.jsx:10-11, src/features/configuration/components/ActivityLogPanel.jsx:88 | placeholder “1_815493” | 17:269 | Partial: pre-fill with the current session, allowed characters not said |
| AL-7 | **Cleanup type** | src/features/configuration/components/ActivityLogPanel.jsx:180-188 | “Auto”, “Session”, “Session tree”, “Window”, “Run”, “Neo4j session” | 17:269 | Covered |
| AL-8 | **Run ID** (optional) | src/features/configuration/components/ActivityLogPanel.jsx:190-191 | placeholder “Optional” | 17:269 | Covered |
| AL-9 | **Preserve session configuration** switch (on by default) | src/features/configuration/components/ActivityLogPanel.jsx:194-196 | tip “Keep the session's saved configuration; only its artifacts are removed.” | 17:270 | Covered |
| AL-10 | **Preview cleanup** (no confirmation) | src/features/configuration/components/ActivityLogPanel.jsx:170 | “Preview cleanup” / “Working…” | 17:271 | Covered |
| AL-11 | **Queue cleanup** + confirmation | src/features/configuration/components/ActivityLogPanel.jsx:98-103, src/features/configuration/components/ActivityLogPanel.jsx:171 | “Queue cleanup” / “Working…” · title “Queue cleanup?” · “Queue cleanup for {run or session}? Session artifacts will be removed.” · **Queue cleanup** | 17:272 | Covered |
| AL-12 | Checks before sending | src/features/configuration/components/ActivityLogPanel.jsx:90-96 | “Provide a valid session ID before cleanup.” · “Cleanup type is not valid.” | — | Missing |
| AL-13 | Done | src/features/configuration/components/ActivityLogPanel.jsx:118 | “Cleanup preview completed.” / “Cleanup queued.” | — | Missing |
| AL-14 | Result | src/features/configuration/components/ActivityLogPanel.jsx:199-205 | “Type” · “Status” · “Dry run” (yes/no) · “Cleanup ID” | 17:271 (“to see what would be removed”) | CONFLICT: manual says Preview shows what would be removed; the screen shows only type, status, dry run and cleanup id, no list of artifacts |
| AL-15 | After a cleanup the log is filtered to that session and reloaded | src/features/configuration/components/ActivityLogPanel.jsx:119-121 | — | — | Missing |
| AL-16 | Cleanup refused | src/features/configuration/components/ActivityLogPanel.jsx:123 | raw Service message or “Cleanup request failed.” | — | Missing |
| AL-17 | Block “Cleanup activity” | src/features/configuration/components/ActivityLogPanel.jsx:210-212 | “What was cleaned, newest first. Set the filters, then Refresh.” | 17:274 | Covered |
| AL-18 | Range | src/features/configuration/components/ActivityLogPanel.jsx:215 | “{first}–{last} of {total}” | — | Missing |
| AL-19 | **Prev** / **Next** (greyed at either end or while loading) | src/features/configuration/components/ActivityLogPanel.jsx:216-217 | “Prev” · “Next” | 17:274 | Covered |
| AL-20 | **Refresh** | src/features/configuration/components/ActivityLogPanel.jsx:218 | “Refresh” / “Loading…” | 17:274 | Covered |
| AL-21 | Filters (free text; max 120) | src/features/configuration/components/ActivityLogPanel.jsx:224-232 | “Session ID” (“1_895258”) · “Cleanup type” (“window”) · “Status” (“succeeded”) | 17:274 | Partial: that Cleanup type and Status are typed (not chosen) not said |
| AL-22 | **Limit** (1 to 100, default 20; out of range clamped silently) | src/features/configuration/components/ActivityLogPanel.jsx:233-234, src/features/configuration/components/ActivityLogPanel.jsx:69 | tip “Rows per page. Range 1 to 100 · Default 20” | 17:274, 21:173 | Covered |
| AL-23 | Table columns | src/features/configuration/components/ActivityLogPanel.jsx:242, src/features/configuration/components/ActivityLogPanel.jsx:248-254 | Created · Session · Type · Status · Owner · Artifacts (“{removed}/{found}”) · Error | 17:274 | Partial: Owner shows a user number, not a name; not said |
| AL-24 | Loading | src/features/configuration/components/ActivityLogPanel.jsx:239 | “Loading cleanup activity…” | — | Missing |
| AL-25 | Empty | src/features/configuration/components/ActivityLogPanel.jsx:245 | “No cleanup activity found.” | — | Missing |
| AL-26 | Load error | src/features/configuration/components/ActivityLogPanel.jsx:77, src/features/configuration/components/ActivityLogPanel.jsx:238 | raw Service message or “Could not load cleanup activity logs.” | — | Missing |
| AL-27 | Export of the log | — | none offered | — | Covered |

### Code gaps

Each with file:line and a suggested fix. Nothing was changed.

### Demo routes missing or wrong (blocks screenshots with `?demo=superuser`)
1. **GET /domains/<id>/profile not answered.** It falls through to `ok({})` (src/dev/demo/demoService.js:893-897), `readProfile` gives null, so the Domain profiles tab shows *“The Service’s answer was not a domain profile. The profile is unknown, so it cannot be edited.”* (src/features/configuration/components/DomainProfilesPanel.jsx:125, src/features/configuration/components/DomainProfilesPanel.jsx:149) for every domain in the demo. *Fix:* answer it in the demo from `DEMO_DOMAINS` with `editable`, `origins`, `version_id` and profile fields (B-49 shape).
2. **PATCH /domains/<id>/profile (save and `dry_run`) not answered** (same fall-through). *Fix:* keep a per-domain version, answer `changed` for dry runs, a `version_conflict` 409 on a stale `version_id`, and `rule_set_changed` warnings.
3. **GET /domains/<id>/profile/history not answered.** The history block stays hidden (src/features/configuration/components/DomainHistory.jsx:13). *Fix:* answer a few rows (`version_id, updated_by, created_at, action, changed, reason`).
4. **POST /domains/<id>/activate | /deactivate not answered.** It answers `ok({})`, `putDomain` shows the new state, then `loadDomainRegistry` (src/features/configuration/components/DomainProfilesPanel.jsx:337) reloads the unchanged list, so the switch jumps back. *Fix:* keep the state per domain in the demo; refuse a reason that is empty or over 500 characters; one domain answering `domain_in_use`.
5. **POST /domains answered as GET.** src/dev/demo/demoService.js:661 returns the domain list for any method, so a create seems to work (fallback at src/features/configuration/components/DomainProfilesPanel.jsx:465), then the reload (src/features/configuration/components/DomainProfilesPanel.jsx:467) drops the new domain; a dry run shows an empty preview. *Fix:* handle `POST` (dry run + create, `domain_exists` / `display_name_exists`).
6. **GET /rule-sets lacks `required_fields` and `relationships`** (src/dev/demo/demoService.js:662), so the New domain help reads *“Needs no fields. Produces no named patterns.”* (src/features/configuration/components/DomainProfilesPanel.jsx:483) and Patterns show *“None named.”*. *Fix:* add them to the demo rule sets.
7. **POST /admin/cleanup/session not answered.** It answers `ok({})`, so *Preview cleanup* shows *Type auto · Status unknown · Dry run no* (src/features/configuration/components/ActivityLogPanel.jsx:201-203), even for a preview. *Fix:* echo `dry_run`, `cleanup_type`, a status and a `cleanup_id`.
8. **GET /admin/audit/cleanup ignores filters, `limit` and `offset`** (src/dev/demo/demoService.js:743-750): filtering and paging cannot be shown. *Fix:* filter the three rows by `session_id`, `cleanup_type`, `status` and page them.

### Unsaved changes lost silently
9. **Profile draft lost on picking another domain chip or another tab.** `ProfileEditor` is keyed by the domain (src/features/configuration/components/DomainProfilesPanel.jsx:609); a chip click (src/features/configuration/components/DomainProfilesPanel.jsx:584) or a tab switch unmounts it with no question. *Fix:* when `dirty`, ask before switching (or keep the draft per domain).
10. **New domain form closed by Escape, a click outside or Cancel without a question** (src/features/configuration/components/DomainProfilesPanel.jsx:492, src/features/configuration/components/DomainProfilesPanel.jsx:495; src/features/settings/components/SettingsPage.jsx:177, 189). *Fix:* ask when something was typed.
11. **Discard changes has no confirmation** (src/features/configuration/components/DomainProfilesPanel.jsx:237) and drops every change at once. *Fix:* a confirmation that names the number of changes.

### Raw error texts
12. **Activity log shows the Service’s raw `message`** (src/features/configuration/components/ActivityLogPanel.jsx:77, src/features/configuration/components/ActivityLogPanel.jsx:123); `ApiError.message` is `data.message || data.error` or *“Request failed with status N.”* (src/services/apiClient.js:134-137), e.g. *forbidden*, *validation_error*. *Fix:* use `getServiceRefusalMessage(err)` first, then the existing fallbacks.
13. **Domain profiles fall back to `error.message`** when the refusal has no known code (src/features/configuration/components/DomainProfilesPanel.jsx:56), so an uncoded 400/500 can show *validation_error* or *Request failed with status 500.* *Fix:* show only the coded text or the fallback.
14. **History text falls back to raw JSON** (src/features/configuration/components/DomainProfilesPanel.jsx:320: `JSON.stringify(item.changed)`). *Fix:* *“Changed”* or *“—”*.

### Greyed without a reason / misleading reason
15. **New domain greyed with *“The Service sent no rule sets.”* while the rule sets are still loading or when the call failed** (src/features/configuration/components/DomainProfilesPanel.jsx:556 swallows the error into `[]`, src/features/configuration/components/DomainProfilesPanel.jsx:590). *Fix:* a loading state, and on failure *“The rule sets could not be loaded.”* with Retry.
16. **Save and Preview greyed with no tooltip** (src/features/configuration/components/DomainProfilesPanel.jsx:238-239) when nothing changed or a field has a problem; the field notes explain problems, but *no changes* is not said. *Fix:* `title` (“Change a field first.” / “Put the marked fields right.”).
17. **Activate/Deactivate greyed until a reason is typed, no tooltip** (src/features/configuration/components/DomainProfilesPanel.jsx:355). *Fix:* `title="Give the reason first."`.

### Silent failures / missing empty states
18. **Profile history failures are swallowed** (src/features/configuration/components/DomainProfilesPanel.jsx:127, src/features/configuration/components/DomainProfilesPanel.jsx:217) and an empty history hides the block (src/features/configuration/components/DomainHistory.jsx:13): a failed load and no history look the same. *Fix:* show *“No saved versions yet.”* and a load error line.
19. **Activity-log errors from the Manual cleanup form show in the Cleanup activity block** (src/features/configuration/components/ActivityLogPanel.jsx:91, src/features/configuration/components/ActivityLogPanel.jsx:95, src/features/configuration/components/ActivityLogPanel.jsx:238), below the filters, away from the form that caused them; one `error` state serves both blocks. *Fix:* a separate error under Manual cleanup.
20. **Prev/Next use the filters as typed, not as applied** (src/features/configuration/components/ActivityLogPanel.jsx:63-81 closure over `filters`, src/features/configuration/components/ActivityLogPanel.jsx:216-217): edit a filter, then Next, and the next page of a different query loads with the old offset. *Fix:* keep the applied filters separately; Prev/Next use those.
21. **Limit out of range clamped silently** (src/features/configuration/components/ActivityLogPanel.jsx:69): typing 500 loads 100 rows, the field still says 500. *Fix:* clamp the field value too, or mark it.
22. **Session ID characters dropped silently** (src/features/configuration/components/ActivityLogPanel.jsx:11, src/features/configuration/components/ActivityLogPanel.jsx:88): a pasted id with spaces or slashes is changed before sending. *Fix:* say *“Only letters, digits and _ . : - are kept.”* or refuse.

### Other
23. **Chip marker “active” means “the session’s domain”** (src/features/configuration/components/DomainProfilesPanel.jsx:587) next to an **Active** switch that means “takes new work” (src/features/configuration/components/DomainProfilesPanel.jsx:244). *Fix:* *“in use”* or *“this session”*.
24. **List fields split on commas as well as lines** (src/features/configuration/lib/domainProfile.js:46) while the help says *“One per line.”* (src/features/configuration/lib/domainProfile.js:29, 31). *Fix:* say “one per line or comma-separated”, or split on lines only.
25. **Cleanup preview shows no artifacts** (src/features/configuration/components/ActivityLogPanel.jsx:199-205): only type, status, dry run and id, though the block says *“Preview first to see what would be removed”* (src/features/configuration/components/ActivityLogPanel.jsx:167). *Fix:* list the artifacts the dry run reports (needs the Service’s field, see questions).
26. **Owner column shows a user number** (src/features/configuration/components/ActivityLogPanel.jsx:252: `session.owner_user_id`). *Fix:* the username, if the Service sends it.
27. **Activity log has no busy state on Refresh during a cleanup.** Refresh stays live while a cleanup runs (src/features/configuration/components/ActivityLogPanel.jsx:218); the cleanup then reloads page 1 (src/features/configuration/components/ActivityLogPanel.jsx:121). Minor. *Fix:* grey Refresh while `cleanupBusy`.
28. **Footer on these tabs offers Reload / Reset / Export / Import** (src/features/configuration/components/ConfigurationWindowBody.jsx:645-654), which act on the session configuration, not on profiles or the log. Consistent with 17:33-41, noted only.

Owner rule (hide what an account cannot use): **met.** Both tabs are hidden without their permission (src/features/configuration/lib/configAccess.js:77, src/features/configuration/lib/configAccess.js:83). The panels' own read-only branches (src/features/configuration/components/DomainProfilesPanel.jsx:610, src/features/configuration/components/ActivityLogPanel.jsx:129-135) cannot be reached.

### Service questions

1. **B-49 status:** are `GET/PATCH /domains/<id>/profile`, `POST /domains`, `…/profile/history`, `…/activate` and `…/deactivate` live yet? backend-requests.md:741-743 still says “Next” / “Not run on the Service”. The frontend hides nothing while `GET /domains` answers.
2. **Profile metadata:** which `editable` `type` values are sent (`text`, `name`, `names`, `list`, `integer`, `boolean` …), and are `max_length`, `pattern`, `allowed` and `required` sent? (domainProfilesApi.js:71-86.)
3. **History rows:** do they carry `action` (created / changed / activated / deactivated), `changed` and `reason`? (src/features/configuration/components/DomainProfilesPanel.jsx:315-321.)
4. **Dry run of a profile PATCH:** is `changed` given as `{ key: [now, after] }`, and is `rule_set_changed` a warning with `from` / `to`?
5. **Rule sets:** `required_fields` (groups of alternatives) and `relationships` on `GET /rule-sets`, and each domain’s `rule_set` on `GET /domains`? The copy list depends on it (src/features/configuration/lib/domainProfile.js:103-106).
6. **`domains_changed` event:** is it sent when another superuser creates, activates or deactivates a domain? This panel refreshes the list only after its own actions (src/features/configuration/components/DomainProfilesPanel.jsx:337, src/features/configuration/components/DomainProfilesPanel.jsx:467).
7. **Cleanup dry run (`POST /admin/cleanup/session`, `dry_run: true`):** which field lists the artifacts it would remove (and their kinds), so the preview can show them?
8. **Cleanup audit (`GET /admin/audit/cleanup`):** the accepted `cleanup_type` and `status` values (to make the filters lists), the largest `limit`, and whether the owner’s username can be sent with `owner_user_id`.
9. **B-13 reason:** the frontend sends a fixed `reason` (`admin_manual_cleanup` / `admin_cleanup_preview`, src/features/configuration/components/ActivityLogPanel.jsx:107). Should the person type the reason for a cleanup, as for a domain deactivation?
10. **Refusal codes for cleanup:** which codes can `/admin/cleanup/session` answer (e.g. session not found, session still in use), so they can be worded rather than shown raw?
