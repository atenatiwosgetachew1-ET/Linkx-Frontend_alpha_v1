---
id: reports-and-evidence
title: Reports and evidence
part: Analysts
order: 24
summary: The Reports window's three lists, a record's details, run settings, the evidence report PDF and evidence versions.
---

The **Reports** window gathers what other services and Linkx itself have found. Open it from the launcher (**Reports**).

![The Reports window](images/reports-window.png "Service evidence: anomaly, fraud score, band, run settings, status and date")

## Who can use it

| Account | What it sees |
| --- | --- |
| Analysts, managers, administrators | All three tabs. |
| Supervisors (allowed to read every alert) | All three tabs, and **All alerts** on **Alert reports**. |
| View-only accounts | **System reports** and **Service evidence** only. **Alert reports** is hidden, as STR alerts are for accounts that may analyse. Graphs open read-only, and nothing is taken out: no **Download list**, **Download report** or **Copy JSON**. |

Saving a changed evidence graph as a new version needs the right to edit evidence.

## The three tabs

| Tab | What it lists |
| --- | --- |
| **Alert reports** | Suspicious transaction report (STR) alerts forwarded by the parent case system, assigned to you or your team. Each can be analysed and answered (see [STR alerts](#alerts)). |
| **System reports** | What Linkx Vigilance, the automatic monitoring, found on its own. |
| **Service evidence** | Evidence produced for other services, and runs analysts saved as evidence, with a fraud score and band. |

## Finding a record

| Control | Tabs | What it does |
| --- | --- | --- |
| **Search reports** | all | Narrows the loaded page at once as you type. |
| **Status** | all | **All statuses**, **Success / Completed**, **Error / Failed** or **Resolved**. |
| **Score band** | System reports, Service evidence | **All score bands**, **Fatal (90+)**, **Critical (80-89)**, **High (50-79)**, **Medium (20-49)**, **Low (0-19)**. |
| **From** / **To** date and time | System reports, Service evidence | Only records made in that period. |
| **Requested by** | Service evidence | **All requesters**, **Service accounts** or **Analysts**. |
| **Assigned** | Alert reports, supervisors | **Assigned to me** or **All alerts**. |
| **Reset filters** | all | Back to the default filters. |
| **Sort** | all | **Newest first**, **Oldest first**; on scored tabs also **Highest fraud score** and **Lowest fraud score**. |

The footer says which rows are shown (**Showing 1 to 50 of n**). Lists load **50** records a page; use **Previous page** and **Next page**. **Refresh** loads the list again.

### To download the list

1. Filter and sort the list as you want it.
2. Choose **Download list** in the footer.
3. A PDF of the records shown is saved. A notice confirms **Reports list downloaded successfully.**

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
6. Under **Graph**, choose what the picture shows: **Order by**, **Direction**, **Orientation** and **Amount** (1 to 2,000 entities).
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

If someone saved a version meanwhile, you are asked to keep yours or take theirs (see [The Graph window](#graph)).

### To go back to the original evidence

1. In the evidence's Graph window, choose **Reset graph**.
2. Choose **Back to the original evidence** and **Reset**.
3. The original is drawn. Choose the save icon to make it the current version.

> **Note:** An original older than 180 days is archived: it cannot be drawn or gone back to. The current version stays available.

## Limits

| Limit | Value |
| --- | --- |
| Records per page | 50 |
| Archive age | 180 days |
| Graph picture in an evidence report | 1 to 2,000 entities |
| Evidence version (by default) | 20,000 entities, 50,000 links, 16 MB |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Access denied**: "You do not have permission to view this report data." | Your account may not read these reports. | Ask an administrator. |
| **Could not load reports** | The Service did not answer. | Choose **Retry**. |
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
