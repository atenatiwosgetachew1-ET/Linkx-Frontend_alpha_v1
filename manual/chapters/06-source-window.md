---
id: source-window
title: The Source window
part: Analysts
order: 10
summary: Reading data in, preparing it as a dataframe, and running a Store, Mapping or Link Analysis run on it.
windows: window/source
requires: source:create
---

The Source window is where a full analysis is built. It takes you from your data to a finished run in three steps: where the data is, how it is prepared as a *dataframe*, and the run itself. Use it whenever the [quick analysis panel](#quick-analysis) is too small for the job: more files, a larger file, a search of the storage, a column mapping or filter of your own, or a run that is not Link Analysis.

## Who can use it

The **Source** button appears in the launcher only for an account that may open a Source window and can take at least one input all the way to a run. Inside the window, each input is offered only when your account can use it from start to finish:

| Input | What your account needs |
| --- | --- |
| Every input | to connect a source and to run an analysis |
| Upload file, Storage, Message broker, Elasticsearch (batch) | also to query batch data |
| Upload file | also to upload files |
| Live / streaming data | to connect a source and to run an analysis |

An input your account cannot use is not shown. A view-only account has no Source button at all. Your administrator sets these rights (see [Users and access](#users)).

## Sessions and window numbers

Each Source window is its own *analysis session* on the Service. The Service gives every new window a number, and the window is named after it, for example **Source 1_700100**. The **Session** chip at the top of the window shows the same number; **Copy window ID** next to it copies it, for instance to link a Graph window to this window (see [The Graph window](#graph)).

You can have up to 3 analysis sessions at once. They are shared between:

- open Source windows;
- runs kept going in the background after their Source window was closed;
- quick analyses that are running;
- finished background runs whose session is kept for their graph.

The **Analysis sessions** meter in the window's side panel shows how many are in use. When all 3 are taken, the launcher does not open another Source window and says so: *All 3 analysis sessions are in use…*, followed by what holds them. Wait for a task to finish, stop or release one in [Tasks](#tasks), or close a Source window.

## Step 1: choose how the data arrives

![A new Source window](images/source-start.png "Choose the input mode and where your data is; the side panel shows what is already saved")

A new window opens on **Analysis Source**. The path at the top draws your choice: the source, how the data arrives, and the analysis.

- **Input mode:** **Batch / historical data** reads data that already exists and makes one dataframe of it. **Live / streaming data** takes events from a message broker as they happen.
- **Connection:** where the data is. With live data, only **Message broker** can be chosen.
- **Open configuration** opens the session configuration. It is optional: saved settings fill in the connection fields for you.

![Live data chosen](images/source-modes.png "With Live / streaming data, the message broker is the only connection")

| Connection | What it reads |
| --- | --- |
| **Upload file** | Files from your computer: CSV, JSON, Parquet or XLSX. |
| **Storage** | Files in the organisation's storage (HDFS), or tables in its ClickHouse database. Apache Hive is shown but not yet available. |
| **Message broker** | An Apache Kafka topic or a REST API. |
| **Elasticsearch** | A hybrid search across Elasticsearch and Apache Hive. |
| **Cloud dataset** | Marked **Coming soon**; it cannot be chosen. |

The side panel on the right shows what the chosen connection needs and what of it is already saved in the session configuration: for storage, the address, path, database and tables; for the broker, the address and topic; for every input, the graph tool. A tick means it is saved. When something is missing, the panel says how many are left and offers **Save in Configuration**. If auto fill is off in the configuration, the panel says that saved values are not filled in for you.

To start:

1. Choose **Batch / historical data** or **Live / streaming data**.
2. Choose the connection.
3. Check the side panel. If something is missing, press **Save in Configuration** and set it there (see [Configuration](#configuration)).
4. Press **Continue**.

## Step 2: get the data

The second page depends on the connection. The steps of your path are listed in the side panel; a done step has a tick and a step you cannot reach yet has a lock. You can click an earlier step to go back to it.

### Upload file

![Files staged for upload](images/source-upload.png "One file staged; the list shows its type, size and date")

1. Drop the files on **File upload**, or click it to browse.
2. Check the list: each file shows its type, size and last-modified date. **Drop this file** removes one; **Drop all staged files** (the bin) removes them all.
3. Press **Continue**. The files are uploaded to this session, the graph tool is connected and the dataframe is made.

The files are only *staged* until you press **Continue**; nothing leaves your computer before. By default you can stage up to 25 files, up to 50 MB each and 50 MB in all; the side panel of the first page shows the limits set for your organisation.

### Storage

![Searching the storage](images/source-storage.png "Search, tick the files, then Continue")

The window connects to the configured storage on its own, with its connection form folded away. Then:

1. Type a keyword in **Search files by keyword**. If you like, pick a date: only files from that day are listed.
2. Press [[Enter]] or the search button.
3. Tick the files you want. Results come 50 at a time; **Load more** brings the next ones. The counter shows how many files are selected, and **Discard selection** clears them.
4. Press **Continue**.

The table lists each file's **File name**, **Last modified Date** and **Size**. To connect somewhere else, open the connection form with the chevron in the header:

| Field | What it does |
| --- | --- |
| **Use Default** | On: connects to the configured storage. The address and port are never shown. Untick it to type your own. |
| **Storage address** | The HDFS host, when **Use Default** is off. |
| **RPC/Web port** | Digits only, 1 to 65535. Give the port here or in the address, not in both. |
| **Domain / path** | The domain whose storage path is searched. Switching it switches the session's domain. It can be changed only with **Use Default** off, while disconnected, and if your account may switch domains. |
| **Connect** / **Disconnect** | Opens or closes the connection. Disconnect before you change the fields. |

#### ClickHouse tables

The Storage page reads either HDFS files or ClickHouse tables, one at a time. The choice is in the page's header: **HDFS** or **ClickHouse**. From the dataframe on, a run on ClickHouse tables works exactly like one on files.

![Searching ClickHouse](images/source-storage-clickhouse.png "ClickHouse chosen: connected, every table listed, two ticked")

To read ClickHouse tables:

1. In the header, choose **ClickHouse**. If HDFS was connected, its connection closes, and its search results and ticked files are cleared. The connection form opens.
2. Type the **ClickHouse address**. Addresses your organisation has set up are offered as you type. Give an **HTTP port** only if it is not the usual one (8123 when empty).
3. Press **Connect**. No login is asked: the Service reads ClickHouse with its own read-only account.
4. If you like, type part of a table's name in **Search tables by name**, and pick a date. An empty search lists every table you may read.
5. Press [[Enter]] or the search button, tick the tables you want, and press **Continue**.

| Column | What it shows |
| --- | --- |
| **Table** | The table, as `database.table` |
| **Rows** | Its row count. With a date: only the rows of that day. **—** when the Service cannot count it (views, for example) |
| **Last written** | When the table last changed. **—** when unknown |
| **Size** | Its size on disk |

With a date, only tables holding rows of that day are listed, and only those rows go into the dataframe; without one, whole tables are read, up to your domain's row limit for each. The tables you tick belong to the date they were found with: a search on another date clears them.

ClickHouse is never connected for you when you open the page; press **Connect** each time. The **Domain** field chooses the domain whose date column keeps tables to the day.

> **Note:** If one ticked table cannot be read, no dataframe is made. The message names the table and says why, for example that it has no date column to keep it to the day. Untick it and press **Continue** again.

### Message broker

![The message broker page](images/source-broker.png "Apache Kafka or REST API; Use Default connects to the configured broker")

The window connects to the configured broker on its own. Choose **Apache Kafka** or **REST API** in the header. In the connection form, **Use Default** connects to the configured broker; untick it to type a **Kafka broker address** (for example `host:9092`) and a **Kafka topic**, or a **REST API address**. Press **Connect**, then **Continue**. The same page is the first step of a live run.

### Elasticsearch

![An Elasticsearch search](images/source-elastic.png "Strict or fuzzy search, an optional date range, then tick the results")

1. Open the connection form and choose the **Search mode**: **Strict** matches an exact value in one column; **Fuzzy** matches loosely in one column or in all of them.
2. Pick the column. A strict search needs one (**Select strict column**); a fuzzy search can use **All columns (auto)**. The columns come from your domain's configuration.
3. Type the keyword. If you like, set a record date range with a start date and an end date (either may be left empty).
4. Press [[Enter]], tick the results you want, and press **Continue**.

Each result shows its **Result** name, the **Column** it matched and its **Rows**.

### When the graph tool does not connect

On every input, the graph tool (Neo4j) is connected for you on **Continue**, with the saved login. If that fails, the **Tool integration · Neo4j** panel appears so you can correct it:

| Field | What it does |
| --- | --- |
| **URL** | The tool's address, for example `neo4j://host:7687`. |
| **Username** | The login name. |
| **Password** | Leave it empty to use the saved password. A typed password is kept only in this window, never stored. |
| **Database** | The database name. |
| **Connect tool** | Connects with these values. |

## Step 3: prepare the dataframe

Linkx reads the data into a *dataframe* and shows what it found under **Actions and Dataframe information**. A notice, **Dataframe created**, gives the rows and columns.

![The dataframe step](images/source-dataframe.png "What was read, and the action to take")

| Item | What it means |
| --- | --- |
| **Dataframe ready** | The dataframe is made; the pill names its storage or source. |
| **Source mode** | **Batch input** or **Real-time input**. |
| **Total rows** | Rows read. A live dataframe reads **Live**. |
| **Total columns** | Columns read. |
| **Tool** | The graph tool the run will write to. |
| **Fields this data does not have** | Fields your domain's rules read that are not in the data. Rules that need them may not run. Use **Map columns** to fill them. |
| **Own column mapping** | Shown when you mapped columns for this dataframe. Everything made from it says so. |

### Choose the action

| Action | What it does | Use it when | You must set |
| --- | --- | --- | --- |
| **Store data** | Stores the dataframe in the graph tool, without relationships. | The data only needs to be kept for later analysis. | Nothing more. |
| **Source / Target Mapping** | Links a source column to a target column under a relationship label. | You know which two columns form a link, for example sender and receiver account. | **Source column**, **Target column** (two different columns) and, optionally, **Relationship label**. |
| **Link Analysis** | Applies one of your organisation's rules, so what the rule flags becomes links in the graph. | You want flags and a verdict. | **Rule to apply**. |

A button that is greyed out is not offered for this dataframe. The **Relationship label** takes capital letters, digits and underscores, starts with a letter and is at most 80 characters; left empty, it uses the configured label (shown in grey), or `HAS_RELATIONSHIP`. The **Rule to apply** starts on the session's active rule when the data offers it.

With **Link Analysis**, two shortcuts sit below the rule: **Open configuration** for a last check of the saved settings, and **Rules library** to browse, create or edit rules (see [Libraries](#libraries)).

### Map columns

![Map columns](images/source-mapping.png "Say which column holds a field the data does not have, for this dataframe only")

**Map columns** gives this one dataframe a column mapping of its own, for data whose columns are named differently. It is offered for batch data, while no run of the dataframe is going, and only if your account may map columns.

1. Press **Map columns**.
2. For each field the data does not have, choose the column that holds it, or leave **Not mapped**. Fields the domain requires are marked **required** and listed first.
3. Press **Make it again**. The dataframe is made again with the mapping, and its filter is cleared.

Rules: a column can fill one field only; at most 50 columns can be mapped; a mapping may only fill a field that is missing, never replace one the data has. The shared configuration is not changed.

### Filter

![The Filter popup](images/source-filter.png "Rows tab: keep or remove rows by their values, then Count rows")

**Filter** keeps only the data you need. The Service applies the filter when the run starts; your source data is not changed. The button shows how many filters are applied.

The popup has three tabs:

| Tab | What you can do |
| --- | --- |
| **Columns** | Untick a column to strip it: it is not ingested or analysed. **Find among … columns** narrows the list; **Keep all** and **Strip all** act on the columns listed. A column the chosen action uses is marked **In use** and cannot be stripped. |
| **Rows** | Choose **Remove rows that match** or **Keep only rows that match**, and **all conditions** or **any condition**. **Add condition** adds a line: a column, an operator and a value. |
| **Clean-up** | **Trim spaces around values**, **Remove duplicate rows**, and **Remove rows with an empty value in** chosen columns. |

The operators are **is**, **is not**, **contains**, **does not contain**, **starts with**, **ends with**, **is one of**, **is none of**, **>**, **≥**, **<**, **≤**, **is between**, **is empty** and **is not empty**. Text compares without regard to case. The comparisons and **is between** take numbers or dates written `YYYY-MM-DD`.

Limits: up to 20 conditions; a value of up to 200 characters; a list (**is one of**, **is none of**) of up to 50 values, separated by commas, with a value that holds a comma put in quotes. You can paste a column from a spreadsheet into a list: each line becomes one value. At least one column must be kept.

Below the tabs, the summary says what will be ingested: the columns kept, the rows, and the filter in plain words. **Count rows** asks the Service how many rows the filter keeps. **Clear all** removes every filter; **Apply filter** applies it.

> **Note:** A filter belongs to its dataframe. A new dataframe starts unfiltered.

## Step 4: run it

Press the run button in the footer. It is named after the action: **Analyze** for Link Analysis, **Map network** for Source / Target Mapping, and **Store data** for Store data. The window moves to the stream page and the run becomes a task in [Tasks](#tasks).

![A running analysis](images/source-stream.png "The live log; Terminate stops the run, Show task opens it in Tasks")

The log starts with what was asked: the session, the input, the action, the rule and any filter. The Service's lines follow as the run goes. The heading reads **Live streaming...** while data is being ingested and **Cold streaming** once ingestion has completed. The dot beside it follows the state: red while queued or ingesting (beating while live), green once completed, grey once terminated, and dark red if the stream could not start. **Log** downloads the log as a text file.

| Footer | What it does |
| --- | --- |
| **Terminate** | Stops the run on the Service. Shown while the run is queued or going. |
| **Show task** | Opens the run in Tasks, with its verdict, flags and log. It takes the place of the run button once a run exists. |
| **Back** | Returns to the dataframe to change something and run it again. Shown whenever no run is going. |
| **Restart** | Runs a terminated stream again, on the same dataframe with the same action, rule and filter, without going back. Shown only after a stream was terminated. It waits, and says why, when the dataframe is no longer valid or was made under another domain. |

While a run is going, only the stream page can be reached. A live run needs the graph tool connected before it starts.

### Keep running while I'm away

Below the log, **Keep running while I'm away** asks the Service to let a batch run go on without you. See [Tasks](#tasks) for how seats work. Without one, a run stops about 2 minutes after your last browser is gone.

> **Note:** Every run records the settings it was made with: the domain, the rule and any column mapping or filter of your own. Its evidence and exports carry them.

## Watching the graph as it is built

While the run is going, press **Link to Graph Window** (the link icon on the **Session** chip, beside **Copy window ID**). A Graph window opens linked to the run, or the one already showing it comes to the front. The button waits until the run has started on the Service and a moment more (about 1.5 seconds), so the link always finds the stream; its tooltip says **Starting… the graph can be linked in a moment** until then. You can also open a Graph window, type this window's ID in its **Link** box and press **Link**, or press **Show task** and then **Show graph**. See [The Graph window](#graph).

## Closing and reloading

**Closing a Source window** with a run going asks **Analysis still running**:

![Closing during a run](images/source-close.png "Keep the run as a background task, or stop it")

- **Keep running in background** closes the window and keeps the run as a task. Follow it in Tasks. When it completes, it keeps its analysis session until you save it with its graph or press **Release session**.
- **Stop analysis** stops the run and closes the window.
- **✕**, [[Esc]] or a click outside keeps the window open.

Closing a window with no run going closes its session at once.

**Reloading the page** keeps your Source windows on the Service. When Linkx offers your last workspace and you restore it, each Source window comes back attached to the same session, with what the Service still holds for it: the source and tool connections and the dataframe. A note tells you what came back, and if a run is still going, to follow it in Tasks. If the Service no longer holds a window, it opens new with its setup only, and you connect and build the dataframe again. Files you staged and passwords you typed never come back. See [Windows](#windows).

## Changing the domain or configuration

A dataframe belongs to the domain it was made under. If the session's domain changes, the dataframe page says *This dataframe was made under …* and you switch back or make the dataframe again. If the column mapping in the configuration changed since the dataframe was made, the page asks you to make it again. A run already sent keeps the settings it was sent with; a change applies to the next one.

## Limits

| Limit | Value |
| --- | --- |
| Analysis sessions at once | 3 (Source windows, background runs, quick analyses, kept sessions) |
| Source windows open at once | 3 |
| Upload | 25 files, 50 MB each, 50 MB in all (by default) |
| Upload file types | CSV, JSON, Parquet, XLSX |
| Search results per page | 50 |
| Relationship label | 80 characters: A–Z, 0–9 and _, starting with a letter |
| Filter | 20 conditions; 200 characters a value; 50 values a list |
| Map columns | 50 columns |
| Runs per window at a time | 1 |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| *All 3 analysis sessions are in use…* | Source windows, background runs, quick analyses or kept sessions hold all 3. | Close a Source window, or stop or release a task in Tasks. |
| *Only supported files up to 50 MB each can be staged.* | A file is too large or of another type. | Use CSV, JSON, Parquet or XLSX files within the limit. |
| *Select 25 files or fewer.* | Too many files at once. | Stage fewer files. |
| *No default storage address is configured, so the storage was not connected automatically.* | The session configuration has no storage. | Save it in Configuration, or untick **Use Default** and enter one. |
| *A custom storage target is set, so it was not connected automatically.* | **Use Default** is off. | Open the connection form and press **Connect**. |
| *Connection failed. Please check the values and try again.* | The source or tool could not be reached with these values. | Check the address, port or topic; ask your administrator if it persists. |
| *No strict search columns are configured for the … domain* | The domain has no search columns. | Ask for them to be set in Configuration ▸ Connections ▸ Search, or use **Fuzzy**. |
| *The start date must be on or before the end date.* | The date range is reversed. | Swap the dates. |
| *To continue:* … in the footer | Something the step needs is missing, for example *Select a rule to apply*. | Do what it names. |
| *This dataframe was made under …* | The session's domain changed after the dataframe was made. | Switch back, or go back and make it again. |
| *The column mapping has changed since this dataframe was made.* | The configuration's mapping changed. | Go back and create the dataframe again. |
| *Connect Neo4j successfully for session … before starting realtime.* | A live run needs the graph tool. | Connect the tool, then run. |
| *The relationship must start with a letter and use letters, digits or underscores.* | The label is not accepted. | Correct the **Relationship label**. |
| *You need … to …* (**Permission denied**) | Your account lacks the right for that action. | Ask your administrator. |
| *An analysis of this Source window is going. Wait for it, or terminate it first.* | One run per window. | Wait, or press **Terminate**. |
| **Count rows** answers that the Service cannot preview this filter. | The Service gives no preview for it. | Apply the filter anyway; the Service applies it when the run starts, and Tasks shows the rows analysed. |
| **Some sources could not be read** | One or more files or results could not be read. | The dataframe holds the others only. Check the files named, or leave them out. |

## Related

- [Quick analysis](#quick-analysis): a short run without a Source window.
- [Tasks](#tasks): following runs and reading their results.
- [The Graph window](#graph): the run's graph.
- [Configuration](#configuration): the saved connections, domain and rules.
- [Libraries](#libraries): the rules a Link Analysis can apply.
- [Windows](#windows): restoring your workspace after a reload.
