---
id: source-dataframe
title: Preparing the dataframe
part: Analysts
order: 10.2
summary: Step 2 of the Source window: the dataframe Linkx makes from your data, the action the run takes, your own column mapping and the filter.
requires: source:create
---

After you get the data in, Linkx reads it into a *dataframe*: a table of rows and columns the Service holds for this window. On the **Dataframe** step you check what was read, choose what the run does with it, and, if you need to, give it a column mapping of its own or a filter. Then you start the run.

This is step 2 of 3 in every path. For the window itself, sessions and the start page see [The Source window](#source-window). For getting the data in (step 1) see [Getting the data in](#source-input). For the run and the stream page (step 3) see [Running and watching](#source-run).

## Who can use it {#who}

Every account that can open a Source window and reach this step can use most of it. To reach it at all, your account needs to connect a source, to make dataframes (`batch:upload`) and to run an analysis (every path, the live path too). Without them the start page offers no path and the launcher has no **Source** button.

Some parts show only for some accounts:

| Part | What your account needs |
| --- | --- |
| Making the dataframe | to make dataframes and upload files (`batch:upload`) |
| Starting the run | to run an analysis (`analysis:run`) |
| [Map columns](#map-columns) | to map columns for one dataframe (`mapping:override`) |
| The **required** marks in **Map columns** | also to read the configuration (`config:read`) |
| [Open configuration](#open-configuration) | to read the configuration (`config:read`) |
| [Your own columns](#own-columns) in the column lists | to use own columns (`columns:override`) |

A part your account cannot use is not shown. Your administrator sets these rights (see [Users and access](#users)).

## How the dataframe is made {#making}

The dataframe is made when you press **Continue** on the first step. Linkx does what the input needs, in order, and shows each stage on a busy screen over the window:

| Busy screen | What happens |
| --- | --- |
| **Uploading files…** | The staged files are sent to this window's session (Upload file only). |
| **Connecting tool…** | The graph tool is connected for you, if it is not yet. |
| **Creating dataframe…** | The Service reads the data into the dataframe. |

**Cancel** on the busy screen stops it. A queued dataframe job is cancelled on the Service, and a notice says **Cancelled**: "The running action was stopped." The window stays on, or goes back to, the first step.

When the dataframe is ready, the window moves to the **Dataframe** step and a notice, **Dataframe created**, gives the rows and columns, for example "18,400 rows · 8 columns ready for analysis." With a column mapping of your own it adds "With 2 columns mapped by you."

If only part of the input could be read, a warning, **Some sources could not be read**, names up to five sources and the reason, and ends "The dataframe holds the others only."

If the dataframe cannot be made, a notice **Dataframe not created** gives the reason. When the Service gives none it reads "The dataframe could not be created from this source. Please check it and try again." or "The dataframe could not be created right now. Please try again in a moment." If the session's domain changed while the dataframe was being made, the result is thrown away: "The dataframe was made under *A*, and the domain is now *B*. Create it again to analyse it under the new one."

> **Note:** Going **Back** to the first step keeps the dataframe. Press **Continue** again and you return to it without making it again. Change the input (other files, another search, another connection) and the dataframe is dropped; **Continue** makes a new one.

## The Dataframe step {#step}

The header reads **Step 2 of 3**, and the steps panel names this step **Dataframe** · "Prepare columns and action". The step is locked until a dataframe is ready. Pointing at a locked step says why:

- "Make the dataframe first: press Continue on the first step."
- "Choose what the run does on the Dataframe step first." (the **Stream** step, until the action is complete)
- "Not available while the run is going." (while a run goes, only the stream page can be reached)

![The dataframe step](images/source-dataframe.png "What was read, and the action to take")

## Actions and Dataframe information {#information}

The top card, **Actions and Dataframe information**, says what was read. **Map columns** and **Filter** sit in its header.

| Item | What it means |
| --- | --- |
| **Dataframe ready** | The dataframe is made; the pill names its storage or source when the Service gives one. |
| **Waiting for dataframe creation** | No ready dataframe, for example while it is made again from **Map columns**. |
| **Source mode** | **Batch input** or **Real-time input**. |
| **Total rows** | Rows read. A live dataframe from a broker reads **Live**. "—" until the dataframe is ready. |
| **Total columns** | Columns read. "—" until the dataframe is ready. |
| **Tool** | The graph tool the run will write to. |
| **Fields this data does not have** | Fields your domain's rules read that are not in the data. Up to eight are named, then "and *n* more"; point at the line for the full list. "Rules that need them may not run." Use [Map columns](#map-columns) to fill them. |
| **Own column mapping** | Shown when you mapped columns for this dataframe, for example "ACCT_FROM → ORDACCOUNT". "Everything made from this dataframe says so." |

## Choose the action {#action}

The middle card holds the three actions. The chosen one is highlighted, and a short description under the **i** mark says what it does.

| Action | What it does | Use it when | You must set | Run button |
| --- | --- | --- | --- | --- |
| **Store data** | Stores the dataframe in the graph tool, without relationships. | The data only needs to be kept for later analysis. | Nothing more. | **Store data** |
| **Source / Target Mapping** | Links a source column to a target column under a relationship label. | You know which two columns form a link, for example sender and receiver account. | **Source column** and **Target column** (two different columns). | **Map network** |
| **Link Analysis** | Applies one of your organisation's rules, so what the rule flags becomes links in the graph. | You want flags and a verdict. | **Rule to apply**. | **Analyze** |

- A new window starts on **Link Analysis**.
- The Service says which actions this dataframe offers. An action it does not offer is greyed, with the tooltip "Not offered for this dataframe". When the Service sends no list, all three are offered.
- If the chosen action is not offered, the first one offered is chosen for you (**Link Analysis** first).

### Store data {#store-data}

Nothing more to set. Press **Store data** to start.

### Source / Target Mapping {#source-target}

| Field | What it does |
| --- | --- |
| **Source column** | The column links start from. **Select source** until you choose. The column chosen as target cannot be chosen here. |
| **Target column** | The column links point to. **Select target** until you choose. The column chosen as source cannot be chosen here. |
| **Relationship label** | Optional (the **?** says "Optional: left empty, the default is used."). The name given to the links. |

The **Relationship label** takes capital letters, digits and underscores, starts with a letter and is at most 80 characters. What you type is changed as you type: letters become capitals, `.`, `-` and `@` become `_`, and spaces and other signs are dropped. When the dataframe is made, an empty label is filled with the label set for your domain. Left empty, the run uses that label, shown in grey, or `HAS_RELATIONSHIP` when none is set.

The Source / Target Mapping columns are marked **In use** in [Filter](#filter-columns) and cannot be stripped (as are the columns of your own mapping and, for Link Analysis, the fields the domain's rules read).

### Link Analysis {#link-analysis}

**Rule to apply** lists the rules the Service offers for this dataframe. **Select analysis rule** shows until you choose. If the Service offers none, the list shows the session's active rule and its other rules, or else the built-in rules.

### Review before analysis {#review}

Below the fields, **Review before analysis** offers two shortcuts. They show for **Link Analysis**, show greyed for **Source / Target Mapping** (tooltip "Not used by Source / Target Mapping"), and are hidden for **Store data**.

### Open configuration {#open-configuration requires=config:read}

"Last check before analysis. Review or change saved source and tool settings." It opens the Configuration window, titled **Source defaults**. Changing the settings there needs more rights than reading them (see [Configuration](#configuration)). It shows only to accounts that may read the configuration.

### Rules library {#rules-library requires=config:read}

"List, upload or remove the analysis rules of this session." It opens the Libraries window on **Rules**, titled **Rules library** (see [Rules](#libraries/rules)). It shows only to accounts that may read the configuration (`config:read`); without it, the link is hidden. Uploading and removing rules there needs `config:write` and `users:manage`.

### What a new dataframe starts with {#defaults}

Each time a dataframe is made, Linkx keeps your earlier choices where the new dataframe still offers them, and fills the rest:

- **Rule to apply:** kept if offered; else the session's active rule if offered; else the only rule, when there is just one; else empty.
- **Source column** and **Target column:** kept if the data has them; else your domain's default source and target columns, if the data has them; else empty.
- **Relationship label:** an empty label is filled with your domain's default.
- **Filter:** cleared. A filter belongs to its dataframe.
- **Map columns:** your unsent picks are cleared.

A rule or column chosen earlier that this dataframe does not offer is cleared without a message. Choose again.

### The column lists {#columns}

**Source column** and **Target column** list the dataframe's columns. If the Service sends no column names, they list the configured fetch columns instead.

### Your own columns {#own-columns requires=columns:override}

If you set **Own columns** in Configuration (see [Configuration](#configuration/connections)), your own fetch columns are the ones used when the Service sends no column names, and by searches. Runs made with them are marked as made with your own settings.

## Map columns {#map-columns requires=mapping:override}

![Map columns](images/source-mapping.png "Say which column holds a field the data does not have, for this dataframe only")

**Map columns** gives this one dataframe a column mapping of its own, for data whose columns are named differently from what your domain's rules read. The shared configuration is not changed.

The button shows only when all of these are true:

- your account may map columns;
- the data is batch data (not live);
- the dataframe is ready and the Service sent its list of columns;
- no run of the dataframe is going;
- no notice blocks the dataframe (another domain, or a changed column mapping; see [Notices that block the run](#notices)).

Its tooltip says "Say which columns hold the fields this data does not have, for this dataframe only", or, once you mapped some, "Mapped for this dataframe: …". The badge counts the mapped columns.

### To map columns

1. Press **Map columns**. The popup, **Map columns** · "For this dataframe only · *domain*", lists the **Fields the data does not have**.
2. For each field, choose the column that holds it, or leave **Not mapped**. Fields the domain requires are marked **required** and listed first, then the rest A to Z. While the domain's fields are fetched the popup says "Loading the domain’s fields…".
3. Press **Make it again**. The footer says what will happen: "The dataframe is made again with 2 mapped; its filter is cleared."

The dataframe is made again with the mapping, its filter is cleared, and the card shows **Own column mapping**.

- **Required marks:** shown only to accounts that may read the configuration. Without that right, no field is marked and the list is A to Z.
- **One column, one field:** a column chosen for one field is greyed in the other lists.
- **Fields already mapped** are listed too, so you can change them. To remove your own mapping, set every field to **Not mapped** and press **Make it again** ("…, without a mapping; its filter is cleared.").
- **Make it again** is greyed when nothing has changed ("Nothing has changed since the dataframe was made.") or while the popup shows a problem.
- **Cancel**, **✕**, [[Esc]] or a click outside closes the popup. Your picks are kept until the next dataframe, so you can come back to them.
- If the data has every field, the popup says "The data has every field the domain’s rules read."

### When a mapping is not accepted

The popup shows these before you send it:

- "The column *NAME* is used for two fields. A column can fill one field only." (the column name is shown in capitals)
- "At most 50 columns."

The Service can refuse the mapping. The popup opens again with the reason, and the dataframe you had stays:

| Message | Why |
| --- | --- |
| "Not a column of this data: …" | The column is not in the data. |
| "Not a field of the domain: …" | The field is not one your domain reads. |
| "The data has this field already: …. A mapping may only fill a field that is missing." | A mapping fills a missing field; it never replaces one the data has. |
| "Two columns were given for the same field: …" | One field, one column. |
| "Your account may not map columns for a dataframe (mapping:override)." | Your account lacks the right. |
| "The mapping was not accepted: at most 50 columns, names of at most 128 characters." | Too many columns, or a column or field name longer than 128 characters. The browser does not check name length; the Service does. |

If making the dataframe again fails for any other reason (a Service error or the network), the dataframe you had is kept and the window stays on the Dataframe step. The notice **Dataframe not made again** gives the reason, followed by "The dataframe you had is kept." **Cancel** on the busy screen keeps it too: the **Cancelled** notice says "The dataframe was not made again; the one you had is kept." Only when the Service says the window's session has ended is the dataframe gone: the window then goes back to the first step with **Dataframe not created**.

## Filter {#filter}

![The Filter popup](images/source-filter.png "Rows tab: keep or remove rows by their values, then Count rows")

**Filter** keeps only the data you need. The Service applies the filter when the run starts; your source data is not changed. The filter works on live dataframes too: it is applied to each batch.

The button's badge counts the filters applied: each stripped column, each row condition, each column checked for empty values, and each clean-up choice. Its tooltip sums them up, for example "Filtered: 3 columns stripped · 2 row conditions (remove matching) · clean-up". The button is greyed when the Service gave no column names ("The Service gave no column names for this dataframe").

The popup, **Filter dataframe** · "Before ingestion and analysis", has three tabs. Each tab shows a badge: kept of all columns, row conditions, clean-up choices. [[←]] and [[→]] move between tabs. **Cancel**, **✕**, [[Esc]] or a click outside closes it and drops your changes.

### Columns {#filter-columns}

Untick a column to strip it: it is not ingested or analysed.

- **Find among … columns** narrows the list (up to 120 characters). "No column matches." when nothing does.
- **Keep all** and **Strip all** act on the columns listed.
- A column the run needs is marked **In use** and cannot be stripped; **Strip all** leaves it. Its tooltip says why (see the table below).
- At least one column must be kept.

| **In use** tooltip | Which columns |
| --- | --- |
| "Used by the chosen action" | The **Source column** and **Target column** of a Source / Target Mapping. |
| "Part of your column mapping" | The columns your own mapping maps, and the fields it fills (see [Map columns](#map-columns)). |
| "Read by the domain’s rules" | With Link Analysis: the fields the domain requires for its rules, when the data has them. They are known only to accounts that may read the configuration; without that right they are not marked. |

If the filter already strips one of them (for example, it was made before you chose the action), the run does not start and the page says why, for example "Dataframe filter: "*column*" is part of your column mapping and cannot be stripped."

### Rows {#filter-rows}

1. Choose **Remove rows that match** or **Keep only rows that match**.
2. Choose **all conditions** or **any condition**.
3. Press **Add condition**. A line is added, set to the first kept column and **is**.
4. Choose the column, the operator and the value. The lines read **Where**, then **and** or **or**.

**×** (**Remove**) removes a line. A stripped column cannot be chosen. With no line, the tab says "No condition: every row is kept. Add one to remove or keep rows by their values."

**Add condition** is greyed at 20 conditions ("A filter takes up to 20 conditions.") or when the Service gave no column names.

| Operator | Takes |
| --- | --- |
| **is**, **is not**, **contains**, **does not contain**, **starts with**, **ends with** | One value (field shows "value"). |
| **is one of**, **is none of** | A list of values separated by commas (field shows 'a, b, "1,000"'). |
| **>**, **≥**, **<**, **≤** | One number or date (field shows "number or YYYY-MM-DD"). |
| **is between** | Two numbers or two dates, the smaller first (second field shows "and"). |
| **is empty**, **is not empty** | No value. |

- Text compares without regard to case.
- A number may have thousands commas ("1,000"). A date is written `YYYY-MM-DD`, with a time `HH:MM` or `HH:MM:SS` if you like. A date that does not exist, such as 2026-13-45, is refused.
- A list takes up to 50 values. Put a value that holds a comma in quotes: `"5,000"`. Repeated values count once.
- Paste a column from a spreadsheet into a list: each line, tab or semicolon starts a new value, and values holding commas are quoted for you. Too many values are refused, not cut.

### Clean-up {#filter-cleanup}

- **Trim spaces around values**.
- **Remove duplicate rows**: rows whose kept columns are all alike.
- **Remove rows with an empty value in**: tick the columns. Stripped columns are not listed.

### The summary and Count rows {#count-rows}

Below the tabs, the summary says what will be ingested:

- the columns kept, for example "6 of 8 columns";
- the rows, for example "Rows 18,400 (fewer after filtering)", or after a count "Rows 6,120 of 18,400";
- the filter in plain words, for example "Strip 2 columns: …", "Remove the rows where AMOUNT ≥ "5000".", "Trim spaces around every value.", "Remove duplicate rows (all kept columns alike)." With nothing set: "Nothing is filtered: the whole dataframe is ingested."

**Count rows** asks the Service how many rows the filter keeps. It reads **Counting…** while it waits. A count is for the filter as it was: change the filter and the count is dropped. The column count is worked out in the browser.

**Count rows** is greyed while nothing is filtered ("Nothing is filtered yet, so there is nothing to count."), while the filter has a problem (the tooltip gives the first one), or while it counts.

Instead of a count you may read:

- "The Service cannot preview this filter; it is applied when the stream starts."
- "A live (broker or API) source cannot be previewed; the filter is applied to each batch."
- "The preview failed.", or the Service's reason.

### Apply the filter {#apply-filter}

The footer says "Applied by the Service when the stream starts; the source data itself is not changed." **Clear all** removes every filter (greyed when nothing is set). **Apply filter** applies it; applying an empty filter removes it.

While the filter has a problem, the footer shows the first one and **Apply filter** is greyed:

| Problem | What to do |
| --- | --- |
| "At least one column must be kept." | Keep a column. |
| "*column* is used by the chosen action and cannot be stripped." | Keep it, or change the source or target column. |
| "*column* is part of your column mapping and cannot be stripped." | Keep it, or change your mapping with **Map columns**. |
| "*column* is read by the domain’s rules and cannot be stripped." | Keep it, or choose another action. |
| "Condition *n*: choose a column." | Choose a column. |
| "Condition *n*: *column* is stripped; keep it or remove the condition." | Keep the column, or remove the line. |
| "Condition *n*: enter a value." / "Condition *n*: enter both values." | Fill the value fields. |
| "Condition *n*: enter one or more values, separated by commas." | Give the list a value. |
| "Condition *n*: *N* values; at most 50 can be sent. Split them over several conditions (match any)." | Split the list over several lines and choose **any condition**. |
| "Condition *n*: a value is longer than 200 characters." | Shorten the value. |
| "Condition *n*: *value* is not a number or a date (YYYY-MM-DD)." | Write a number or a date. |
| "Condition *n*: both values must be numbers, or both dates." | Make both values the same kind. |
| "Condition *n*: the first value is larger than the second, so no row can match." | Swap the values. |
| "*column* is stripped; it cannot also be checked for empty values." | Keep the column, or untick it under **Remove rows with an empty value in**. |

The Service applies the parts in this order: trim spaces, strip columns, remove rows with empty values, row conditions, duplicates. So a value of only spaces counts as empty when **Trim spaces around values** is on, and duplicates are judged on the kept columns.

> **Note:** A filter belongs to its dataframe. A new dataframe, and **Map columns**, start it unfiltered.

## Notices that block the run {#notices}

A notice on the page stops the run until you deal with it:

| Notice | Why | What to do |
| --- | --- | --- |
| "This dataframe was made under *A*; the session is on *B*. Switch back to analyse it, or go back and create it again." | A dataframe belongs to the domain it was made under, and the session's domain changed. | Switch the domain back, or go **Back** and make the dataframe again. |
| "The column mapping has changed since this dataframe was made. Go back and create it again to use the new one." | The column mapping in the configuration changed after the dataframe was made. | Go **Back** and make the dataframe again. |
| "The dataframe is no longer valid: go back to make it again." | The input changed, so the dataframe was dropped. | Go **Back** and press **Continue**. |

While a notice shows, **Map columns** is hidden and the run button is greyed with the notice as its reason.

## The footer and the run button {#footer}

The footer reads "Choose what the run does, then press **Analyze** to start it." (or **Map network**, or **Store data**). It holds:

- **Back:** returns to the first step, keeping the dataframe. Greyed while the dataframe is made.
- **To continue:** a list of what the action still lacks, shown beside the button.
- The run button, named after the action: **Analyze** for Link Analysis, **Map network** for Source / Target Mapping, **Store data** for Store data. While the dataframe is made it shows the busy label (for example **Creating dataframe…**).

Press the run button to start the run. See [Running and watching](#source-run).

### To continue {#to-continue}

| Action | What the list can say |
| --- | --- |
| **Source / Target Mapping** | **Select a source column**, **Select a target column**, **Pick different source and target columns** |
| **Link Analysis** | **Select a rule to apply** |
| None chosen | **Choose a dataframe action** |

**Store data** needs nothing more.

### Why the run button is greyed {#greyed}

Point at the greyed button. Its tooltip gives the first reason that applies:

| Tooltip | Why | What to do |
| --- | --- | --- |
| "Your account cannot prepare dataframes." | Your account cannot query batch data. | Ask your administrator. |
| "Your account cannot run analyses." | Your account cannot run an analysis. | Ask your administrator. |
| "The dataframe is no longer valid: go back to make it again." | The dataframe was dropped. | Go **Back** and make it again. |
| "This dataframe was made under …" | The dataframe is of another domain. | See [Notices that block the run](#notices). |
| "The column mapping has changed since this dataframe was made…" | The configuration's column mapping changed. | Go **Back** and make it again. |
| "To continue: …" | The action is not complete. | Do what it names. |
| "Choose what the run does." | No action is complete. | Choose an action and fill its fields. |

This holds after a run too: if you come **Back** from a finished or stopped run and leave the action incomplete, the button is greyed with its reason.

### When the run will not start {#run-checks}

Some checks run when you press the button. Their message shows on the page:

- "The dataframe is no longer valid (its input changed). Create it again first."
- "Source session is not ready yet." The window is still opening its session; wait a moment.
- "The relationship must start with a letter and use letters, digits or underscores." Correct the **Relationship label**.
- "Dataframe filter: …" The filter no longer fits, for example after you chose a stripped column as source or target. Open **Filter** and fix it.
- "Connect Neo4j successfully for session … before starting realtime." A live run needs the graph tool connected.

The Service's own refusals at the start are in [Messages and what to do](#messages).

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Relationship label | 80 characters: A–Z, 0–9 and _, starting with a letter |
| Fields named on the card | 8 (the rest as "and *n* more") |
| Map columns | 50 columns; names of up to 128 characters (checked by the Service) |
| Filter conditions | 20 |
| Filter value | 200 characters |
| Filter list | 50 values; 12,000 characters in all |
| Find among … columns | 120 characters |
| Columns kept | at least 1 |

See [Reference](#reference) for all limits.

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| **Dataframe not created** | The Service could not make it. | Read the reason, check the input, and press **Continue** again. |
| **Some sources could not be read** | Some files or results could not be read. | The dataframe holds the others only. Check the sources named, or leave them out. |
| "The staged files are no longer available. Select them again." | The staged files were lost, for example after a reload. | Stage the files again on the first step. |
| An action is greyed: "Not offered for this dataframe" | The Service does not offer it for this data. | Choose another action. |
| A rule or column you chose is empty again | The new dataframe does not offer it. | Choose again. |
| **Fields this data does not have** | The data lacks fields your domain's rules read. | Use **Map columns**, or choose a rule that does not need them. |
| No **Map columns** button | Live data, a run going, a notice on the page, no column list from the Service, or your account may not map columns. | Deal with the notice or wait for the run; otherwise ask your administrator. |
| No field is marked **required** | Your account cannot read the configuration. | Map the fields you know; ask your administrator if you need the marks. |
| **Make it again** is greyed | Nothing changed, or the popup shows a problem. | Change a pick, or fix the problem. |
| **Dataframe not made again** | Making the dataframe again from **Map columns** failed. The dataframe you had is kept. | Read the reason, then try **Make it again** later, or run the dataframe you have. |
| After **Make it again** the window is back on the first step, with **Dataframe not created** | The Service said the window's session has ended, so the dataframe is gone. | Press **Continue** to make it again, then map again. |
| **Filter** is greyed: "The Service gave no column names for this dataframe" | No column list. | Run without a filter, or make the dataframe again. |
| **Add condition** is greyed | 20 conditions already, or no columns. | Remove a condition, or put values in a list. |
| **Count rows** answers that the Service cannot preview this filter | The Service gives no preview for it (or the source is live). | Apply the filter anyway; it is applied when the run starts, and Tasks shows the rows analysed. |
| A rule did not run after filtering | You stripped a column the rule needs; only mapping columns are protected. | Keep the columns your rule reads. |
| The run button is greyed | See the tooltip. | See [Why the run button is greyed](#greyed). |
| "Source session is not ready yet." | The window has no session number yet. | Wait a moment and press again. |
| No **Open configuration** shortcut | Your account cannot read the configuration, or the action is **Store data**. | Ask your administrator, or choose another action. |

For the full list of messages, see [Messages and what to do](#messages).

## Related {#related}

- [The Source window](#source-window)
- [Getting the data in](#source-input)
- [Running and watching](#source-run)
- [Configuration](#configuration)
- [Libraries](#libraries)
- [Messages and what to do](#messages)
- [Reference](#reference)
