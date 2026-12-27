---
id: tasks-keeping
title: Keeping runs and their results
part: Analysts
order: 12.2
summary: Keeping a run going while you are away, the sessions finished runs keep for their graphs, saving a run as evidence, how long the Service keeps tasks, and what reloading, locking and signing out do to your tasks.
windows: window/tasks
requires: graph:create
---

This chapter covers what you keep from a run: the run itself while you are away, its graph while its session is held, and its results as evidence. It also says how long the Service keeps a task, and what happens to your tasks when you reload the page, lock the screen or sign out.

The other Tasks chapters:

- [Tasks](#tasks): the window, its filters and the list.
- [A task](#tasks-task): one task's details, its actions and its log.

## Who can use it {#who}

| Part | Who sees it |
| --- | --- |
| **Keep running while I’m away** | Your own batch runs, while they are queued or going. Not shown for live (streaming) runs, quick analyses, STR alert runs or another analyst's runs |
| **Kept** filter, **Session kept** and **Release session** | Your own finished background runs that still hold their analysis session |
| **Save as evidence** | Accounts with the right to create evidence, for their own completed runs that the Service knows |
| **Open in Reports** | Runs already saved as evidence, for accounts that can read **Service evidence** in Reports |
| **Reconfirm** | Your own expired or archived tasks |

A view-only account has no Tasks window.

## Keep running while I’m away {#keep-running}

A run without you stops about 2 minutes after your last Linkx browser page is gone. A batch run can go on when you close the page, sign out or lose the connection, but only with a *seat* the Service grants.

Seats are few on purpose: running work always comes first. The Service sets how many there are from what its workers can run at once, and none is free while any analysis waits for a worker.

The switch **Keep running while I’m away** is in two places: under the task's header in Tasks, above the verdict, and below the log on a Source window's stream page.

To keep a run going:

1. Start a batch run from a Source window and wait until it has started.
2. Turn on **Keep running while I’m away**.
3. The line under the switch says *It goes on if you leave, sign out or lose the connection, until …*, with the time the seat ends.

To give the seat back, turn the switch off. It goes off at once, without a question.

| Rule | What applies |
| --- | --- |
| Which runs | Your own batch runs that have started. The switch is not shown for live (streaming) runs or quick analyses: they cannot have a seat. STR alert runs go on without one. |
| How many | One run per person at a time. |
| How long | Up to 60 minutes. Then the seat is taken back: the run goes on while you are here, and stops about 2 minutes after you leave (*It reached its time limit.*). You may ask for a seat again while one is free. |
| Without a seat | The run stops about 2 minutes after your last browser is gone (*Its owner’s browser was gone.*). |
| Seat count | Read again every 30 seconds while the switch is in view. |

The switch is turned on only when the Service confirms the seat.

### What the line under the switch says {#switch-line}

| Line | What it means |
| --- | --- |
| *Off: it stops about 2 minutes after your last browser is gone. N of M seats free.* | Off; you can turn it on. |
| *Asking the Service…* | Your change is being sent. |
| *It goes on if you leave, sign out or lose the connection, until …* | On. |
| *Available once the Service has accepted the run.* | Greyed: the Service has not taken the run yet. |
| *Available once the run has started.* | Greyed: the job is still queued or starting. |
| *You can keep one run going, and task #N is it.* | Greyed: another of your runs has the seat. |
| *Checking the Service for a free seat…* | Greyed: the seat count has not arrived yet. |
| *No seats are offered now: the workers are needed for running work.* | Greyed: the Service offers no seats at the moment. |
| *No seat is free now: running work comes first. Try again later.* | Greyed: every seat is taken, or work is waiting for a worker. |
| *The Service does not offer this yet.* | Greyed: the Service has no seats to give. |
| *The Service could not be asked for a seat.* (or the Service's own text) | Greyed: the seat check failed. |

When your change does not go through, the switch stays as it was and the line shows why, in red:

| Line | What it means |
| --- | --- |
| *The run has ended.* | The run ended before the seat was asked for. |
| *The Service did not confirm it.* | The Service's answer did not confirm the change. |
| *The Service refused the seat.* | The Service said no without a reason. |
| *No seat is free now. Try again later.* | Every seat was taken. |
| *You already have a run that keeps going.* | Another of your runs has the seat. |
| *Only a batch run can keep going without you.* | The run is not a batch run. |
| *Only a run that has started can keep going without you.* | The run has not started yet, or has ended. |
| *The Service offers no seats now: its workers are needed for running work.* | No seats at the moment. |

The red line goes away by itself when the situation changes, for example when a seat comes free.

### When a run loses its seat {#seat-lost}

When the Service takes a seat back without you turning the switch off (for example after 60 minutes), a warning notice **A run lost its seat** says *… #N goes on while you are here, and stops about 2 minutes after you leave. You can ask for a seat again.* Press **View task** to open the run in Tasks. The notice stays 15 seconds.

### Runs that ended while you were away {#ended-away}

When you come back (after a reload, a new page or a new sign-in), Linkx tells you how your runs that were going when you left have ended, as soon as the Service's task list says so:

- **A run ended while you were away**, or **N runs ended while you were away** for several.
- Each run is named with its input and how it ended: *finished*, *failed* or *was stopped*, with the reason when there is one, for example *Link Analysis (Batch storage: 2 files) was stopped: Its owner’s browser was gone.*
- At most 5 runs are named; the rest are counted: *And N more.*
- Press **View tasks** to open Tasks: at that run when there is one, or at the list.

The notice is green when every run finished, and a warning otherwise. It stays 15 seconds. This browser remembers which runs to tell you about for 7 days. A run that is still going is told about when it ends.

## Kept sessions {#kept-sessions}

Each Source window run uses one of your 3 analysis sessions. When you close a Source window and keep its run going in the background, the run keeps its session. When that run completes, the session is *kept*, so the run's graph can still be shown and saved. A kept run:

- shows **Session kept** in the list, and is counted in the **Kept** filter;
- counts in the sessions meter as *kept for graph*;
- tells you when it completes: the notice **… completed** adds *Its session is kept for its graph: save it or release it in Tasks.*

A run whose graph the Service keeps does not need its session: its session is freed at once, or as soon as the Service says it keeps the graph. A run that failed or was stopped keeps no session.

### The Kept notice {#kept-notice}

The first time you choose the **Kept** filter in a page while runs are in it, a notice reminds you what they hold. It is shown once per page: after a reload it is shown again.

- Title: **This run is using a session**, or **These runs are using sessions**.
- Text, for example: *2 finished runs keep 2 of your 3 analysis sessions open, so their graphs can still be shown and saved (3 of 3 sessions in use now).* It then says how to free them (see below).

Close it with **Got it**, **✕**, [[Esc]] or a click outside it.

### To free a kept session {#free-session}

Either:

- Save the run as evidence with its graph (see [Save as evidence](#save-evidence)). When the Service says it kept the graph, the session is freed by itself. Only accounts that may save evidence are offered this.
- Release the session: select the task and press **Release session** in its details. A confirmation, **Release this run’s session?**, says *Its graph can then no longer be shown or saved, unless the Service keeps it.* Press **Release** to free it, or **Keep**.

Reloading the page, closing the tab and signing out also free every kept session, and the graph goes with it (see [Leaving the page](#leaving)).

When the Service saves the evidence but does not say whether it kept the graph, the session is not freed, because the graph may still be needed. The message says so: *Saved as evidence. The Service did not say whether it kept the graph, so the run’s session is still held: release it when done.* Check the evidence in Reports, then press **Release session**.

When all 3 sessions are in use, a new Source window cannot open: **Analysis session limit reached** says, for example, *All 3 analysis sessions are in use (1 Source window, 2 finished background runs kept for their graphs). Wait for a task to finish, stop or release one in the Tasks window, or close a Source window.*

## Save as evidence {#save-evidence requires=evidence:create}

![Save as evidence](images/tasks-evidence.png "A title, a summary and, if you like, a snapshot of the graph")

**Save as evidence** keeps a completed run as a permanent record in Reports, with its graph if you like. It is offered, with the line *Keep this run as a permanent record in Reports.*, when:

- your account has the right to create evidence;
- the run is your own (not another analyst's);
- the run completed, and the Service knows it;
- the task has not expired or been archived (reconfirm it first: see [Reconfirm](#reconfirm));
- it has not been saved yet.

To save a run as evidence:

1. Select the task in Tasks and press **Save as evidence**. The popup **Save as evidence** opens over the Tasks window, with the task's name and number.
2. Under **Evidence record**, change the **Title** if you like. It starts as the task's name and number. Its counter shows how much of the 300 characters you use. *Left empty, the Service names it.*
3. Write a **Summary** of what the run shows, if you like (*What the run shows (optional)*). Its counter shows how much of the 4,000 characters you use.
4. Under **Graph**, leave **Keep a snapshot of the graph** ticked to keep the graph with the evidence. The note under it says *Up to 5,000 relationships; it opens from Reports after the run’s session is gone.*
5. Press **Save** (or [[Enter]] in **Title**). It reads **Saving…**, and the fields are locked until the Service answers.

When a field reaches its limit, its counter says *300 of 300 characters: anything longer is cut.* (or *4,000 of 4,000 …* for the summary). Text past the limit is not kept.

The footer reminds you where the evidence goes: *Reports ▸ Service evidence ▸ Analysts*.

Close the popup without saving with **Cancel**, **✕**, [[Esc]] or a click outside it. None of these works while it is saving. While the popup is open, [[Tab]] moves only between its own fields and buttons.

### The graph box {#graph-box}

The graph can be kept only while the run's session is open. When it cannot be reached, the box is greyed and unticked, and the note says why in red:

| Note | Why |
| --- | --- |
| *The Service kept its graph for 24 hours, and no longer has it.* | The Service's copy of the graph has expired. |
| *This run was not made in this page, so its graph can no longer be reached.* | The run came from an earlier page or another tab. |
| *Its Source window has run again since, so its graph can no longer be told apart.* | The same window ran again. |
| *Its session was released, so its graph can no longer be reached.* | A background run's session was released. |
| *Its Source window is closed, so its graph can no longer be reached.* | Its window was closed and the run stopped with it. |

For a run made for an STR alert, the note says *If the Service has a graph for this alert run, it adds it to the evidence (up to 5,000 relationships).*: only the Service holds that graph, and it may have none.

### Run settings note {#remark}

If the run was made with settings of your own, or its settings were not recorded, the popup says so before you save, and adds *The evidence says so too.* It starts with **Own column mapping**, **Own columns**, **Own columns and column mapping**, **Own settings** or **Settings not recorded**.

### After saving {#saved}

The popup closes, the task is marked **Saved as evidence**, and a line under it says what the Service kept:

| Message | What it means |
| --- | --- |
| *Saved as evidence, with its graph (Reports ▸ Service evidence ▸ Analysts).* | Saved with its graph. A kept session is freed. |
| *Saved as evidence (Reports ▸ Service evidence ▸ Analysts).* | Saved; the Service did not say whether it kept the graph. |
| *Saved as evidence. The Service did not say whether it kept the graph, so the run’s session is still held: release it when done.* | As above, for a run that holds a kept session. See [Kept sessions](#free-session). |
| *Saved as evidence, but the Service kept no graph with it (Reports ▸ Service evidence ▸ Analysts).* | You asked for the graph, but the Service did not keep it. |
| *Saved as evidence, without its graph (Reports ▸ Service evidence ▸ Analysts).* | The box was unticked, or you pressed **Save without the graph**. |

See [Reports and evidence](#reports-and-evidence) for what you can do with the evidence.

### When saving fails {#save-failed}

The popup stays open and says why in red:

| Message | What to do |
| --- | --- |
| *The run’s graph cannot be reached right now. Retry, or save without the graph.* | Press **Save** to try again, or **Save without the graph**, which appears beside it. |
| *Only a run that finished successfully can be saved.* | Only completed runs can be saved. Run it again. |
| *The run has expired. Reconfirm it in Tasks first.* | Close the popup, press **Reconfirm**, then save. |
| *The Service does not know this task.* | The Service has no record of this run. Run it again if you need it as evidence. |
| *The Service did not confirm that the evidence was saved. Look in Reports ▸ Service evidence before saving again.* | It may have been saved. Look in Reports before you save again, so you do not save it twice. |
| *The run could not be saved as evidence.* (or the Service's own text) | Try again later; ask your administrator if it goes on. |

## Open in Reports {#open-in-reports}

A run saved as evidence shows **Saved as evidence** in its details. **Open in Reports** beside it opens the Reports window at **Service evidence** ▸ **Analysts**, with the record selected. It shows for accounts that can read **Service evidence** in Reports. The **Saved** filter in Tasks lists the runs saved as evidence.

## How long things are kept {#lifecycle}

| What | How long |
| --- | --- |
| A finished run's graph | The Service keeps it for 24 hours. **Graph** in the run details says *Kept until …. Save it as evidence to keep it.*, then *No longer kept.* |
| A kept session | Until you save the run with its graph or release it, reload the page, close the tab or sign out. |
| A seat | Up to 60 minutes. |
| A task on the Service | As long as the Service keeps it. It sets each task's expiry date; Tasks shows the date when it is near. |
| The log of a run of this page | As long as the page is open (see [Leaving the page](#leaving)). |
| Evidence | Permanently, in Reports. |

A task goes through these stages on the Service:

| Stage | In the list | In the details |
| --- | --- | --- |
| Active | Nothing | Nothing |
| **Expires soon** | **Expires soon** | *Expires soon (…). Save or report it before then.*, with the date and time when the Service gives one |
| **Expired** | **Expired** | *Expired: read-only. Reconfirm it to save it or report it back.* |
| **Archived** | **Archived** (listed only with **Archived** ticked; see [Tasks](#tasks)) | *Archived: read-only. Reconfirm it to save it or report it back.* |

An expired or archived task is read-only: it cannot be saved as evidence until it is reconfirmed.

### Reconfirm {#reconfirm}

**Reconfirm** asks the Service to keep an expired or archived task again, so you can save it or report it. It is beside the *Expired* or *Archived* line, for your own tasks only.

![An expired task](images/tasks-expired.png "Expired in the list and in the task: read-only until it is reconfirmed")

1. Select the task and press **Reconfirm**. It reads **Reconfirming…**.
2. When the Service agrees, the task becomes active again and the line says *Reconfirmed. The Service keeps this task for another N days.* (or *Reconfirmed.* when the Service gives no new date).

If it does not work, the line says why:

| Message | What it means |
| --- | --- |
| *The Service did not confirm the reconfirm.* | The Service's answer did not include the task. Nothing changed; try again. |
| *The task could not be reconfirmed.* (or the Service's own text) | The Service refused or could not be reached. |

## Leaving the page: reload, closing the tab, lock and sign-out {#leaving}

The task list lives in the page. What happens to it depends on how you leave.

### Reloading the page or closing the tab {#reload}

If leaving would lose something, such as a running analysis or a kept session, the browser asks first in its own words.

- Runs that are going are left to the Service. A run without a seat stops about 2 minutes after your last Linkx page is gone, so a quick reload, or another open Linkx tab, keeps it going. A run with a seat goes on.
- Kept sessions are released at once. Their graphs can no longer be shown or saved, unless the Service keeps them. Save the runs as evidence first if you need them.
- The logs held by this page are lost, and so are tasks the Service never recorded.
- Tasks the Service recorded come back when the page loads again, read-only, from the Service's list. Their numbers may change. Your own Source window runs that are still going can still be stopped from Tasks.
- Runs that ended in the meantime are told about with **… ended while you were away** (see [Runs that ended while you were away](#ended-away)).

### Locking {#lock}

Locking the screen, by hand or when idle, changes nothing in Tasks: runs go on, and kept sessions stay kept. See [Locking and signing out](#lock-and-sign-out).

### Signing out {#sign-out}

When something would be lost, **Sign out now?** lists it first, for example *1 finished background run keeps its session: its graph will be lost.* or *1 completed run is not saved as evidence: its graph will be lost.* See [Locking and signing out](#lock-and-sign-out).

When you sign out, or are signed out when idle:

- your runs without a seat are stopped (*Its owner signed out.*); a run with a seat goes on, unless you chose **Stop it and sign out**;
- kept sessions are released, and their graphs go with them, unless the Service keeps them;
- the task list and its logs are cleared from the page.

When you sign in again, Tasks loads your tasks from the Service, read-only, and a notice tells you how the runs that were going have ended.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Analysis sessions | 3 per person, kept sessions included |
| Runs with a seat | 1 per person |
| A seat lasts | Up to 60 minutes |
| A run without a seat | Stops about 2 minutes after your last browser is gone |
| Seat count refresh | Every 30 seconds while in view |
| A finished run's graph | Kept by the Service for 24 hours |
| Evidence title | 300 characters |
| Evidence summary | 4,000 characters |
| Graph snapshot in evidence | Up to 5,000 relationships |
| Runs named in **… ended while you were away** | 5; the rest are counted |
| Runs remembered for that notice | 7 days, in this browser |

For every limit in the application, see [Reference](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| No **Keep running while I’m away** | The run is a live run, a quick analysis, an STR alert run or another analyst's run, or it has ended. | Keep the page open until a live or quick run ends. |
| **Keep running while I’m away** greyed: *No seat is free now: running work comes first. Try again later.* | Every seat is taken, or work is waiting for a worker. | Try again later, or keep the page open. |
| *You can keep one run going, and task #N is it.* | Another of your runs has the seat. | Turn it off on that task first. |
| *Available once the run has started.* | The job is still queued. | Wait for the run to start. |
| **A run lost its seat** | The seat's 60 minutes are up, or the Service took it back. | Keep the page open, or ask for a seat again. |
| A run stopped with *Its owner’s browser was gone.* | It had no seat when you left. | Run it again; give it a seat next time. |
| A run stopped with *It reached its time limit.* | Its seat ended while you were away. | Run it again. |
| **Analysis session limit reached** | Windows, runs and kept sessions hold all 3 sessions. | Save kept runs with their graph, release them, or close a Source window. |
| **Session kept** stays after saving as evidence | The Service did not say whether it kept the graph. | Check the evidence in Reports, then press **Release session**. |
| No **Save as evidence** | The run is not completed, not yours, expired, already saved, or your account cannot create evidence. | Reconfirm an expired task first; ask your administrator for the right. |
| **Keep a snapshot of the graph** greyed | The note under it says why: the graph can no longer be reached. | Save without the graph, or run it again. |
| *The run’s graph cannot be reached right now. Retry, or save without the graph.* | The graph is not available at the moment. | Press **Save** again, or **Save without the graph**. |
| *The Service did not confirm that the evidence was saved…* | The answer did not confirm the save. | Look in Reports ▸ Service evidence before saving again. |
| *Expired: read-only. Reconfirm it to save it or report it back.* | The task has expired. | Press **Reconfirm**. |
| No **Reconfirm** on an expired task | It is another analyst's task. | Ask its owner to reconfirm it. |
| *The Service did not confirm the reconfirm.* | The answer did not include the task. | Press **Reconfirm** again. |
| After a reload, a task has no log, or a run is missing | The page's logs and unrecorded runs are lost on reload. | Download a log before you reload if you need it. |
| After a reload, **Session kept** is gone and the graph cannot be shown | Kept sessions are released when the page goes. | Save runs as evidence before you reload or sign out. |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [Tasks](#tasks)
- [A task](#tasks-task)
- [Running and watching the run](#source-run)
- [Reports and evidence](#reports-and-evidence)
- [Locking and signing out](#lock-and-sign-out)
- [Reference: limits and privileges](#reference)
