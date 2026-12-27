---
id: alerts-feedback
title: Reporting back on an STR alert
part: Analysts
order: 25.1
summary: Drafting the feedback for an STR alert (verdict, findings, comments, what to include), its PDF, sending it to the parent case system, and what happens after sending, on reload and on sign-out.
requires: graph:create
---

This chapter takes an STR alert from extracted results to an answer the parent case system has received. It covers the **Extracted results** popup, where you draft the feedback; the feedback as a PDF; step 3, **Report back**; what the statuses mean after sending; and what happens to your work when you reload the page, lock the screen or sign out.

How alerts arrive, the list, an alert's details, step 1 **Analyse** and step 2 **Extract results** are in [STR alerts](#alerts). The popup itself is introduced in [The Extracted results popup](#alerts/extracted-results).

## Who can use it {#who}

| Account | What it can do here |
| --- | --- |
| The analyst the alert is assigned to | Drafts the feedback, downloads its PDF and sends it. |
| The assignee, without the right to report back (`alerts:feedback`) | Drafts the feedback and downloads its PDF, but **Send feedback** is greyed: *Your account cannot report findings back (alerts:feedback).* |
| Anyone else, a supervisor included | Cannot draft or send. The alert's **Analysis** tab says *Only the analyst the alert is assigned to can work on it.* |

Only the assignee sends the feedback. The parent case system owns the assignment. If it gives the alert to someone else while you work on it, the notice **STR alert reassigned** tells you, and you can no longer send its feedback. What you had drafted stays in the **Extracted results** popup, read-only: it lists *Verdict:*, *Key findings:* and *Analyst comments:* as plain lines, and its switches are greyed with *Only the analyst the alert is assigned to can work on it.*

## Drafting the feedback {#drafting}

Once the results are extracted, choose **Result** in step 2. The **Extracted results** popup opens over the alert's details. Its subtitle is the alert's reference, and the line under it says where the results came from and when (*From …, …*).

![Extracted results](images/alerts-feedback.png "What to include, the verdict, the key findings and your comments")

The popup has two parts: **Include in the feedback** and **Summary of findings**. **Done**, ×, [[Esc]] or a click outside closes it. What you chose and typed is kept while the page is open.

