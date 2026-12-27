---
id: chart-window
title: The Chart window
part: Analysts
order: 22.1
summary: The network measures of a linked graph as charts: the toolbar, adding charts, every chart and measure, working with charts, colours, snaps, printing and PDF.
windows: window/chart
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The **Chart** window measures the network of the Graph window it is linked to: how big it is, how it holds together, who sits at its centre, how money flows and when things happened. Each measure is a chart on a card. The charts follow the graph: select a bar and the same entity or link is selected on the graph.

For who can open Table and Chart windows, how to open them and how to link one to a Graph window, see [Table and Chart windows](#table-and-chart).

![A graph as charts](images/chart-window.png "Network measures of the linked graph")

## Who can use it {#who}

Every account that can open a Graph window can use a Chart window.

- With full graph access (permission to create graphs) you can add, close and reset charts, change their colours and export them.
- A **view-only** account can read the charts, change the **Scope**, turn **Follow selection** on or off, choose the linked graph, select on the charts and use full screen. It cannot add, close or reset charts, change colours or export. See [What a view-only account sees](#view-only).

The measures are worked out in your browser, from the graph the Graph window holds. Nothing is sent to the Service to compute them.

## The window at a glance {#at-a-glance}

- A new window is titled **Chart**. You can rename it like any window (see [Windows](#windows)).
- The toolbar runs along the top. Under it are the data flags, when there is something to warn about, and then the board of chart cards.
- The footer reads, for example, "4 charts · 2 selected on the graph", and the hint "Click a bar to select it on the graph · Ctrl / Shift + click adds · double-click focuses it · a pin marks what is selected: click it to zoom".
- A Chart window that is not linked shows **Link a Graph window** (or **The linked Graph window was closed**). See [Table and Chart windows](#table-and-chart).
- A docked Chart window that is not shown does not follow the graph or its selection. When you show it again, it catches up once.

## The toolbar {#toolbar}

| Control | What it does |
| --- | --- |
| Counts | "*n* entities · *n* links in scope": what the charts measure. The analyst's text notes and theme lines are never counted. |
| Run settings flag | Shown when the graph's run used own columns or an own column mapping, or its settings were not recorded. Its tooltip says what the run was made with. See [Flags above the charts](#flags). |
| Data flag | **Still loading**, **Incomplete**, **Out of date** or **Run not finished**. See [Flags above the charts](#flags). |
| **Linked graph** | Shows the title of the Graph window the charts follow (tooltip "Linked to *title*"). Choose another open Graph window to follow it instead, or **Show graph** to bring the linked one to the front. |
| **Scope** | **Drawn**, **Selected** or **All**: what the charts measure. See [Scope](#scope). |
| **Generation** | **Automatic** or **Manual**: how charts come up. Not shown to view-only accounts. See [Generation](#generation). |
| **New chart** | Opens the menu of charts. See [Adding charts](#new-chart). |
| **Save to STR results** | Only in a Chart window linked to an STR alert's graph, for the alert's assignee, while the alert is **Analysed** or **Feedback failed**. Saves the alert's results again from its windows as they are now. See [STR alerts](#alerts/save-str-results). |
| **Colours** | The global control for every chart. See [Colours](#colours). |
| **Follow selection** | On: each chart zooms to what is selected on the graph. See [Follow selection](#follow). |
| **Export** | **Take snaps…** ("A4 PNG pages: all or some charts, two across or one each") and **Print charts…** ("A4 pages: all or some charts, two across or one each"). Not shown to view-only accounts. See [Snaps, printing and PDF](#export). |
| **Reset** | Removes every chart, after asking. See [Removing charts](#removing). |

### Scope {#scope}

| Scope | What the charts measure |
| --- | --- |
| **Drawn** | What the graph draws now (after its limit, filters, timeline and hidden items). |
| **Selected** | What is selected on the graph: the selected entities, and only the drawn links among them. |
| **All** | Everything in the graph, drawn or not. |

In every scope, the analyst's text notes are not entities and theme lines are not links: they are never measured. A new window starts with the scope set in **Libraries ▸ Chart defaults** (built in: **Drawn**).

With **Selected** and nothing selected on the graph, the board reads "Nothing selected on the graph. Select entities there, or switch the scope." Your charts are kept: they come back as soon as something is selected.

### Generation {#generation requires=graph:create}

The **Generation** button shows the current choice. Its tooltip names it with its hint.

| Choice | Hint | What happens |
| --- | --- | --- |
| **Automatic** | "The starting charts (Libraries ▸ Chart defaults) come up by themselves once linked" | Once the window is linked to a graph, the starting charts set in **Libraries ▸ Chart defaults** come up (built in: the 9 Global-Level Charts). This happens once for each linked graph: a chart you close afterwards stays closed. Switching to **Automatic** adds the missing starting charts at once. |
| **Manual** | "You choose: a whole category, or one chart at a time (New chart)" | Charts come up only when you add them. Switching to **Manual** leaves the board as it is. |

A new window starts with the generation set in **Libraries ▸ Chart defaults** (built in: **Automatic**). See [Libraries](#libraries).

### Follow selection {#follow}

The tooltip reads "Follow selection: on (each chart zooms to what is selected on the graph)" or "Follow selection: off".

When it is on and you select on the graph, each bar, line and scatter chart moves its zoom to bring the first selected item into view, keeping the width it shows. The Histogram, Degree Distribution, Community Sizes, the Heat Matrix, Assortativity, the figures cards and Temporal Metrics do not move. A new window starts with **Follow selection** as set in **Libraries ▸ Chart defaults** (built in: on).

## Flags above the charts {#flags}

The charts are only as good as the graph they read. When the graph is not whole or not current, a flag says so. Point at it for the reason.

| Flag | Tooltip | What to do |
| --- | --- | --- |
| **Still loading** | "The graph is still loading: figures change until it has finished." | Wait for the Graph window to finish. |
| **Incomplete** | "The graph could not be loaded completely." or "The Service delivered only part of this graph." | Read the figures as partial. Load the graph again in its Graph window. |
| **Out of date** | "The graph has changed since its window was last shown. Show the Graph window to update what is drawn." | Bring the Graph window to the front once. |
| **Run not finished** | "The graph was loaded while its run was still going, so it may lack what came after." | Load the graph again when the run has finished. |

**The run settings flag.** When the run behind the graph used own columns or an own column mapping, the flag shows that mark (in the warning colour); when its settings were not recorded, it reads **Settings not recorded**. Its tooltip gives the full text, for example "Run settings: not recorded, so it is not known whether own columns or an own column mapping were used." The same remark is printed on every snap and print page. See [Run settings](#report-record/run-settings).

## Adding charts {#new-chart requires=graph:create}

![The New chart menu](images/chart-new-menu.png "Charts by level; a tick marks those on the board")

**New chart** opens a menu of every chart, in three levels: **Global-Level Charts** (9), **Node-Level Charts** (13) and **Edge-Level Charts** (2). The number beside each heading is how many charts it holds.

### To add one chart {#add-one}

1. Choose **New chart** in the toolbar.
2. Point at a chart's name to read what it measures.
3. Click the name. The chart is added **at the top** of the board and the menu closes.

A chart already on the board is ticked (✓) and cannot be added again ("Already on the board"). Charts marked **Advanced** are specialist measures: read their footnote for what they show.

### To add or remove a whole level {#add-level}

1. Choose **New chart**.
2. Click a level heading. Its box is empty when none of its charts is on the board, partly filled when some are, and ticked when all are.
   - Not ticked: "Show every global-level chart (9)" (and so on). Every missing chart of that level is added. The menu stays open.
   - Ticked: "Remove every global-level chart". Linkx asks first: **Remove every global-level chart?** "The 9 global-level charts on this board are removed. This cannot be undone." Choose **Remove**, or **Keep** to leave them.

### Using the menu from the keyboard {#menu-keys}

| Key | What it does |
| --- | --- |
| [[↑]] / [[↓]] | Moves through the headings and charts (round from the last to the first). |
| [[Home]] / [[End]] | The first / last entry. |
| [[Enter]] or [[Space]] | Adds the chart, or ticks or unticks the heading. |
| [[Esc]] | Closes the menu and returns to **New chart**. |
| [[Tab]] | Leaves the menu and closes it. |

The first entry has the focus when the menu opens. A click outside the menu also closes it.

### When New chart is greyed {#new-chart-greyed}

Point at the button for the reason.

| Tooltip | Why | What to do |
| --- | --- | --- |
| "Your account can view this, not change or export it." | A view-only account. | Ask an administrator for graph access if you need it. |
| "New chart: the graph is still loading. Charts can be added once it has loaded." | The linked graph is loading. | Wait. |
| "New chart: the linked graph could not be loaded, so there is nothing to chart." | The Graph window's load failed. | Load it again in the Graph window. |
| "New chart: the linked graph has no data yet, so there is nothing to chart." | The linked graph is empty. | Load data into the Graph window. |
| "New chart: waiting for the Graph window. Charts can be added once it is shown." | The scope is **Drawn** or **Selected** and the Graph window has not yet shown what it draws. | Bring the Graph window to the front once, or choose the scope **All**. |

## Removing charts {#removing requires=graph:create}

![Remove every chart?](images/chart-reset-confirm.png "Reset asks first: Keep or Remove")

- **Close** (×) on a card removes that chart at once. You can add it again from **New chart**.
- **Reset** in the toolbar removes every chart. Linkx asks first: **Remove every chart?** "The *n* charts on this board are removed. This cannot be undone." Choose **Remove**, or **Keep**. With no charts, **Reset** is greyed ("Reset: no charts to remove.").
- Unticking a level heading in **New chart** removes that level's charts, after asking (see [To add or remove a whole level](#add-level)).

## The board {#board}

| The board shows | When |
| --- | --- |
| **Loading the graph…** | The linked graph is loading or waiting its turn, and nothing is drawn yet. |
| **The linked graph could not be loaded.** | The Graph window's load failed. Its own message is shown below. |
| **The linked graph has no data yet.** | The linked graph is empty. |
| **Waiting for the Graph window…** | The scope is **Drawn** or **Selected** and the Graph window has not yet shown what it draws (for example a docked Graph window that was never shown). |
| "Nothing selected on the graph. Select entities there, or switch the scope." | The scope is **Selected**, nothing is selected and there are charts on the board. |
| **No charts yet** | No chart is on the board. It adds "Each chart measures the linked graph in its scope; selecting on a chart selects on the graph." and "**Tip:** To create a chart, choose **New chart** in the toolbar." |
| The chart cards | Otherwise. New charts come first. |

The board keeps its scroll position and the finished charts while you switch docked tabs, so they show at once. They are cleared when the window is closed and when you sign out.

## A chart card {#card}

Each card shows, from the top:

- **The level and form**, small above the title: **Network**, **Entities** or **Links**, then **Bars**, **Line**, **Scatter**, **Series**, **Figures**, **Over time**, **Distribution** or **Heat matrix**.
- **The title.** Point at it for what the chart measures. An **Advanced** tag marks a specialist measure ("A specialist network measure: read its footnote for what it shows.").
- **The controls** at the right: **Count by** (Histogram only), the colour switch and schema (not on the figures cards), **Full screen** and **Close**.
- **The key figures**, a strip of numbers about the chart (see [Key figures](#key-figures)).
- **The chart.**
- **The footnote**: what was measured and what was left out, or else what the chart measures. Point at it to read it whole. See [Footnotes](#footnotes).

Each card is washed in its own colour along its schema. The colour is given when the card is created and kept when other cards come and go, so you can tell cards apart.

### Key figures {#key-figures}

| Chart | Key figures |
| --- | --- |
| Bars, lines and scatters of entities or links | **Entities** (or **Links**): how many were measured; **Highest** (with its name); **Mean**; **Lowest**. On a chart with several series, the first series' name is added, as in **Highest (In)**. |
| **Reciprocity** | **Overall reciprocity** first, then as above. |
| **Assortativity** | **Degree assortativity** first, then **Links**: how many links were plotted. |
| **Histogram**, **Degree Distribution**, **Community Sizes** | **Entities**, **Links** or **Members**: the total; **Bars**; **Largest** (with its bar). |
| **Heat Matrix (Day × Hour)** | **Dated links**; **Busiest** (with its day and hour); **Undated**, when some links have no date. |
| **Temporal Metrics** | **Periods**; **Dated links**; **Undated**, when some links have no date. |

**Selected** comes first, highlighted, when something selected on the graph is on the chart:

- one entity or link: its value and "#*rank* of *n* · *name*";
- several: **Selected (*n*)** with their mean;
- on a Histogram, Degree Distribution or Community Sizes chart: the bar it is in ("*name* · in *bar*"), or "in *n* bars";
- on the Heat Matrix: the selected links, in their cell or "in *n* cells".

The **Global Metrics** and **Cohesion Metrics** cards have no strip: they are figures themselves (see [Global Metrics](#global-metrics) and [Cohesion Metrics](#cohesion-metrics)).

### Card states and errors {#card-states}

| The card shows | Why | What to do |
| --- | --- | --- |
| **Computing…** | The measure is being worked out. | Wait. Large scopes take longer. |
| "Nothing to chart in this scope." | The scope holds nothing this chart can measure (for example no links). | Choose another scope, or draw more. |
| "*Chart* is limited to 5,000 entities; this scope has *n*." followed by advice | A heavy measure on a large scope (see [Limits](#limits)). With **All**: "Draw fewer, or choose Drawn or Selected."; with **Drawn**: "Draw fewer, or choose Selected."; with **Selected**: "Select fewer on the graph." | Narrow the scope as the advice says. |
| "PageRank did not settle for this graph; try another scope." (or "HITS did not settle…") | The calculation did not reach a stable answer. | Choose another scope. |
| "No dated links in this scope: the Graph window’s timeline finds no date field on them." | **Temporal Metrics** found no dates. | Choose a **Date field** in the Graph window's timeline, or another scope. |
| "The chart could not be computed." | The calculation in the background stopped. | Close the chart and add it again; if it keeps failing, reload the page. |
| "The chart library could not be loaded." | The drawing part of the page did not load. | Reload the page. |

A figure that cannot be worked out (for example **Assortativity** when every entity has the same number of links, or **Modularity** with no links) shows as **—**.

## The charts {#charts}

Point at a chart's title, or at its name in **New chart**, for the same short description as below.

### Global-Level Charts {#global-charts}

These describe the network as a whole.

| Chart | What it shows |
| --- | --- |
| **Assortativity** (Advanced) | Whether linked entities have alike numbers of links (Newman's degree assortativity, from -1 to 1). Each link is a point at its two ends' numbers of links (axes **Degree (one end)** and **Degree (other end)**). Above 0, busy entities link to busy ones; below 0, busy entities link to quiet ones. |
| **Reciprocity** | The share of links answered by a link back: overall (**Overall reciprocity**), and a bar for each entity. |
| **Global Metrics** | Ten figures about the network's size, density, distances, clustering, assortativity and reciprocity. See [Global Metrics](#global-metrics). |
| **Cohesion Metrics** | Eight figures about how the network holds together: parts, bridges and cut points, communities and centralization. See [Cohesion Metrics](#cohesion-metrics). |
| **Temporal Metrics** | The network period by period, by the Graph window's timeline **Date field** and slicing. Lines (left axis **Measures**): **Entity churn** and **Link churn** (how much of the network changes from one period to the next), **Density**, **Centralization** and **Modularity**. Pale bars (right axis **Links**): the links in each period. A link without a date of its own takes the later date of its two ends. |
| **Heat Matrix (Day × Hour)** | Links by weekday (Mon to Sun) and hour of day (00:00 to 23:00), by the timeline's date field. A cell selects its links. When no date has a time of day, there is one column, **All day**: by weekday only. A colour scale is shown under it. |
| **Histogram** | Entities or links counted by a property you choose with **Count by**: numbers in ranges, dates by period, text by value. A bar selects its items. See [Count by](#count-by). |
| **Degree Distribution** | How many entities have 1, 2, 3… links (axes **Links** and **Entities**). A long tail shows hubs. When the largest bar is 50 times the smallest or more, the scale is logarithmic. A bar selects its entities. |
| **Community Sizes** | The communities **Analyze ▸ Detect Communities** finds over the scope, largest first (**C1**, **C2**…). Entities that belong to no community of two or more share one bar, **Alone**. A bar selects its members. |

### Global Metrics {#global-metrics}

Point at a figure for its meaning. **Global Metrics** is limited to 5,000 entities.

| Figure | Meaning |
| --- | --- |
| **Number of Nodes** | Entities in the scope. |
| **Number of Edges** | Links in the scope (theme lines left out). |
| **Density** | Linked pairs out of all possible pairs, from 0 to 1. |
| **Average Degree** | Links per entity (the **Degree Centrality** average). |
| **Average Path Length** | Mean steps between entities that can reach each other. |
| **Diameter** | The longest of those shortest paths. |
| **Average Clustering Coefficient** | The mean of each entity's clustering coefficient. |
| **Transitivity** | Closed triangles out of all connected triples: how often two partners of one entity are also linked. |
| **Assortativity** | Degree assortativity: positive when hubs link to hubs. |
| **Reciprocity (directed)** | Links answered by a link back. |

### Cohesion Metrics {#cohesion-metrics}

| Figure | Meaning |
| --- | --- |
| **Connected Components** | Separate parts of the network. |
| **Largest Component Ratio** | Share of entities in the largest part. |
| **Bridge Edges** | Links whose removal splits a part. |
| **Cut Vertices** | Entities whose removal splits a part (the same as **Analyze ▸ Cut Points** on the graph). |
| **Modularity** | How cleanly the communities separate: near 0, not at all; towards 1, cleanly. |
| **Community Count** | Communities, as **Analyze ▸ Detect Communities** finds them (lone entities count as their own). |
| **Community Density** | Mean density inside communities of two or more. |
| **Network Centralization** | How much the links gather on one entity (degree centralization, from 0 to 1): 1 is a star around one entity. |

### Node-Level Charts {#node-charts}

These rank the entities, largest first.

| Chart | What it shows |
| --- | --- |
| **Degree Centrality** | Links each entity has in the scope. Parallel links each count. |
| **In / Out Degree** | Links arriving at (**In**) and leaving (**Out**) each entity. |
| **Flow In / Out / Net** | The amount arriving at (**In**) and leaving (**Out**) each entity, and the difference (**Net**). Amounts come from the property chosen as **Total of** under **Aggregate links** in the Graph window's settings, else from a *weight* or *value* field. In about equal to out, with a small net, suggests a pass-through. Entities without flow are left out. |
| **Fan-in / Fan-out** | Distinct entities sending to (**Fan-in**) and receiving from (**Fan-out**) each entity; parallel links count once. Many in, one out collects; one in, many out spreads. |
| **Betweenness Centrality** | How often an entity lies on the shortest paths between others: brokers and bridges. Normalized, from 0 to 1. Limited to 5,000 entities. |
| **Closeness Centrality** | How near an entity is to all the others. Harmonic, so separate parts of the network still count. Limited to 5,000 entities. |
| **Eigenvector Centrality** | How well connected an entity is to other well-connected entities. The largest is 1. Drawn as a line. |
| **PageRank** | Importance from incoming links of important entities (damping 0.85; the values add up to 1). |
| **Clustering Coefficient** | How many of an entity's neighbours are linked to each other, from 0 to 1. Drawn as points. |
| **HITS (Authority / Hub Scores)** (Advanced) | **Authority**: receives links from good hubs. **Hub**: links to good authorities. Each series adds up to 1. |
| **Constraint (Structural Holes)** (Advanced) | Burt's constraint: low for brokers between neighbours that are not linked to each other. Entities without links have none and are left out. Drawn as points. |
| **Ego Network Size / Density** | An entity with its neighbours: how many they are, the entity included (**Size**), and how densely they are linked (**Density**, on a second axis). |
| **K-Core Number** | The deepest core an entity belongs to: a k-core is a group in which every member has at least *k* links to other members. |

### Edge-Level Charts {#edge-charts}

These rank the links. A link is named "*From* → *To* (*label*)".

| Chart | What it shows |
| --- | --- |
| **Edge Betweenness** | How often a link lies on the shortest paths between entities: bridges. Normalized. Parallel links share their pair's value. Limited to 5,000 entities. |
| **Edge Weight** | Each link's weight, from the property chosen as **Total of** under **Aggregate links** in the Graph window's settings, else its *weight* or *value* field. The series is named **Weight (*property*)**. |

### Footnotes {#footnotes}

The footnote says what a chart was made from and what it left out. Among them:

| Chart | Footnote |
| --- | --- |
| **Temporal Metrics** | "*Daily* periods of *field*" (Hourly, Daily, Weekly, Monthly, Quarterly or Yearly), with, where they apply, "*n* links without a readable date left out", "*n* links take the date of an entity" and "wider periods than asked, to fit every link". |
| **Heat Matrix (Day × Hour)** | "From *field*", "dates have no time of day: by weekday only", "*n* undated links left out", "*n* links take the date of an entity", or "no dated links in this scope" / "no date field found on these links". |
| **Histogram** | "Ranges of *step*; *n* non-numeric values left out.", "By day" or "By month; *n* values not read as a date left out.", "*n* distinct values; the 25 most used shown, the rest as Other.", "Every value by *property* is *value*." or "Choose a property to count by." |
| **Community Sizes** | "*n* communities of two or more; *n* entities alone." |
| **Flow In / Out / Net** | "Amounts from *property*; *n* links without one left out." or "No link has an amount (*property*): set the Graph window’s weight (link aggregation total)." |
| **Edge Weight** | "*n* links without a readable amount left out." |

Other charts show their description as the footnote.

## Working with a chart {#working}

### Selecting on the graph {#selecting}

- **Click** a bar or point: its entity (or link, on a link chart) is selected on the graph, in place of what was selected.
- [[Ctrl]]-click, [[Cmd]]-click or [[Shift]]-click: adds it to the selection. When everything you click is already selected, it is taken out.
- On the **Histogram**, **Degree Distribution** and **Community Sizes**, a bar selects all its items; on the **Heat Matrix**, a cell selects all its links.
- **Double-click**: centres the item on the graph. When the Graph window cannot, it is brought to the front.
- Selecting an entity on the graph also marks its links on the link charts (**Assortativity**, the **Heat Matrix**, **Edge Betweenness**, **Edge Weight**).

Selection works for view-only accounts too.

### Pins {#pins}

Each selected item on a chart gets a pin in its own colour (the node's colour, else the theme's selection colour), and its bar takes that colour. At most 30 pins are drawn on a chart. With 3 selected items or fewer, each pin carries a callout with its name and value. Click a pin to zoom the chart to about 15 items around it.

### Hovering {#hover}

Pointing at a bar or point shows its name and value, for example "*name* **value**". On a bar of a distribution: "*bar* **n** entities · click to select". On the Heat Matrix: "*Day* *hh*:00 **n** links · click to select". On a pin: "*name* · selected · click to zoom".

Entities are named by their label, else their ID.

### Zooming {#zooming}

- Hold [[Ctrl]] and scroll over a chart to zoom it; [[Ctrl]] + drag slides it. Scrolling without [[Ctrl]] scrolls the board, and the chart shows the hint "Hold Ctrl and scroll to zoom · Ctrl + drag to slide".
- A chart with more than 60 bars opens zoomed on the 60 largest, with a slider underneath for the rest (a distribution: more than 30 bars).

### Full screen {#full-screen}

**Full screen** on a card makes it fill the board. **Return** ("Return (Esc)") or [[Esc]] goes back. Full screen works for view-only accounts too.

### Count by {#count-by}

The **Histogram** card has a **Count by** list. Its two groups are **Links by** and **Entities by**; each starts with **Type**, then the properties found on the links or entities in the scope (the first 2,000 of each are looked at to find them). It starts on links by **Type**.

How the values are counted:

- mostly numbers: in ranges of an even step (about 5 to 20 bars);
- mostly dates: by day when they span two months or less, else by month;
- otherwise by value: the 25 most used, the rest in one bar, **Other (*n*)**. Account numbers and other IDs are counted by value, not in ranges;
- empty values: their own bar, **(empty)**.

## Colours {#colours}

**Per chart.** Each card (except **Global Metrics** and **Cohesion Metrics**) has a colour switch ("Colour by the schema (off: grey by value)") and a schema list. With colour on, values are coloured along the schema from the smallest to the largest. With colour off, they are shades of grey: the higher the value, the lighter. A missing value is light grey. Selected items keep their own colour either way.

**For every chart.** **Colours** in the toolbar ("Colours: the global control, for every chart") opens **Global control**: **Colour by the schema** and **Schema** set every card at once, and the cards you add next. "Sets every chart; each card keeps its own controls." With no charts it is greyed ("Colours: no charts yet. Add one with New chart.").

The schemas are **Viridis** (the default), **Inferno**, **Magma**, **Coolwarm**, **Sunset**, **Emerald**, **Ocean**, **Pastel**, **Cubehelix** and **Grayscale**. On **Temporal Metrics** each line takes its own colour along the schema; the **Heat Matrix** uses five steps of it, with a scale underneath.

New windows start with colour on or off, and the schema, as set in **Libraries ▸ Chart defaults** (built in: colour on, **Viridis**). See [Chart defaults](#libraries-defaults/chart-defaults).

## Snaps, printing and PDF {#export requires=graph:create}

**Export ▸ Take snaps…** makes A4 PNG pictures of the charts. **Export ▸ Print charts…** makes the same A4 pages to print, or to download as one PDF. Both open one popup. With no charts, **Export** is greyed ("Export: no charts yet. Add one with New chart.").

### To take snaps or print the charts {#to-export}

1. Draw the charts as you want them on paper: colours, zoom and selection pins are pictured as they are.
2. Choose **Export ▸ Take snaps…** or **Export ▸ Print charts…**.
3. Under **Charts**, untick the charts to leave out.
4. Under **Snap** (or **Layout**), choose **Group** or **Individual**.
5. Under **Entities**, choose how entities are named, if not by their label.
6. Check the preview, then choose **Take snap** / **Take *n* snaps**, or **Print** / **Print *n* pages**, or **Download PDF**. [[Enter]] does the same as the main button.

### The popup {#export-popup}

The popup is titled **Take snaps** or **Print charts**, with the frame's name, **NBE LinkX Chart Snap**. × ("Close (Esc)"), [[Esc]] or a click outside closes it, except while it is working.

| Part | What it holds |
| --- | --- |
| **Charts** | **All**, with "*n* of *m*", and each chart with its level (**Global**, **Node** or **Link**). A chart not drawn yet is greyed and reads **Drawing…** ("Still being drawn: it can be pictured once shown"). With no chart drawn, **All** is greyed ("No chart is drawn yet: a chart can be pictured once it is shown."). |
| **Snap** (snaps) or **Layout** (print) | **Group**: "Two across A4 pages" (six charts a page). **Individual**: "One A4 page per chart", at the page's full width. |
| **Entities** | **Identify entities by**: **Label (else the node ID)**, or a property. "The column that names each entity on the pages: along the charts, on the selection pins and in link names. Entities without a value keep their label." |
| Preview | **Group**: the first page as it will be. **Individual**: up to 6 charts, and "+*n* more". It reads **Composing…** while it is made, **No preview** when it cannot be, and "Choose a chart to picture." with nothing chosen. |
| Caption | "*n* charts · *n* A4 pages (PNG)" (print: without "(PNG)"), and "As drawn now (colours, zoom, selection pins), in the NBE LinkX Chart Snap frame." |
| Footer | The hint "A4 pages, two charts across, six a page." or "A4 pages, one chart each, full width."; while working, "Making the pictures…", "Preparing the pages…" or "Making the PDF…". Buttons **Cancel**, **Download PDF** (print only; "Making…" while it works) and the main button (**Take snap**, **Take *n* snaps**, **Print**, **Print *n* pages**; "Taking…" or "Printing…" while it works). The buttons are greyed while it works or when no chart is chosen. |

### What you get {#export-output}

| Choice | Result |
| --- | --- |
| Take snaps, **Group** | One PNG per page, named `ChartSnap_<window>_<yyyymmdd-hhmm>.png`, with `_p1of3` and so on when there are several pages. |
| Take snaps, **Individual** | One PNG per chart, named `ChartSnap_<window>_<chart>_<yyyymmdd-hhmm>.png`. |
| **Print** | The pages open in your browser's print dialog. |
| **Download PDF** | One PDF of the pages, named `LinkxCharts_<window>_<yyyymmdd-hhmm>.pdf`. |

In file names, the window and chart names keep letters and digits only (other characters become "-"), up to 40 characters each.

On paper the charts are drawn dark on white, with entity names along the axis (at an angle; names that would overlap are left out). The zoom is kept and the slider is not drawn.

### The page frame {#page-frame}

Every page, PNG, print or PDF, is in the **NBE LinkX Chart Snap** frame:

- a navy header with the NBE logo and, at the right, "LINK ANALYSIS · CHART SNAP", "Source: *graph* · *Scope* scope" (for example "Drawn scope") and "*window* · *n* charts · *date and time*";
- under these, in gold, the **run-settings remark** ("Run settings: …") when the graph's run used own columns or an own column mapping, or its settings were not recorded;
- a white body with a diagonal **CONFIDENTIAL** watermark;
- a navy footer: "CONFIDENTIAL · For authorised investigation use only", and "Page *x* / *y*" when there are several pages.

A page that cannot be framed is never given out bare: it is left out, and the notice below names it. Each snap, print or PDF is recorded as an export (see [Reference](#reference)).

### Notices {#export-notices}

The notices are titled **Take snaps** or **Print charts**.

| Notice | Why | What to do |
| --- | --- | --- |
| "No chart to capture yet." | None of the chosen charts could be pictured. | Show the charts first, then try again. |
| "The charts could not be drawn on a page. Try Individual." | **Group** could not compose a page. | Choose **Individual**. |
| "The charts could not be drawn on a page." | **Individual** could not frame any page. | Try again; reload the page if it keeps failing. |
| "1 chart could not be drawn in time and is not in the snap: *chart*." (or "*n* charts … are not in the print / PDF: …") | A chart's picture was not ready within 3 seconds. The rest were made. | Show the named charts, then export them again. |
| "The snap could not be made: *reason*." (or print, PDF) | A step failed, for example "The chart drawing library could not be loaded." | Try again; reload the page if it keeps failing. |

## What a view-only account sees {#view-only}

A view-only account (without permission to create graphs) reaches a Chart window from a graph it opened from Reports (**Open as chart**). In it:

- **New chart**, **Colours** and **Reset** are greyed with the tooltip "Your account can view this, not change or export it.", and so are each card's colour switch, schema list and **Count by**.
- **Close** on the cards, **Generation** and **Export** are not shown.
- **Scope**, **Follow selection** and **Linked graph** can be used, and so can selecting on the charts, full screen, zooming and hovering.
- The starting charts still come up by themselves when the window was set to **Automatic**: they are the window's, not added by you.
- In an unlinked window, right-click ▸ **New Graph window** is greyed with the same tooltip.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Graph, Chart and Table windows open at once | 5 |
| Each chart on a board | once (24 charts in all) |
| **Global Metrics**, **Betweenness Centrality**, **Closeness Centrality**, **Edge Betweenness** | up to 5,000 entities in the scope |
| Pins on one chart | 30 |
| Bars shown before a chart opens zoomed | 60 (distributions: 30) |
| Histogram values shown by name | 25, the rest as **Other** |
| Histogram properties found from | the first 2,000 entities or links |
| **Temporal Metrics** periods | 2,000 (wider periods are used to fit every link) |
| Charts on a **Group** page | 6 |
| Time a chart's picture may take for a snap | 3 seconds |

## Keys {#keys}

| Key | Where | What it does |
| --- | --- | --- |
| [[Esc]] | Full screen | Returns to the board. |
| [[Esc]] | New chart menu, toolbar popups, right-click menu, snap popup | Closes it. |
| [[↑]] [[↓]] [[Home]] [[End]] [[Enter]] [[Space]] [[Tab]] | New chart menu | See [Using the menu from the keyboard](#menu-keys). |
| [[Enter]] | Snap popup | Takes the snaps, or prints. |
| [[Ctrl]] + scroll, [[Ctrl]] + drag | A chart | Zooms, slides. |

Bars and points cannot be selected from the keyboard.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Link a Graph window** | The window is not linked, or its graph was closed. | See [Table and Chart windows](#table-and-chart). |
| "Nothing selected on the graph. Select entities there, or switch the scope." | The scope is **Selected** and nothing is selected. | Select on the graph, or switch the scope. |
| **Waiting for the Graph window…** | The Graph window has not yet shown what it draws. | Bring the Graph window to the front once, or choose **All**. |
| **The linked graph could not be loaded.** | The Graph window's load failed. | Load it again in the Graph window. |
| **New chart** greyed | See [When New chart is greyed](#new-chart-greyed). | Point at it for the reason. |
| "… is limited to 5,000 entities; this scope has *n*. …" | A heavy measure on a large scope. | Narrow the scope as the message says. |
| "… did not settle for this graph; try another scope." | **PageRank** or **HITS** found no stable answer. | Choose another scope. |
| "The chart could not be computed." | The calculation stopped. | Close and add the chart again; reload if it persists. |
| **Flow In / Out / Net** footnote "No link has an amount …" | No link has an amount in the property used. | In the Graph window, choose the amount as **Total of** under **Aggregate links**. |
| **Temporal Metrics** or the **Heat Matrix** shows no dates | No date field is found on the links. | Choose a **Date field** in the Graph window's timeline. |
| A chart does not move to the selection | **Follow selection** is off, or the chart is one that does not follow (see [Follow selection](#follow)). | Turn **Follow selection** on; use the pins. |
| **Out of date** flag | The graph changed while its window was hidden. | Show the Graph window once. |
| **Export** or **Colours** greyed | No charts yet, or a view-only account. | Add a chart; see [What a view-only account sees](#view-only). |
| A chart is missing from a snap | Its picture was not ready in time; the notice names it. | Show it, then export again. |
| "This chart has no linked Graph window." (Presentation) | The Chart window shown in a Presentation pane is not linked. | Link it to a Graph window. |

## Related {#related}

- [Table and Chart windows](#table-and-chart)
- [The Graph window](#graph)
- [Working on the graph](#graph-canvas)
- [Libraries](#libraries) (**Chart defaults**, report templates)
- [STR alerts](#alerts)
- [My graphs](#my-graphs)
- [Glossary](#glossary)
