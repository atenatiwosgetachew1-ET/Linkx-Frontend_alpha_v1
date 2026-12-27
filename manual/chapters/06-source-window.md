---
id: source-window
title: The Source window
part: Analysts
order: 10
summary: What the Source window is for, who can use it, opening one, sessions and window numbers, the header and steps panel, choosing the mode and input, the busy screen, domain changes, closing, reload, limits and troubleshooting.
windows: window/source
requires: source:create
---

The Source window is where a full analysis is built. It takes you from your data to a finished run in three steps: where the data is and how it arrives, how it is prepared as a *dataframe*, and the run itself.

Use it whenever the [quick analysis panel](#quick-analysis) is too small for the job: more files, a larger file, a search of the storage or of Elasticsearch, a column mapping or a filter of your own, or a run that is not Link Analysis.

This chapter covers the window itself: who can use it, opening it, its sessions, its header and steps panel, the first page, the busy screen, closing and reloading. The other Source chapters cover the steps:

- [Getting the data in](#source-input): uploading files, searching the storage, ClickHouse, Elasticsearch, the message broker and the graph tool.
- [Preparing the dataframe](#source-dataframe): what was read, the action, **Map columns** and **Filter**.
- [Running and watching the run](#source-run): the run button, the stream page and its log, **Terminate**, **Restart**, keeping a run going while you are away, and linking a Graph window.

![A new Source window](images/source-start.png "Choose the input mode and where your data is; the side panel shows what is already saved")

## Who can use it {#who-can-use}

The **Source** button appears in the launcher only for an account that may open Source windows and can take at least one input all the way to a run. Inside the window, a mode or an input is offered only when your account can use it from start to finish. What it cannot use is not shown.

| Privilege | What it unlocks in the Source window |
| --- | --- |
| `source:create` | Opening Source windows: the **Source** button in the launcher. |
| `source:connect` | Connecting a source and the graph tool. Needed on every path. |
| `analysis:run` | Running the analysis. Needed on every path. |
| `batch:upload` | Making the dataframe, and **Upload file**. Needed on every path, the live path too. |
| `batch:query` | Searching the storage and Elasticsearch: the **Storage** and **Elasticsearch** inputs. |
| `source:disconnect` | **Disconnect** for the source and the graph tool, and changing to an input that needs the current connection closed. |
| `config:read` | **Open configuration**, and the **required** marks in **Map columns**. |
| `config:read` + `config:write` + `users:manage` | **Save in Configuration** in the first page's side panel. |
| `config:read` + `analysis:run`, or `config:write` | Switching the session's domain from the Storage page. |
| `mapping:override` | **Map columns** (see [Preparing the dataframe](#source-dataframe)). |
| `graph:link` + `graph:create` | **Link to Graph Window** on the Session chip (see [Running and watching the run](#source-run)). |
| `evidence:create` | **Save this run first?** when you close a window with a finished run (see [Closing the window](#closing)). |

### Which paths your account is offered {#paths}

Every path ends with a run, so a path is offered only when your account holds everything it needs:

| Path | What your account needs |
| --- | --- |
| **Live / streaming data** (message broker) | `source:connect`, `analysis:run` and `batch:upload` |
| **Upload file** or **Message broker** (batch) | `source:connect`, `analysis:run` and `batch:upload` |
| **Storage** or **Elasticsearch** (batch) | the same, and `batch:query` |

An account without `batch:upload` is offered no path at all, so it has no **Source** button. A view-only account has no **Source** button either. Your administrator sets these rights (see [Users and access](#users)). The Service checks each right again itself.

## Opening a window {#opening}

To open a Source window:

1. Choose **Source** in the launcher.
2. The button waits while the Service opens a new analysis session for the window.
3. The window opens on its first page, **Analysis Source**.

You can have up to 3 Source windows open at a time. When 3 are open, the launcher brings the most recent one to the front instead and says **Source window limit reached**: "You can have up to 3 Source windows open at a time. Close one to open another."

When the window cannot be opened, the launcher says why:

| Message | Why | What to do |
| --- | --- | --- |
| "Session is not ready yet." | Linkx has not finished starting your session. | Wait a moment and try again. |
| "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." | The Service refused. | Refresh the page. If it stays, ask your administrator. |
| "Source window could not be initialized." (or the Service's own reason) | The Service could not open a session. | Try again later. |
| "That window number is still in use on the Service. Try again." | The Service is still releasing an earlier window. Linkx has already tried 5 times on its own. | Try again in a moment. |
| **Analysis session limit reached** | All 3 analysis sessions are in use (see below). | Free a session, then try again. |

## Sessions and window numbers {#sessions}

Each Source window is its own *analysis session* on the Service. The Service gives every new window a number, and the window is named after it, for example **Source 1_700100**.

You can have up to 3 analysis sessions at once. They are shared between:

- open Source windows;
- runs kept going in the background after their Source window was closed;
- quick analyses and STR alert analyses that are running;
- finished background runs whose session is kept for their graph.

The **Analysis sessions** meter at the foot of the side panel shows how many are in use, for example **Analysis sessions 2 of 3**.

When all 3 are taken, the launcher does not open another Source window. It says **Analysis session limit reached**: "All 3 analysis sessions are in use (…). Wait for a task to finish, stop or release one in the Tasks window, or close a Source window." The part in brackets says what holds them, and "or release" is there only when a finished run keeps a session. The Tasks window opens by itself, so you can stop or release a task there (see [Tasks](#tasks)).

## The header {#header}

| Part | What it shows |
| --- | --- |
| Title | **Analysis Source**. On the first page, with the tag **Setup** and "Choose how data enters this workspace. You can change settings later." |
| Subtitle (later pages) | The step and what it asks for, for example "Storage · Connect table or path". |
| Tags (later pages) | **Batch input** or **Real-time input**, and **Step N of 3**. |
| **Session** chip | The window's ID, the number the Service gave it. It reads **Pending** while the Service is still opening the session. |
| **Copy window ID** | Copies the ID, for instance to link a Graph window to this window by hand. |
| **Link to Graph Window** | The link icon on the chip. It opens a Graph window that follows this window's run (see [Running and watching the run](#source-run)). |
| **Help** (?) | Opens Help at this chapter. |

**Copy window ID** is greyed while the chip reads **Pending**: "No window ID yet: the Service is still opening this window's session." After a copy, a notice says **Session copied**: "The source session id was copied to the clipboard." If the browser does not allow it, the notice is **Copy failed**: "The session id could not be copied from this browser context."

## The steps panel {#steps-panel}

From the second page on, the side panel on the right lists the steps of your path. Its head shows the domain and the mode (for example "Retail · Batch"), the input, and a ring that closes step by step, with **Step N of 3**.

| Step | Name in the panel | What it asks for |
| --- | --- | --- |
| 1 | **Upload**, **Storage**, **Broker**, **Search** or **Connect**, after your input | "Select source files", "Connect table or path", "Connect message source", "Find source files" or "Connect broker or API" |
| 2 | **Dataframe** | "Prepare columns and action" |
| 3 | **Stream** | "Run ingestion" |

- A done step has a tick. Click it to go back to it.
- A step you can reach is clickable, also a later one: **Dataframe** once a dataframe is made, **Stream** once the run's action is complete or a run has finished.
- A step you cannot reach yet has a lock. Point to it to read why: "Make the dataframe first: press Continue on the first step.", "Choose what the run does on the Dataframe step first." or, while a run is going, "Not available while the run is going."

The foot of the panel says what comes next (**Next**, or **Last step** on the stream page) and shows the **Analysis sessions** meter.

## Step 1: choose the mode and input {#start}

A new window opens on **Analysis Source**. The path at the top draws your choice: the source, how the data arrives (**In batches** or **Live**) and the analysis. Its dots move only when background animations are on in **Settings ▸ Preferences**.

- **Input mode** ("How your data will arrive"): **Batch / historical data** ("Import, search, or load data in batches.") reads data that already exists and makes one dataframe of it. **Live / streaming data** ("Ingest events as they happen.") takes events from a message broker as they happen.
- **Connection** ("Where your data is"): where the data comes from. With live data, only **Message broker** can be chosen ("Live data comes through a message broker"); the other tiles are greyed.

![Live data chosen](images/source-modes.png "With Live / streaming data, the message broker is the only connection")

| Connection | Its note | What it reads |
| --- | --- | --- |
| **Upload file** | "Upload local files" | Files from your computer: CSV, JSON, Parquet or XLSX. |
| **Storage** | "HDFS · Apache Hive · ClickHouse" | Files in the organisation's storage (HDFS), or tables in its ClickHouse database. Apache Hive is shown but not yet available. |
| **Message broker** | "Apache Kafka · REST API" | An Apache Kafka topic or a REST API. |
| **Elasticsearch** | "Hybrid search (Elasticsearch + Hive)" | A hybrid search across Elasticsearch and Apache Hive. |
| **Cloud dataset** | "Coming soon" | It cannot be chosen. |

A connection your account cannot use is not shown. Point to **Learn more about data input options** at the foot of the page for a short reminder of what batch and live mean.

### When the window is already connected {#start-connected}

When you come back to this page with **Back**, it opens on the input you are using, so **Continue** without changes keeps your connection.

- Choosing another kind of input and pressing **Continue** closes the previous connection. A notice says **Storage disconnected**, **ClickHouse disconnected** or **Broker disconnected**: "The previous connection was closed because a different input type was selected." If the Service could not close it, the notice is **Storage disconnect failed** (or **ClickHouse** or **Broker**): "The previous connection could not be closed on the Service: …".
- An account without `source:disconnect` cannot close a connection, so the inputs that would need it are greyed: "Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input."

### Open configuration {#open-configuration}

**Open configuration** ("Optional. Saved settings prefill the connection fields.") opens the Configuration window, titled **Source defaults**, so you can read the saved settings. It shows only to accounts that can open Configuration (`config:read`). Saved settings fill in the connection fields for you (see [Configuration](#configuration)).

### The side panel: what you still need {#needs}

The panel on the right, **What you need**, shows what the chosen connection needs and what of it is already saved in the session configuration. Its head names the domain and the connection and says **N to fill in next**, or **All set to continue**. A ring closes as more is saved.

| Connection | Rows |
| --- | --- |
| **Storage** | **Address** ("Default saved" or "Enter it next"; the address itself is never shown), **Path**, **Database**, **Tables** (how many are saved; for information), **Graph tool** |
| **Message broker** | **Address**, **Topic**, **Graph tool** |
| **Elasticsearch** | **Address**, **Fuzzy search** (how many columns, or "All columns"), **Strict search** (how many columns, or "Not set up"), **Graph tool** |
| **Upload file** | **Files** ("CSV, JSON, PARQUET, XLSX"), **Limit** ("25 files, 50 MB in all"), **Graph tool** |

- A tick means the value is saved. Rows marked for information (Tables, the search columns, the upload rows) have no tick and are not counted.
- **Graph tool** shows the tool and its database, for example "neo4j · cases".
- The Storage rows describe the HDFS storage, also when you will read ClickHouse tables. The Message broker rows describe the Kafka address and topic, also for a REST API.
- If auto fill is off in the configuration, the panel says "Auto fill is off, so saved values are not filled in for you."
- When something is missing, **Save in Configuration** opens the Configuration window on **Connections**, or on **Tools** when only the graph tool is missing. It shows only to accounts that can save the configuration (`config:read`, `config:write` and `users:manage`). Other accounts ask an administrator.
- The foot of the panel says what the next page asks for (**Next** "Connect table or path", for example) and shows the **Analysis sessions** meter.

### To start

1. Choose **Batch / historical data** or **Live / streaming data**.
2. Choose the connection.
3. Check the side panel. If something is missing and you may, press **Save in Configuration** and set it there.
4. Press **Continue**. There is no **Back** on this page.

**Continue** is greyed when no input your account can use is chosen: "No input your account can use is chosen. Choose another input."

## The steps {#steps}

After **Continue**, the window takes you through the three steps of your path:

1. Get the data in on the page of your input: see [Getting the data in](#source-input).
2. Prepare the dataframe: see [Preparing the dataframe](#source-dataframe).
3. Run it and follow it on the stream page: see [Running and watching the run](#source-run).

The footer of each page holds **Back** and the main button (**Continue**, then **Analyze**, **Map network** or **Store data**). When the main button is greyed, point to it to read why, for example "To continue: Select at least one file".

## The busy screen and Cancel {#busy}

While the window waits for the Service, a busy screen covers it with the Linkx mark and what is going on, for example:

- "Uploading files…", "Connecting tool…", "Creating dataframe…";
- "Searching storage…", "Searching Elasticsearch…";
- "Connecting...", "Disconnecting...";
- "Switching domain to …", "Domain changed to …: reconnecting the storage…";
- "Starting stream…".

The main button shows the same words. The rest of the window cannot be used until the action ends.

To cancel, press [[Esc]] or click **Esc or click here to cancel** on the busy screen. [[Esc]] acts only on the window in front.

Cancelling:

- stops the request in the browser;
- asks the Service to stop a search or a dataframe that is waiting in its queue;
- puts the window back as it was before: a connection being made goes back to not connected, one being closed stays connected, and a dataframe being made is dropped (the window goes back to the first step).

A notice says **Cancelled**: "The running action was stopped." If a domain change was reconnecting the storage, the page then says "Disconnected: the domain changed. Connect again to use the new domain." What cancelling a run's start does is in [Running and watching the run](#source-run).

## Changing the domain or configuration {#domain-and-configuration}

The session works under one domain at a time. It can be switched in **Configuration ▸ System** (see [Configuration](#configuration)) or on the Storage page of a Source window (see [Getting the data in](#source-input)). Switching it in a Source window needs `config:read` and `analysis:run`, or `config:write`; without them the choice is not offered ("You need config:write to switch the domain.").

- After a switch, a notice says **Domain switched**: "The session now uses the … domain. Storage path and defaults were updated." If it fails, the notice is **Domain switch failed**, with the Service's reason, "Could not switch to …." or "Failed to switch the domain. Please try again."
- **A connected window reconnects.** When the domain changes while a window is connected, holds no dataframe and nothing of it is waiting on the Service, the window closes the connection and connects again with the new domain's settings. It does so when it is the window on top: a window behind others, or minimized, keeps its connection until you bring it forward. The busy screen reads "Domain changed to …: reconnecting the storage…". Search results are cleared. Then a notice says **Reconnected to …** ("The session domain changed, so the storage connection was re-established with the … endpoints (…). Previous search results were cleared."), or **Disconnected after domain change** ("The session moved to the … domain and the storage could not reconnect (…). Review the values and connect again.").
- **Saved settings follow.** When the configuration is saved or reset, fields that still hold the old saved values take the new ones. Values you typed yourself are kept, and so is a live connection.
- **A dataframe belongs to its domain.** If the session's domain changes after the dataframe was made, the dataframe page says "This dataframe was made under …; the session is on …. Switch back to analyse it, or go back and create it again." The run button is greyed with the same words.
- **A dataframe belongs to its column mapping.** If the column mapping in the configuration changed since the dataframe was made, the run button is greyed: "The column mapping has changed since this dataframe was made. Go back and create it again to use the new one."
- **A run already sent keeps its settings.** A change applies to the next run. The run's log says "Domain changed to …. This run keeps the configuration it was sent with; the change applies to the next one." Changes wait while a search, a dataframe or a run of the window is out, and apply once it is done.

## Closing the window {#closing}

What closing a Source window does depends on its run.

**With a run going**, Linkx asks **Analysis still running**:

![Closing during a run](images/source-close.png "Keep the run as a background task, or stop it")

- **Keep running in background** closes the window and keeps the run as a task. Follow it in [Tasks](#tasks). Its log notes "Source window closed: the stream keeps running in the background." When it completes, a notice says "… completed" with **View task**: it keeps its analysis session until you save it with its graph or press **Release session** in Tasks. A background run that fails or stops says so too ("… failed", "… stopped").
- **Stop analysis** stops the run and closes the window. The task ends as terminated, "Stopped when its Source window was closed."
- **✕** ("Keep the window open"), [[Esc]] or a click outside keeps the window open.

**With a finished run that is not saved as evidence**, and an account that may save evidence (`evidence:create`), Linkx asks **Save this run first?**: once the window is closed, the run's graph can no longer be shown or saved. The task itself stays in Tasks.

- **Save as evidence** opens the evidence form. Once saved, a notice says **Saved as evidence** and the window closes. If the graph could not be kept, the notice is **Saved without its graph** and the window stays open, so the graph can still be looked at.
- **Close without saving** closes the window.
- **Cancel**, **✕**, [[Esc]] or a click outside keeps the window open.

**An account without `evidence:create`** cannot save the graph. If the Service keeps the run's graph (for 24 hours), the window closes without a question, and **Show graph** in [Tasks](#tasks) still opens it. If it does not, and your account may open graphs, Linkx asks **Close and lose this run’s graph?**: "The Service has not said it keeps the graph of … in …, and your account cannot save it as evidence. Once the window is closed, the graph is lost unless the Service kept it. The task itself stays in Tasks." Press **Close anyway** to close it, or **Cancel** (or [[Esc]], **✕**, a click outside) to keep the window open.

**With no run going and nothing to save**, the window closes and its session is closed on the Service at once. If the Service does not confirm, a notice says **Session not closed**: "The Service did not confirm closing the session of …. It may still count as an analysis session in use." Check the **Analysis sessions** meter; if a session stays taken, see [Tasks](#tasks).

When a window closes without keeping its run going, Graph windows linked to it are unlinked and emptied, with the notice **Graph unlinked** (see [The Graph window](#graph)). To close every window at once, see [Keyboard shortcuts](#shortcuts).

## Reload and restore {#reload}

**Reloading the page** keeps your Source windows on the Service. A run without a seat ends about 2 minutes after your last browser is gone, so reload quickly (see [Tasks](#tasks)).

When Linkx offers your last workspace and you restore it, each Source window comes back attached to the same session, with what the Service still holds for it: the source and tool connections and the dataframe. When a dataframe came back, it opens on the dataframe step. Its connections read "Kept on the Service through the reload."

- A notice **Source windows kept** says what came back, for example "(source connected, dataframe ready, Neo4j connected, its run followed again)".
- **A run still going** is taken up by its window: it opens on the run step, follows the run's live log from where it is now, and offers **Terminate**. The log starts with *Back after the reload: following the run that is going on the Service.* The run's task in Tasks is the same task as before. The window's log shows lines from the reload on; **Download log** saves the whole log from its first line.
- If the Service no longer holds a window, it opens as a new window with its setup only, and the notice **Source window data gone** says so: connect and build the dataframe again.
- If the Service refuses to reattach a window for another reason, it also opens as a new window with its setup only, and the notice **Source window not reattached** says so, with the Service's reason: "The Service did not reattach … (*reason*): opened as new windows with their setup. Connect and build the dataframe again."
- A window that could not come back is listed in **Workspace restored in part**, for example "a Source window (all analysis sessions are in use)".

Files you staged and passwords you typed never come back. After the restore offer is answered, Source windows that no page shows any more are closed on the Service. See [Windows](#windows).

## What each account sees {#account-views}

| Account | What changes in the Source window |
| --- | --- |
| Without `source:create` | No **Source** button. A restored workspace leaves the window out ("a window you have no permission for"). |
| Without `source:connect`, `analysis:run` or `batch:upload` | No path can be finished, so no **Source** button. |
| Without `batch:upload` | No **Upload file**. |
| Without `source:disconnect` | No **Disconnect** or **Disconnect tool**. Once connected, the window keeps its connection: other inputs, the storage target, the HDFS or ClickHouse choice and the broker type are greyed with the reason. Open a new Source window to use another one. |
| Without `config:read` | No **Open configuration** (first page and dataframe step). No **required** marks in **Map columns**. |
| Without `config:write` + `users:manage` | No **Save in Configuration**. |
| Without the right to switch domains | No domain choice on the Storage page. |
| Without `mapping:override` | No **Map columns**. |
| Without `graph:link` or `graph:create` | No **Link to Graph Window**. |
| Without `evidence:create` | Closing a window with a finished run does not offer to save it. |
| View-only | No Source window at all. |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Source windows open at once | 3 |
| Analysis sessions at once | 3 (Source windows, background runs, quick and STR alert analyses, kept sessions) |
| Runs per window at a time | 1 |
| Upload | 25 files, 50 MB in all (by default; the side panel shows your organisation's values) |
| Upload file types | CSV, JSON, Parquet, XLSX |
| Search results per page | 50 |
| Search keyword | 500 characters |
| Relationship label | 80 characters: A–Z, 0–9 and _, starting with a letter |
| Filter | 20 conditions; 200 characters a value; 50 values and 12,000 characters a list |
| Map columns | 50 columns; names of up to 128 characters |
| Log kept in the window | the newest 5,000 lines; the last 2,000 are shown |
| Opening a window when its number is still in use | 5 automatic tries |

See also [Reference: limits and privileges](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| No **Source** button in the launcher | Your account lacks one of `source:create`, `source:connect`, `analysis:run` or `batch:upload`, or is view-only. | Ask your administrator. |
| **Analysis session limit reached**, and Tasks opens | Source windows, background runs, quick or alert analyses or kept sessions hold all 3. | Close a Source window, or stop or release a task in Tasks. |
| **Source window limit reached** | 3 Source windows are open. | Close one. |
| "Session is not ready yet." | Your session has not finished starting. | Wait a moment and try again. |
| **Copy window ID** greyed | The chip reads **Pending**. | Wait until the window ID shows. |
| **Continue** greyed on the first page | No input your account can use is chosen. | Choose another input. |
| Other inputs greyed: "Your account cannot disconnect, so this window keeps its current connection." | Your account may not close a connection. | Open a new Source window for another input. |
| No **Open configuration** or **Save in Configuration** | Your account may not open, or may not save, the configuration. | Ask an administrator to save what is missing. |
| A step is locked in the steps panel | The step before is not done, or a run is going. | Point to the lock to read what to do. |
| The main button is greyed with "To continue: …" | Something the step needs is missing, for example "Select a rule to apply". | Do what it names. |
| "Your account cannot prepare dataframes." / "Your account cannot run analyses." | Your account lacks `batch:upload` or `analysis:run`. | Ask your administrator. |
| "This dataframe was made under …" | The session's domain changed after the dataframe was made. | Switch back, or go back and make it again. |
| "The column mapping has changed since this dataframe was made." | The configuration's mapping changed. | Go back and create the dataframe again. |
| **Disconnected after domain change** | The domain changed and the connection could not be made again with the new settings. | Check the values and press **Connect**. |
| **Cancelled** | You pressed [[Esc]] or clicked the busy screen. | Start the action again when you are ready. |
| "Source session is not ready yet." | The window has no window ID yet. | Wait until the Session chip shows it. |
| **Permission denied**: "You need … to …" | Your account lacks the right for that action. | Ask your administrator. |
| **Session not closed** | The Service did not confirm closing a window's session. | Check the sessions meter; if a session stays taken, try again later or ask your administrator. |
| **Source window data gone** after a restore | The Service no longer held the window. | Connect and build the dataframe again. |
| **Source window not reattached** after a restore | The Service refused to reattach the window; the notice gives its reason. | Connect and build the dataframe again. |
| The restored window shows no running log | The run ended while the page was reloading, or the Service did not say it was going. | Check the run in Tasks. |

For the messages of each step, see [Getting the data in](#source-input), [Preparing the dataframe](#source-dataframe) and [Running and watching the run](#source-run). For every Source message, see [Messages and what to do](#messages/source-messages).

## Keys {#keys}

| Keys | What they do |
| --- | --- |
| [[Esc]] | Cancels the action on the busy screen (window in front only), and closes a dialog or popup |
| [[Enter]] | Runs the search in a search field |

See [Keyboard shortcuts](#shortcuts/source-keys) for every Source key.

## Related {#related}

- [Getting the data in](#source-input)
- [Preparing the dataframe](#source-dataframe)
- [Running and watching the run](#source-run)
- [Quick analysis](#quick-analysis): a short run without a Source window.
- [Tasks](#tasks): following runs, seats and sessions.
- [The Graph window](#graph): the run's graph.
- [Configuration](#configuration): the saved connections, domain and rules.
- [Windows](#windows): restoring your workspace after a reload.
- [Messages and what to do](#messages)
- [Reference: limits and privileges](#reference)
