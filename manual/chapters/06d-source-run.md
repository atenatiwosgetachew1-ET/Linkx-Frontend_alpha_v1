---
id: source-run
title: Running and watching the run
part: Analysts
order: 10.3
summary: Starting a run from the Source window, the stream page and its live log, how a run ends, Terminate and Restart, keeping a run going while you are away, and watching its graph as it is built.
requires: analysis:run
---

This chapter covers the last step of the Source window: the run itself. You start it, watch its log on the *stream page*, and follow it to the end. You can stop it, run it again, keep it going while you are away, and watch its graph grow in a Graph window.

The steps before it are in other chapters:

- [The Source window](#source-window): opening a window, sessions and window numbers, closing a window.
- [Getting the data in](#source-input): the input and its connection.
- [Preparing the dataframe](#source-dataframe): the action, **Map columns** and **Filter**.

![A running analysis](images/source-stream.png "The live log; Terminate stops the run, Show task opens it in Tasks")

## Who can use it {#who}

You need the right to run analyses. Without it, the **Source** button does not appear in the launcher at all.

| Part | Who sees it |
| --- | --- |
| The run button, the stream page and its log | Every account that can open a Source window |
| **Terminate** and **Restart** | Accounts that can run analyses |
| **Keep running while I'm away** | Your own batch runs. Not shown for live (streaming) runs |
| **Link to Graph Window** | Accounts that can both link graphs and create graphs |

See [What each account sees](#accounts) for the details.

## Starting the run {#start}

1. Prepare the dataframe and choose its action (see [Preparing the dataframe](#source-dataframe)). The footer says *Choose what the run does, then press …*.
2. Press the run button in the footer. It is named after the action: **Analyze** for Link Analysis, **Map network** for Source / Target Mapping, and **Store data** for Store data.
3. The window moves to the stream page. A load screen reads *Starting stream…* while the request goes to the Service.
4. The run becomes a task in [Tasks](#tasks).

A window runs one analysis at a time. While a run is starting, going or ending, only the stream page can be reached. The other steps in the side panel are locked, and say *Not available while the run is going.*

When the run button is greyed, point to it: its tooltip says why. For example:

- *Your account cannot run analyses.*
- *The dataframe is no longer valid: go back to make it again.*
- *This dataframe was made under …; the session is on …. Switch back to analyse it, or go back and create it again.*
- *The column mapping has changed since this dataframe was made. Go back and create it again to use the new one.*
- *Go back to choose what the run does.* (on the stream page) or *To continue: …* (on the Dataframe step), when the action is not complete.

A live run also needs the graph tool connected. Without it the run does not start: *Connect Neo4j successfully for session … before starting realtime.*, with the notice **Realtime stream blocked**.

### Cancelling the start {#cancel-start}

While the load screen shows *Starting stream…*, press [[Esc]] or click the load screen to cancel. The log says *Start request cancelled. Closing the stream session on the Service.* The task ends **Terminated** with *Start request cancelled.*, and the page goes back to *Ready to start*.

### The first lines of the log {#first-lines}

Each run starts a fresh log in the window. The previous run's log is not lost: it stays with the earlier task in Tasks.

The first lines say what was asked:

- *Session …: Analyze requested.* (with the run button's name);
- *Input: …*, *Action: …*, and *Rule: …* for a Link Analysis;
- one *Filter: …* line for each part of a filter, if the dataframe has one.

When the Service accepts the run, the log adds *Ingestion job queued on the Service.* (most runs) or *Stream accepted by the Service.* A queued job may wait for a free worker. The run counts as started when the first line from the Service arrives.

## The stream page {#stream-page}

The top of the page shows a heading, a coloured dot, the **Stream** state and the **Log** button.

| Heading | When |
| --- | --- |
| **Live streaming...** | From the moment the run is sent: while the job is queued, and while data is ingested |
| **Cold streaming** | Once ingestion has completed |
| **Streaming** | Before a run, while it is being terminated, after it was terminated or its stop was not confirmed, and after it failed |

The dot beside the heading follows the state:

| Dot | State |
| --- | --- |
| Red | Queued or starting |
| Red, beating | Ingesting (the run is live) |
| Green | Completed |
| Grey | No run yet, terminating, terminated, or stop not confirmed |
| Dark red | The run failed or could not start |

The **Stream** pill on the right names the state in one word:

| Word | Meaning |
| --- | --- |
| **idle** | No run yet in this window, or the start was cancelled |
| **starting** | Sent to the Service; the job is queued and no Service line has arrived yet |
| **streaming** | The run is going: the Service is sending log lines |
| **terminating** | **Terminate** was pressed and the Service has not answered yet |
| **terminated** | The run was stopped |
| **stop not confirmed** | **Terminate** was sent but the Service did not confirm the stop: the run may still be going |
| **completed** | The run finished |
| **failed** | The run could not start, or failed on the Service |

Errors about the run, for example a refusal from the Service, show in red under the log.

## The footer {#footer}

The text at the left of the footer says where the run is and what you can do next:

| State | Footer text |
| --- | --- |
| No run yet | *Ready to start. Run the analysis to begin streaming.* |
| Queued | *The ingestion job is queued on the Service. The live log appears once it starts.* |
| Going | *Streaming in progress. Show the results or terminate the ingestion.* |
| Terminating | *Terminating the stream…* |
| Stop not confirmed | *Stop not confirmed: the run may still be going. Check it in Tasks.* |
| Completed | *Ingestion completed. Show the results, download the log, or go back to run it again.* |
| Terminated | *Streaming was terminated. Restart it, download the log, show the results, or go back to change it.* |
| Failed | *The stream could not start. Check the details in the log and try again.* |

The buttons:

| Button | When it shows | What it does |
| --- | --- | --- |
| **Terminate** | While the run is queued or going, and after a stop the Service did not confirm | Asks first, then stops the run on the Service. See [Terminate](#terminate). It reads **Terminating…** and is greyed while the stop is being sent. |
| **Back** | Whenever no run is going | Returns to the dataframe, to change something and run it again. |
| **Restart** | Only after a run was terminated | Runs it again without going back. See [Restart](#restart). |
| **Show task** | Once a run exists (going, completed or terminated) | Opens the run in Tasks. It takes the place of the run button. See [Show task](#show-task). |
| The run button (**Analyze**, **Map network** or **Store data**) | Before a run, after a cancelled start, and after a failure | Starts the run (again). |

## The live log {#log}

The log shows the run's lines as they arrive. Each line has its time and its text. Lines that are not plain information show their level first, for example a warning or an error. Lines with the run's flag counts are marked.

- The log keeps the newest line in view. Scroll up to read older lines: it stops following until you scroll back to the bottom.
- Before the first line it reads *Session log will appear here once the analysis starts.*
- If the live connection drops and comes back, or your sign-in is renewed, the log picks up again by itself. If the Service reports a problem with the log feed, the log adds *Log stream error.*

### How much the log holds {#log-size}

- **On screen:** the last 2,000 lines. When there are more, the log says *Showing the last 2,000 of N lines. Download the log for all N.*
- **In the window:** the newest 5,000 lines. On a longer run the oldest lines are dropped, and the log says *The oldest N lines were dropped: this log and its download hold the newest 5,000 only.*

### Download the log {#download-log}

Press **Log** at the top of the page to save the log as a text file. It is greyed, with the tooltip *No log to download yet*, until the first line.

- The file holds the lines the window holds: up to the newest 5,000. It is not fetched from the Service, so lines the window dropped are not in it.
- The file is named `linkx-stream-<session>-<date and time>_CONFIDENTIAL.log`.
- When the Service has recorded the run's settings, the first line says what the run was made with.
- Each download is recorded (see [Reference](#reference)).

The log button saves the run's whole log from the Service, from its first line; without it, the lines kept here. The task in [Tasks](#tasks) has its own **Download log**.

## How a run ends {#run-ends}

### Completed {#completed}

When the Service has finished, the log adds a last line: *Analysis complete* (Link Analysis), *Mapping complete* (Source / Target Mapping), *Data Store completed* (Store data), or *Ingestion completed.* The heading reads **Cold streaming**, the dot turns green and the task is completed.

The Service's line saying the rows are in does not end the run by itself: the window waits for the Service to say the run has ended.

### Failed or could not start {#failed}

If the run cannot start, the notice **Streaming could not start** appears, the reason is added to the log in red, and the task ends **Failed**. Common reasons:

| Message | What it means |
| --- | --- |
| *The streaming request failed. Please try again.* | The request did not reach the Service, or got no answer. |
| *The stream did not initialize. Check the selected action and try again.* | The Service answered but did not accept the run. |
| *Streaming request is missing required session state.* | The window's session was not complete. |
| *Streaming settings were incomplete.* | The run's settings were not complete. |
| *Neo4j is not connected for this session.* | The graph tool is not connected. |
| *Unsupported action.* | The Service does not know the action. |
| *The stream job failed before it started.* | The queued job failed. The Service's own reason may show instead. |

The Service may also refuse with its own message, for example *An analysis of this Source window is going. Wait for it, or terminate it first.* If it refuses because the domain or the column mapping changed since the dataframe was made, the page then shows that notice (see [Preparing the dataframe](#source-dataframe)).

### Ended on the Service or from Tasks {#ended-elsewhere}

A run can also end without this window: the Service ends it, or someone presses **Terminate** in Tasks. The window follows:

- **Run failed**, with the Service's message or *The run failed on the Service.*
- **Run stopped**, with the Service's message or *The run was stopped on the Service.*

The same text is added to the log. Tasks says why the run ended (see [Tasks](#tasks)).

### Contact with the job lost {#contact-lost}

A queued job is checked while it runs. If it cannot be reached for 45 seconds, the log says *Contact with the job was lost. The run goes on; its end comes from the Service.* Nothing is stopped: the task still ends when the Service says so.

## Terminate {#terminate requires=analysis:run}

**Terminate** stops the run on the Service. It is shown while the run is queued or going.

1. Press **Terminate**. A confirmation titled **Terminate this run?** asks first: *The Service stops the run now. It cannot be resumed; Restart runs it again from the start.* For a live run it says only *The Service stops the run now. It cannot be resumed.*
2. Press **Terminate** to stop the run, or **Keep running** to leave it going.
3. The button reads **Terminating…** and the log says *Terminating the stream…*.
4. When the Service confirms, the log says *Streaming terminated by user.* and the notice **Stream terminated** says *The stream was stopped on the Service.*

A Graph window linked to the run is unlinked and keeps what it shows (notice **Graph unlinked**).

If the Service does not confirm the stop, the run is not marked terminated: it may still be going. A warning notice titled **Stop not confirmed** gives the Service's reason, for example *No running stream was found for this session.* or *The stream state could not be updated.*, followed by *The run may still be going. Check it in Tasks.* The reason is added to the log. The pill reads **stop not confirmed**, the footer says *Stop not confirmed: the run may still be going. Check it in Tasks.*, the task in Tasks stays as it was, and **Terminate** stays so you can try again. The window follows the run as before: when the Service says how it ended, the window and the task show it.

**Terminate** in [Tasks](#tasks) does the same as the button here.

## Restart {#restart requires=analysis:run}

After a run was terminated, **Restart** runs it again on the dataframe on screen, with the same action, rule and filter, without going back.

When it is greyed, its tooltip says why:

| Tooltip | What to do |
| --- | --- |
| *Your account cannot run analyses.* | Ask your administrator. |
| *The dataframe is no longer valid: go back to make it again.* | Press **Back** and make the dataframe again. |
| *This dataframe was made under …* or *The column mapping has changed since this dataframe was made…* | Switch back to that domain, or go back and make the dataframe again. |
| *Go back to choose what the run does.* | Press **Back** and complete the action. |

To change something first, press **Back** instead.

## Show task {#show-task}

**Show task** opens the [Tasks](#tasks) window with this run chosen. There you read its verdict and flags, its run details and its full log, open its graph with **Show graph**, and save a completed run as evidence. It takes the place of the run button once a run exists.

## Keep running while I'm away {#keep-running}

Below the log, the switch **Keep running while I'm away** asks the Service for a *seat*: with one, the run goes on when you close the page, sign out or lose the connection. Without one, the run stops about 2 minutes after your last browser is gone.

The switch shows for your own batch runs while they are queued or going. It is not shown for live (streaming) runs: they cannot keep going without you.

To keep a run going:

1. Wait until the run has started.
2. Turn on **Keep running while I'm away**.
3. The line under it says *It goes on if you leave, sign out or lose the connection, until …* with the time.

Turn the switch off to give the seat back. A seat lasts up to 60 minutes, and you can keep one run going at a time. See [Tasks](#tasks) for how seats work.

The line under the switch says what is happening:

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
| *The run has ended.* · *The Service did not confirm it.* · *The Service refused the seat.* (or the Service's own text) | Your change did not go through. The switch stays as it was. |

The seat count is refreshed every 30 seconds while the page is in view.

> **Note:** Every run records the settings it was made with: the domain, the rule and any column mapping or filter of your own. Its evidence and exports carry them.

## Watching the graph as it is built {#watch-graph requires=graph:link+graph:create}

**Link to Graph Window** is the link icon on the **Session** chip, beside **Copy window ID**. It opens a Graph window linked to this window's run, named after the run's task and number. If a Graph window already shows the run, that window comes to the front instead. See [The Graph window](#graph).

The button is greyed until the run can be linked. Its tooltip says why:

| Tooltip | When |
| --- | --- |
| *Run an analysis first to link its graph* | No run in this window yet. |
| *Starting… the graph can be linked in a moment* | The run has been sent but has not started on the Service yet, and for about 1.5 seconds after it starts. While the job is queued, this can last longer than a moment: it lasts until the first line from the Service. |
| *Link to Graph Window* | The run is going, or it has completed and is still this window's latest run. A finished run opens with its finished graph. |
| *This run’s graph can no longer be linked from here: open it from Tasks* | The run was terminated or failed, or its graph cannot be reached from this window any more. |

Two other ways to watch the run:

- Open a Graph window, type this window's ID in its **Link** box and press **Link**. **Copy window ID** copies the ID.
- Press **Show task**, then **Show graph** in Tasks.

When the run is terminated, a linked Graph window is unlinked and keeps what it shows.

## Closing the window or reloading the page {#close-reload}

Closing the window while a run is going asks **Analysis still running**. **Keep running in background** keeps the run as a task you follow in Tasks; **Stop analysis** stops it. A finished run that is not saved asks **Save this run first?** before the window closes. See [The Source window](#source-window) for every choice.

A run kept in the background tells you how it ended with a notice: **… completed**, **… failed** or **… stopped**, with **View task**. A completed background run keeps its analysis session for its graph until you save it or release it in Tasks.

Reloading the page, or closing the tab, sends nothing to stop the run. The Service stops a run without a seat about 2 minutes after your last browser is gone, so a reload, or another open Linkx tab, keeps it going. When you restore your workspace, the Source window comes back attached to its session and takes up the run that is still going: it shows the live log from now on, with **Terminate**, and **Download log** saves the whole log. You can also follow it, and stop it, in [Tasks](#tasks).

If you press **Analyze** in a window whose run is already going on the Service (for example, started before a reload), Linkx does not start a second one: it follows the run that is going and says **Run already going**.

Signing out, or being signed out when idle, ends your runs that have no seat. A run with a seat goes on.

## What each account sees {#accounts}

| Account | On the stream page |
| --- | --- |
| Can run analyses | Everything in this chapter. |
| Lost the right to run analyses while the window was open | No **Terminate**, and no **Back** while a run goes. **Restart** and the run button are greyed with *Your account cannot run analyses.* The run itself goes on; it can be stopped from Tasks by an account that may. |
| Cannot link graphs, or cannot create graphs | No **Link to Graph Window**. **Show task** ▸ **Show graph** may still open the graph, if the account may open graphs. |
| Any account, live (streaming) run | No **Keep running while I'm away**. |
| A view-only account | No Source window at all. |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Runs per window at a time | 1 |
| Log lines shown on screen | The last 2,000 |
| Log lines kept by the window (and in **Log** downloads) | The newest 5,000 |
| Wait before **Link to Graph Window** comes on | About 1.5 seconds after the run starts on the Service |
| Lost contact with a queued job | Told after 45 seconds; the run goes on |
| A run without a seat | Stops about 2 minutes after your last browser is gone |
| **Keep running while I'm away** | Batch runs only; one run per person; up to 60 minutes |
| Seat count refresh | Every 30 seconds while in view |
| A finished run's graph | Kept by the Service for 24 hours (see [Tasks](#tasks)) |

For every limit in the application, see [Reference](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| The run button is greyed | Something the run needs is missing; the tooltip names it. | Do what the tooltip says, or press **Back**. |
| **Live streaming...** for a long time with no Service lines, footer *The ingestion job is queued on the Service…* | The job waits for a free worker. | Wait. Follow it in Tasks if you like. |
| **Streaming could not start**: *The streaming request failed. Please try again.* | The request did not reach the Service. | Check your connection, then press the run button again. |
| **Streaming could not start**: *Neo4j is not connected for this session.* | The graph tool is not connected. | Go back and connect it (see [Getting the data in](#source-input)), then run again. |
| **Realtime stream blocked**: *Connect Neo4j successfully for session … before starting realtime.* | A live run needs the graph tool. | Connect the tool, then run. |
| *An analysis of this Source window is going. Wait for it, or terminate it first.* | One run per window. | Wait, or press **Terminate**. |
| **Run failed** or **Run stopped** | The run ended on the Service, or was stopped from Tasks. | Read the reason in the log or in Tasks, then run again if needed. |
| *Contact with the job was lost. The run goes on; its end comes from the Service.* | The window could not reach the job for 45 seconds. | Nothing to do: the run goes on. Follow it in Tasks. |
| **Stop not confirmed**: *No running stream was found for this session. …* | The Service found nothing to stop: the run may already have ended. | Check the task in Tasks; it shows how the run ended once the Service says so. |
| **Stop not confirmed**: *The stream state could not be updated. …* | The stop was not confirmed; the run may still be going. | Press **Terminate** again, or check the task in Tasks; ask your administrator if the run seems to go on. |
| *The oldest N lines were dropped…* | The run wrote more than 5,000 lines. | Download the log often during long runs if you need every line. |
| **Log** is greyed: *No log to download yet* | No line has arrived yet. | Wait for the first line. |
| **Restart** is greyed | The tooltip names the reason. | See [Restart](#restart). |
| **Link to Graph Window** greyed: *Starting… the graph can be linked in a moment* for minutes | The job is still queued. | Wait for the first Service line; the button then comes on by itself. |
| **Link to Graph Window** greyed: *This run’s graph can no longer be linked from here: open it from Tasks* | The run was terminated or failed. | Open it from Tasks; Tasks says whether its graph can still be shown. |
| No **Link to Graph Window** | The account cannot link or create graphs. | Use **Show task** ▸ **Show graph**, or ask your administrator. |
| No **Keep running while I'm away** | The run is a live (streaming) run, or it is not your run. | Keep the page open until the run ends. |
| **Keep running while I'm away** greyed | The line under it says why. | See [Keep running while I'm away](#keep-running). |
| After a reload, the Source window shows no log for a run that is still going | The Service did not say the run was going (it may have just ended). | Check it in Tasks. |
| No **Terminate** while a run goes | Your account can no longer run analyses. | Ask an account that may to stop it in Tasks, or ask your administrator. |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [The Source window](#source-window)
- [Getting the data in](#source-input)
- [Preparing the dataframe](#source-dataframe)
- [Tasks](#tasks)
- [The Graph window](#graph)
- [Messages and what to do](#messages)
- [Reference: limits and privileges](#reference)
