---
id: table-and-chart
title: Table and Chart windows
part: Analysts
order: 22
summary: Who can use the Table and Chart windows, opening and linking them, and the whole Table window: toolbar, data warnings, scope, columns, rows and keys, states, Export, Print table and its PDF, limits and troubleshooting.
windows: window/table, window/chart
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

A graph can also be read as a table and as charts. The **Table** window lists the graph's entities and links as rows. The **Chart** window measures the network: how big it is, who sits at its centre, how money flows and when things happened. Both follow the Graph window they are linked to, and read it live: edits, merges, groups and filters on the graph show in them at once. Select a row or a bar and the same item is selected on the graph.

This chapter covers what the two windows share (who can use them, opening them, linking them to a graph) and then the whole Table window. The Chart window has its own chapter: [The Chart window](#chart-window).

## Who can use them {#who}

Every account that can open a Graph window can open Table and Chart windows, and so can a **view-only** account that reaches a graph through Reports.

A view-only account (the **Viewer** role: it can read graphs but not change them) uses both windows **read-only**, and takes no data out of them:

- In the **Table** window it can read the rows, switch between **Nodes** and **Links**, change the **Scope**, filter, sort, arrange the columns, turn **Follow selection** on or off and **Refresh**. These choices are kept with the window, as for any account. A click or [[Enter]] on a row still selects or centres it on the graph. The **Export** menu is not shown, so there is no **Export CSV**, **Copy rows** or **Print table…**.
- In the **Chart** window it can read the charts, open one full screen and select on them. It adds, changes and removes no chart, and the **Export** menu is not shown. See [The Chart window](#chart-window).
- It has no **Table** or **Chart** button in the launcher, and cannot start a new graph from an unlinked window.

A control a view-only account cannot use is either hidden or greyed. Point at a greyed one to read *Your account can view this, not change or export it.*

Graph, Chart and Table windows together are limited to **5** open at a time.

## Opening them {#opening}

| From | What happens |
| --- | --- |
| The Graph window's toolbar: **Open as table** or **Open as chart** | This graph's Table (or Chart) window comes to the front; when it has none, a new one opens, titled **Table** (or **Chart**) and linked to it. Greyed while the graph has no data: the tooltip then reads *Open as table: the graph has no data yet* (or *Open as chart: the graph has no data yet*). |
| The Graph window's right-click menu, on an empty part of the canvas: **Open as ▸ Table** or **Chart** | The same as the toolbar buttons. |
| The same menu: **Open as ▸ New Table** or **New Chart** | Always opens another window linked to this graph, beside those already open. |
| The launcher's **Table** or **Chart** button | A new window that is not linked yet: it asks **Link a Graph window** (see [Linking to a Graph window](#linking)). Not shown to view-only accounts. |
| An STR alert's extracted results: **Open table** or **Open charts** | The alert's Graph window's Table (or Chart) window comes to the front, or opens. When the alert's Graph window is not open, it opens first. See [STR alerts](#alerts). |
| Reports ▸ **My graphs** ▸ opening a saved graph | The Table and Chart windows saved with the graph open again once the graph is drawn, at most 4, and the Graph window stays in front. Each Table window comes back as it was set up: its tab, scope, **Follow selection**, columns and sort, and also its typed filter and its own title when it had them. See [My graphs](#my-graphs). |
| Reports or Tasks: opening a record's or a task's graph | No Table or Chart window opens by itself. Use **Open as table** or **Open as chart** in the graph's window. |
| A restored workspace (**Remember window layout**) | A Table window comes back linked to its restored Graph window, with its tab, scope, **Follow selection**, columns, sort and its own title, but never its typed filter. The restore list says *Where it was, without its search.*, or *The graph it was linked to does not come back.* when its graph cannot be restored (then it asks **Link a Graph window**). A Chart window says *Where it was, as it was.* See [Windows and tabs](#windows). |
| An STR alert's graph reopened from the alert | Its linked Table windows come back as they were saved with the results, filter included. |

Menu items that cannot be used are greyed, and pointing at them says why:

| Greyed | Why it reads |
| --- | --- |
| **Open as table**, **Open as chart** in the toolbar | *Open as table: the graph has no data yet* / *Open as chart: the graph has no data yet* |
| **Open as ▸ Table**, **Chart**, **New Table**, **New Chart** with nothing drawn | *Nothing is drawn yet.* |
| **Open as ▸ New Table** or **New Chart** at the window limit; **Table** or **Chart** too when this graph has no such window yet | *Window limit reached: at most 5 Graph, Chart and Table windows (… open). Close one to open another.* |

Any other attempt to open a sixth Graph, Chart or Table window shows the notice **Graph, Chart and Table window limit reached**: *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.* When a saved graph brings more windows than there is room for, the notice **Not every window opened** says how many did not open.

## Linking to a Graph window {#linking}

A Table or Chart window shows one Graph window's data. The **Linked graph** button in its toolbar shows which one, by its title.

### To link to another graph

1. Choose **Linked graph** in the toolbar. Its tooltip reads *Linked to* and the graph's title.
2. Choose one of the open Graph windows listed under **Linked graph**; a ✓ marks the current one.
3. **Show graph** brings the linked Graph window to the front instead.

### When the window is not linked {#unlinked}

A window opened from the launcher, or whose Graph window was closed, shows a message instead of rows or charts:

| Part | Table window | Chart window |
| --- | --- | --- |
| Heading | **Link a Graph window**, or **The linked Graph window was closed** | The same |
| With Graph windows open | *Choose the graph to show as a table.* and a button for each open Graph window | *Choose the graph to chart.* and a button for each |
| With no Graph window open | *Open a Graph window first; its data is shown here as rows.* | *Open a Graph window first; its network metrics are charted here.* |

Choose a graph's button to link the window to it.

### To start a new graph from an unlinked window {#new-graph requires=graph:create}

1. Right-click anywhere in the window.
2. Choose **New Graph window** (*Open a new Graph window and show it here*). A new, empty Graph window opens and this window is linked to it.

[[Esc]], a click elsewhere or leaving the browser window closes the menu without opening anything.

In the Table window, the line under the message says whether you can do this:

- **Tip:** *To start a new graph from here, open the context menu.* when **New Graph window** can be used;
- *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.* at the window limit (the menu item is greyed with the same text);
- nothing for a view-only account, and a right-click opens no menu.

The Chart window does the same: the tip only when **New Graph window** can be used, the limit text at the limit, and for a view-only account neither the tip nor the menu.

## The Table window {#table-window}

![A graph as a table](images/table-window.png "Nodes and links as rows; a click selects on the graph")

The Table window lists the linked graph's **Nodes** (entities) or **Links** as rows, one row each. Choose which with the tabs, and which part of the graph with **Scope**. Text notes on the graph are never rows, and theme lines are never link rows.

### The toolbar {#table-toolbar}

| Control | What it does |
| --- | --- |
| Counts | *… nodes · … links ·* and the scope in small letters (*drawn*, *selected* or *all*). |
| Run settings flag | Shown only when the graph's data came from a run made with an analyst's own settings, or whose settings were not recorded: **Own columns**, **Own column mapping**, **Own columns and column mapping**, **Own settings** or **Settings not recorded**. Point at it for the whole remark, for example *Run settings: not recorded, so it is not known whether own columns or an own column mapping were used.* Nothing is shown for the domain's settings, or for data not from a run. |
| Data warning | A flag when the graph is not whole or not up to date: see [Data warnings](#data-warnings). |
| **Linked graph** | The Graph window this table follows (see [Linking to a Graph window](#linking)). |
| **Nodes** / **Links** | Switches between entities and links. Each tab shows its count. Each tab keeps its own columns and sort. |
| **Scope** | **Drawn**, **Selected** or **All** (see [Scope](#scope)). Its tooltip says what the current one lists. |
| **Filter rows…** | Keeps the rows that contain the text you type (see [Filtering](#filter)). |
| **Save to STR results** | Only in a table linked to an STR alert's Graph window, for the analyst the alert is assigned to, once the alert has been analysed and until the feedback is sent. It extracts the alert's results again from the windows as they are now. A dot marks results that are out of date. Its tooltip says where things stand: *Save to …’s results: extract them from these windows*, *These windows changed since the results were saved: save again*, *The results are up to date with these windows* or *Saving to STR results…*. See [STR alerts](#alerts). |
| **Columns** | Chooses and orders the columns. Its tooltip reads *Columns: … of … shown*; it is highlighted while some are hidden. |
| **Follow selection** | On: when you select on the graph, the table scrolls the first selected row into sight. A selection you make in the table does not scroll it. Tooltip: *Follow selection: on (scrolls to what is selected on the graph)* or *Follow selection: off*. |
| **Export** | **Export CSV**, **Copy rows** or **Print table…** (see [Exporting](#export)). Not shown to view-only accounts. |
| **Refresh** | *Refresh: read the linked graph again.* Reads the rows again and goes back to the top of the list. |

### Data warnings {#data-warnings}

A warning flag beside the counts says that the rows may not be the whole or latest graph. Point at it for the reason.

| Flag | Tooltip | What to do |
| --- | --- | --- |
| **Still loading** | *The graph is still loading: figures change until it has finished.* | Wait for the Graph window to finish loading. |
| **Incomplete** | *The graph could not be loaded completely.* or *The Service delivered only part of this graph.* | Load the graph again in its Graph window before relying on the rows. |
| **Out of date** | *The graph has changed since its window was last shown. Show the Graph window to update what is drawn.* | Show the Graph window once (for example, its docked tab). Only with the scope **Drawn** or **Selected**. |
| **Run not finished** | *The graph was loaded while its run was still going, so it may lack what came after.* | Open the run's graph again once it has finished. |

### Scope {#scope}

| Scope | Rows |
| --- | --- |
| **Drawn** | What the graph draws now (after its limit, filters, timeline and hidden items). |
| **Selected** | What is selected on the graph. |
| **All** | Everything in the graph, drawn or not. |

The counts and the tab badges count only what the rows show, in every scope: text notes and theme lines are not counted.

A new Table window starts with the scope set in **Libraries ▸ Table defaults** (built in: **Drawn**).

### Columns {#columns}

Node rows start with **Label**, **ID**, **Type**, **Links** (the links in this scope) and **Flags**. Link rows start with **Label**, **From**, **To**, **Type** and **Flags**; **From** and **To** show the end's label, or its id when it has none. Then come the properties found in the data, in the order they were first found.

**Flags** lists a row's marks, separated by commas: **Alerted**, **Pinned**, **Group** and **Merged** (the last two for entities).

![The Columns chooser](images/table-columns.png "Tick columns to show them; the arrows move them")

### To choose the columns

1. Choose **Columns** in the toolbar.
2. Untick a column to hide it, tick it to show it. The last shown column cannot be unticked: it is greyed, and pointing at it reads *At least one column stays shown: show another before hiding this one.*
3. Use ↑ and ↓ to move a column up or down. ↑ is greyed on the first column and ↓ on the last.
4. **Show all, original order** shows every column again, in the order found.

[[Esc]] or a click outside closes the chooser. The choice is kept for each tab separately.

### Filtering {#filter}

Type in **Filter rows…** to keep the rows that contain the text. The match ignores upper and lower case, and looks only in the columns shown. The filter is kept with the window: the graph report's table uses it (see [The Graph window](#graph)), and a graph saved to **My graphs** keeps it. A restored workspace does not.

### Rows and keys {#rows}

| To | Do this |
| --- | --- |
| Sort by a column | Click its header (*Sort by …*). The first click sorts ascending (▲), the second descending (▼), the third removes the sort (the graph's order again). Numbers, dates and amounts sort by value; empty cells go last either way. Each tab keeps its own sort. |
| Select a row on the graph | Click it. It replaces the graph's selection. |
| Add a row to the selection, or take it out | [[Ctrl]]-click (or [[Cmd]]-click on a Mac) or [[Shift]]-click. A selected row is taken out again. [[Shift]] does not select a range. |
| Centre a row on the graph | Double-click it, or press [[Enter]] on it. It is selected and centred on the graph; items the drawing limit hides are shown first. When the Graph window is a docked tab not in front, it comes to the front to do it. |
| Select with the keyboard | [[Tab]] reaches the rows; [[Space]] selects the row, [[Ctrl+Space]] or [[Shift+Space]] adds or removes it. |

Rows selected on the graph are highlighted in the table. Empty cells show *—*; point at a cell for its whole value. Numbers are aligned to the right. With many columns, the table scrolls sideways.

The footer counts the rows listed, *… rows*, then *(of …)* when a filter is typed (the rows before the filter), then *· … selected* when some of the listed rows are selected. Its hint reads: *Click a row to select it on the graph · Ctrl/Cmd or Shift + click adds or removes it · double-click or Enter focuses it.*

### When there are no rows {#states}

| The window shows | Why | What to do |
| --- | --- | --- |
| *Loading the graph…* | The linked graph is still loading, or waits in the Service's queue. | Wait. |
| *The linked graph could not be loaded.*, with the reason below | The Graph window's load failed. | Load it again in the Graph window. |
| *The linked graph has no data yet.* | The graph is empty. | Load or draw the graph first. |
| *Waiting for the Graph window…* | With **Drawn** or **Selected**: the Graph window has not shown what it draws yet (a docked tab that was never in front). | Show the Graph window once, or choose **All**. |
| *Nothing selected on the graph. Select nodes there, or switch the scope.* (or *… Select links there, …*) | The scope is **Selected** and nothing of this tab's kind is selected. | Select on the graph, or choose another scope. |
| *No nodes in this scope.* / *No links in this scope.* | The scope holds no rows of this tab. | Choose the other tab or another scope. |
| *No rows match the filter.* | The filter text matches nothing. | Clear or change **Filter rows…**. |

While any of these shows, **Export** is greyed, and its tooltip says why, for example *Export: nothing to export. No rows match the filter.*

## Exporting {#export requires=graph:create}

**Export** takes the rows out of Linkx. Each export is recorded (see [Reference](#reference)).

| Item | What you get |
| --- | --- |
| **Export CSV** | *The rows as shown: filtered, sorted, the columns in sight.* A file named `LinkxTable_<title>_<nodes or links>_<yyyymmdd-hhmm>_CONFIDENTIAL.csv`: the window's title (up to 40 characters, other signs turned into dashes), the tab, and the date and time. It opens in a spreadsheet with names in any script, Amharic included. |
| **Copy rows** | *Tab-separated, to paste into a spreadsheet.* The same rows, copied. The first line is the marking *CONFIDENTIAL · For authorised investigation use only*; then the column headers and the rows. Tabs and line breaks inside a cell become spaces. |
| **Print table…** | *A PDF in the NBE frame: download it or print it.* Opens the **Print table** popup (see below). |

When the graph's data came from a run, every exported or copied row ends with a column **Run settings** saying what the run was made with, for example *the domain’s (…)*, *not recorded*, or the analyst's own columns or column mapping.

A cell that a spreadsheet would read as a formula (starting with =, +, -, @, a tab or a line break, and not a plain number) is written with an apostrophe in front, so it is kept as text and never run.

After **Copy rows**, the notice **Copy rows** says *… rows copied; paste them into a spreadsheet.* When the browser does not allow copying, it says *The browser did not allow copying. Export CSV instead.*

### To print the table, or save it as a PDF {#print requires=graph:create}

![Print table](images/table-print.png "Rows, columns and page, with a preview of the first page")

1. Choose **Export ▸ Print table…**. The **Print table** popup opens (*NBE LinkX Table*).
2. Under **Rows**, choose which rows go in. Each choice shows how many rows it holds.
3. Under **Columns**, tick the columns to print.
4. Under **Page**, choose the paper's direction.
5. Check the preview of page 1 on the right.
6. Choose **Print** (or press [[Enter]]) to open the PDF in a new tab, ready to print; or **Download PDF** to save it. The popup closes.

| Part | Choices |
| --- | --- |
| **Rows** | **As shown**: *Filtered and sorted as in the window.* **All in the scope**: *Without the filter.* **Selected on the graph**: *Only what is selected*: the graph's selection of this tab's kind, whatever the scope and the filter. Every choice keeps the window's sort. |
| **Columns** | **All** (half-ticked while only some are), with *… of …* chosen, then a box for each column in the window's order. Columns hidden in the window start unticked, marked *Hidden in the window*. |
| **Page** | **Auto**: *Landscape past 6 columns.* **Portrait**: *A4 upright.* **Landscape**: *A4 on its side.* |

The popup starts with the **Rows** and **Page** set in **Libraries ▸ Table defaults** (built in: **As shown** and **Auto**).

What the popup tells you:

- Under the preview: *… rows · … columns · A4 portrait* (or *landscape*), then *Page 1, as a preview; the column header repeats on every page.* With more than 5,000 rows it adds *The first 5,000 of … rows (the PDF says so).*
- While the preview is made it reads *Composing…*; *No preview* when it could not be made; *Choose a column to print.* when no column is ticked.
- With more columns than a page holds: *… columns: printed in about … page sets, Label repeated in each (no column narrower than 28 mm).* and *Landscape needs fewer.* (in portrait) or *Untick columns for fewer.*
- In the footer: *Print opens the PDF in a new tab, ready to print.*, and *Making the PDF…* while it is made.

**Download PDF** and **Print** are greyed while the PDF is made (*Making the PDF…*) and when no column is ticked (*Choose a column to print.*). While the PDF is made they read **Making…** and **Opening…**, and the popup cannot be closed.

**Cancel**, the × (*Close (Esc)*), [[Esc]] or a click outside the popup closes it without printing.

When you choose **Print**, a new tab opens at once, titled *Preparing the table…*, and fills with the PDF; the browser's print dialog follows. When the browser blocks the new tab, the PDF is downloaded instead, and the notice **Print table** says *The browser did not open a new tab: the PDF was downloaded instead; print it from there.* When the PDF cannot be made, the notice says *The PDF could not be made:* and the reason, and the new tab closes.

### The PDF {#pdf requires=graph:create}

- **File name:** `LinkxTable_<title>_<nodes or links>_<yyyymmdd-hhmm>.pdf`. The marking is on every page, not in the name.
- **Header,** on every page: the NBE logo; *LINK ANALYSIS · TABLE*; *Source:* with the graph's title, **Nodes** or **Links** and the scope (for example *Source: Graph · Links · Drawn scope*), followed by *· selected* for **Selected on the graph**, or by the filter in quotes for **As shown** with a filter typed; then the window's title, the number of rows (*first 5,000 of …* when cut) and the date and time.
- **Run settings:** when the data came from a run, the header always carries the run-settings remark in gold, for the domain's settings too (*Run settings: the domain’s (…)*), as the CSV and copied rows do.
- **The table:** the column header repeats on every page; numbers are aligned to the right; long values wrap in their cells. Columns are never narrower than 28 mm: those that do not fit continue on the next pages in sets, after all the rows, with **Label** repeated in each set. An empty table says *No rows*. Ethiopic text prints in its own font.
- **Footer and marking,** on every page: *CONFIDENTIAL · For authorised investigation use only*, *Page … / …*, and *Export record* with its number when the record was made in time. The CONFIDENTIAL watermark is across every page.

## Where a Table window starts {#defaults}

A new Table window takes its tab, scope, **Follow selection**, built-in columns and sort from **Libraries ▸ Table defaults**, kept for your account in this browser. It follows them until its first change; from then on it keeps its own. The **Print table** choices are not kept per window: **Rows** and **Page** are read from **Libraries ▸ Table defaults** each time you open **Print table…**, in every Table window, open ones too. Property columns come from each graph's data and are shown or hidden in the window itself. See [Table defaults](#libraries-defaults/table-defaults).

## The table elsewhere {#elsewhere}

- **The graph report:** **Generate report…** in the Graph window puts each linked Table window in the report as a table: its tab, scope, filter, shown columns in their order and sort, up to 2,000 rows. See [The Graph window](#graph).
- **STR alert results:** the Table windows linked to an alert's Graph window give the results' tables. Changing one marks the results out of date. For the alert's assignee, closing it asks **Close without saving?** while the results are out of date, or before they were ever extracted. See [STR alerts](#alerts/closing).
- **The right panel:** while a Table window is in front, the right panel's **Info**, **Filter** and **Settings** tabs act on the graph it follows. See [The Graph side panel and styling](#graph-panel).
- **Presentation:** a Table window in a presentation pane shows its rows as saved, without the toolbar, and its headers do not sort. A click selects a row in the pane only, not on the graph. Without a linked graph the pane says *This table has no linked Graph window.* See [Windows and tabs](#windows).

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Graph, Chart and Table windows open at once | 5 together |
| Table and Chart windows saved with a graph in My graphs, opened again | Up to 4, within the window limit |
| **Filter rows…** | 200 characters |
| Rows in **Print table…** | The first 5,000 |
| Columns on one page set of the PDF | 6 in portrait, 9 in landscape (**Auto** turns landscape past 6) |
| Column width in the PDF | 28 to 60 mm; longer values wrap |
| Rows in a graph report's table | Up to 2,000 |

See [Reference](#reference) for all the limits, and for how exports are marked and recorded.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Link a Graph window** or **The linked Graph window was closed** | The window is not linked, or its Graph window was closed. | Choose a graph from the list, or open one first. |
| **Open as table** greyed: *Open as table: the graph has no data yet* | The graph has nothing loaded or drawn. | Load or draw the graph first. |
| **Open as ▸ New Table** greyed: *Window limit reached: …* | Five Graph, Chart and Table windows are open. | Close a Graph, Chart or Table window. |
| The notice *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.* | The window limit is reached. | Close a Graph, Chart or Table window. |
| No tip, and no menu on a right-click, in an unlinked Table or Chart window | A view-only account cannot start a graph. | Open a graph from Reports, then **Open as table**. |
| *Waiting for the Graph window…* | The linked Graph window has not shown what it draws yet. | Bring the Graph window to the front once, or choose the scope **All**. |
| **Out of date** beside the counts | The graph changed while its window was not shown. | Show the Graph window once. |
| *Nothing selected on the graph. …* | The scope is **Selected** and nothing is selected. | Select on the graph, or switch the scope. |
| *No rows match the filter.* | The filter matches nothing in the shown columns. | Clear or change **Filter rows…**, or show the column that holds the text. |
| **Export** greyed: *Export: nothing to export. …* | The table shows no rows; the tooltip gives the reason. | Load or link a graph, or change the scope or the filter. |
| No **Export** menu | A view-only account. | Ask an administrator for graph access if you need it. |
| A column cannot be unticked | It is the last one shown. | Show another column first. |
| **Print** and **Download PDF** greyed: *Choose a column to print.* | No column is ticked. | Tick a column. |
| The PDF downloaded instead of opening in a tab | The browser blocked the new tab. | Print the downloaded file, or allow pop-ups for Linkx. |
| The filter is gone after a reload | A restored workspace keeps the window's settings, never its typed filter. | Type it again. To keep it, save the graph to **My graphs**. |

The messages of both windows are listed in [Messages and what to do](#messages/table-chart-messages).

## Related {#related}

- [The Chart window](#chart-window)
- [The Graph window](#graph)
- [Working on the graph](#graph-canvas)
- [STR alerts](#alerts)
- [My graphs](#my-graphs)
- [Libraries](#libraries)
- [Keyboard shortcuts](#shortcuts/table-keys)