When the results were saved from the alert's windows, the popup starts with **Modified** and *These results hold your adjustments, saved from the alert’s Graph window and its linked tables and charts (…).* When those windows changed since, a line says *The alert’s windows changed since these results were extracted.*, with **Save again** (it reads **Saving…** while it works). See [Working on the alert's graph](#alerts/alert-graph) and [Save to STR results](#alerts/save-str-results).

### Include in the feedback {#include}

The heading counts how many parts go: for example **Include in the feedback** *3 of 3*. There is one line per part:

| Line | Its figures | What goes when it is on |
| --- | --- | --- |
| **Graph** | The alert's entities and links, for example *120 entities* *310 links* | A picture of the graph, with the counts |
| **Table** | Each table's title and its rows, for example *Entities · 120 rows* | The tables, each with its columns and rows |
| **Charts** | Each chart's title | A picture of each chart |

The summary of findings always goes.

- Switch a line off to leave that part out. All three are on at first.
- A part with nothing extracted shows **None extracted**. Its switch is greyed: *Nothing of this part was extracted.*
- The button at the end of each line (**Open graph**, **Open table**, **Open charts**) opens the alert's Graph window, or its linked Table or Chart window, so you can check or adjust them. Before the analysis has run, it is greyed: *Available once the analysis has run*.
- After sending, the switches are greyed: *The feedback was sent; it can no longer be changed.*

### What is left out {#cuts}

The feedback has limits (see [Limits](#limits)). When the extracted results go beyond them, the lines under the switches say what will be left out, with numbers, before you send. The same lines are repeated in the send confirmation.

| Line | What it means |
| --- | --- |
| *Only the first 200 of N findings are sent.* | More than 200 lines in **Key findings**. |
| *Only the first 20 of N tables are sent.* | More than 20 tables. |
| *Only the first 2,000 of N rows of “…” are sent.* | A table has more rows than are sent. |
| *Only the first 20 of N charts are sent.* | More than 20 charts. |
| *The graph picture could not be drawn; the feedback goes without it.* | **Graph** is on, but no picture of the graph was made. |
| *The graph picture is over 3 MB (or not PNG or JPEG) and is left out.* | The graph picture is too large. |
| *1 chart picture could not be drawn; the feedback goes without it.* (or *N chart pictures could not be drawn; the feedback goes without them.*) | Some charts have no picture. |
| *1 chart picture is over 3 MB (or not PNG or JPEG) and left out.* (or *N chart pictures are over 3 MB …*) | Some chart pictures are too large. |

Only the parts that are switched on are counted. The same list is described in [Left out of the feedback](#alerts/left-out).

### The verdict {#verdict}

Under **Summary of findings**, **Verdict** offers **Suspicious**, **Clean** and **Undetermined**.

- The verdict the system set is marked **Auto**. It is **Suspicious** when a rule flagged; otherwise it is the Service's own verdict, if it gave one.
- With no flagged rule and no verdict from the Service, nothing is chosen: you choose. **Clean** is never assumed.
- Moving off the system's verdict asks first. **Change the verdict** says, for example, *The system set this alert's verdict to Suspicious from its flagged rules (FUND_FLOW 4, CIRCULAR_FLOW 2). Change it to Clean?* (or *… from the Service’s own verdict.*). Choose **Set Clean** (the name of your choice) to change it, or **Cancel** to keep it. Moving between verdicts you chose yourself does not ask.
- Your choice stays when you extract the results again.

From the keyboard, [[Tab]] reaches the verdict once (the chosen one, else the first). [[←]] [[→]] or [[↑]] [[↓]] move to the previous or next verdict and choose it, round from the last to the first; [[Home]] and [[End]] choose the first or the last. Moving off the system's verdict asks first, as with the mouse.

### Key findings and analyst comments {#summary}

| Box | What it is | Limit |
| --- | --- | --- |
| **Key findings** | *one per line; drafted from the graph*. Linkx writes a first draft from the alert's graph; edit it freely. Until you edit it, extracting again drafts it again from the new results. Once you have edited it, your text stays. | 6,000 characters in the box (the counter shows *n / 6,000*); the first 200 lines are sent |
| **Analyst comments** | *Your assessment for the parent service*. Empty at first. | 4,000 characters (*n / 4,000*) |

Empty lines in **Key findings** are not sent. You need at least one of the two boxes to send.

### To draft the feedback {#to-draft}

1. In step 2, choose **Result**.
2. Under **Include in the feedback**, switch off any part you do not want to send. Read the lines under the switches, if any.
3. Check the **Verdict**. Change it if your analysis disagrees, and confirm.
4. Read the drafted **Key findings**. Keep one finding per line; delete or add lines.
5. Write your **Analyst comments**.
6. Choose **Done**.

## The feedback as a PDF {#pdf}

**Download PDF** in step 3 saves the feedback as a PDF report, the **STR Feedback Report**. It is for your own records and for colleagues: it does not send anything. It is available once the results are extracted, before and after sending, until the parent service acknowledges the feedback (see [After acknowledgement](#acknowledged)).

### PDF options {#pdf-options}

**Options**, beside **Download PDF**, opens **PDF options** (its title tip: *How long the PDF is, and what its entities are named by*).

![PDF options](images/alerts-pdf-options.png "Options beside Download PDF: the report's size and how its entities are named")

| Option | Choices |
| --- | --- |
| **Report size** | **Brief**: *A short report: the top few of each part.* **Standard** (the default): *The leading ones of each part, for a report of usual length.* **Full**: *Everything: every subject, profile, relationship and row.* |
| **Identify entities by** | **Label (as on the graph)**, or one of the graph's properties. *Names the entities in the PDF’s written sections. The graph picture, tables and charts keep the names they were extracted with.* |

*For the downloaded PDF only. The feedback sent to the parent service is not changed by these.* **Done** keeps your choices; **Download PDF** in the popup keeps them and makes the PDF. The choices stay with the alert while the page is open.

### To download the PDF {#to-download-pdf}

1. Extract the results and draft the feedback.
2. Optionally, choose **Options** and set the report size and the entity names.
3. Choose **Download PDF**. The button reads **Making PDF…** until the file is handed to your browser.

One PDF at a time is made for an alert: while one is being made, the buttons are greyed (*The PDF is being made.*).

| **Download PDF** or **Options** greyed | Why |
| --- | --- |
| *Extract the results first.* | Step 2 is not done. |
| *Available when the analysis has finished* | The alert is being analysed. |
| *The parent service acknowledged the feedback; its pictures and tables are no longer kept in this page, so the PDF cannot be made here.* | See [After acknowledgement](#acknowledged). |

### What the PDF holds {#pdf-contents}

The file name starts with `LinkxSTR_Feedback_`, then the alert's reference and a number. It uses the NBE report frame, with **STR FEEDBACK REPORT** in its headers, the **CONFIDENTIAL** watermark and the marking *CONFIDENTIAL · For authorised investigation use only*.

| Part | What it holds |
| --- | --- |
| Cover | The title *STR Feedback · reference*. **Case ID** and **Analysis Reference ID**: the alert's reference. **Analyst / Investigator Details**: your name. **System Flagged Rule**: the rules that flagged. **Graph Alert**: *Not applied (STR alert)*. **Run Settings**: what the alert's run was made with, when the Service recorded it. The domain the run used, in the line *NATIONAL BANK OF ETHIOPIA · Domain : …*, when it is known. The purpose is the alert's reason. |
| Findings | Your **Key findings**. |
| Assessment | *Verdict: …* and your **Analyst comments**. |
| Graph picture | Only when **Graph** is on. |
| **Extracted charts** | Only when **Charts** is on and charts were extracted. |
| Tables | Only when **Table** is on. |
| Method (appendix) | The source, the run-settings remark in full, and for modified results the line *Modified results: …*. |

How much of each part goes in follows **Report size**. When the results are **Modified**, every page header says **MODIFIED**, and every section follows the graph as you saved it from the alert's windows, not the alert's graph as first analysed. The other sections are those of the graph report: see [The graph report](#graph/graph-report).

Like other report PDFs, it prints its export record number when the record is made in time (see [Reference](#reference)).

### When the PDF cannot be made {#pdf-failed}

The message line under the steps says why, in red:

| Message | What to do |
| --- | --- |
| *The alert’s graph could not be loaded.* | Try again; if it goes on, extract the results again. |
| *The PDF could not be made: …* | The notice **STR feedback PDF not made** says the same. Try again. |
| *Extract the results first.* | Extract the results. |

## Step 3: Report back {#report-back}

Step 3 sends the feedback to the parent case system, through the Service. It is **Next** once the results are extracted, for the assignee.

Until you send, the step says *Send the findings to the parent service for this alert.*, or why you cannot send yet. **Send feedback** is greyed with the same reason:

| Reason | What to do |
| --- | --- |
| *Extract the results first.* | Extract the results in step 2. |
| *Choose a verdict.* | Choose one in **Result**. |
| *Write the findings or a comment.* | Write at least one of **Key findings** and **Analyst comments**. |
| *Run the analysis first.* | Analyse the alert in step 1. |
| *The analysis is still running.* | Wait for the analysis to finish. |
| *Only the assignee can send the feedback.* | The assignee sends it. |
| *Your account cannot report findings back (alerts:feedback).* | Ask your administrator for the right. |
| *Available when the analysis has finished* | The alert is being analysed again; wait. |

### To send the feedback {#to-send}

1. Make sure the results are extracted, a verdict is chosen, and the findings or a comment are written.
2. In step 3, choose **Send feedback**. **Send the feedback?** opens.
3. Read what it will send, and what is left out.
4. Choose **Send**, or **Keep editing** to go back without sending.

### Send the feedback? {#confirm-send}

Sending cannot be undone, so Linkx asks first. The question says:

![Send the feedback?](images/alerts-send-confirm.png "The question before sending: what goes, and what is left out")

*It goes to the parent case system and cannot be changed afterwards. It sends the verdict Suspicious, 12 findings, 2 tables, 3 charts and the graph picture.*

- The verdict, and the numbers of findings, tables and charts, are those that will be sent, after the limits. A part that is switched off counts as 0.
- It ends with *and the graph picture* or *and no graph picture*.
- When something is left out, the lines from [What is left out](#cuts) follow, for example *Only the first 2,000 of 5,400 rows of “Relationships” are sent.*

**Send** sends it. **Keep editing** closes the question; nothing is sent.

### What happens when you send {#on-send}

1. Linkx first checks the size. Above 10 MB nothing is sent, and the message line says *The feedback is N MB; the Service takes up to 10 MB. Leave out the charts or the graph picture.*
2. The button reads **Sending…** and the status becomes **Sending feedback**.
3. When the Service has delivered it, the status becomes **Feedback sent** and the notice **STR feedback sent** says *…: delivered to the parent service, waiting for its acknowledgement.*
4. When the parent service confirms it, the status becomes **Acknowledged** and the notice **STR feedback acknowledged** says *…: the parent service confirmed it received the findings.*

Each notice has **Open in Reports**, which opens the alert. They are also written in the alert's **History**.

The feedback holds the verdict, the flagged rules, the key findings (one per line), your comments, the parts switched on, and, when the Service records it, whether the results were **Modified**.

Two other answers end the send without an error:

| Message | What it means |
| --- | --- |
| *This feedback was already delivered; nothing was sent again.* | The same feedback was delivered before. Nothing to do. |
| *External access is turned off; the feedback is sent when it is turned back on.* | An administrator has turned off external access. The Service keeps the feedback and sends it when access is back on. |

## After sending {#after-sending}

![Acknowledged](images/alerts-sent.png "Sent and acknowledged: the steps are done and the answer is locked")

| Status | Step 3 says | What to do |
| --- | --- | --- |
| **Feedback sent** | *Sent …, awaiting acknowledgement (the parent service may acknowledge later, or not at all).* | Nothing. The parent may acknowledge later, or never. |
| **Acknowledged** | *The parent service acknowledged the findings (…).* | Nothing. The alert is closed. |
| **Feedback failed** | *Delivery failed: …. Retry when ready.* | See [Feedback failed](#feedback-failed). |

When the results were **Modified** and the Service recorded it, step 3 adds *The feedback is recorded as holding modified results.*

Once the feedback is sent, the alert is locked:

- **Send feedback**, **Run link analysis** / **Run again** and **Extract again** are gone;
- the verdict, the two boxes and the switches cannot be changed; their tip says *The feedback was sent; it can no longer be changed.*;
- **Result** still shows what was sent, and **Download PDF** stays until the acknowledgement.

### Feedback failed {#feedback-failed}

The Service could not deliver the feedback to the parent, or the parent did not accept it. The status becomes **Feedback failed**, the notice **STR feedback failed** says *…: …. Retry from Reports.*, and step 3 says *Delivery failed: …. Retry when ready.*

The reason is the Service's, for example *The parent service could not be reached.* or *The parent service’s address is not set on the Service.* When the Service is retrying by itself, the message adds *The Service keeps retrying automatically; Retry sends it now.*

Your draft is kept. To send it again:

1. Choose **Open in Reports** on the notice, or open the alert from **Reports** ▸ **Alert reports**.
2. On its **Analysis** tab, choose **Retry sending** in step 3.
3. **Send the feedback?** asks again. Choose **Send**.

You can still change the draft, extract again or run the analysis again before you retry. If the reason is *The parent service’s address is not set on the Service.*, ask your administrator first.

### STR feedback not confirmed {#not-confirmed}

![STR feedback not confirmed](images/alerts-not-confirmed.png "No clear answer came: the alert stays sendable")

Sometimes no clear answer comes back: the connection broke, or the Service answered with an error that does not say what happened to the feedback. Linkx then does not know whether it arrived. The alert goes back to the status it had (**Analysed** or **Feedback failed**) and stays sendable. The notice **STR feedback not confirmed** and the message line say:

*The feedback was not confirmed: … . It may not have reached the parent service. Try again.*

| The reason in it | What happened |
| --- | --- |
| *the Service could not be reached* | The request did not reach the Service. |
| *the sign-in was not accepted* | Your sign-in was refused for this action. The notice **Sign-in required** may appear too. |
| *the Service did not find the alert* | The Service has no such alert now. |
| *the Service answered with an error (N)* | The Service failed. |
| *the Service answered N* | Another answer. |
| *no answer came* | No answer at all. |

**What to do:** choose **Send feedback** again. If the first one did arrive, the Service does not send it twice: it answers *This feedback was already delivered; nothing was sent again.* Choose **Refresh** in Reports first if you want to see the alert's latest status.

Two answers say what to do instead:

| Message | What to do |
| --- | --- |
| *The feedback is too large for the Service to take (10 MB at most). Leave out the charts or the graph picture, then send it again.* | Switch off **Charts** or **Graph** in **Result**, then send. The notice **Upload too large** (*The request is larger than the server accepts.*) may appear too. |
| *The Service is taking too many requests. Wait N seconds, then send it again.* (or *Wait a moment*) | Wait, then send. The notice **Slow down** may appear too. |

The alert's **History** records *Feedback not confirmed*.

### Refusals the Service names {#refusals}

When the Service refuses the feedback for a reason it names, the message line says it. The alert keeps the status it had, except where the table says **Feedback failed**.

| Message | What to do |
| --- | --- |
| *The alert was reassigned; you can no longer send its feedback.* | The new assignee sends it. |
| *This is not the alert’s latest analysis. Run it again or refresh.* | Choose **Refresh** in Reports, or run the analysis again and extract again. |
| *The alert has not been analysed yet.* | Run the analysis. |
| *The run has expired. Reconfirm it in Tasks first.* | Choose **View task**, then **Reconfirm** in Tasks (see [Reconfirm](#tasks-keeping/reconfirm)). Then send again. |
| *The feedback is already being sent.* | Wait for it. |
| *Feedback was already sent for this alert; it stays locked.* | Nothing to do. |
| *Only the assignee of this alert (or a supervisor) can do that.* | The assignee sends it. |
| *An image is larger than 3 MB.* | Switch off **Graph** or **Charts**, or extract smaller results. |
| *Your account lacks the “alerts:feedback” permission.* | Ask your administrator. |
| *The parent service could not be reached.* | **Feedback failed**. Choose **Retry sending** later. |
| *The parent service’s address is not set on the Service.* | **Feedback failed**. Ask your administrator. |
| *The feedback could not be sent.* (or the Service's own text) | Try again later; ask your administrator if it goes on. |

### After acknowledgement {#acknowledged}

Once the parent service has acknowledged the feedback, the page lets go of the heavy parts of the results: the pictures, the table rows and the copy of the graph kept with the results. **Result** still shows what was sent (the counts, the table and chart titles, the verdict and your texts).

**Download PDF** and **Options** are then greyed: *The parent service acknowledged the feedback; its pictures and tables are no longer kept in this page, so the PDF cannot be made here.* Download the PDF before the acknowledgement if you need one.

## Leaving the page: reload, lock, sign-out {#leaving}

Your drafts live only in the page: the extracted results, the switches, the verdict, the key findings, your comments and the PDF options. They are not kept by the Service until you send them. What the Service holds comes back: each alert's status, its analysis and the feedback once sent.

> **Note:** Linkx does not warn you about unsent STR results when you reload, close the tab or sign out. Send the feedback, or download the PDF, before you leave.

### Reloading the page or closing the tab {#reload}

- Unsent results are lost: the extracted results, the verdict, the key findings and your comments. The browser asks first while any of your alerts has extracted results not sent. The alert's **History** in the page starts again too.
- When the page loads again, the alerts are read again from the Service, with their status. An alert that was analysed is **Analysed** again: extract the results again, and draft the feedback again.
- An analysis that was running goes on at the Service.
- A feedback already sent stays sent: its status comes from the Service.

If you keep your workspace and restore it, the alert's Graph window comes back only when the alert's graph was saved as evidence. It then reloads from the evidence and is still the alert's graph. A Graph window that showed the alert's run comes back as *It showed a run whose session has ended.*, no longer tied to the alert: open the alert's graph again from its steps.

### Locking {#lock}

Locking the screen, by hand or when idle, changes nothing: your drafts stay, and a send or a PDF that was being made goes on.

### Signing out {#sign-out}

Signing out, or being signed out when idle, clears every alert from the page, with the drafts, the pictures and the kept graph copies. While any of your alerts has extracted results not sent, **Sign out now?** lists them: "1 STR alert has extracted results that were not sent: they will be lost." When you sign in again, the alerts load from the Service, and **n STR alerts need your analysis** names those waiting for you. See [Locking and signing out](#lock-and-sign-out).

### Switching domain {#domain-switch}

Switching your active domain does not reload the alerts or change your drafts. An alert's run always uses its domain's settings; the PDF names the domain its run used.

### When the connection comes back {#reconnect}

When the page's connection to the Service comes back, the alerts are read again, so a change you missed meanwhile shows. Your drafts stay.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Feedback size | 10 MB in all; checked before sending |
| Each picture (graph, chart) | PNG or JPEG, at most 3 MB; a larger one is left out |
| Tables | The first 20 are sent, with the first 2,000 rows of each |
| Charts | The first 20 are sent |
| Key findings | 6,000 characters in the box; the first 200 lines are sent |
| Analyst comments | 4,000 characters |
| Who sends | The assignee only, with `alerts:feedback` |
| PDFs at a time | One per alert |

For every limit in the application, see [Reference](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| No **Result** button | The results are not extracted. | Choose **Extract results** in step 2. |
| **Send feedback** greyed | Its tip says why (see [Step 3: Report back](#report-back)). | Do what it says. |
| A switch is greyed: *Nothing of this part was extracted.* | Nothing of that part came out of the extraction. | Open the windows, adjust them and save to the STR results, or send without it. |
| *The feedback is N MB; the Service takes up to 10 MB. Leave out the charts or the graph picture.* | The feedback is too large. | Switch off **Charts** or **Graph**, then send. |
| The confirmation says something is left out | The results go beyond the limits. | Send as it is, or reduce the results and extract again. |
| **STR feedback not confirmed** | No clear answer came back. | Choose **Send feedback** again; it is not sent twice. |
| **Feedback failed** | The parent did not accept it, or could not be reached. | **Retry sending** later; ask your administrator if the address is not set. |
| *The run has expired. Reconfirm it in Tasks first.* | The alert's run is too old. | Reconfirm it in **Tasks**, then send. |
| **Download PDF** greyed after the acknowledgement | The page no longer keeps the pictures and tables. | Download the PDF before the acknowledgement next time. |
| **STR feedback PDF not made** | The PDF could not be drawn. | Try again. |
| After a reload, **Result** is gone and the alert is **Analysed** | Unsent drafts are lost on reload. | Extract the results again and draft again. |
| Status stays **Feedback sent** | The parent has not acknowledged it. | Nothing; it may acknowledge later, or not at all. |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [STR alerts](#alerts)
- [Reports and evidence](#reports-and-evidence)
- [The graph report](#graph/graph-report)
- [Keeping runs and their results](#tasks-keeping)
- [Locking and signing out](#lock-and-sign-out)
- [Reference: limits and privileges](#reference)
