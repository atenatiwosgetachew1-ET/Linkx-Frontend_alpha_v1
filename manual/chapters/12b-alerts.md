---
id: alerts
title: STR alerts
part: Analysts
order: 25
summary: Answering a suspicious transaction report forwarded by the parent case system: assignment, data, analysis, results, feedback and delivery.
requires: graph:create
---

The parent case system forwards suspicious transaction reports (STR alerts) to Linkx for link analysis. Each alert is assigned to an analyst, who analyses the alert's data, gathers the results (graph, tables, charts and a summary of findings) and sends them back to the case system. This chapter follows one alert from arrival to acknowledgement.

![Alert reports](images/alerts-list.png "Your STR alerts, each with where its answer stands")

## Who can use it

| Account | What it can do |
| --- | --- |
| The assignee | Sees the alert under **Assigned to me**, analyses it, extracts the results and sends the feedback. |
| A supervisor (allowed to read every alert) | Also sees **All alerts**, and may analyse any alert. Only the assignee can send its feedback. |
| An account without the right to run analyses | Sees its alerts, but **Run link analysis** is disabled: "Your account cannot run analyses (analysis:run)." |
| An account without the right to report back | Can analyse, but **Send feedback** is disabled: "Your account cannot report findings back (alerts:feedback)." |
| A view-only account | Does not see **Alert reports**. |

The parent case system owns the assignment: Linkx shows who an alert is assigned to, but does not change it.

> **Note:** STR alerts always use the domain's settings. An analyst's own columns or column mapping are not used for them, because their findings go to the parent service. The **Alert reports** tab says so above the list.

## How an alert reaches you

When an alert is assigned to you, Linkx tells you with a notice, wherever you are working. Each notice has **Open in Reports**, which opens the alert's details.

| Notice | When |
| --- | --- |
| **New STR alert** | A new alert assigned to you arrives (it may say its data is still arriving). |
| **STR alert assigned to you** | An existing alert is assigned to you. |
| **STR alert ready for analysis** | All its data has arrived. |
| **STR alert data incomplete** | Part of its data did not arrive. |
| **STR alert reassigned** | It is now assigned to someone else; you can no longer send its feedback. |
| **n STR alerts need your analysis** | At sign-in: the alerts waiting for you. |

