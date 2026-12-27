---
id: alerts
title: STR alerts
part: Analysts
order: 25
summary: STR alerts forwarded by the parent case system — who may work on them, how they reach you, the Alert reports list, an alert's details, analysing it, extracting its results and working on its graph.
requires: graph:create
---

The parent case system forwards suspicious transaction reports (STR alerts) to Linkx for link analysis. Each alert is assigned to one analyst, who analyses the alert's data, gathers the results (a picture of the graph, tables, charts and a summary of findings) and reports them back to the case system. This chapter follows an alert from its arrival to its extracted results. Sending the feedback, and what happens after, is in [Reporting back](#alerts-feedback).

![Alert reports](images/alerts-list.png "Your STR alerts, each with where its answer stands")

## Who can use it {#who}

| Account | What it can do |
| --- | --- |
| The assignee (the analyst the alert is assigned to) | Sees the alert under **Assigned to me**, analyses it, extracts the results, works on its graph and sends the feedback. |
| A supervisor (`alerts:read_all`) | Also sees **All alerts**, and may run the analysis of any alert (with `analysis:run`). On an alert assigned to someone else, everything else is read-only (see below). |
| An account without `analysis:run` | Sees its alerts, but **Run link analysis** is greyed: *Your account cannot run analyses (analysis:run).* |
| An account without `alerts:feedback` | Can analyse and extract, but **Send feedback** is greyed: *Your account cannot report findings back (alerts:feedback).* |
| A view-only account | Does not see **Alert reports**. |

The parent case system owns the assignment: Linkx shows who an alert is assigned to, but does not change it.

### When you are not the assignee {#not-assignee}

On an alert assigned to someone else, the **Analysis** tab says under its chips: *Only the analyst the alert is assigned to can work on it.* What you see then:

- **Run link analysis** works only if you are a supervisor (`alerts:read_all`). Without that right, it is greyed with *Assigned to …; only the assignee can analyse it.* (or *Not assigned to you.* when the Service names no assignee).
- **Extract results** and **Extract again** are not shown, and step 2 stays **Waiting**.
- **Result**, when results were extracted in this page, shows them read-only: *Verdict: …*, *Key findings: …* and *Analyst comments: …* (or *not chosen* and *none*). The **Include in the feedback** switches are greyed with the same sentence.
- **Send feedback** is greyed: *Only the assignee can send the feedback.*
- There is no **Save to STR results** in the alert's windows, no **Remember to save to the STR results** notice, and closing them asks nothing.

> **Note:** STR alerts always use the domain's settings. An analyst's own columns or column mapping are not used for them, because their findings go to the parent service. The **Alert reports** tab says so above the list.

## How an alert reaches you {#arrival}

Linkx tells you about your alerts with notices, wherever you are working. They come from the source **STR alerts**, and each has **Open in Reports**, which opens **Reports** on **Alert reports** with the alert chosen. A new or newly assigned alert also adds one to the **Reports** badge in the launcher, unless Reports is the window in front.

| Notice | Text | When |
| --- | --- | --- |
| **New STR alert** | *…: subject.* (with *(its data is still arriving)* when it is) | A new alert assigned to you arrives. |
| **STR alert assigned to you** | *…, by ….* | An existing alert is assigned to you. |
| **STR alert reassigned** | *… is now assigned to …; you can no longer send its feedback.* | An alert of yours was given to someone else. |
| **STR alert ready for analysis** | *…: all its data has arrived.* | All its data has come. |
| **STR alert data incomplete** | *…:* and the case system's note, or *part of its data did not arrive.* | Part of its data did not arrive. |
| **n STR alerts need your analysis** | The references, separated by commas. **Open in Reports** opens the first. | Each time the alert service starts: when you sign in, after a reload, and when your session's connection is renewed. It counts only your alerts that are **Awaiting analysis** with their data complete. |

