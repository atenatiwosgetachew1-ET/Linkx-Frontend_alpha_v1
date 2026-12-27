---
id: source-input
title: Getting the data in
part: Analysts
order: 10.1
summary: Step 2 of the Source window: uploading files, searching HDFS, ClickHouse or Elasticsearch, connecting a message broker, and the graph tool connection.
requires: source:create
---

Step 2 of the Source window gets your data in. What the page shows depends on the input you chose on the first page: **Upload file**, **Storage**, **Elasticsearch** or **Message broker**. A live run always comes through the message broker. When the data is in, press **Continue**: Linkx connects the graph tool and makes the *dataframe*, which is step 3.

For the window itself, the first page and closing the window, see [The Source window](#source-window). For the dataframe see [Preparing the dataframe](#source-dataframe), and for the run see [Running the analysis](#source-run).

## Who can use it {#who}

Every account that can open a Source window can use this step. Each input is offered only when your account can use it from start to finish (see [The Source window](#source-window)):

- **Upload file** also needs the right to upload files (**batch:upload**).
- **Connect** buttons show only to accounts that may connect a source (**source:connect**).
- **Disconnect** buttons show only to accounts that may disconnect (**source:disconnect**). Without it, a connection stays as it is for the life of the window. See [Switching input or storage](#switching).

## How the page works {#page}

The steps of your path are listed in the side panel. A done step has a tick, and a step you cannot reach yet has a lock. Click an earlier step to go back to it. **Back** in the footer returns to the first page with your choices kept.

**Continue** stays greyed until the page has what it needs. The footer then says what is missing, after "To continue:", and the same list is in the button's tooltip:

| Input | What it can ask for |
| --- | --- |
| **Upload file** | "Stage at least one file" |
| **Storage** | "Connect to the storage", "Select at least one file" |
| **Elasticsearch** | "Connect to the storage", "Select at least one search result" |
| **Message broker** (batch) | "Connect the broker" |
| Live run | "Connect the source" |

A line in the footer says what **Continue** will use, for example "Selected storage files will be used to create the dataframe." or "The connected broker will be used to create the dataframe."

On **Continue**, Linkx does, in order: the upload (for files), the graph tool connection, and the dataframe. If a dataframe for this input is already made, **Continue** moves straight on to it.

### While Linkx works {#busy}

While Linkx connects, searches, uploads or makes the dataframe, a screen covers the window and says what is going on, for example "Uploading files…", "Connecting tool…", "Creating dataframe…" or "Searching storage…". Press [[Esc]] or click **or click here to cancel** to stop it. A **Cancelled** notice says "The running action was stopped."

## Upload file {#upload requires=batch:upload}

![Files staged for upload](images/source-upload.png "One file staged; the list shows its type, size and date")

The page is called **Upload source files**. Files are only *staged* until you press **Continue**: nothing leaves your computer before that.

### To upload files

1. Drop the files on **File upload**, or click it to browse. While you drag files over it, it reads **Release to upload files**.
2. Check the list. Each file shows its type, size and last-modified date. The line above the list gives the count, the total size and the limits, for example "2 files staged" and "38.5 MB total · up to 25 files, 50 MB in all".
3. To take a file away, choose **Drop this file** (×) on its row. To take all of them away, choose **Drop all staged files** (the bin).
4. Press **Continue**. The files are uploaded to this window's session, and "Uploaded to this source session." shows under the list. Then the graph tool is connected and the dataframe is made.

### What can be staged

| File type | Shown as |
| --- | --- |
| CSV | Comma-separated values |
| JSON | JSON structured data |
| Parquet | Parquet columnar dataset |
| XLSX | Excel workbook |

- A new selection replaces the files staged before. It does not add to them. The page says so: "This selection replaced the 3 files staged before." To upload several files, select them all at once.
- **Limits:** by default up to 25 files and 50 MB in all, as CSV, JSON, Parquet or XLSX files. Your organisation may set other limits. The side panel of the first page shows the ones that apply.
- A refused selection is refused whole. The page names each file and why, for example "Not staged: *accounts.txt* (not a supported file type), *transfers.csv* (over 50 MB). Nothing from this selection was staged." Too many files gives "Select 25 files or fewer." and too large a total gives "Total staged upload size must be 50 MB or less."
- File names are cleaned before upload: unsafe characters are removed and a name keeps at most 160 characters.

> **Note:** Staged files live only in this browser tab. After a reload they are gone, and **Continue** says "The staged files are no longer available. Select them again."

If the upload fails, the reason shows under the list and an **Upload failed** notice gives it too.

## Storage {#storage}

![Searching the storage](images/source-storage.png "Search, tick the files, then Continue")

The page is called **Storage source**. It reads either HDFS files or ClickHouse tables, one at a time. Choose in the page's header: **HDFS** or **ClickHouse**. **Apache Hive** is shown greyed: "Apache Hive tables are not available yet". The pill beside the title shows the connection's state.

On HDFS, the window connects to the configured storage on its own, with its connection form folded away (see [Automatic connection](#auto-connect)). Every visit to the page starts with the form folded. Open it with the chevron in the header (**Show connection form**).

### To search HDFS files

1. Type a keyword in **Search files by keyword**. A keyword is needed: the search button stays greyed with "Type a keyword to search the storage files." until you type one.
2. If you like, pick a date: only files from that day are listed.
3. Press [[Enter]] or the search button.
4. Tick the files you want. A click anywhere on a row ticks it. The counter shows how many files are selected, for example "3 selected files". **Discard selection** (×) clears them.
5. Results come 50 at a time. When there are more, **Load more** brings the next ones.
6. Press **Continue**.

| Column | What it shows |
| --- | --- |
| **File name** | The file's name. Point at a row for its full path. |
| **Last modified Date** | When the file last changed. **—** when unknown. |
| **Size** | Its size in KB, MB or GB. **—** when unknown. |

What the table says when it lists nothing:

| Text | When |
| --- | --- |
| "Connect to the storage to search its files." | The storage is not connected. |
| "Type a keyword (and optionally a date) and press Enter to search the files." | Connected, no search yet. |
| "Searching…" | A search is going. |
| "No files matched "*keyword*"" or "No files matched "*keyword*" on *date*" | The search found nothing. |

An account that manages users also gets a **No storage files found** notice after an empty search, saying where the Service looked ("Searched in …") and any error it met.

If the search fails, a **Search failed** notice gives the reason, or "The storage search failed. Please try again."

### The HDFS connection form {#storage-form}

| Field | What it does |
| --- | --- |
| **Use Default** | On: connects to the configured storage. Its address and port are never shown. Untick it to type your own. |
| **Storage address** | The HDFS host, when **Use Default** is off. While **Use Default** is on it is struck through and greyed: "Not used: "Use Default" connects to the configured storage address." |
| **RPC/Web port** | Digits only, 1 to 65535. Give the port here or in the address, not in both. |
| **Domain / path** | The domain whose storage path is searched, written as *Domain* · /*path*. Choosing another one switches the session's domain. See [Changing the domain](#domain). |
| **Connect** / **Disconnect** | Opens or closes the connection. While it works the button reads "Connecting..." or "Disconnecting...". |

The address and port can be changed only while disconnected. While connected they are greyed with "Disconnect to change the storage target." (without **source:disconnect**: "Your account cannot disconnect. Open a new Source window to use another storage target.").

Unticking **Use Default** drops the hidden configured values: the next **Connect** uses only what you type.

On **Connect**, the window checks the values first:

- "Storage address is required." **Use Default** is off and no address is typed.
- "The RPC/Web port must be a number between 1 and 65535."
- "Enter the port either in the address or in the port field, not both."
- "Storage address contains unsupported characters."
- "No default storage address is configured. Untick "Use Default" and enter one."

### ClickHouse tables {#clickhouse}

![Searching ClickHouse](images/source-storage-clickhouse.png "ClickHouse chosen: connected, every table listed, two ticked")

From the dataframe on, a run on ClickHouse tables works exactly like one on files.

To read ClickHouse tables:

1. In the header, choose **ClickHouse**. If HDFS was connected, its tooltip warns "Choosing ClickHouse closes the HDFS connection." The HDFS connection closes, and its search results and ticked files are cleared. The connection form opens.
2. Type the **ClickHouse address**. Addresses your organisation has set up are offered as you type. Give an **HTTP port** only if it is not the usual one ("Empty: port 8123.").
3. Press **Connect**. No login is asked: the Service reads ClickHouse with its own read-only account.
4. If you like, type part of a table's name in **Search tables by name (empty lists all)**, and pick a date (**Rows of date**). An empty search lists every table you may read.
5. Press [[Enter]] or the search button, tick the tables you want, and press **Continue**.

| Column | What it shows |
| --- | --- |
| **Table** | The table, as `database.table`, with a table icon. |
| **Rows** | Its row count. With a date: only the rows of that day. **—** when the Service cannot count it (views, for example). |
| **Last written** | When the table last changed. **—** when unknown. |
| **Size** | Its size on disk. |

With a date, only tables holding rows of that day are listed, and only those rows go into the dataframe. Without one, whole tables are read, up to your domain's row limit for each. The tables you tick belong to the date they were found with: a search on another date clears them.

ClickHouse is never connected for you: press **Connect** each time. The address and port are greyed while connected ("Disconnect to change the storage target."). The **Domain** list chooses the domain whose date column keeps tables to the day (see [Changing the domain](#domain)).

What the table says when it lists nothing: "Connect to ClickHouse to search its tables.", "Press Enter to list the tables, or type part of a name (and optionally a date) first.", "Searching…", or "No tables found." (or the Service's own reason).

On **Connect**, the window checks the values first: "Enter the ClickHouse address.", "The HTTP port must be a number between 1 and 65535.", "Enter the port either in the address or in the port field, not both." or "ClickHouse address contains unsupported characters." The Service may refuse too, for example "This address cannot be used: a local or link-local host is not allowed."

> **Note:** If one ticked table cannot be read, no dataframe is made. The message names the table and says why, for example that it has no date column to keep it to the day. Untick it and press **Continue** again.

### Changing the domain {#domain}

The domain decides the storage path that HDFS searches and the date column that keeps ClickHouse tables to the day. It is the session's domain, set in [Configuration](#configuration). With **Use Default** ticked, the connection takes everything from that configuration, the domain included, so the **Domain / path** list (HDFS) or **Domain** list (ClickHouse) is locked: "Not used: "Use Default" keeps the session domain. Untick it to pick another domain here." This keeps the form matching the configuration, so a failed connection is never caused by a choice made here by mistake.

**To change the domain (the usual way):**

1. Open [Configuration](#configuration) and switch the domain there.
2. This window follows by itself, unless it holds a dataframe (see below). If the storage is connected, it reconnects with the new domain's values when it is on top (a window behind others waits until you bring it forward) ("Domain changed to *Domain*: reconnecting the storage…"), and a **Reconnected to** *Domain* notice confirms it.

**To change the domain from this page on purpose:**

1. Press **Disconnect** (needs **source:disconnect**), and open the connection form with the chevron.
2. Untick **Use Default**. The list unlocks.
3. Choose the domain. A **Domain switched** notice says "The session now uses the *Domain* domain. Storage path and defaults were updated." The session's domain changes, as it would in Configuration.
4. Tick **Use Default** again. The form now takes the new domain's configuration, and the list locks again.
5. Press **Connect**.

If you leave **Use Default** unticked at step 4, **Connect** uses the address you type instead of the configured one.

The list is also locked while the storage is connected or busy, and it is not offered when fewer than two domains are granted to you or when your account may not switch domains (that needs **config:read** and **analysis:run**, or **config:write**). If the Service refuses a switch, a **Domain switch failed** notice gives its reason. The Elasticsearch page has no domain choice.

**A window that holds a dataframe keeps its domain.** While it is on the Dataframe or Stream step with a dataframe made, a domain change elsewhere does not touch its connection or its dataframe. The footer shows **Window domain** with the two domains, for example "Bank · session on Microfinance"; its tooltip gives the full notice. The Service runs a dataframe only under the domain it was made with, so the run button stays greyed until you switch the session back, or go back to the input step and press **Continue** to make the dataframe again under the new domain. Going back to the input step is also when the window takes the new domain and reconnects.

When the domain changes elsewhere (in Configuration or in another Source window) while this page is connected and holds no dataframe, the window reconnects by itself with the new domain's values. It does so when it is the window on top: a window behind others, or minimized, keeps its connection until you bring it forward, then reconnects: "Domain changed to *Domain*: reconnecting the storage…". Fields you typed yourself are kept, and search results are cleared. A **Reconnected to** *Domain* notice confirms it. If the reconnect fails, **Disconnected after domain change** says why: review the values and connect again. Nothing changes while a job of this window is with the Service; the change is applied once it is done.

## Elasticsearch {#elasticsearch}

![An Elasticsearch search](images/source-elastic.png "Strict or fuzzy search, an optional date range, then tick the results")

The page is called **Elasticsearch source**. The label **Hybrid (Elasticsearch + Apache Hive)** in the header names the search it runs; it is not a button.

The page connects to the default storage by itself, as the HDFS page does, with its connection form folded away (see [Automatic connection](#auto-connect)). Open the form with the chevron in the header. It holds:

| Field | What it does |
| --- | --- |
| **Use Default** | On: connects to the configured storage. Untick it to type your own. |
| **Storage address** | The HDFS / Apache Hive host, when **Use Default** is off. |
| **Search mode** | **Strict**: "Exact match on one strict column". **Fuzzy**: "Fuzzy match on one or all fuzzy columns". |
| **Strict column** / **Fuzzy column** | The column to search. The columns come from your domain's configuration ("Configured for the *Domain* domain"); underscores in their names show as spaces. A strict search needs one (**Select strict column**); a fuzzy search can use **All columns (auto)**. |
| **Connect** / **Disconnect** | Opens or closes the connection. |

Changing the **Search mode** or the column clears the results and the ticked results.

### To search with Elasticsearch

1. Choose the **Search mode** and the column.
2. Type the keyword in the search box ("Exact value to match" for strict, "Keyword to search" for fuzzy).
3. If you like, set a record date range with a **Start date** and an **End date**. Either may be left empty. The start cannot be after the end.
4. Press [[Enter]] or the search button. The button stays greyed with "Type a keyword to search." or "Strict search needs a column: pick one, then search." until the search can run.
5. Tick the results you want. The counter, **Discard selection** and **Load more** work as on the Storage page.
6. Press **Continue**.

| Column | What it shows |
| --- | --- |
| **Result** | The result's name. Point at a row for its name, keyword and type. |
| **Column** | The column it matched. **All columns** for a fuzzy search on every column; **—** when none is given. |
| **Rows** | How many rows it holds. |

What the table says when it lists nothing:

| Text | When |
| --- | --- |
| "Connect to the storage to run an Elasticsearch search." | Not connected. |
| "No strict search columns are configured for the *domain* domain (Configuration → Connections → Search)." (or "No fuzzy search columns…") | The domain has no columns for this mode. The column list is greyed with the same reason. |
| "Strict search needs a column: pick one, then search." | Strict mode with no column chosen. |
| "Type a keyword (and optionally a date) and press Enter to search." | Connected, no search yet. |
| "No results matched "*keyword*" in *column* on *date*" | The search found nothing. The end changes with the dates: "between … and …", "from …", "up to …". |

If the search fails, a **Search failed** notice says "The Elasticsearch search failed. Please try again." or gives the Service's reason.

## Message broker {#broker}

![The message broker page](images/source-broker.png "Apache Kafka or REST API; Use Default connects to the configured broker")

The **Message broker** page is the input for a batch read from a broker, and the **Connect** step of every live run. It works the same in both.

The window connects to the configured broker on its own, with its connection form folded away (see [Automatic connection](#auto-connect)). Choose **Apache Kafka** or **REST API** in the header, and open the form with the chevron.

| Field | What it does |
| --- | --- |
| **Use Default** | On: connects to the configured broker, which is never shown. Untick it to type your own. Greyed while connected: "Disconnect to change the broker target." (without **source:disconnect**: "Your account cannot disconnect. Open a new Source window to use another broker target."). |
| **Kafka broker address** | For Apache Kafka, for example `host:9092`. |
| **Kafka topic** | For Apache Kafka. It keeps only letters, digits, dots, underscores and hyphens: other characters are removed as you type. |
| **REST API address** | For REST API, for example `https://api.example.com`. |
| **Connect** / **Disconnect** | Opens or closes the connection. |

While **Use Default** is on, the address and topic are struck through: "Not used: "Use Default" connects to the configured broker." In every address field, the characters `< > " ' ` ` are removed as you type.

### To connect a broker

1. Check the pill beside **Message broker**. If it already reads connected, go to step 5.
2. Choose **Apache Kafka** or **REST API**.
3. Open the connection form. Leave **Use Default** on for the configured broker, or untick it and type the address (and topic, for Kafka).
4. Press **Connect**.
5. Press **Continue**.

On **Connect**, the window checks the values first: "Broker/API address is required.", "Broker/API address contains unsupported characters.", "Kafka topic is required.", or "Kafka topic can only contain letters, numbers, dots, underscores, and hyphens." With **Use Default** on and nothing configured, it says for example "No default Kafka topic is configured. Untick "Use Default" and enter the connection values."

### The connection line

The line under the form says how the connection stands. The page does not list the broker's messages:

| Text | When |
| --- | --- |
| "Connect to the broker before creating the dataframe." | Not connected. |
| "Connecting...", "Disconnecting..." | The connection is changing. |
| "Connected. Press Continue to create the dataframe from this broker." | Connected. |
| The reason the connection failed | The connection failed. |

## Automatic connection {#auto-connect}

The HDFS, Elasticsearch and Message broker pages connect on their own when you arrive, using the configured default. This happens once per visit. A failure, a manual **Disconnect** or a custom target is never retried for you: open the connection form and press **Connect**. ClickHouse is never connected on its own.

When it does not connect, the page says why:

| Message | What to do |
| --- | --- |
| "A custom storage target is set, so it was not connected automatically. Open the connection form (chevron in the header) to review it." | **Use Default** is off. Check your values and press **Connect**. |
| "No default storage address is configured, so the storage was not connected automatically. Open the connection form…" | Save a storage in [Configuration](#configuration), or untick **Use Default** and type one. |
| "Automatic connection to the default storage failed: *reason*. Open the connection form…" | Read the reason, check the values, and press **Connect**. |
| "A custom broker target is set, so it was not connected automatically. Open the connection form…" | **Use Default** is off. Check your values and press **Connect**. |
| "No default Kafka address and topic are configured. It was not connected automatically. Open the connection form…" (or "address is", "topic is"; for REST API "No default REST API address is configured.…") | Save the broker in [Configuration](#configuration), or untick **Use Default** and type it. |
| "Automatic connection failed: *reason*. Open the connection form…" | Read the reason, check the values, and press **Connect**. |

Each connect or disconnect also gives a notice: **Source connected** ("The source connection is ready."), **Source disconnected** ("The source connection was closed."), **Source connection failed** or **Source disconnect failed**, with the reason. While not connected, the pill and the empty table read "Not connected.", and after a failure "Connection failed. Please check the values and try again."

Disconnecting the source also disconnects the graph tool and brings you back to this step. A new connection clears the search results and the dataframe.

## The graph tool connection {#graph-tool}

On every input, the graph tool (Neo4j) is connected for you on **Continue**, with the login saved in the configuration. You see nothing of it when it works.

### When the graph tool does not connect {#tool-panel}

If the automatic connection fails, a **Tool connection failed** notice gives the reason, and the **Tool integration · Neo4j** panel (named after the tool the session uses) appears under the page so you can correct it. On **Upload file** it appears after the upload; on the other inputs, once the source is connected. The pill shows the tool's state, and the line under it the reason.

| Field | What it does |
| --- | --- |
| **Tool** | The graph tool the connection uses: the one set for the session in the configuration. Always greyed: "The graph tool comes from the session configuration and cannot be changed here." |
| **URL** | The tool's address, for example `neo4j://host:7687`. |
| **Username** | The login name. |
| **Password** | Reads "Saved password (leave empty to use it)" when one is saved: leave it empty to use it. A typed password is kept only in this window, never stored, and is dropped once it has worked. |
| **Database** | The database name. |
| **Connect tool** / **Disconnect tool** | Connects with these values, or closes the connection. **Connect tool** shows only with **source:connect**, **Disconnect tool** only with **source:disconnect**. |

The fields are greyed while the tool is connected or busy, and until the source is connected ("Connect the source first, then connect the tool.").

To fix it:

1. Read the reason in the panel.
2. Correct the **URL**, **Username**, **Password** or **Database**.
3. Press **Connect tool**. A **Tool connected** notice says "The tool is ready for this source window."
4. Press **Continue**.

| What the panel says | What to do |
| --- | --- |
| "Tool URL is required." / "Tool username is required." / "Tool password is required." | Fill in that field. |
| "Enter the Neo4j password: none is saved for this host yet." | Type the password. |
| "Enter the Neo4j password: the saved one is not for this host." | Type the password for this address. |
| "The saved Neo4j password was not accepted. Enter the password." | Type the password. The saved one is cleared from the field. |
| "Please enter the Neo4j password again." | Type the password. |
| "Could not connect to Neo4j. Check the connection details and try again." | Check the URL and database; ask your administrator if it persists. |
| "Session mismatch. Refresh and try again." | Reload the page. |
| "Connected check passed, but the session could not save the connection. Try again." | Press **Connect tool** again. |

**Disconnect tool** closes the tool connection (**Tool disconnected**: "The tool connection was closed.") and brings you back to this step.

## Switching input or storage {#switching}

A Source window holds one source connection at a time.

- Choosing another input on the first page closes the current connection when the new input needs another one. Its search results and ticked items are cleared. A notice confirms it, for example **Storage disconnected**: "The previous connection was closed because a different input type was selected."
- Switching between HDFS and ClickHouse closes the other one's connection: "The HDFS connection was closed because ClickHouse was chosen." (or the reverse).
- If the Service does not confirm the close, a notice **Storage disconnect failed** (or **ClickHouse disconnect failed**, **Broker disconnect failed**) says "The previous connection could not be closed on the Service: *reason*". The window goes on with the new choice.

### Without the right to disconnect

An account without **source:disconnect** cannot close a connection, so the window keeps the one it has:

- On the first page, the inputs that would need it closed are greyed: "Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input."
- On the Storage page, the other storage kind is greyed: "Your account cannot disconnect, so this window keeps its current storage. Open a new Source window to use another one."
- The connection fields and **Apache Kafka** / **REST API** are greyed with the matching reason.

To use another input, open a new Source window.

### To disconnect and change the target {#disconnect requires=source:disconnect}

1. Open the connection form with the chevron.
2. Press **Disconnect**. The graph tool is disconnected too.
3. Change the fields, or the storage kind or broker type.
4. Press **Connect**.

## Greyed controls and why {#greyed}

Point at a greyed control to read why. In this step:

| Control | Greyed when | Its tooltip or text |
| --- | --- | --- |
| **HDFS** / **ClickHouse** | Your account may not connect | "Your account cannot connect a storage." (**ClickHouse** is then not shown at all unless in use.) |
| **HDFS** / **ClickHouse** | The window is busy | "The storage cannot change while this window is connecting, searching, making a dataframe or running." |
| **HDFS** / **ClickHouse** | Connected, and no right to disconnect | "Your account cannot disconnect, so this window keeps its current storage. Open a new Source window to use another one." |
| **Apache Hive** | Always | "Apache Hive tables are not available yet" |
| **Use Default**, **Storage address**, **ClickHouse address** | Connected | "Disconnect to change the storage target." (without **source:disconnect**: "Your account cannot disconnect. Open a new Source window to use another storage target.") |
| **Storage address**, **RPC/Web port** | **Use Default** is on | "Not used: "Use Default" connects to the configured storage address." / "… takes the port from the session configuration." |
| **Domain / path** | **Use Default** is on | "Not used: "Use Default" keeps the session domain. Untick it to pick another domain here." Also greyed while connected, with fewer than two granted domains, or without the right to switch. |
| HDFS search button | No keyword | "Type a keyword to search the storage files." |
| Storage search box, its date and search button | The storage is not connected | "Connect to the storage to search its files." |
| Elasticsearch search box, its dates and search button | The storage is not connected | "Connect to the storage to run an Elasticsearch search." |
| **×** beside the selected count (Discard selection) | Nothing is selected | "Nothing is selected yet." |
| Elasticsearch search button | No keyword, or strict with no column | "Type a keyword to search." / "Strict search needs a column: pick one, then search." |
| **Strict column** / **Fuzzy column** | No columns configured | "No strict search columns are configured for the *domain* domain (Configuration → Connections → Search)." (or fuzzy) |
| **Apache Kafka** / **REST API** | Connecting | "Wait until the broker connection has finished." |
| **Apache Kafka** / **REST API** | A run is going | "The broker type cannot change while a run is going." |
| **Apache Kafka** / **REST API** | Connected | "Disconnect to change the broker type." (without **source:disconnect**: "Your account cannot disconnect. Open a new Source window to use another broker type.") |
| Broker **Use Default** | Connected | "Disconnect to change the broker target." (without **source:disconnect**: "Your account cannot disconnect. Open a new Source window to use another broker target.") |
| **Tool** | Always | "The graph tool comes from the session configuration and cannot be changed here." |
| **Continue** | Something is missing | "To continue: …" with what is missing (see [How the page works](#page)). |
| **Discard selection** | Nothing is ticked | |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Files staged at once | 25 (by default) |
| Size of one file | 50 MB (by default) |
| Size of all staged files | 50 MB (by default) |
| Upload file types | CSV, JSON, Parquet, XLSX |
| File name kept | 160 characters |
| Search results per page | 50 (**Load more** for the next) |
| Kafka topic | letters, digits, `.`, `_` and `-` |
| Port | 1 to 65535 (ClickHouse 8123 when empty) |
| Source connections per window | 1 at a time |

Other limits of the Source window are in [Reference](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| "Not staged: *file* (not a supported file type), …. Nothing from this selection was staged." | A file is not CSV, JSON, Parquet or XLSX, or is over 50 MB. | Leave out the files named and select again. |
| "Total staged upload size must be 50 MB or less." | The files together are too large. | Stage fewer or smaller files, and run again for the rest. |
| "Select 25 files or fewer." | Too many files at once. | Stage fewer files. |
| Files staged earlier are gone | A new selection replaces the staged files ("This selection replaced the … staged before."). | Select all the files you need at once. |
| "The staged files are no longer available. Select them again." | The page was reloaded after staging. | Select the files again. |
| **Upload failed** | The Service refused the upload. | Read the reason; check the files and try again. |
| "No default storage address is configured, so the storage was not connected automatically." | The session configuration has no storage. | Save it in Configuration, or untick **Use Default** and enter one. |
| "A custom storage target is set, so it was not connected automatically." | **Use Default** is off. | Open the connection form and press **Connect**. |
| "Automatic connection to the default storage failed: …" | The configured storage could not be reached. | Check the values in the form and press **Connect**; ask your administrator if it persists. |
| "Connection failed. Please check the values and try again." | The source could not be reached with these values. | Check the address, port or topic; ask your administrator if it persists. |
| "Storage address is required." | **Use Default** is off and no address is typed. | Type the address, or tick **Use Default**. |
| "Enter the ClickHouse address." | **Connect** with an empty ClickHouse address. | Type the address. |
| "The storage could not be reached, or it refused the Service's login…" | The storage is down or refuses the Service. | Check the address, or try again later. |
| "This address cannot be used: a local or link-local host is not allowed." | The address points at a local host. | Use the storage's real address. |
| The search button stays greyed | No keyword (HDFS, Elasticsearch), or strict search with no column. | Type a keyword; pick a column. |
| "100000+ results found; use Hive fetch" (or the Service's like words) | The Elasticsearch search found 100,000 matches or more, or was too broad to list. | The dataframe is made with a Hive fetch; narrow the keyword to list the matches. |
| "No files matched "…"" | Nothing in the storage path matches. | Try another keyword or date, or check the domain in **Domain / path**. |
| **Domain / path** is greyed | **Use Default** is on, the storage is connected, only one domain is granted, or your account may not switch domains. | See [Changing the domain](#domain). |
| **Domain switch failed** | The Service refused the switch. | Read the reason; ask your administrator for the domain. |
| **Disconnected after domain change** | The domain changed and the new domain's storage could not be reached. | Review the values and press **Connect**. |
| "No strict search columns are configured for the … domain" | The domain has no search columns for this mode. | Ask for them to be set in Configuration ▸ Connections ▸ Search, or use the other mode. |
| "The start date must be on or before the end date." | The date range is reversed. | Swap the dates. |
| **Search failed** | The Service could not run the search. | Try again; read the reason in the notice. |
| "No default Kafka … configured" or "No default REST API address is configured." | No broker is saved for the domain. | Save it in Configuration, or untick **Use Default** and type it. |
| "Kafka topic can only contain letters, numbers, dots, underscores, and hyphens." | The topic holds other characters. | Correct the topic. |
| Characters disappear as you type a topic or address | They are not allowed there and are removed. | Use only the characters allowed (see [Limits](#limits)). |
| The **Tool integration · Neo4j** panel appears | The graph tool did not connect on **Continue**. | Correct the values and press **Connect tool** (see [When the graph tool does not connect](#tool-panel)). |
| An input or the other storage kind is greyed: "Your account cannot disconnect…" | Your account may not close the current connection. | Open a new Source window for the other input. |
| **Storage disconnect failed** (or **ClickHouse**, **Broker**) | The Service did not confirm closing the previous connection. | Go on; if the old connection matters, tell your administrator. |
| *You need … to …* (**Permission denied**) | Your account lacks the right for that action. | Ask your administrator. |

More messages are listed in [Messages and what to do](#messages).

## Related {#related}

- [The Source window](#source-window): the window, the first page and closing it.
- [Preparing the dataframe](#source-dataframe): step 3.
- [Running the analysis](#source-run): step 4.
- [Configuration](#configuration): the saved connections, domain and graph tool.
- [Messages and what to do](#messages)
- [Reference](#reference)