The **Your STR alerts** card on the system panel (see [The workspace](#workspace)) counts your alerts awaiting analysis, data arriving, feedback to send and feedback failed.

## The list

Open **Reports** and the **Alert reports** tab (it is the first tab).

| Column | Meaning |
| --- | --- |
| **Type** | **STR**. |
| **Source** | The system that sent it. |
| **Status** | Where the answer stands (see below). |
| **Date** | When it arrived. |

| Status | Meaning |
| --- | --- |
| **Awaiting analysis** | Not analysed yet. |
| **Analysing** | The link analysis is running. |
| **Suspicious**, **Clean** or **Undetermined** | Analysed; the verdict so far. Feedback not sent yet. |
| **Sending feedback** | The feedback is on its way. |
| **Feedback sent** | Delivered; waiting for the parent's acknowledgement. |
| **Acknowledged** | The parent service confirmed it received the findings. The alert is closed. |
| **Feedback failed** | The parent service did not accept it. Send it again. |

Search, filter by status and sort as on the other tabs (see [Reports and evidence](#reports-and-evidence)). Supervisors choose **Assigned to me** or **All alerts**. The tab loads the newest **50** alerts; when the Service holds more, the footer says so, for example *Showing the latest 50 of 80 alerts.*

![All alerts](images/alerts-supervisor.png "A supervisor's view: every alert, not only their own")

## An alert's details

Click an alert to open its details. **Overview** shows the entity or account it concerns (when the alert names one), the alert's reason, its identifiers (**ID**, **Ref ID**, **Trace ID**) and its **History**: what has happened to it, newest first. **Payload** shows the alert as the parent sent it.

![An alert's overview](images/alerts-overview.png "The account, the reason, the identifiers and the alert's history")

The **Analysis** tab holds the three steps to answer the alert. At its top, three chips say where it stands:

| Chip | Values |
| --- | --- |
| Data | **Data arriving** (with how many records have come, for example "120 of 450 records"), **Data complete**, **Data incomplete**. |
| Assignment | **Assigned to you by …**, or **Assigned to** another analyst. |
| Answer | **Awaiting analysis**, **Analysing**, **Analysed**, **Sending feedback**, **Feedback sent**, **Acknowledged** or **Feedback failed**. |

Each step shows its state: **Next** (do this now), **Running**, **Done** or **Waiting** (an earlier step must finish first). The button of the step to do now is highlighted.

## Step 1: Analyse

![Step 1](images/alerts-analyse.png "Run link analysis on the alert's data")

### To analyse an alert

1. Open the alert's **Analysis** tab. Its data must be complete.
2. Choose **Run link analysis**. A task is recorded and the button reads **Analysing…**; every other action waits for it.
3. When it finishes, a notice says **STR analysis finished** with the rules that flagged, and the step says **Finished:** and the rules with their counts (or "Finished: no rule flagged.").
4. Choose **View task** to follow or check the run in the **Tasks** window.

**Run again** analyses the alert again, until its feedback is sent. If a run fails, the step says "The last run failed: … Run it again when ready."

## Step 2: Extract results

The results are what goes back to the parent: a picture of the graph, tables, charts and a summary of findings.

### To extract the results

1. Optionally, first work on the alert's graph: open it (see below), adjust it, and open its Table and Chart windows.
2. In step 2, choose **Extract results**.
3. Linkx gathers the graph, tables and charts from the alert's Graph window and its linked Table and Chart windows when they are open. When they are not, it uses the alert's graph with the default tables and the automatic charts.
4. The step says where the results came from and when. Choose **Result** to review them.

![Step 2 done](images/alerts-extract.png "Extracted; the Result button opens what goes into the feedback")

### Working on the alert's graph

Open the alert's graph from the **Result** popup (the open button on the **Graph** row). The Graph window is named **STR** and the alert's reference. A notice reminds you: **Remember to save to the STR results**.

- In that Graph window, and in Table and Chart windows linked to it, a save icon (**Save to STR results**) sits in the toolbar. It extracts the results again from the windows as they are now.
- A dot on the icon, and the note **Changed since extraction** in step 2, mean the windows changed since the results were saved. Save again.
- Results saved from your windows are marked **Modified**. When you open the alert's graph again, the graph, its view and its linked windows come back as they were saved.
- Closing one of those windows with unsaved changes asks **Close without saving?** first.

**Extract again** starts over from the alert's graph with the default tables and charts. When the results are **Modified**, it asks **Drop the modified results?** first. The verdict and what you typed stay.

## Drafting the feedback

Choose **Result** to open **Extracted results**.

![Extracted results](images/alerts-feedback.png "What to include, the verdict, the key findings and your comments")

| Part | What it is |
| --- | --- |
| **Include in the feedback** | One line for **Graph** (its entities and links), **Table** (each table and its rows) and **Charts** (each chart). Switch a line off to leave it out. A part with nothing extracted shows **None extracted** and cannot be included. |
| Open buttons | **Open graph**, **Open table**, **Open charts**: the alert's windows, to check or adjust them. |
| **Verdict** | **Suspicious**, **Clean** or **Undetermined**. The verdict the system set is marked **Auto**: **Suspicious** when a rule flagged. With no flag and no verdict from the Service, you choose; **Clean** is never assumed. |
| **Key findings** | One finding per line, drafted from the graph. Edit it freely. |
| **Analyst comments** | Your assessment for the parent service. |
| **Done** | Closes the popup; what you chose and typed is kept. |

Changing away from the system's verdict asks **Change the verdict** first, naming the flagged rules it came from.

### To write the summary of findings

1. Check the **Verdict**. Change it if your analysis disagrees.
2. Read the drafted **Key findings**. Keep one finding per line; delete or add lines.
3. Write your **Analyst comments**.
4. Choose **Done**.

## Step 3: Report back

### To send the feedback

1. Make sure the results are extracted, a verdict is chosen, and the findings or a comment are written.
2. In step 3, choose **Send feedback**. The status becomes **Sending feedback**, then **Feedback sent**.
3. When the parent service confirms, the status becomes **Acknowledged** and a notice says **STR feedback acknowledged**.

**Download PDF** saves the feedback as a PDF report (an "STR Feedback" report with the verdict, findings, comments and the parts you included). It is available once the results are extracted, before or after sending. When the results are **Modified**, the PDF says so: **MODIFIED** in the header of every page, and a "Modified results" line in its Method appendix. Every section of it then follows the graph as you saved it, not the alert's graph as first analysed.

**Options**, beside **Download PDF**, sets two things for the PDF only (the feedback sent to the parent service is not changed by them):

- **Report size**: Brief, Standard (the default) or Full.
- **Identify entities by**: the label, or one of the graph's properties, for the names in the PDF's written sections. The graph picture, tables and charts keep the names they were extracted with.

![PDF options](images/alerts-pdf-options.png "Options beside Download PDF: the report's size and how its entities are named")

The graph picture in results saved from your windows is the alert's Graph window as you arranged it: the same entities and links, in the same places. Results extracted without a Graph window open show the default picture (the most connected entities, laid out automatically). Save the results again after rearranging the graph.

![Acknowledged](images/alerts-sent.png "Sent and acknowledged: the steps are done and the answer is locked")

### After sending

When the results were **Modified**, the feedback tells the Service so, and once sent the step reads "recorded as holding modified results". Whether the parent service is told as well depends on the parent's side being ready for it.

Once the feedback is sent, the alert is locked: **Send feedback**, **Run again** and **Extract again** are gone or disabled, and the verdict, findings, comments and switches cannot be changed. **Download PDF** stays available. The parent service may acknowledge later, or not at all; until then the step says "awaiting acknowledgement".

### If delivery fails

The status becomes **Feedback failed** and step 3 says "Delivery failed: … Retry when ready." Choose **Retry sending**. When the Service is retrying by itself, the message adds "The Service keeps retrying automatically; Retry sends it now."

## Limits

| Limit | Value |
| --- | --- |
| Feedback size | 10 MB in all |
| Each picture (graph, chart) | PNG or JPEG, at most 3 MB; a larger one is left out |
| Tables | 20, of up to 2,000 rows each |
| Charts | 20 |
| Key findings | 6,000 characters in the box; up to 200 findings (lines) are sent |
| Analyst comments | 4,000 characters |
| Who sends | The assignee only |

## Troubleshooting

### Before analysing

| Message | Cause | What to do |
| --- | --- | --- |
| "Its data is still arriving from the parent service." | The alert's records have not all come. | Wait for **STR alert ready for analysis**. |
| "Its data arrived incomplete; the parent service has to send it again." | Part of the data is missing. | Ask the case system to send it again. |
| "Assigned to …; only the assignee can analyse it." | Another analyst's alert. | Ask the assignee, or a supervisor. |
| "This report was imported without an alert; it cannot be analysed from here." | An older report with no alert behind it. | Read it as a report only. |
| "Your account cannot run analyses (analysis:run)." | A missing right. | Ask an administrator. |

### Starting the analysis

| Message | Cause | What to do |
| --- | --- | --- |
| "Only the assignee of this alert (or a supervisor) can do that." | Not your alert. | Ask the assignee or a supervisor. |
| "The alert's data has not fully arrived." | Data still arriving. | Wait, then run again. |
| "An analysis of this alert is already running." | A run is going. | Wait for it; follow it with **View task**. |
| "You already have the maximum number of alert analyses running. Wait for one to finish." | Your own limit is reached. | Wait for a run to finish. |
| "The Service is running the maximum number of alert analyses. Try again in a few minutes." | The Service is busy. | Try again later. |
| "The analysis could not be queued. Try again." | The run could not start. | Try again. |
| "The alert has too many records to analyse." | The alert is too large. | Tell the case system. |
| **STR analysis failed** | The run did not finish. | Run it again; check the task in **Tasks**. |

### Extracting

| Message | Cause | What to do |
| --- | --- | --- |
| "Run the analysis first: the alert has no graph yet." | Step 1 is not done. | Run the analysis. |
| "The alert's graph is still loading. Extract the results when it has finished." | The Graph window is loading. | Wait, then extract. |
| "The alert's graph did not load in full. Load it again in its Graph window first." | A partial graph. | Load it again. |
| "The alert's Graph window holds no graph. Load it first." | The window is empty. | Load the graph. |
| "The Service delivered only part of this alert's graph. Try again." | A partial answer. | Try again. |

### Sending

| Message | Cause | What to do |
| --- | --- | --- |
| "Extract the results first." | Step 2 is not done. | Extract the results. |
| "Choose a verdict." | No verdict. | Choose one in **Result**. |
| "Write the findings or a comment." | Both texts are empty. | Write at least one. |
| "Only the assignee can send the feedback." | Not your alert. | The assignee sends it. |
| "The feedback is n MB; the Service takes up to 10 MB. Leave out the charts or the graph picture." | Too large. | Switch off **Charts** or **Graph**. |
| "An image is larger than 3 MB." | A picture is too large. | Leave it out, or draw a smaller graph. |
| "The alert was reassigned; you can no longer send its feedback." | Reassigned meanwhile. | The new assignee sends it. |
| "This is not the alert's latest analysis. Run it again or refresh." | A newer run exists. | Choose **Refresh**, or run again. |
| "The alert has not been analysed yet." | No finished run. | Run the analysis. |
| "The run has expired. Reconfirm it in Tasks first." | The run is too old. | Reconfirm it in **Tasks**. |
| "The feedback is already being sent." | A send is in progress. | Wait. |
| "Feedback was already sent for this alert; it stays locked." | Sent earlier. | Nothing to do. |
| "This feedback was already delivered; nothing was sent again." | The same feedback was delivered before. | Nothing to do. |
| "The parent service could not be reached." | Delivery failed. | Choose **Retry sending**. |
| "The parent service's address is not set on the Service." | A setup problem. | Ask an administrator. |

### The list

| Message | Cause | What to do |
| --- | --- | --- |
| **Could not load alerts** | The Service did not answer. | Choose **Retry**. |
| "Your account cannot see every alert." | **All alerts** needs the supervisor right. | Use **Assigned to me**. |

## Related

- [Reports and evidence](#reports-and-evidence)
- [The Graph window](#graph)
- [Table and Chart windows](#table-and-chart)
- [Tasks](#tasks)
