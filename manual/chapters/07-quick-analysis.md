---
id: quick-analysis
title: Quick analysis
part: Analysts
order: 11
summary: A short Link Analysis from the central panel, with the session configuration and fixed limits.
requires: analysis:run
---

The **Quick analysis panel** sits in the middle of the workspace, behind your windows. It runs a short Link Analysis without opening a Source window: one file, the last hour of a Kafka topic or of the storage, or the next 15 minutes of a live source. It uses the session configuration as it is (the domain, the active rule and the saved connections) and stays within limits that keep it quick.

It runs on the same pipeline as a Source window, and its result is a task like any other: you read it in [Tasks](#tasks), open its graph and save it as evidence.

## Who can use it

The quick analysis is offered only to an account that may open a session, connect a source and run an analysis, and that is not view-only. Any other account sees no inputs on the panel, only the line *Your account cannot run analyses, so the quick analysis is not offered here.*, and the **Tasks** and **Reports** shortcuts its account may use. Before the workspace has signed in, the line reads *Sign in to run an analysis.*

Two inputs need one more right:

| Input | Also needs the right to | If it is missing, the line under **Analyze** says |
| --- | --- | --- |
| **Batch Source (1hr)** and a file | read batch sources | *Your account cannot read batch sources.* |
| A file | upload files | *Your account cannot upload files.* (or *Your account cannot read batch sources or upload files.* when both are missing) |

**Analyze** stays greyed out then. The real-time inputs need neither.

![The panel for an account that cannot run analyses](images/quick-not-offered.png "A view-only account: no inputs, and the line that says why")

## When to use it, and when not

| Use the quick analysis panel when | Use a [Source window](#source-window) when |
| --- | --- |
| you want a first look at one small file | you have several files, or one over 5 MB |
| you want to check the last hour of the configured topic or storage | you need another period, or a search of the storage |
| you want to watch a live source for 15 minutes | you want a live run that goes on longer |
| the active rule is the one you want | you want another rule, a mapping or a filter of your own |
| Link Analysis is the action you want | you want **Store data** or **Source / Target Mapping** |

## The inputs

![The quick analysis panel](images/quick-panel.png "Batch, Kafka broker: the configuration it will use, and Analyze")

Choose one input:

- **File upload:** drop one file on the panel, or click it to browse (*Drop one file here or click to browse (up to 5 MB).*). Once chosen, the panel says *One file chosen. It is uploaded when you analyze.*, and the file shows below with its size. To take it away, choose ✕ (**Remove file**) at the right of its name. While windows are minimized on the workspace, the drop area says how many are open, for example *2 workspace windows open.*
- **Real-time Source:** then **Kafka broker** (the configured topic) or **REST API** (the configured endpoint), for the next 15 minutes, analysed as the data arrives.
- **Batch Source (1hr):** then **Kafka Broker** (the last hour of the configured topic) or **Hadoop Cluster** (the configured storage: files written in the last hour, their rows kept to that hour).

A card that is greyed out cannot be used for a quick analysis; its note says why and what to use instead, and its tooltip says more:

| Card | Greyed out when | Its note |
| --- | --- | --- |
| **REST API** under **Batch Source (1hr)** | Always: its data cannot be limited to the last hour | *Use a Source window: its data cannot be limited to the last hour.* |
| **Hadoop Cluster** | Your session searches ClickHouse; a quick analysis reads HDFS storage only | *This session searches ClickHouse: use a Source window.* |
| **Hadoop Cluster** | The Service does not offer storage for quick runs in this session | *Not offered for quick runs here: use a Source window.* |

Choosing another input, or the same one again, clears the last result or refusal from the panel.

The two other buttons on the same row are shortcuts:

- **Tasks** opens the Tasks window. It reads **Tasks (2)** while two of your runs are going. It is greyed out until you have run something: *No tasks yet: runs you start appear here.* It is not shown to an account whose launcher has no Tasks.
- **Reports** opens the Reports window, with a badge for new reports and STR alerts. It is shown only to an account whose launcher shows Reports.

![A file chosen](images/quick-file.png "One file chosen: it is uploaded when you analyze")

## The limits

| Input | Reads at most |
| --- | --- |
| File | one file of up to 5 MB: CSV, JSON, Parquet or XLSX |
| Kafka, last hour | the last hour of the topic |
| Storage, last hour | files written in the last hour, their rows kept to that hour by the domain's date column; up to 50 files and 512 MB |
| Kafka or REST API, live | the next 15 minutes |

Every quick analysis keeps at most 20,000 rows, uses Link Analysis with the active rule, and runs one at a time. It also takes one of your 3 analysis sessions while it runs (see [The Source window](#source-window)). The Service enforces these limits; a run that reaches them ends with *It reached the limits of a quick analysis.*

## Session configuration

Once an input is chosen, the **Session configuration** card shows what the analysis will use. It is marked **Read only**: change these settings in [Configuration](#configuration).

The card starts folded. Its values sit on one line as badges, beside its name, and follow the source you chose: the storage path for **Hadoop Cluster**, the broker and topic for **Kafka**. Point at them to read them all.

![The session configuration, folded: Batch, Hadoop Cluster](images/quick-folded-batch.png "Batch, Hadoop Cluster: folded, the storage path, domain, active rule and graph tool as badges")

![The session configuration, folded: Real-time, Kafka broker](images/quick-folded-realtime.png "Real-time, Kafka broker: folded, the broker and topic, domain, active rule and graph tool as badges")

Click the card, or the arrow at its left, to open it and see each value with its name. Click again to fold it.

![The session configuration, open](images/quick-review.png "Batch, Hadoop Cluster: the storage path, domain, active rule and graph tool it will use")

Open, it lists:

| Setting | What it shows |
| --- | --- |
| **Input**, **Kafka broker**, **REST API** or **Storage** | What will be read: **File**, the broker address and topic, the API address, or the storage path (**Configured** when the storage is set but has no path to show). **Not chosen** until you choose an input. |
| **Domain** | The session's domain. |
| **Active rule** | The rule the analysis applies. |
| **Graph tool** | The tool and database the run writes to (**Saved** when they have no name to show). Its password is never shown. |

A setting that is not configured reads **Not set** in the warning colour:

- An input, the **Active rule** or the **Graph tool** that is **Not set** stops the run: the line under **Analyze** says what to set in Configuration.
- A **Domain** that is **Not set** does not stop it: the run goes on the Service's default domain. Choose the domain in [Configuration](#configuration) first if you want another one.

The card folds again each time you choose another input.

## Running a quick analysis

To run one:

1. Drop a file on the panel, or choose **Real-time Source** or **Batch Source (1hr)** and then a card.
2. Check the **Session configuration** card, and the line under **Analyze**: it states the limits of the input you chose.
3. Press **Analyze**. While it is greyed out, its tooltip and the line under it say why.

While it gets ready, the **Analyze** button is hidden and the status line shows each step: *Opening a session…*, *Uploading the file…* or *Connecting to the source…*, *Connecting to the graph tool…*, *Reading the file…* (or the last hour), then *Starting the analysis…*. **Cancel** stops it before it is sent.

![A running quick analysis](images/quick-running.png "The state, the input and rows read, with View task and Stop")

Once it is running, the **Analyze** button stays hidden until the run ends, and the inputs are locked: point at one to read *Locked while the quick analysis runs.* Tasks and Reports stay open to you. The run goes on in the background, so you can open and close windows meanwhile. While it goes, a thin line passes along the top of the status line and a soft sheen drifts across its background, in your theme's colours; both stop when the run ends.

| Status line | What it means |
| --- | --- |
| **Queued**, **Running** | The run's state, with the input and the rows read so far. While it is **Running**, its mark beats and the word is red, as a live stream in the Source window; **Queued** keeps a still mark. |
| **Flags so far:** … / **No flags so far** | What the rules have flagged up to now. |
| A verdict, such as **Suspicious: FUND_FLOW (7)** | The run has ended. Its detail line says why it ended, if it did not simply finish. |
| A message in the error colour | The run could not start. The message says why; if the Service gave no reason, *The quick analysis could not be started.* or *The data could not be read.* |
| *Stop not confirmed: the run may still be going. Check it in Tasks.* | You stopped the run, but the Service did not confirm it. |

| Button | What it does |
| --- | --- |
| **View task** | Opens the run in Tasks. |
| **Stop** | Ends the run, after asking (below). Shown only while the run can be stopped. |
| **Drop analysis** | Shown once the run has ended. Clears the result from the panel; the task stays in Tasks. |
| **Reset quick analysis panel** (top right) | Clears the file, the choice and the last result. A run that is going goes on. |

### Stopping a run {#stopping}

To stop a quick analysis that is going:

1. Press **Stop** in the status line.
2. Linkx asks **Stop the quick analysis?** *It ends at once. Its results so far stay in Tasks.* Choose **Stop** to go on, or **Keep running** to leave it.

![Stop the quick analysis?](images/quick-stop-confirm.png "Stop asks first; the results so far stay in Tasks")
3. The button reads **Stopping…** and is greyed out (*Waiting for the Service to confirm the stop.*) until the Service answers.
4. When the Service confirms, the run ends and its verdict shows. If it does not confirm, the line says *Stop not confirmed: the run may still be going. Check it in Tasks.* Open it with **View task** and stop it there if it is still going.

## When it ends

When the run ends, a notice says so for 12 seconds: **Quick analysis finished** with the verdict and up to three of the flags, or **Quick analysis failed** with the reason. **View** in the notice opens its task.

![The finish notice](images/quick-finished.png "Quick analysis finished: the verdict, its flags and View")

| Verdict | What it means |
| --- | --- |
| **Suspicious** | At least one rule flagged something. The flags are named, with how many each found. |
| **No flags raised** | Nothing was flagged in this short run. A quick analysis is never called *Clean*: so short a window cannot show patterns over time. |
| **Not determined** | No verdict, for example because the run was stopped or failed first, or rules could not run on this data. |

> **Note:** A verdict is an aid to your judgement, not a conclusion. Open the task to see what was flagged and why, and the run's graph.

To review the result:

1. Press **View task** in the panel, or **View** in the notice.
2. In Tasks, read the verdict, the flags and the run details.
3. Press **Show graph** to see what was flagged, or **Save as evidence** to keep the run. See [Tasks](#tasks).

For a **Hadoop Cluster** run, the task's log and its data details also say which hour was read and what was kept, for example *From 13:00 to 14:00 UTC by TRANSACTIONDATE: 1,240 of 58,210 rows kept, from 3 files.*

## Rules and good practice

- One quick analysis at a time. **Analyze** is hidden while one is going.
- If you change the domain or the active rule while a run is getting ready, it stops: *The domain or the active rule was changed while this was getting ready. Analyze again to use the new one.* A run already sent keeps the settings it was sent with.
- A quick analysis cannot be kept going without you: only a batch run from a Source window can have a seat. If you close every browser, it stops about 2 minutes later.
- Signing out clears the panel: the file, the input you chose and the last result.
- Without a domain in the session configuration, a quick analysis runs on the Service's default domain.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| *The file is over 5 MB. Use a Source window for larger files.* | The file is too large for a quick run. | Use a [Source window](#source-window). |
| *One file at a time.* | Several files were dropped. | Drop one file. |
| *Only CSV, JSON, PARQUET, XLSX files.* | The file type is not accepted. | Save the data in one of these types. |
| *The file is empty.* | The file has no content. | Choose another file. |
| *Set the Kafka broker and topic in Configuration first.* (or the REST API address, or the storage) | The input is not configured. | Set it in [Configuration](#configuration). |
| *Set the graph tool’s address and user in Configuration first.* | The graph tool is not configured. | Set it in Configuration. |
| *Choose the active rule in Configuration first.* | No active rule. | Choose one in Configuration. |
| *… Connect it once in a Source window, or save its password in Configuration.* | The graph tool refused the saved login. | Connect the tool once in a Source window, or save its password. |
| *The active rule “…” does not fit this data. Choose another in Configuration, or use a Source window.* | The data lacks what the rule needs. | Choose another rule, or use a Source window. |
| *All 3 analysis sessions are in use…* | Every analysis session is taken. | Wait for a task to finish, stop or release one in Tasks, or close a Source window. |
| *Choose a file or a source.* | No input is chosen. | Drop a file, or choose a source and a card. |
| *A quick analysis reads HDFS storage only, and this session searches ClickHouse. Use a Source window.* | **Hadoop Cluster** was chosen before the session moved to ClickHouse. | Use a Source window. |
| *Your account cannot run analyses, so the quick analysis is not offered here.* | Your account may not run analyses. | Ask your administrator if you need to. |
| *Your account cannot read batch sources.* or *Your account cannot upload files.* | Your account lacks the right this input needs. | Use another input, or ask your administrator. |
| *The quick analysis could not be started.* or *The data could not be read.* | The Service gave no reason. | Try again; if it happens again, open the task in Tasks or use a Source window. |
| *Stop not confirmed: the run may still be going. Check it in Tasks.* | The Service did not confirm the stop. | Open the run with **View task** and stop it there if it is still going. |
| *No storage file was written in the last hour, so there is nothing to read.* | Nothing new in the storage. | Try later, or use a Source window for older files. |
| *This domain’s storage has no date column with a time of day, so it cannot be kept to the last hour. Use a Source window.* | The storage cannot be limited to the hour. | Use a Source window. |
| *This is over the limits of a quick analysis.* | The input is larger than a quick run allows. | Use a Source window. |

## Related

- [The Source window](#source-window): full analyses without these limits.
- [Tasks](#tasks): the run's verdict, flags, log and graph.
- [Configuration](#configuration): the domain, rule and connections a quick analysis uses.
- [Evidence and reports](#reports-and-evidence): keeping a result.
