---
id: table-and-chart
title: Table and Chart windows
part: Analysts
order: 22
summary: The same graph as rows you can sort, filter and export, and as charts of its network measures.
windows: window/table, window/chart
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

A graph can also be read as a table and as charts. The **Table** window lists the graph's entities and links as rows. The **Chart** window measures the network: how big it is, who sits at its centre, how money flows and when things happened. Both follow the Graph window they are linked to: select a row or a bar and the same item is selected on the graph.

## Who can use them

Every account that can open a Graph window can open Table and Chart windows. A **view-only** account can read, sort, filter and select, but cannot export, add or close charts, or change their colours. The **Export** menu is not shown in either window; the other chart controls are disabled with the tooltip "Your account can view this graph, not change or export it."

Graph, Chart and Table windows together are limited to **5** open at a time.

## Opening them

- From the Graph window's toolbar: **Open as table** or **Open as chart**. The window opens linked to that graph; if one is open already, it comes to the front.
- From the Graph window's right-click menu: **Open as ▸ Table**, **Chart**, **New Table** or **New Chart**. **New Table** and **New Chart** always open another window.
- From the launcher. A window opened this way asks **Link a Graph window**: choose one of the open graphs. With none open, right-click and choose **New Graph window**.

## The Table window

![A graph as a table](images/table-window.png "Nodes and links as rows; a click selects on the graph")

### The toolbar

| Control | What it does |
| --- | --- |
| Counts | How many nodes and links are in the scope, and which scope. |
| Run settings flag | Whether the run behind the graph used the domain's settings. |
| **Linked graph** | The Graph window this table follows. Choose another, or show it. |
| **Nodes** / **Links** | Switches between entities and links. Each tab shows its count. |
| **Scope** | **Drawn**, **Selected** or **All** (see below). |
| **Filter rows…** | Keeps the rows containing the text you type. |
| **Save to STR results** | Only in a table linked to an STR alert's graph (see [STR alerts](#alerts)). |
| **Columns** | Chooses and orders the columns. Its tooltip says how many are shown. |
| **Follow selection** | On: the table scrolls to what is selected on the graph. |
| **Export** | **Export CSV**, **Copy rows** or **Print table…** |
| **Refresh** | Reads the linked graph again. |

### Scope

| Scope | Rows |
| --- | --- |
| **Drawn** | What the graph draws now, after its limit, filters, timeline and hidden items. |
| **Selected** | What is selected on the graph. |
| **All** | Everything in the graph, drawn or not. |

### Columns

Node rows start with **Label**, **ID**, **Type**, **Links** (links in this scope) and **Flags**. Link rows start with **Label**, **From**, **To**, **Type** and **Flags**. Then come the properties found in the data.

![The Columns chooser](images/table-columns.png "Tick columns to show them; the arrows move them")

### To choose the columns

1. Choose **Columns** in the toolbar.
2. Untick a column to hide it, tick it to show it. At least one column stays shown.
3. Use ↑ and ↓ to move a column.
4. **Show all, original order** puts every column back.

### Working with rows

- Click a column header to sort by it; click again to reverse.
- Click a row to select it on the graph. [[Ctrl]]-click or [[Shift]]-click adds rows.
- Double-click a row, or press [[Enter]], to centre it on the graph.

### Exporting

| Item | What you get |
| --- | --- |
| **Export CSV** | The rows as shown: filtered, sorted, with the columns in sight. The file is named like `LinkxTable_<title>_<nodes or links>_<date-time>_CONFIDENTIAL.csv` and opens in a spreadsheet with names in any script. |
| **Copy rows** | The same rows, tab-separated, to paste into a spreadsheet. |
| **Print table…** | A PDF in the NBE frame, to download or print. At most 5,000 rows. |

When the rows come from a run, every exported row carries a last column, **Run settings**, saying what the run was made with.

## The Chart window

![A graph as charts](images/chart-window.png "Network measures of the linked graph")

### The toolbar

| Control | What it does |
| --- | --- |
| Counts | Entities and links in the scope. |
| **Linked graph** | The Graph window the charts follow. |
| **Scope** | **Drawn**, **Selected** or **All**, as in the table. |
| **Generation** | **Automatic**: the starting charts (set in **Libraries ▸ Charts**) come up by themselves. **Manual**: you choose them with **New chart**. |
| **New chart** | Adds a chart (see below). |
| **Save to STR results** | Only for charts of an STR alert's graph. |
| **Colours** | The global control: **Colour by the schema** and **Schema**, for every chart at once. Each chart keeps its own controls too. |
| **Follow selection** | On: each chart zooms to what is selected on the graph. |
| **Export** | **Take snaps…** (A4 PNG pages) or **Print charts…** (A4 pages): all or some charts, two across or one each. |
| **Reset** | Removes every chart. |

### To add a chart

1. Choose **New chart**.
2. Click a chart's name to add it. A chart already on the board is ticked.
3. Or tick a category heading (**Global-Level Charts**, **Node-Level Charts**, **Edge-Level Charts**) to add all its charts at once; untick it to remove them.

