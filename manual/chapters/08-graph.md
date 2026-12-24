---
id: graph
title: The Graph window
part: Analysts
order: 20
summary: Reading a graph, its relationships, the drawing limit, the toolbar, right-click tools, search, layouts, the timeline and saving.
windows: window/graph, right/info, right/filter, right/settings
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The **Graph** window draws entities (people, companies, accounts) as nodes and the links between them as edges. It is where most link analysis happens: you read the network, look for hubs, chains and circles, mark what matters and keep it as evidence or a report.

![A graph opened from evidence](images/graph-window.png "Relationship tabs, the graph, its legend, cards and timeline, and the right panel")

## Who can use it

Every account that can read graphs can open a Graph window. What you can do in it depends on your access:

- With full graph access you can change the graph, style it, save it and export it.
- A **view-only** account sees the same graph read-only. A **View only** flag shows in the toolbar, the **Export** menu is not shown, and the buttons that would change or save the graph are disabled. Their tooltip says: "Your account can view this graph, not change or export it." You can still move around, select, search, expand neighbours, find paths, use the timeline and open the same graph as a table or chart.
- **Save to evidence** shows only for accounts allowed to edit evidence.

## Opening a Graph window

A Graph window opens in several ways:

- From a **Source** window, with **Link to Graph Window** (see [The Source window](#source-window)).
- From the **Tasks** window, with **Show graph** on a run (see [Tasks](#tasks)).
- From **Reports**, with **Open graph** on Service evidence or a system report (see [Reports and evidence](#reports-and-evidence)).
- From an STR alert's results (see [STR alerts](#alerts)).
- Empty, from the launcher. An empty graph can be linked to a running Source window or filled with **Import graph**.

### To link an empty Graph window to a Source window

1. Open a Graph window from the launcher.
2. In the toolbar, type the Source window's ID or session ID in **Enter source ID**. Running Source windows are suggested as you type.
3. Choose **Link**. The relationships of that session appear as tabs above the canvas.
4. Choose a relationship tab, or **All**, to load the graph.

To stop following the session, choose **Unlink** in the toolbar.

## The parts of the window

| Part | Where | What it is for |
| --- | --- | --- |
| Counts | Toolbar, left | **Showing N of M nodes · n of m edges**. During a search it also gives the match count. If the node count itself cannot fit, it shows **N/M**. Hover over a shortened count for the full details. |
| Flags | Toolbar | Short warnings and states (see the table below). |
| Tools | Toolbar, right | History, edit, file and view buttons (see The toolbar, below). |
| Relationship tabs | Above the canvas | **All** and one tab per relationship. |
| Canvas | Middle | The graph itself. |
| Legend | Bottom left of the canvas | **Relationship Types**: what each line style means. |
| Cards | Corners of the canvas | **Graph Alerts**, **Pinned Evidence**, **Merged & Grouped** (see [Alerts, pinned evidence and groups](#graph-cards)). |
| Timeline | Foot of the window | Dates of the drawn nodes and links, with a player. |
| Right panel | Right of the workspace | **Overview**, **Assistant**, **Info**, **Filter** and **Settings** for the window in front. |

### Flags in the toolbar

| Flag | Meaning |
| --- | --- |
| **Standard** or **GPU** | How the graph is drawn. GPU drawing is turned on in **Libraries ▸ Graph rendering**. |
| **Limited to N** | You asked for more nodes than this computer may draw at once. |
| **Kept at N** | Your changes were made on a smaller view; the view stays at that size. Change the range in **Settings** to start again. |
| **Large view: may be slow** | More nodes are drawn than the warning level. |
| **Incomplete** | The Service finished with part of the graph missing. Load it again before relying on it. |
| A red dot before the counts | The graph was loaded while its run was still going. While the run goes, the dot sends out ripples, a streak runs along the toolbar's lower edge, and the note *Run going: new data is arriving* appears by itself every few seconds. Once the run has finished, the dot holds still and its note says *Run finished*. Click the dot to load the latest graph; the dot then goes away. |
| **N links without ends** | Links whose entities were not in the data. They are not drawn or counted. |
| **View only** | Your account can look but not change. |
| Run settings flag | The warning triangle shows **Run settings: not recorded** briefly every 30 seconds while the Graph window is in front. Hover over the triangle to see it at any time. Change the symbol and outline colors in **Theme Studio** under **Graph Window**. When the run used the analyst's own settings, the toolbar shows a text flag. |

On a narrow toolbar the node count can show **N/M**, the number drawn out of the total. Point to it to read the full counts.

## Relationship tabs

The tabs above the graph list its relationships, with **All** first. Hover a tab to see how many links it holds. Choose a tab to see only that relationship: its links and the entities they join. Your own notes and labels stay.

- A tab's colour is the relationship's colour from the Service. Relationships without one share the theme's colour.
- Under a tab, the drawing limit counts among that relationship's entities, starting from the best-linked one, so its links are drawn even in a large graph.
- Each tab keeps its own expand and collapse changes.

> **Note:** A graph opened from saved evidence, a finished run, a file or a restored workspace takes its tabs from its own links. A graph linked to a running Source window asks the Service for each relationship.

## How much is drawn

A large graph is drawn in part. Unless the graph defaults in **Libraries** say otherwise, the first **25** nodes are drawn. You choose more, and the order they are taken in, in the right panel's **Settings** tab under **Nodes shown** (**Order by**, **Direction**, and the **From** and **To** of the range).

The most a window can draw at once depends on how it draws:

| Drawing | Most nodes at once | "May be slow" from |
| --- | --- | --- |
| **Standard** | 2,000 | 300 |
| **GPU**, before the benchmark | 5,000 | as measured |
| **GPU**, after the benchmark | what this computer's benchmark allows, up to 20,000 | as measured |

When a request would go past the limit, a notice says **Drawing limit reached** and how many nodes could not be shown.

### To draw more of the graph

1. Double-click a node to show its neighbours, or right-click it and choose **Expand Neighborhood**.
2. To take neighbours away again, right-click the node and choose **Collapse Neighborhood**.
3. To draw a larger slice, open the right panel's **Settings** tab and widen **Nodes shown**.
4. To bring back nodes you hid, right-click the background and choose **Select ▸ Show Hidden Nodes**.

## The toolbar

Hover any button to see its tooltip. The buttons, left to right:

| Button | Tooltip | What it does |
| --- | --- | --- |
| Undo | **Undo** ([[Ctrl+Z]]; **Redo** [[Ctrl+Shift+Z]]) | Steps back through your changes, including changes to what is drawn (**Bring to Front**, a card's **Show only these**). Each step also brings back where you were zoomed and panned. |
| Redo | **Redo** | Steps forward again. |
| Reset graph | **Reset graph: its view back to the defaults** | Puts settings, formatting, filters, search, node styles and what is shown back to the defaults. Entities and links stay. You can undo it. |
| Save to evidence | **Save to evidence** | Service evidence only: saves your changes as the evidence's next version. A dot marks unsaved changes. A search is not a change. |
| Save to STR results | **Save to STR results** | An STR alert's graph only (see [STR alerts](#alerts)). |
| Save to My graphs | **Save to My graphs** | Opens a popup to name the graph and keep it for yourself, in **Reports** ▸ **My graphs**; later saves are its next versions, and a dot marks unsaved changes. Not evidence. Not shown in an evidence or STR alert graph, which have their own save (see [Reports and evidence](#reports-and-evidence)). |
| My graphs | **My graphs: open your saved graphs in Reports** | Opens **Reports** on the **My graphs** tab (or brings the Reports window to the front with that tab shown). Not shown in an evidence or STR alert graph, or in a window linked to a Source. |
| Conditional formatting | **Conditional formatting: style nodes and links by rules** | Colours and sizes nodes and links by their values. |
| Customize | **Customize: select a node or a link first** | Changes the look of the selected nodes or links. |
| Import graph | **Import graph: a JSON graph file (replaces what is shown)** | Loads a graph file into this window. A Linkx graph file brings its settings, element filter and pins with it; its pins are added to your pinned evidence and its saved views to this graph's **Saved views** (a view you already have under the same name is kept). |
| Export | **Export** | A menu: **Take a snap…**, **Print graph…**, **Export JSON**, **Generate report…** |
| Zoom in / Zoom out | **Zoom in**, **Zoom out** | Zooms the view. |
| Zoom to area | **Zoom to area: drag a box over the graph** | Drag a box; the view zooms to it. |
| Fit graph | **Fit graph** | Fits everything drawn into the view. |
| Layout | **Layout** | Click to cycle the whole graph's layout. Right-click to choose a layout for the graph or a selection. |
| Timeline | **Timeline: expand or collapse the date filter** | Opens or folds the timeline. It reads **Timeline (a period is applied)** while a period is kept. |
| Open as table | **Open as table: this graph's nodes and links as rows, in their own window** | See [Table and Chart windows](#table-and-chart). |
| Open as chart | **Open as chart: this graph's network metrics as charts, in their own window** | See [Table and Chart windows](#table-and-chart). |
| On-graph components | **On-graph components** | Chooses what shows on the canvas. |

![The Export menu](images/graph-export-menu.png "Export: a snap, a print, a JSON file or a PDF report")

### Export

| Item | What you get |
| --- | --- |
| **Take a snap…** | The current view on an A4 page (PNG), in the NBE frame. |
| **Print graph…** | The current view on an A4 page, in the NBE frame, to print. |
| **Export JSON** | What is drawn, as a graph file you can import again or give to another analyst. The file carries what you made on the graph: added and grouped elements, notes and attachments, Customize edits and icons, positions, the window's settings with its formatting rules, the element filter, the pins on what is drawn, and the graph's saved views. |
| **Generate report…** | A PDF report of this graph. |

### To generate a graph report

1. Choose **Export ▸ Generate report…**.
2. Fill the **Cover**: **Case ID**, **Analysis Reference ID**, **Date & Time of Report**, **Analyst / Investigator Details**, **System Flagged Rule**, **Graph Alert**, **Report title**, **Purpose** and **Distribution marking**. Most fields are filled in from the graph; the preview on the right lists the sections the PDF will have.
3. Under **Entities**, choose how entities are named in the report (**Identify entities by**).
4. Under **Analyst**, edit **Key findings** (drafted from the graph), and write the **Assessment** and follow-up actions.
5. Under **Charts and tables**, check what is taken: the Chart and Table windows linked to this graph, or the automatic charts and default tables when there are none.
6. Under **Range**, choose **Brief**, **Standard**, **Full** or **Custom** for how much of each part goes in.
7. Choose **Generate PDF**.

![The report form](images/graph-report-dialog.png "Cover, entities, analyst's parts, charts and tables, and range")

| Range | Subjects | Profiles | Strongest links | Table rows |
| --- | --- | --- | --- | --- |
| **Brief** (the default) | 10 | 4 | 10 | 25 |
| **Standard** | 25 | 10 | 25 | 50 |
| **Full** | all | all | all | all |

### On-graph components

![On-graph components](images/graph-overlay-menu.png "Choose what shows on the canvas")

| Component | Where | What it shows |
| --- | --- | --- |
| **Minimap** | Corner | Shown while part of the graph is outside the view. |
| **Relationship legend** | Bottom left | Line types. |
| **Node badges** | On nodes | Alert, pinned, flag, note, group and merged badges. |
| **Graph Alerts** | Bottom right | The alert card. |
| **Pinned Evidence** | Top right | Pinned items card. |
| **Merged & Grouped** | Top left | Merged and grouped nodes card. |
| **Grid lines** | Behind the graph | A reference grid: fine lines, with a stronger line every fifth. |

Your choice is kept on this computer and applies to every Graph window.

**Grid lines** are off until you tick them. **All** leaves them as they are. The grid moves and scales with the graph as you pan and zoom; zoomed far out, lines that would crowd are left out. It is a guide on screen only: snaps, prints and the graph report do not show it. Its colours and thickness can be changed in Settings ▸ Theme Studio (Graph Window ▸ Grid Lines).

With the grid on, open **On-graph components ▸ Ruler unit** to choose **Graph units**, **Centimetres**, or **Inches**. The ruler above the canvas marks distance from the graph origin. Faint subdivisions appear when there is room. Print units use the scale of a print at 100%. Turn on **Snap to grid** to move a dragged entity onto the nearest fine-grid crossing.

## Selecting

- Click a node to select it. Its **Actor profile** card opens beside it, when profiles are on in **Settings**.
- Press [[Ctrl+A]] (on a Mac, [[Cmd+A]]) to select all visible components, including links. See [Keyboard shortcuts](#shortcuts) for copying, pasting, deleting, and fitting a selection.
- Paste places copied items in clear space near the center of the view, or near the point where you right-clicked. If the pasted items fall outside the view, Linkx brings them into view.
- [[Ctrl]]-click or [[Shift]]-click adds a node to the selection, and its card too. Up to 4 cards show at once; the oldest makes way.
- Click the background, or a link, to close the profile cards. The cards follow their nodes as the view moves.
- [[Esc]] folds the open **Graph Alerts**, **Pinned Evidence** and **Merged & Grouped** cards of the window in front.
- Right-click the background for the **Select** tools: **Select All**, **Invert Selection**, **Select by Type…**, **Select by Property…**, **Select Link Ends** and **Show Hidden Nodes**.
- The right panel's **Info** tab shows the selected node's properties.

![An actor profile](images/graph-profile.png "A click on a node shows its actor profile")

## Draw and label a link

1. Drag from an unselected entity and release over another entity.
2. **Customize link** opens with the cursor in **Link label**. Type a label, add **Link sub text** if you wish, and adjust the link's appearance.
3. Choose **Apply** to save your edits. **Cancel** closes the popup and keeps the new link as it was drawn.

Drag a selected entity to move it. Hold [[Ctrl]] or [[Cmd]] to move an unselected entity directly. To link a selection from **Edit ▸ Link Nodes**, choose **From the First Selected**, **To the First Selected**, or **Both Ways**.

Link sub text defaults to the date and time when available. Use **Settings ▸ Edges ▸ Link sub text** to choose another property or turn it off. Double-click an individual link to edit its label and sub text in place. In **Customize**, use **Label plate** to change or remove the background behind the label.

## Right-click tools

Right-click a node, a selection, a link or the background to see what you can do there. Items your account may not use are greyed, with the reason as their tooltip.

![The right-click menu on a node](images/graph-context-menu.png "Select, Edit, Evidence and Analyze tools on a node")

### On the background

| Group | Items |
| --- | --- |
| (top) | **Paste**, when something was copied |
| **Add** | **Add Node**, **Label**, **Comment Box**, **Text Block**, **Event Frame**, **Shape…**, **Image…**, **Theme Line** (two or more nodes selected), **OLE Object** |
| **Select** | **Select All**, **Invert Selection**, **Select by Type…**, **Select by Property…**, **Select Link Ends**, **Show Hidden Nodes** |
| **Analyze** | **Visualize by Degree**, **Visualize by Betweenness** (3 or more nodes), **Visualize by Closeness**, **Visualize by Eigenvector** (2 or more nodes), **Conditional Formatting…**, **Visualize by Property**, **Filter Elements**, **Detect Communities**, **Link Traversal (5 degrees)** (something selected), **Cut Points**, **Reset Node Styles** |
| **Open as** | **Table**, **Chart**, **New Table**, **New Chart** |
| **Views** | **Save View**, **Load View**, **Remove Saved Views** |
| **Edge Bundling** | **Enable Edge Bundling** (or **Disable**), **Configure Edge Bundling** |
| **Alert Rules** | **Enable Alert Rules** (or **Disable**), **Configure Alert Rules**, **Run Alert Scan** |
| **Pinned Evidence** | **Show Pinned Evidence**, **Clear Pinned Evidence** |
| (bottom) | **Clear Path Highlight**, after a path search |

To annotate an area, use **Add ▸ Shape…** to draw an outline or **Add ▸ Image…** to place a picture. Select the item and drag a corner to resize it. Right-click it for **Customize and Resize…**, **Bring to Front**, or **Send to Back**.

Images can be PNG, JPEG, WebP, GIF, or SVG, up to 12 MB. New shapes and images start behind the graph. Use [[Esc]] to cancel a resize in progress. Layout changes leave these annotations in place.

Choose **Add Node** or double-click an empty spot to open the node form. Enter a label, choose an entity type, and pick or search for an icon. A plain entity has a dot by default. Double-click a label, comment box, or text block to edit its text in place. Press [[Enter]] to save or [[Esc]] to cancel.

### On one node

| Group | Items |
| --- | --- |
| (top) | **Expand Neighborhood**, **Collapse Neighborhood** |
| **Select** | **Select Linked**, **Select Same Type**, **Hide Node** |
| **Edit** | **Copy**, **Delete Node**, **Ungroup** (a group), **Unlink Node** (a linked node), **Bring to Front** (only the node and its neighbours stay drawn; use it on one node after another, and **Undo** to step back through them) |
| **Evidence** | **Pin Evidence**, **Unpin Evidence** |
| **Analyze** | **Link Traversal (5 degrees)**, **Cut Points** |

### On a selection of several nodes

| Group | Items |
| --- | --- |
| **Select** | **Select Linked**, **Select Same Type**, **Hide Selected Nodes** |
| **Edit** | **Copy Nodes/Edges**, **Link Nodes** (or **Unlink Nodes** when all are linked), **Group Nodes**, **Create Group Frame…**, **Merge Nodes**, **Theme Line** |
| **Paths** | **Find Shortest Path** and **Find All Paths** (exactly two nodes) |
| **Alignment** and **Spacing** | Align two or more entities by a shared axis, edge, or grid crossing. Space three or more entities evenly across or down. Undo restores the previous positions. |
| **Evidence** | **Pin Evidence**, **Unpin Evidence** |
| **Analyze** | **Link Traversal (5 degrees)**, **Cut Points** |

### On a link

Right-clicking a link shows its **Edge Information**: **Semantic**, **Financial Flow** (or **Call Session Flow** for call data), **Directed Display** and, when given, **Reason**. When links between the same two nodes are aggregated, it shows **Aggregated Links (n)** with their count and total, and offers **Expand Links (n)** or **Collapse Links**. Double-clicking an aggregated link expands it too.

### To find the shortest path between two entities

1. Click the first node, then [[Ctrl]]-click the second.
2. Right-click one of them and choose **Paths ▸ Find Shortest Path**.
3. The path is highlighted. To clear it, right-click and choose **Clear Path Highlight**.

## Inspecting and editing entity properties

Select an entity and open **Info** in the right panel. Its **Overview** shows the entity with its most connected neighbours. Select a neighbour in the card to select it on the graph.

For an entity you added by hand, use **Node properties** to edit its values or choose **Add property**. In **Add properties**, enter a name and choose a value type, or select **Import from file…** to read a CSV, tab-separated file, or Excel workbook. Review the values before choosing **Add**. Properties that came from the source data are read-only.

To label people and accounts differently, open **Settings ▸ Labels and cards**, choose an **Entity identity**, then set **Label by** for that identity.

## Searching and filtering

The right panel's **Filter** tab searches the graph. The matches replace what is drawn until you clear the search.

![A search in the Filter tab](images/graph-filter.png "Matches replace what is drawn; the counts say how many")

### To search the graph

1. Bring the Graph window to the front, and open the right panel's **Filter** tab.
2. Type in **Find nodes…** and press [[Enter]] (or choose **Search**).
3. To search only some properties, switch them on under **Search in**. **All properties** goes back to all.
4. Switch on **Include linked nodes** to draw the matches' neighbours too.
5. Choose **Clear the search** (×) to draw the graph as before.

| You type | It finds |
| --- | --- |
| Any text | Values that contain it, upper or lower case alike. |
| A number, such as `42` | That exact number. |
| A comparison, such as `>= 100`, `<5` or `=3` | Numbers that compare so. |
| A range, such as `10-20` | Numbers in that range. A number property also shows a **Range** slider. |

> **Note:** A long number such as an account number is read as text, not an amount. **Include linked nodes** is not used with comparisons and ranges.

Right-click ▸ **Analyze ▸ Filter Elements** hides kinds of elements from the drawing.

## Layouts

Click **Layout** in the toolbar to cycle through layouts for the whole graph. Right-click **Layout** to choose **Concentric** (the default), **Hierarchical**, **Layered**, **Circle**, **Star**, **Radial**, **Grid**, **Spiral**, **Peacock** (hubs and their leaves), **Grouped** (clusters by type or property), **Minimize crossed links** or **Timeline**. The check mark shows the current layout. Open **Settings** ▸ **Layout** for options such as direction, how levels are ordered, and what to group by.

To lay out part of the graph:

1. Select at least two unlocked entities, or select a group frame with at least two visible, unlocked entities inside it.
2. Right-click **Layout**, choose **Selected only** under **Apply to** at the top of the list, then choose a layout. The picker remembers this choice while a selection is active, even if you change which items are selected. Clearing the selection restores **Whole graph**.
3. Linkx arranges the selected entities around their previous center and switches **Physics** off if it was on. You can use **Undo** to restore their earlier positions.

To keep one or more entities in place, select them, right-click **Layout**, then choose **Lock selected positions**. Select them again and choose **Unlock selected positions** to move them. **Timeline** uses its own positions and applies to the whole graph.

For a crowded graph, open **Settings** ▸ **Layout**. Set **Entity spacing** to **Wide** to spread entities out, or use **Compact** to bring them closer. Turn on **Route links around entities** to let links bend around entities and their labels where a clear detour is available. Routing uses Standard drawing and pauses while physics runs. Very large views use their usual link paths.

To make links easier to follow in a crowded graph:

1. In the right panel, open **Settings** and find **Layout**.
2. Choose **Minimize crossed links**. Each connected group goes on its own ring, with unlinked entities below. Linkx changes the order of entities around the rings to reduce crossings where it can. Some links may still cross. You can also choose it as the **Orientation** for a generated graph picture in a report.

**Physics** is off while you use this layout so the ring order stays in place.

- **Hierarchical** needs fewer than 300 drawn nodes; with more it is skipped and **Layered** is used.
- **Physics** stays off with 300 or more drawn nodes.
- **Performance mode** (**Settings ▸ Drawing**) turns labels, titles, edge weights and physics off for speed.

### To arrange the graph by date

Choose **Timeline** from the **Layout** menu. Each entity gets a horizontal line and dated links connect those lines at the time they occurred. Dated event frames appear above the lines. Use the timeline player’s date field to choose which dates drive the layout.

![Timeline layout in a Graph window](images/graph-timeline-layout.png "Entity rows, dated links, and event frames on a time scale")

In **Settings ▸ Layout**, use **Links along the chart** to choose time-based or even spacing. **Hide entities with no link on the chart** removes unlinked rows from the view. Drag a selected entity vertically to reorder its line, or choose **Order lines by date again** to restore the date order.

Point to a dated link to read its date on the scale. Turn on **Show every date** to include other link dates and the dates recorded on entities. To record a dated event, choose **Event Frame** from the canvas **Add** menu. Give it a date and an event type. The event can also hold involved entities and an attachment.

## The timeline

![The timeline](images/graph-timeline.png "Choose the date field and the slicing, then play through it")

The timeline at the foot of the window shows when things happened. It reads the dates on the drawn nodes and links and draws them as bars. When expanded, a faint line separates the player header from the options and bars below it.

| Control | What it does |
| --- | --- |
| **Date field** | Which date to use. A field is listed when at least 60% of its values are dates; **TRANSACTIONDATE** comes first. |
| **Slice by** | **Auto**, **Hourly**, **Daily**, **Weekly**, **Monthly**, **Quarterly** or **Yearly**. Slices that would make too many bars are not offered. |
| **Previous period** / **Next period** | One bar back or on. |
| **Rewind** / **Fast forward** | Five bars back or on. |
| **Play** / **Pause** | Steps through the bars in turn, focusing each period's nodes. |
| **Speed** | 0.5× (the default), 1×, 2× or 4×. |
| **Reset** | Shows every date again. |
| Expand / Collapse | Opens or folds the strip. |
| **Auto reset** | Shows all dates again when Play reaches the end. |
| **Autoplay** | Starts Play whenever the timeline is expanded. |
| **Hide undated** | Also hides nodes and links without this date. |

### To keep one period

1. Expand the timeline.
2. Drag across the bars, or click one bar. Only that period stays drawn, and its dates show above the canvas.
3. Choose **Reset** to show every date again.

## Geo location

Geo location shows a circular map, called a halo, behind an entity whose properties contain coordinates. For example, the graph can read latitude and longitude fields, a location value, or a supported Plus Code. The map is centered on those coordinates. You can still move and arrange the graph normally.

![Geo location on a Graph window](images/graph-geo-location.png "An entity with a map halo and the Geo location controls")

1. With the Graph window active, open **Settings** in the right panel and expand **Geo location**.
2. Under **Show the location**, choose **Follow pointer** to see the map for the entity you point at, or **Selected entities** to keep halos visible for up to eight selected entities. Choose **Off** to hide them.
3. Adjust **Map shown**, the width in kilometres across a halo. A smaller width zooms in on the map within the halo. The usual starting width is 1,500 km. You can choose 1 to 20,000 km.

To set how new Graph windows start, use **Libraries ▸ Graph defaults ▸ Geo location**. Linkx loads map files from its own server. The detailed map shows roads, rivers and place names where it is installed in Ethiopia. Elsewhere, wider views show coasts and country borders. Map data © OpenStreetMap contributors.

## The legend

The **Relationship Types** legend at the bottom left explains the line styles:

| Line | Meaning |
| --- | --- |
| Solid, with an arrow | An observed financial transfer (for call data: an observed call or session). |
| Dotted, with an arrow | A time-ordered sequence, not a transfer. |
| Dashed, no arrow | An analytical grouping: a shared property. |
| Orange dotted | A node flag: a property of the transaction. |

When conditional formatting rules are on, the legend lists them under **Formatting**.

## Save to evidence

A Graph window opened from **Service evidence** can save what you changed as the evidence's next version. The original is never overwritten.

1. Change the graph: group, hide, add, style or pin.
2. The save icon beside **Redo** shows a dot. Its tooltip reads **Changed since version n: save to evidence as version n+1**.
3. Click it. A notice confirms **saved as version n+1**.

What counts as a change: the graph's entities and links, its formatting, settings and filters. A search does not: looking something up changes nothing, so it shows no dot and is not saved with the version.

If someone else saved a version while you worked, Linkx asks **Changed elsewhere**. **Keep mine** saves yours over it as the next version; theirs stays in the history. **No** asks **Take their version?**: **Take theirs** draws their version here instead, and your changes in this window are lost; **Not now** leaves things as they are.

**Reset graph** in such a window offers **View only** or **Back to the original evidence**. Going back to the original draws it; it becomes the current version only when you save to evidence.

Closing such a window with unsaved changes asks **Close without saving?** first.

## Limits

| Limit | Value |
| --- | --- |
| Nodes drawn by default | 25, unless the graph defaults say otherwise |
| Most nodes drawn, standard drawing | 2,000 |
| Most nodes drawn, GPU before the benchmark | 5,000 |
| Most nodes drawn, GPU after the benchmark | up to 20,000 |
| Hierarchical layout, physics | fewer than 300 drawn nodes |
| Actor profile cards open at once | 4 |
| Automatic alert scan | up to 5,000 drawn nodes and 25,000 drawn links |
| Undo steps | the last 50. Edits to the graph can be undone up to 4,500 entities and links in all; **Bring to Front** and a card's **Show only these** at any size |
| Search text | 200 characters |
| Evidence version (by default) | 20,000 entities, 50,000 links, 16 MB |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Drawing limit reached** | The view is at the most this computer may draw. | Narrow the view, use a relationship tab, or turn on GPU drawing in **Libraries ▸ Graph rendering**. |
| Some link labels disappear briefly while panning or zooming | Standard drawing simplifies the view on graphs with more than 1,000 drawn links. | Pause movement to see the labels again. |
| **Incomplete** in the toolbar | The Service delivered only part of the graph. | Load it again before relying on it. |
| **No graph data**: "This run has no relationships to draw." | The run's rows matched no rule. | Check the run's rules and data in the Source window. |
| **Waiting for the linked session** | The linked Source window has not reported relationships yet. | Wait, or check that its run is going. |
| No map halo around an entity | The entity has no readable coordinates, or **Show the location** is off. | Check the entity’s properties in **Info** and the mode in **Settings ▸ Geo location**. |
| Buttons greyed with "Your account can view this graph, not change or export it." | A view-only account. | Ask an administrator if you need to change graphs. |
| **Customize: select a node or a link first** | Nothing is selected. | Select a node or link, then choose **Customize**. |
| "… cannot be saved: … more than the … a version may hold" | The evidence graph is too large for a version. | Remove some of it, or save it as a file (**Export JSON**). |
| "The graph has not loaded in full: it cannot be saved." | The evidence graph is still loading or partial. | Wait for it, or load it again. |
| "The original evidence is archived (older than 180 days): it cannot be drawn or gone back to." | The original is in cold storage. | Work from the current version. |
| "GPU drawing stopped working…" | The graphics card failed. | Graphs are drawn without it for now. Try **Libraries ▸ Graph rendering ▸ Check again**. |

## Related

- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
- [The co-analyst](#co-analyst)
- [Reports and evidence](#reports-and-evidence)
- [STR alerts](#alerts)
