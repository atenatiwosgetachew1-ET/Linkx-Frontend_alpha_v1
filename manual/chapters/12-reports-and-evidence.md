---
id: reports-and-evidence
title: Reports and evidence
part: Analysts
order: 24
summary: What the Reports window is for, who sees which tabs, opening it (also from Tasks, STR notices, Linkx Vigilance and the parent application), the tabs, finding a record, paging, the columns, the list's states, Refresh and Download list.
windows: window/reports
requires: graph:create, reports:read, reports:read_system, reports:read_evidence
---

The **Reports** window gathers what other services and Linkx itself have found: the STR alerts the parent case system forwards, what Linkx Vigilance flagged, and the evidence made for other services or saved by analysts. Its heading reads **Reports**, with the line *Alerts forwarded by the parent service, automated system findings and evidence produced for sibling services.*

This chapter covers the window and its lists. What you do with one record, and your own saved graphs, are in two other chapters:

- [A report record](#report-record): a record's details, **Open graph**, run settings, the evidence report PDF and evidence versions.
- [My graphs](#my-graphs): the graphs you saved for yourself.

![The Reports window](images/reports-window.png "Service evidence: anomaly, fraud score, band, run settings, status and date")

## Who can use it {#who}

Reports is for accounts that hold any one of `graph:create`, `reports:read`, `reports:read_system` or `reports:read_evidence`. Which tabs you see depends on which of them you hold:

| Your account holds | Tabs you see |
| --- | --- |
| `reports:read` | **Alert reports**, **System reports** and **Service evidence**. |
| `reports:read_system` | **System reports**. |
| `reports:read_evidence` | **Service evidence**. |
| `graph:create` and none of the three above | **Alert reports**, **System reports** and **Service evidence**. The Service decides what each list gives you: a list it refuses shows **Access denied**. |
| `graph:create` | **My graphs** as well, after the record tabs. |

View-only accounts (the **Viewer** role, with `reports:read_system` and `reports:read_evidence`) see **System reports** and **Service evidence** only: no **Alert reports**, as STR alerts are for accounts that may analyse, and no **My graphs**. They take nothing out of the window: there is no **Download list**, **Download report** or **Copy JSON**, and graphs open read-only.

Supervisors who may read every alert (`alerts:read_all`) also get **Assigned** on **Alert reports**, to see **All alerts** instead of only their own.

An account that holds none of the four rights has no **Reports** button in the launcher, no **Reports** option in the central panel and no **Open Reports** on the system panel. If a link sends you to a tab your account may not read, the window opens on the first tab you may read instead; for example, a view-only account sent to **Alert reports** lands on **System reports**.

## Opening the window {#opening}

There is one Reports window at a time. Each of these opens it, or brings it to the front if it is already open:

| From | What it opens |
| --- | --- |
| The launcher's **Reports** button | The window. A new window starts on **Alert reports**, or on the first tab you may read. Its badge counts new STR alerts and reports that arrived while Reports was not the window in front, and clears when Reports comes to the front. |
| **Reports** in the central panel, beside **Tasks** | The same, with the same badge. Shown only to accounts that have the launcher's **Reports** button. |
| **Open Reports** on the system panel's **Your STR alerts** or **Team STR alerts** card | The window. Shown only to accounts that have the launcher's **Reports** button. |
| **Open in Reports** on a task (Tasks window) | **Service evidence**, with **Requested by** set to **Analysts** and the evidence the task was saved as chosen. See [Keeping a run's results](#tasks-keeping). |
| **Open in Reports** on an STR alert notice | **Alert reports**, with that alert chosen. See [STR alerts](#alerts). |
| **Show findings** in Settings ▸ Linkx Vigilance | **System reports**, in a window titled **Vigilance findings**. See [Linkx Vigilance](#linkx-vigilance). |
| A run in the Linkx Vigilance audit log | **System reports**, titled **Vigilance findings**, with the date and time fields set to that run's window, widened by 5 minutes at each end. The rows that run flagged are marked; point at one to read *Flagged from the Vigilance audit run*. |
| The folder icon **My graphs** in a Graph window | The **My graphs** tab. See [My graphs](#my-graphs). |
| Opening Linkx from the parent application for a record | **Service evidence**, with that record chosen, and its graph in a Graph window. See [Welcome to Linkx](#welcome). |

When a link names a record, its details open over the list as soon as the list holds it. See [The record asked for is not on this page](#not-on-page) when it does not.

### A link replaces what the window was showing {#link-replaces}

Each link above is a new request. When Reports is already open, the request does not add to what the window was showing; it replaces it:

- The list loads again from the Service, on the tab the link names, from the first page.
- The filters go back to their defaults, then take only what the new link gives: a Vigilance run's dates, or **Requested by** from a task. Dates, a chosen record or a requester left by an earlier link do not come back. For example, after a Vigilance run, **Open in Reports** on a task shows the saved evidence without that run's dates.
- The record the link names is chosen; a record chosen by an earlier link is not.
- A link with a title (**Vigilance findings**) gives the window that title. The next link without one takes that title away again. A label you typed for the window yourself stays.

### Where the window was {#where-it-was}

The window remembers where you were: the tab, the filters, the page, the record open and its details tab. Switching to another docked window and back brings it back as it was, and the last page of each tab shows at once while it loads again.

When your workspace is restored, Reports comes back with its tab, filters (not the search), page and the record you had open. The marked rows of a Vigilance run are not kept.

## The three tabs {#tabs}

| Tab | What it lists |
| --- | --- |
| **Alert reports** | Suspicious transaction report (STR) alerts forwarded by the parent case system, assigned to you or your team. Each can be analysed and answered (see [STR alerts](#alerts)). |
| **System reports** | What Linkx Vigilance, the automatic monitoring, found on its own. Scored. |
| **Service evidence** | Evidence produced for other services, and runs analysts saved as evidence. Scored. Evidence saved in versions shows its version under its type. |

**System reports** and **Service evidence** are the *scored* tabs: their records carry a fraud score and band, they have the **Score band** and date filters, and their records can open a graph.

A fourth tab, **My graphs**, holds the graphs you saved for yourself. It is not a list of records and has its own search, sort and footer: see [My graphs](#my-graphs).

When you change tab:

- the record that was open closes, and the list starts on its first page;
- the search and filters you set stay, where the new tab has them;
- the marked rows of a Vigilance run are no longer marked;
- going to **Alert reports** with **Highest fraud score** or **Lowest fraud score** chosen sets the sort back to **Newest first**, as that tab has no scores.

### Alert reports and STR alerts {#alert-reports requires=reports:read,graph:create}

With STR alerts on, **Alert reports** lists the alerts the Service holds for you: **Assigned to me**, or with **Assigned** on **All alerts**, everyone's. Linkx loads the newest alerts and works on them in the window: it searches, filters, sorts and pages them itself, rather than asking the Service again.

Above an alert list, a note reads: ***STR alerts use the domain’s settings only.*** *An analyst’s own columns or column mapping are not used for them, because their findings go to the parent service.*

With STR alerts off, **Alert reports** is a plain list of the reports the parent service sent, with **Type**, **Source**, **Status** and **Date**, filtered and paged by the Service like the other tabs. The note is not shown.

## Finding a record {#finding}

The controls above the list narrow and order it. On **System reports**, **Service evidence**, and **Alert reports** with STR alerts off, the Service applies them to the whole list before the page is cut, so a search finds records on every page, not only the one shown.

| Control | Tabs | What it does |
| --- | --- | --- |
| **Search reports** | all | Finds records by id, reference or text in the record. The list asks again a moment after you stop typing, from the first page. |
| **Status** | all | **All statuses**, **New**, **Flagged**, **Investigating** or **Resolved**: the statuses the Service keeps. On **Alert reports** with STR alerts on, the statuses the alerts in the list have (see below). |
| **Score band** | System reports, Service evidence | **All score bands**, **Fatal (90+)**, **Critical (80-89)**, **High (50-79)**, **Medium (20-49)**, **Low (0-19)**. |
| Date and time, *to*, date and time | System reports, Service evidence | Only records made from the first time up to, but not including, the second. The times are your computer's. Screen readers name the fields **From date and time** and **To date and time**. |
| **Requested by** | Service evidence | **All requesters**, **Service accounts** or **Analysts**. Older evidence with no requester counts as **Service accounts**. |
| **Assigned** | Alert reports, accounts that may read every alert | **Assigned to me** or **All alerts**. |
| **Reset filters** | all | Back to the defaults (see below). |
| Sort | all | **Newest first**, **Oldest first**; on scored tabs also **Highest fraud score** and **Lowest fraud score**. Records without a score come last. |

Changing any filter goes back to the first page, and takes away the marks of a Vigilance run.

### Search {#search}

Type in **Search reports**. The list asks the Service again a moment (about a third of a second) after you stop typing. Clear the box (× in the box) to list everything again.

On **Alert reports** with STR alerts on, the search looks in each alert's id, reference, type, source, anomaly type and reason, its subject or title, the account number and entity ID, and the name of the person it is assigned to.

### Status on Alert reports {#alert-status}

With STR alerts on, **Status** on **Alert reports** offers **All statuses** and then each status the alerts in the list have, from A to Z, for example **Awaiting analysis**, **Feedback sent** or **Suspicious**. It shows only alerts with that status as listed in the **Status** column. A status you chose stays in the menu even when no alert has it any more.

### Dates {#dates}

The two date and time fields, with *to* between them, show only on the scored tabs. Leave one empty to have no limit on that side. If the second time is not later than the first, both fields are marked, nothing is asked of the Service, and the list says **Check the dates**: *The **To** time must be later than **From**. Change one of them to see the reports.*

### Assigned {#assigned requires=alerts:read_all}

**Assigned** shows on **Alert reports** while STR alerts are on, for accounts that may read every alert. Choosing it loads the alert list again for that choice, from the first page.

If the Service refuses **All alerts**, **Assigned** goes back to what the list still holds, and the reason shows beside the filters, for example *Your account cannot see every alert.* or *The alerts could not be loaded from the Service.*

### Reset filters and sort {#reset-sort}

**Reset filters** (the circular arrow) empties the search and sets **All statuses**, **All score bands**, no dates, **All requesters** and **Newest first**. It goes back to the first page and takes away the marks of a Vigilance run. It does not change **Assigned**.

The sort button (two arrows) shows the sort in its tooltip, for example **Sort: Newest first**, and is marked when the sort is not **Newest first**. Click it to open the menu; the sort in use has a tick. Choose one, or press [[Esc]] or click outside to close the menu. The Service sorts the whole list, then cuts the page.

### To find a record {#to-find}

1. Choose the tab.
2. Type part of its id or reference in **Search reports**, or narrow the list with **Status**, **Score band**, the dates or **Requested by**.
3. Choose a sort, for example **Highest fraud score**.
4. Click the record's row to open it. See [A report record](#report-record).

## Pages {#paging}

Lists show **50** records a page. The footer says which are shown, for example **Showing 1 to 50 of 120**. Use **Previous page** and **Next page** (the arrows on the right of the footer). Changing page closes the record that was open.

Point at a greyed arrow to read why: *Previous page: this is the first page.*, *Next page: this is the last page.*, or *Wait for the list to load.*

On **Alert reports** with STR alerts on, the alerts are paged in the window, 50 a page, in the same way. When **Search reports** or **Status** hides some of the alerts, the footer adds **(Filtered)**, for example **Showing 1 to 12 of 12 (Filtered)**. When the Service holds more alerts than it sent, the footer also says so, for example *Showing the latest 50 of 80 alerts.*

### The record asked for is not on this page {#not-on-page}

A link that names a record (a task's **Open in Reports**, an STR alert notice, the parent application) chooses that record in the list. When the list has loaded and the record is not in it, a note above the list says so, with its id:

*The record asked for (**…**) is not on this page: search for it by its id.*

This happens when the record is not on the first page, or is outside the filters. Type the id in **Search reports**. The note goes away once the record is found, when you choose another record, or when you change tab.

## The columns {#columns}

| Column | Tabs | Meaning |
| --- | --- | --- |
| **Type** | all | The kind of report. Service evidence saved in versions shows **Modified · version n** or **Reverted · version n** under it. |
| **Source** | all | The system that produced it. |
| **Anomaly type** | scored tabs | The rule or pattern that flagged it (or the flagged rules). Point at it to read it whole. |
| **Fraud score** | scored tabs | From 0 to 100. A record with no fraud score shows its network centrality score as a percentage instead, for example **72%**. |
| **Score band** | scored tabs | **low**, **medium**, **high**, **critical** or **fatal**. When the Service gives no band, it follows the score shown. |
| **Reason** | scored tabs | Why it was flagged. Without a reason from the Service: **Beneficiary Blacklisted** or **Flagged Network Activity** where the record says so. Point at it to read it whole. |
| **Run settings** | when any row on the page has them | **Domain’s**, or the analyst's own settings (for example **Own columns**). Click it to see the run settings without opening the record. |
| **Status** | all | Where the record stands. Its dot shows the kind: success (**completed**, **success**, **new**), error (**failed**, **error**, **flagged**), **resolved**, or pending for any other. On **Alert reports**, the alert's answer (see [STR alerts](#alerts)). |
| **Date** | all | When it was made, in your computer's date format. |

A dash (**—**) means the record has no value there.

Rows older than 180 days are shown dimmed; point at one to read *Archived (older than 180 days)*. Their graph may be in cold storage.

| Score band | Range | Label in the details |
| --- | --- | --- |
| **low** | 0 to 19 | Low risk |
| **medium** | 20 to 49 | Moderate risk |
| **high** | 50 to 79 | High risk |
| **critical** | 80 to 89 | Critical risk |
| **fatal** | 90 to 100 | Fatal: highest risk |

### Opening a record {#open-record}

Click a row, or move to it with [[Tab]] and press [[Enter]] or [[Space]], to open its details over the list. From the details you can open its graph, see its run settings and, on the scored tabs, choose **Download report** for its evidence report PDF. All of this is in [A report record](#report-record).

## While the list loads, and when it cannot {#states}

The list never shows a failure as an empty list: **No reports found** always means the Service answered, and there was nothing to show.

| You see | When | What to do |
| --- | --- | --- |
| *Loading reports…* | The tab has nothing to show yet. When it already shows rows, they stay while the list loads again, and the **Refresh** icon turns. | Wait. |
| *Loading alerts…* | **Alert reports**, while the alert list loads for the first time. | Wait. |
| **Could not load alerts**, the reason, and **Retry** | The alert list could not be loaded, for example *The alerts could not be loaded from the Service.* | Choose **Retry**. |
| **Access denied**: *You do not have permission to view this report data.* | The Service refused this list for your account. | Ask an administrator. |
| **Check the dates** | The second time is not later than the first. | Change one of the times; the list loads by itself. |
| **Could not load reports**, the reason, and **Retry** | The list could not be loaded. The reasons are listed below. | Do what the reason says, then choose **Retry**. |
| **No reports found** and a line under it | The Service answered with no records. The line says why (below). | Change the filters, or nothing to do. |

The reasons under **Could not load reports**:

| Reason | Meaning |
| --- | --- |
| *These dates could not be used. Check the From and To times, then try again.* | The Service refused the dates. |
| *This combination of filters could not be used. Change or clear a filter, then try again.* | The Service refused the filters or the sort. |
| *The Service’s answer could not be read. Nothing is shown from it; try again.* | The answer was not a list. |
| The Service's own message, or *The reports request failed.* | Anything else. |

The line under **No reports found**:

| Line | When |
| --- | --- |
| *Try adjusting your filters or date range.* | **System reports** or **Service evidence**, with a search, **Status**, **Score band**, dates or **Requested by** narrowing the list. |
| *Try another search or status.* | **Alert reports**, with a search or **Status** narrowing the list. |
| *No STR alert is assigned to you.* | **Alert reports**, **Assigned to me** (or no **Assigned**), with nothing narrowing the list. |
| *There are no STR alerts yet.* | **Alert reports**, **All alerts**, with nothing narrowing the list. |
| *There are no alert reports yet.* | **Alert reports** with STR alerts off, with nothing narrowing the list. |
| *There are no system reports yet.* | **System reports**, with nothing narrowing the list. |
| *There is no service evidence yet.* | **Service evidence**, with nothing narrowing the list. |

## Refresh {#refresh}

**Refresh** in the footer loads the list again from the Service, with the same tab, filters and page. On **Alert reports** with STR alerts on, it loads the alert list again for your **Assigned** choice. It is greyed while the list loads (*Loading the list…*).

## Downloading the list {#download-list requires=graph:create}

**Download list** in the footer makes a PDF of the records listed on the page you are on, not the whole set. View-only accounts do not have it. It is greyed while the list loads (*Wait for the list to load.*) or when no record is listed (*No reports listed to download.*).

![Download list](images/reports-download-list.png "The records listed, how leading entities are named, the columns and the page")

### To download the list {#to-download-list}

1. Filter and sort the list as you want it, and go to the page you want.
2. Choose **Download list**. The **Download list** popup opens (**NBE LinkX Reports list**), with a preview of page 1.
3. Under **Rows** there is one choice: **The records listed**, with their number and *This page, as filtered and sorted*.
4. Under **Entities**, choose **Identify leading entities by** if the name listed is not the one you want: **As listed in the window**, **Title**, **Top account**, **Entity ID**, **Account number**, or a property of the leading entity (**Entity property: …**). Only values the listed records hold are offered; a record without the chosen value keeps the name listed in the window. With nothing to choose, the part is not shown.
5. Under **Columns**, the popup says how many columns are chosen, for example **9 of 13 chosen**. Tick **All** to print every column; its box is half-marked while only some are chosen. To choose them one by one, choose **Choose columns…**: a second popup, **Columns**, opens over the first. Tick the columns to print (columns marked **Optional** start unticked), then choose **Done**. With no column ticked, it says *Choose at least one column.*; otherwise *The preview follows your choice.*
6. Under **Page**, choose **Auto** (*Landscape past n columns*), **Portrait** (*A4 upright*) or **Landscape** (*A4 on its side*). It starts on **Landscape**.
7. Choose **Download PDF** to save the file, or **Print** to open it in a new tab, ready to print. **Download PDF** is the main button: pressing [[Enter]] in the popup downloads.

A notice confirms **Success**: *Reports list downloaded successfully.* The file is named after the tab: `linkx_parent_list.pdf` (Alert reports), `linkx_xvigilance_list.pdf` (System reports) or `linkx_evidence_list.pdf` (Service evidence).

**Print** opens a tab titled *Preparing the list…* at once and fills it with the PDF. If the browser does not open a new tab, the PDF is downloaded instead: **Print list**: *The browser did not open a new tab: the PDF was downloaded instead; print it from there.*

**Cancel**, × or [[Esc]] closes the popup; in the **Columns** popup, [[Esc]] closes that popup first. While the PDF is made (*Making the PDF…*, **Making…**, **Opening…**), the popup cannot be closed. **Download PDF** and **Print** are greyed with no column chosen; point at them to read why (*Choose a column to print.*).

| Columns the PDF can hold | Starts |
| --- | --- |
| **No.**, **Leading entity (Account / ID)** (**Leading entity (MSISDN / ID)** for call data), **Report ID**, **Reference ID**, **Type** | Ticked |
| **Source** | Ticked on **Alert reports**; **Optional** on the scored tabs |
| **Anomaly type**, **Reason** | **Optional** (scored tabs only) |
| **Fraud score**, **Score band** | Ticked (scored tabs only) |
| **Run settings** | **Optional** |
| **Status**, **Date** | Ticked |

When more columns are chosen than fit across one page, the popup says how the PDF continues, for example *11 columns: printed in about 2 page sets, Label repeated in each (no column narrower than 28 mm). Landscape needs fewer.* (or *Untick columns for fewer.*). The preview's caption gives the rows, columns and paper, and *Page 1, as a preview; the column header repeats on every page.*

The PDF is made in the bank's document frame:

| Part | What it says |
| --- | --- |
| Header | **LINKX ·** and the tab's name; **Reports ·** the tab, then the search, filters, dates, requester and sort in use, in the words of their controls; the footer's own **Showing … of n** line (with **(Filtered)** when it says so); and the date and time it was made. |
| List | Each record as the window shows it: the same fraud score, score band, status and date. |
| **Leading entities in this list** | After the list: each leading entity (**No.**, the entity, **Appearances**, **Reference ID of its highest score**). |
| Footer and watermark | **CONFIDENTIAL · For authorised investigation use only** on every page, the page number, and the **Export record** when the Service gave one (see *What is recorded when you export* in the [Reference](#reference)). |

A list with records made with an analyst's own settings carries a line explaining the mark: *Records marked beside their type were made with an analyst’s own columns or column mapping, or it was not recorded whether they were.*

If the PDF cannot be made, a notice says **Error**: *Failed to generate PDF:* and the reason, or *Failed to generate PDF.* when there is none.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Records a page | 50 (also on **Alert reports**) |
| Archive age | Rows older than 180 days are shown as archived |
| Vigilance run window | The run's window, widened by 5 minutes at each end |
| Download list | The records on the page shown |

More limits are in the [Reference](#reference).

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| No **Reports** button, no **Reports** option in the central panel | Your account holds none of the rights Reports needs. | Ask an administrator. |
| No **Alert reports** tab | Your account may not read STR alerts (for example, a view-only account). | Ask an administrator if you need it. |
| **Access denied**: *You do not have permission to view this report data.* | The Service refused this list for your account. | Ask an administrator. |
| **Check the dates** | The second time is the same as, or earlier than, the first. Nothing is asked of the Service until this is put right. | Change one of the two times; the list loads by itself. |
| **Could not load reports** | The Service did not answer, refused the request, or its answer could not be read. | Do what the reason says, then choose **Retry**. |
| **No reports found** | Nothing matches, or the tab has no records. The line under it says which. | If it names filters, choose **Reset filters**. |
| *The record asked for (…) is not on this page: search for it by its id.* | The record a link named is not on the first page, or not within the filters. | Type its id in **Search reports**. |
| A Vigilance window shows older or newer records than the run | The dates are widened by 5 minutes at each end. | The run's own records are the marked rows. |
| **Assigned** goes back to **Assigned to me**, with a reason beside it | The Service refused **All alerts**. | Ask an administrator if you need it. |
| **Download list** is greyed | The list is loading, or no record is listed. | Wait, or change the filters. |
| **Print list**: *The browser did not open a new tab…* | The browser blocked the new tab. | Print the downloaded PDF, or allow pop-ups for Linkx. |
| **Error**: *Failed to generate PDF: …* | The list PDF could not be made. | Try again; if the reason names a column or a value, untick that column. |

Messages about a record, evidence versions, the evidence report and My graphs are in [Messages and what to do](#messages/reports-messages).

## Related

- [A report record](#report-record)
- [My graphs](#my-graphs)
- [STR alerts](#alerts)
- [Linkx Vigilance](#linkx-vigilance)
- [Keeping a run's results](#tasks-keeping)
- [The Graph window](#graph)
