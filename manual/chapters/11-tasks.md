---
id: tasks
title: Tasks
part: Analysts
order: 12
summary: Following analyses as they run, reading their verdicts and logs, and keeping their results.
windows: window/tasks
requires: graph:create
---

Every analysis is a *task*: a run from a Source window, from the quick analysis panel, or started for an STR alert. The **Tasks** window lists them, running and finished, and is where you read a run's verdict, flags, details and log, open its graph and save it as evidence.

Open it from the launcher's **Tasks** button, from **Show task** in a Source window, or from **View task** in the quick analysis panel. A view-only account has no Tasks window.

![The Tasks window](images/tasks-window.png "Running tasks first, then history; the chosen task on the right")

## The top of the window

**Analysis tasks** heads the window. On the right, the sessions meter shows how many of your 3 analysis sessions are in use, for example **1 / 3 sessions**; point at it to see what holds them (Source windows, background runs, quick analyses, runs kept for their graph).

### Filters

The filters along the top narrow the list. Each shows how many tasks it holds.

| Filter | Shows |
| --- | --- |
| **All** | Every task in the list. |
| **Active** | Tasks queued, starting or running. |
| **Completed** | Tasks that finished. |
| **Stopped / failed** | Tasks that were stopped, or failed. |
| **Kept** | Background runs that completed and whose session is kept for their graph. |
| **Own settings** | Runs made with own columns or a column mapping of your own. |
| **Saved** | Runs saved as evidence. |

When you open **Kept** with runs in it, a notice reminds you that each still uses one of your analysis sessions, and how to free it.

On the right of the filters:

