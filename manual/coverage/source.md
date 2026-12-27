# Coverage sheet: the Source window

Written from the code on 2026-12-24 (step 3 of the Help plan), in three parts by three read-only passes. Each row is one thing a user can see or do, marked against the manual:
**Covered** (described as it works), **Partial** (mentioned, but a behaviour, option, condition, limit or message is not), **Missing** (not in the manual), **CONFLICT** (the manual says something the code does not do).

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| A. Start and getting the data in | 180 | 62 | 50 | 67 | 1 |
| B. Preparing the dataframe | 145 | 52 | 43 | 49 | 1 |
| C. The run and the window | 163 | 60 | 34 | 68 | 1 |
| **Total** | 488 | 174 | 127 | 184 | 3 |

Status of this sheet: **done (2026-12-24).** Every Partial, Missing and CONFLICT row is now described in the chapters source-window, source-input, source-dataframe and source-run (and messages, reference and shortcuts). Code fixed on the way: reasons on every greyed control; a changed column mapping blocks the run; batch:query on the live path (B-73 asks the Service which privilege makes a dataframe); Open configuration, Save in Configuration, Terminate and the keep-running switch hidden where they cannot be used; upload refusals naming files and the 50 MB total; dropped log lines stated; failed closes and disconnects reported; the demo answers Count rows, seats and the mapping section. Fixed in the follow-up batch (2026-12-24): Terminate asks first; a stop the Service did not confirm reads "Stop not confirmed"; a window holding a dataframe keeps its domain (footer **Window domain**) and a connected one without reconnects when it comes on top; Use Default keeps the domain list locked (owner). Still open, waiting on the Service (docs/service-request-source-window-2026-12-24.md): a restored window with a live run (B-74), large dataframes (S-8). The rows below are the inventory as it was before the rewrite.

# Part A

Written from the code on 2026-12-24, read-only. Each row is one thing a user can see or do, marked against the manual:
**Covered** (described as it works), **Partial** (mentioned, but a behaviour, option, condition, limit or message is not), **Missing** (not in the manual), **CONFLICT** (the manual says something the code does not do).

