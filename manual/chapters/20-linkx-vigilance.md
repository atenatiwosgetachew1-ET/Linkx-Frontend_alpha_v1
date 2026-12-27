---
id: linkx-vigilance
title: Linkx Vigilance
part: Administrators
order: 5
summary: The automatic monitoring engine: its health, its audit runs and findings, pausing it and re-analysing history.
windows: settings/vigilance
requires: reports:read, users:manage, graph:create+reports:read_system
---

Linkx Vigilance is the monitoring engine that reads the transaction stream on its own, in time windows, and analyses each window without anyone starting a run. What it finds appears in Reports ▸ **System reports**. **Settings ▸ Linkx Vigilance** shows the engine's health and the record of its runs, and lets an administrator pause it or make it analyse a period again.

## Who can use it

| Action | Needs |
|---|---|
| See the Linkx Vigilance tab: the engine's state, figures and audit log | `reports:read`, `reports:read_system` or `users:manage`; never a view-only (Viewer) account |
| Download the summary | Any account that sees the tab |
| **Show findings** | `graph:create`, `reports:read`, `reports:read_system` or `reports:read_evidence` |
| Click a run in the audit log to see its reports | `reports:read` or `reports:read_system` |
| Turn the engine on or off, re-analyse history | `users:manage` (administrators) |

A view-only account does not see the tab at all. The engine switch and **Re-analyze history** are not shown to an account without `users:manage`. Without `reports:read` or `reports:read_system`, the runs in the audit log cannot be clicked, and the note under the log says only *Refreshes every 10 seconds.*

![Linkx Vigilance](images/vigilance.png "The engine's state and figures, and the audit log of its latest runs")

## The engine

While the tab loads, it says *Loading xVigilance health…*.

The top of the page shows the name of the feed the engine reads (**BDR Transaction Stream** when the Service gives no name, **CDR Voice/SMS Stream** for call data), **Progress tracker**, the **Last window end** (the end of the last time window it has analysed, or *N/A*), and its state:

| State | Means |
|---|---|
| **active** | The engine is running and analysing new windows |
| **paused** | An administrator turned the engine off; no new windows are analysed |
| **inactive** | The Service reports the engine as not running |

Another state the Service sends is shown as it is sent.

An administrator also sees the switch beside it: **Engine on** or **Engine off** (**Updating…** while it changes).

The figures under it:

| Figure | Means |
|---|---|
| **Total digested counter** | How many records the engine has analysed in all |
| **Succeeded** | Runs in the audit log that finished successfully, of the finished runs |
| **Failed** | Runs in the audit log that failed; open one to see its error |
| **Average duration** | The average time of the finished runs, in milliseconds |

For call data records, the labels speak of calls and sessions instead of records: **Total digested calls & sessions**, **CDR ingestion progress tracker**, **Last window end time**.

## The audit log

The **Audit log** (**CDR stream audit log** for call data) lists the engine's latest runs, running ones first, with how many there are. It refreshes every 10 seconds while the tab is in front (**Live · 10s**). **Refresh** at the foot of the Settings window loads it again at once.

| Column | Means |
|---|---|
| **Run ID** | The run's identifier |
| **Window** | The start and end of the time window the run analysed |
| **Duration (ms)** | How long the run took |
| **Records** | How many records the window held (**Calls (CDRs)** for call data) |
| **Status** | Running, succeeded or failed |

With no runs yet, the log says *No runs found.*

A failed run with an error shows **View error**. Click it to read the **Engine error trace**, and **Close** it.

## Findings {#findings requires=graph:create,reports:read,reports:read_system,reports:read_evidence}

To see what the engine found:

1. Click **Show findings** to open Reports on **System reports**, in a window titled *Vigilance findings*.
2. Or, with `reports:read` or `reports:read_system`, click a run in the audit log (or select it and press [[Enter]]) to open the findings of that run's time window. The note under the log then says *Click a run to open its findings.*

Before opening a run's findings, Linkx checks that its window has reports:

| Notice | Means |
|---|---|
| **No records**: *This audit run processed 0 records, so there are no findings to display.* | The run analysed nothing (*call records* for call data). Nothing opens |
| **No reports found**: *No flagged reports are available for this audit window.* | The window has no reports. Nothing opens |
| **Check failed**: *Could not verify reports; opening the findings anyway.* | The check did not get an answer. Reports opens on the window anyway |

## Download the summary

