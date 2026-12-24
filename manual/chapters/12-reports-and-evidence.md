---
id: reports-and-evidence
title: Reports and evidence
part: Analysts
order: 24
summary: The Reports window's three lists, a record's details, run settings, the evidence report PDF and evidence versions.
windows: window/reports
requires: graph:create, reports:read, reports:read_system, reports:read_evidence
---

The **Reports** window gathers what other services and Linkx itself have found. Open it from the launcher (**Reports**).

![The Reports window](images/reports-window.png "Service evidence: anomaly, fraud score, band, run settings, status and date")

## Who can use it

| Account | What it sees |
| --- | --- |
| Analysts, managers, administrators | All three record tabs, and **My graphs**. |
| Supervisors (allowed to read every alert) | All three tabs, and **All alerts** on **Alert reports**. |
| View-only accounts | **System reports** and **Service evidence** only. **Alert reports** is hidden, as STR alerts are for accounts that may analyse. Graphs open read-only, and nothing is taken out: no **Download list**, **Download report** or **Copy JSON**. |

Saving a changed evidence graph as a new version needs the right to edit evidence.

**My graphs** shows for accounts that may make graphs. View-only accounts do not see it.

## The three tabs

| Tab | What it lists |
| --- | --- |
| **Alert reports** | Suspicious transaction report (STR) alerts forwarded by the parent case system, assigned to you or your team. Each can be analysed and answered (see [STR alerts](#alerts)). |
| **System reports** | What Linkx Vigilance, the automatic monitoring, found on its own. |
| **Service evidence** | Evidence produced for other services, and runs analysts saved as evidence, with a fraud score and band. |

A fourth tab, **My graphs**, holds the graphs you saved for yourself. It is not a list of records: see **My graphs** further down this chapter.

## Finding a record

| Control | Tabs | What it does |
| --- | --- | --- |
| **Search reports** | all | Finds records in the whole list, not only on the page shown: by id, by reference, or by any text in the record. The list updates a moment after you stop typing. |
| **Status** | all | **All statuses**, **Success / Completed**, **Error / Failed** or **Resolved**. |
| **Score band** | System reports, Service evidence | **All score bands**, **Fatal (90+)**, **Critical (80-89)**, **High (50-79)**, **Medium (20-49)**, **Low (0-19)**. |
| **From** / **To** date and time | System reports, Service evidence | Only records made from the **From** time up to, but not including, the **To** time. The times are your computer's. |
| **Requested by** | Service evidence | **All requesters**, **Service accounts** or **Analysts**. |
| **Assigned** | Alert reports, supervisors | **Assigned to me** or **All alerts**. |
| **Reset filters** | all | Back to the default filters. |
| **Sort** | all | **Newest first**, **Oldest first**; on scored tabs also **Highest fraud score** and **Lowest fraud score**. The whole list is sorted, not only the page shown; records without a score come last. |

The footer says which rows are shown (**Showing 1 to 50 of n**). Lists load **50** records a page; use **Previous page** and **Next page**. **Refresh** loads the list again.

### To download the list

1. Filter and sort the list as you want it.
2. Choose **Download list** in the footer. The **Download list** popup opens, with a preview of page 1.
3. Under **Entities**, choose **Identify leading entities by** if the listed name is not the one you want: for example **Account number**, **Entity ID** or **Title**. Only values the listed records hold are offered; a record without the chosen value keeps the name listed in the window. With nothing to choose, the part is not shown.
4. Under **Columns**, the popup says how many columns are chosen. Tick **All** to print every column; its box is half-marked while only some are chosen. To choose them one by one, choose **Choose columns…**: a second popup opens over the first. Tick the columns to print (columns marked **Optional** start unticked), then choose **Done**. The preview follows your choice.
5. Under **Page**, choose **Auto**, **Portrait** or **Landscape**. It starts on **Landscape**.
6. Choose **Download PDF** to save the file, or **Print** to open it in a new tab, ready to print.

The PDF holds the records listed on the page you are on, not the whole set. It is made in the bank's document frame:

| Part | What it says |
| --- | --- |
| Header | The tab, the search, filters and sort in use, the footer's own **Showing … of n** line, and the date and time it was made. |
| List | Each record as the window shows it: the same fraud score, score band, status and date. |
| **Leading entities in this list** | After the list: each leading entity, how often it appears, and the reference ID of its highest score. |
| Footer and watermark | **CONFIDENTIAL · For authorised investigation use only** on every page, the page number, and the **Export record** when the Service gave one (see *What is recorded when you export* in the reference chapter). |

A record made with an analyst's own settings says so beside its type, and the header carries a line explaining the mark.

## The columns

| Column | Tabs | Meaning |
| --- | --- | --- |
| **Type** | all | The kind of report. Service evidence saved in versions shows **Modified · version n** or **Reverted · version n** under it. |
| **Source** | all | The system that produced it. |
| **Anomaly type** | scored tabs | The rule or pattern that flagged it. |
| **Fraud score** | scored tabs | From 0 to 100. |
| **Score band** | scored tabs | **low**, **medium**, **high**, **critical** or **fatal**. When the Service gives no band, it follows the score. |
| **Reason** | scored tabs | Why it was flagged. |
| **Run settings** | when any row has them | **Domain's**, or the analyst's own settings (for example **Own columns**). Click it to see the details. |
| **Status** | all | Where the record stands. On **Alert reports**, the alert's answer (see [STR alerts](#alerts)). |
| **Date** | all | When it was made. |

Rows older than 180 days are shown dimmed: **Archived (older than 180 days)**. Their graph may be in cold storage.

| Score band | Range | Label in the details |
| --- | --- | --- |
| **low** | 0 to 19 | Low risk |
| **medium** | 20 to 49 | Moderate risk |
| **high** | 50 to 79 | High risk |
| **critical** | 80 to 89 | Critical risk |
| **fatal** | 90 to 100 | Fatal: highest risk |

## A record's details

Click a row (or press [[Enter]] on it) to open its details over the list. [[Esc]], × or a click outside closes them.

![A record's details](images/report-details.png "The account, the score, the flagged rules, the network, the record and its versions")

The top of the details shows the **Entity / Account**, the status, the domain, whether the beneficiary is blacklisted (when the record says), the source and date, and the **Fraud score** with its band on a scale from 0 to 100.

| Tab | What it shows |
| --- | --- |
| **Overview** | **Flagged rules** (or **Signals**) and the reason; **Score breakdown** (**Base score**, **Node bonus**, **Financial bonus** or **Volume bonus** for call data); **Network** (**Linked accounts**, **Relationships**, **Centrality**, **Max path**, **Analysis time**); **Record** (**ID**, **Ref ID**, **Trace ID**, **Run settings**); **History**. Parts the record does not have are left out. |
| **Analysis** | STR alerts only: the steps to answer the alert (see [STR alerts](#alerts)). |
| **Payload** | The record as the Service sent it, as JSON. **Copy JSON** copies it with the run settings. |

Each identifier has a copy button.

![The Payload tab](images/report-payload.png "The record as the Service sent it, ready to copy")

### The footer

| Button | What it does |
| --- | --- |
| **Download report** | The evidence report of this record, as a PDF. Available for System reports and Service evidence that have a graph. |
| **Open graph** | Opens the record's graph in a Graph window, or brings it to the front if open. |

**Open graph** changes its label to say why it cannot be used: **Checking graph…**, **Loading graph…**, **No graph available** or **Graph archived**. The hint beside it explains, for example "The graph is older than 180 days and was moved to cold storage by the Service".

A Service evidence graph opens as it was last saved, at its current version. The window is named **Evidence** and the reference; a system report's, **System report** and the reference.

## Run settings

Every record made from a run says what that run was made with: the domain's settings, or the analyst's own columns or column mapping.

![Run settings](images/report-run-settings.png "What the run was made with, as the Service recorded it when the run was queued")

### To see a record's run settings

1. Click the mark in the **Run settings** column, or open the record and choose **See what it used** beside **Run settings**.
2. Read the **Run settings** popup (its parts are in the table below).
3. Choose **Done**.

| Part | What it says |
| --- | --- |
| The lead | Whether the run used the domain's settings, the analyst's own (so its findings may differ from the domain's), or was not recorded. |
| **Run** | The **Domain**, who changed the settings (**Changed by**), and the **Thresholds**, **Preset**, **Mapping**, **Columns** and **Profile** versions. |
| **Own column mapping** | Each **Data column** and what it was **Read as**. |
| **Own columns** | Columns added to and removed from the fetch and search column lists. |
| **Fields missing in the data** | Fields the run looked for that were not in the data. |

> **Note:** Every export, report and saved version carries the settings of the runs behind it, so a result can always be traced to how it was made.

## The evidence report (PDF)

### To download an evidence report

1. Open a System report or Service evidence record that has a graph.
2. Choose **Download report**.
3. For Service evidence saved in versions, Linkx asks **Which version?**: **Version n** (the current one, stamped and with its history) or **The original**.
4. The **Generate evidence report** form opens. Fill or check the **Cover** (**Case ID**, **Analysis Reference ID**, **Date & Time of Report**, **Analyst / Investigator Details**, **System Flagged Rule**, **Graph Alert**, **Report title**, **Purpose**).
5. Under **Entities**, choose **Identify entities by**.
6. Under **Graph**, choose what the picture shows: **Order by**, **Direction**, **Orientation** and **Amount** (1 to 2,000 entities). For a graph with many overlapping links, try **Minimize crossed links** under **Orientation**.
7. Under **Analyst** and **Range**, edit the findings and choose how much goes in.
8. Choose **Generate PDF**. A notice confirms **Evidence report downloaded successfully.**

![The evidence report form](images/report-download.png "The cover, entities and the graph picture's options")

The evidence report always uses the automatic charts and default tables over the whole evidence graph, because it is the original record. It is drawn without opening a Graph window.

## Evidence versions

Service evidence is kept in versions. The original (**Version 0**) is the graph as the Service analysed it. Each time you save changes from the Graph window, a new version is added and the earlier ones stay.

| In the record's **History** | Meaning |
| --- | --- |
| **Version n** | The version's number. **Current** marks the one in use. |
| **The original** | Version 0, as the Service analysed it. |
| **Modified** | Saved with changes by an analyst. |
| **Reverted to the original** | Saved back to the original. |
| by …, date | Who saved it and when. |
| n entities, n links | Its size. |

### To save a changed evidence graph as a new version

1. Open the record and choose **Open graph**.
2. Make your changes in the Graph window.
3. Choose the save icon beside **Redo**. Its tooltip reads **Changed since version n: save to evidence as version n+1**.
4. A notice confirms the new version. The record's **History** lists it as **Current**.

A version keeps everything you made on the graph: added and grouped elements, notes and attachments, Customize edits and icons, positions, the window's settings and element filter, the items you pinned on this graph and the graph's saved views. Pinning an item or saving a view counts as a change to save. Whoever opens the version gets those pins and saved views added to their own.

If someone saved a version meanwhile, you are asked to keep yours or take theirs (see [The Graph window](#graph)).

### To go back to the original evidence

1. In the evidence's Graph window, choose **Reset graph**.
2. Choose **Back to the original evidence** and **Reset**.
3. The original is drawn. Choose the save icon to make it the current version.

> **Note:** An original older than 180 days is archived: it cannot be drawn or gone back to. The current version stays available.

## My graphs {#my-graphs requires=graph:create}

**My graphs** is where you keep graphs of your own: one you built from scratch, or one you reworked. They are kept by the Service for your account only, so they are there on any computer you sign in on.

A saved graph is **not evidence**. It never appears in **Service evidence**, and saving one never changes an evidence record. To change evidence, use **Save to evidence** in an evidence Graph window (see **Evidence versions** above).

> **Note:** While Linkx is entered without a personal sign-in, everyone shares one account, so everyone sees the same **My graphs** list. Once each person signs in as themselves, each list is that person's own.

![The My graphs tab](images/my-graphs-tab.png "Your saved graphs: version, entities, links and when each was last saved")

### To save a graph to My graphs

1. In the Graph window's toolbar, choose the save icon beside **Redo**. Its tooltip reads **Save to My graphs**.
2. In the popup, type a **Name**. A **Note** saying what this version is can be added.
3. Choose **Save**. The window takes the name, and a notice confirms it.

What is saved is everything made on the graph: entities and links, positions, styling, pins, saved views, settings and filters.

The **Table** and **Chart** windows linked to the graph are saved with it: how each was set up (columns, sorting, scope, the charts on the board and their colours), not their rows or figures. Those are worked out again from the graph when it is opened. Up to 4 are kept, as many as can be open beside the graph. Changing only a Table or Chart window does not mark the graph as changed: save the graph again to keep the new setup.

If the Source analysis is still running, the popup explains that the save keeps a snapshot of the currently loaded graph. Reload the graph to include later results before saving another version. The icon is greyed out while the graph is empty, still loading, or only partially loaded.

### To save it again

1. Change the graph. The save icon shows a dot.
2. Choose the save icon. The popup says **Saved as version n of this graph**.
3. Add a **Note** if you wish, and choose **Save**.

To keep it as a separate entry instead, tick **Save as a new graph instead** in the popup and give it its own name.

If the graph was saved from another window while you worked, Linkx asks **Saved elsewhere**. **Save mine** saves yours as the next version; the other stays in the history.

The save icon in a Graph window opened from **Service evidence** or from an STR alert is a different one: it saves to that evidence or alert, never to **My graphs**. The two are kept apart on purpose.

![Save to My graphs](images/my-graphs-save.png "Saving the next version of a graph the window already follows; tick the box to keep it as a new graph instead")

### To open, rename or delete a saved graph

1. Open **Reports** and choose the **My graphs** tab. From a Graph window, the folder icon beside the save icon (tooltip **My graphs**) takes you there directly.
2. Find the graph: **Search by name**, or change the sort.
3. Click its row. A popup shows the graph: its versions saved, entities and links, when it was created and last saved.
4. Choose an action in the popup's footer:

![A saved graph](images/my-graphs-details.png "A saved graph: its versions, size and dates, with Delete, Rename, Versions and Open")

| Action | What it does |
| --- | --- |
| **Open** | Draws the newest version in a Graph window, as it was saved, and opens the Table and Chart windows saved with it. If a window already shows it, that window comes to the front. |
| **Versions** | Lists the kept versions in the popup, with their date, size and note. **Open this version** draws an older one; saving it makes it the newest. |
| **Rename** | Type the new name and choose **Save name**. Windows showing the graph take the new name. |
| **Delete** | Asks first, then removes the graph and all its versions for good. |

The footer shows how many graphs you keep and how much space they use.

To pass a graph to a colleague, export it as a JSON file from its Graph window (**Export** ▸ **Export JSON**); they import it in theirs.

## Limits

| Limit | Value |
| --- | --- |
| Records per page | 50 |
| Archive age | 180 days |
| Graph picture in an evidence report | 1 to 2,000 entities |
| Evidence version (by default) | 20,000 entities, 50,000 links, 16 MB |
| A graph saved to My graphs | The same as an evidence version |
| Graphs in My graphs, per account | 200, and 512 MB in all (set by the administrator of the Service; the tab's footer shows yours) |
| Versions kept of a saved graph | The newest 20 (shown under a graph's **Versions**) |
| Saves to My graphs | 10 a minute |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Access denied**: "You do not have permission to view this report data." | Your account may not read these reports. | Ask an administrator. |
| **Check the dates** | The **To** time is the same as, or earlier than, the **From** time. Nothing is asked of the Service until this is put right. | Change one of the two times; the list loads by itself. |
| No **My graphs** tab, or the save icon says **Save to evidence** | Your account may not make graphs, or the window shows evidence or an STR alert, which have their own save. | Ask an administrator for graph access; in an evidence window use **Save to evidence**. |
| **Not saved**: the number of saved graphs, or the space, is used up | An account may keep 200 graphs and 512 MB. | Delete one you no longer need in **My graphs**, then save again. |
| **Not every window opened** when a saved graph opens | Graph, Chart and Table windows together are limited to 5 at a time. | Close a window, then use **Open as table** or **Open as chart** in the Graph window. |
| **Could not load reports** | The Service did not answer, or its answer could not be read. Linkx shows this instead of an empty list, so an empty list always means the Service said there are no records. | Choose **Retry**. |
| **No reports found**: "Try adjusting your filters or date range." | The filters exclude every record. | Choose **Reset filters**. |
| **No graph**: "No graph data found for this evidence report." | The record has no graph. | Use **Payload** and **Overview**. |
| **Incomplete graph**: "The Service delivered n entities and n links…" | The graph came only in part. | Load it again before relying on it. |
| **Unavailable**: "Failed to fetch graph data." | The graph could not be read. | Try again later. |
| **Graph archived** | The graph is older than 180 days. | The Service keeps it in cold storage; ask an administrator. |
| "Could not generate the evidence report: …" | The PDF could not be drawn. | Try again; choose a smaller **Amount** or **Range**. |
| **Error**: "Failed to generate PDF." | The list PDF could not be made. | Try again with fewer records. |
| **Copy failed**: "The clipboard is not available." | The browser blocked the clipboard. | Allow clipboard access, or select the JSON by hand. |
| "Someone saved another version meanwhile." | A version conflict. | Keep yours or take theirs when asked. |

## Related

- [STR alerts](#alerts)
- [The Graph window](#graph)
- [Tasks](#tasks)