![The New chart menu](images/chart-new-menu.png "Charts by level; a tick marks those on the board")

### The charts

Hover a chart's title for what it measures. Charts marked **Advanced** are specialist measures: read their footnote.

**Global-Level Charts** describe the network as a whole.

| Chart | What it measures |
| --- | --- |
| **Assortativity** (Advanced) | Whether linked entities have alike numbers of links, from -1 to 1. |
| **Reciprocity** | Share of links answered by a link back, overall and for each entity. |
| **Global Metrics** | Number of nodes and edges, density, average degree, average path length, diameter, clustering, transitivity, assortativity, reciprocity. |
| **Cohesion Metrics** | Connected components, largest component ratio, bridge edges, cut vertices, modularity, community count and density, network centralization. |
| **Temporal Metrics** | The network period by period, from the Graph window's timeline date field and slicing. |
| **Heat Matrix (Day × Hour)** | Links by weekday and hour of day. A cell selects its links. Dates without a time of day show the weekday only. |
| **Histogram** | Entities or links counted by a property you choose (**Count by**): numbers in ranges, dates by period, text by value. |
| **Degree Distribution** | How many entities have 1, 2, 3… links. A long tail shows hubs. |
| **Community Sizes** | The communities found in the scope, largest first. |

**Node-Level Charts** rank the entities.

| Chart | What it measures |
| --- | --- |
| **Degree Centrality** | Links each entity has in the scope. |
| **In / Out Degree** | Links arriving at and leaving each entity. |
| **Flow In / Out / Net** | Amount arriving and leaving, and the difference. In close to out with a small net suggests a pass-through. |
| **Fan-in / Fan-out** | Distinct entities sending to and receiving from each entity. Many in, one out collects; one in, many out spreads. |
| **Betweenness Centrality** | How often an entity lies on the shortest paths between others: brokers and bridges. |
| **Closeness Centrality** | How near an entity is to all the others. |
| **Eigenvector Centrality** | How well connected an entity is to other well-connected entities. |
| **PageRank** | Importance from the incoming links of important entities. |
| **Clustering Coefficient** | How many of an entity's neighbours are linked to each other. |
| **HITS (Authority / Hub Scores)** (Advanced) | Authorities receive links from good hubs; hubs link to good authorities. |
| **Constraint (Structural Holes)** (Advanced) | Low for brokers between unconnected neighbours. |
| **Ego Network Size / Density** | An entity with its neighbours: how many, and how densely linked. |
| **K-Core Number** | The deepest core an entity belongs to. |

**Edge-Level Charts** rank the links.

| Chart | What it measures |
| --- | --- |
| **Edge Betweenness** | How often a link lies on the shortest paths: bridges. |
| **Edge Weight** | Each link's weight or value. |

### Working with a chart

- Click a bar or point to select its item on the graph. [[Ctrl]]-click or [[Shift]]-click adds; double-click centres it on the graph. A pin marks what is selected.
- Hold [[Ctrl]] and scroll to zoom a chart; [[Ctrl]] + drag slides it. Scrolling without [[Ctrl]] scrolls the board.
- Each chart has its own **Colour** switch and schema, **Full screen** and **Close**. In full screen, **Return** (or [[Esc]]) goes back.

### Colours

With colour on, a chart's values are coloured along its schema, from the smallest to the largest. With colour off they are shades of grey. The schemas are **Viridis** (the default), **Inferno**, **Magma**, **Coolwarm**, **Sunset**, **Emerald**, **Ocean**, **Pastel**, **Cubehelix** and **Grayscale**.

## Limits

| Limit | Value |
| --- | --- |
| Graph, Chart and Table windows open at once | 5 |
| Rows in **Print table…** | 5,000 |
| Filter text | 200 characters |
| **Global Metrics**, **Betweenness Centrality**, **Closeness Centrality**, **Edge Betweenness** | up to 5,000 entities in the scope |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Link a Graph window** | The window is not linked, or its graph was closed (**The linked Graph window was closed**). | Choose a graph from the list, or open one first. |
| "Nothing selected on the graph…" | The scope is **Selected** and nothing is selected. | Select on the graph, or switch the scope. |
| **No rows match the filter.** | The filter text matches nothing. | Clear or change **Filter rows…**. |
| **Waiting for the Graph window…** | The linked graph has not published what it draws yet (a docked window that is not shown). | Bring the Graph window to the front once, or choose the scope **All**. |
| **The linked graph could not be loaded.** | The Graph window's load failed. | Load it again in the Graph window. |
| "… is limited to 5,000 entities; this scope has n. Draw fewer, or choose Drawn or Selected." | A heavy measure on a large scope. | Narrow the scope. |
| "You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another." | The window limit is reached. | Close a Graph, Chart or Table window. |
| **Export** greyed | Nothing to export yet. | Load or link a graph with rows. |
| No **Export** menu; **New chart** or **Colours** greyed | A view-only account. | Ask an administrator for graph access if you need it. |

## Related

- [The Graph window](#graph)
- [Alerts, pinned evidence and groups](#graph-cards)
- [STR alerts](#alerts)
