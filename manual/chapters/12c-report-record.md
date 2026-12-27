---
id: report-record
title: A report record
part: Analysts
order: 24.1
summary: One record of the Reports window in detail: its details popup, Copy JSON, Open graph, run settings, the evidence report PDF and evidence versions.
windows: window/reports
requires: graph:create, reports:read, reports:read_system, reports:read_evidence
---

Click a row in the [Reports](#reports-and-evidence) window's list, or press [[Enter]] on it, to open the record's details in a popup over the list. The list keeps its full width behind it. From the details you can:

1. Read who the record is about, its fraud score and its status, at the top.
2. Read its findings, its identifiers and its history on **Overview**, the steps of an STR alert on **Analysis**, and the record as the Service sent it on **Payload**.
3. See what its run was made with (**Run settings**).
4. Open its graph (**Open graph**), or download its evidence report as a PDF (**Download report**).
5. For Service evidence, save a changed graph as a new version, and read its versions.

For the list, the tabs, the filters and **Download list**, see [Reports and evidence](#reports-and-evidence). For the graphs you keep for yourself, see [My graphs](#my-graphs).

![A record's details](images/report-details.png "The account, the score, the flagged rules, the network, the record and its versions")

## Who can use it {#who-can-use}

| Account | What it can do with a record |
| --- | --- |
| Analysts, managers, administrators | Everything in this chapter. |
| Accounts whose right to edit evidence was taken away by hand | Everything except saving evidence versions and going back to the original evidence. |
| View-only accounts | Read the details of **System reports** and **Service evidence**, see the run settings and open graphs read-only. Nothing is taken out: no **Copy JSON** and no **Download report**. |

## The details popup {#record-details}

The popup's title is the record's type, for example **evidence**, or **Report** when the record has none. Under it is **Report #** and the record's id.

[[Esc]], × (**Close (Esc)**) or a click outside closes the popup. While the evidence report form is open over it, the popup cannot be closed: close the form first. When a **Run settings** popup is open over the details, [[Esc]] closes only that one.

The popup takes the colour of the record's score band; an STR alert takes the colour of its verdict.

When you choose another record, its details open on **Overview**.

### The top of the details {#details-hero}

| Part | What it shows |
| --- | --- |
| **Entity / Account** | Who the record is about: the account number, else the entity's id, else the record's leading entity. **—** when there is none. |
| Status | Where the record stands, for example **Flagged** or **Resolved**. For an analysed STR alert, its verdict. |
| Domain | The record's domain, when it has one. |
| **Blacklisted** or **Not blacklisted** | Whether the beneficiary is blacklisted. Shown only when the record says. |
| Source and date | The system that produced the record, and when. |
| **Fraud score** | The score, out of 100 (**/ 100**), with its band and the band's label, for example **high** and **High risk**. A score the Service gives as words shows as words. Records without a score and a band do not show this part. |
| Scale | A bar from 0 to 100 (marked 0, 20, 50, 80, 90 and 100), in the five band colours, lit up to the score. Shown only with a score in figures. |

| Band | Range | Label |
| --- | --- | --- |
| **low** | 0 to 19 | Low risk |
| **medium** | 20 to 49 | Moderate risk |
| **high** | 50 to 79 | High risk |
| **critical** | 80 to 89 | Critical risk |
| **fatal** | 90 to 100 | Fatal: highest risk |

### The tabs {#details-tabs}

| Tab | What it shows |
| --- | --- |
| **Overview** | The record's findings, its identifiers, its run settings and its history. A small number on the tab counts the flagged rules (or signals). |
| **Analysis** | STR alerts only: the steps to analyse and answer the alert. See [STR alerts](#alerts). |
| **Payload** | The record as the Service sent it, as JSON. |

With a tab chosen, [[←]] and [[→]] move to the previous or next tab.

### Overview {#details-overview}

**Overview** shows these parts, from top to bottom. Parts the record does not have are left out.

| Part | What it shows |
| --- | --- |
| **Flagged rules** | The rules that flagged the record, and the reason. Without rule names, the part is called **Signals** and shows the anomaly type. |
| **Score breakdown** | How the score was made: **Base score**, **Node bonus**, and **Financial bonus** (**Volume bonus** for call data), as one bar and as figures. **Config** and a number say which settings version scored it. |
| **Network** | The figures the record has: **Linked accounts**, **Relationships**, **Centrality**, **Max path**, **Analysis time**. |
| **Record** | **ID** and **Ref ID**; **Trace ID** too, when it differs from both. Each has a copy button (**Copy ID**, **Copy Ref ID**, **Copy trace ID**), which reads **Copied** for a moment after a copy. The buttons are not shown when the browser has no clipboard. |
| **Run settings** | What the run behind the record was made with: **The domain’s settings**, or a mark such as **Own columns**. **See what it used** opens the details. See [Run settings](#run-settings). |
| **History** | For Service evidence, its versions (see [The History section](#version-history)). For an STR alert, the alert's history (see [STR alerts](#alerts)). System reports have none. |

### Payload {#details-payload}

**Payload** shows the record as the Service sent it, as coloured JSON. The bar above it says how long it is, for example **42 lines of JSON**, or **Empty**. A record without a payload shows "No payload."

![The Payload tab](images/report-payload.png "The record as the Service sent it, ready to copy")

### Copy JSON {#copy-json requires=graph:create}

**Copy JSON** copies the payload to the clipboard, with what the run was made with added, so the copy says how it was made. It is greyed when the payload is empty. The copy is recorded by the Service as an export (see [Reference: limits and privileges](#reference)). View-only accounts do not see the button.

#### To copy a record's JSON

1. Open the record and choose the **Payload** tab.
2. Choose **Copy JSON**.
3. A notice **Copied** says "Payload copied to clipboard."

If the browser has no clipboard, or refuses it, a notice **Copy failed** says "The clipboard is not available." This happens, for example, on a page not served over a secure connection. Allow clipboard access, or select the JSON by hand.

## The footer {#details-footer}

The popup's footer has a hint on the left and the record's buttons on the right:

| Button | What it does | Who sees it |
| --- | --- | --- |
| **Download report** | Makes the record's evidence report as a PDF. Reads **Preparing…** while it gets ready. See [The evidence report](#evidence-report). | Not view-only accounts. |
| **Open graph** | Opens the record's graph in a Graph window. See [Open graph](#open-graph). | Everyone who can read the record. |

When neither button can be used, for example for an STR alert or a record without a graph, the buttons are not shown.

The hint says what the buttons do or why they cannot be used:

| Hint | When |
| --- | --- |
| "The Evidence Report of this evidence, as the Service analysed it (PDF)" | The graph can be opened, and the evidence was never changed. |
| "The Evidence Report of this evidence, at its current version (PDF)" | The graph can be opened, and the evidence was saved in versions. |
| "This alert’s graph and results are in its steps above: analyse it to build them." | An STR alert. Its graph is built in its **Analysis** steps. |
| The **Open graph** tooltip (below) | Otherwise, and always for view-only accounts. |

**Download report** is greyed until the graph can be opened. Its tooltip then reads "Checking whether this record has a graph…" while the graph is being checked, and "Available for System reports and Service evidence with a graph" otherwise.

## Open graph {#open-graph}

**Open graph** opens the record's graph in a Graph window. It is offered for **System reports** and **Service evidence**. The window is named **Evidence** and the reference, or **System report** and the reference. If a Graph window already shows that graph, it comes to the front instead.

A Service evidence graph opens at its current version, as it was last saved: its positions, its view settings, its pins and its saved views.

### To open a record's graph

1. Open the record.
2. Wait while the label reads **Checking graph…**.
3. Choose **Open graph**. While the graph loads, a notice **Loading** says "Checking evidence graph data…", and the label reads **Loading graph…**. If the Service queues the request, a notice **Queued** says "Evidence graph request is queued…".
4. The Graph window opens. See [The Graph window](#graph).

### What Open graph says {#open-graph-states}

| Label | Tooltip | What it means |
| --- | --- | --- |
| **Open graph** | "View the graph in a new Graph window" | The graph can be opened. |
| **Checking graph…** | "Checking graph data availability…" | Linkx is asking the Service whether the record has a graph. The button is greyed. |
| **Loading graph…** | "Fetching and opening the evidence graph…" | The graph is on its way. The button is greyed. |
| **No graph available** | "No graph data was included for this report" | The record has no graph. |
| **No graph available** | "Graph visualization is only available for system and service evidence reports" | Records on **Alert reports** open their graph in their own steps. |
| **Graph archived** | "The graph is older than 180 days and was moved to cold storage by the Service" | The graph is archived. |

If the graph turns out to be empty, a notice **No graph** says "No graph data found for this evidence report." and the button changes to **No graph available**.

If the graph cannot be fetched, for example because the Service did not answer in time, a notice **Unavailable** gives the reason, or "Failed to fetch graph data.". **Open graph** stays as it was: choose it again to retry.

If the Service sends only part of the graph, a notice **Incomplete graph** says "The Service delivered n entities and n links of n and n. Load it again before relying on it." The window still opens with what came.

### For view-only accounts {#open-graph-view-only}

A view-only account opens graphs too, read-only. The Graph window shows **View only** in its toolbar, with the tooltip "Your account can view this graph, not change or export it." The graph, and the Table and Chart windows opened from it, can be looked through but not changed, and nothing can be exported. An evidence graph has no save icon. See [What a view-only account sees](#graph/view-only).

## Run settings {#run-settings}

Every record made from a run says what that run was made with: the domain's settings, or the analyst's own columns or column mapping.

![Run settings](images/report-run-settings.png "What the run was made with, as the Service recorded it when the run was queued")

### To see a record's run settings

1. Click the mark in the list's **Run settings** column, or open the record and choose **See what it used** beside **Run settings** on **Overview**.
2. The **Run settings** popup opens, with the record's type and date under its title. Its footer says "As the Service recorded it when the run was queued."
3. Choose **Done**, ×, [[Esc]] or click outside to close it.

| Part | What it says |
| --- | --- |
| The lead | A mark and a sentence (below). |
| **Run** | The **Domain**, who changed the settings (**Changed by**), and the **Thresholds version**, **Preset version**, **Mapping version**, **Columns version** and **Profile version**. **—** where a value was not recorded. |
| **Own column mapping** | Each **Data column** and what it was **Read as**, with the number of columns. |
| **Own columns** | For **Fetch columns**, **Strict search columns** and **Fuzzy search columns**: what was added and what was removed (**None** when nothing). |
| **Fields missing in the data** | Fields the run looked for that were not in the data. |

The parts after the lead show only what the Service recorded.

| Mark | Sentence |
| --- | --- |
| **Domain’s settings** | "The run used the domain’s settings, unchanged." |
| **Own columns**, **Own column mapping**, **Own columns and column mapping** or **Own settings** | "The analyst used settings of their own for this run, so its findings may differ from the domain’s." |
| **Settings not recorded** | "The Service did not record what this run was made with: it is not known whether own columns or an own column mapping were used." |

**Settings not recorded** shows only the lead: there is nothing more to show.

> **Note:** Every export, report and saved version carries the settings of the runs behind it, so a result can always be traced to how it was made.

## The evidence report (PDF) {#evidence-report requires=graph:create}

**Download report** makes an Evidence Report of the record's graph as a PDF, without opening a Graph window. It is offered for **System reports** and **Service evidence** that have a graph. View-only accounts do not see it.

### To download an evidence report

1. Open a System report or Service evidence record that has a graph.
2. Choose **Download report**. It reads **Preparing…** while Linkx gets the graph ready. Pressing it again meanwhile does nothing.
3. For Service evidence saved in versions, Linkx may ask **Which version?** (see below).
4. The **Generate evidence report** form opens. It is the Graph window's report form (see [The graph report](#graph/graph-report)), filled from the evidence: **Report title** "Evidence Report · *reference*", **Analysis Reference ID** the reference, **Analyst / Investigator Details** your name, **System Flagged Rule** the evidence's rules, **Graph Alert** "Not applied (generated from Reports)", and **Purpose** "Link analysis of n entities and n relationships." Check and complete it. Its preview names what is drawn: *Evidence Report: version n of the evidence, as saved in LinkX.* for a saved version, otherwise *Evidence Report: the evidence as the Service analysed it.*
5. Choose **Generate PDF**. A notice **Success** says "Evidence report downloaded successfully."

![The evidence report form](images/report-download.png "The cover, entities and the graph picture's options")

The evidence report always takes the automatic charts and the default tables over the whole evidence graph. No Graph window takes part, so no graph alerts apply.

If an original was asked for and cannot be fetched, a notice **Unavailable** says "The original evidence is archived (older than 180 days): it cannot be drawn or gone back to." or "The original evidence could not be loaded."

### Which version? {#which-version}

![Which version?](images/report-which-version.png "Cancel, the original, or the current version")

When Service evidence has been saved in versions, Linkx asks **Which version?** before the form opens:

"*reference* is at version n (modified). Draw the report of the current version, stamped and with its history, or of the original?" For a version saved back to the original, it says **(reverted to the original)** instead of **(modified)**.

| Choice | What happens |
| --- | --- |
| **Version n** | The report of the current version, stamped and with its version history. This is the default. |
| **The original** | The report of the original evidence (version 0), as the Service analysed it. |
| **Cancel** | No report. [[Esc]], × and a click outside also cancel. |

The question is not asked when:

- the evidence was never changed: the report is of the evidence as it is;
- the original is archived (older than 180 days): it cannot be drawn, so the current version is used;
- the versions could not be read: the current graph is used, and the report says its history could not be read.

### What the PDF holds {#pdf-contents}

| Part | What it says |
| --- | --- |
| Cover header | **LINK ANALYSIS · EVIDENCE REPORT**, then the version stamp when there is one. |
| Page header | **NBE · LINKX EVIDENCE REPORT**, then the version stamp, on every page after the cover, with the case, the reference and the date on the right. |
| Version stamp | **MODIFIED · VERSION n**, **REVERTED · VERSION n** or **ORIGINAL · VERSION 0**. No stamp for evidence never changed. |
| Cover fields | **Case ID** ("Case ID - Undefined" when empty), **Analysis Reference ID**, **Date & Time of Report**, **Analyst / Investigator Details**, **System Flagged Rule**, **Graph Alert** and **Run Settings**. |
| **Run Settings** | What the runs behind the graph were made with. Without a record of it, "not recorded". When the run used own settings, every chart set and table says so too. |
| Marking | **CONFIDENTIAL · For authorised investigation use only**, or the **Distribution marking** you typed, in the footer of every page after the cover, with the page number (n / N). |
| Watermark | **CONFIDENTIAL** across every page but the cover. |
| **Export record** | The Service's record of this download, in the footer, when it came back in time. See [Reference: limits and privileges](#reference). |
| Picture caption | Under the graph picture (below). |
| Provenance | In **Appendix A** (**Method, sources and limitations**): where the graph came from, and its version history (below). |

The file is named LinkxEvidence_Report_*reference*_*number*.pdf.

**Provenance**, in Appendix A, is one of these lines:

| When | Line |
| --- | --- |
| Evidence never changed, and System reports | "Provenance: an Evidence Report, drawn from the evidence record as the Service analysed it; nothing in its graph was changed by an analyst." |
| A modified version | "Provenance: an Evidence Report of version n of the evidence, changed and saved in LinkX by its analysts. The original (version 0) and every version are kept by the Service." |
| A version saved back to the original | "Provenance: an Evidence Report of version n of the evidence, saved back to the original in LinkX. The original (version 0) and every version are kept by the Service." |
| **The original** chosen | "Provenance: an Evidence Report of the original evidence (version 0), as the Service analysed it. The evidence has since been changed in LinkX: its current version is n." |
| The versions could not be read | "Provenance: an Evidence Report of the evidence as the Service holds it now. Its version history could not be read, so it is not known whether an analyst changed its graph in LinkX." |

For a versioned evidence, a line **Version history:** follows, with up to 50 versions: each one's number, kind (**the original**, **modified** or **reverted to the original**), who saved it, when, and its note.

Appendix A also says "Graph alerts: not applied; the evidence report is drawn without a Graph window, so no window alert rules ran."

The picture's caption:

| When | Caption |
| --- | --- |
| Evidence never changed, or **The original** chosen | "The evidence graph as analysed, drawn for this report." |
| A saved version | "Version n of the evidence graph, drawn for this report." |
| The versions could not be read | "The evidence graph as the Service holds it now, drawn for this report." |

## Evidence versions {#evidence-versions}

Service evidence is kept in versions. The original (version 0) is the graph as the Service analysed it. Each time someone saves changes from its Graph window, a new version is added and the earlier ones stay. The original is never overwritten.

In the list, a versioned evidence shows **Modified · version n** under its type (tooltip "Changed and saved in LinkX; the original is kept"), or **Reverted · version n** (tooltip "Saved back to the original").

### The History section {#version-history}

On **Overview**, **History** lists the evidence's **Versions**, newest first. They are read again from the Service each time you open the record. When the Service keeps no versions for the evidence, there is no **History** section.

| Line | Meaning |
| --- | --- |
| **Version n** | The version's number. **Current** marks the one in use. |
| **The original** | Version 0, as the Service analysed it. |
| **Modified** | Saved with changes by an analyst. |
| **Reverted to the original** | Saved back to the original. |
| by *name*, *date* | Who saved it, and when. |
| *n* entities, *n* links | Its size. |
| A note | The note saved with the version, when it has one. |

While the list loads it says "Loading the versions…". If it cannot be read, it says "The versions could not be loaded.", or the Service's reason.

### Save a changed evidence graph as a new version {#save-version requires=evidence:edit}

A Graph window opened from **Service evidence** is tied to that evidence. What you change in it counts only once you save it, as the evidence's next version. Saving needs the right to edit evidence. Without it, the save icon is not shown, and closing the window never asks about unsaved changes.

A version keeps everything made on the graph: added and grouped elements, notes and attachments, **Customize** edits and icons, positions, the window's settings and element filters, the items pinned on this graph and the graph's saved views. A search is not a change: looking something up shows no dot and is not saved. Whoever opens the version gets its pins and saved views added to their own.

#### To save a changed evidence graph

1. Open the record and choose **Open graph**.
2. Change the graph. The save icon beside **Redo** shows a dot.
3. Choose the save icon. Its tooltip reads **Changed since version n: save to evidence as version n+1**.
4. A notice **Evidence saved** says "*reference*: saved as version n+1." The record's **History** lists it as **Current**.

The save icon's tooltip says where things stand:

| Tooltip | Meaning |
| --- | --- |
| **Changed since version n: save to evidence as version n+1** | Unsaved changes. A dot shows. |
| **Back to the original evidence, not saved: save to make it version n+1** | You went back to the original and have not saved it yet. |
| **Saved: version n (modified)** | Nothing to save; the current version was saved with changes. The icon is greyed. |
| **Saved: version n (reverted to the original)** | Nothing to save; the current version was saved back to the original. The icon is greyed. |
| **Saved: version 0 (the original)** | Nothing to save; the evidence was never changed. The icon is greyed. |
| **Saved by someone else in the meantime: choose which version to keep** | Someone saved a version while you worked. A dot shows. |
| **Saving to evidence…** | Saving. The icon is greyed. |
| **The graph has not loaded yet** | The icon is greyed until the graph has loaded. |

Closing the window with unsaved changes asks **Close without saving?**: "This window changed *reference*. Close it, and those changes are lost: the evidence stays as its last saved version unless you save to evidence first (the save icon in its toolbar)." **Close anyway** closes it; **Keep open** leaves it open.

#### When someone else saved first {#changed-elsewhere}

If someone saved a version of the same evidence while you worked:

1. A notice **Evidence not saved** says "*reference* was saved by *name* in the meantime."
2. Linkx asks **Changed elsewhere**: "*reference* was saved as version n by *name* while you worked. Save yours over it as the next version? Theirs stays in the history."
3. **Keep mine** saves yours as the next version. A notice **Evidence saved** confirms it. If someone saved yet again in between, you are told and asked again; if the save fails, a notice **Evidence not saved** says why.
4. **No** asks **Take their version?**: "Version n is drawn here instead, and what you changed in this window is lost." **Take theirs** draws their version, and a notice **Evidence** says "Version n is drawn." **Not now** leaves things as they are; the save icon keeps its dot, and choosing it asks again.

### Back to the original evidence {#back-to-original requires=evidence:edit}

You can draw the original evidence again in its Graph window, and save it as the current version. This needs the right to edit evidence. Without it, **Reset graph** only resets the view.

#### To go back to the original evidence

1. In the evidence's Graph window, choose **Reset graph**.
2. Under **Reset**, choose **Back to the original evidence**, then **Reset**.
3. A notice **Reset graph** says "The original evidence is drawn. Save to evidence to make it the current version." Nothing is saved yet; **Undo** takes it back.
4. Choose the save icon. Its tooltip reads **Back to the original evidence, not saved: save to make it version n+1**.
5. A notice **Evidence saved** says "*reference*: saved as version n+1, back to the original." The **History** lists it as **Reverted to the original**.

See [Reset graph](#graph/reset-graph) for the dialog and its messages.

### Archived originals {#archived-original}

An original older than 180 days is archived by the Service:

- it cannot be drawn or gone back to: "The original evidence is archived (older than 180 days): it cannot be drawn or gone back to.";
- **Download report** does not ask **Which version?**: it reports the current version;
- the current version stays available, to open and to save.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Archive age of a graph or an original | 180 days |
| Graph picture in an evidence report | 1 to 2,000 entities |
| An evidence version (by default; the Service may set its own) | 20,000 entities, 50,000 links, 16 MB |
| Versions in the report's **Version history** line | 50 |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Copy failed**: "The clipboard is not available." | The browser has no clipboard here, or refused it. | Allow clipboard access, or select the JSON by hand. |
| **Open graph** reads **No graph available** | The record has no graph. | Use **Overview** and **Payload**. |
| **No graph**: "No graph data found for this evidence report." | The graph was empty. | Use **Overview** and **Payload**. |
| **Unavailable**: "Failed to fetch graph data." (or the reason) | The graph could not be fetched. | Choose **Open graph** again; try later if it keeps failing. |
| **Incomplete graph**: "The Service delivered n entities and n links…" | The graph came only in part. | Load it again before relying on it. |
| **Open graph** reads **Graph archived** | The graph is older than 180 days. | The Service keeps it in cold storage; ask an administrator. |
| **Download report** is not there | Your account is view-only. | Ask an administrator if you need reports. |
| **Download report** is greyed | The graph is being checked, or the record has none. | Wait, or read the tooltip. |
| **Evidence report**: "Could not generate the evidence report: …" | The PDF could not be drawn. | Try again; choose a smaller **Amount** or **Range**. |
| **Unavailable**: "The original evidence could not be loaded." | The Service did not send the original. | Try again later, or report the current version. |
| The PDF says the version history could not be read | The versions list could not be read when the report was made. | Make the report again later for a stamped report with its history. |
| "The versions could not be loaded." | The Service did not send the versions. | Open the record again later. |
| No save icon in an evidence Graph window | Your account may not edit evidence, the Service keeps no versions for it, or its versions could not be read. | Ask an administrator for the right to edit evidence; or close the window and open the graph again. |
| **Evidence not saved**: "*reference* was saved by *name* in the meantime." | Someone saved a version while you worked. | Answer the **Changed elsewhere** question that follows. |
| **Evidence not saved**: "*reference* cannot be saved: … more than the … a version may hold. Remove some of it, or save it as a file instead (Export)." | The graph is over the size of a version. | Remove some of it, or use **Export JSON**. |
| **Evidence not saved**: "*reference* cannot be saved. It is larger than a version may be …. Save it as a file instead (Export)." | The Service refused it as too large. | Remove some of it, or use **Export JSON**. |
| **Evidence not saved**: "The graph has not loaded in full: it cannot be saved." | Part of the graph is missing. | Load the graph again, then save. |
| **Evidence not saved**: "The evidence could not be saved." (or the Service's reason) | The save failed. | Do what the reason says, or try again. |
| **Evidence**: "The current version could not be loaded." or "The Service delivered only part of the graph. Try again." | **Take theirs** could not draw their version. | Try again. |

## Related {#related}

- [Reports and evidence](#reports-and-evidence)
- [My graphs](#my-graphs)
- [STR alerts](#alerts)
- [The Graph window](#graph)
- [Messages and what to do](#messages)