The notices about the analysis are under [Step 1: Analyse](#analyse); those about the feedback are in [Reporting back](#alerts-feedback).

Alerts arrive while your page is connected to the Service. When the connection drops and comes back, Linkx reads the list again, so nothing that changed meanwhile is missed. **Refresh** in the footer of Reports also reads it again.

The **Your STR alerts** card on the system panel (see [The workspace](#workspace)) counts your alerts awaiting analysis, data arriving, feedback to send and feedback failed.

## The list {#list}

Open **Reports** and the **Alert reports** tab (the first tab).

| Column | Meaning |
| --- | --- |
| **Type** | **STR**. |
| **Source** | The system that sent it. |
| **Status** | Where its answer stands (see below). |
| **Date** | When it arrived. |

The list has no column for the assignee; search for an analyst's name to find their alerts.

| Status | Meaning |
| --- | --- |
| **Awaiting analysis** | Not analysed yet. |
| **Analysing** | The link analysis is running. |
| **Suspicious**, **Clean** or **Undetermined** | Analysed: the verdict so far (yours once you choose one, otherwise the system's). Feedback not sent yet. |
| **Sending feedback** | The feedback is on its way. |
| **Feedback sent** | Delivered; waiting for the parent's acknowledgement. |
| **Acknowledged** | The parent service confirmed it received the findings. The alert is closed; its dot is neutral. |
| **Feedback failed** | The parent service did not accept it. Send it again. |

The dot of **Suspicious**, **Clean** and **Undetermined** takes the verdict's colour, and keeps it while the feedback is sending and once it is sent.

Search, filter by status and sort as described in [Reports and evidence](#reports-and-evidence/alert-status): the **Status** menu lists the alerts' own statuses, and the search and paging work on the alerts the window holds. The tab loads the newest **50** alerts; when the Service holds more, the footer says so, for example *Showing the latest 50 of 80 alerts.*

### All alerts {#all-alerts requires=alerts:read_all}

Supervisors choose **Assigned to me** or **All alerts** in **Assigned** (see [Assigned](#reports-and-evidence/assigned)). When the Service refuses **All alerts**, **Assigned** goes back to **Assigned to me** and the reason shows beside the filters, for example *Your account cannot see every alert.*

![All alerts](images/alerts-supervisor.png "A supervisor's view: every alert, not only their own")

## An alert's details {#details}

Click an alert to open its details over the list. The title is the report type (**STR**); the subtitle, **Report #**, gives the alert's id. The details have three tabs:

| Tab | What it shows |
| --- | --- |
| **Overview** | The alert's flagged rules or signals with its reason, its figures, its identifiers (**ID**, the alert's id; **Ref ID**, its STR reference; **Trace ID** when it has one) and the run settings once analysed. At its foot, **History** (see below). |
| **Analysis** | Where the alert stands, and the three steps to answer it. |
| **Payload** | The alert as the parent sent it. |

The footer reads: *This alert’s graph and results are on its Analysis tab: analyse it there to build them.* An alert's graph is not opened from the footer.

![An alert's overview](images/alerts-overview.png "The reason, the identifiers and the alert's history")

### History {#history}

**History** lists what has happened to the alert, newest first, with the time: the title of each notice about it (for example **STR analysis started**), *Results extracted*, *Results extracted again from the alert’s graph; the modified results were dropped*, *Results saved from the alert’s windows (modified)* and *Feedback not confirmed*. With nothing yet it reads *Nothing has happened to this alert yet.*

The History is kept by this page only, up to 40 entries per alert. A reload or signing out clears it.

### The Analysis tab {#analysis-tab}

At its top, three chips say where the alert stands:

| Chip | Values |
| --- | --- |
| Data | **Data arriving** (with how many records have come, for example "120 of 450 records"), **Data complete**, **Data incomplete** (point to it for the case system's note). |
| Assignment | **Assigned to you**, **Assigned to you by …**, **Assigned to …**, or **Assigned to another analyst** when the Service names no one. |
| Answer | **Awaiting analysis**, **Analysing**, **Analysed**, **Sending feedback**, **Feedback sent**, **Acknowledged** or **Feedback failed**. |

The alert's reason follows the chips. Then come the steps: **1 Analyse**, **2 Extract results** and **3 Report back**. Each shows its state:

| State | Meaning |
| --- | --- |
| **Next** | Do this now; its button is highlighted. |
| **Running** | The analysis is running. |
| **Done** | Finished; its mark shows ✓. |
| **Waiting** | Not possible yet: an earlier step must finish, or something blocks it (the step says what). |

## Step 1: Analyse {#analyse}

![Step 1](images/alerts-analyse.png "Run link analysis on the alert's data")

### To analyse an alert {#to-analyse}

1. Open the alert's **Analysis** tab. Its data must be complete. The step reads *Run link analysis on the alert’s data. A task is recorded; follow it with View task.*
2. Choose **Run link analysis**. A notice says **STR analysis started** (*…: link analysis is running.*), the button reads **Analysing…** and the step *Link analysis is running on the alert’s data.* Every other action of the alert waits.
3. The run is recorded in **Tasks** as **STR link analysis**, from **STR alert** and the alert's reference. Its log fills as the Service reports progress. Choose **View task** to follow it (greyed while the run goes on: *Available when the analysis has finished*).
4. When it finishes, a notice says **STR analysis finished**: *…: n rules flagged (RULE n, …). Extract the results and report them back.* (or *no rule flagged*). The step reads **Finished:** with the rules and their counts, or *Finished: no rule flagged.*, and a line under it names the settings the run used.

The analysis takes one of your analysis sessions while it runs (see [Tasks](#tasks)).

**Analysing…** ends when the run ends, whichever way: when the Service reports the alert is no longer analysing, or when its task ends in **Tasks**, even if the run's own end message was missed.

**Run again** analyses the alert again, until its feedback is sent. Once it is sent, the button is gone.

### When the run fails or does not start {#analyse-failed}

![STR analysis not started](images/alerts-too-large.png "A start the Service refused: the reason under step 1 and in the notice")

| Notice | Text | What happened |
| --- | --- | --- |
| **STR analysis not started** | *…:* and the reason (see [Troubleshooting](#troubleshooting)) | The Service refused to start it. Nothing ran. |
| **STR analysis failed** | *…:* and the reason, or *the analysis did not finish.* | The run started but did not finish. Its task ends as failed. |

After a failed run the step says *The last run failed: … Run it again when ready.*

### Why Run link analysis is greyed {#analyse-greyed}

Point to the greyed button, or read the step:

| Text | Cause |
| --- | --- |
| *Your account cannot run analyses (analysis:run).* | Your account lacks `analysis:run`. |
| *Assigned to …; only the assignee can analyse it.* · *Not assigned to you.* | Another analyst's alert, and you are not a supervisor. |
| *Its data is still arriving from the parent service.* | Not all its records have come. |
| *Its data arrived incomplete; the parent service has to send it again.* | Part of its data is missing. The case system's note shows under the step. |
| *The analysis is running.* | A run is going. |
| *Feedback was already sent for this alert.* | The alert is answered. |

## Step 2: Extract results {#extract}

The results are what goes back to the parent: a picture of the graph, tables, charts and a summary of findings. Before extraction the step reads *Gather the graph, the tables, the charts and a summary of findings from the alert’s Graph window and its linked Table and Chart windows (or the defaults).*

Only the assignee extracts. **Extract results** is greyed before the analysis (*Run the analysis first*), while it runs (*Available when the analysis has finished*) and while extracting (*The results are being extracted.*).

### What is gathered {#gathered}

| Part | With the alert's Graph window open | Without it |
| --- | --- | --- |
| Picture of the graph | The Graph window as you arranged it: the same entities and links, in the same places. | The default picture: the most connected entities, laid out automatically. |
| Counts | The entities and links of the whole graph, not only what the window draws. | The same. |
| Tables | The Table windows linked to the alert's Graph window, each with its tab, scope, filter, columns and sort. | The default tables. |
| Charts | The Chart windows linked to it. | The automatic charts. A chart the data cannot support is left out. |
| Key findings | Drafted from the whole graph, one per line. Once you edit them, they stay as you wrote them. | The same. |
| Verdict | **Suspicious** when a rule flagged, otherwise the Service's verdict; with neither, you choose. Once you choose, it stays. | The same. |

What you typed and chose stays through every extraction. The search in the Graph window is not part of the results, and neither are hand-drawn marks. Selecting on the graph changes the results only when a linked Table or Chart window shows **Selected**.

### To extract the results {#to-extract}

1. Optionally, first work on the alert's graph (see [Working on the alert's graph](#alert-graph)).
2. In step 2, choose **Extract results**. It reads **Extracting…** meanwhile.
3. The step reads *From …, time. Open Result to choose what goes into the feedback and write the summary of findings.* The source is *… (the alert’s Graph window) and its linked windows*, or *the alert’s graph (no Graph window open): default tables and the automatic charts*.
4. Choose **Result** to review them.

![Step 2 done](images/alerts-extract.png "Extracted; the Result button opens what goes into the feedback")

**Extract again** starts over from the alert's graph with the default tables and charts, even when its Graph window is open. When the results are **Modified**, it asks **Drop the modified results?** first: *Extracting again starts over from the alert’s graph with the default tables and charts. The results saved from its windows, and the graph, tables and charts kept with them, are dropped and will not come back when the graph is opened. The verdict and what you typed stay.* Choose **Extract again** to go on. To take the windows as they are now instead, use **Save to STR results** (see below).

The extracted results are kept by this page only. A reload or signing out loses them; extract again afterwards.

### The Extracted results popup {#extracted-results}

**Result** opens **Extracted results** over the details, with the alert's reference and the line *From …, time.* **Done**, ×, [[Esc]] or a click outside closes it; what you chose and typed is kept.

| Part | What it is |
| --- | --- |
| **Modified** note | *These results hold your adjustments, saved from the alert’s Graph window and its linked tables and charts (time).* Shown when the results were saved from the windows. |
| Out-of-date banner | *The alert’s windows changed since these results were extracted.* with **Save again** (**Saving…** meanwhile), which saves them again from the windows. Shown to the assignee until the feedback is sent. |
| **Include in the feedback** *n of 3* | One line each for **Graph** (its entities and links), **Table** (each table and its rows) and **Charts** (each chart), with a switch. Switch a line off to leave it out. A part with nothing extracted shows **None extracted** and its switch is greyed: *Nothing of this part was extracted.* |
| Open buttons | **Open graph**, **Open table**, **Open charts**: the alert's Graph window, or its linked Table or Chart window (the Graph window opens first when needed). Greyed before there is a graph: *Available once the analysis has run*. |
| **Left out of the feedback** | What the feedback will not carry, with numbers (see below). |
| **Summary of findings** | The verdict, the key findings and your comments. See [Reporting back](#alerts-feedback). |

Once the feedback is sent, the switches are greyed: *The feedback was sent; it can no longer be changed.*

### Left out of the feedback {#left-out}

The feedback has limits (see [Reporting back](#alerts-feedback)). Under the switches, a list names everything the feedback would leave out of the parts you include, so nothing is cut without a word. It can hold:

- *Only the first 200 of n findings are sent.*
- *The graph picture could not be drawn; the feedback goes without it.*
- *The graph picture is over 3 MB (or not PNG or JPEG) and is left out.*
- *Only the first 20 of n tables are sent.*
- *Only the first n of m rows of “table” are sent.* (a table is cut at 2,000 rows)
- *Only the first 20 of n charts are sent.*
- *n chart pictures could not be drawn; the feedback goes without them.*
- *n chart pictures are over 3 MB (or not PNG or JPEG) and left out.*

The same lines are repeated in the question before sending. The list is not shown once the feedback is sent.

## Working on the alert's graph {#alert-graph}

Open the alert's graph from **Open graph** in **Extracted results**, or from **Show graph** on its task in **Tasks**. The Graph window is named **STR** and the alert's reference. For the assignee, until the feedback is sent, a notice reminds you: **Remember to save to the STR results**: *What you adjust in …’s graph, and in the tables and charts linked to it, goes into the results only when saved: use the save icon beside Redo (or in the Table / Chart window) before reporting back.*

Open its Table and Chart windows from the Graph window, or with **Open table** and **Open charts**. When you open the alert's graph again after saving from its windows, the graph as saved, its view and its linked windows come back with it.

### Save to STR results {#save-str-results}

In the alert's Graph window (beside **Redo**), and in the Table and Chart windows linked to it, a save icon, **Save to STR results**, extracts the results again from the windows as they are now. What you chose and typed stays. The results are then marked **Modified**.

It shows only to the assignee, while the alert is **Analysed** or **Feedback failed**. Its tooltip says where things stand:

| Tooltip | Meaning |
| --- | --- |
| *Save to …’s results: extract them from these windows* | Nothing extracted yet. |
| *These windows changed since the results were saved: save again* | Out of date: a dot shows on the icon. |
| *The results are up to date with these windows* | Nothing to save. |
| *Saving to STR results…* | Saving; the icon is greyed. |

A notice says **STR results saved** (*Saved to …’s results.*) or **STR results not saved**, with the reason. When the results are out of date, step 2 also says *Changed since extraction: the alert’s windows were adjusted. Save again (Extract again, or Save to STR results in those windows).*

### Closing the alert's windows {#closing}

For the assignee, while the alert is **Analysed** or **Feedback failed**, closing the alert's Graph window, or a Table or Chart window linked to it, asks **Close without saving?** first:

- when the results were **never extracted**, even if you changed nothing in the window: *…'s results have not been extracted yet. What you adjusted in this window will not reach them unless you save to the STR results first (the save icon in its toolbar).*
- when the windows **changed since the results were saved**: *This window changed since …'s results were saved. Close it, and those changes will not be in the results unless you save to the STR results first (the save icon in its toolbar).*

Choose **Close anyway** or **Keep open**. [[Ctrl+Shift+`]] (close every window) names them too: *n alert windows have adjustments not saved to the STR results*.

## Step 3: Report back {#report-back}

Once the results are extracted, the assignee sends the feedback from step 3. How to write the summary of findings, send it, follow its delivery and download it as a PDF is in [Reporting back](#alerts-feedback).

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Alerts loaded in the list | The newest 50 |
| History | 40 entries per alert, kept by this page only |
| Extracted results | Kept by this page only, until a reload or sign-out |
| Who extracts and saves results | The assignee only |
| Who analyses | The assignee, or a supervisor with `alerts:read_all` |

The feedback's own limits are in [Reporting back](#alerts-feedback).

## Troubleshooting {#troubleshooting}

### Starting the analysis {#troubleshooting-analyse}

These come in a **STR analysis not started** notice and under the steps.

| Message | Cause | What to do |
| --- | --- | --- |
| *Only the assignee of this alert (or a supervisor) can do that.* | Not your alert. | Ask the assignee or a supervisor. |
| *The alert’s data has not fully arrived.* (or the Service's reason) | Data still arriving. | Wait for **STR alert ready for analysis**, then run again. |
| *An analysis of this alert is already running.* | A run is going. | Wait for it; follow it with **View task**. |
| *You already have the maximum number of alert analyses running. Wait for one to finish.* | Your own limit is reached. | Wait for a run to finish. |
| *The Service is running the maximum number of alert analyses. Try again in a few minutes.* | The Service is busy. | Try again later. |
| *All analysis sessions are in use.* (or the Service's reason) | Your analysis sessions are all taken. | Close a Source window, or stop or release a task in **Tasks**. |
| *The analysis could not be queued. Try again.* | The run could not start. | Try again. |
| *The alert has too many records to analyse.* | The alert holds more records than one analysis can take. | It cannot be analysed as it is: tell your supervisor or technical support. |
| *The alert service is not running.* | Linkx is not connected to the alerts at this moment. | Wait a moment and try again; if it stays, tell technical support. |
| *The server could not be reached. Check the connection and try again.* | The connection failed. | Check the connection, then try again. |
| *The analysis could not start.* (or the Service's own words) | Another error. | Try again; if it stays, tell technical support. |

### Extracting {#troubleshooting-extract}

These show under the steps, or in a **STR results not saved** notice when you save from the windows.

| Message | Cause | What to do |
| --- | --- | --- |
| *Run the analysis first: the alert has no graph yet.* | Step 1 is not done. | Run the analysis. |
| *The alert’s graph is still loading. Extract the results when it has finished.* | The Graph window is loading. | Wait, then extract. |
| *The alert’s graph did not load in full. Load it again in its Graph window first.* | A partial graph. | Load it again. |
| *The alert’s Graph window holds no graph. Load it first.* | The window is empty. | Load the graph. |
| *The Service delivered only part of this alert’s graph. Try again.* | A partial answer from the Service. | Try again. |
| *The alert’s graph could not be loaded.* (or the Service's reason) | The graph could not be read. | Try again later. |
| *The alert’s Graph window did not open.* | **Open table** or **Open charts** could not open the Graph window first. | Choose **Open graph**, then try again. |
| *Only the analyst the alert is assigned to can work on it.* | Not your alert. | The assignee extracts. |
| *The results could not be extracted.* | Another error. | Try again. |

### The list {#troubleshooting-list}

| Message | Cause | What to do |
| --- | --- | --- |
| **Could not load alerts**: *The alerts could not be loaded from the Service.* (or the Service's reason) | The Service did not answer. | Choose **Retry**. |
| *Your account cannot see every alert.* | **All alerts** needs `alerts:read_all`. | Use **Assigned to me**, or ask an administrator. |
| An alert you expected is not listed | It is not assigned to you, or it is older than the newest 50. | Search for it, or ask your supervisor. |

Every STR alert message is also in [Messages and what to do](#messages/alerts-messages).

## Related

- [Reporting back](#alerts-feedback)
- [Reports and evidence](#reports-and-evidence)
- [The Graph window](#graph)
- [Table and Chart windows](#table-and-chart)
- [Tasks](#tasks)