Chapters compared: 06-source-window (main), 07-quick-analysis, 11-tasks, 19-messages, 21-reference, 03-shortcuts, 22-glossary (plus 02-windows and 02-workspace where they hold the Source window's limit messages). Manual lines are given as 06:NN.

Scope: SourceStartFlow, ModeChooser, SourceNeeds, SourceSteps, sourceUi, WorkflowBody, UploadStep, StorageStep, ElasticSearchStep, BrokerFlowStep, ToolConnectionPanel, SearchResultTable, lib/sourceAccess, sourceNeeds, sourceConnections, sourceConfig, sourceModel, and the parts of SourceWindowBody that drive them; launcher/session logic in WorkspaceFrame, WorkspaceContext, taskRegistry; WindowLoadScreen; demo Service.

Code abbreviations: SWB = components/SourceWindowBody.jsx, MC = ModeChooser.jsx, SSF = SourceStartFlow.jsx, SN = SourceNeeds.jsx, SS = SourceSteps.jsx, SUI = sourceUi.jsx, WB = steps/WorkflowBody.jsx, US = steps/UploadStep.jsx, ST = steps/StorageStep.jsx, ES = steps/ElasticSearchStep.jsx, BF = steps/BrokerFlowStep.jsx, TCP = steps/ToolConnectionPanel.jsx, SRT = SearchResultTable.jsx, SA = lib/sourceAccess.js, SNd = lib/sourceNeeds.js, SC = lib/sourceConnections.js, SM = lib/sourceModel.js (all under src/features/source/); EN = src/shared/i18n/en.js, API = src/services/sourceApi.js, AE = src/services/apiErrors.js, WF = src/workspace/components/WorkspaceFrame.jsx, WC = src/workspace/state/WorkspaceContext.jsx, TR = src/features/tasks/lib/taskRegistry.js, WLS = src/shared/components/WindowLoadScreen.jsx.

## Summary

| Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- |
| 180 | 62 | 50 | 67 | 1 |

### The five most important gaps

1. **The busy screen and Cancel** are not in the manual at all: the load screen over the window with its texts ("Uploading files…", "Connecting tool…", "Creating dataframe…", "Searching storage…", "Switching domain to …"), "**Esc** or click here to cancel", the **Cancelled** notice and what a cancel rolls back (06, 03:130-138).
2. **The Elasticsearch page is described only half**: it connects to the default storage by itself, has its own **Use Default** / **Storage address** / **Connect** fields, has no domain choice, clears results when Search mode or column change, and has its own empty, no-match and validation texts ("Strict search needs a column: pick one, then search.", the fuzzy "No fuzzy search columns are configured…") (06:136-145).
3. **Connection outcomes and automatic-connect messages** are missing from 06 Troubleshooting and 19: **Source connected / Source connection failed / Source disconnected**, "Automatic connection to the default storage failed…", "A custom broker target is set…", "No default Kafka … configured…", "No default REST API address is configured…", and the notice that switching to another input closed the previous connection.
4. **Changing the domain from a Source window**: the Domain / path select needs at least two granted domains; the **Domain switched** / **Domain switch failed** notices; and the automatic reconnect when the domain changes while connected (**Reconnected to …** / **Disconnected after domain change**) (06:100, 06:262-264, 21:149, 22:29).
5. **Upload behaviour and messages**: a new selection replaces the staged files (it does not add); "Total staged upload size must be 50 MB or less."; **Upload failed**; "The staged files are no longer available. Select them again."; "Uploaded to this source session."; and the Tool integration panel's validation texts and outcome notices (06:72-80, 06:147-157).

### Code defects noticed (things that look wrong for a user)

1. **Upload replaces silently.** Browsing or dropping a second time throws away the files staged before, with no notice (US:58-111). Users expect files to be added.
2. **The 50 MB total is hidden.** The upload summary and the start page's side panel say "up to 25 files, 50 MB each". The total cap is also 50 MB, so staging two 30 MB files is refused (US:167; SNd:45; API:255-260). The refusal "Only supported files up to 50 MB each can be staged." is the same for a wrong type and a too-large file, names no file, and refuses the whole selection (US:73-82).
3. **Shown to accounts that cannot use them.** **Open configuration** (start page) and **Save in Configuration** (side panel) are shown to every account. Without `config:read` they only give "Permission denied: You need config:read to open Configuration." (SSF:99-104; SN:83-88; WC:12-14). This breaks the hide-what-cannot-be-used rule.
4. **Implicit disconnects skip the `source:disconnect` gate and hide failures.** Choosing another input type, or switching HDFS/ClickHouse, closes the live connection without checking `source:disconnect`. The result is dropped (`.catch(() => null)`), so the window shows "disconnected" even when the Service refused (SWB:247-260, 343-347). The reverse also happens: without `source:disconnect`, the **Disconnect** button is hidden, yet the locked fields' tooltip says "Disconnect to change the storage target.", so the user is stuck (ST:137, 166; SWB:1976).
5. **The domain switch on the Storage page is a trap with the default storage.** The **Domain / path** select works only with **Use Default** off. Turning it off makes the next **Connect** ask for a typed storage address, which the default deliberately hides. An analyst on the default storage cannot change domain here without knowing the address (ST:59, 209-217; SWB:905-915).
6. **The Elasticsearch header button does nothing.** "Hybrid (Elasticsearch + Apache Hive)" is a focusable button styled as selected, with no handler, no aria-pressed and no disabled state (ES:79-82).
7. **The broker page's "Broker messages" table never lists messages.** It shows "No broker messages to show." even when connected, which looks broken (BF:117-127).
8. **Disabled controls with no reason:**
   - HDFS/ClickHouse buttons while locked (ST:95, 110);
   - the Apache Kafka/REST API buttons while connected (BF:60);
   - the always-disabled **Tool** select (TCP:44);
   - locked steps in the steps panel (SS:44);
   - **Copy window ID** while "Pending" (SUI:287);
   - the first page's **Continue** (MC:210);
   - the search button before a keyword is typed (SRT:68);
   - the Elasticsearch column select when no columns are configured (ES:132).
9. **The side panel can count the wrong things.** For Storage it always lists the HDFS address, path and database, even when the session searches ClickHouse. For **REST API** it still checks the Kafka address and topic, so "N to fill in next" can be wrong (SNd:24-33).
10. **Silent changes to what the user typed or picked:**
    - the Kafka topic drops any character other than letters, digits, ".", "_" and "-" as you type;
    - addresses drop ``< > " ' ` ``;
    - a file whose name cleans to nothing is skipped without a word;
    - the Service's raw "Result out of bound!" is stored as the search message but is shown only when the table is empty, so in practice it is never seen (inputSecurity.js:23-29; US:97-100; SWB:1516-1518).
11. **Unclear or inconsistent wording:**
    - the start page's "Learn more about data input options" tooltip leaves out the batch Message broker (MC:10);
    - the chip is called "Session", its button "Copy window ID", and the notice says "Session copied … source session id" (SUI:279-286; SWB:361-362).

### What the demo (`?demo=<role>`) can and cannot show for this part

It can show: the start page for every role; the upload flow; the HDFS search (5 fixed files, whatever the keyword or date); ClickHouse (5 tables filtered by name, refusals for an empty address, localhost/169.254, and any address containing "refused"); a failing dataframe with a date and `demodb.branch_directory`; the hybrid search (3 results); the broker auto-connect; and the dataframe creation (18,400 rows).

It cannot show:
- **Load more** (no `has_more`);
- the **Domain / path** switch (no `domain_connections`, so only one domain);
- a tool connection failure, and so the **Tool integration · Neo4j** panel (`/connect_to_tool` always answers "Connected!");
- an HDFS or broker connect failure;
- an HDFS "No files matched …".

### Not counted (inactive with the current switches)

`SOURCE_FLOW` is on (lib/sourceFrame.js:9-17), so `BrokerStep.jsx`, `SearchResultBrowser.jsx`, `WorkflowTimeline` (sourceUi.jsx:299-369) and the 'board' layout of ModeChooser (MC:112-195) are not shown. `ConnectStep.jsx` is only the fallback for an unknown step and is not reached in normal use. Their texts ("Broker/API connection", "Apache Hadoop (HDFS)", "Connect source", "Choose input mode", "Best for historical data.", …) are left out of the table.

## A. Start of the window and getting the data in

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Opening | Launcher button **Source** | Opens a new Source window after asking the Service for a new analysis session (`/init_source`). | `source:create` and at least one path the account can finish (`canUseSourceWindow`) | Covered | 06:15, 06:24, 02-workspace:32 | launcherItems.js:6-15; SA:46; WF:957-994 |
| Opening | Window title "Source <window number>" (e.g. Source 1_700100) | The title is the launcher label plus the Service session id. | Always | Covered | 06:28 | workspaceReducer.js:47-52 |
| Opening | "Session is not ready yet." (central panel) | Source pressed before the main session/token exist. | No main session yet | Covered | 02-workspace:220 (not in 06) | WF:958-961 |
| Opening | Notice **Source window limit reached**: "You can have up to 3 Source windows open at a time. Close one to open another." | 4th Source window: brings the most recent one to the front instead. | 3 Source windows open | Partial | 02-windows:23, 02-windows:191; 06:271 gives the limit only, not the message or that the newest window comes to the front | WF:965-968; WC:125-131; workspaceTypes.js:29 |
| Opening | Notice **Analysis session limit reached**: "All 3 analysis sessions are in use (… Source windows, … background streams, … quick analyses, … finished background runs kept for their graphs). Wait for a task to finish, stop or release one in the Tasks window, or close a Source window." | Refuses the new window and **opens the Tasks window**. | No free analysis session | Partial | 06:37, 06:284, 02-windows:193. The manual does not say that the Tasks window opens by itself; "or release" only appears when a kept run exists | WF:970-974; TR:298-306 |
| Opening | "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." | The Service answered 403 to `/init_source`. | 403 from the Service | Missing | Not in 06 or 19 | WF:986-988 |
| Opening | "Source window could not be initialized." (or the Service's message) | Any other failure while opening the session. | Service error | Missing | Not in 06 or 19 (19:32 lists only "That window number is still in use…") | WF:988-989 |
| Opening | Busy state while the session is being opened (`isOpeningSource`) | The launcher waits while the session is created. | During `/init_source` | Missing | Not described | WF:976-991 |
| Start page | Heading "Analysis Source" with tag **Setup** and subtitle "Choose how data enters this workspace. You can change settings later." | Header of the first page. | Mode = choose | Partial | 06:43 names "Analysis Source"; the Setup tag and subtitle are not described | MC:88-95 |
| Start page | Session chip: **Session** + window number, or **Pending** | Shows the Service session id; "Pending" while there is none. | Always | Partial | 06:28 describes the chip; "Pending" is not described | SUI:273-297 |
| Start page | **Copy window ID** (icon button, tooltip "Copy window ID") | Copies the session id. Disabled (no reason given) while the id is "Pending". | Session id exists | Partial | 06:28. The disabled state with "Pending" is not described | SUI:282-291; SWB:356-375 |
| Start page | Notice **Session copied**: "The source session id was copied to the clipboard." | After a successful copy. | Clipboard allowed | Missing | Not in 06/19 | SWB:360-365 |
| Start page | Notice **Copy failed**: "The session id could not be copied from this browser context." | Clipboard blocked. | Clipboard not available | Missing | Not in 06/19 | SWB:366-373 |
| Start page | Path drawing: stop 1 = connection name ("Source"), stop 2 = "In batches" or "Live" ("Arrives"), stop 3 = "Analysis" ("Linkx"); aria-label "<connection>, <arrival>, into analysis" | Draws the chosen path; plays an entrance on change. | Always | Covered | 06:43 | SSF:46-57 |
| Start page | Moving dots on the path | Dots move only with Settings ▸ Preferences ▸ background animations on; otherwise still. | Preference | Missing | Not stated in 06 | SSF:41-49 |
| Start page | Section **Input mode** — "How your data will arrive" | Heading over the two mode buttons. | Always | Covered | 06:45 | SSF:59-63 |
| Start page | **Batch / historical data** — "Import, search, or load data in batches." | Chooses batch; keeps the connection if allowed, else picks the first allowed one. | Shown only when the account can finish a batch path | Covered | 06:45, 06:63, 06:15-24 | SSF:15-17, 64-76; MC:48, 72-80 |
| Start page | **Live / streaming data** — "Ingest events as they happen." | Chooses live; forces **Message broker**. | Shown only with `source:connect` + `analysis:run` | Covered | 06:45-46, 06:22 | SSF:17; MC:75-76; SA:26 |
| Start page | Section **Connection** — note "Where your data is" (batch) / "Live data comes through a message broker" (live) | Heading over the connection tiles. | Always | Partial | 06:46. The live note text is not quoted | SSF:80-84 |
| Start page | Tile **Upload file** — "Upload local files" | Chooses file upload. | Shown with `batch:upload` + batch path; disabled in live mode | Covered | 06:53, 06:21 | SC:4; MC:64-69; SA:21 |
| Start page | Tile **Storage** — "HDFS · Apache Hive · ClickHouse" | Chooses the storage search. | Shown with `batch:query` path; disabled in live mode | Covered | 06:54 | SC:5 |
| Start page | Tile **Message broker** — "Apache Kafka · REST API" | Chooses the broker (batch or live). | Shown with a batch or live path | Covered | 06:55 | SC:6 |
| Start page | Tile **Elasticsearch** — "Hybrid search (Elasticsearch + Hive)" | Chooses the hybrid search. | Shown with `batch:query` path; disabled in live mode | Covered | 06:56 | SC:7 |
| Start page | Tile **Cloud dataset** — "Coming soon" (disabled) | Shown, never selectable. | Always | Covered | 06:57 | SC:8; MC:62-69 |
| Start page | Batch tiles greyed in live mode | Upload, Storage, Elasticsearch are disabled (no tooltip; the section note is the only reason). | Live mode | Covered | 06:46, 06:49 | MC:66-69 |
| Start page | Inputs the account cannot finish are hidden | A connection whose permission chain is incomplete is not shown at all. | Permissions | Covered | 06:24 | MC:62-69; SA:13-42 |
| Start page | **Open configuration** — "Optional. Saved settings prefill the connection fields." | Opens the Configuration window titled "Source defaults". | Shown to everyone; opens only with `config:read` (else **Permission denied**: "You need config:read to open Configuration.") | Partial | 06:47. The window title "Source defaults" and the refusal without `config:read` are not described | SSF:99-104; SWB:377-381; WC:12-14, 109-115 |
| Start page | Footer note "Learn more about data input options" (tooltip: "Batch makes one dataframe from uploaded files, a storage search or an Elasticsearch search; live analyses events from a message broker as they arrive.") | Not a link: shows the tooltip on hover/focus. | Always | Missing | Not in 06. (The tooltip leaves out the batch Message broker) | MC:10, 198-207 |
| Start page | **Continue** (first page) | Goes to step 2 with the chosen mode and connection. There is no Back on this page. | Disabled when the mode/connection is not allowed (no reason shown) | Covered | 06:66 | MC:208-211; SWB:262-317 |
| Start page | Reopening the start page keeps the current input | Back from step 2 reopens on the input in use, so Continue without changes keeps the connection. | After Back from step 2 | Missing | 06:233 covers Back from the dataframe only; not this | MC:37-38; SWB:398-408, 1916-1917 |
| Start page | Notice **Storage/ClickHouse/Broker disconnected**: "The previous connection was closed because a different input type was selected." | Continue with another input type closes the live connection and clears searches. | A live connection of another kind | Missing | Not in 06/19 | SWB:262-317 |
| Side panel (start) | Panel "What you need": eyebrow = domain name, title = connection, ring = share saved | Shows what the chosen connection needs. | Configuration loaded (`defaults`) | Covered | 06:59 | SN:50-64; SSF:106 |
| Side panel (start) | State line "N to fill in next" / "All set to continue" | Counts the rows not saved. | Always | Partial | 06:59 says "how many are left"; the wording "All set to continue" is not quoted | SN:62 |
| Side panel (start) | Storage rows: **Address** ("Default saved" / "Enter it next"), **Path**, **Database**, **Tables** ("N saved" / "None saved", no tick), **Graph tool** | The address value is never shown. | Storage chosen | Partial | 06:59 lists address, path, database, tables. Not said: Tables is information only (no tick, not counted); the address is never shown. The rows always describe HDFS, even when the session searches ClickHouse | SNd:21-31 |
| Side panel (start) | Broker rows: **Address**, **Topic**, **Graph tool** | Saved Kafka address/topic. | Message broker chosen | Partial | 06:59. For REST API the row still checks the Kafka address/topic | SNd:32-33 |
| Side panel (start) | Elasticsearch rows: **Address**, **Fuzzy search** ("N columns" / "All columns"), **Strict search** ("N columns" / "Not set up"), **Graph tool** | Search columns are information rows. | Elasticsearch chosen | Missing | 06:59 does not mention the Elasticsearch rows | SNd:34-41 |
| Side panel (start) | Upload rows: **Files** ("CSV, JSON, PARQUET, XLSX"), **Limit** ("25 files, 50 MB each"), **Graph tool** | Limits from the build settings. | Upload chosen | Partial | 06:80 says the panel shows the limits; the **50 MB in all** total is NOT shown in the panel | SNd:42-47; API:255-260 |
| Side panel (start) | **Graph tool** row: "<tool> · <database>" or "Enter it next" | Ticked when a tool URL is saved. | Every connection | Covered | 06:59 | SNd:22 |
| Side panel (start) | Marks "Saved" / "Not saved" (tick) | Per row, except information rows. | Required rows | Covered | 06:59 | SN:74-78 |
| Side panel (start) | Note "Auto fill is off, so saved values are not filled in for you." | When `auto_fill_fields` is off. | Auto fill off | Covered | 06:59 | SN:82 |
| Side panel (start) | **Save in Configuration** (arrow) | Opens Configuration on **Connections**, or on **Tools** when only the graph tool is missing. | Something missing; shown to everyone, opens only with `config:read` | Partial | 06:59, 06:65. Which tab opens, and the refusal without `config:read`, are not described | SN:54-55, 83-88; SWB:383-389 |
| Side panel (start) | Footer **Next** + next page's own words (e.g. "Select source files", "Connect table or path", "Find source files", "Connect message source", "Connect broker or API") | What the next page asks for. | Always | Missing | Not described | SN:91-94; SNd:53; SM:10-38 |
| Side panel | Meter "Analysis sessions **N of 3**" (bars) | Sessions in use (open Source windows + background + quick/alert + kept). | Always (start page and steps panel) | Covered | 06:37 | SN:100-112; TR:280-296 |
| Frame (steps) | Heading "Analysis Source", icon per input, subtitle "<step label> · <step value>" | E.g. "Storage · Connect table or path". | Step 2 onward | Missing | Not described | SWB:1933-1941 |
| Frame (steps) | Tags **Batch input** / **Real-time input** and "Step N of 3" | Mode and step in the header. | Step 2 onward | Missing | 06:168 has the mode labels only for the dataframe; header tags not described | SWB:1938-1941; SM:163-166 |
| Frame (steps) | Steps panel: eyebrow "<domain> · Batch/Live", title = connection, "Step N of 3" ring (progressbar) | Side panel of steps 2-4. | Step 2 onward | Partial | 06:70 mentions the list; the domain line and step ring are not described | SS:19-32; SWB:1948-1956 |
| Frame (steps) | Step buttons (Upload/Storage/Search/Broker/Connect, Dataframe, Stream) with tick (done) or lock (not reachable) | Click jumps to that step; locked steps disabled with no tooltip. | Reachable steps only | Partial | 06:70 says you can click an earlier step. Later steps are also clickable once reachable (e.g. Dataframe when one is ready); a locked step gives no reason | SS:34-58; SM:543-551 |
| Frame (steps) | Steps panel footer **Next** <next step value> / **Last step** | What comes next. | Step 2 onward | Missing | Not described | SS:60-66 |
| Frame (steps) | Footer info text on the input step: "Selected files will be used to create the dataframe." / "Selected storage files will be used…" / "Selected ClickHouse tables will be used…" / "Selected search results will be used…" / "The connected broker will be used to create the dataframe." | Explains what Continue uses. | Batch input step | Missing | Not described | SWB:440-447 |
| Frame (steps) | Footer info text on the live connect step: "Continue to the next source workflow step." | Generic. | Live connect step | Missing | Not described | SWB:448-450 |
| Frame (steps) | **Back** (input step) | Returns to the start page (choices kept). | Disabled while busy (`preparing`) | Partial | 06:233 describes Back from the dataframe only | SWB:867-874, 2056 |
| Frame (steps) | **Continue** (input step) | Runs upload → tool → dataframe, or just moves on when a dataframe for this input exists. Label changes to the busy text. | Input ready; not busy | Covered | 06:66, 06:78, 06:91 | SWB:433-438, 474-478, 876-885 |
| Frame (steps) | "To continue" chip with blockers: "Stage at least one file", "Connect to the storage", "Select at least one file", "Select at least one search result", "Connect the broker", "Connect the source"; also as tooltip "To continue: …" on Continue | Says why Continue is greyed. | Continue disabled, not busy | Partial | 06:292 explains the chip with an example; the input-step blocker texts are not listed | SWB:438-439, 2044-2050, 2068-2071; SM:488-527 |
| Frame (steps) | Continue refused without `batch:query`: **Permission denied** "You need batch:query to prepare the dataframe." | Notice + inline message. | No `batch:query` (path normally hidden) | Partial | 06:297 covers "You need … to …" in general | SWB:180-186, 878 |
| Frame (steps) | Load screen over the window with the busy text (e.g. "Uploading files…", "Connecting tool…", "Creating dataframe…", "Searching storage…", "Searching Elasticsearch…", "Connecting...", "Disconnecting...", "Switching domain to …", "Domain changed to …: reconnecting the storage…") | Covers the window while an action runs. | Any action in flight | Missing | 06 never describes the busy screen | SWB:415-420, 2033; WLS:9-72 |
| Frame (steps) | "**Esc** or click here to cancel" on the load screen | Aborts the request, asks the Service to stop a queued search/dataframe job, rolls statuses back. | Busy; Esc only in the active window | Missing | Not in 06 or 03 (03:130-138 lists Esc for the Graph only) | WLS:37-70; SWB:1874-1909 |
| Frame (steps) | Notice **Cancelled**: "The running action was stopped." | After cancel. | Cancel used | Missing | Not in 06/19 | SWB:1908 |
| Frame (steps) | "Disconnected: the domain changed. Connect again to use the new domain." | Status text after cancelling a domain reconnect. | Cancel during domain reconnect | Missing | Not described | SWB:1884-1885 |
| Upload | Heading **Upload source files** — hint "Drag and drop files, or browse from this workstation." | Upload page. | Batch + Upload file | Covered | 06:72-76 | US:116-119 |
| Upload | Drop zone **File upload** — "Drop source files here or browse to stage them for dataframe creation."; while dragging "Release to upload files" / "Drop files now to stage them for dataframe creation." | Click to browse or drop files. Accepts .csv,.json,.parquet,.xlsx. | Disabled while busy | Partial | 06:76. The drag-over texts are not described | US:120-161; SM:115 |
| Upload | A new selection **replaces** the staged files | Browsing or dropping again drops the files staged before; it does not add to them. | Always | Missing | 06:76-80 do not say a new selection replaces the old one | US:58-111 |
| Upload | "Select 25 files or fewer." | More than the file limit in one selection. | > maxFiles | Covered | 06:286 | US:62-65 |
| Upload | "Total staged upload size must be 50 MB or less." | Total over the limit. | > maxTotalSizeBytes | Missing | 06:80 gives the limit; the message is not in Troubleshooting or 19 | US:67-71 |
| Upload | "Only supported files up to 50 MB each can be staged." | A file of another type, or too large. The whole selection is refused; the file is not named. | Bad type or size | Partial | 06:285. Not said: the whole selection is refused and the file is not named | US:73-82 |
| Upload | Summary "No files selected yet" / "N file(s) staged" with "<total> total · up to 25 files, 50 MB each" | Counts staged files. | Always | Partial | 06:77 describes the list; the summary line is not described, and it omits the 50 MB total | US:162-169 |
| Upload | File row: badge (CSV/JSON/…), name, "<type label> · <size> · Modified <date>" (types: "Comma-separated values", "JSON structured data", "Parquet columnar dataset", "Excel workbook") | One row per staged file. | Files staged | Covered | 06:77 | US:197-228; SM:117-122 |
| Upload | **Drop this file** (×, aria "Drop <name>") | Removes one file; dataframe and upload state reset. | Files staged | Covered | 06:77 | US:213-224, 36-56 |
| Upload | **Drop all staged files** (bin) | Removes all files. | Files staged | Covered | 06:77 | US:170-193 |
| Upload | Status "1 file staged for dataframe creation." / "N files staged for dataframe creation." | Source message after staging. | Files staged | Missing | Not described | US:54, 109 |
| Upload | "Uploaded to this source session." | After the upload on Continue. | Uploaded | Missing | Not described | US:230-232 |
| Upload | Upload failure text (Service message or "The dataset could not be uploaded.") + notice **Upload failed** | Shown under the list. | Upload refused | Missing | Not in 06/19 | US:233-235; SWB:1253-1256; API:264-277 |
| Upload | "The staged files are no longer available. Select them again." | Staged File objects lost (e.g. after a reload). | Files missing at Continue | Missing | 06:260 says staged files never come back; this message is not listed | SWB:1243-1248 |
| Upload | Upload refused without `batch:upload`: **Permission denied** "You need batch:upload to upload files." | Notice + inline. | No `batch:upload` | Partial | 06:297 (general) | SWB:1249 |
| Upload | Dataframe failure text under the list (Service message) | Shown when create_DF failed on this input. | Dataframe failed | Partial | 06:300 covers "Some sources could not be read" only | US:236-238; SWB:1210-1214 |
| Upload | File names cleaned (max 160 characters, unsafe characters removed); a file whose name cleans to nothing is skipped silently | Silent. | Odd names | Missing | Not described | US:84-100 |
| Storage | Heading **Storage source** with status pill "Storage <idle/connecting/connected/…>" | Page header. | Batch + Storage | Partial | 06:82-86; the status pill is not described | ST:83-86; SUI:200-207 |
| Storage | Header buttons (group "Storage source type"): **HDFS**, **Apache Hive** (disabled, tooltip "Apache Hive tables are not available yet"), **ClickHouse** | Chooses the storage kind. | HDFS/ClickHouse disabled while busy, searching, a dataframe is being made or a run is active (no reason shown); without `source:connect` ClickHouse is hidden unless in use | Partial | 06:54, 06:105. Not said: when the choice is locked, and that it is hidden without the right to connect | ST:87-118; SWB:1979 |
| Storage | Tooltip on ClickHouse: "Choosing ClickHouse closes the HDFS connection." | Warns before switching. | HDFS connected | Covered | 06:111 | ST:111 |
| Storage | Chevron **Show connection form** / **Hide connection form** | Folds the connection form; every visit starts folded. | Always | Covered | 06:86, 06:93 | ST:119-123; SUI:373-390; SWB:1650-1652 |
| Storage | Automatic connect to the configured storage on arrival | Once per visit; never after a manual disconnect, a failure, or with a custom target. | HDFS, Use Default on, a default address, session ready | Partial | 06:86. "Once per visit, not retried" is not stated | SWB:1630-1664 |
| Storage | "A custom storage target is set, so it was not connected automatically. Open the connection form (chevron in the header) to review it." | Inline message. | Use Default off | Covered | 06:288 | SWB:1654-1656, 996 |
| Storage | "No default storage address is configured, so the storage was not connected automatically. Open the connection form…" | Inline message. | No default address | Covered | 06:287 | SWB:1658-1660 |
| Storage | "Automatic connection to the default storage failed: <reason>. Open the connection form (chevron in the header) to review it." | Inline message. | Auto-connect failed | Missing | Not in 06 Troubleshooting or 19 | SWB:1044-1048, 1059 |
| Storage | **Use Default** (checkbox) | On: connects to the configured storage; address/port never shown. Turning it off drops hidden defaults. | Disabled while busy or connected (tooltip "Disconnect to change the storage target.") | Covered | 06:97, 06:101 | ST:160-177 |
| Storage | **Storage address** (placeholder "Default" / "HDFS host address"; tooltip "Not used: "Use Default" connects to the configured storage address.") | Custom HDFS host; struck through while Use Default is on. | Enabled only with Use Default off and disconnected | Covered | 06:98 | ST:178-189 |
| Storage | **RPC/Web port** (placeholder "Default" / "Port"; digits only, 5 max; tooltip "Not used: "Use Default" takes the port from the session configuration.") | Custom port. | Use Default off, disconnected | Covered | 06:99 | ST:190-202 |
| Storage | **Domain / path** select: "<Domain> · /<path>" (tooltip "Searches <path>", or "Not used: "Use Default" keeps the session domain. Untick it to pick another domain here.") | Switches the session domain. | Enabled only with Use Default off, disconnected, ≥2 domains the account may use, and `config:read`+`analysis:run` or `config:write` | Partial | 06:100. Not said: it needs at least two domains the account is granted; only granted domains are listed | ST:205-226; SWB:191-194, 1981; SA:36 |
| Storage | **Connect** / **Disconnect** (busy: "Connecting..." / "Disconnecting...") | Opens/closes the storage connection. | Hidden without `source:connect` (Connect) / `source:disconnect` (Disconnect); disabled while busy or searching | Partial | 06:101. Hiding without the right is not stated | ST:227-236; SWB:1976 |
| Storage | Status messages "Not connected." / "Connecting..." / "Connection established." / "Disconnecting..." / "Disconnected." / "Connection failed. Please check the values and try again." | Shown in the empty table while not connected, and on the pill. | Always | Partial | 06:289 lists the failure text only | SM:347-354; ST:63-69 |
| Storage | Search box (aria "Search storage files by keyword", placeholder "Search files by keyword" / "Connect to search") | Keyword; Enter searches. | Disabled until connected | Covered | 06:88-89 | ST:239-247; SRT:53-67; EN:15-19 |
| Storage | Search button (aria/tooltip "Search") | Runs the search. | Disabled until connected and a keyword is typed (no reason) | Covered | 06:89 | SRT:68-70; ST:57 |
| Storage | Date field (aria "File date", tooltip "Only files from this date (optional)") | Limits to files of one day. | Disabled until connected | Covered | 06:88 | ST:249-253; EN:20-21 |
| Storage | Empty-table texts: "Connect to the storage to search its files." / "Type a keyword (and optionally a date) and press Enter to search the files." / "Searching…" / "No files found." | States of the result table. | By state | Missing | Not described | ST:63-69; EN:16, 25-27 |
| Storage | No-match text: "No files matched "<keyword>"" / "No files matched "<keyword>" on <date>" | After an empty search. | No results | Missing | Not described | SWB:1400-1403; EN:31-32 |
| Storage | "Type a keyword to search the storage files." | Validation (in practice the search button is disabled first). | Empty keyword | Missing | Not described | SWB:1469-1472; EN:29 |
| Storage | Admin-only notice **No storage files found**: "Searched in <path>" + raw errors | Shows where the Service looked. | Empty result and `users:manage` | Missing | Not described | SWB:1410-1423 |
| Storage | Notice **Search failed** (Service text or "The storage search failed. Please try again.") | Search error. | Error | Missing | Not in 06/19 | SWB:1527-1536; EN:30 |
| Storage | Columns **File name**, **Last modified Date**, **Size** (size in KB/MB/GB, "—" when unknown) | Result table. | Results | Covered | 06:93 | ST:258-271; SM:149-155 |
| Storage | Selecting files: whole row or checkbox; counter "N selected file(s)"; **Discard selection** (×, disabled at 0) | Picks files; any change makes the dataframe stale. | Results | Covered | 06:90 | ST:71-77, 254-256; SRT:107-121, 136-147 |
| Storage | **Load more** / "Loading more…" | Next page of results. | Service says there are more | Covered | 06:90 | SRT:165-171 |
| Storage | Changing the domain on this page while using the default storage | Requires unticking Use Default, which also asks for a typed address on the next Connect. | Use Default on | Missing | 06:100 gives the rule but not the consequence | ST:59, 209-217; SWB:905-915 |
| ClickHouse | **ClickHouse address** (placeholder "ClickHouse host address", datalist of saved addresses) | The address to connect to; saved addresses offered. | Disabled while busy/connected (tooltip "Disconnect to change the storage target.") | Covered | 06:112 | ST:130-145 |
| ClickHouse | **HTTP port** (placeholder "8123", tooltip "Empty: port 8123.") | Optional port. | Disabled while busy/connected | Covered | 06:112 | ST:146-157 |
| ClickHouse | Form opens on choosing ClickHouse; no auto connect | The analyst presses Connect each time. | ClickHouse | Covered | 06:111, 06:126 | SWB:339-340, 1647-1649 |
| ClickHouse | "Enter the ClickHouse address." / "The HTTP port must be a number between 1 and 65535." / "Enter the port either in the address or in the port field, not both." / "ClickHouse address contains unsupported characters." | Validation on Connect. | Bad values | Partial | 06:112 says the port is optional; these messages are not listed (19:36 lists the Service's "Enter the storage address.") | SWB:897-904; inputSecurity.js:94-99 |
| ClickHouse | Service refusals: "The storage could not be reached, or it refused the Service's login…", "This address cannot be used: a local or link-local host is not allowed." | Shown as status text + notice. | Service refuses | Covered | 19:35-37 | AE:48-53, 138-140 |
| ClickHouse | **Domain** select (no path) | Domain whose date column keeps tables to the day. | Same rights as Domain / path; not tied to Use Default | Covered | 06:126 | ST:209-226 |
| ClickHouse | Search box "Search tables by name (empty lists all)" (aria "Search ClickHouse tables by name"); date "Rows of date" (tooltip "Only tables holding rows of this date, and only those rows (optional)") | Search; an empty keyword lists every table. | Connected | Covered | 06:114, 06:124 | EN:35-38; ST:57 |
| ClickHouse | Empty texts: "Connect to ClickHouse to search its tables." / "Press Enter to list the tables, or type part of a name (and optionally a date) first." / "No tables found." (or the Service's message) | Table states. | By state | Missing | Not described | EN:43-45; SWB:1400-1402 |
| ClickHouse | Columns **Table**, **Rows**, **Last written**, **Size**; table icon on each name | Result table. | Results | Covered | 06:117-122 | ST:258-270; EN:39-42 |
| ClickHouse | Counter "N selected table(s)" | Selection counter. | Results | Covered | 06:90 (files), 06:115 | EN:5; ST:255 |
| ClickHouse | Picks cleared when searching another date | Ticked tables belong to their search date. | New date | Covered | 06:124 | SWB:1404-1409 |
| ClickHouse | Notice **ClickHouse/Storage disconnected**: "The HDFS connection was closed because ClickHouse was chosen." (and the reverse) | After switching kind while connected. | Connected | Partial | 06:111 says the connection closes; the notice is not quoted | SWB:348-353 |
| ClickHouse | "Select at least one table from the ClickHouse search." | Continue without picks. | No picks | Partial | 06:292 (generic chip) | SWB:1270-1272 |
| ClickHouse | Footer "Selected ClickHouse tables will be used to create the dataframe." | Footer text. | ClickHouse | Missing | Not described | SWB:442 |
| Elasticsearch | Heading **Elasticsearch source**, pill "Storage <status>", header button **Hybrid (Elasticsearch + Apache Hive)** | The header button is always selected and does nothing. | Batch + Elasticsearch | Partial | 06:56, 06:136; the header button is not described | ES:72-83 |
| Elasticsearch | Automatic connect with the default storage; form folded | Same rule as the Storage page. | Use Default on, default address | Missing | 06:136-145 do not say the page connects by itself or show its connection fields | SWB:994, 1636-1664 |
| Elasticsearch | **Use Default** + **Storage address** (placeholder "Default" / "HDFS / Apache Hive host address") + **Connect/Disconnect** | The connection fields of the page. | Disabled while busy/connected | Missing | Not described for Elasticsearch | ES:94-115, 140-144 |
| Elasticsearch | **Search mode**: **Strict** (tooltip "Exact match on one strict column") / **Fuzzy** (tooltip "Fuzzy match on one or all fuzzy columns") | Changing it clears the results and picks. | Always | Partial | 06:140. Not said that changing it clears results and ticked results | ES:116-128, 66-67 |
| Elasticsearch | **Strict column** / **Fuzzy column** select ("Select strict column", "No strict columns configured", "All columns (auto)"); tooltip "Configured for the <Domain> domain" | Column list from the domain configuration; underscores shown as spaces. | Disabled when no columns are configured (reason only in the table text) | Partial | 06:141. "No strict columns configured" and the disabled state are not described | ES:129-139 |
| Elasticsearch | Search box (aria "Elasticsearch keyword"; placeholder "Exact value to match" / "Keyword to search" / "Connect to search") | Keyword; required. | Connected; strict needs a column | Covered | 06:142-143 | ES:150-156; EN:47-49 |
| Elasticsearch | Date range (group "Record date range (optional)"): **Start date** → **End date** | Either end optional; start cannot be after end (min/max). | Connected | Covered | 06:142 | ES:157-166; SRT:72-95 |
| Elasticsearch | "The start date must be on or before the end date." | Validation. | Reversed range | Covered | 06:291 | SWB:1443; EN:65 |
| Elasticsearch | Empty texts: "Connect to the storage to run an Elasticsearch search." / "Strict search needs a column: pick one, then search." / "Type a keyword (and optionally a date) and press Enter to search." / "No results found." | Table states. | By state | Missing | Not described | ES:48-58; EN:55-60 |
| Elasticsearch | "No strict (fuzzy) search columns are configured for the <domain> domain (Configuration → Connections → Search)." | Table text. | No columns | Partial | 06:290 covers strict only, not the fuzzy variant | ES:52-53; EN:56-57 |
| Elasticsearch | No-match text "No results matched "<kw>" in <column> on/between/from/up to <dates>" | After an empty search. | No results | Missing | Not described | SWB:1448-1454; EN:66-71 |
| Elasticsearch | "Type a keyword to search." / "Strict Elasticsearch search requires selecting a search column." | Validation. | Empty keyword / no column | Missing | Not described | SWB:1441-1442, 1469; EN:62, 64 |
| Elasticsearch | Notice **Search failed** ("The Elasticsearch search failed. Please try again.") | Search error. | Error | Missing | Not described | EN:63; SWB:1536 |
| Elasticsearch | Columns **Result**, **Column** ("All columns" for fuzzy without column, "—" for strict), **Rows** ("N rows"); row tooltip "name · keyword: … · type: …" | Result table. | Results | Partial | 06:145. The "All columns" value and row tooltip are not described | ES:170-177; SM:562-566 |
| Elasticsearch | Counter "N selected result(s)", **Discard selection**, **Load more** | Selection and paging. | Results | Partial | 06:143 says tick results; counter/Discard/Load more are described for Storage only | ES:167-169; EN:6 |
| Elasticsearch | "Select at least one Elasticsearch result." | Continue without picks. | No picks | Partial | 06:292 (generic) | SWB:1282-1284 |
| Elasticsearch | No domain choice on this page | Unlike Storage, the domain cannot be switched here. | — | Missing | Not stated | ES:91-145 |
| Broker | Heading **Message broker**, pill "Source <status>" | Broker page (batch broker input, and step 1 of live). | Batch broker or live | Covered | 06:130-134 | BF:47-52 |
| Broker | Header buttons (group "Broker source type"): **Apache Kafka** / **REST API** | Choose the type. | Disabled while connected or busy (no reason shown) | Partial | 06:134. The locked state is not described | BF:53-67 |
| Broker | Automatic connect to the configured broker; form folded | Once per visit; never after a manual disconnect or failure. | Use Default on, default address (and topic) | Partial | 06:134. "Once per visit, not retried" is not stated | SWB:1666-1708 |
| Broker | "A custom broker target is set, so it was not connected automatically. Open the connection form…" | Inline message. | Use Default off | Missing | Not in 06/19 | SWB:1697-1699 |
| Broker | "No default Kafka address and topic are / address is / topic is configured. It was not connected automatically. Open the connection form…"; REST: "No default REST API address is configured…" | Inline message. | Missing default | Missing | Not in 06/19 | SWB:888-893, 1701-1704 |
| Broker | "… Untick "Use Default" and enter the connection values." | On Connect with a missing default. | Missing default | Missing | Not described | SWB:917-920 |
| Broker | "Automatic connection failed: <reason>. Open the connection form…" | Auto-connect failed. | Failure | Missing | Not described | SWB:1046-1047 |
| Broker | **Use Default** (tooltip "Disconnect to change the broker target." when connected) | On: the configured broker; off: typed values only. | Disabled while connected/busy | Covered | 06:134 | BF:76-87 |
| Broker | **Kafka broker address** (placeholder "Default" / "host:9092") or **REST API address** ("https://api.example.com"); **Kafka topic** ("Default" / "Enter Kafka topic"); tooltip "Not used: "Use Default" connects to the configured broker." | Typed target. | Use Default off, disconnected | Covered | 06:134 | BF:88-109 |
| Broker | Kafka topic keeps only letters, digits, ".", "_" and "-" as you type; addresses drop < > " ' ` | Characters removed silently. | Typing | Missing | Not described | BF:106; inputSecurity.js:23-29 |
| Broker | Validation: "Broker/API address is required." / "… contains unsupported characters." / "Kafka topic is required." / "Kafka topic can only contain letters, numbers, dots, underscores, and hyphens." | On Connect. | Bad values | Missing | Not described | SWB:921-924; inputSecurity.js:94-106 |
| Broker | **Connect** / **Disconnect** | Opens/closes the broker connection. | Hidden without the right; disabled while busy or a run is going | Partial | 06:134. Hiding without the right not stated | BF:110-114; SWB:1976 |
| Broker | "Broker messages" table (# / Message) with "Connect to the broker before creating the dataframe." / "No broker messages to show." / failure text | The table never lists messages; only status text. | Always | Missing | Not described | BF:37-43, 117-127 |
| Broker | "Connect the broker" / "Connect the source" blockers | Continue blocked until connected. | Not connected | Partial | 06:292 (generic) | SM:516-524 |
| Broker | Footer "The connected broker will be used to create the dataframe." | Footer text. | Batch broker | Missing | Not described | SWB:445-446 |
| Tool panel | Panel **Tool integration · Neo4j** with pill "Tool <status>" and status text | Appears when the automatic tool connect on Continue failed. | Upload: after upload; others: source connected and tool failed/disconnected | Covered | 06:147-149 | TCP:30-38; WB:21-47 |
| Tool panel | "Connect the source first, then connect the tool." | Hint. | Source not ready | Missing | Not described | TCP:39-41 |
| Tool panel | **Tool** select (always disabled) | Shows the configured tool; cannot be changed here (no reason given). | Always | Missing | 06:151-157 do not list the Tool field | TCP:43-47 |
| Tool panel | **URL** (placeholder "neo4j://host:7687"), **Username**, **Database** ("Database name") | Connection values. | Locked while connected/busy or source not ready | Covered | 06:153-156 | TCP:48-93 |
| Tool panel | **Password** (placeholder "Saved password (leave empty to use it)" or "Password") | Typed password kept only in the window. | Same lock | Covered | 06:155 | TCP:66-84 |
| Tool panel | **Connect tool** / **Disconnect tool** (busy text) | Connect or disconnect the tool. | Hidden without `source:connect` / `source:disconnect` | Partial | 06:157. Disconnect tool and hiding by right are not described | TCP:95-101; SWB:1977 |
| Tool panel | Validation: "Tool URL is required." / "Tool username is required." / "Tool password is required." / "Connect the source first." / "Source session is not ready yet." | On Connect tool. | Missing values | Missing | Not described | SWB:927-937 |
| Tool panel | Service refusals: "Could not connect to Neo4j…", "Enter the Neo4j password: none is saved for this host yet.", "… the saved one is not for this host.", "The saved Neo4j password was not accepted. Enter the password.", "Please complete the required connection fields.", "Session mismatch. Refresh and try again.", "Please enter the Neo4j password again.", "Connected check passed, but the session could not save the connection. Try again." | Status text + notice **Tool connection failed**. | Service refuses | Partial | 19:48-57 lists most; "Please enter the Neo4j password again." and "Connected check passed…" are missing | AE:76-103; SWB:1105-1125 |
| Tool panel | Saved password emptied after a refusal | The password field is cleared so the Service asks for it. | Saved password refused | Missing | Not described | SWB:1106-1115 |
| Tool panel | Notices **Tool connected** ("The tool is ready for this source window.") / **Tool disconnected** ("The tool connection was closed.") / **Tool disconnect failed** | Outcome notices. | After action | Missing | Not in 06/19 | SWB:1118-1125, 1163-1168 |
| Tool panel | Disconnecting the tool returns to the input step | Step goes back to Upload/Connect. | Tool disconnected | Missing | Not described | SWB:1158-1162 |
| Connection | Notices **Source connected** ("The source connection is ready.") / **Source disconnected** ("The source connection was closed.") / **Source connection failed** / **Source disconnect failed** | Outcome notices. | After connect/disconnect | Missing | Not in 06/19 (19:34 lists "Connection failed!") | SWB:1049-1065 |
| Connection | "Could not disconnect source. Try again." / "Missing session." | Disconnect refused. | Service refuses | Missing | Not described | AE:72-77 |
| Connection | Disconnecting the source also disconnects the tool and returns to the input step; searches and dataframe cleared on a new connection | Side effects. | Disconnect / reconnect | Missing | Not described | SWB:1019-1043 |
| Connection | Connect/disconnect refused without the right: "You need source:connect to connect the source." / "You need source:disconnect to disconnect the source." | Notice + inline (buttons are normally hidden). | No right | Partial | 06:297 (general) | SWB:1002-1005 |
| Connection | "Source session is not ready yet." | Any action before the window has a session id. | No session id | Missing | Not described | SWB:896, 1216-1218, 1478-1480 |
| Domain | Notice **Domain switched**: "The session now uses the <Domain> domain. Storage path and defaults were updated." | After a switch from the Storage page. | Switch succeeded | Missing | 06:262-264 cover the dataframe effects only | SWB:1841-1846 |
| Domain | Notice **Domain switch failed** (Service text, "Could not switch to <Domain>." or "Failed to switch the domain. Please try again.") | Switch refused. | Error | Missing | Not described | SWB:1820-1824, 1858-1865 |
| Domain | "Session is still initializing. Please try again in a moment." | Switch before the session exists. | No main session | Covered | 19:23 | SWB:1807-1810 |
| Domain | Switch refused without rights: "You need config:write to switch the domain." | Notice + inline. | Neither `config:read`+`analysis:run` nor `config:write` | Partial | 21:149 says `analysis:run` switches the domain; it also needs `config:read` (or `config:write`) | SWB:1806 |
| Domain | Domain changed elsewhere while connected: automatic reconnect ("Domain changed to <Domain>: reconnecting the storage/source…") | Disconnects and reconnects with the new domain's defaults; search results cleared. | Connected, no job out | Missing | 06:262-264 do not describe the reconnect | SWB:1557-1628, 1771-1781 |
| Domain | Notice **Reconnected to <Domain>**: "The session domain changed, so the storage connection was re-established with the <Domain> endpoints (<path>). Previous search results were cleared." | After reconnect. | Reconnect ok | Missing | Not described | SWB:1609-1614 |
| Domain | Notice **Disconnected after domain change**: "The session moved to the <Domain> domain and the storage could not reconnect (…). Review the values and connect again." | Reconnect failed. | Reconnect failed | Missing | Not described | SWB:1594-1602, 1619-1624 |
| Domain | Configuration saved/reset: fields still holding old defaults move to the new ones; typed values kept; live connection kept | Silent refresh. | Same domain | Partial | 06:264 says a run keeps its settings; the field refresh is not described | SWB:1791-1797; SM:294-324 |
| Domain | Changes wait while a job is out | Applied once the window is ready for the next job. | Job sent | Covered | 06:264 | SWB:1746-1770 |
| Continue pipeline | Order on Continue: upload (files) → connect tool → create dataframe | Each with its busy text. | Input ready | Covered | 06:78, 06:149 | SWB:1192-1301 |
| Continue pipeline | Notice **Dataframe created**: "<rows> rows · <cols> columns ready for analysis." | After create_DF. | Success | Covered | 06:161 | SWB:1358-1363 |
| Continue pipeline | Notice **Dataframe not created** + text (Service text, or "The dataframe could not be created from this source. Please check it and try again." / "The dataframe could not be created right now. Please try again in a moment.") | create_DF failed. | Failure | Partial | 19:38-46 list Service refusals; the two fallback texts and the notice title are not described | SWB:1210-1214, 1307-1311, 1364-1371 |
| Continue pipeline | "The dataframe was made under <A>, and the domain is now <B>. Create it again to analyse it under the new one." | Domain changed while the dataframe was being made. | Domain change mid-job | Partial | 06:264 covers the later notice; this one is not quoted | SWB:1315-1318 |
| Continue pipeline | Notice **Some sources could not be read** (15 s) | Partial dataframe. | Some sources failed | Covered | 06:300 | SWB:1320-1328 |
| Demo | Demo Service answers for these routes | `/init_source` (window number), `/connect_to_source` (always "Connection established!"; ClickHouse refuses empty, localhost/169.254 and addresses with "refused"), `/connect_to_tool` (always "Connected!"), `/upload_batch_files` (ok), `/live_batch_files` search (5 fixed HDFS files ignoring keyword/date; 5 ClickHouse tables filtered by name; 3 hybrid results), create_DF (18,400 rows, 8 columns; `demodb.branch_directory` with a date fails). No `has_more`, no `domain_connections`. | `?demo=<role>` | Missing | Demo cannot show: **Load more**, the **Domain / path** switch (one domain only), a tool connection failure (so the Tool integration panel), an HDFS "No files matched…", a source connect failure for HDFS/broker | demoService.js:300-370; demoData.js:61-91 |
| Messages (19) | "Enter the storage address." listed as the message for **Connect** with no address | The window checks first and shows its own text: "Enter the ClickHouse address." (ClickHouse) or "Storage address is required." (HDFS, Use Default off), so the Service text does not appear for this. | Connect with an empty address | CONFLICT | 19:36 says this is what an empty Connect shows; the window shows "Enter the ClickHouse address." / "Storage address is required." instead | SWB:900, 905-914; inputSecurity.js:94-99; AE:139 |
| Glossary | Domain pillar "switched in Configuration ▸ System, or in a Source window" | In a Source window only the Storage page (HDFS with Use Default off, or ClickHouse) can switch it. | — | Partial | 22:29. Not said where in the Source window, or the conditions | ST:209-226 |


# Part B

Written from the code on 2026-12-24 (read-only). Each row is one thing a user can see or do on the Dataframe step and its popups, marked against the manual:
**Covered** (described as it works), **Partial** (mentioned, but a behaviour, option, condition, limit or message is not), **Missing** (not in the manual), **CONFLICT** (the manual says something the code does not do).

Chapters compared: 06-source-window (main), 07-quick-analysis, 17-configuration, 19-messages, 21-reference, 22-glossary. Manual references are written chapter:line (06:183 = 06-source-window.md line 183).

Code abbreviations: DS = src/features/source/components/steps/DataframeStep.jsx; MD = …/components/DataframeMappingDialog.jsx; FD = …/components/DataframeFilterDialog.jsx; DF = …/lib/dataframeFilter.js; DM = …/lib/dataframeMapping.js; SWB = …/components/SourceWindowBody.jsx; WB = …/components/steps/WorkflowBody.jsx; SM = …/lib/sourceModel.js; SC = …/lib/sourceConfig.js; SA = …/lib/sourceAccess.js; UI = …/components/sourceUi.jsx; API = src/services/sourceApi.js; ERR = src/services/apiErrors.js; domainConfigApi = src/services/domainConfigApi.js; inputSecurity = src/utils/inputSecurity.js; US = src/features/tasks/components/UnattendedSwitch.jsx; USL = src/features/tasks/lib/unattendedSeats.js; WC = src/workspace/state/WorkspaceContext.jsx; DEMO = src/dev/demo/demoService.js.

## Summary

| Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- |
| 145 | 52 | 43 | 49 | 1 |

| Part | Rows |
| --- | --- |
| 1. Step frame, permissions and how the step is reached | 9 |
| 2. Making the dataframe (Continue on the input step) | 10 |
| 3. Actions and Dataframe information card | 12 |
| 4. Choosing the action | 8 |
| 5. Source / Target Mapping fields | 7 |
| 6. Link Analysis rule and shortcuts | 6 |
| 7. Map columns (own mapping for one dataframe, B-41) | 22 |
| 8. Filter dialog | 50 |
| 9. Run button (Analyze) and footer on the Dataframe step | 12 |
| 10. Run settings, keep running (stream page imports) | 4 |
| 11. Demo Service (src/dev/demo) for these routes | 5 |

### Five most important gaps (manual)

1. **The live path and batch:query (CONFLICT).** 06:22 says a live run needs only source:connect and analysis:run. The code also asks for batch:query to make the dataframe and to press Analyze (SWB:878, SWB:483). See D1.
2. **Filter messages and behaviour.** 06:215 quotes only "At least one column must be kept." Ten other problem messages are not in the manual: choose a column, column stripped, enter a value, both values, list empty, more than 50 values (split advice), a value too long, not a number or date, mixed kinds, first value larger than the second, stripped plus empty check. Also missing: the live-source preview message, the "In use" lock (it covers only Source / Target Mapping columns), and the order in which the Service applies the filter.
3. **Map columns: conditions, refusals and failure.** Not described: hidden when the dataframe notice shows or when the Service sends no source columns; required marks need config:read; the six refusal messages; how to remove an own mapping (set every field to Not mapped); the kept draft; and that a failed remake loses the dataframe and sends the window back to the input step.
4. **Run button states on the Dataframe step.** Not described: disabled without batch:query or for another domain, with no reason shown; enabled despite the "column mapping has changed" notice; the re-check message "Dataframe filter: …"; "The dataframe is no longer valid…"; "Source session is not ready yet."; the generic footer text.
5. **Defaults and fallbacks.**
   - The default action is Link Analysis, with an automatic fallback when an action is not offered.
   - The rule falls back to the only rule offered. Source and target columns are preselected from the domain defaults.
   - The relationship field is pre-filled with the default, not only shown as a grey placeholder (partly contradicts 06:183).
   - The column and rule lists fall back to the configuration's fetch_columns, rule_names and builtin_rules.
   - Stale picks are cleared without a message.
   - The "Open configuration" and "Rules library" shortcuts also show, greyed, for Mapping. 06:185 says "with Link Analysis".

### Code defects noticed (things that look wrong for a user)

- **D1. Live path refused for want of batch:query.** sourceAccess offers Live / streaming without batch:query (SA:26). Continue on the live Connect step then says "You need batch:query to prepare the dataframe." (SWB:878). Analyze on the Dataframe step is disabled for !canQuery with no reason (SWB:483). Either the path should not be offered, or the check should apply to batch only.
- **D2. Analyze enabled but silent.** After a completed or terminated run, go Back to the Dataframe step and make the action incomplete (clear the rule, or pick Mapping without columns). The Stream step stays reachable because the run is done (SM:548), so canContinueWorkflow is true. Analyze is enabled, no "To continue" chip shows, and startStream returns without a word (SWB:628).
- **D3. Mapping-changed notice does not block Analyze.** The page says "The column mapping has changed … Go back and create it again". Analyze stays enabled (only otherDomainOf disables it, SWB:483), and the Service then refuses with configuration_changed.
- **D4. "Open configuration" shown to accounts without config:read.** The shortcut is always active (DS:219). The workspace then refuses the Configuration window (WC:12-34). This breaks the hide-what-cannot-be-used rule. Its text "Review or change saved source and tool settings" also promises a change that needs config:write.
- **D5. "In use" lock covers Mapping only.** Columns that the Link Analysis rule needs, or that an own mapping fills, can be stripped in Filter with no warning (SWB:1998). The rule may then silently not run.
- **D6. Controls disabled with no reason.**
  - Map columns ▸ "Make it again" when nothing changed (MD:71).
  - Filter ▸ "Add condition" at 20 conditions (FD:183).
  - Filter ▸ "Count rows" with nothing filtered (FD:280).
  - Analyze for !batch:query or another domain (SWB:483; the domain case has the notice, the permission case has nothing).
- **D7. Failed remake loses the dataframe.** If making the dataframe again from Map columns fails for any reason other than a mapping refusal (Service error, network), failDataframe drops the existing dataframe and moves the window back to the input step (SWB:1210-1212). The user loses a dataframe that was fine.
- **D8. Footer text does not match the button.** On the Dataframe step the footer reads "Continue to the next source workflow step." (SWB:448-449) beside a button labelled Analyze, Map network or Store data.
- **D9. Demo Service gaps.**
  - preview_DF_filter answers `rows` while the client reads `kept_rows`, `keptRows` or `filtered_rows` (DEMO:357 vs API:595). In the demo, Count rows always says the Service cannot preview.
  - /domain-config?section=mapping is not handled (it falls through to `ok({})`), so no field is ever marked **required**.
  - Neither of these can be shown in demo screenshots (06:201, 06:189).
- **D10. Minor issues.**
  - The duplicate-column problem shows the column name in capitals ("The column ACCOUNTNO is used for two fields", DM:59), not as the data spells it.
  - The Service's kept_columns figure from the preview is read but never shown (API:599).
  - The 128-character mapping name limit is not checked in the browser (DM:6).


## 1. Step frame, permissions and how the step is reached

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Step rail | Step "Dataframe" · "Prepare columns and action"; header tag "Step 2 of 3" | The second step of every path (Upload/Storage/Broker/Search/Connect → Dataframe → Stream). Header subtitle reads "Dataframe · Prepare columns and action". | Always | Partial | 06:70 says the steps are listed and locked; the step name/value text and "Step 2 of 3" are not described. | SM:10-38; SWB:1936-1941 |
| Step rail | Dataframe step locked until a dataframe exists | Reachable only when the dataframe status is ready; Stream reachable only when the chosen action is complete (canStream) or a run has finished. While a run is starting/going/terminating only Stream is reachable. | dataframeStatus = ready | Partial | 06:70 (lock) and 06:236 (only the stream page while a run goes). Missing: Stream unlocks only once the action's required fields are filled. | SM:540-551 |
| Permissions | Dataframe made on Continue needs `batch:query`: "You need batch:query to prepare the dataframe." (Permission denied notice) | Continue on the input step is refused without batch:query — on **every** path, live too. | No `batch:query` | CONFLICT | 06:22 and SA:7-26 say a live (realtime) path needs only source:connect + analysis:run, and the start page offers it without batch:query. The code then refuses Continue on the live Connect step with "You need batch:query to prepare the dataframe." and keeps Analyze disabled (no reason). See defect D1. | SWB:876-878; SA:19-26 |
| Permissions | Analyze disabled without `batch:query` | The run button on the Dataframe step is disabled when the account lacks batch:query, with no tooltip or "To continue" chip. | No `batch:query` | Missing | Not described; also applies to live runs (see row above). | SWB:481-483 |
| Permissions | Analyze needs `analysis:run`: "You need analysis:run to run the analysis." | Checked when the run is started; the button itself is not disabled for it (paths without analysis:run are not offered at all). | No `analysis:run` | Covered | 06:15-24, 06:297 (generic "You need … to …"). | SWB:639; SA:19 |
| Permissions | Map columns needs `mapping:override` | The Map columns button is not rendered without it. | No `mapping:override` | Covered | 06:191, 21:151 | SWB:1173, 1991; DM:5 |
| Permissions | Required-field marks in Map columns need `config:read` | Without config:read the domain mapping is not asked for, so no field is marked **required** and the list is alphabetical only. | No `config:read` | Missing | 06:194 says required fields are marked and listed first, without the condition. | SWB:1181-1186 |
| Permissions | "Open configuration" shortcut shown to accounts without `config:read` | The button is shown and active; pressing it is refused by the workspace (not-permitted notice) because the Configuration window needs config:read. | No `config:read` | Missing | Not described. Breaks the "hide what cannot be used" rule; see defect D4. | DS:212-226; SWB:377-381; WC:12-34 |
| Header | Session not ready: "Source session is not ready yet." | Shown in the step's alert line when Continue/Analyze is pressed before the window has a session number. | No session id | Missing | Not in 06 troubleshooting or 19. | SWB:641-643, 1216-1218 |

## 2. Making the dataframe (Continue on the input step)

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Busy overlay | "Uploading files…", "Connecting tool…", "Creating dataframe…" (with Cancel) | Branded overlay while the pipeline runs; Cancel aborts the request and cancels a queued create_DF job. | While preparing | Partial | 06:78 names upload, tool connect and dataframe in words; the overlay labels and its Cancel are not described. | SWB:1226, 1250, 1301; SWB:2033 |
| Notice | "Dataframe created": "{rows} rows · {columns} columns ready for analysis." + " With n column(s) mapped by you." | Success notice after create_DF. | Dataframe made | Partial | 06:161 says the notice gives rows and columns; the "mapped by you" sentence is not mentioned. | SWB:1358-1363 |
| Notice | "Some sources could not be read": "<reason> The dataframe holds the others only." (15 s) | Warning when create_DF read only part of the input; names up to 5 failed sources, "; and N more", with a ClickHouse table's reason. | failed_sources in the answer | Covered | 06:300; ClickHouse detail 06:128 | SWB:1320-1328; API:336-351 |
| Notice | "Dataframe not created" + message (error) | The dataframe failed; status goes to failed. If it was made again from the Dataframe step (Map columns), the window goes back to the input step and the earlier dataframe is gone. | create_DF refused / failed | Missing | The notice title and the jump back to the input step are not described. | SWB:1210-1214 |
| Notice | Fallbacks: "The dataframe could not be created from this source. Please check it and try again." / "The dataframe could not be created right now. Please try again in a moment." | Shown when the Service gives no usable reason. | create_DF failed | Missing | Not in 06 or 19. | SWB:1309, 1371 |
| Notice | Coded refusals on create_DF (e.g. "Nothing is selected to make a dataframe from.", "Selected dataframe sources failed. No partial dataframe was saved.", "This domain is inactive…") | Service code → sentence. | Service refusal | Covered | 19:38, 19:41, 19:324 | API:327-333; ERR:135ff |
| Notice | "The dataframe was made under {A}, and the domain is now {B}. Create it again to analyse it under the new one." | The domain changed while create_DF ran; the result is thrown away. | Domain switched during create_DF | Missing | 06:264 covers a domain change after the dataframe is made, not during. | SWB:1315-1317 |
| Validation | "The staged files are no longer available. Select them again." | Staged files lost (e.g. after reload) before upload. | Upload path | Missing | 06:260 says staged files never come back; the message is not quoted. | SWB:1245-1247 |
| Defaults | Picks carried into the new dataframe | On a new dataframe: filter cleared, mapping draft cleared; rule kept if offered, else the active rule if offered, else the only rule, else empty; source/target kept if offered, else the domain's default_source_col/default_target_col if present; relationship filled with the configured default_relationship when empty. | Dataframe made | Partial | 06:183 mentions the active rule and 06:219 the unfiltered start. Missing: "or the only rule", preselected source/target columns from the domain, and that the relationship field is pre-filled (not only a grey placeholder). | SWB:1338-1357; SC:136-144 |
| Defaults | Realtime broker dataframe: Total rows = "Live" | — | Live, broker | Covered | 06:169 | SWB:1330 |

## 3. Actions and Dataframe information card

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Card | Heading "Actions and Dataframe information" | Top card of the step. | Always | Covered | 06:161 | DS:87 |
| Card | Pill "Dataframe ready · {storage or source}" | Names the dataframe's storage/source when the Service gave one. | Ready | Covered | 06:167 | DS:90-93 |
| Card | Pill "Waiting for dataframe creation" (clock icon) | Shown while no ready dataframe (e.g. while Map columns makes it again). | Not ready | Missing | Not described. | DS:92 |
| Metrics | "Source mode": "Batch input" / "Real-time input" | — | Always | Covered | 06:168 | DS:121-122; SM:163-166 |
| Metrics | "Total rows" ("—" before ready; "Live" for live) | — | Always | Covered | 06:169 | DS:126 |
| Metrics | "Total columns" ("—" before ready) | — | Always | Covered | 06:170 | DS:130 |
| Metrics | "Tool" (Neo4j icon when neo4j; falls back to configured tool) | — | Always | Covered | 06:171 | DS:133-134 |
| Note | "Fields this data does not have: A, B, … and N more. Rules that need them may not run." | Lists up to 8 missing fields, the rest as "and N more"; the full list is the tooltip. | Ready and Service sent missing_fields | Partial | 06:172. Missing: the 8-name cut and the full list in the tooltip. | DS:137-141 |
| Note | "Own column mapping: a → B, …. Everything made from this dataframe says so." | Shown when this dataframe was made with an own mapping. | Ready and ownMapping | Covered | 06:173 | DS:142-144 |
| Note | Dataframe notice (domain): "This dataframe was made under {A}; the session is on {B}. Switch back to analyse it, or go back and create it again." | Shown in the step's alert line; Analyze is disabled. | Ready dataframe of another domain | Covered | 06:264, 06:293 | SWB:425-429; WB:111 |
| Note | Dataframe notice (mapping): "The column mapping has changed since this dataframe was made. Go back and create it again to use the new one." | Shown in the alert line when the session's column_mapping differs from the one the dataframe was made with (or the Service reported column_mapping changed). Analyze stays **enabled**. | Mapping changed | Partial | 06:264, 06:294 cover the notice. Missing: Analyze is not blocked; the Service then refuses with 19:46. See defect D3. | SWB:430, 483, 767 |
| Note | Service refusals at Analyze: "The dataframe was made under … Switch back to it, or create the dataframe again." / "The domain’s column mapping has changed since the dataframe was made. Create the dataframe again." | configuration_changed from the stream start. | Service refusal | Covered | 19:45, 19:46 | ERR:242-248; SWB:763-768 |

## 4. Choosing the action

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Action | Group "Dataframe action" with "Store data", "Source / Target Mapping", "Link Analysis" (aria-pressed) | Three toggle buttons; the chosen one is highlighted. | Always | Covered | 06:177-181 | DS:156-172 |
| Action | Default action "Link Analysis"; unavailable choice falls back | A new window starts on Link Analysis. If the chosen action is not offered, the first offered one is chosen (Link Analysis preferred). | Always | Missing | The default and the automatic fallback are not described. | SM:220, 251; DS:58-71 |
| Action | Greyed action with tooltip "Not offered for this dataframe" | The Service's create_DF answer lists the actions; others are disabled. With no list, all three are offered. | Service actions list | Partial | 06:183 says greyed = not offered; the tooltip text and the "no list = all offered" rule are missing. | DS:24-29, 164-165 |
| Action | Description panel (i): Store data — "Stores the prepared dataframe in the selected tool without creating relationships." / "Use this when the dataframe only needs to be persisted for later analysis." | Text under the info mark for the chosen action. | Store data | Covered | 06:179 (same meaning) | DS:37-40 |
| Action | Description: Source / Target Mapping — "Maps columns from your source to target and selects the relationship label used to create graph relationships." / "This step uses the selected source and target columns along with the provided label." | — | Mapping | Covered | 06:180 | DS:41-44 |
| Action | Description: Link Analysis — "Applies a saved rule to the dataframe so analysis flags can create relationships." / "Use this when rule results should become graph-ready links." | — | Link Analysis | Covered | 06:181 | DS:45-48 |
| Action | Description fallback "Please select a dataframe action to continue." / "Required fields will appear below based on the selected action." | Only if no action is set (normally auto-selected). | No action | Missing | Not described (rare). | DS:50-53 |
| Action | Action names sent to the Service ("Source / Target Mapping" → "Source / Target Relationship") | UI label vs backend value. | — | Covered | Not user-visible except in the log ("Action: …"); no manual text needed. | SM:74-78 |

## 5. Source / Target Mapping fields

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Mapping | "Source column" select, placeholder option "Select source", required badge | Columns of the dataframe; the column chosen as target is disabled. | Mapping | Covered | 06:180 | DS:177-182 |
| Mapping | "Target column" select, "Select target", required badge | The column chosen as source is disabled. Badge shows filled only when different from source. | Mapping | Covered | 06:180 | DS:183-188 |
| Mapping | Column list falls back to the configuration's fetch columns | When the Service gives no column names, the source/target lists show the domain/own fetch_columns instead. | No columns in create_DF | Missing | Not described (17:169 says fetch columns are what a search reads). | DS:20; SC:143 |
| Mapping | Stale column picks cleared | A source/target column (or rule) no longer offered by this dataframe is cleared without a message. | Ready | Missing | Not described. | DS:60-71 |
| Mapping | "Relationship label" input, optional "?" tooltip "Optional: left empty, the default is used.", placeholder = configured default or "HAS_RELATIONSHIP", max 80 | Typed text is normalised as you type: upper-cased; @ . - become _; other unsafe characters removed. | Mapping | Partial | 06:183, 06:275 give the rules and limit. Missing: the optional tooltip text and that lower case/dots/hyphens are converted as you type. | DS:189-198; UI:232-241; inputSecurity:31-33 |
| Mapping | "The relationship must start with a letter and use letters, digits or underscores." | Shown at Analyze when the label (or default) does not match ^[A-Z][A-Z0-9_]*$. | Mapping | Covered | 06:296 | SWB:658-661 |
| Mapping | Blockers "Select a source column", "Select a target column", "Pick different source and target columns" | "To continue" chips in the footer and the button tooltip "To continue: …". | Mapping incomplete | Partial | 06:292 gives the "To continue" pattern with the rule example; these three texts are not listed. | SM:489-497; SWB:438-439, 2044-2071 |

## 6. Link Analysis rule and shortcuts

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Rule | "Rule to apply" select, "Select analysis rule", required badge | Rules offered by the Service for this dataframe; else the configuration's active_rule + rule_names; else builtin_rules. | Link Analysis | Partial | 06:181, 06:183. Missing: where the list comes from when the Service gives none. | DS:21-23, 202-211; SC:137-139 |
| Rule | Blocker "Select a rule to apply" | Footer chip and tooltip. | No rule | Covered | 06:292 | SM:498 |
| Rule | Service refusal "The rule “{rule}” is not available for this data. Choose another." (without a rule name: "The rule is not available for this data.") | rule_not_available at start. | Service refusal | Covered | 19:42 quotes the named form; the unnamed fallback is not quoted (minor). | ERR:161, 230-233 |
| Shortcuts | Group "Review before analysis": "Open configuration" — "Last check before analysis. Review or change saved source and tool settings." | Opens the Configuration window titled "Source defaults". | Shown for Link Analysis and Mapping; hidden for Store data | Partial | 06:185 says the shortcuts sit below the rule "with Link Analysis". Missing: they are also shown (greyed) for Mapping; the window opens as "Source defaults"; config:read needed. | DS:212-226; SWB:377-381 |
| Shortcuts | "Rules library" — "Browse, create or edit the analysis rules available to this dataframe." | Opens the Libraries window on its Rules tab, titled "Rules library". | As above | Covered | 06:185 | DS:227-234; SWB:391-396 |
| Shortcuts | Greyed with tooltip "Not used by Source / Target Mapping" | Both shortcuts disabled for Mapping. | Mapping | Missing | Not described. | DS:78-79, 217-219 |

## 7. Map columns (own mapping for one dataframe, B-41)

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Map columns | Button "Map columns" (badge with count), aria "Map columns" / "Map columns (n mapped)" | In the card header beside Filter. | mapping:override, batch, ready, no run going, no dataframe notice, Service sent source_columns | Partial | 06:191. Missing conditions: hidden when the dataframe notice shows (other domain or changed mapping) and when the Service sends no source column list. | DS:98-104; SWB:1171-1174 |
| Map columns | Tooltip "Say which columns hold the fields this data does not have, for this dataframe only" / "Mapped for this dataframe: a → B, …" | — | Shown | Missing | Tooltip texts not described. | DS:99 |
| Map columns | Dialog title "Map columns", subtitle "For this dataframe only · {Domain}" | Modal; ✕ "Close (Esc)", Esc and a click outside cancel (picks are kept as a draft). | Open | Partial | 06:189-195 describe the steps; closing behaviour and the kept draft are missing. | MD:41-48 |
| Map columns | Intro "Say which column of the data holds a field it does not have under its own name. Everything made from this dataframe will say so." | — | Open | Covered | 06:191, 06:173 | MD:52 |
| Map columns | "Loading the domain’s fields…" | While the domain's required fields are fetched. | config:read | Missing | Not described. | MD:53 |
| Map columns | List "Fields the data does not have": each field, "required" mark, select "Column for {field}" with "Not mapped" | Required fields first, then A–Z. Includes fields the current own mapping fills (so they can be unmapped). | Open | Partial | 06:194. Missing: fields already mapped are listed too, and choosing "Not mapped" on all then Make it again removes the own mapping. | MD:29-30, 54-64; DM:53 |
| Map columns | Column already used for another field is disabled in the other lists | A column can fill one field only. | Open | Covered | 06:197 | MD:34, 60 |
| Map columns | Empty: "The data has every field the domain’s rules read." | — | No missing fields | Missing | Not described. | MD:65 |
| Map columns | Problem "The column {NAME} is used for two fields. A column can fill one field only." | Shown when two fields get the same column (case-insensitive); the name is shown in capitals. | Duplicate pick | Partial | 06:197 states the rule; message not quoted. | DM:56-60; MD:66 |
| Map columns | Problem "At most 50 columns." | — | > 50 picks | Partial | 06:197, 06:277, 21:36 give the limit; message not quoted. | DM:6, 60 |
| Map columns | Name limit 128 characters | Not checked in the browser; the Service refuses with invalid_field. | — | Partial | 21:36 states it; 06 does not. | DM:6, 43 |
| Map columns | Footer hint "The dataframe is made again with N mapped; its filter is cleared." / "…, without a mapping; its filter is cleared." | — | Open | Covered | 06:195 | MD:69 |
| Map columns | "Make it again" (primary), disabled when there is a problem or nothing changed | No reason is shown when it is disabled because nothing changed. | Open | Partial | 06:195. Missing: disabled when unchanged. See defect D6. | MD:33, 71 |
| Map columns | "Cancel" | Closes; picks kept as draft until a new dataframe. | Open | Missing | Draft behaviour not described. | MD:70; SWB:2026-2030; SM:472 |
| Map columns | Refusal "Not a column of this data: …." | unknown_source; dialog reopens with the message, dataframe kept. | Service refusal | Missing | Refusal messages not in 06 or 19. | DM:35-44; SWB:1202-1208 |
| Map columns | Refusal "Not a field of the domain: …." | unknown_target | Service refusal | Missing | — | DM:39 |
| Map columns | Refusal "The data has this field already: …. A mapping may only fill a field that is missing." | target_present | Service refusal | Partial | 06:197 states the rule; message not quoted. | DM:40 |
| Map columns | Refusal "Two columns were given for the same field: …." | duplicate_target | Service refusal | Missing | — | DM:41 |
| Map columns | Refusal "Your account may not map columns for a dataframe (mapping:override)." | Permission refusal from the Service. | Service refusal | Missing | — | DM:42 |
| Map columns | Refusal "The mapping was not accepted: at most 50 columns, names of at most 128 characters." | invalid_field dataframe_mapping | Service refusal | Partial | Limits in 21:36; message not quoted. | DM:43 |
| Map columns | Any other failure while making it again | The dataframe is lost and the window returns to the input step with "Dataframe not created". | create_DF fails | Missing | Not described; see defect D7. | SWB:1202-1214 |
| Map columns | Not shown while the busy overlay is up | Dialog hidden while "Creating dataframe…" runs. | Busy | Covered | Implicit; no manual text needed. | SWB:2013 |

## 8. Filter dialog

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Filter | Button "Filter" with count badge; aria "Filter dataframe" / "Filter dataframe (n applied)" | Count = stripped columns + row conditions + empty-value columns + trim + duplicates. | Ready | Covered | 06:203 | DS:105-116; DF:195-198 |
| Filter | Tooltips "Filter the dataframe before ingestion and analysis" / "Filtered: {summary}" (e.g. "3 columns stripped · 2 row conditions (remove matching) · clean-up") | — | Ready | Missing | Tooltip texts not described. | DS:110; DF:202-209 |
| Filter | Disabled, tooltip "The Service gave no column names for this dataframe" | No filter without column names. | Ready, no columns | Missing | Not described. | DS:108-110 |
| Filter | Filter also offered on live dataframes | Applied to each batch of a live run. | Realtime | Missing | 06 does not say the filter works on live data. | API:587; DS:105 |
| Filter | Dialog "Filter dataframe" / "Before ingestion and analysis"; ✕ "Close (Esc)"; Esc and click outside cancel and discard edits | — | Open | Partial | 06:201-217 describe the content; close/discard behaviour missing. | FD:107-115, 30-36 |
| Filter | Tabs "Columns" (badge kept/total), "Rows" (badge count), "Clean-up" (badge count); ← → switch tabs | — | Open | Partial | 06:205-211 list the tabs; badges and arrow keys missing. | FD:90-101, 117-134 |
| Columns tab | Search "Find a column", placeholder "Find among N columns…", max 120 | Narrows the list. | Columns tab | Covered | 06:209 | FD:140-148 |
| Columns tab | "Keep all" / "Strip all" | Act on the listed columns; Strip all skips columns in use. | Columns tab | Covered | 06:209 | FD:53-54, 149-150 |
| Columns tab | List "Columns to keep": checkbox per column; "In use" tag, tooltip "Used by the chosen action", locked | Only the Source / Target Mapping columns count as in use. Columns a Link Analysis rule needs, or own-mapped columns, can be stripped without warning. | Columns tab | Partial | 06:209 says "a column the chosen action uses" — true only for Mapping. See defect D5. | FD:152-165; SWB:1998 |
| Columns tab | "No column matches." | — | Search with no match | Missing | — | FD:166 |
| Columns tab | Note "Untick a column to strip it: it is not ingested or analysed." | — | Columns tab | Covered | 06:209 | FD:168 |
| Rows tab | Selects "Rows that match": "Remove rows that match" / "Keep only rows that match"; "Match": "all conditions" / "any condition" | — | Rows tab | Covered | 06:210 | FD:175-182 |
| Rows tab | "Add condition" | Adds a line set to the first kept column and "is". Disabled at 20 conditions or with no columns, with no reason shown. | Rows tab | Partial | 06:210, 06:215 (20). Missing: the starting column/operator and that the button simply greys at 20. | FD:62-65, 183-185 |
| Rows tab | Condition line: join word "Where" / "and" / "or"; "Condition n column" select with "Column…" (stripped columns disabled); "Condition n operator" | — | Rows tab | Partial | 06:210. Missing: stripped columns cannot be chosen; join words. | FD:189-201 |
| Rows tab | Operators: is, is not, contains, does not contain, starts with, ends with, is one of, is none of, >, ≥, <, ≤, is between, is empty, is not empty | — | Rows tab | Covered | 06:213 | DF:13-29 |
| Rows tab | Value field "Condition n value", placeholders "value" / "number or YYYY-MM-DD" / 'a, b, "1,000"'; second value "Condition n second value", placeholder "and" | None for is empty / is not empty. | Rows tab | Partial | 06:213-215. Placeholders not described. | FD:202-236 |
| Rows tab | Limits: value 200 characters; list text 12,000 characters; 50 values | Inputs stop at the limit; extra list values are refused, not cut. | Rows tab | Partial | 06:215, 06:276, 21:35 give 200 and 50; the 12,000-character list cap is missing. | DF:10; FD:208, 233 |
| Rows tab | Paste into a list: lines, tabs or semicolons become values; values holding commas are quoted for you | — | is one of / is none of | Partial | 06:215 says each line becomes one value; tabs/semicolons and the automatic quoting are missing. | FD:211-223 |
| Rows tab | Numbers and dates: thousands commas ignored ("1,000"), dates YYYY-MM-DD with optional " HH:MM[:SS]"; impossible dates refused | — | Ordered operators | Partial | 06:213 gives YYYY-MM-DD only. | DF:53-64 |
| Rows tab | "Remove condition n" (×, tooltip "Remove") | — | Rows tab | Missing | — | FD:237 |
| Rows tab | Empty: "No condition: every row is kept. Add one to remove or keep rows by their values." | — | No conditions | Missing | — | FD:242 |
| Rows tab | Note "Text compares without regard to case; > ≥ < ≤ and between take numbers or dates (YYYY-MM-DD). A list takes up to 50 values, separated by commas; put a value holding a comma in quotes." | — | Rows tab | Covered | 06:213, 06:215 | FD:243 |
| Clean-up tab | "Trim spaces around values", "Remove duplicate rows" | Duplicates = all kept columns alike. | Clean-up tab | Partial | 06:211. Missing: "all kept columns alike". | FD:249-258; DF:163 |
| Clean-up tab | "Remove rows with an empty value in" + column checkboxes | Stripped columns are not listed. | Clean-up tab | Partial | 06:211. Missing: stripped columns are left out. | FD:259-269 |
| Summary | "{kept} of {total} columns"; "Rows {N}" + " (fewer after filtering)"; after a count "Rows {kept} of {total}" | — | Open | Partial | 06:217 says the summary gives columns kept and rows; the "(fewer after filtering)" wording and the kept-of-total after a count are missing. | FD:102-104, 275-278 |
| Summary | Plain-language lines, e.g. "Strip 2 columns: A, B.", "Remove the rows where X is "1" AND …", "Remove the rows with an empty X.", "Trim spaces around every value.", "Remove duplicate rows (all kept columns alike)." | — | Filter active | Covered | 06:217 ("the filter in plain words") | DF:152-165; FD:285-286 |
| Summary | "Nothing is filtered: the whole dataframe is ingested." | — | No filter | Missing | — | FD:287 |
| Summary | "Count rows" / "Counting…" | Asks the Service (preview_DF_filter). Disabled with nothing to filter, with a problem, or while counting — no reason shown. A result is dropped as soon as the filter changes. | Open | Partial | 06:217. Missing: when it is disabled, and that the count is for the filter as it was. | FD:74-82, 279-283 |
| Summary | "The Service cannot preview this filter; it is applied when the stream starts." | Preview unavailable, route missing (404/405/501), or no kept-rows figure in the answer. | Count rows | Covered | 06:299 | API:574, 596-602; FD:288-290 |
| Summary | "A live (broker or API) source cannot be previewed; the filter is applied to each batch." | preview_not_available with a "live" detail. | Count rows, live | Missing | Not in 06:299 or 19. | API:585-587 |
| Summary | "The preview failed." / Service refusal text | Request error. | Count rows | Missing | — | FD:79; API:603 |
| Summary | Kept-columns figure from the preview | The Service's kept_columns is read but never shown; the column count is the browser's own. | — | Missing | Not described (minor). | API:599; FD:277 |
| Footer | Hint "Applied by the Service when the stream starts; the source data itself is not changed." | — | No problems | Covered | 06:203 | FD:295 |
| Footer | First problem shown in the hint (alert); "Apply filter" disabled while any problem | Only the first problem is shown. | Problems | Partial | 06:215 quotes only "At least one column must be kept."; the other messages are listed below. | FD:294-299 |
| Problem | "At least one column must be kept." | — | All stripped | Covered | 06:215 | DF:105 |
| Problem | "\"{col}\" is used by the chosen action and cannot be stripped." | — | Mapping column stripped | Partial | 06:209 states the rule; message not quoted. | DF:106-108 |
| Problem | "Condition n: choose a column." | — | — | Missing | — | DF:112-114 |
| Problem | "Condition n: \"{col}\" is stripped; keep it or remove the condition." | — | — | Missing | — | DF:116 |
| Problem | "Condition n: enter a value." / "Condition n: enter both values." | — | — | Missing | — | DF:117-118 |
| Problem | "Condition n: enter one or more values, separated by commas." | — | — | Missing | — | DF:121 |
| Problem | "Condition n: {N} values; at most 50 can be sent. Split them over several conditions (match any)." | — | > 50 values | Partial | Limit at 06:215; the advice to split is missing. | DF:122 |
| Problem | "Condition n: a value is longer than 200 characters." | — | — | Partial | Limit at 06:215; message missing. | DF:123 |
| Problem | "Condition n: \"{v}\" is not a number or a date (YYYY-MM-DD)." | — | Ordered operators | Partial | 06:213 states the rule; message missing. | DF:125-126 |
| Problem | "Condition n: both values must be numbers, or both dates." | — | is between | Missing | — | DF:130 |
| Problem | "Condition n: the first value is larger than the second, so no row can match." | — | is between | Missing | — | DF:131 |
| Problem | "\"{col}\" is stripped; it cannot also be checked for empty values." | — | — | Missing | — | DF:134-136 |
| Footer | "Clear all" (disabled when nothing is set), "Cancel", "Apply filter" | Apply with nothing set removes the filter. | Open | Covered | 06:217 | FD:297-299, 84-88 |
| Filter | Order the Service applies it: trim → strip columns → drop empty → row conditions → duplicates | Matters for trim + "is empty" and duplicates. | — | Missing | Not described. | DF:211-213 |
| Filter | Filter belongs to its dataframe; cleared on a new dataframe and by Map columns | — | — | Covered | 06:219, 06:195 | SWB:1343-1344; SM:471 |
| Filter | Re-checked at Analyze: "Dataframe filter: {problem}" | E.g. after the mapping columns were changed to a stripped column. | Analyze | Missing | Not described. | SWB:664-672 |

## 9. Run button (Analyze) and footer on the Dataframe step

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Footer | Run button label "Analyze" / "Map network" / "Store data" | Named after the action. | Dataframe step | Covered | 06:223 | SWB:451-456, 474-478 |
| Footer | Run button shows the busy label (e.g. "Creating dataframe…") while preparing | — | Preparing | Missing | — | SWB:474-475 |
| Footer | Disabled while preparing | — | Preparing | Covered | Implicit | SWB:481 |
| Footer | Disabled until the action is complete, with chips "To continue …" and tooltip "To continue: …" | Store data: always complete; Mapping: two different columns; Link Analysis: a rule. | Action incomplete | Covered | 06:292 | SWB:435-439, 2044-2071; SM:478-499 |
| Footer | Disabled for a dataframe of another domain (no chip; the notice explains) | — | Other domain | Partial | 06:264 says switch back or make again; that the button is disabled is not stated. | SWB:483 |
| Footer | Enabled but does nothing after a finished run | After a completed/terminated run, Back to the dataframe and make the action incomplete (e.g. clear the rule): the Stream step stays reachable, so Analyze is enabled with no "To continue" chip, and pressing it does nothing. | Run finished, action incomplete | Missing | Defect D2. | SM:548; SWB:435-438, 628 |
| Footer | Footer text on the Dataframe step: "Continue to the next source workflow step." | Shown beside the Analyze button (generic text). | Dataframe step | Missing | Not described; wording does not match the run button. Defect D8. | SWB:440-450, 484-498 |
| Footer | "Back" | Returns to the input step (disabled while preparing). | Dataframe step | Partial | 06:233 describes Back on the stream page only. | SWB:2056, 867-874 |
| Run start | "The dataframe is no longer valid (its input changed). Create it again first." | Shown if the dataframe went stale between render and click. | Analyze | Missing | — | SWB:631-634 |
| Run start | Log at start: "Session {id}: {Analyze} requested.", "Input: …", "Action: …" (e.g. 'Link Analysis with rule "X"', "Source / Target Mapping A -> B [REL]"), "Rule: …", "Filter: …" | Written to the stream log; the task records what was sent. | Run start | Covered | 06:227 | SWB:690-694, 528-534 |
| Run start | "Connect Neo4j successfully for session {id} before starting realtime." (notice "Realtime stream blocked") | — | Live, tool not connected | Covered | 06:236, 06:295 | SWB:648-653 |
| Run start | "An analysis of this Source window is going. Wait for it, or terminate it first." | run_in_progress | Service refusal | Covered | 06:298 | ERR:142 |

## 10. Run settings, keep running (stream page imports)

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Run settings | Runs made with an own column mapping or own columns are marked | Tasks: "Own settings" filter, "Run settings" tile; graph flag; exports carry a "Run settings" column. | Own mapping / own columns | Covered | 06:242, 06:173, 17:173 | taskFormat:12-13; TasksWindowBody:389; tableExport:23-26 |
| Run settings | Own columns (Configuration ▸ Own columns) feed the dataframe's fetch columns | When columns_origins says override, the account's list is used for the column fallback and searches. | columns:override | Partial | 17:165-173 describes own columns; 06 does not say they shape the dataframe step's column lists. | SC:66-71, 143 |
| Keep running | "Keep running while I’m away" switch with hint "Off: it stops about 2 minutes after your last browser is gone. {a} of {t} seats free." | On the stream page below the log. | Run going | Covered | 06:240 | US:44-55 |
| Keep running | Blockers: "Only a batch run can keep going without you.", "Available once the Service has accepted the run.", "Available once the run has started.", "You can keep one run going, and task #n is it.", "Checking the Service for a free seat…", "No seats are offered now…", "The Service does not offer this yet.", "No seat is free now: running work comes first. Try again later." | Switch disabled with the reason as hint. | Seat not available | Partial | 06:240 points to Tasks; these hints are not quoted in 06 (check the Tasks chapter). | USL:67-81 |

## 11. Demo Service (src/dev/demo) for these routes

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Demo | create_DF answer | 8 columns, 18,400 rows, 4 rules, all 3 actions, missing_fields BENBANKCODE/CHANNEL, source_columns = columns, empty dataframe_mapping. Map columns and the missing-fields note can be shown. | ?demo=… | Covered | Good for 06:163, 06:189 screenshots. | DEMO:319-328 |
| Demo | preview_DF_filter answers `{ rows: 6120, total_rows: 18400 }` | The browser reads kept_rows / keptRows / filtered_rows, so in the demo **Count rows always says "The Service cannot preview this filter…"**. | ?demo=… | Missing | Demo/route mismatch; the 06:201 screenshot cannot show a count. Defect D9. | DEMO:357; API:594-597 |
| Demo | GET /domain-config?section=mapping not handled (falls through to `ok({})`) | No required fields come back, so Map columns in the demo never shows a **required** mark. | ?demo=… | Missing | 06:194 screenshot cannot show "required". Defect D9. | DEMO:376; domainConfigApi:82-93 |
| Demo | No refusal paths for dataframe_mapping, preview refusals or configuration_changed | Those messages cannot be shown from the demo. | ?demo=… | Missing | — | DEMO:308-360 |
| Demo | stream answer `{ task_id, log_file }` | Run starts in the demo. | ?demo=… | Covered | — | DEMO:358 |


# Part C

Written from the code on 2026-12-24, read-only. Each row is one thing a user can see or do, marked against the manual:
**Covered** (described as it works), **Partial** (mentioned, but a behaviour, option, condition, limit or message is missing), **Missing** (not in the manual), **CONFLICT** (the manual says something the code does not do).

Chapters compared: 06-source-window (main), 11-tasks, 02-windows, 19-messages, 21-reference, 03-shortcuts, 22-glossary (and 04-lock-and-sign-out where the sign-out rows point to it). Manual lines are given as `06:NN`.

Code abbreviations: SWB = src/features/source/components/SourceWindowBody.jsx · SS = src/features/source/components/steps/StreamStep.jsx · SGL = src/features/source/components/SourceGraphLink.jsx · SUI = src/features/source/components/sourceUi.jsx · SL = src/features/source/lib/streamLogs.js · BGS = src/features/source/lib/backgroundStreams.js · AS = src/features/source/lib/activeStreams.js · SR = src/features/source/lib/sourceRuntime.js · SF = src/features/source/lib/sourceFrame.js · ACC = src/features/source/lib/sourceAccess.js · WF = src/workspace/components/WorkspaceFrame.jsx · CAD = src/workspace/components/CloseAnalysisDialog.jsx · SBC = src/workspace/components/SaveBeforeCloseDialog.jsx · WHB = src/workspace/components/WindowHelpButton.jsx · WC = src/workspace/state/WorkspaceContext.jsx · WR = src/workspace/state/workspaceReducer.js · WCP = src/workspace/lib/workspaceCopy.js · SA = src/workspace/lib/sourceAttach.js · SWS = src/workspace/hooks/useSourceWindowSweep.js · US = src/features/tasks/components/UnattendedSwitch.jsx · SEATS = src/features/tasks/lib/unattendedSeats.js · TR = src/features/tasks/lib/taskRegistry.js · GLF = src/features/graph/lib/graphLinkFlow.js · API = src/services/sourceApi.js · LL = src/shared/logs/LogLines.jsx · DEMO = src/dev/demo/demoService.js. Other files are named in full under src/ (paths relative to their folder where obvious).

Note: rowProgress.js and sourceRuntime.js produce no text in the Source window itself. Row counts appear in Tasks (11:61, 11:102: TasksWindowBody.jsx:749-751); sourceRuntime keeps passwords, files and jobs per window and drops them on close or sign-out, which the manual covers for passwords at 06:155 and 06:260.

## Summary

| Part | Rows | Covered | Partial | Missing | Conflicts |
| --- | --- | --- | --- | --- | --- |
| C1. Opening a window, sessions, window numbers, limits | 21 | 8 | 7 | 6 | 0 |
| C2. Header, title, Help button, frame | 10 | 4 | 1 | 5 | 0 |
| C3. Starting a run | 21 | 8 | 2 | 11 | 0 |
| C4. The stream page: heading, status, log, footer | 31 | 6 | 5 | 20 | 0 |
| C5. Terminate, Restart, keep running while away | 29 | 11 | 6 | 12 | 0 |
| C6. Watching the graph as it is built (Link to Graph Window) | 7 | 1 | 3 | 3 | 0 |
| C7. Closing the window | 17 | 8 | 4 | 4 | 1 |
| C8. Reload and restore | 11 | 6 | 3 | 2 | 0 |
| C9. Permissions in the run and the window (what each account sees) | 10 | 5 | 2 | 3 | 0 |
| C10. Demo Service (src/dev/demo/) for these routes | 6 | 3 | 1 | 2 | 0 |
| **Total** | **163** | **60** | **34** | **68** | **1** |

### The five most important gaps

1. **What happens on the stream page is barely described.** None of the 7 footer texts, the **Streaming** heading, the **Stream** state pill, the empty log text, the completion lines, or the **Run failed** / **Run stopped** / **Streaming could not start** notices with their messages are in 06 or 19 (C3, C4).
2. **Terminate outcomes are missing.** The manual does not say that there is no confirmation, that linked Graph windows unlink, what **Stream terminated** and **Stream state** say, or that "Terminating…" shows while it ends (C5).
3. **Closing a window with a finished, unsaved run (06:258, CONFLICT).** 06 says the window closes at once. In the code, **Save this run first?** is asked (it is only in 02:136). 06 also leaves out what happens to linked Graph windows and the background notices (C7).
4. **Keep running while I'm away: half the switch's lines are not in the manual.** "Available once the Service has accepted the run.", "Checking the Service for a free seat…", "The Service does not offer this yet.", "Asking the Service…", the three error texts, and that the switch can be turned off. 19:296 quotes a different wording than the switch shows (C5).
5. **Link to Graph Window, permissions and states.** The button is hidden without `graph:link` or `graph:create`. The tooltips "Run an analysis first to link its graph" and "This run’s graph can no longer be linked from here: open it from Tasks" are not described, and neither is the fact that the button still works after the run completed (C6). Also not described: what accounts without `source:disconnect` or `evidence:create` see (C9).

### Code defects noticed (things that look wrong for a user)

- **Run button disabled with no reason on the stream page.** After a failed or cancelled start, or without `analysis:run`, or with a dataframe that is gone or of another domain, the button is disabled with no tooltip. The *To continue* hint needs a next step, and the stream page has none (SWB:438-439, 481-483).
- **Terminate is shown but disabled, with no reason, for an account without `analysis:run`.** The owner's rule is to hide it (SWB:2052). Restart says why in the same case.
- **Terminate that the Service did not confirm still shows "terminated".** The window, the task and the status all read terminated, and the only sign is a warning notice titled **Stream state**. The run may still be going on the Service (SWB:833-842).
- **Terminate has no confirmation.** One click stops a run. Closing the window, by contrast, asks first (SWB:2052).
- **The "Starting…" tooltip on Link to Graph Window is misleading while a job is queued.** It says "the graph can be linked in a moment" even when the job may wait for minutes. Tasks says "Available once the analysis has started on the Service." for the same state (GLF:36-41, SGL:37-40).
- **The log silently drops lines beyond 5,000** (SL:13, 38). The note "Showing the last 2,000 of N lines. Download the log for all of them." (LL:32) promises a full download that a long run no longer has.
- **The keep-running switch is shown on live runs where it can never be turned on** ("Only a batch run can keep going without you."). That goes against the hide-what-cannot-be-used rule (SEATS:69, US:34).
- **A window restored with a live run looks idle.** It opens on the dataframe step with the run button active, no live log and no Terminate. Closing it asks nothing, because no active stream is known in this page. To check with the Service: the start is refused (`run_in_progress`), and what `/close_source_window` does to the live run (SA:31-57, WF:524-535).
- **Silent failures.** A failed `/close_source_window` is only logged (WF:417-420). An attach refusal other than `source_session_closed` opens a new window without saying so (WF:773-777). A stream accepted after it was already terminated is closed again without a word (SWB:753-762).
- **Closing without `evidence:create` loses a finished run's graph without a question.** The save prompt needs the right, and nothing warns the user instead (WF:531).
- **Demo Service: wrong seat answer shape.** `/api/v1/unattended-seats` answers `{results:{available,total}}`, but the client reads `seats.total/available`, so the switch always says "The Service does not offer this yet.". There is also no route for POST `/tasks/<id>/unattended` (DEMO:235, SEATS:34-45).
- **Demo Service: a stream never progresses.** There are no socket log lines and no task_updated, so the run stays "Live streaming…" and queued for ever. Completion, the Cold/green state, the keep-running switch and the graph link cannot be shown with demo data (DEMO:358, 379-398). `/session/<main>/status` holds no source_sessions, so the restore note has no details (DEMO:185).


## C1. Opening a window, sessions, window numbers, limits

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Launcher | **Source** launcher button | Opens a new Source window (asks the Service for a new source session first). | Shown only with `source:create` and at least one path the account can finish (`source:connect` + `analysis:run`, plus `batch:query`/`batch:upload` for batch inputs) | Covered | 06:15, 06:24 | launcherItems.js:8-13; ACC:44 |
| Launcher | Source button greyed while a window is being opened | Disabled while the `/init_source` request is out, no tooltip change | Opening in flight | Missing | Not described (no reason shown either) | WF:1031 |
| Launcher | Notice **Permission denied**: "You need … to use source windows." | Clicked without the permission (normally hidden) | No `source:create` | Partial | 06:297 covers *You need … to …* generically; this wording is not quoted | WF:952-954 |
| Opening | Banner "Session is not ready yet." | Launcher pressed before the main session or token exists | No main session yet | Missing | Not in 06 or 19 (19:23 has a different text, *Session is still initializing…*) | WF:958-960, 1146-1149 |
| Opening | Banner "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." | `/init_source` answered 403 | 403 from the Service | Missing | Not in 06/19 | WF:986-987 |
| Opening | Banner "Source window could not be initialized." (or the Service's own message, e.g. "The Service opened no Source session.", "Main session is not initialized.") | Any other failure to open a session | Service error | Missing | Not in 06/19 | WF:988; API:36, 47 |
| Opening | Silent retry when the number is still in use (`session_id_in_use`, up to 5 tries); then *That window number is still in use on the Service. Try again.* | The Service is still cleaning up a number | Service refusal | Partial | 19:32 has the message; the automatic retries (5) are not said | openSourceSession.js:4-16; apiErrors.js:143 |
| Window title | Title **Source <window number>_<main session>** (e.g. "Source 1_700100") | Window is named after the source session id the Service gave | — | Covered | 06:28; 02:23 | WR:49-52 |
| Window number | The Service chooses the number (one never used in that main session) | New windows send no number | — | Covered | 06:28 | API:29-50 |
| Session chip | **Session** chip with the session id, or **Pending** while none | Under the header title | — | Partial | 06:28 describes the chip; **Pending** is not mentioned | SUI:273-281 |
| Session chip | **Copy window ID** button (tooltip "Copy window ID") | Copies the source session id | Disabled while the session is Pending (no reason given) | Partial | 06:28. The disabled state while Pending is not described | SUI:282-291 |
| Session chip | Notice **Session copied**: "The source session id was copied to the clipboard." | After copying | — | Missing | Not described | SWB:356-365 |
| Session chip | Notice **Copy failed**: "The session id could not be copied from this browser context." | Clipboard refused | Browser without clipboard access | Missing | Not in 06/19 | SWB:366-374 |
| Sessions limit | Max 3 analysis sessions (open Source windows + background runs + quick/alert analyses + kept sessions) | Counted in the browser before opening a new window | — | Covered | 06:30-35, 06:270 | TR:27, 280-296 |
| Sessions limit | Notice **Analysis session limit reached**: "All 3 analysis sessions are in use (1 Source window, 2 background streams, …). Wait for a task to finish, stop or release one in the Tasks window, or close a Source window." | Launcher pressed with no free session; the Tasks window opens as well | All sessions used | Partial | 06:37, 02:193 cover the message. Not said: the **Tasks window opens by itself**; "or release" appears only when kept runs exist; alert runs (origin parent) also count but 06:30-35 list only quick analyses | WF:969-973; TR:283-284, 298-306 |
| Sessions limit | **Analysis sessions N of 3** meter (role meter) in the side panel | Shows sessions in use on the first page and in the step side panel | — | Covered | 06:37 | SourceNeeds.jsx:100-112; SWB:1922, 1954 |
| Sessions limit | Service refusal *All analysis sessions are in use.* (`session_limit`) | The Service refuses a new session | Service-side limit | Covered | 19:31 | apiErrors.js:132 |
| Window limit | Max 3 Source windows open | — | — | Covered | 06:271, 02:19 | workspaceTypes.js:27 |
| Window limit | Notice **Source window limit reached**: "You can have up to 3 Source windows open at a time. Close one to open another." and the latest Source window comes to the front | 4th Source window asked for | 3 open | Covered | 02:23, 02:191 (06 lists only the number) | WC:125-131; WR:119-125; WF:965-967 |
| Reference | Reference row "Analysis sessions at once: 3 per person — Source windows, quick analyses and alert analyses together" | — | — | Partial | 21:17 leaves out background runs and kept sessions, which the code counts (TR:280-296) | TR:280-296 |
| Glossary | "Analysis session" glossary entry | — | — | Partial | 22:18 names only Source window, quick analysis or alert analysis; background runs and kept sessions also hold one | TR:280-296 |

## C2. Header, title, Help button, frame

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Header | Title **Analysis Source** | Heading of every step page after the first | — | Covered | 06:43 | SWB:1936 |
| Header | Subtitle "<step label> · <step value>", or "Continue configuring this source window." | Below the title | — | Missing | Not described | SWB:1937 |
| Header | Tags: mode label (e.g. Batch / Live) and "Step N of M" | Next to the title | — | Missing | Not described | SWB:1938-1941 |
| Header | Header icon follows the input (upload, hadoop, elastic, kafka, realtime, source) | Left of the title | — | Missing | Not described (cosmetic) | SWB:1935 |
| Header | **Link to Graph Window** button on the Session chip | See C6 | — | Covered | 06:246 | SUI:292; SWB:1943 |
| Frame | Restyled frame (one switch `SOURCE_RESTYLED`, first page "flow") | Look of the window; no user control | — | Covered | Nothing to describe; the screenshots show the current look | SF:9-25 |
| Help | Window **Help** (?) button, tooltip "Help for this window", aria-label "Help for <window title>" | Opens Help over the windows at the Source window chapter | Shown only when the account may read the chapter (06 requires `source:create`) | Covered | 02:36, 02:68 | WHB:14-35 |
| Footer | Info line in the footer (footer message, see C4) | Left of the footer buttons | — | Partial | 06:229-234 describe the buttons, not the info line texts | SWB:2034-2042 |
| Busy overlay | Load screen over the window with the action label (e.g. "Starting stream…") and "Esc or click here to cancel" | While a start, connect, upload or dataframe request is out | — | Missing | 06 never describes the load screen or that Esc cancels it | SWB:2033; WindowLoadScreen.jsx:7 |
| Busy overlay | Notice **Cancelled**: "The running action was stopped." | After Esc / click on the load screen | — | Missing | Not described | SWB:1874-1909 |

## C3. Starting a run

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Run button | Run button named after the action: **Analyze** (Link Analysis), **Map network** (Source / Target Mapping), **Store data** | Footer on the dataframe and stream pages | `analysis:run` | Covered | 06:223 | SWB:451-456, 474-478 |
| Run button | Run button disabled on the stream page (no run yet, failed, cancelled) without any reason | Disabled when the account lacks `analysis:run`, the dataframe is not ready, or it was made under another domain; no tooltip and no *To continue* list on this page | Stream page, no run | Missing | Not described; **defect**: disabled with no reason (the *To continue* hint needs a next step, which the stream page does not have) | SWB:438-439, 481-483, 2068-2080 |
| Start checks | "The dataframe is no longer valid (its input changed). Create it again first." | Inline message when starting on a dataframe that is gone | — | Missing | Not in 06/19 | SWB:631-634 |
| Start checks | "This dataframe was made under … Switch back to analyse it, or go back and create it again." | Inline message when the dataframe is of another domain | — | Covered | 06:264, 06:293 | SWB:429, 635-638 |
| Start checks | Notice **Permission denied**: "You need analysis:run to run the analysis." | Start pressed without the right | No `analysis:run` | Covered | 06:297 (generic) | SWB:180-186, 639 |
| Start checks | "Source session is not ready yet." | Inline message, no source session | — | Missing | Not in 06/19 | SWB:640-644 |
| Start checks | "Connect Neo4j successfully for session … before starting realtime." and notice **Realtime stream blocked** | Live run without the graph tool connected | Realtime | Partial | 06:236, 06:295 give the text; the notice title **Realtime stream blocked** is not mentioned | SWB:648-653 |
| Start checks | "The relationship must start with a letter and use letters, digits or underscores." | Bad relationship label at start | Source / Target Mapping | Covered | 06:296 | SWB:659-662 |
| Start checks | "Dataframe filter: <problem>" | The filter no longer fits the dataframe or the chosen columns | Filter set | Missing | Not in 06 (only filter limits are) | SWB:666-672 |
| One run | One run per window; a second start is ignored while one is going | — | — | Covered | 06:278 | SWB:627-628 |
| Start | Window moves to the stream page; the run becomes a task in Tasks | On start | — | Covered | 06:223 | SWB:695, 699-728 |
| Start log | Opening lines: "Session <id>: <Analyze> requested.", "Input: …", "Action: …", "Rule: …", "Filter: …" | First log lines of each run | — | Covered | 06:227 | SWB:690-694, 514-534 |
| Start log | Previous run's log is cleared from the window (copied into its task first) | On each new start | — | Missing | Not said that the window log restarts and the old log stays in the earlier task | SWB:686-689 |
| Start | "Ingestion job queued on the Service." / "Stream accepted by the Service." | Log line when the Service accepts | — | Missing | Not described | SWB:772 |
| Start errors | Notice **Streaming could not start** + red log line + status failed, with: "The streaming request failed. Please try again." | Network/request failure | — | Missing | Not in 06/19 | SWB:592-599, 743 |
| Start errors | "The stream did not initialize. Check the selected action and try again." | The Service answered but did not accept | — | Missing | Not in 06/19 | API:626 |
| Start errors | "Streaming request is missing required session state." / "Streaming settings were incomplete." / "Neo4j is not connected for this session." / "Unsupported action." | Service refusal texts mapped by the client | — | Missing | Not in 19 | API:522-538 |
| Start errors | Service refusals shown as is, e.g. *An analysis of this Source window is going. Wait for it, or terminate it first.* | `run_in_progress` and other refusal codes | — | Covered | 06:298, 19:39 | apiErrors.js:142; API:529-533 |
| Start errors | Dataframe marked of another domain / column mapping "changed on the Service" when the start is refused with `configuration_changed` | The window then shows the domain or mapping notice | — | Partial | 06:264 covers the notices but not that a refused start sets them | SWB:763-768 |
| Start cancel | "Start request cancelled. Closing the stream session on the Service." (warn), task ends **Terminated** "Start request cancelled." | Esc on the "Starting stream…" load screen | — | Missing | Not described | SWB:734-741, 748-751 |
| Start race | Terminated (Tasks, window closed) while the start was in flight: the accepted stream is closed again, silently | — | — | Missing | Not described (no message to the user) | SWB:753-762 |

## C4. The stream page: heading, status, log, footer

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Heading | **Live streaming...** | While the run is queued/starting **and** while ingesting | Starting or running | Partial | 06:227 says "while data is being ingested"; the heading already reads this while the job is only queued | SS:16, 22 |
| Heading | **Cold streaming** | Once ingestion completed | Completed | Covered | 06:227 | SS:17, 22 |
| Heading | **Streaming** | Before a start, while terminating, after terminate, after a failure | Other states | Missing | 06:227 names only the two other headings | SS:22 |
| Dot | Dot colour: red (beating while live), green completed, grey terminated/terminating/idle, dark red failed | Beside the heading | — | Partial | 06:227. Grey also while terminating and before a start is not said | SS:13-21, 50 |
| Status pill | Pill **Stream** + state word: streaming, starting, terminating, terminated, completed, failed, idle | Header right | — | Missing | Not described | SS:58; SUI:200-207 |
| Log button | **Log** button (aria "Download streaming log"), tooltip "Download streaming log" | Downloads the window log as a text file | — | Partial | 06:227. Not said: the file name `linkx-stream-<session>-<time>.log` marked `_CONFIDENTIAL` (21:113), that its first lines say what the run was made with, and that each download is recorded (21:129) | SS:32-45, 59-73 |
| Log button | Disabled, tooltip "No log to download yet" | No log lines yet | Empty log | Missing | Not described | SS:62-64 |
| Log | Empty text "Session log will appear here once the analysis starts." | Log area before any line | — | Missing | Not described | SS:88-92 |
| Log | Live log (role log, aria "Stream log"); read aloud politely while live | Lines: time, level (shown when not info), text; flagged lines marked | — | Partial | 06:227 says the Service's lines follow; levels/flag marks not described | SS:76-93; LL:10-21 |
| Log | Auto-scroll to the newest line, paused when you scroll up | — | — | Missing | Not described | SS:25-30, 83-86 |
| Log | Note "Showing the last 2,000 of N lines. Download the log for all of them." | More than 2,000 lines | Busy runs | Missing | Not described. **Defect**: the window keeps at most 5,000 lines (older ones are dropped silently), so the download is not "all of them" on long runs | LL:25-36; logLines.js:12; SL:13, 38 |
| Log | Log buffer cap 5,000 lines per window | Older lines dropped | Long runs | Missing | Not in 06:266-278 limits | SL:12-13, 38 |
| Log | "Log stream error." (warn) | The socket reports a log error | — | Missing | Not in 06/19 | SL:47-49 |
| Log | Log resumes after a reconnect or token renewal | Subscriptions plugged again | — | Missing | Not said that the live log survives a connection drop | SL:60-85 |
| Log | "Domain changed to <domain>. This run keeps the configuration it was sent with; the change applies to the next one." | Domain switched while a run goes | Run active | Covered | 06:264 | SWB:1761-1763 |
| Status | Status moves from starting to running on the first Service log line; "Injection finished" means rows are in, the end comes from the Service | — | — | Partial | 06:227 (heading). That the window waits for the Service before saying completed is not said | SWB:544-562; BGS:36-54 |
| Completion | Log line "Analysis complete" / "Mapping complete" / "Data Store completed" / "Ingestion completed." | Run completed | — | Missing | Not described | SWB:602-614 |
| Completion | Run ended elsewhere: notice **Run failed** / **Run stopped** with the Service's message or "The run failed on the Service." / "The run was stopped on the Service." | Task ended by the Service or from Tasks while the window is open | — | Missing | Not in 06/19 (11:125-139 lists task reasons only) | SWB:564-590 |
| Job contact | "Contact with the job was lost. The run goes on; its end comes from the Service." (warn) | The job could not be reached for 45 s | Queued job with a Service task | Missing | Not described, nor the 45-second wait | SWB:802-806; API:634-668 |
| Job errors | "The stream job failed before it started." (or the Service's text) via **Streaming could not start** | Queued job failed | — | Missing | Not in 06/19 | SWB:808 |
| Footer text | "The ingestion job is queued on the Service. The live log appears once it starts." | Starting | — | Missing | Not described | SWB:485-486 |
| Footer text | "Streaming in progress. Show the results or terminate the ingestion." | Running | — | Missing | Not described | SWB:487-488 |
| Footer text | "Terminating the stream…" | Terminating | — | Missing | Not described | SWB:489-490 |
| Footer text | "Ingestion completed. Show the results, download the log, or go back to run it again." | Completed | — | Missing | Not described | SWB:491-492 |
| Footer text | "Streaming was terminated. Restart it, download the log, show the results, or go back to change it." | Terminated | — | Missing | Not described | SWB:493-494 |
| Footer text | "The stream could not start. Check the details in the log and try again." | Failed | — | Missing | Not described | SWB:495-496 |
| Footer text | "Ready to start. Run the analysis to begin streaming." | Stream page, no run | — | Missing | Not described | SWB:497 |
| Footer | **Show task** (replaces the run button once a run exists) | Opens Tasks with the run selected | Run exists | Covered | 06:232 | SWB:474-478, 849-857 |
| Footer | **Back** | Back to the previous step | Shown when no run is going; disabled while an action is busy | Covered | 06:233 | SWB:2055-2057 |
| Steps | Only the stream page can be reached while a run is starting, going or terminating | Side panel steps locked | — | Covered | 06:236 | sourceModel.js:540-544 |
| Validation | Inline red message under the log (role alert) | Start/terminate refusals | — | Covered | 06:297 (examples) | SS:95 |

## C5. Terminate, Restart, keep running while away

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Terminate | **Terminate** button | Stops the run on the Service (end_session); Graph windows linked to the session unlink and keep what they show | Shown while queued or running | Partial | 06:231. Not said: linked Graph windows unlink (19:95 has the notice); there is **no confirmation** | SWB:815-845, 2051-2054 |
| Terminate | Label "Terminating…", disabled | While the end request is out | Terminating | Missing | Not described | SWB:2052-2053 |
| Terminate | Terminate disabled without `analysis:run`, no reason shown | — | No `analysis:run` | Missing | Not described. **Defect**: shown but disabled with no reason (the hide rule says hide); reachable only if the right is taken away while the window is open | SWB:2052 |
| Terminate | Notice **Permission denied**: "You need analysis:run to terminate the analysis." | — | No `analysis:run` | Covered | 06:297 (generic) | SWB:819 |
| Terminate | Log "Terminating the stream…", then "Streaming terminated by user." and notice **Stream terminated**: "The stream was stopped on the Service." | Successful terminate | — | Missing | Not described | SWB:832-838 |
| Terminate | Notice **Stream state** with the Service message, e.g. "No running stream was found for this session." or "The stream state could not be updated." | The end request was refused or failed; the window and task still show **terminated** | — | Missing | Not described. **Defect**: the window says terminated even when the Service did not confirm it; title "Stream state" is unclear | SWB:833-842; API:675-693 |
| Restart | **Restart** | Runs a terminated stream again on the dataframe on screen | Shown only after terminate | Covered | 06:234 | SWB:2058-2067 |
| Restart | Tooltip "Your account cannot run analyses." | Restart disabled | No `analysis:run` | Partial | 06:234 names the dataframe reasons only | SWB:468-469 |
| Restart | Tooltip "The dataframe is no longer valid: go back to make it again." | Restart disabled | Dataframe gone | Covered | 06:234 | SWB:470 |
| Restart | Tooltip = the domain/mapping notice | Restart disabled | Dataframe of another domain | Covered | 06:234 | SWB:471 |
| Restart | Tooltip "Go back to choose what the run does." | Restart disabled | Action settings incomplete | Partial | 06:234 does not list this reason | SWB:472 |
| Keep running | Switch **Keep running while I’m away** below the log | Asks the Service for a seat for this run | Shown only for the user's own run while it is going | Covered | 06:240, 11:143-158 | US:11-57; SWB:1986; SS:94 |
| Keep running | Hint "Off: it stops about 2 minutes after your last browser is gone. N of M seats free." | Off, a seat can be asked for | — | Covered | 06:240, 11:160 | US:47 |
| Keep running | Hint "It goes on if you leave, sign out or lose the connection, until HH:MM." | On | — | Covered | 11:151 | US:46 |
| Keep running | Hint "Asking the Service…" | While the request is out | — | Missing | Not described | US:45 |
| Keep running | Blocker "Only a batch run can keep going without you." | Switch disabled | Live or quick run | Partial | 11:192 covers it. **Defect**: on a live run the switch is shown but can never be used (hide rule) | SEATS:69 |
| Keep running | Blocker "Available once the Service has accepted the run." | Switch disabled | No Service task id yet | Missing | Not in 11/19 | SEATS:70 |
| Keep running | Blocker "Available once the run has started." | Switch disabled | Starting/queued | Partial | 11:149 says wait until started; 19 quotes a different text (*Only a run that has started…*, the Service's) | SEATS:71 |
| Keep running | Blocker "You can keep one run going, and task #N is it." | Switch disabled | Another run has the seat | Covered | 11:193 | SEATS:73 |
| Keep running | Blocker "Checking the Service for a free seat…" | Seats not known yet | — | Missing | Not described | SEATS:74 |
| Keep running | Blocker "No seats are offered now: the workers are needed for running work." | Service offers none (`not_offered`) | — | Partial | 19:296 quotes the Service text *The Service offers no seats now: its workers are needed for running work.*; the switch line shows a different wording | SEATS:75; apiErrors.js:148 |
| Keep running | Blocker "The Service does not offer this yet." | Seat route missing (404/405/501 or bad answer) | — | Missing | Not described | SEATS:76 |
| Keep running | Blocker = Service error text or "The Service could not be asked for a seat." | Seat check failed | — | Missing | Not described | SEATS:77 |
| Keep running | Blocker "No seat is free now: running work comes first. Try again later." | 0 seats free | — | Covered | 11:194 (19:292 quotes the Service variant) | SEATS:79 |
| Keep running | Errors after a change: "The run has ended.", "The Service did not confirm it.", "The Service refused the seat." (or the Service text) | Shown in the hint line, marked as a problem | — | Missing | Not described | SEATS:84-105; US:43, 54 |
| Keep running | Turning the switch off again | Gives the seat back | On | Missing | Not said that it can be turned off here | US:37-44; SEATS:89 |
| Keep running | Seat counts refresh every 30 s while visible, and live over the socket | — | — | Missing | Not described (minor) | US:8, 22-32 |
| Away | Without a seat a run stops about 2 minutes after the last browser is gone; a reload keeps it | — | — | Covered | 06:240, 11:158, 04:118-120 | AS:1-11; WF:650-659 |
| Away | Sign-out / idle sign-out ends this page's runs without a seat (keepalive); runs with a seat go on | — | — | Covered | 04:88-112 (outside the chapters asked, but covered there) | WF:661-689 |

## C6. Watching the graph as it is built (Link to Graph Window)

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Graph link | **Link to Graph Window** (aria-label), link icon on the Session chip | Opens a Graph window linked to the run (title "<task title> #<n>"), or brings the one showing it to the front | Hidden without `graph:link` **or** `graph:create` | Partial | 06:246. The permission rule (both rights needed, otherwise hidden) and the Graph window's title are not said | SGL:20-75 |
| Graph link | Tooltip "Run an analysis first to link its graph" (disabled) | No run in this window yet | — | Missing | Not described | SGL:39 |
| Graph link | Tooltip "Starting… the graph can be linked in a moment" (disabled) | Until the run has started on the Service and 1.5 s more | — | Covered | 06:246 | SGL:37-40; GLF:35-41 |
| Graph link | Same "Starting…" tooltip while the job is only queued | The wait is endless until the first log line | Queued | Partial | 06:246 says it waits until started. **Defect**: "in a moment" while queued for minutes; Tasks says *Available once the analysis has started on the Service.* (11:185) for the same state | GLF:36-41; SGL:37-40 |
| Graph link | Tooltip "Link to Graph Window" (enabled) | Run going, or completed and still the window's latest run | — | Partial | 06:246 says "While the run is going"; it also works after completion while the window is open | SGL:41; GLF:51-58 |
| Graph link | Tooltip "This run’s graph can no longer be linked from here: open it from Tasks" (disabled) | Terminated or failed run, or not linkable any more | — | Missing | Not described | SGL:41 |
| Graph link | Graph window opened for a finished run is marked as such | — | Completed run | Missing | Not described | SGL:50-60 |

## C7. Closing the window

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Close | Dialog **Analysis still running**: "<task> in <window> has not finished. Keep it running as a background task (follow it in the Tasks window), or stop it now. It keeps its analysis session after it completes, until you save it with its graph or release it." | Closing a Source window with a run going | Signed in and an active stream | Covered | 06:250-256, 02:135 | CAD:9-55; WF:524-528 |
| Close | **Keep running in background** (default focus) | Window closes, the run goes on as a background task | — | Covered | 06:254 | CAD:49; WF:450-479 |
| Close | **Stop analysis** | Stops the run and closes the window | — | Covered | 06:255 | CAD:48; WF:428-444 |
| Close | **✕** "Keep the window open", Esc, click outside | Cancel | — | Covered | 06:256 | CAD:10-29, 40 |
| Close | Log line "Source window closed: the stream keeps running in the background." | In the run's (task) log | Kept in background | Missing | Not described | BGS:56-59 |
| Close | Task ends **Terminated** with "Stopped when its Source window was closed."; linked Graph windows reset to empty | Stop analysis, or closing with no dialog | — | Partial | 11:136 has the task reason *Its Source window was closed.*; the reset of linked Graph windows is not in 06 | WF:428-444 |
| Close | Dialog **Save this run first?**: "<task> in <window> is not saved as evidence. Once the window is closed, its graph can no longer be shown or saved. The task itself stays in Tasks." | Closing a window whose last run completed, is not saved and its graph is still reachable | `evidence:create`, Service task id, not expired | CONFLICT | 06:258 says "Closing a window with no run going closes its session at once." 02:136-140 describes the dialog, 06 does not | SBC:65-109; WF:529-533; saveEvidence.js:15-18 |
| Close | **Save as evidence** / **Close without saving** / **Cancel** (Esc, ✕, outside = keep open) | Save opens the evidence popup over the screen | — | Partial | 02:136 lists the choices; 06 has nothing | SBC:100-104; WF:1175-1196 |
| Close | Notice **Saved as evidence** (window then closes) / **Saved without its graph**: "… The Source window was left open." | After saving from the close dialog | — | Missing | Not in 06/02 | WF:608-621 |
| Close | Window with no run and nothing to save: closes, its session closed on the Service (`/close_source_window`) | — | — | Covered | 06:258 | WF:535, 411-421 |
| Close | Failure to close the session on the Service is only logged | — | — | Missing | Not described. **Defect (silent)**: nothing tells the user | WF:417-420 |
| Background | Background run completed: notice **<title> completed** "<input>. Its session is kept for its graph: save it or release it in Tasks." with **View task** | — | Background | Partial | 06:254, 11:178 describe the kept session; the notice text is not quoted | WF:346-357 |
| Background | Background run failed/stopped: **<title> failed** / **<title> stopped** with **View task** | — | Background | Missing | Not described (foreground failures are told in the window) | WF:353-356 |
| Background | Terminate from Tasks on a background run: log "Terminating the stream…", then "Streaming terminated by user." or "The stream end could not be confirmed." | — | Background | Partial | 11:72 covers Terminate; the messages are not described | BGS:72-80 |
| Background | Session of a completed background run held until saved with graph or **Release session**; released at once when not completed or graph kept by the Service | — | — | Covered | 06:254, 11:71, 11:178 | WF:457-472 |
| Close all | Ctrl+Shift+` **Close all N windows?**: "N running analysis goes on in the background (follow it in Tasks)" / "N finished run not saved as evidence will lose its graph" | Runs go on in background; others close as one by one | — | Covered | 03:56-75 | WF:543-589 |
| Leave page | Browser's own leave question when a run is going or a graph changed | — | — | Covered | 02:185, 04:118 | WF:815-830 |

## C8. Reload and restore

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Reload | Reload leaves Source windows open on the Service; runs left to the Service (2-minute rule) | pagehide sends nothing for runs | — | Covered | 06:260, 04:118-120 | WF:650-659; AS:9-11 |
| Restore | Attach to the same source session (`/init_source` with `attach`) when the copy is of the same main session | Restore pressed | Same main session | Covered | 06:260, 02:164 | WF:757-771; API:52-79 |
| Restore | Attached window shows what the Service holds: source connected, Neo4j connected, dataframe outline (opens on the dataframe step) | — | — | Partial | 06:260. Not said that it opens on the dataframe step and that connection lines read "Kept on the Service through the reload." | SA:10, 31-57 |
| Restore | Notice **Source windows kept**: "Back with their work on the Service: <title> (source connected, dataframe ready, Neo4j connected): its analysis is still running, follow it in Tasks." | After restore | Attached windows | Covered | 06:260, 02:200 | WF:797-809; SA:60-67 |
| Restore | Attached window with a live run shows no stream, no Terminate and no live log; the run is followed only in Tasks | — | Run `live` at attach | Partial | 06:260 says follow it in Tasks. **Defect to check**: the window offers the run button again (the Service refuses with `run_in_progress`), and closing it asks nothing (no active stream known) though a run is going | SA:31-57; WF:524-535 |
| Restore | Notice **Source window data gone**: "The Service no longer held <title>: opened as new windows with their setup. Connect and build the dataframe again." (15 s) | `source_session_closed` | — | Covered | 06:260, 02:199 | WF:772-776, 810 |
| Restore | Other attach refusal: opened as a new window, without a notice | — | — | Missing | Not described | WF:773-777 |
| Restore | Notice **Workspace restored in part**: "Not restored: a Source window (all analysis sessions are in use)" / "a window you have no permission for" / "a Source window (<reason>)" | — | — | Partial | 02:198 gives the first two; the "(<reason>)" form is not | WF:759-764, 783-785, 811 |
| Restore | Restore offer notes: "The same window, with its connections, dataframe and graph, while the Service keeps them…" / "Its setup returns in a new session. … A running analysis does not come back." | Pointing at a Source window in the offer | — | Covered | 02:164-165 | WCP:220-225 |
| Restore | Kept in the copy: setup fields only (no files, passwords, dataframe, run state) | — | — | Covered | 06:260, 02:176-179 | WCP:69-88 |
| Sweep | Source windows no page shows any more are closed on the Service after the load (asks other tabs first), silently | After the restore offer is answered | — | Missing | Not described in 06/02 (02:181 covers tabs and offers only) | SWS:1-85; WF:735-746 |

## C9. Permissions in the run and the window (what each account sees)

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| source:create | No Source launcher button; restore skips the window ("a window you have no permission for") | — | No `source:create` | Covered | 06:15, 06:24, 02:198 | launcherItems.js:11-13; WF:759-760 |
| source:connect | Connect buttons (source, tool) not shown; storage HDFS/ClickHouse choice not offered; no batch or live path at all | — | No `source:connect` | Covered | 06:19-24 (whole window unusable; launcher hidden) | SWB:1976-1979; ACC:20, 44 |
| source:disconnect | Disconnect buttons for the source and the tool not shown when connected | — | No `source:disconnect` | Missing | 06:15-24 do not mention `source:disconnect`; 21:146 lists the right only. A connected input then has no Disconnect | SWB:1973-1977; ACC:15 |
| analysis:run | Launcher hidden (no path can finish); inside: run button disabled (no reason), Terminate disabled (no reason), Restart tooltip "Your account cannot run analyses." | — | No `analysis:run` | Partial | 06:19 covers the launcher; the disabled states inside are not | ACC:17, 20; SWB:469, 481-483, 2052 |
| batch:query | No batch input offered; the dataframe step's run button disabled | — | No `batch:query` | Covered | 06:20 | ACC:18, 22-26; SWB:483, 878 |
| batch:upload | Upload file not offered; "You need batch:upload to upload files." | — | No `batch:upload` | Covered | 06:21, 06:297 | ACC:19, 22; SWB:1249 |
| config:read / config:write | Domain switch offered with `config:write`, or `config:read` + `analysis:run`; otherwise hidden; "You need config:write to switch the domain." | — | — | Partial | 06:100 says "if your account may switch domains"; 21:149 mentions `analysis:run`; the `config:read` + `analysis:run` / `config:write` rule is not spelled out in 06 | ACC:30; SWB:1806, 1981 |
| graph:link + graph:create | **Link to Graph Window** hidden without either | — | — | Missing | Not in 06:246 | SGL:35 |
| evidence:create | **Save this run first?** asked only with the right; without it the window closes and the graph is lost silently | — | No `evidence:create` | Missing | Not described | WF:531; saveEvidence.js:18 |
| View-only | Viewer has no Source window | — | View-only | Covered | 06:24 | WC:26-29 |

## C10. Demo Service (src/dev/demo/) for these routes

| Area | Item (exact UI label, aria-label or text) | What it does / when shown | Permission or condition | Manual | Where in manual / what is missing | Code (file:line) |
|---|---|---|---|---|---|---|
| Demo | `/init_source` answers source_id `<n>_<main>`, window_id, attached, run "none" | — | — | Covered | Usable for screenshots (attach always "none": the "still running" note cannot be shown) | DEMO:301-304 |
| Demo | `/live_batch_files` {id:"stream"} answers task_id "demo-task-new" and a log file; no socket log lines or task_updated ever follow | The run stays **Live streaming...** / "queued" for ever; it never completes, Show graph waits for ever | — | Missing | **Demo gap**: the stream page cannot be shown with Service lines, completion, or the Cold/green state | DEMO:358, 379-398 |
| Demo | `end_session` answers success | Terminate works in the demo | — | Covered | — | DEMO:359 |
| Demo | `/close_source_window` answers success | — | — | Covered | — | DEMO:306 |
| Demo | `/session/<main>/status` answers no source_sessions | Restore summary is empty; sweep closes nothing | — | Partial | **Demo gap**: "Source windows kept (source connected, …)" cannot be shown with details | DEMO:185 |
| Demo | `/api/v1/unattended-seats` answers `{message, results:{available,total}}`, but the client reads `seats.total/available` | Seat state becomes "unsupported": the switch always says "The Service does not offer this yet." | — | Missing | **Demo defect**: wrong answer shape (tasksApi.js:30 documents `{ seats: { total, available } }`); no route for POST `/api/v1/tasks/<id>/unattended` either (falls to `ok({})`) | DEMO:235; SEATS:34-45; tasksApi.js:30, 49-50 |

