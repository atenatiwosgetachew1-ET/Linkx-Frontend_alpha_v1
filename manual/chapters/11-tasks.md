---
id: tasks
title: Tasks
part: Analysts
order: 12
summary: What the Tasks window is for, opening it, the sessions meter, filters, Archived and Scope, the task list and its keys, Clear finished tasks, ended runs, how the list stays current, its messages and empty states.
windows: window/tasks
requires: graph:create
---

Every analysis is a *task*: a run from a Source window, from the quick analysis panel, or started for an STR alert. The **Tasks** window lists them, running and finished. This chapter covers the window itself: opening it, the top of the window, the list, and how the list stays current.

What you do with one task is in two other chapters:

- [A task's details](#tasks-task): the verdict and flags, **Show graph**, **Terminate**, **Release session**, the run details and the activity log.
- [Keeping a run's results](#tasks-keeping): **Keep running while I'm away**, kept sessions, **Save as evidence**, **Reconfirm**, **Open in Reports**, and how long things are kept.

![The Tasks window](images/tasks-window.png "Running tasks first, then history; the chosen task on the right")

## Who can use it {#who}

| Part | Who sees it |
| --- | --- |
| The Tasks window | Accounts that can create graphs. A view-only account has no **Tasks** button and no Tasks window. |
| The list, the filters, **Archived** and **Clear finished tasks** | Everyone who has the window. |
| **Scope** (**My tasks** / **All tasks**) | Accounts that may see every analyst's tasks (`tasks:read_all`). Without it, the window shows your own tasks only and **Scope** is not shown. |

## Opening the window {#opening}

The Tasks window opens from several places. Each opens the same window; if it is already open, it comes to the front.

| From | What it opens |
| --- | --- |
| The launcher's **Tasks** button | The window. Its badge counts your running analyses. |
| **Tasks** in the central panel, beside **Real-time Source** and **Batch Source (1hr)** | The window. It reads **Tasks (N)** while N analyses run, and may carry a badge. It is greyed out until there is a task: *No tasks yet: runs you start appear here.* |
| **Show task** in a Source window | The window, with that run chosen. See [Show task](#source-run/show-task). |
| **View task** in the quick analysis panel, or **View** on the notice when a quick analysis ends | The window, with that run chosen. |
| **View task** in an STR alert (step 1, **Analyse**) | The window, with the alert's run chosen. |
| **View task** on a notice that a background run completed, failed or stopped, or lost its seat | The window, with that run chosen. |
| **View tasks** on the notice *A run ended while you were away* | The window; with one run, that run is chosen. |
| **Open Tasks** on the system panel's **Team tasks** card (managers) | The window. |

When a link chooses a task, the filter goes back to **All**, so the task is always in the list.

The window also opens by itself when you try to open a Source window and all your analysis sessions are in use (*Analysis session limit reached*). There you can see what holds them, and stop or release one.

The right panel's **Overview** also has an **Activity** block: your last 3 analyses with their state, and *N more in Tasks.* when there are more. It is for a quick look only; open the Tasks window to work on a task.

## The top of the window {#top}

**Analysis tasks** heads the window, with the line *Streams from Source windows, quick analyses and STR alert runs, live and finished.*

### The sessions meter {#meter}

On the right of the heading, the sessions meter shows how many of your 3 analysis sessions are in use, for example **1 / 3 sessions**, with one mark per session. When none is free, the meter changes colour.

Point at the meter to see what holds the sessions, for example *1 Source window · 1 background · 1 kept for graph*, or *All free*.

| In the meter | What it counts |
| --- | --- |
| Source window | Each open Source window. |
| background | Each of your runs still going after its Source window was closed. |
| quick | Each running quick analysis and STR alert run. |
| kept for graph | Each finished background run whose session is kept so its graph can be shown and saved. See [Keeping a run's results](#tasks-keeping). |

The meter counts your own sessions only, also when **Scope** is on **All tasks**.

### Filters {#filters}

The filters along the top narrow the list. Each shows how many of the tasks in the window it holds. Point at **Kept**, **Own settings** or **Saved** to read what it holds.

| Filter | Shows |
| --- | --- |
| **All** | Every task in the window. |
| **Active** | Tasks queued, starting or running. |
| **Completed** | Tasks that finished. |
| **Stopped / failed** | Tasks that were stopped, or failed. |
| **Kept** | *Background runs whose session is kept for their graph.* |
| **Own settings** | *Runs made with own columns or an own column mapping.* |
| **Saved** | *Runs saved as evidence.* |

When you change the filter, the chosen task stays open if the new filter lists it. If not, no task is open until you choose one.

The first time you open **Kept** while it holds runs, a notice says that they still use your analysis sessions: **This run is using a session** (or **These runs are using sessions**), and how to free them. Press **Got it**, [[Escape]] or click outside it to close it. It does not come back until the page is loaded again. See [Keeping a run's results](#tasks-keeping).

### Archived {#archived}

Tick **Archived** to also list the tasks the Service has archived. The list loads again from the Service. Untick it to hide them again.

### Scope {#scope requires=tasks:read_all}

With the right to see every analyst's tasks, **Scope** switches between **My tasks** and **All tasks**. The list loads again from the Service. With **All tasks**, each task shows who ran it. See [Following your team's work](#team-work/everyones-tasks).

If the Service refuses the new choice, **Scope** (or **Archived**) goes back to what it was, the list stays as it was, and the toolbar says why. See [Messages in the toolbar](#toolbar-messages).

### Clear finished tasks {#clear}

**Clear finished tasks** (the bin, on the right of the toolbar) removes finished tasks from the window.

To clear finished tasks:

![Clear finished tasks asks first](images/tasks-clear-confirm.png "The question names how many go and that it covers every filter")

1. Press **Clear finished tasks**.
2. It asks first: **Clear N finished tasks?** *This clears finished tasks in every filter, not only the one shown. Tasks the Service keeps come back when the list loads again.*
3. Press **Clear** to clear them, or **Keep** to leave the list as it is.

What it does:

- It removes every task that is not running and has no kept session, in every filter, not only the one shown. With **All tasks**, that includes other analysts' finished tasks, and it includes runs saved as evidence.
- Running tasks and tasks whose session is kept stay.
- It changes this window only: nothing is deleted on the Service. Tasks the Service keeps come back the next time the list loads, for example when you change **Scope** or **Archived**, when the connection comes back, or when you load the page again.
- Saved evidence is not touched: it stays in Reports.

When there is nothing to clear, the button is greyed out: *No finished tasks to clear.*

## The list {#list}

**Active** tasks are listed first, then the **History** of finished tasks. Each heading shows how many tasks it holds. Within each, the newest task is on top.

| In a row | What it shows |
| --- | --- |
| Status dot and title | The action, for example **Link Analysis**, and the task's number, such as **#4**. |
| Second line | The input, for example *Batch storage: 2 files*, or where it came from (**Quick analysis panel**, or the Source window's title). With **All tasks**, another analyst's task starts with their name. |
| Progress bar | For a running task, when the Service gives its progress. |
| Time | How long it has run (it ticks each second while the page is shown), or how long it took, for example *42s*, *3m 05s* or *1h 02m*. Empty when the Service gave no start time. |
| **Background** | The run goes on after its Source window was closed. |
| **Session kept** | The run's session is kept so its graph can be shown and saved. |
| **Own columns**, **Own column mapping**, **Own columns and column mapping** or **Own settings** | Made with settings of your own. Point at it to read the settings in full. |
| **Expires soon**, **Expired**, **Archived** | Where the task is in its life on the Service. See [Keeping a run's results](#tasks-keeping). |
| State | **Queued** (a Source window run waiting to start) or **Starting** (a quick or STR alert run), **Running**, **Completed**, **Stopped**, **Failed** or, rarely, **Status unknown**. |

### Moving through the list with the keyboard {#keys}

Press [[Tab]] to reach the list: it lands on the chosen task, or on the first one. Then:

| Keys | Action |
| --- | --- |
| [[↓]] and [[↑]] | Choose the next or the previous task. It stops at the first and the last. |
| [[Home]] and [[End]] | Choose the first or the last task. |

The task you move to opens on the right at once. See also [Keyboard shortcuts](#shortcuts/tasks-keys).

## Choosing a task {#choosing}

Click a task, or move to it with the keys, to see it on the right: its header, its actions, its verdict and flags, its run details and its activity log. See [A task's details](#tasks-task).

When the window opens, the task a link asked for is chosen; otherwise the first running task, or else the newest one.

When no task is open, the right side says **No task selected**: *Pick a task from the list to see its details.* When the filter holds no task, it says **Nothing to show**: *No tasks match this filter.*

## Ended runs {#ended}

When a run did not simply finish, its task says why, in the line under its title. The reasons:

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

The Service may also give a reason of its own; the task then shows the Service's words.

## Staying current {#current}

You do not need to refresh the window.

- The Service's list of your tasks loads when you sign in.
- After that, each change the Service reports (a run starts, makes progress, ends, expires, is saved) updates its task at once.
- When the connection to the Service comes back (for example after a network break), the list loads again, with the **Scope** and **Archived** choices last loaded.
- While a run is waiting for the Service to say how it ended, the window asks the Service again every 30 seconds while the page is shown, in case a change was missed.
- Changing **Scope** or ticking **Archived** loads the list again.

While a list loads for the first time, the window shows *Loading tasks…*. While it loads again over a list already shown, the toolbar says *Loading tasks…*.

### The 50-task page {#page}

The Service sends the newest **50** tasks. When it holds more, the **History** heading says so as two numbers, for example **History 50/312**: the finished tasks here, out of all the Service holds (the older ones not loaded are counted as history). Point at it to read *Showing the latest 50 of 312 tasks.* With a filter other than **All** chosen, the heading shows the plain count.

The window itself keeps at most 50 tasks. When more arrive, the oldest finished tasks leave the list first; running tasks and tasks with a kept session always stay. To look at an older run that has left the list, open its evidence in Reports if it was saved.

## Messages in the toolbar {#toolbar-messages}

| Message | When | What to do |
| --- | --- | --- |
| *Loading tasks…* | The list is loading again. | Wait. |
| *The task list could not be refreshed. What is shown may be out of date.* | Loading the list again failed, for example after the connection came back. The list shown is the last one loaded. | Wait: the list loads again by itself when the connection comes back. Changing **Scope** or **Archived** also loads it again. |
| *Your account cannot see every analyst’s tasks.* | You chose **All tasks** and the Service refused it. **Scope** goes back to **My tasks**. | Ask your administrator if you need it. |
| *The Service refused the archived tasks for your account.* | You ticked **Archived** and the Service refused it. **Archived** is unticked again. | Ask your administrator if you need it. |
| *The task list could not be loaded from the Service.* | Loading after a **Scope** or **Archived** change failed. The choice goes back to what it was. | Try again in a moment. |

## Empty states {#empty}

| The window shows | When |
| --- | --- |
| **No analysis tasks yet**: *Runs started from a Source window, the quick analysis panel or an STR alert appear here, with their live log and graph. Up to 3 analysis sessions can run at once.* | There is no task at all. If the list could not be loaded, the reason is shown under it (one of the messages above). |
| *No session is kept. A background run that completes is listed here until you save it with its graph or release it.* | **Kept** holds nothing. |
| *No run in this list was made with own columns or an own column mapping.* | **Own settings** holds nothing. |
| *No run in this list is saved as evidence.* | **Saved** holds nothing. |
| *No tasks match this filter.* | Any other filter holds nothing. |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Analysis sessions in use at once | 3 per person (see [The sessions meter](#meter)) |
| Tasks loaded from the Service | The newest 50 |
| Tasks kept in the window | 50; the oldest finished ones leave first |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| There is no **Tasks** button in the launcher | The account is view-only. | Open graphs from Reports. Ask your administrator if you need to run analyses. |
| **Tasks** in the central panel is greyed out: *No tasks yet: runs you start appear here.* | You have no task yet. | Start a run; the launcher's **Tasks** button opens the window too. |
| There is no **Scope** list | Your account cannot see every analyst's tasks. | Nothing to do: you see your own tasks. |
| A task I cleared is back | **Clear finished tasks** changes this window only; the Service still keeps the task. | Nothing to do. Clear again if you like. |
| A task is missing from the list | A filter is chosen, it is archived, or it is older than the newest 50. | Choose **All**; tick **Archived**; look for its evidence in Reports. |
| The open task closed when I changed the filter | The new filter does not list it. | Choose **All**, or choose it again. |
| **Clear finished tasks** is greyed out: *No finished tasks to clear.* | Every task is running or has a kept session. | Nothing to do. |
| *The task list could not be refreshed. What is shown may be out of date.* | The list could not be loaded again. | See [Messages in the toolbar](#toolbar-messages). |

## Related {#related}

- [A task's details](#tasks-task): the verdict and flags, actions, run details and the activity log.
- [Keeping a run's results](#tasks-keeping): kept sessions, saving as evidence, reconfirming, how long things are kept.
- [Running and watching the run](#source-run) and [Quick analysis](#quick-analysis): starting runs.
- [STR alerts](#alerts): runs started for an alert.
- [Following your team's work](#team-work): everyone's tasks, for managers.
- [Keyboard shortcuts](#shortcuts/tasks-keys): the keys in the list.
