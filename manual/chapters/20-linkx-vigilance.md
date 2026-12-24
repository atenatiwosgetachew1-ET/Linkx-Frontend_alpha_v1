---
id: linkx-vigilance
title: Linkx Vigilance
part: Administrators
order: 5
summary: The automatic monitoring engine: its health, its audit runs and findings, pausing it and re-analysing history.
windows: settings/vigilance
requires: graph:create
---

Linkx Vigilance is the monitoring engine that reads the transaction stream on its own, in time windows, and analyses each window without anyone starting a run. What it finds appears in Reports ▸ **System reports**. **Settings ▸ Linkx Vigilance** shows the engine's health and the record of its runs, and lets an administrator pause it or make it analyse a period again.

## Who can use it

| Action | Needs |
|---|---|
| See the Linkx Vigilance tab: the engine's state, figures and audit log | Any account except a view-only (Viewer) account |
| Download the summary | Any account that sees the tab |
| Open the findings (**Show findings**, or a run) | `graph:create` or `reports:read` |
| Turn the engine on or off, re-analyse history | `users:manage` (administrators) |

A view-only account does not see the tab at all. The engine switch and **Re-analyze history** are not shown to an account without `users:manage`.

![Linkx Vigilance](images/vigilance.png "The engine's state and figures, and the audit log of its latest runs")

## The engine

The top of the page shows the name of the feed the engine reads, the **Last window end** (the end of the last time window it has analysed), and its state:

| State | Means |
|---|---|
| **active** | The engine is running and analysing new windows |
| **paused** | An administrator turned the engine off; no new windows are analysed |
| **inactive** | The Service reports the engine as not running |

An administrator also sees the switch beside it: **Engine on** or **Engine off**.

The figures under it:

| Figure | Means |
|---|---|
| **Total digested counter** | How many records the engine has analysed in all |
| **Succeeded** | Runs in the audit log that finished successfully, of the finished runs |
| **Failed** | Runs in the audit log that failed; open one to see its error |
| **Average duration** | The average time of the finished runs, in milliseconds |

For call data records, the labels speak of calls and sessions instead of records.

## The audit log

The **Audit log** lists the engine's latest runs, running ones first. It refreshes every 10 seconds while the tab is in front (**Live · 10s**).

| Column | Means |
|---|---|
| **Run ID** | The run's identifier |
| **Window** | The start and end of the time window the run analysed |
| **Duration (ms)** | How long the run took |
| **Records** | How many records the window held (**Calls (CDRs)** for call data) |
| **Status** | Running, succeeded or failed |

A failed run with an error shows **View error**. Click it to read the **Engine error trace**.

## Findings {#findings requires=graph:create,reports:read}

To see what the engine found:

1. Click **Show findings** to open Reports on **System reports**, in a window titled *Vigilance findings*.
2. Or click a run in the audit log to open the findings of that run's time window.

Linkx first checks that the window has reports. A run that processed no records has no findings: *This audit run processed 0 records, so there are no findings to display.* If the check finds nothing, Linkx says *No flagged reports are available for this audit window.*

## Download the summary

1. Click **Download summary**. The **Download summary** popup opens, with a preview of page 1.
2. Under **Rows**, choose **All runs**, **Successful** or **Failed / incomplete**.
3. Under **Columns**, tick **All**, or choose **Choose columns…** to pick them one by one. **Error** is optional and starts unticked.
4. Under **Page**, choose **Auto**, **Portrait** or **Landscape**.
5. Choose **Download PDF** to save the file, or **Print** to open it in a new tab, ready to print.

The PDF is made in the bank's document frame. Its header gives the feed name, the state, the last window end and the total analysed. The runs follow, one per row, with their status. Every page carries **CONFIDENTIAL · For authorised investigation use only**, the watermark and the page number.

## Pause and resume the engine {#pause-resume requires=users:manage}

To pause the engine:

1. Turn the switch beside the state to **Engine off**.
2. Linkx confirms *Engine paused.* The state shows **paused**.

To resume it, turn the switch back to **Engine on** (*Engine resumed.*). While paused, no new windows are analysed.

## Re-analyse history {#re-analyse requires=users:manage}

Re-analysing makes the engine go back to a date and time and analyse everything again from there. Use it after the rules, thresholds or data of a past period have changed.

> **Warning:** Rewinding clears the audit log after the selected date and forces the engine to re-process all transactions. This may cause high CPU usage.

To re-analyse history:

1. Click **Re-analyze history**.
2. In **Select date & time**, choose where the engine should start again.
3. Click **Confirm rewind**.
4. Linkx confirms *Clock rewound*: the engine will re-process history.

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *Failed to load xVigilance health data* | The Service did not answer | Click **Retry request**. If data was loaded before, it stays shown with *(showing the last loaded data)* |
| *No data available.* | The engine has no checkpoint yet | Click **Refresh** later |
| *Failed to toggle engine state: …* | The Service refused or did not answer | Try again; check that your account holds `users:manage` |
| *Rewind failed* | The Service refused the date or did not answer | Check the date, and try again |
| *Failed to generate the PDF. Please try again.* | The summary could not be made in the browser | Try again |
| The audit log stops refreshing | The tab is in the background | Bring the tab to the front; it refreshes again at once |
| *You need graph:create or reports:read to use Reports.* | The account cannot open Reports | Ask an administrator |

## Related

- [Reports and evidence](#reports-and-evidence)
- [Configuration](#configuration)
- [Following your team's work](#team-work)