- **Archived** also lists older tasks the Service has archived.
- **Scope** (only with the right to see everyone's tasks) switches between **My tasks** and **All tasks**. See [Following your team's work](#team-work).
- The window loads the newest **50** tasks. When the Service holds more, the **History** heading says so as two numbers, for example **History 50/312**: 50 here, 312 in all. With a filter chosen it shows the plain count.
- **Clear finished tasks** (the bin) clears finished tasks from this list. Running tasks and tasks whose session is kept stay.

## The list

**Active** tasks are listed first, then the **History**. Use [[↑]] and [[↓]] (or [[Home]] and [[End]]) to move through the list.

| In a row | What it shows |
| --- | --- |
| Status dot and title | The action, for example **Link Analysis**, and the task's number, such as **#4**. |
| Second line | The input, for example *Batch storage: 2 files*; with **All tasks**, who ran it. |
| Time | How long it has run, or how long it took. |
| **Background** | The run goes on after its Source window was closed. |
| **Session kept** | The run's session is kept so its graph can be shown and saved. |
| Own settings | Made with own columns or a column mapping of your own. |
| **Expires soon**, **Expired**, **Archived** | Where the task is in its life on the Service. |
| State | **Queued** (or **Starting**), **Running**, **Completed**, **Stopped** or **Failed**. |

## A task

Choose a task to see it on the right. Its header shows **Task #** and where it came from, the title, the state, and the time it has run (ticking while it runs). The line below says what it is doing: *In progress* with the rows ingested, *Analysing* once the rows are in, *Finishing*, or *Finished* with the date. For a run that did not simply finish, it says why.

![A finished task](images/tasks-finished.png "Verdict and flags, Save as evidence, run details and the activity log")

### Actions

| Button | What it does |
| --- | --- |
| **Go to source** | Brings the task's Source window to the front, while it is open. |
| **Show graph** | Opens the run's graph in a Graph window, or brings it to the front. Available once the analysis has started on the Service, and for a live run a moment after (about 1.5 seconds), so the graph always arrives; it needs the right to open graphs. |
| **Release session** | For a kept run: frees its analysis session. Its graph can then no longer be shown or saved, unless the Service keeps it. |
| **Terminate** | Stops a running task. It works for runs started in this page. |
| **Save as evidence** | Keeps a completed run as a permanent record in Reports. |
| **Open in Reports** | For a run already saved: opens its evidence. |
| **Reconfirm** | For an expired or archived run of your own: brings it back so it can be saved or reported. |

### The verdict and flags

Under the header, the verdict says what the run found:

| Verdict | What it means |
| --- | --- |
| **Analysing** | The run is going and nothing is flagged yet. |
| **Suspicious** | At least one rule flagged something. Each rule is named with how many it flagged; **+N** holds the rest (point at it). While the run goes, the verdict is provisional. |
| **Clean** | The Service found nothing to flag. The detail says if some rules could not run. **Clean (own mapping)** or **Clean (own columns)** when it was made with settings of your own. |
| **No flags raised** | A quick analysis that flagged nothing. A short run cannot show patterns over time, so it is never called *Clean*. |
| **Clean (unconfirmed)** | Recorded before the Service noted which rules could not run. Run it again to confirm. |
| **Not determined** | No verdict: stopped or failed first, a Store data or Mapping run (which analyses nothing), or rules that could not run. |

> **Note:** A verdict is an aid to your judgement, not a conclusion. Linkx never calls a run clean unless the Service says so.

### Run details

**Run details** can be folded with **Hide** and opened with **Show**; folded, it shows the action, input and rows on one line. Your choice is kept for the next task.

| Field | What it shows |
| --- | --- |
| **Action** and **Rule** | What was run, and the rule a Link Analysis applied. |
| Columns | For Source / Target Mapping, the source and target column and the relationship label. |
| **Started** | The time and date it started. |
| **Mode** | **Batch** (one-off ingestion) or **Realtime** (continuous stream). |
| **Rows**, **Columns**, **Tool** | The dataframe's size and the graph tool. With a filter, how many rows were analysed. |
| **Filter** | The filter applied, in plain words. |
| **Rules that could not run** | Rules that could not run on this data, and the fields they lacked. |
| **Domain** | The domain it ran under. |
| **Run settings** | Whether own columns or a column mapping of your own were used. |
| **Fields the data did not have** | Fields the domain's rules read that were missing. |
| **Settings it ran with** | The versions of the settings used. |
| **Covers** | For a live run, the period it covers. |
| **Graph** | How long the Service keeps the run's graph. |
| **Origin** | The Source window, **Quick analysis panel** or STR alert; *closed* when its window was closed. |
| **Input** | What was read. |
| **Session**, **Log file** | The session and the log file; each has a copy button. |

### The activity log

![A running task and its log](images/tasks-log.png "Queued, with the first log lines; Keep running while I'm away above the verdict")

The **Activity log** shows the run's log, live while it runs (marked **Live**), with the number of lines.

- **Filter log** shows only the lines that contain what you type, with how many match.
- **Latest** jumps back to the newest line when you have scrolled up.
- **Download log** saves the log as a text file. Its first line says what the run was made with.

## Ended runs

When a run did not simply finish, the task says why:

| Reason | What it means |
| --- | --- |
| *It failed.* | The run failed on the Service. |
| *It reached its time limit.* | The run's time was up. |
| *It reached the limits of a quick analysis.* | A quick run reached its limits. |
| *It was stopped on request.* | Someone pressed **Terminate** or **Stop**. |
| *Its owner’s browser was gone.* | The run had no seat and its owner left. |
| *Its Source window was closed.* | Its window was closed and the run stopped with it. |
| *Its owner signed out.* | Its owner signed out. |
| *Its owner’s account was deactivated.* | The account was deactivated. |
| *Its worker was lost. Run it again.* | The Service lost the worker running it. |
| *Its outcome is unknown: its job record is gone. Run it again if you need it.* | The run was lost on the Service. |
| *It was cancelled.* | It was cancelled before it ran. |

## Keep running while I'm away

A batch run can go on when you close the page, sign out or lose the connection, but only with a *seat* the Service grants. Seats are few: the Service offers them from spare worker capacity, and none while analyses are waiting for a worker.

To keep a run going:

1. Start a batch run from a Source window and wait until it has started.
2. Turn on **Keep running while I'm away**, under the task's header or below the Source window's log.
3. The line beside it says until when it goes on without you.

| Rule | What applies |
| --- | --- |
| Which runs | Batch runs from a Source window that have started. Not live runs, not quick analyses. |
| How many | One run per user at a time. |
| How long | Up to 60 minutes, then the seat is taken back. |
| Without a seat | The run stops about 2 minutes after your last browser is gone. |

When it is off, its line says why it cannot be turned on, or how many seats are free.

## Save as evidence

![Save as evidence](images/tasks-evidence.png "A title, a summary and, if you like, a snapshot of the graph")

A completed run the Service knows can be saved as evidence by an account with the right to create evidence.

1. Choose the task and press **Save as evidence**.
2. Change the **Title** if you like (up to 300 characters) and write a **Summary** of what the run shows (up to 4,000 characters, optional).
3. Leave **Keep a snapshot of the graph** ticked to keep up to 5,000 relationships of the graph; it opens from Reports after the run's session is gone.
4. Press **Save**. The run is saved under Reports ▸ Service evidence ▸ Analysts, and the task is marked **Saved as evidence**.

If the run was made with settings of your own, or its settings were not recorded, the popup says so, and so does the evidence. If the graph cannot be reached at that moment, the popup offers **Save without the graph**. Saving a kept run with its graph frees its analysis session. See [Evidence and reports](#reports-and-evidence).

## How long things are kept

- A finished run's graph is kept by the Service for 24 hours; **Graph** in the run details says until when. Save it as evidence to keep it.
- A background run that completes keeps its analysis session, so its graph can be shown and saved, until you save it with its graph or press **Release session**.
- A task that is about to expire reads **Expires soon**, with the date. Save or report it before then. An expired or archived task is read-only until you **Reconfirm** it.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Show graph** is greyed out: *Available once the analysis has started on the Service.* | The run has not started yet. | Wait for the first log lines. |
| **Show graph** is greyed out: *Starting… the graph can be linked in a moment* | The run has only just started. | Wait a moment: it comes on by itself. |
| **Show graph** is greyed out: *You need graph:create or graph:read to open graphs.* | Your account cannot open graphs. | Ask your administrator. |
| *The Service kept its graph for 24 hours, and no longer has it.* | The graph has expired. | Run it again, or open it from saved evidence. |
| *Its Source window is closed, so its graph can no longer be reached.* | The run's session is gone. | Run it again. Next time, keep it running in the background or save it as evidence first. |
| *Its Source window has run again since, so its graph can no longer be told apart.* | The same window ran again. | Use the newer run, or run the older one again. |
| *This run was not made in this page, so its graph can no longer be reached.* | The run came from another page or tab. | Open it where it was run, or from saved evidence. |
| **Keep running while I'm away** cannot be turned on: *Only a batch run can keep going without you.* | Live and quick runs have no seats. | Keep the page open until it ends. |
| *You can keep one run going, and task #… is it.* | You already have a seat. | Turn it off on that task first. |
| *No seat is free now: running work comes first. Try again later.* | Every seat is in use, or work is waiting. | Try again later, or keep the page open. |
| *The run’s graph cannot be reached right now. Retry, or save without the graph.* | The graph is unavailable. | Retry, or press **Save without the graph**. |
| *Only a run that finished successfully can be saved.* | The run did not complete. | Run it again. |
| *Expired: read-only. Reconfirm it to save it or report it back.* | The task has expired. | Press **Reconfirm**. |
| *All 3 analysis sessions are in use…* | Kept runs and windows hold every session. | Save kept runs with their graph, or press **Release session**. |

## Related

- [The Source window](#source-window) and [Quick analysis](#quick-analysis): starting runs.
- [The Graph window](#graph): what **Show graph** opens.
- [Evidence and reports](#reports-and-evidence): saved runs.
- [Following your team's work](#team-work): everyone's tasks, for managers.
