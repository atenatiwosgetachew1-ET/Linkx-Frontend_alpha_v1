---
id: reference
title: Reference: limits and privileges
part: Appendix
order: 2
summary: Every numeric limit you may meet, and every privilege with what it allows and which levels hold it.
---

This appendix gathers in one place the limits Linkx applies and the privileges an account can hold. Limits marked *set by the Service* are the values your Service sends as delivered; your organisation may set others.

## Limits

### Sign-in, sessions and the workspace

| Limit | Value | Where it applies |
|---|---|---|
| Analysis sessions at once | 3 per person | Open Source windows, background runs, quick analyses, alert analyses and finished background runs kept for their graph, together; the sessions meter in Tasks and in the Source window |
| A sign-in lasts | At most 12 hours | Then you sign in again |
| An unused session ends | After 6 hours | A session no one uses |
| Idle warning | 0 to 1,439 minutes | Configuration ▸ System ▸ Session timeout policy; saved at once |
| Idle lock and log out | 1 to 1,440 minutes each | Configuration ▸ System ▸ Session timeout policy; each person may choose shorter times in Preferences |
| Inactivity counted | From your newest activity in any of your Linkx tabs in this browser | The warning, the lock and the sign-out; another browser or computer counts on its own. See [Several tabs count as one](#lock-and-sign-out/activity-in-any-tab) |
| Windows open at once | 3 Source windows; 5 Graph, Chart and Table windows together; 1 each of Reports, Tasks, Libraries, Configuration and Settings | The launcher. See [Windows and tabs](#windows) |
| Window layout (docked or floating) | Kept per account in this browser for 90 days after the last use, for at most 20 accounts | Settings ▸ Preferences ▸ Dock windows as tabs, or the launcher's Dock / Float button |
| Last workspace kept | Up to 7 days, one copy per account, for at most 5 accounts per browser (the oldest goes first); at most 20 windows | Settings ▸ Preferences ▸ Remember window layout; in this browser, without passwords, files or graph contents. See [What is kept, and where](#windows/what-is-kept) |
| Presentation boards | 1 per account and domain; at most 20 in this browser (those not used for longest are removed) | Presentation ▸ **Boards**. See [Boards](#presentation/boards) |
| Help pins | Up to 50 per account, in this browser | Help. See [Pinning topics](#about-this-manual/pinning-topics) |
| Release announcements remembered | The newest 5 versions seen, per account, in this browser | **What’s new**. See [What’s new](#welcome/whats-new) |
| Analyst note | Kept 30 days; up to 300 words | The analyst note, kept by the Service, private to you; for an account the Service keeps no note for, kept in this browser tab only, and lost when the tab is closed or you sign out. See [Kept in this tab only](#analyst-note/tab-only) |

### Analyses and runs

| Limit | Value | Where it applies |
|---|---|---|
| Quick analysis file | Up to 5 MB, one file | The quick analysis panel |
| Quick analysis rows | Up to 20,000 | The quick analysis panel |
| Quick analysis period | The last hour (batch), or the next 15 minutes (live source) | The quick analysis panel |
| A finished run's graph | Kept 24 hours | Unless saved as evidence |

### Tasks

| Limit | Value | Where it applies |
|---|---|---|
| Tasks in the window | The newest 50 from the Service; beyond 50, finished tasks leave the window, oldest first (running tasks and kept sessions stay) | The Tasks list and **History** |
| A task's log, kept | The newest 5,000 lines for a Source window run or a quick analysis | Tasks ▸ **Activity log** and **Download log** |
| A task's log, drawn | The last 2,000 lines; **Download log** saves every kept line | Tasks ▸ **Activity log** |
| Analysis sessions | 3 per person, shared (see above); a finished background run kept for its graph holds one | The sessions meter |
| **Keep running while I’m away** | Batch runs only; one run per person; up to 60 minutes, with a seat | Tasks and the Source window |
| Seats | Set by the Service from what its workers can run at once; none free while an analysis waits for a worker | **Keep running while I’m away** |
| Seat count refresh | Every 30 seconds while the switch is in view | **Keep running while I’m away** |
| A run without a seat | Stops about 2 minutes after your last browser is gone | Tasks |
| How long a task is kept | Set by the Service for each task; **Expires soon** shows the date; **Reconfirm** keeps an expired or archived task again | Tasks |
| Evidence title and summary | 300 and 4,000 characters | **Save as evidence** |
| Graph snapshot in evidence | Up to 5,000 relationships | **Save as evidence** |
| Runs named in **… ended while you were away** | 5; the rest are counted; remembered in this browser for 7 days | The notice after you come back |
| Notification list | The last 50 notices and messages, in this tab's memory only; emptied by a reload, sign-out or another account | The bell (**Notifications**) at the foot of the launcher |

### The Source window

| Limit | Value | Where it applies |
|---|---|---|
| Source windows open at once | 3 | The launcher; a fourth brings the newest to the front |
| Analysis sessions | 3 per person, shared (see above) | The **Analysis sessions** meter in the side panel |
| Runs per window | 1 at a time | The stream page |
| Upload: files | Up to 25 in one selection | **Upload file** (by default; the side panel shows your organisation's values) |
| Upload: size | Up to 50 MB each and 50 MB in all | **Upload file** (by default) |
| Upload: file types | CSV, JSON, Parquet, XLSX | **Upload file** |
| Upload: file name | Cut at 160 characters | **Upload file** |
| Search results | 50 a page; **Load more** brings the next | Storage, ClickHouse and Elasticsearch |
| Search keyword | Up to 500 characters | Storage, ClickHouse and Elasticsearch |
| Port | 1 to 65535 (5 digits) | **RPC/Web port**, **HTTP port** (ClickHouse: 8123 when empty) |
| Kafka topic | Up to 249 characters: letters, digits, dots, underscores and hyphens | Message broker |
| Relationship label | Up to 80 characters: A–Z, 0–9 and _, starting with a letter | Source / Target Mapping |
| Dataframe filter | Up to 20 conditions; a value up to 200 characters; a list up to 50 values and 12,000 characters | **Filter** |
| Column mapping for one dataframe | Up to 50 columns; a name up to 128 characters | **Map columns**, with `mapping:override` |
| Stream log | The newest 5,000 lines kept in the window; the last 2,000 shown | The stream page and **Log** |
| Opening a window when its number is still in use | 5 automatic tries | The launcher |

### The Graph window

| Limit | Value | Where it applies |
|---|---|---|
| Graph, Chart and Table windows open at once | 5 together | The workspace; **New Table** and **New Chart** are greyed at the limit |
| Nodes drawn at once, standard drawing | Up to 2,000 | Graph windows; more need GPU drawing |
| Nodes drawn at once, GPU drawing | Up to 5,000 until this computer's benchmark, and may be slow from 1,000; after the benchmark, this computer's own limit, up to 20,000 | Libraries ▸ Graph rendering |
| "May be slow" warning | Above 300 shown nodes with standard drawing; after a GPU benchmark, the level it measured | The toolbar and Settings ▸ Nodes shown |
| Nodes shown first in a new graph | 1 to 2,000; 25 by default | Libraries ▸ Graph defaults |
| **Nodes shown** range | **From** and **To** from 0 to 100,000 | Settings ▸ Nodes shown; what is drawn is still capped by the drawing limit |
| Physics and the hierarchical layout | Physics turned off, and hierarchical replaced by layered, from 300 shown nodes | Settings ▸ Layout and the **Layout** button |
| Undo and Redo | The last 50 steps; off for a graph with more than 4,500 entities and links together | **Undo**, **Redo**, [[Ctrl+Z]], [[Ctrl+Shift+Z]] |
| Graph file import | Up to 50 MB, 100,000 nodes and 300,000 links; ids up to 512 characters, property names up to 120, 300 properties an item, nested up to 8 levels (the rest is left out) | **Import graph** |
| Search | Up to 200 characters | Filter ▸ Search |
| Conditional formatting | 50 rules a graph, 12 conditions a rule; **Colour by a property…** makes rules for the 12 most used values | **Conditional formatting** |
| Saved views | Up to 30 per graph, on this device | Right-click ▸ Views |
| Labels by entity type | Up to 60 types | Settings ▸ Labels and cards |
| Map halos | Around the first 8 located entities; the map shows 1 to 20,000 km across | Settings ▸ Geo location |
| Minimap | Shows the links while up to 4,000 are drawn; above that, the dots alone | On-graph components ▸ Minimap |
| Timeline | Up to 2,000 bars; dates looked for in the first 3,000 shown nodes and 3,000 shown links | The timeline strip and the **Timeline** layout |
| Alert scan as a graph changes | Runs by itself up to 5,000 drawn nodes and 25,000 drawn links; above that, **Rescan** | Graph Alerts |
| Alert rules | **Minimum degree to alert** and **Degree for HIGH severity** 1 to 100,000; **Most-connected nodes checked** and **Heaviest edges reported** 1 to 1,000; **Weight percentile** 50 to 99.99; **Minimum weighted edges** 2 to 100,000; **Minimum edge weight** 0 or more | Right-click ▸ Alert Rules ▸ Configure Alert Rules |
| Pinned evidence | Up to 300 items, shared by all graphs on this device | Pinned Evidence |
| Actor profile cards | Up to 4 at once | A click on a node |
| Profile cards in a snap or print | Up to 4 | **Take a snap…**, **Print graph…** |
| Find All Paths | **Max depth** 1 to 12 (6 by default); up to 400 paths | Right-click ▸ Paths |
| Add Node | The label up to 120 characters; the entity type up to 60 | Right-click ▸ Add ▸ Node |
| Text edited on the graph | A label up to 120 characters; a comment box up to 2,000 | Double-click a label or a comment box |
| Link sub text | Up to 40 characters | Customize ▸ Link ▸ Text |
| Group frame name | Up to 80 characters | **Create Group Frame…**, **Rename…** |
| Event frame | **Involves** up to 120 characters a name; place and source up to 200; description up to 2,000 | The Event Frame popup |
| Shape or image size | 20 to 20,000 graph units each side | The shape and image box |
| Image | Up to 12 MB (PNG, JPEG, WebP, GIF or SVG); kept at 2,000 pixels on its longer side at most | Right-click ▸ Add ▸ Image… |
| Properties of an entity | A name up to 60 characters, a value up to 500; up to 100 properties | **Add property** |
| Property file | Up to 5 MB, 5,000 rows and 200 columns | **Add property** ▸ from a file |
| My graphs | A name up to 120 characters, a note up to 500 | **Save to My graphs** |
| Graph report fields | **Case ID** and **Analysis Reference ID** 80 characters; **Analyst / Investigator Details** and **Report title** 160; **System Flagged Rule** and **Graph Alert** 300; **Purpose** 400; the analyst's longer texts 4,000; up to 200 key findings and 200 follow-up actions | **Generate report…** |
| Rows in a graph report table | Up to 2,000 a table, also with **Full** | **Generate report…** ▸ Range |

### Reports

| Limit | Value | Where it applies |
|---|---|---|
| Records a page | 50, on every tab (on **Alert reports** too) | Reports |
| Search | No length limit in Linkx; the list asks again about a third of a second after you stop typing | Reports ▸ **Search reports** |
| Dates | From the first date and time up to, but not including, the second; the second must be later. Your computer's times, sent to the Service in UTC | Reports ▸ System reports, Service evidence |
| Archived records | Shown as archived after 180 days; their graph may be in cold storage | Reports |
| A Vigilance run's findings | The run's window, widened by 5 minutes at each end | Settings ▸ Linkx Vigilance |
| Download list | The records on the page shown | Reports ▸ **Download list** |
| Graph picture in an evidence report | 1 to 2,000 entities | **Download report** |
| The original of Service evidence | Archived after 180 days: it can no longer be drawn or gone back to; later versions stay | Evidence versions |
| My graphs list | 50 graphs a page | Reports ▸ My graphs |
| Graphs kept, and their space | Set by the Service for each account; the My graphs footer shows yours, for example *12 of 200 graphs kept · 40 MB of 512 MB used* | Reports ▸ My graphs |
| Versions kept of a saved graph | The newest ones only, as many as the Service keeps (said under **Versions**) | Reports ▸ My graphs |
| Saves to My graphs | As many a minute as the Service allows; past that: *Too many saves in a short time.* | **Save to My graphs** |
| A graph saved to My graphs | The same as an evidence version: 20,000 nodes, 50,000 links and 16 MB by default (set by the Service) | **Save to My graphs** |

### The Table and Chart windows

| Limit | Value | Where it applies |
|---|---|---|
| Graph, Chart and Table windows open at once | 5 together | The workspace; **New Table**, **New Chart** and **New Graph window** are greyed at the limit |
| Table and Chart windows saved with a graph | Up to 4 open again with it, within the window limit | Reports ▸ My graphs |
| **Filter rows…** | Up to 200 characters | Table window |
| A Table window's own title kept with a saved graph | Up to 120 characters | Reports ▸ My graphs |
| Table printed to PDF | The first 5,000 rows | Table window ▸ **Print table…** |
| Columns on one page set of a table PDF | 6 in portrait, 9 in landscape; **Auto** turns landscape past 6 columns | **Print table…** ▸ Page |
| Column width in a table PDF | 28 to 60 mm; longer values wrap, columns that do not fit go to the next page set with **Label** repeated | **Print table…** |
| **Global Metrics**, **Betweenness Centrality**, **Closeness Centrality**, **Edge Betweenness** | Up to 5,000 entities in the scope | Chart window |
| Charts on a board | Each chart once | Chart window ▸ **New chart** |
| **Histogram** of text values | The 25 most used values; the rest as **Other** | Chart window |
| **Temporal Metrics** | Up to 2,000 periods | Chart window |
| Selection pins on a chart | Up to 30; with more than 3, without their callouts | Chart window |
| Charts on a page, **Group** | Six, two across an A4 page | **Take snaps…**, **Print charts…** |

### Graphs, tables, evidence and alerts

| Limit | Value | Where it applies |
|---|---|---|
| Evidence version | 20,000 nodes, 50,000 links and 16 MB by default (set by the Service) | Saving a graph to evidence |
| Alert feedback picture | PNG or JPEG, up to 3 MB each; a larger one is left out | STR alert feedback |
| Alert feedback comments | Up to 4,000 characters | STR alert feedback |
| Alert key findings | 6,000 characters in the box; the first 200 lines are sent | STR alert feedback |
| Alert feedback content | The first 20 tables, with the first 2,000 rows of each, and the first 20 charts are sent; 10 MB in all, checked before sending | STR alert feedback |

### Administration

| Limit | Value | Where it applies |
|---|---|---|
| Username | 3 to 120 letters, digits, or . _ @ : -; unique whatever the case; cannot be changed | Settings ▸ Users |
| Display name | Up to 120 characters | Users, service accounts, domains |
| Password | 8 to 256 characters, no spaces | Settings ▸ Users |
| Existing users list | Every account in one list, no paging or sorting; search up to 160 characters | Settings ▸ Users |
| Reason for a privilege by hand | 10 to 300 characters (set by the Service) | Settings ▸ Users ▸ Privileges |
| End date of an added privilege | From tomorrow to 90 days ahead, ending 00:00 UTC (set by the Service) | Settings ▸ Users ▸ Privileges |
| Domain access | At least one domain, or All domains | Settings ▸ Users ▸ Domain access |
| Client ID | 3 to 80 characters; cannot be changed | Settings ▸ Service Accounts |
| Export password | At least 12 characters, 5 of them different, no space at either end | Configuration ▸ Export |
| Reason for turning external access off or on | 1 to 500 characters | Configuration ▸ System ▸ Services ▸ External access |
| Elasticsearch scroll limit | 1 or more; 1,000,000 by default | Configuration ▸ Connections ▸ Large searches |
| Classified entity | Name and value up to 500 characters each, key up to 160 (a row without a key is not saved), a typed category up to 80 | Configuration ▸ Rules ▸ Classified entities |
| Profile mapping property | Up to 120 characters | Configuration ▸ Rules ▸ Profile mapping fields |
| Profile mapping and formatting rules | Up to 1 MB together, per domain | Configuration ▸ Rules |
| Own columns | Up to 200 names per list; letters, digits, `_`, `.` and `-`, up to 128 characters each | Configuration ▸ Connections ▸ Own columns |
| Domain id | 2 to 40 lower case letters, digits or _ | Configuration ▸ Domain profiles |
| Domain description | Up to 1,000 characters | Configuration ▸ Domain profiles |
| Reason to activate or deactivate a domain | Up to 500 characters | Configuration ▸ Domain profiles |
| Base score of a typology | 0 to 100 | Configuration ▸ Domains ▸ Score lineage |
| Activity log page | 1 to 100 rows; 20 by default | Configuration ▸ Activity log |
| Linkx Vigilance refresh | Every 10 seconds | Settings ▸ Linkx Vigilance |

### Libraries

| Limit | Value | Where it applies |
|---|---|---|
| Rule name | Up to 120 characters; optional | Libraries ▸ Rules ▸ **Upload a rule** |
| Rule file | One JSON file at a time | Libraries ▸ Rules ▸ **Upload a rule** |
| **Filter rules** | Up to 120 characters | Libraries ▸ Rules |
| Confirming **Remove** (a rule) or **Delete set** (an icon set) | Within 6 seconds | Libraries ▸ Rules, Libraries ▸ Icon sets |
| GPU check | Kept for this browser tab, up to 12 hours; **Check again** checks at once | Libraries ▸ Graph rendering |
| GPU benchmark sizes | 1,000, 2,000, 5,000, 10,000 and 20,000 nodes; usable from 15 frames a second, smooth from 30 | Libraries ▸ Graph rendering |
| GPU limit | Up to 5,000 nodes until the benchmark; then the largest usable size, from 2,000 up to 20,000. Below 2,000, GPU drawing is turned off | Libraries ▸ Graph rendering |
| Custom icon sets | Up to 20 | Libraries ▸ Icon sets |
| Icons in one set | Up to 200 | Libraries ▸ Icon sets |
| One icon image | Up to 100 KB; SVG, PNG, JPEG or WebP | Libraries ▸ Icon sets |
| All custom icons together | Up to 3 MB for your account | Libraries ▸ Icon sets |
| Set name and icon name | Up to 60 characters | Libraries ▸ Icon sets |
| Set description | Up to 200 characters | Libraries ▸ Icon sets |

## How exported files are marked

| Export | Where the marking is |
| --- | --- |
| PDFs (reports, lists, tables, summaries) and pictures | **CONFIDENTIAL** on the page itself |
| Table CSV, the graph file, task and stream logs | In the file name, which ends `_CONFIDENTIAL` before its extension. The contents are left as plain data, so they open as before |
| Rows copied from a Table window (**Copy rows**) | The first line, *CONFIDENTIAL · For authorised investigation use only* |
| Other text copied to the clipboard (**Copy JSON**) | No marking: handle it as confidential |

## What is recorded when you export

Linkx keeps a record each time you take data out of it. The record says who exported, when, from which session and browser, what kind of export it was, and how many rows or pages it held. It does not hold the exported data itself.

| Export | Recorded as |
| --- | --- |
| **Download report** (the Evidence Report or a graph report) | Evidence report |
| Reports ▸ **Download list** | Reports list |
| Reports ▸ **Copy JSON** | Copied payload |
| Table ▸ export as CSV, or copy rows | Table rows |
| Table ▸ print or download as PDF | Table PDF |
| Graph ▸ export as JSON | Graph file |
| A snap, a print or a PDF of a graph or of charts | Snap |
| A task's or a stream's log download | Log |

Report, list and table PDFs print **Export record** and the record's number in their footer or header, when the record was made in time. With that number an administrator can find who made a file. The export itself never waits for the record: if the record cannot be made, your file is still produced, without the number.

## Privileges

Each access level gives a set of privileges, as the Service defines them. The table shows each privilege's key, how Linkx writes it in the Privileges popup, what it allows, and which levels hold it as delivered (V Viewer, A Analyst, M Manager, Ad Admin, S Superuser). An administrator can see the exact list of each level in Settings ▸ Users, beside each level.

| Privilege | Shown as | Allows | Levels |
|---|---|---|---|
| `session:create` | Session · create | Create analysis sessions | A, M, Ad, S |
| `session:read` | Session · read | Read analysis sessions | V, A, M, Ad, S |
| `config:read` | Config · read | Open Configuration and Libraries ▸ Rules, and read the configuration | V, A, M, Ad, S |
| `config:write` | Config · write | With `users:manage`: save, reset, export and import the configuration; upload and remove rules. Never given by hand | Ad, S |
| `domains:manage` | Domains · manage | Create domains, change their profile, deactivate and activate them. Never given by hand | S |
| `source:create` | Source · create | Open Source windows | A, M, Ad, S |
| `source:connect` | Source · connect | Connect sources and the graph tool; needed on every Source path | A, M, Ad, S |
| `source:disconnect` | Source · disconnect | Disconnect sources | A, M, Ad, S |
| `batch:query` | Batch · query | Search batch data and make dataframes; needed on every Source path, the live path too | A, M, Ad, S |
| `batch:upload` | Batch · upload | Upload batch files | A, M, Ad, S |
| `analysis:run` | Analysis · run | Run analyses (needed on every Source path); with `config:read`, switch the session's domain | A, M, Ad, S |
| `columns:override` | Columns · override | Use your own columns instead of the domain's | A, M, Ad, S |
| `mapping:override` | Mapping · override | Map columns for one dataframe, to fill missing fields | A, M, Ad, S |
| `graph:create` | Graph · create | Create and change graphs; without it an account is view-only | A, M, Ad, S |
| `graph:read` | Graph · read | Read graphs | V, A, M, Ad, S |
| `graph:link` | Graph · link | Run graph link analysis | A, M, Ad, S |
| `reports:read` | Reports · read | Read every kind of report: STR alerts, System reports and Service evidence | A, M, Ad, S |
| `reports:read_system` | Reports · read system | Read System reports and open their graphs | V, A, M, Ad, S |
| `reports:read_evidence` | Reports · read evidence | Read Service evidence and its versions, and open their graphs | V, A, M, Ad, S |
| `evidence:create` | Evidence · create | Save an analysis run as evidence | A, M, Ad, S |
| `evidence:edit` | Evidence · edit | Save a changed evidence graph as a new version | A, M, Ad, S |
| `alerts:feedback` | Alerts · feedback | Send findings back to the parent for an alert | A, M, Ad, S |
| `alerts:read_all` | Alerts · read all | See every alert, not only those assigned to you, and analyse any | M, Ad, S |
| `tasks:read_all` | Tasks · read all | See every analyst's tasks | M, Ad, S |
| `users:manage` | Users · manage | Manage users, levels and service accounts; Activity log; each domain's detection settings; pause and rewind Linkx Vigilance. Never given by hand | Ad, S |
| `superuser:manage` | Superuser · manage | Assign or remove the Admin and Superuser levels. Never given by hand | S |
| `alerts:ingest` | Alerts · ingest | Forward parent alerts to the Service | Service accounts only |
| `launch:issue` | Launch · issue | Issue launch tickets that open Linkx from the parent | Service accounts only |
| `auth:verify` | Auth · verify | Verify tokens | Service accounts only |

The Privileges popup may also list, under **Other**, privileges the Service uses between its own components (for example those starting with `ai:`, `ml:`, `risk_scoring:` or `rule_engine:`). They are meant for service accounts, and no access level holds them as delivered.

## Related

- [Users and privileges](#users)
- [Service accounts](#service-accounts)
- [Messages and what to do](#messages)
- [Glossary](#glossary)
