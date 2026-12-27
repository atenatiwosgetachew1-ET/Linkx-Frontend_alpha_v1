---
id: tasks-task
title: A task in detail
part: Analysts
order: 12.1
summary: One task on the right of the Tasks window: its header and state, the verdict and flags, Show graph, Terminate and Release session, the run details and the activity log.
windows: window/tasks
requires: graph:create
---

Choose a task in the [Tasks](#tasks) window's list to see it on the right. From top to bottom, the task shows:

1. The header: its number, where it came from, its title, its state and its time, with the buttons for the task.
2. A progress bar, while it runs.
3. **Keep running while I'm away**, for your own batch run while it goes. See [Keeping runs and their results](#tasks-keeping).
4. The verdict and the rules that flagged something.
5. The task's record on the Service: when it expires, who ran it, and **Save as evidence** or **Open in Reports**. See [Keeping runs and their results](#tasks-keeping).
6. **Run details**: what the run was made with.
7. The **Activity log**.

For the list, the filters and the sessions meter, see [Tasks](#tasks).

![A finished task](images/tasks-finished.png "Verdict and flags, Save as evidence, run details and the activity log")

## The header {#task-header}

The small line at the top reads **Task #** with the task's number, then where the run came from: the Source window's name, **Quick analysis panel**, or **Source window** when the window has no name. Under it are the title (the action, for example **Link Analysis**) and the state:

| State | What it means |
| --- | --- |
| **Queued** | A Source window run, sent and waiting for the Service to start it. |
| **Starting** | A quick analysis or STR alert run, sent and not started yet. |
| **Running** | The Service has started the run. |
| **Completed** | The run finished. |
| **Stopped** | The run was terminated, or stopped on the Service. |
| **Failed** | The run failed. |
| **Status unknown** | The Service gave a status Linkx does not know. The run is not taken to be completed; check it later or ask your technical support. |

Beside the state is the time: how long the run has gone (ticking while it runs), or how long it took. Point at it to see when it ended. When the Service has given no start time, no time is shown. When a finished run has no end time, no duration is shown, and its tooltip reads *Duration · end time not given*. **Background** shows while a run goes on after its Source window was closed.

The line under the title says what the run is doing:

| Line | When |
| --- | --- |
| *In progress (400/10,000)* | Running: rows taken in so far, of all the rows. Without a total, the rows so far, for example *In progress (400 rows)*. |
| *Analysing (10,000/10,000 rows in)* | All the rows are in; the analysis goes on until the Service ends it. |
| *Finishing* | The log says the rows are in; the Service has not yet said how the run ended. |
| *Finished* with the date and time | The run finished. |
| *Finished (end time not given)* | The run finished, but the Service gave no end time. |
| A reason, such as *It reached its time limit.* | The run did not simply finish. See [Why a run ended](#task-ended). |
| *Stop not confirmed: …* | **Terminate** was pressed, but the Service did not confirm the stop. See [Terminate](#task-terminate). |

When a message from the Service comes with the task, the line shows that message instead.

With **All tasks** chosen, a task of another analyst also says who ran it: *Run by …* with their name, under the verdict. See [Following your team's work](#team-work).

### Why a run ended {#task-ended}

When a run did not simply finish, the line under the title says why:

| Reason | What it means |
| --- | --- |
| *It failed.* | The run failed on the Service. |
| *It reached its time limit.* | The run's time was up. |
| *It reached the limits of a quick analysis.* | A quick analysis reached its limits. |
| *It was stopped on request.* | Someone pressed **Terminate** or **Stop**. |
| *Its owner’s browser was gone.* | The run had no seat, and its owner left. |
| *Its Source window was closed.* | Its window was closed, and the run stopped with it. |
| *Its owner signed out.* | Its owner signed out. |
| *Its owner’s account was deactivated.* | The account was deactivated. |
| *Its worker was lost. Run it again.* | The Service lost the worker running it. |
| *Its outcome is unknown: its job record is gone. Run it again if you need it.* | The run was lost on the Service. |
| *It was cancelled.* | It was cancelled before it ran. |

## The verdict and the flags {#task-verdict}

Under the header, the verdict says what the run found. The Service's verdict is used when it gives one. Without one, the verdict is read from the Service's lines in the log. A verdict is never *Clean* unless the Service says so.

| Verdict | The detail beside it | What it means |
| --- | --- | --- |
| **Analysing** | *No flags so far* | The run is going, and nothing is flagged yet. |
| **Suspicious** | *Provisional* | The run is going and rules have flagged something so far. It can change until the run ends. |
| **Suspicious** | (none) | At least one rule flagged something. The rules are named after the verdict. |
| **Suspicious** | *The Service named no rule* | The Service says the run is suspicious, but did not say which rule. |
| **Suspicious** | *… flagged* | The log gives a count of flagged items, but no rule names. |
| **Clean** | *No flags raised* | The Service found nothing to flag. |
| **Clean** | *No flags on the rows received before its time limit* | The run reached its time limit; nothing was flagged in the rows that arrived. |
| **Clean (own mapping)** or **Clean (own columns)** | as **Clean** | Clean, for a run made with a column mapping or columns of your own. |
| **Clean (unconfirmed)** | *Recorded before the Service noted which rules could not run. Run it again to confirm.* | An older record. Run it again to be sure. |
| **No flags raised** | *In this short run only; it cannot show patterns over time* | A quick analysis that flagged nothing. A short run is never called *Clean*. |
| **Not determined** | *The run failed before a verdict* | The run failed. |
| **Not determined** | *Stopped before a verdict* | The run was stopped. |
| **Not determined** | *This run analyses nothing* | A **Store data** or **Source / Target Mapping** run. |
| **Not determined** | *2 rules could not run* (with the number) | The rules lacked fields in this data. See **Rules that could not run** in the run details. |
| **Not determined** | *The Service could not determine it* | The Service could not decide. |
| **Not determined** | *The Service gave no verdict* | The run ended without a verdict. |

When some rules could not run, a **Clean** detail says so too, for example *No flags raised; 1 rule could not run*.

### The flags {#task-flags}

After **Suspicious**, each rule that flagged something has a chip, the rule that flagged most first. A chip shows how many it flagged when that is more than one. Point at a chip to read the count, for example *Smurfing: 1,244 flagged*. When the Service named the rule but gave no count, the chip says *Smurfing: flagged (count not given)*: the count is unknown, not zero.

When the chips do not fit on one line, **+N** stands for the rest, for example **+3**. Point at it to read them, each with its count, or *(count not given)*.

> **Note:** A verdict is an aid to your judgement, not a conclusion.

## The task's buttons {#task-actions}

The buttons on the right of the header depend on the task and on your account:

| Button | When you see it | What it does |
| --- | --- | --- |
| **Go to source** | The run's Source window is open. | Brings that window to the front. Its tooltip names it, for example *Focus Source 1234*. |
| **Show graph** | The run's graph can still be opened, and your account may open graphs. | Opens the run's graph. See [Show graph](#task-show-graph). |
| **Release session** | A completed background run whose session is kept for its graph. | Frees the session. See [Release session](#task-release). |
| **Terminate** | Your own running task, and your account may run analyses. | Stops the run. See [Terminate](#task-terminate). |

**Save as evidence**, **Open in Reports** and **Reconfirm** are under the verdict. See [Keeping runs and their results](#tasks-keeping).

## Show graph {#task-show-graph requires=graph:create,graph:read}

**Show graph** opens the run's graph in a Graph window named after the task, for example *Link Analysis #4*. Each task has one Graph window: if it is open already, it comes to the front. A running run's graph grows as the run goes; a finished run's graph loads whole. See [The Graph window](#graph).

Show graph is there for:

- a Source window run or a quick analysis while it runs;
- a completed run whose Source window is still open, while it is that window's latest run;
- a completed background run whose session is kept for its graph;
- a finished run whose graph the Service keeps (24 hours; **Graph** in the run details says until when);
- an STR alert's run, which opens the alert's graph.

It is not there when the run's graph can no longer be had, or when your account cannot open graphs (it needs `graph:create` or `graph:read`).

When it is greyed, its tooltip says why:

| Tooltip | What to do |
| --- | --- |
| *Available once the analysis has started on the Service.* | Wait for the run to start. |
| *Starting… the graph can be linked in a moment* | Wait. A live run's graph can be opened about 1.5 seconds after the run starts; while the run is queued it can take longer. The button comes on by itself. |

When the graph can no longer be had, **Save as evidence** says why under **Keep a snapshot of the graph**:

| Reason | What to do |
| --- | --- |
| *The Service kept its graph for 24 hours, and no longer has it.* | Run it again, or open it from saved evidence. |
| *This run was not made in this page, so its graph can no longer be reached.* | Open it where it was run, or from saved evidence. |
| *Its Source window has run again since, so its graph can no longer be told apart.* | Use the newer run, or run the older one again. |
| *Its session was released, so its graph can no longer be reached.* | Run it again. |
| *Its Source window is closed, so its graph can no longer be reached.* | Run it again. Next time, keep it running in the background, or save it as evidence first. |

## Terminate {#task-terminate requires=analysis:run}

**Terminate** stops a running task on the Service. A terminated run cannot be resumed.

You see **Terminate** on your own running tasks, if your account may run analyses (`analysis:run`). It is not shown on another analyst's task under **All tasks**. It works for:

- runs started in this page, from a Source window or the quick analysis panel, open or running in the background;
- your own Source window and quick analysis runs started in an earlier page or another tab, once the task list has loaded.

Otherwise it is greyed, with the tooltip *This run cannot be stopped from here.* An STR alert's run cannot be stopped here.

To stop a run:

1. Choose the task and press **Terminate**.
2. Linkx asks **Terminate this run?** *The Service stops the run now. It cannot be resumed.*
3. Press **Terminate** to stop it, or **Keep running** to leave it going.

While the stop is sent, the button reads **Terminating…**. When the Service confirms it, the task reads **Stopped**.

A run that goes on in the background, or a quick analysis, writes the stop to its log:

| Log line | What it means |
| --- | --- |
| *Terminating the stream…* | The stop has been sent. |
| *Streaming terminated by user.* | The Service confirmed it: the run is stopped. |
| *The stream end could not be confirmed.* | The Service did not confirm it. The run may still be going. |

When the stop is not confirmed, the task is not marked stopped and **Terminate** stays, so you can try again. A notice **Stop not confirmed** says *The Service did not confirm the stop: the run may still be going.* For a run in the background, a quick analysis or a run from an earlier page or tab, the line under the title also says why.

| Line | What to do |
| --- | --- |
| *Stop not confirmed: … The run may still be going. Terminate it again, or check it later.* (with the Service's reason) | Press **Terminate** again, or check the task later. |
| *Stop not confirmed: no running stream was found for it in this page. The run may still be going on the Service.* | Check the task later; it shows how the run ended once the Service says so. |
| *The run could not be stopped.* (or the Service's reason) | A run from an earlier page or tab was not stopped. Try again. |

A run whose Source window is open is stopped as by the window's own **Terminate**. See [Running and watching the run](#source-run).

## Release session {#task-release}

A background run that completes keeps its analysis session, so its graph can still be shown and saved. It reads **Session kept**, and holds one of your 3 analysis sessions. **Release session** gives the session back. See [Keeping runs and their results](#tasks-keeping) for when a session is kept and how long.

1. Choose the task and press **Release session**.
2. Linkx asks **Release this run’s session?** *Its graph can then no longer be shown or saved, unless the Service keeps it.*
3. Press **Release** to free it, or **Keep**.

Once it is released, the session is free for another run, and the task leaves the **Kept** filter. **Show graph** stays only if the Service keeps the run's graph.

## Run details {#task-run-details}

**Run details** says what the run was made with. Press its header to fold it (**Hide**) or open it (**Show**). Folded, it shows the action, the input and the rows on one line. Your choice is kept for the next task, and after a reload.

| Field | What it shows |
| --- | --- |
| **Action** | What was run; *Not set* when it is not known. |
| **Rule** | The rule a Link Analysis applied. |
| Columns | The source and target columns, joined by the relationship label. Otherwise *Relationship …* with the label, or *No column mapping for this action*. |
| **Started** | The start time, with the date under it; *—* when not given. |
| **Mode** | **Batch** (*One-off ingestion*) or **Realtime** (*Continuous stream*). |
| **Rows** | The dataframe's rows. With a filter: *… of … rows analysed*, or *before the filter* when the Service gave no count. |
| **Columns** | How many columns; point at it to read their names. |
| **Tool** | The graph tool. |
| **Filter** | The filter applied, in plain words, with the rows analysed. |
| **Rules that could not run** | Each rule that could not run on this data, with the fields it lacked, for example *Smurfing (no amount)*. |
| **Domain** | The domain it ran under. |
| **Run settings** | What the run was made with: *the domain’s* settings; own columns or a column mapping of your own, by name; or *not recorded, so it is not known whether own columns or an own column mapping were used.* |
| **Fields the data did not have** | Fields the domain's rules read that were missing. |
| **Settings it ran with** | The version of each setting used, for example *thresholds v3 · preset built-in*. |
| **Covers** | For a live run, the period: *… to …*; *From …, still going* while it runs; *From …, ended early* when it ended before its period was over. |
| **Graph** | *Kept until …. Save it as evidence to keep it.*, or *No longer kept.* |
| **Origin** | The Source window, **Quick analysis panel**, or **STR alert** with the alert; *· closed* when its Source window was closed. |
| **Input** | What was read. |
| **Session** and **Log file** | The run's session and its log file on the Service. The copy button beside each copies it (**Copied**). |

The Rows, Columns and Tool are shown when the run had a dataframe. A field the run does not have is left out. **Run settings** shows once the Service has recorded the task.

## The activity log {#task-log}

![A running task and its log](images/tasks-log.png "Queued, with the first log lines; Keep running while I'm away above the verdict")

The **Activity log** shows the run's log: each line with its time (point at it for the full date) and, when it is not plain information, its level: **warn**, **error**, **success** or **debug**. Lines that carry the Service's flag counts are highlighted. While the run goes, the log is marked **Live** and follows the newest line. Press **Activity log** to fold or open it; your choice is kept.

- The count beside it says how many lines there are, or how many match the filter, for example *12 of 340*.
- **Filter log** shows only the lines that contain what you type. Capitals do not matter.
- **Latest** appears when you scroll up. Press it to jump back to the newest line and follow again.
- **Download log** saves the run's whole log as a text file, from its first line, as the Service keeps it: every line, not only the ones the filter shows or the newest 5,000 kept here. Its first line says what the run was made with. The file name ends in *_CONFIDENTIAL.log*. If the Service cannot give the log (it keeps a run's log at least as long as its graph), the lines kept here are saved instead and a notice **Log saved from this page** says so.

When the log is empty, it says why: *Waiting for the first log lines…* (the run has not written any yet), *No log lines were recorded.*, or *No lines match this filter.*

### How much of the log is kept {#task-log-kept}

- A Source window run or a quick analysis keeps the newest 5,000 lines. When older lines were dropped, the log says so first: *The oldest 1,200 lines were dropped: this log and its download hold the newest 5,000 only.* The note is not shown while you filter.
- The window draws only the newest 2,000 lines. With more, it says *Showing the last 2,000 of 5,000 lines. Download the log for all 5,000.*
- While the run's Source window is open, the task shows the window's live log. When the window runs again or is closed, the task keeps its own copy.
- A task from an earlier page or another tab has no earlier lines here. Your own run that is still going is followed from this page while it runs.

Some lines come from Linkx rather than from the Service:

| Log line | What it means |
| --- | --- |
| *It runs in the background: windows can be opened and closed.* | A quick analysis has started; you can go on working. |
| *Source window closed: the stream keeps running in the background.* | The run's Source window was closed with **Keep running in background**. |
| *Terminating the stream…*, *Streaming terminated by user.*, *The stream end could not be confirmed.* | **Terminate** was pressed. See [Terminate](#task-terminate). |

## What each account sees {#task-accounts}

| Account | In a task |
| --- | --- |
| Can run analyses and open graphs | Everything in this chapter, for its own tasks. |
| Cannot run analyses | No **Terminate**. |
| Cannot open graphs (`graph:create` and `graph:read` both missing) | No **Show graph**. |
| Sees everyone's tasks (**All tasks**) | Another analyst's task is read-only: no **Terminate**, and it says *Run by …*. |

## Limits {#task-limits}

| Limit | Value |
| --- | --- |
| Log lines drawn | The newest 2,000 |
| Log lines kept here for a Source window run or quick analysis | The newest 5,000 (**Download log** saves the Service's whole log) |
| Wait before **Show graph** comes on for a live run | About 1.5 seconds after the run starts on the Service |
| A finished run's graph kept by the Service | 24 hours |
| Analysis sessions per person (a kept session counts) | 3 |

For every limit in the application, see [Reference](#reference).

## Troubleshooting {#task-troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| **Show graph** greyed: *Available once the analysis has started on the Service.* | The run has not started yet. | Wait for the first log lines. |
| **Show graph** greyed: *Starting… the graph can be linked in a moment* | The run has only just started, or is queued. | Wait: it comes on by itself. |
| No **Show graph** | The graph can no longer be had, or your account cannot open graphs. | Open **Save as evidence** to read why, or ask your administrator. |
| **Terminate** greyed: *This run cannot be stopped from here.* | The run cannot be stopped from here: an STR alert's run, or a run whose task list has not loaded yet. | Stop it where it was started, or wait for the list to load. |
| No **Terminate** | The task is another analyst's, it is not running, or your account cannot run analyses. | Ask the analyst, or your administrator. |
| **Stop not confirmed**: *The Service did not confirm the stop: the run may still be going.* | The Service did not answer, or found no running stream. | Press **Terminate** again, or check the task later. |
| The verdict stays **Suspicious** with *Provisional* | The run is still going. | Wait for it to end. |
| A chip reads *flagged (count not given)* | The Service named the rule without a count. | Nothing to do: the rule did flag. |
| **Not determined** | No verdict was given; the detail says why. | Read the detail; run it again if needed. |
| **Download log** greyed: *This task has no log lines yet.* or *This task has no log lines.* | There is nothing to save. | Wait for the first line. |
| *The oldest … lines were dropped…* | The run wrote more lines than are kept. | Download the log during long runs if you need every line. |
| No time beside the state | The Service gave no start time, or no end time. | Nothing to do. |

For every message, see [Messages and what to do](#messages/tasks-messages).

## Related {#task-related}

- [Tasks](#tasks): the window, its filters and the list.
- [Keeping runs and their results](#tasks-keeping): keeping a run going while you are away, kept sessions, evidence.
- [Running and watching the run](#source-run) and [Quick analysis](#quick-analysis): starting runs.
- [The Graph window](#graph): what **Show graph** opens.
- [Messages and what to do](#messages)
