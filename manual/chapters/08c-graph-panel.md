---
id: graph-panel
title: The Graph side panel and styling
part: Analysts
order: 20.2
summary: The right panel's Info, Filter and Settings tabs for a graph, every layout, Customize, conditional formatting, saved views and the legend.
windows: right/info, right/filter, right/settings
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The right panel of the workspace has three tabs for the Graph window in front: **Info** (what the graph is and what you selected), **Filter** (search the graph) and **Settings** (how this graph is drawn). This chapter describes those tabs control by control, then the tools that change how a graph looks: layouts, **Customize**, **Conditional formatting**, saved views and the legend.

For the Graph window itself (the toolbar, how much is drawn, saving and exporting) see [The Graph window](#graph). For selecting, right-click tools and editing on the canvas see [Working on the graph](#graph-canvas).

## Who can use it {#who}

Every account that can open a Graph window sees the **Info**, **Filter** and **Settings** tabs for it.

- With full graph access (**graph:create**) you can use everything in this chapter.
- A **view-only** account (no **graph:create**) can read **Info**, search with **Filter**, change **Nodes shown** and **Geo location** in **Settings**, and load saved views. It cannot change the graph's other settings, its layout, its styles or its rules. See [View-only accounts](#view-only) below for the full list.

## How the panel follows the Graph window {#follow}

The three tabs always describe the window in front:

- **A Graph window is in front:** the tabs show that graph. Bring another Graph window to the front and the tabs switch to it, with its own search and settings.
- **A Table or Chart window is in front:** the tabs say which graph it follows, for example "This Table window follows *Graph 2*. Its options are in its own toolbar; select that Graph window for the graph's settings." A Table or Chart window not linked to any graph says "This Chart window is not linked to a Graph window yet."
- **Any other window, or none, is in front:** the tabs read **No graph selected** and "Select a Graph window."

Each tab's header shows the graph window's name and a state pill:

| Pill | Meaning |
| --- | --- |
| **Loading** | The graph is loading or waiting its turn. |
| **Not loaded** | Loading failed. The **Source** card on **Info** gives the reason. |
| **Empty** | The window holds no entities yet. |
| **Incomplete** | The graph loaded, but part of it is missing. Load it again before relying on it. |
| **Ready** | The graph loaded in full. |

## The Info tab {#info}

**Info** tells you what the graph is, where it came from and what you selected.

![The Info tab](images/graph-info-tab.png "Graph info: the counts, the selected entity close up, and its properties")

### Figures

| Figure | What it shows |
| --- | --- |
| **Nodes** | The entities in the graph, with how many are shown under it. |
| **Edges** | The links in the graph, with how many are shown. |
| **Selected** | How many nodes are selected now. |

### Overview card

**Overview** shows the last entity you selected close up: the entity in the middle and its neighbours round it. With nothing selected it reads "Select an entity to see it close up."

- **Neighbours:** the most linked neighbours first, **ten at most**. Any others are counted in the caption as "(+*n* more not shown)".
- **Lines:** an arrow shows which way the links run (an arrow at each end when they run both ways). A number on a line gives how many links join the two when there is more than one.
- **Event frames:** an event frame's involved entities hang from it by broken lines.
- **How things are drawn:** each item is drawn as the graph draws it: an entity with its icon and colours, a label as its words, a note in its box, an event frame as its pill, a shape or image as itself. Labels, notes and event frames show their links too. Icons follow the light or dark theme.
- **Caption:** a short summary under the picture, for example "3 links · 2 neighbours", "involves 4 entities", "No links", "A shape or image, with no links" or "A label, note, event frame or document, with no links".

Click a neighbour to select it in the Graph window. Pointing at a neighbour shows its name and links, for example "*Account 7*: 2 links, both ways. Click to select it." (or "to it", "from it", "involved in this event"). Each neighbour can also be reached with [[Tab]] and chosen with [[Enter]].

### Source card

**Source** is folded at first. Click its header to open it. It says where the graph came from:

| Source | Rows shown with it |
| --- | --- |
| **Evidence report** | **Trace id**, **Report**, **Reference** |
| **Linked session** | **Session**, **Action**, **Relationship** (**All** for every relationship) |
| **Saved graph of a run** | **Task** |
| **Imported file** | **File** (the file's name) |
| **New graph (made here)** | none |
| **Not linked** | none |

**Edges without both ends** gives the number of links whose entities were not in the data, when there are any. Such links are not drawn.

Under the rows, a warning can appear:

- "Part of this graph is missing. Load it again before relying on it." The graph loaded in part.
- "Loaded while its run was going. Reload it in the Graph window for the rest." A graph linked to a Source session was loaded before its run finished.
- The reason loading failed, when it did.

### Session card

**Session** shows only for a graph linked to a running Source session (not for a run's saved graph or an evidence graph). It reports the session live:

| Row | What it shows |
| --- | --- |
| **Status** | The session's state. "Waiting for the session…" until the first report arrives. |
| **Run** | The run's id. |
| **Nodes available** | How many entities the session holds. |
| **Relationships** | How many links the session holds. |
| **Relationship types** | The relationships, by name. |

### Node properties card

**Node properties** lists the properties of the last node you selected.

- Each value has a copy button at its right. It copies the value itself: an id without thousands separators, a structured value as JSON.
- Property names are shown in the active domain's wording (call data uses its own names).
- Empty values are not listed.
- With several nodes selected, the card says "*n* nodes selected; showing the last one."
- With nothing selected it reads "No information to show. Select a node in the graph."

Properties that came with the data are read-only.

### To edit the properties of an entity you made {#edit-properties requires=graph:create}

An entity you added on the graph yourself (with **Add Node**) holds what you write. Its properties can be changed in place in the **Node properties** card.

1. Select the entity. The card lists its properties, the **id** first, then its label and type, then the rest.
2. Click a value and change it. The field suits the value: text, a number, a date, a date and time, or yes / no.
3. Press [[Enter]] or leave the field to keep it. Press [[Esc]] to put the old value back. A value that does not fit its kind (an emptied number or date) is put back too.
4. To take a property away, choose **×** (**Remove this property**) on its row. The label and the type cannot be removed.
5. To add one, choose **+ Add property**. It opens the **Add property** popup in the Graph window (see [Working on the graph](#graph-canvas)).

The **id** is fixed: its tooltip reads "Given by Linkx; not changed". Structured values are shown but not edited. Each change is one **Undo** step in the Graph window.

> **Note:** The editor is not offered to a view-only account, nor while the graph is loading or waiting its turn. The card then shows the read-only list.

## The Filter tab {#filter}

**Filter** searches the graph's nodes. The matches replace what is drawn until you clear the search. A search is not a change to the graph: it does not mark the graph as unsaved.

![A search in the Filter tab](images/graph-filter.png "Matches replace what is drawn; the counts say how many")

### Figures

| Figure | What it shows |
| --- | --- |
| **Nodes** | The nodes in the graph. |
| **Matches** | How many nodes match the search. "–" with "no search" when no search is applied. |
| **Shown** | The nodes drawn now, with the edges drawn under it. |

### Controls

| Control | What it does |
| --- | --- |
| **Find nodes…** | The search text, up to 200 characters. With no data it reads "Load a graph first" and cannot be used. |
| **Enter** key mark | Shows in the box while the typed text is not yet the applied search. Press [[Enter]] to apply it. |
| **×** (**Clear the search**) | Empties the search, draws the graph as before and puts the cursor back in the box. |
| Reading line | Says how the text will be read, as you type: "Any text, a number, a comparison or a range." when empty, then for example "Values containing “north”", "Values equal to 42", "Values at least 1,000" or "Values from 10 to 20". |
| **Range** | A two-handle slider from 0 to the largest amount in the chosen properties. Reads **Range of** *property* when one property is chosen. See "The Range slider" below. |
| **Include linked nodes** | Also draws each match's neighbours. Not used by comparisons and ranges: the hint "Not used by comparisons and ranges." says so. |
| **Search** | Applies the search (the same as [[Enter]]). |
| **Search in** card | One switch per property. Switch some on to search only those. **All properties** (shown once any is on) goes back to all. Its hint reads "All *n* properties", "*k* of *n* properties", or "All properties (no keys yet)." |

### To search the graph

1. Bring the Graph window to the front, and open the right panel's **Filter** tab.
2. To search only some properties, switch them on under **Search in**.
3. Type in **Find nodes…**. Check the reading line under the box.
4. Press [[Enter]] or choose **Search**.
5. To draw the matches' neighbours too, switch on **Include linked nodes**.
6. Read the result under **Search**: "**12** matches · showing **12** nodes and **9** edges", with a bar showing the matches' share of the graph.
7. Choose **Clear the search** (×) when you are done.

### What you can type

| You type | It finds |
| --- | --- |
| Any text, such as \`north\` | Values that contain it, upper or lower case alike. |
| A number, such as \`42\` | That exact number. "2,500" and "2500" are the same number. |
| A comparison: \`>\`, \`>=\`, \`<\`, \`<=\`, \`=\` or \`==\` and a number, such as \`>= 1000\` | Numbers that compare so. \`==\` is the same as \`=\`. |
| A range, such as \`10-20\` | Numbers from the first to the second, both included. The two may be in either order. |

> **Note:** A number that looks like an id, such as an account number or a number with leading zeros, is read as text, not an amount. A search looks in every property of a node unless you chose some under **Search in**.

### How many matches are drawn

Every match is counted in **Matches**, but not every match is drawn:

- Linkx keeps up to twice the **To** value of **Nodes shown** (at least 50 matches), or four times with **Include linked nodes**.
- Of those, it draws the ones in the **From**–**To** positions of **Nodes shown** (in the **Settings** tab).

To draw more matches, widen **Nodes shown**.

### The Range slider

The **Range** slider is always in the **Search** card, but it works only after you choose number properties under **Search in**:

- With no data: "Load a graph first."
- With no property chosen: "Choose a number property under Search in."
- With properties that hold no amounts: "The chosen properties hold no amounts." Id-like values and values of 10^15 or more are not counted as amounts.

Drag the handles: the range is written into the search box as *from*-*to*, and the search runs when you let go. Dragging back to the whole range empties the search.

### Messages

- "**Search**: No result found." A notice when a search matches nothing.
- "Also applied in the window: …" Other filters still at work, for example "Filter Elements hides *types*", "*n* nodes are hidden", "the timeline shows one period". Search finds only within what they leave.

To hide kinds of elements, right-click the canvas and choose **Analyze ▸ Filter Elements** (see [Working on the graph](#graph-canvas)).

## The Settings tab {#settings}

**Settings** holds this graph's own drawing settings. The header says where they come from: "As set in Libraries ▸ Graph defaults" until you change one, then "This graph has its own settings". New Graph windows start from **Libraries ▸ Graph defaults** (see [Libraries](#libraries)); the defaults below are the built-in ones, which an analyst may have changed there.

![The Settings tab](images/graph-settings-tab.png "Analysis settings: where the settings come from, the drawing figures, and the groups of settings")

| Figure | What it shows |
| --- | --- |
| **Shown** | The nodes drawn now, of the graph's total. |
| **Limit** | The most nodes this window may draw at once: "nodes at once" (Standard drawing), "from benchmark" or "until benchmarked" (GPU drawing). |
| **Drawn by** | **GPU** or **Standard**, as set in **Libraries**. |

A view-only account sees "View only: your account can look through this graph (Nodes shown) but not change its settings." The **Drawing**, **Labels and cards**, **Edges** and **Layout** groups are then greyed; **Nodes shown** and **Geo location** stay usable.

The groups, in their order on screen:

### Drawing {#settings-drawing requires=graph:create}

| Control | Default | What it does |
| --- | --- | --- |
| **Reset this graph** | | Puts this graph's settings back to **Libraries ▸ Graph defaults**. The graph's own formatting rules are cleared too (its tooltip: "Back to Libraries ▸ Graph defaults; this graph's own rules are cleared too"). |
| **Performance mode** | On | Draws faster. While it is on, labels, hover titles, edge weights and physics are off ("Labels, titles, edge weights and physics are off while it is on."). Turn it off to use **Show labels**, **Show titles on hover**, **Edge weight** and **Physics**. |

> **Note:** **Performance mode** is on for every new graph. Labels, titles, edge weights and physics therefore start off.

### Nodes shown {#settings-nodes}

**Nodes shown** chooses which slice of a large graph is drawn. It needs a loaded graph, and stays usable for view-only accounts.

| Control | Default | What it does |
| --- | --- | --- |
| **Order by** | **Arrival order** | The order the slice is taken in: as the nodes arrived, or by a property. |
| **Direction** | **Ascending** | **Ascending** or **Descending**. Shown only when **Order by** is a property. Nodes without that property are left out while ordering by it. |
| **Nodes shown, by position** | 0–25 | A two-handle slider over the node positions. It applies when you let go. |
| **From** / **To** | 0 / 25 | The same range typed. **From** is 0 or more, **To** 1 or more, up to 100,000. Applies on [[Enter]] or when you leave the field. |

What is drawn is also capped by the drawing limit, and the group warns when it is: "Limited to *N*: …", "Kept at *N*, where your changes were made. Change the range to start again with up to *N*." or "Showing more than *N* nodes may be slow." These limits are explained in [The Graph window](#graph).

### Labels and cards {#settings-labels requires=graph:create}

| Control | Default | What it does |
| --- | --- | --- |
| **Show labels** | Off | Writes each node's label beside it. Greyed while **Performance mode** is on. |
| **Entity identity** | the first identity with a label property, else the graph's first | Picks which kind of entity **Label by** sets. An identity that has its own label property reads "*Type* · *property*". Needs data; greyed under **Performance mode**. |
| **Label by** | **Node label** | The property that labels the chosen identity's nodes. Each identity keeps its own. Choosing a property also turns **Show labels** on. Needs data; greyed under **Performance mode**. |
| **Show titles on hover** | Off | Shows a node's details when you point at it. Greyed while **Performance mode** is on. |
| **Show actor profile on node click** | On | A click on a node opens its actor profile card (see [Alerts, pinned evidence and groups](#graph-cards)). What the card shows is set by an administrator in **Configuration ▸ Rules ▸ Profile mapping fields**. |
| **Use domain formatting rules** | On | Applies the domain's formatting rules (from **Configuration ▸ Rules ▸ Formatting rules**) below this graph's own. The same choice as **Use domain rules** in **Conditional formatting**. |

#### To label people and accounts differently

1. Turn **Performance mode** off.
2. Under **Labels and cards**, choose the **Entity identity**, for example *Person*.
3. Choose its **Label by** property, for example *full_name*.
4. Choose the next identity, for example *Account*, and its **Label by**, for example *account_number*.

### Geo location {#settings-geo}

| Control | Default | What it does |
| --- | --- | --- |
| **Show the location** | **Follow pointer** | **Follow pointer** (the map halo of the entity you point at), **Selected entities** (halos for up to eight selected entities) or **Off**. Needs data. |
| **Map shown** · *N* km across | 1,500 | How much map a halo shows, from 1 to 20,000 km. The slider is logarithmic and applies as it moves; the number field applies on [[Enter]] or when you leave it. Greyed when **Show the location** is **Off**. |

**Geo location** stays usable for view-only accounts. How halos work is described in [Timeline and map](#graph-timeline-map).

### Edges {#settings-edges requires=graph:create}

| Control | Default | What it does |
| --- | --- | --- |
| **Edge weight** | **Off** | Draws links thicker by weight: **Off**, **Default (edge weight)** or **By** *property*. Needs data; greyed under **Performance mode**. |
| **Link sub text** | **Automatic (date and time)** | The smaller line under each link label: the link's date and time, **Off**, or a link property. Needs data. A link's own sub text set in **Customize** wins. |
| **Aggregate links** | Off | Draws the links between the same two nodes as one, with how many and a total. Double-click one to expand it. |
| **Aggregate** | **Both directions together** | **Both directions together** or **Each direction apart**. Shown while **Aggregate links** is on. |
| **Total of** | **No total (count only)** | A numeric link property to add up on each aggregated link. A property chosen earlier that this graph does not hold reads "(not in this graph)". Shown while **Aggregate links** is on. |

While links are aggregated, the hint reads "Double-click an aggregated link (or right-click ▸ Expand Links) to show its links; again to merge them back." When edge bundling is on, it adds: "Edge bundling is not applied while links are aggregated."

### Layout options {#settings-layout requires=graph:create}

| Control | Default | Shown for | What it does |
| --- | --- | --- | --- |
| **Layout** | **Concentric (default)** | every layout | The whole graph's layout (see [Layouts](#layouts)). **Hierarchical** is greyed with 300 or more shown nodes. |
| **Direction** | **Top to bottom** | Hierarchical, Layered | **Top to bottom** or **Left to right**. |
| **Order levels by** | **Edge direction** | Hierarchical | **Edge direction** or **Hub size**. Choosing **Hierarchical** sets **Direction** back to **Top to bottom** and this back to **Edge direction**. |
| **Layers by** | **Distance from the source** | Layered | **Distance from the source**, **Node type** or **A property**. |
| **Layer property** | | Layered, by a property | The property whose values make the layers ("Choose a property"). Nodes with no value go in an "Unspecified" layer. |
| **Group by** | **Node type** | Grouped | **Node type** or **A property**. |
| **Group property** | | Grouped, by a property | The property whose values make the clusters. Nodes with no value go in "Unspecified". |
| **Links along the chart** | **By time (true distance)** | Timeline | **By time (true distance)** or **Even (same room for each link)**. |
| **Hide entities with no link on the chart** | Off | Timeline | Leaves out entities that have no dated link. |
| **Show every date (links' other dates, all of an entity's)** | Off | Timeline | Draws the links' other dates and an entity's own dates too. |
| **Order lines by date again** | | Timeline, after you reordered lines | Puts the lines back in the order of their first dates. |
| **Entity spacing** | **Standard** | every layout but Timeline | **Compact** (closer), **Standard** or **Wide** (half as far again). |
| **Route links around entities** | Off | every layout but Timeline | Lets links bend round entities and their labels where a clear detour exists. "Routing uses Standard drawing and pauses while physics runs. Very large views use their usual link paths." |
| **Physics** | Off | every layout | Lets the graph settle by itself. Greyed under **Performance mode**, with 300 or more shown nodes ("Physics stays off with 300 or more shown nodes.") and with **Minimize crossed links** ("Physics stays off to keep the entities in their arranged order."). |

When **Hierarchical** is chosen with 300 or more shown nodes: "Hierarchical needs fewer than 300 shown nodes; layered is used instead."

## Layouts {#layouts requires=graph:create}

A layout places the entities on the canvas. Change it with the toolbar's **Layout** button or in **Settings ▸ Layout**.

### The Layout button

- **Click** to move the whole graph to the next layout. The tooltip names both: "Layout: Concentric. Click for Hierarchical. Right-click for options." **Hierarchical** is skipped with 300 or more shown nodes.
- **Right-click**, or press [[Shift+F10]] or the keyboard's menu key while the button has focus, to open the layout picker. [[Esc]] closes it.
- The button is greyed with no data, while the graph is busy and while a layout runs. For a view-only account its tooltip says why: "Your account can view this graph, not change or export it."

### The layout picker

| Part | What it does |
| --- | --- |
| **Apply to**: **Whole graph** / **Selected only** | Where the layout applies. **Selected only** needs at least two unlocked selected entities, and a current layout other than **Timeline**. The choice is kept while a selection is active; clearing the selection goes back to **Whole graph**. |
| Layout list | Every layout, the current one with a ✓, some with a short detail (for example **Peacock** *hubs and their leaves*). **Timeline** is greyed for **Selected only**. **Hierarchical** is greyed with 300 or more nodes (counted on the selection for **Selected only**). |
| **Lock selected positions** | Fixes the selected entities where they are, so layouts leave them alone. Shown when the selection has unlocked entities. |
| **Unlock selected positions** | Frees them again. Shown when the selection has locked entities. |

Lock and unlock are not offered on the **Timeline** layout.

### To lay out part of the graph

1. Select at least two unlocked entities, or a group frame with at least two visible, unlocked entities inside it.
2. Right-click **Layout** and choose **Selected only** under **Apply to**.
3. Choose a layout. Linkx arranges the selected entities around their earlier centre and turns **Physics** off if it was on.
4. To go back, choose **Undo**.

### To keep entities in place

1. Select them.
2. Right-click **Layout** and choose **Lock selected positions**.
3. To move them again, select them and choose **Unlock selected positions**.

### The layouts

| Layout | How it places the entities | Options (**Settings ▸ Layout**) |
| --- | --- | --- |
| **Concentric** (the default) | The most linked entity in the centre, the others in rings round it, each ring larger than the last. | **Entity spacing** |
| **Hierarchical** | Levels that follow the links' direction, or by hub size. Only with fewer than 300 shown nodes; otherwise **Layered** is used. | **Direction**, **Order levels by** |
| **Layered** | Layers by distance (in links) from the source, by node type, or by a property's value. | **Direction**, **Layers by**, **Layer property** |
| **Circle** | Every entity on one ring. | **Entity spacing** |
| **Star** | The most linked entity in the middle, the others round it. | **Entity spacing** |
| **Radial** | Rings by distance in links from the most linked entity. | **Entity spacing** |
| **Grid** | A square grid. | **Entity spacing** |
| **Spiral** | A spiral outwards from the centre. | **Entity spacing** |
| **Peacock** (hubs and their leaves) | Entities with a single link fan out round their hub; entities with no links go in a grid below. | **Entity spacing** |
| **Grouped** (clusters by type or property) | One cluster per node type, or per value of a property. | **Group by**, **Group property** |
| **Minimize crossed links** | Each connected group on its own ring, unlinked entities below, ordered round the rings to cross as few links as it can. Some links may still cross. **Physics** stays off. | **Entity spacing** |
| **Timeline** (entities on lines, links by date) | A line per entity, links placed at their dates. Whole graph only. See [Timeline and map](#graph-timeline-map). | **Links along the chart**, **Hide entities with no link on the chart**, **Show every date**, **Order lines by date again** |

![Timeline layout in a Graph window](images/graph-timeline-layout.png "Entity rows, dated links, and event frames on a time scale")

Layouts leave shapes and images where they are.

## Customize {#customize requires=graph:create}

**Customize** changes the look of the selected nodes and links: their text, colours, shape, size, icon and line.

![The Customize popup](images/graph-customize.png "Customize node: text, paint, form and icon, with a live preview")

### Opening it

Select one or more nodes or links, then choose **Customize** in the toolbar. The tooltip says what it will change: "Customize the selected 3 nodes and 1 link". With nothing to customize selected it reads "Customize: select a node, a link, a shape or an image first".

- With only shapes or images selected, the tooltip reads "Customize the selected shape or image", and their own popup opens instead (see [Working on the graph](#graph-canvas)).
- **Customize link** also opens by itself when you draw a new link.
- The button is greyed with no data and for view-only accounts.

### The popup

The header reads **Customize node** or **Customize link**, with how many are selected. With more than one, changes apply to all of them. When both nodes and links are selected, **Node** and **Link** tabs (with counts) switch between them; **Apply** covers both. **×** (**Close (Esc)**) closes without applying.

#### Node options

| Section | Control | What it does |
| --- | --- | --- |
| **Text** | **Node label** | The label. |
| | **Note** | A note on the node ("Write a note…"). |
| **Paint** | **Fill** / **Border** cards | Choose which one the colour controls paint. Each card shows its colour, or **Theme** (fill) / **Auto** (border). |
| | **Fill colour** / **Border colour** picker and swatches | The colour. Seven quick swatches. |
| | **Theme** / **Auto** chip | Back to the theme's fill, or a border worked out from the fill. |
| | **Colour effect** | With **Fill** chosen: **Individual** colours the selected nodes only; **Link** also colours their linked nodes and the links among them. |
| **Form** | **Node shape** | **Circle**, **Rectangle** or **Diamond**. |
| | **Size** · *n* | 5 to 30, in steps of 1 (15 by default). |
| **Icon** | **Choose an icon** | Opens the icon album. Reads "None · pick or upload" or "Click to change". **Remove** takes the icon away. |

The icon album (**Icons** · "Pick one, or upload an image") shows the icon sets turned on in **Libraries ▸ Icon sets**: the built-in set and your own, each under its name when there are several (see [Libraries](#libraries)). **Upload an image** takes any image file from your computer. [[Esc]] closes the album first, then the popup.

#### Link options

| Section | Control | What it does |
| --- | --- | --- |
| **Text** | **Link label** and **Label colour** | The label and its colour. **Theme** goes back to the theme's colour. |
| | **Link sub text** and **Sub text colour** | The smaller line under the label, up to 40 characters ("Sub text, e.g. date and time"). Left empty, the graph's **Link sub text** setting is used. |
| **Paint** | **Link colour** | The line's colour, with swatches. |
| **Line** | **Line style** | **Solid**, **Dashed**, **Dotted** or **Dashdot**. |
| | **Width** · *n* | 1 to 6, in steps of 0.5. |
| **Label plate** | **Theme** / **Custom** / **None** | The background behind the label. **Theme**: "The theme's plate and ring." **None**: "The label is drawn on the link alone." **Custom**: a **Plate** and a **Ring** colour, each with eight swatches (white and a slate ring to start with). |

#### Preview and footer

- The preview shows the change as you make it. After a change, click and hold on it (or hold [[Space]] or [[Enter]] while it has focus) to see the old look; the caption then reads "Old look".
- The footer counts the changes ("2 changes to apply", or "Nothing changed yet").
- **Reset** undoes your changes in the popup. **Cancel**, [[Esc]] or a click outside closes without applying. **Apply** sets only the options you changed on every selected element, as one **Undo** step. **Reset** and **Apply** are greyed until something changes.

### To restyle several nodes at once

1. Select the nodes.
2. Choose **Customize**.
3. Under **Paint**, choose **Fill**, then a swatch. Under **Form**, choose a shape and drag **Size**.
4. Hold the preview to compare with the old look.
5. Choose **Apply**. Only the fill, shape and size change; each node keeps its own label and icon.

> **Note:** What you set with **Customize** wins over conditional formatting for that style.

## Conditional formatting {#formatting requires=graph:create}

**Conditional formatting** styles nodes and links by rules: "when a node matches these conditions, draw it like this". Rules re-apply as the view changes; the data is never changed. Turning a rule off brings the plain look straight back.

![Conditional formatting](images/graph-formatting.png "A new node rule: when it applies, and how matching nodes are shown")

### Opening it

Choose **Conditional formatting** in the toolbar, or right-click the canvas and choose **Analyze ▸ Conditional Formatting…**. The button's tooltip reads "Conditional formatting: style nodes and links by rules", or "Conditional formatting (*n* on)" while rules are on; the button is then highlighted. It is greyed with no data and for view-only accounts.

The header shows how many rules the graph has. Rules higher in the list win when two set the same style.

### The rule list

| Control | What it does |
| --- | --- |
| **+ Node rule** / **+ Link rule** | Adds a rule at the top of the list, painting red, with one empty condition. |
| **Colour by a property…** | Makes one rule per value of a property: choose **Nodes** or **Links**, then a property ("Choose a property…"), then **Make rules**. It takes the 12 most used values, each in its own colour, named "*property* = *value*". **Cancel** closes it. |
| Checkbox before each rule | Turns a rule on or off without removing it. |
| Rule row | The rule's sample look, its name (or a description of it) and how many drawn elements it matches. Click it to edit the rule. |
| **↑** / **↓** | Moves a rule up (it wins over the ones below) or down. |
| **⧉** | Duplicates a rule, just below it; a named rule's copy is named "… (copy)". |
| **×** | Deletes a rule. |

With no rules: "No rules yet. Add one, or colour by a property."

**Use domain rules** · *domain* lists the active domain's rules read-only, with their match counts, under the graph's own. They are set by an administrator in **Configuration ▸ Rules ▸ Formatting rules**. The graph's own rules win over them. Untick it to leave them out of this graph. With none: "None set for this domain."

### Editing a rule

**Rule**

| Control | What it does |
| --- | --- |
| **Rule name** | Up to 80 characters. Left empty, the rule is described by its conditions. |
| **Applies to** | **Nodes** or **Links**. Switching clears the rule's styles. |
| **Match** | **All conditions** or **Any condition**. |

**When**

Each condition has a **Property**, an **Operator** and a **Value** (and a second value, "and", for ranges). **+ Condition** adds one, up to 12. **×** removes one. With none: "No conditions: the rule applies to every node." (or link). A condition with no property chosen is not used.

- **Property** offers **Facts** and **Properties**. Facts for nodes: **Node type**, **Links (degree)**, **Is alerted (yes / no)**, **Is pinned (yes / no)**; for links: **Is alerted (yes / no)** and **Is pinned (yes / no)**. A property this graph does not hold reads "(not in this graph)".
- **Value** suggests the property's most used values (up to 30).

| Operator | Compares |
| --- | --- |
| **equals**, **does not equal** | The whole value. Numbers compare as numbers ("2,500" equals 2500); ids as text. |
| **contains**, **starts with** | Text, upper or lower case alike. |
| **is one of** | Any of a list written "a, b, c". |
| **>**, **≥**, **<**, **≤** | Numbers. |
| **between** | Numbers from one value to the other, both included. |
| **before (date)**, **after (date)**, **between (dates)** | Dates, read as the timeline reads them. |
| **has a value**, **is empty** | Whether there is a value at all. |

**Is alerted** and **Is pinned** take only **equals** with **yes** or **no**.

Under the conditions, "Matches *n* nodes" counts the drawn elements the rule matches. **Select them** selects them on the graph to check (greyed at 0).

**Show as**

| For | Style | Range |
| --- | --- | --- |
| Nodes | **Hide matching nodes (and their links)** | on / off; the other styles are not shown while it is on |
| | **Fill**, **Border**, **Label** colours | a colour, or **Keep** (the element's own) |
| | **Shape** | **Keep**, **Circle**, **Rectangle**, **Diamond** |
| | **Size** | 5 to 40, or **Keep** |
| | **Icon** | an icon from the album, **Remove**, or **Keep** |
| Links | **Hide matching links** | on / off |
| | **Colour** | a colour, or **Keep** |
| | **Line** | **Keep**, **Solid**, **Dashed**, **Dotted**, **Dashdot** |
| | **Width** | 1 to 8 in steps of 0.5, or **Keep** |

### Which rule wins

- When two rules set the same style, the higher one wins. Different styles from several rules combine.
- The graph's own rules come before the domain's.
- A style set by hand with **Customize** wins over every rule for that style.
- Highlights (alerts, pinned evidence, paths) are drawn over the rules' styles.

### Footer

The footer reads "Not applied yet" after a change, otherwise "Rules re-apply as the view changes; the data is never changed." **Reset** puts the rules back as they were when you opened the editor. **Cancel**, [[Esc]] or a click outside closes without applying. **Apply** saves the rules with the graph, as one **Undo** step. **Reset** and **Apply** are greyed until something changes.

### To colour accounts by their branch

1. Choose **Conditional formatting**.
2. Choose **Colour by a property…**, keep **Nodes**, and choose the property, for example *branch*.
3. Choose **Make rules**. One rule per branch appears, each in its own colour.
4. Choose **Apply**. The legend lists the rules under **Formatting**.

### To mark large transfers

1. Choose **Conditional formatting**, then **+ Link rule**.
2. Name it, for example *Over 100,000*.
3. Under **When**, choose the amount property, the operator **≥**, and type \`100000\`.
4. Check "Matches *n* links". Choose **Select them** to see them on the graph.
5. Under **Show as**, choose a **Colour** and drag **Width** up.
6. Choose **Apply**.

## Saved views {#saved-views}

A saved view keeps a picture of where you are in a graph, to come back to it later. It holds the camera (pan and zoom), the drawn nodes and links and their positions, the selection, the graph's settings (formatting rules included) and the element filter.

Views are kept *in this browser, for this graph*: up to 30 per graph, newest first. They are not on the Service and do not follow you to another browser or computer. **Export JSON** carries a graph's views in the file, and **Import graph** adds them to this graph's views (see [The Graph window](#graph)).

The view tools are on the canvas's right-click menu, under **Views**. **Load View** and **Remove Saved Views** appear only once the graph has at least one saved view.

### To save a view {#save-view requires=graph:create}

1. Right-click the canvas background and choose **Views ▸ Save View**.
2. The **Save View** dialog says "Saved on this device for this graph (up to 30). A view with the same name is replaced."
3. Type a **View name**, or keep the one given ("View" with the date and time, in UTC).
4. Choose **Save view**. A notice confirms "View “*name*” saved."

If the browser cannot keep it: "The view could not be saved: this browser's storage is full or unavailable. Remove some saved views and try again."

### To load a view

1. Right-click the canvas background and choose **Views ▸ Load View**.
2. In **Load Saved View**, choose the **Saved view** (each is listed with when it was saved).
3. Choose **Load view**.

The view's settings, nodes, positions, camera and selection come back. The search is cleared and the window goes back to the **All** tab. A notice confirms "View “*name*” loaded." If the view holds more nodes than this window may draw: "View “*name*” loaded with *n* of its *m* nodes: at most *N* can be drawn at once here. The saved view itself is unchanged."

View-only accounts can load views.

### To remove saved views {#remove-views requires=graph:create}

1. Right-click the canvas background and choose **Views ▸ Remove Saved Views**.
2. The dialog says "Removes them for this graph only." Tick the views under **Saved views**.
3. Choose **Remove**. A notice confirms "Removed *n* saved view(s)."

## The legend {#legend}

The **Relationship Types** legend sits at the bottom left of the canvas. It shows when the graph has data and **On-graph components ▸ Relationship legend** is on. It takes no clicks, so the graph under it stays usable.

![The Graph window with its legend](images/graph-window.png "The legend at the bottom left of the canvas")

| Line | Financial data wording | Call data wording |
| --- | --- | --- |
| Solid, with an arrow | Observed financial transfer | Observed call / communication session |
| Dotted, with an arrow | Time-ordered sequence (not a transfer) | Time-ordered call sequence |
| Dashed, no arrow | Analytical grouping (shared property) | Analytical grouping (shared tower / device) |
| Orange dotted | Node flag (property of transaction) | Node flag (property of call record) |

The wording follows the active domain. While conditional formatting rules are on (the graph's and the domain's), the legend adds a **Formatting** section listing each rule with its sample look and name, so a snap of the graph explains itself.

## View-only accounts {#view-only}

A view-only account (no **graph:create**) can look through a graph but not change it.

| Place | Usable | Greyed or not offered |
| --- | --- | --- |
| **Info** | Every card; copy buttons; selecting neighbours in **Overview** | Editing a hand-made entity's properties |
| **Filter** | Everything | |
| **Settings** | **Nodes shown**, **Geo location** | **Drawing** (with **Reset this graph**), **Labels and cards**, **Edges**, **Layout** |
| Toolbar | | **Layout**, **Customize**, **Conditional formatting** (each with the tooltip "Your account can view this graph, not change or export it.") |
| Right-click **Views** | **Load View** | **Save View**, **Remove Saved Views** |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Search text | 200 characters |
| Matches kept for drawing | twice the **To** value of **Nodes shown** (at least 50); four times with **Include linked nodes** |
| **Nodes shown** range | 0–25 by default; **To** up to 100,000, within the drawing limit (see [The Graph window](#graph)) |
| Neighbours in **Overview** | 10 |
| Entity identities with their own label property | 60 |
| Geo halos with **Selected entities** | 8 |
| **Map shown** | 1–20,000 km (1,500 by default) |
| **Hierarchical** layout, **Physics** | fewer than 300 shown nodes |
| **Customize** node size | 5–30 |
| **Customize** link width | 1–6 |
| **Customize** link sub text | 40 characters |
| Formatting rules per graph | 50. At 50, **+ Node rule**, **+ Link rule**, **Colour by a property…** and duplicating are greyed with "At most 50 rules: remove one to add another."; **Colour by a property…** makes only as many rules as there is room for |
| Conditions per rule | 12 |
| Rule name | 80 characters |
| **Colour by a property…** | the 12 most used values |
| Value suggestions in a condition | 30 |
| Rule size | 5–40 |
| Rule link width | 1–8 |
| Saved views | 30 per graph, in this browser |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| The tabs say "Select a Graph window." | No Graph window is in front. | Click the Graph window you want. |
| The tabs say "This Table window follows …" | A Table or Chart window is in front. | Click the Graph window it follows. Table and Chart options are in their own toolbar. |
| **Range** is greyed: "Choose a number property under Search in." | No property is chosen under **Search in**. | Switch on one or more number properties under **Search in**. |
| "The chosen properties hold no amounts." | The chosen properties hold text or ids. | Choose a property that holds amounts. |
| "**Search**: No result found." | Nothing matched. | Check the reading line under the box. A long number is read as text; try a comparison or fewer characters. |
| **Matches** is larger than what is drawn | Only matches within the **Nodes shown** range are drawn. | Widen **Nodes shown** in **Settings**. |
| **Include linked nodes** has no effect | The search is a comparison or a range ("Not used by comparisons and ranges."). | Search for text or an exact number to include neighbours. |
| Fewer matches than expected | Another filter is at work ("Also applied in the window: …"). | Show hidden nodes, reset the timeline, or change **Filter Elements**. |
| **Show labels**, **Show titles on hover**, **Edge weight** or **Physics** is greyed | **Performance mode** is on. | Turn **Performance mode** off. |
| **Physics** is greyed: "Physics stays off with 300 or more shown nodes." | Too many nodes are drawn for physics. | Show fewer nodes, or work without physics. |
| **Hierarchical** is greyed in the list | 300 or more nodes are shown. | Show fewer nodes, or use **Layered**. |
| **Selected only** is greyed in the layout picker | Fewer than two unlocked entities are selected, or the layout is **Timeline**. | Select more entities, unlock them, or leave **Timeline**. |
| The settings groups are greyed: "View only: your account can look through this graph (Nodes shown) but not change its settings." | A view-only account. | Ask an administrator if you need to change graphs. |
| "Customize: select a node, a link, a shape or an image first" | Nothing customizable is selected. | Select a node or a link, then choose **Customize**. |
| A rule does not change some nodes | A higher rule sets the same style, the node was styled by hand with **Customize**, or an alert or pin highlight is drawn over it. | Move the rule up, or use **Reset Node Styles** on the canvas's right-click menu to clear the hand-made styles. |
| A rule matches nothing | Its value does not match the data's wording, or the property is "(not in this graph)". | Pick a suggested value, check the operator, and use **Select them** to test. |
| Edge bundling stops while links are aggregated | Bundling is not applied while links are aggregated. | Turn **Aggregate links** off to bundle. |
| A saved view is missing | Views are kept in this browser for this graph. Another browser or computer does not have them; a graph with a different number of entities or links (data added or removed) counts as another graph. | Use the browser where you saved it. To pass views on, use **Export JSON** and **Import graph**. |
| "The view could not be saved: this browser's storage is full or unavailable…" | The browser's storage is full or turned off. | Remove some saved views and try again. |
| "View “…” loaded with *n* of its *m* nodes…" | The view holds more nodes than this window may draw. | Turn on GPU drawing in **Libraries ▸ Graph rendering**, or accept the smaller view. The saved view is unchanged. |
| **Apply** in **Customize** or **Conditional formatting** cannot be undone; a notice says "Undo and Redo are off for this graph: it holds more than 4,500 entities and links together." | The graph is too large for Undo. | Note the old values before you apply, or use **Reset this graph**. |

For the full list of messages, see [Messages and what to do](#messages).

## Keys {#keys}

| Key | Where | What it does |
| --- | --- | --- |
| [[Enter]] | **Find nodes…** | Applies the search. |
| [[Enter]] / leaving the field | **Nodes shown** **From** / **To**, **Map shown**, a property value | Applies the value. |
| [[Esc]] | A property value | Puts the old value back. |
| [[Tab]], then [[Enter]] | **Overview** | Reaches a neighbour and selects it. |
| [[Shift+F10]] or the menu key | **Layout** button | Opens the layout picker. |
| [[Esc]] | Layout picker, **Customize**, **Conditional formatting** | Closes it (the icon album first, when open). |
| Hold [[Space]] or [[Enter]] | **Customize** preview | Shows the old look while held. |

See [Keyboard shortcuts](#shortcuts) for the rest.

## Related {#related}

- [The Graph window](#graph)
- [Working on the graph](#graph-canvas)
- [Timeline and map](#graph-timeline-map)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
- [Libraries](#libraries)
- [Configuration](#configuration)
- [Messages and what to do](#messages)