1. Click **Download summary**. The **Download summary** popup opens, with a preview of page 1.
2. Under **Rows**, choose **All runs**, **Successful** or **Failed / incomplete**.
3. Under **Columns**, tick **All**, or choose **Choose columns…** to pick them one by one. **Error** is optional and starts unticked.
4. Under **Page**, choose **Auto**, **Portrait** or **Landscape**.
5. Choose **Download PDF** to save the file, or **Print** to open it in a new tab, ready to print.

The PDF is made in the bank's document frame, headed **LINKX · XVIGILANCE HEALTH SUMMARY**. Its header gives the feed name, the state as the page shows it (**PAUSED** while the engine is paused), the last window end and the total analysed; a figure the Service did not send reads *not reported*. The runs follow, one per row, with their status. Every page carries **CONFIDENTIAL · For authorised investigation use only**, the watermark and the page number.

The file is named `xvigilance_summary_` followed by the date and time, for example `xvigilance_summary_2026-12-25T10-30-00-000Z.pdf`.

If the browser does not open a new tab for **Print**, Linkx downloads the PDF instead: *The browser did not open a new tab: the PDF was downloaded instead; print it from there.*

## Pause and resume the engine {#pause-resume requires=users:manage}

Pausing stops the analysis for everyone, so Linkx asks first.

To pause the engine:

1. Turn the switch beside the state to **Engine off**.
2. Linkx asks: **Pause Linkx Vigilance**, *Pause Linkx Vigilance? No new windows are analysed, for anyone, until it is resumed.* Click **Pause engine**, or **Cancel** to leave it running.
3. Linkx confirms *Engine paused.* The state shows **paused**.

To resume it, turn the switch back to **Engine on**. No question is asked: *Engine resumed.* While paused, no new windows are analysed.

![Linkx Vigilance, pause question](images/vigilance-pause-confirm.png "Turning the engine off asks first: no new windows are analysed, for anyone, until it is resumed")

## Re-analyse history {#re-analyse requires=users:manage}

Re-analysing makes the engine go back to a date and time and analyse everything again from there. Use it after the rules, thresholds or data of a past period have changed.

> **Warning:** Rewinding clears the audit log after the selected date and forces the engine to re-process all transactions. This may cause high CPU usage.

To re-analyse history:

1. Click **Re-analyze history** (**Re-analyze CDR history** for call data). The **Re-analyze history (rewind)** popup opens.
2. In **Select date & time**, choose where the engine should start again. It must be in the past: later times cannot be picked.
3. Click **Confirm rewind**. It is greyed until a date is chosen (*Choose a date and time first.*), and reads **Rewinding…** while it works; the popup cannot be closed meanwhile.
4. Linkx confirms **Clock rewound**: *The xVigilance engine was rewound and will re-process history.*

![Re-analyse history](images/vigilance-rewind.png "Choosing the date and time the engine starts again from")

## Troubleshooting

Linkx words every failure itself; it never shows the Service's raw error.

| Symptom | Cause | What to do |
|---|---|---|
| *Failed to load xVigilance health data.* | The Service did not answer | Click **Retry request**. If data was loaded before, it stays shown with *(showing the last loaded data)* |
| *No data available.* | The engine has no checkpoint yet | Click **Refresh** later |
| **Engine state**: *Your account lacks the “users:manage” permission.* | The Service refused the switch: your account cannot pause or resume the engine | Ask an administrator |
| **Engine state**: *The engine state could not be changed. Try again.* | The Service did not answer, or gave no reason | Try again |
| **Rewind**: *Choose a date and time in the past.* | The date chosen is later than now | Choose an earlier date and time |
| **Rewind failed**: *The rewind could not be started. Try again.* | The Service refused the date or did not answer | Check the date, and try again |
| *Your session expired. Please sign in again.* | Your session ended | Sign in again |
| *Failed to generate the PDF. Please try again.* | The summary could not be made in the browser | Try again |
| *The browser did not open a new tab: the PDF was downloaded instead; print it from there.* | The browser blocked the new tab for **Print** | Open the downloaded PDF and print it |
| The audit log stops refreshing | The tab is in the background | Bring the tab to the front; it refreshes again at once |
| Clicking a run does nothing | Your account holds neither `reports:read` nor `reports:read_system` | Use **Show findings**, or ask an administrator |
| **Check failed**: *Could not verify reports; opening the findings anyway.* | The reports check got no answer | Look at the findings that open; if they are empty, try again later |
| **No reports found**: *No flagged reports are available for this audit window.* | The engine flagged nothing in that window | Nothing to do |

## Related

- [Reports and evidence](#reports-and-evidence)
- [Service accounts](#service-accounts)
- [Configuration](#configuration)
- [Following your team's work](#team-work)
