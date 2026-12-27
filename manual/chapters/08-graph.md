---
id: graph
title: The Graph window
part: Analysts
order: 20
summary: Opening a graph, linking it to a Source, its parts and flags, relationship tabs, how much is drawn, the toolbar, saving, import and export, the graph report, and loading.
windows: window/graph
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The **Graph** window draws entities (people, companies, accounts) as nodes and the links between them as edges. It is where most link analysis happens: you read the network, look for hubs, chains and circles, mark what matters and keep it as evidence, as your own saved graph or as a report.

This chapter covers the window itself: opening it, its parts, how much it draws, the toolbar, saving, files, exports and the graph report. The other Graph chapters cover the rest:

- [Working on the graph](#graph-canvas): selecting, right-click tools, editing, annotations and search on the canvas.
- [The Graph side panel and styling](#graph-panel): the right panel's **Info**, **Filter** and **Settings** tabs, layouts, **Customize** and **Conditional formatting**.
- [Timeline and map](#graph-timeline-map): the timeline at the foot of the window and geo location.
- [Alerts, pinned evidence and groups](#graph-cards): the cards on the canvas and the actor profiles.

![A graph opened from evidence](images/graph-window.png "Relationship tabs, the graph, its legend, cards and timeline, and the right panel")

## Who can use it {#who-can-use}

Any account that can read graphs can have a Graph window open. What you can do in it depends on your access.

| Access | What you can do |
| --- | --- |
| Full graph access (can create graphs) | Open blank Graph windows from the launcher, link them to a Source, change, style, save, import and export graphs. |
| **View only** (can read graphs, cannot create them) | Look at a graph opened for you from **Reports** or **Tasks**, move around it and read it. Nothing is changed and nothing leaves the window. |
| Can edit evidence | Also sees **Save to evidence** in a Graph window opened from Service evidence. |

### What a view-only account sees {#view-only}

A **View only** flag shows in the toolbar. Point to it to read "Your account can view this graph, not change or export it."

**Hidden** (not shown at all):

- the **Link** form and the **Unlink** button;
- the **Export** menu (**Take a snap…**, **Print graph…**, **Export JSON**, **Generate report…**);
- **Save to My graphs** and **My graphs**;
- **Save to evidence**, unless the account may also edit evidence;
- **Unpin** (×) on **Pinned Evidence** rows and **Ungroup** on **Merged & Grouped** rows (see [Alerts, pinned evidence and groups](#graph-cards)).

**Greyed**, with "Your account can view this graph, not change or export it." as the tooltip:

- **Undo**, **Redo**, **Reset graph**, **Conditional formatting**, **Customize**, **Import graph** and **Layout** in the toolbar;
- every right-click item that would change the graph or copy data out of it (adding, deleting, linking, grouping, merging, styling, pins, saved views and the like). Each greyed item says why in its tooltip.

Editing by double-click, drawing a link by dragging, resizing areas and reordering timeline rows are also turned off.

**Still usable**:

- the counts, the flags and the relationship tabs;
- **Zoom in**, **Zoom out**, **Zoom to area**, **Fit graph**, **Timeline**, **Open as table**, **Open as chart** and **On-graph components**;
- selecting (also [[Ctrl+A]]), the actor profile cards, search in the **Filter** tab, expanding neighbours and finding paths;
- **Nodes shown** in the **Settings** tab (**Order by**, **Direction** and the range). The tab says: "View only: your account can look through this graph (Nodes shown) but not change its settings." The rest of **Settings** is greyed.

> **Note:** Elsewhere in the right panel the same reason reads "Your account can view this, not change or export it."

## Opening a Graph window {#opening}

| From | How | What it shows |
| --- | --- | --- |
| **Tasks** | **Show graph** on a run (see [Tasks](#tasks)) | The run's graph. A run that is still going is linked to its Source session; a finished run loads at once. |
| **Reports** | **Open graph** on Service evidence or a system report (see [Reports and evidence](#reports-and-evidence)) | The evidence graph, or the report's graph. |
| A **Source** window | **Link to Graph Window** on the Session chip (see [The Source window](#source-window)) | A new Graph window linked to that Source's running session. |
| **Reports ▸ My graphs** | Open a graph you saved (see [Reports and evidence](#reports-and-evidence)) | The saved version, drawn as it was saved, with its linked Table and Chart windows. |
| An STR alert | Its results (see [STR alerts](#alerts)) | The alert's graph. |
| The launcher | **Graph** (accounts that can create graphs) | A blank window. |

A blank window offers three ways to start:

- link it to a streaming Source window (see [Linking to a Source window](#link-source));
- open a graph file with **Import graph**;
- build a graph by hand: right-click the canvas and add components. Adding the first one makes the window a new graph, and the counts change from **No data** to **New graph · 0 nodes** and then to the real counts.

> **Note:** Graph, Chart and Table windows together are limited to 5 open at a time (see [Windows](#windows)).

## Linking to a Source window {#link-source requires=graph:create}

A blank Graph window can follow a running Source window's session: the session's relationships appear as tabs and the graph fills as the Source works. The link form shows only in a window that is not linked to anything and that holds no graph opened from elsewhere, and only for accounts that can create graphs.

### To link a Graph window to a Source window

1. Open a blank Graph window from the launcher.
2. In the toolbar, type in **Enter source ID**: the Source window's ID, its session ID, or its title as shown (for example "Source 1234"). Streaming Source windows are suggested as you type. At most 128 characters.
3. Choose **Link**. It is greyed while the field is empty or while a link is being made. The window shows **Linking to session …** while the request runs.
4. A notice says **Graph linked**: "Linked to session N." The session's relationships appear as tabs above the canvas.
5. As soon as the session reports its relationships, the window loads **All** by itself. You do not need to choose a tab. For a finished run opened from **Tasks** or an STR alert, **All** loads at once.

A link is possible only while that Source is ingesting or streaming. A graph that was drawn for something else (evidence, a run, a file) is cleared when the link is made. A graph you started by hand in the window stays until a relationship loads.

### To unlink

1. Choose **Unlink** in the toolbar (tooltip **Unlink from session N**).
2. The window stops following the session, **the drawn graph is cleared** and the window is blank again. This happens whatever the Service answers.

> **Note:** Unlinking cannot be undone. To keep the graph, save it first (**Save to My graphs**) or export it (**Export JSON**).

### When the Source session ends

- The Source run is **terminated**: the window is unlinked and its relationship tabs go, but the drawn graph is kept. A notice says **Graph unlinked**: "Source session N was terminated; the graph is kept."
- The Source window is **closed**: the window is unlinked and reset to blank. A notice says **Graph unlinked**: "Source session N was closed."

### Messages when linking

| Notice | Message | What to do |
| --- | --- | --- |
| **Graph link blocked** | "The selected source window could not be found." | Check the ID or title. Only open Source windows can be linked. |
| **Graph link blocked** | "The selected source is not actively ingesting or streaming. Start ingestion or streaming first, then try again." | Start the Source window's run, then link again. |
| **Graph link failed** | "The selected source window could not be linked. Please check the source window and try again." | Check the Source window, then try again. |
| **Graph status update** | "Graph status is temporarily unavailable for this source." | The live status of the session could not be read for a moment. It shows at most once a minute, for 6 seconds. Wait; the link stays. |

For every message in the application, see [Messages and what to do](#messages).

## The parts of the window {#parts}

| Part | Where | What it is for |
| --- | --- | --- |
| Counts | Toolbar, left | How much of the graph is drawn (see below). |
| Flags | Toolbar, after the counts | Short warnings and states (see the table below). |
| Link form or **Unlink** | Toolbar | Linking to a Source window (accounts that can create graphs). |
| Tools | Toolbar, right | History, save, edit, file and view buttons (see [The toolbar](#toolbar)). |
| Fold tab | Under the toolbar, right end | **Hide the toolbar** folds the toolbar away to give the graph more room; the tab then shows the counts (for example "25/294"), and **Show the toolbar** brings it back. Each Graph window remembers its choice. |
| Relationship tabs | Above the canvas | **All** and one tab per relationship. |
| Canvas | Middle | The graph itself (see [Working on the graph](#graph-canvas)). |
| Legend | Bottom left of the canvas | **Relationship Types**: what each line style means. |
| Cards | Corners of the canvas | **Graph Alerts**, **Pinned Evidence**, **Merged & Grouped** (see [Alerts, pinned evidence and groups](#graph-cards)). |
| Timeline | Foot of the window | Dates of the drawn nodes and links (see [Timeline and map](#graph-timeline-map)). |
| Right panel | Right of the workspace | **Overview**, **Assistant**, **Info**, **Filter** and **Settings** for the window in front (see [The Graph side panel and styling](#graph-panel)). |

### Counts

The counts read **Showing N of M nodes · n of m edges**: N nodes drawn out of the M the graph holds, and the same for links.

- During a search they read **Search: N of M nodes (k matches) · n of m edges**.
- With nothing to count they read **No data**, or **New graph · 0 nodes** in a window you started by hand.
- While a layout runs, **· arranging…** is added. While more of the graph is arriving, the loading message is added, for example **· Fetching all relationships… 40%**.
- On a narrow toolbar the count shortens to **N/M**. Point to it to read the full counts.

### Flags in the toolbar

| Flag | Shown when | Its tooltip, and what it means |
| --- | --- | --- |
| A red dot before the counts | The graph was loaded while its run was still going. | While the run goes, the dot sends out ripples, a streak runs along the toolbar's lower edge, and the note "Run going: new data is arriving. Click the dot to load it." shows by itself now and then. Once the run has finished, the dot holds still and reads "Run finished: the graph here was loaded before the end. Click the dot to load the whole graph (edits made here are lost)." Clicking it reloads the graph, and the dot goes away. **Edits made in the window are lost on reload.** |
| Warning triangle | The run settings of the data were not recorded. | "Run settings: not recorded, so it is not known whether own columns or an own column mapping were used." The note shows by itself every 30 seconds while the window is in front. Its colours are set in **Theme Studio** under **Graph Window**. |
| A text flag about run settings | The run used the analyst's own settings. | Point to it to read which. |
| **Incomplete** | The Service finished with part of the graph missing. | "The Service finished with part of the graph missing: … Load it again before relying on it." The middle part says how much came (for example "1,200 of 1,500 entities and 3,000 of 3,400 links came"), or that the Service cut it, and why. |
| **N links without ends** | Some links name entities that were not in the data. | "Links whose entities were not in the data: they are not drawn nor counted." |
| **Limited to N** | You asked for more nodes than this computer may draw at once. | One of: "This renderer shows at most N nodes at once." (standard drawing) · "This computer's GPU benchmark allows N nodes at once (Libraries → Graph rendering)." · "A temporary limit of N nodes, until the GPU benchmark is run (Libraries → Graph rendering)." |
| **Kept at N** | You expanded, hid or added nodes on a smaller view. | "Your changes (expanded, hidden or added nodes) were made on a view limited to N nodes, and are kept on it. Change the limit to start again with up to …" |
| **Large view: may be slow** | More nodes are drawn than the warning level (300 with standard drawing; as measured with the GPU). | No tooltip. |
| **Standard** or **GPU** | Always. | "Standard rendering. GPU rendering can be turned on in Libraries → Graph rendering." or "Drawn with the GPU (Libraries → Graph rendering)." |
| **View only** | A view-only account. | "Your account can view this graph, not change or export it." |

Only one of **Limited to N**, **Kept at N** and **Large view: may be slow** shows at a time, in that order.

### Empty and waiting states {#empty-states}

When there is nothing to draw, the canvas says why:

| Title | Text | When |
| --- | --- | --- |
| **No graph to render** | "Open a graph from a report or a task, or link this window to a streaming Source session." With **Tip:** "To create an instant graph, start by adding components from the canvas context menu." | A blank window, not linked. |
| **This graph could not be restored** | A note on why. | A window of your last workspace whose graph did not come back. |
| **No graph data** | "This run has no relationships to draw. A run whose rows match no rule makes no network." | A finished run with nothing to draw. |
| **No graph data** | "Session N has no relationships to draw. A run whose rows match no rule makes no network." With **Load again**. | A linked session came back empty. **Load again** asks once more. |
| **Waiting for the linked session** | "Linked to session N. Its relationships appear as tabs above the canvas once the session reports them." | Linked, and the session has no relationships yet. |
| **Choose a relationship** | "Pick a relationship tab above the canvas (or All) to load the graph." | Relationships are known but none is loaded. This is rare: **All** loads by itself. |

## Relationship tabs {#relationship-tabs}

The tabs above the canvas list the graph's relationships, with **All** first (its tooltip: **All relationships**). Choose a tab to see only that relationship: its links and the entities they join. Your own notes and labels stay.

- Names read as words: a relationship coded FUND_FLOW shows as **Fund flow**.
- A tab's colour dot is the relationship's colour from the Service. Relationships without one share the theme's colour.
- A spinner on a tab means it is loading.
- In a graph that holds its own links (saved evidence, a finished run, a file, a saved graph or a restored workspace), pointing to a tab shows how many links it holds, for example "FUND_FLOW: 120 links". In a window linked to a running Source, the tooltip gives the relationship's name only, because the Service is asked for each relationship as you choose it.
- Under a tab, the drawing limit counts among that relationship's entities, starting from the best-linked one, so its links are drawn even in a large graph.
- Each tab keeps its own expand and collapse changes.
- A linked window shows the strip "Waiting for relationships from session N…" until the session reports its relationships.

**Keys:** with a tab focused, [[Left]] and [[Right]] move along the tabs, [[Home]] goes to the first and [[End]] to the last. When the tabs do not fit, the mouse wheel scrolls the row sideways.

Clicking a row in the **Pinned Evidence** or **Merged & Grouped** card whose item is not under the drawn tab switches the window to **All**, then shows the item there.

### Messages from the tabs

| Notice | Message | What happened |
| --- | --- | --- |
| **Graph not loaded** | "… The graph shown before is kept." | A tab could not be loaded. The window goes back to the tab that was drawn. |
| **Graph not loaded** | "This window shows an earlier run. Its Source window has run again since, so the session now holds the newer run's graph. Open that run's graph from Tasks." | The window was opened for a run that its Source window has since replaced. |
| **Graph Empty** | "No graph data found for this session." or "No graph data found for relationship X." | The Service returned nothing. The window stays open and linked. |

## How much is drawn {#how-much-is-drawn}

A large graph is drawn in part. Each newly fetched graph starts with the first **25** nodes (or the number set in **Libraries ▸ Graph defaults**), and any search is dropped.

You choose more in the right panel's **Settings** tab, under **Nodes shown**:

| Control | What it does |
| --- | --- |
| **Order by** | **Arrival order** (the default), or a property to order the nodes by. Greyed until a graph is loaded. |
| **Direction** | **Ascending** or **Descending**. Shown only when **Order by** is a property. Nodes without that property are left out while ordering by it: the panel says "Nodes without "key" are left out while ordering by it." |
| **Nodes shown, by position** | A slider with two handles, **From** and **To**, across the graph's nodes. Drag the handles; the range applies when you let go, or at once with the arrow keys. Without a graph it reads "Load a graph first." |
| **From** / **To** | The same range as numbers. A typed value applies when you press [[Enter]] or leave the field. Values are kept between 0 and 100,000, and **To** is always at least one more than **From**. |

The panel repeats the toolbar's warnings: "Limited to N: …", "Kept at N, where your changes were made. Change the range to start again with up to …", and "Showing more than N nodes may be slow." Its header shows three figures: **Shown** (of all nodes), **Limit** (**nodes at once**, **from benchmark** or **until benchmarked**) and **Drawn by** (**Standard** or **GPU**).

### Drawing limits

The most a window can draw at once depends on how it draws:

| Drawing | Most nodes at once | **Large view: may be slow** from |
| --- | --- | --- |
| **Standard** | 2,000 | 300 |
| **GPU**, before the benchmark | 5,000 | as measured; 1,000 until then |
| **GPU**, after the benchmark | what this computer's benchmark allows, up to 20,000 | as measured |

GPU drawing and its benchmark are in **Libraries ▸ Graph rendering** (see [Libraries](#libraries)).

| Notice | Message | When |
| --- | --- | --- |
| **Drawing limit reached** | "N more nodes could not be shown: this renderer draws at most N at once." | Expanding, revealing, **Bring to Front**, **Show only these** or a double-click would go past the limit. |
| **Faster drawing available** | "This device can draw large graphs faster with its GPU. You can turn it on in Libraries → Graph rendering, after a short benchmark." With **Open Libraries**. Shows for 12 seconds. | Once per device, when standard drawing shows more than 300 nodes on a device that can use its GPU. |
| **GPU benchmark needed** | "GPU graphs show at most N nodes until a short benchmark sets this computer's own limit." With **Open Libraries**. | Once, when GPU drawing is on but the benchmark has not been run. |
| **Switched to standard rendering** | "GPU drawing stopped working, so graphs in this tab are drawn without it for now. Your view was kept. To try again: Libraries → Graph rendering → Check again." | The GPU failed while drawing. The graph is drawn again without it; your view stays as it was. |

### To draw more of the graph

1. Double-click a node to show its neighbours, or right-click it and choose **Expand Neighborhood**.
2. To take neighbours away again, right-click the node and choose **Collapse Neighborhood**.
3. To draw a larger slice, open the right panel's **Settings** tab and widen **Nodes shown**.
4. To bring back nodes you hid, right-click the background and choose **Select ▸ Show Hidden Nodes**.

See [Working on the graph](#graph-canvas) for the right-click tools.

## The toolbar {#toolbar}

Point to any button to see its tooltip. A view-only account sees "Your account can view this graph, not change or export it." on the buttons it cannot use. The buttons, left to right:

| Button | Tooltip | What it does | Greyed or hidden |
| --- | --- | --- | --- |
| **Undo** | **Undo (Ctrl+Z)** | Steps back through your changes, including what is drawn (**Bring to Front**, a card's **Show only these**). Each step also brings back the settings, search, selection and where you were zoomed and panned. | Greyed: view-only, while loading, or nothing to undo. |
| **Redo** | **Redo (Ctrl+Shift+Z)** | Steps forward again. | As **Undo**. |
| **Reset graph** | **Reset graph: its view back to the defaults** | Puts the view back to the defaults after you confirm (see [Reset graph](#reset-graph)). | Greyed: view-only, while loading, or no nodes. |
| **Save to STR results** | Changes with state (see [Save to STR results](#save-str-results)) | Saves the STR alert's results from these windows. A dot marks results out of date. | Shown only in an STR alert's graph, to the alert's assignee, while the alert is **Analysed** or **Feedback failed**. Greyed while saving. |
| **Save to evidence** | Changes with state (see [Save to evidence](#save-evidence)) | Saves your changes as the evidence's next version. A dot marks unsaved changes. | Shown only in a Service evidence graph, with evidence-edit access, when the Service keeps versions. Greyed while saving, before the graph has loaded, or with nothing to save. |
| **Save to My graphs** | Changes with state (see [Save to My graphs](#save-my-graphs)) | Opens a popup to keep the graph for yourself. A dot marks unsaved changes. | Hidden: view-only, and in evidence and STR alert graphs. Greyed while the graph cannot be saved. |
| **My graphs** | **My graphs: open your saved graphs in Reports** | Opens **Reports** on the **My graphs** tab, or brings it to the front. | Hidden: view-only, in evidence and STR alert graphs, and in a window linked to a Source. |
| **Conditional formatting** | **Conditional formatting: style nodes and links by rules**, or **Conditional formatting (n on)** while rules are on | Opens the formatting box (see [The Graph side panel and styling](#graph-panel)). The button is highlighted while rules are on. | Greyed: view-only, or no data. |
| **Customize** | **Customize the selected N nodes and M links**, **Customize the selected shape or image**, or **Customize: select a node, a link, a shape or an image first** | Changes the look of what is selected, or opens the shape or image popup (see [The Graph side panel and styling](#graph-panel)). | Greyed: view-only, no data, or nothing selected. |
| **Import graph** | **Import graph: a JSON graph file (replaces what is shown)** | Opens a graph file in this window (see [Import a graph file](#import)). | Greyed: view-only, while loading, or while linking. |
| **Export** | **Export** | A menu: **Take a snap…**, **Print graph…**, **Export JSON**, **Generate report…** (see [Export](#export)). | Hidden: view-only. Greyed: no data. |
| **Zoom in** / **Zoom out** | **Zoom in**, **Zoom out** | Zooms the view in or out by a step. | Greyed: no data. |
| **Zoom to area** | **Zoom to area: drag a box over the graph** | Drag a box; the view zooms to it. Works once, then turns off. The button stays pressed until you drag. | Greyed: no data. |
| **Fit graph** | **Fit graph** | Fits everything drawn into the view. | Greyed: no data. |
| **Layout** | **Layout: current. Click for next. Right-click for options.** | Click to move the whole graph to the next layout. Right-click, [[Shift+F10]] or the context-menu key opens the layout picker. **Hierarchical** is skipped when 300 or more nodes are drawn. Moving to **Hierarchical** this way sets it top to bottom, ordered by link direction. See [The Graph side panel and styling](#graph-panel). | Greyed: view-only (with the view-only tooltip), no data, while loading, or while a layout is being applied. |
| **Timeline** | **Timeline: expand or collapse the date filter**, or **Timeline (a period is applied)** | Opens or folds the timeline (see [Timeline and map](#graph-timeline-map)). | Greyed: no data. |
| **Open as table** | **Open as table: this graph's nodes and links as rows, in their own window** | Brings this graph's Table window to the front, or opens one (see [Table and Chart windows](#table-and-chart)). | Greyed: no data. The window limit applies. |
| **Open as chart** | **Open as chart: this graph's network metrics as charts, in their own window** | Brings this graph's Chart window to the front, or opens one (see [The Chart window](#chart-window)). | Greyed: no data. The window limit applies. |
| **On-graph components** | **On-graph components** | Chooses what shows on the canvas (see [On-graph components](#on-graph-components)). | Always available, view-only too. |

Only one of the three save buttons ever shows in a window: **Save to STR results** in an alert's graph, **Save to evidence** in an evidence graph, **Save to My graphs** elsewhere. It sits after **Reset graph**.

## Reset graph {#reset-graph requires=graph:create}

**Reset graph** puts the graph's view back to the defaults from **Libraries ▸ Graph defaults**: settings, formatting, filters, search, node styles and what is shown. The entities and links themselves stay as they are, including those you added, edited, merged or deleted. It is one step you can undo.

### To reset the graph

1. Choose **Reset graph** in the toolbar.
2. A dialog **Reset graph** asks: "Put this graph's view back to the defaults: settings, formatting, filters, search, node styles and what is shown. Its entities and links stay as they are. You can undo it."
3. Choose **Reset**, or **Cancel** to leave it.

### In a Service evidence graph

With the right to edit evidence, the dialog offers a choice under **Reset**:

- **View only**: as above.
- **Back to the original evidence**: draws the evidence as it first came, entities and links included.

Either can be undone, and neither is saved until you save to evidence. Choose **Reset** to go ahead. A notice **Reset graph** gives the result:

| Message | Meaning |
| --- | --- |
| "The original evidence is drawn. Save to evidence to make it the current version." | Done. **Save to evidence** shows a dot. |
| "The original evidence is archived (older than 180 days): it cannot be drawn or gone back to." | The original is in cold storage. Work from the current version. |
| "The original evidence could not be loaded." | The Service did not send it. Try again later. |
| "This window is not tied to Service evidence." | The window is not an evidence graph. |

## Save to STR results {#save-str-results}

In an STR alert's Graph window, the save icon saves the alert's results again from the windows as they are now (the Graph window and its linked Table and Chart windows). See [STR alerts](#alerts).

It shows only to the alert's assignee, while the alert is **Analysed** or **Feedback failed** (not after a failed analysis, nor once the feedback is sent). A dot marks results that are out of date.

| Tooltip | Meaning |
| --- | --- |
| **Save to … 's results: extract them from these windows**, with the alert's reference | No results saved from the windows yet. |
| **These windows changed since the results were saved: save again** | Out of date (a dot shows). |
| **The results are up to date with these windows** | Nothing to save. |
| **Saving to STR results…** | Saving. The button is greyed. |

A notice says **STR results saved** or **STR results not saved**, with the reason.

## Save to evidence {#save-evidence requires=evidence:edit}

A Graph window opened from **Service evidence** can save what you changed as the evidence's next version. The original is never overwritten.

The button shows only for accounts that may edit evidence, and only when the Service keeps versions for that evidence. Otherwise it is not shown.

### To save to evidence

1. Change the graph: group, hide, add, style or pin.
2. The save icon after **Reset graph** shows a dot. Its tooltip reads **Changed since version n: save to evidence as version n+1**.
3. Click it. A notice **Evidence saved** says "*reference*: saved as version n+1."

What counts as a change: the graph's entities and links, its formatting, settings and filters. A search does not: looking something up changes nothing, so it shows no dot and is not saved with the version.

| Tooltip | Meaning |
| --- | --- |
| **Changed since version n: save to evidence as version n+1** | Unsaved changes. |
| **Back to the original evidence, not saved: save to make it version n+1** | You went back to the original with **Reset graph**. |
| **Saved: version n (modified)**, **Saved: version n (reverted to the original)** or **Saved: version 0 (the original)** | Nothing to save. The button is greyed. |
| **Saved by someone else in the meantime: choose which version to keep** | Someone else saved a version while you worked. |
| **Saving to evidence…** | Saving. The button is greyed. |

The button is also greyed until the graph has loaded; its tooltip then reads **The graph has not loaded yet**.

### When someone else saved first

1. A notice **Evidence not saved** says "*reference* was saved by *name* in the meantime." Then Linkx asks **Changed elsewhere**: "*reference* was saved as version n by *name* while you worked. Save yours over it as the next version? Theirs stays in the history."
2. **Keep mine** saves yours as the next version. If someone saved yet again in between, you are told and asked again.
3. **No** asks **Take their version?**: "Version n is drawn here instead, and what you changed in this window is lost." **Take theirs** draws their version (a notice says "Version n is drawn."); **Not now** leaves things as they are.

Closing an evidence window with unsaved changes asks **Close without saving?** first. Without the right to edit evidence, nothing is unsaved and closing asks nothing.

### Messages when saving to evidence

| Message | What to do |
| --- | --- |
| "*reference* cannot be saved: … more than the … a version may hold. Remove some of it, or save it as a file instead (Export)." | The graph is too large for a version (by default 20,000 entities, 50,000 links or 16 MB). Remove some of it, or use **Export JSON**. |
| "The graph has not loaded in full: it cannot be saved." | Wait for it to load, or load it again. |
| **Evidence not saved**: "*reference* was saved by *name* in the meantime." | Answer the **Changed elsewhere** question that follows (see "When someone else saved first", above). |
| "This window is not tied to Service evidence." | The window is not an evidence graph. |

See [A report record](#report-record/evidence-versions) for versions and their history.

## Save to My graphs {#save-my-graphs requires=graph:create}

**Save to My graphs** keeps the graph for yourself, under a name, in **Reports ▸ My graphs**. The Service keeps it for your account only, with everything made on the graph: positions, styling, pins, saved views, settings and filters, and how its linked Table and Chart windows were set up. It is not evidence, and no evidence record is changed.

It is not offered in an evidence graph or an STR alert graph, which have their own save.

![Save to My graphs](images/my-graphs-save.png "Name the graph, add a note, and save it")

### To save a graph to My graphs

1. Choose **Save to My graphs** in the toolbar. Its tooltip reads **Save to My graphs: keep this graph for yourself, under a name**.
2. The popup **Save to My graphs** opens, headed **A new graph**.
3. Type a **Name** (up to 120 characters), for example "Hub accounts, first pass".
4. If you wish, add a **Note** on what this version is (up to 500 characters).
5. Choose **Save**. A notice **Saved to My graphs** says ""*name*" is saved in Reports ▸ My graphs."

The window now follows the saved graph and takes its name.

### To save the next version

1. After more changes, the save icon shows a dot. Its tooltip reads **Changed since it was saved: save "name" to My graphs as version n+1**. With nothing changed it reads **Save to My graphs ("name", version n)**, where *name* is the graph's name.
2. Choose it. The popup is headed **Next version of "name"**; the name is fixed and the hint says "Saved as version n+1 of this graph. Its earlier versions stay in its history."
3. Add a **Note** if you wish, and choose **Save**. The notice adds "as version n+1".

To keep it as a separate graph instead, tick **Save as a new graph instead**. The name becomes "*name* (copy)", which you can change; the hint says "Kept as a separate graph; this window then follows the new one."

**Cancel**, [[Esc]], × or a click outside the popup closes it without saving.

### When the graph cannot be saved

The button is greyed, and its tooltip and the popup give the reason:

| Reason | What to do |
| --- | --- |
| "Wait for the graph to finish loading." | Wait. |
| "The graph has not loaded in full. Reload it before saving." | Load it again. |
| "The graph could not be loaded. Reload it before saving." | Load it again. |
| "There is nothing on this graph to save yet." | Add something first. |

The popup can also show an **Analysis snapshot** notice:

- "The source analysis is still running. This saves a snapshot of the graph as it is now. Later results will not appear in this saved version."
- "This graph was loaded while the source analysis was running. Reload it to include any later results before saving."

| Message in the popup | What to do |
| --- | --- |
| **Save** greyed, tooltip "Give the graph a name." | Type a name. **Save** stays greyed until there is one. |
| "This graph cannot be saved: … Remove some of it, or save it as a file instead (Export)." | The graph is larger than a saved version may hold (by default 20,000 entities, 50,000 links or 16 MB). Remove some of it, or use **Export JSON**. |
| "The graph could not be saved." | Try again. The Service's own reason shows instead when it gives one. |

If the same saved graph was saved in another window while you worked, Linkx asks **Saved elsewhere**. **Save mine** saves this one over it as the next version (the other stays in its history); **Not now** leaves things as they are.

See [My graphs](#my-graphs) for opening, renaming and deleting your saved graphs.

## Import a graph file {#import requires=graph:create}

**Import graph** opens a JSON graph file in this window, replacing what it shows. Linkx reads its own graph files and plain files with nodes and edges lists.

### To import a graph file

1. Choose **Import graph** in the toolbar and pick a .json file.
2. If the window already shows a graph, **Confirm Replace** asks: "Any unsaved progress will be lost. Continue?" Choose **Continue**, or **Cancel**.
3. A notice **Graph imported** says, for example, "case-network.json: 240 nodes, 610 links, 3 pinned, 2 saved views."

What an import does:

- The window stops following a linked Source session, and is no longer tied to evidence, a run or a saved graph.
- A Linkx graph file brings its settings (with its formatting rules) and its element filter, and its positions when every node has one, so it is drawn as it was.
- Its pins are added to your pinned evidence and its saved views to this graph's **Saved views**. A view you already have under the same name is kept.
- Files are checked and cleaned before anything is drawn: ids longer than 512 characters, property names longer than 120 characters, properties beyond 300 per item and nesting deeper than 8 levels are left out.

### Messages when importing

All appear as **Could not open the graph file**:

| Message | What to do |
| --- | --- |
| "*file* is larger than 50 MB." | Use a smaller file. |
| "Unsupported file type. Only .json graph files are allowed." | Choose a .json file. |
| "This JSON file could not be read; it may be corrupted." | Export the file again. |
| "This JSON file does not contain a valid graph." | The file has no nodes and edges lists. |
| "Graph data must contain nodes and edges arrays." | As above. |
| "This file has more than 100,000 nodes." | Split the graph. |
| "This file has more than 300,000 links." | Split the graph. |
| "This file has no nodes." | No node in the file has a usable id. |
| "It may be corrupted or invalid." | The file could not be read for another reason. |

## Export {#export requires=graph:create}

![The Export menu](images/graph-export-menu.png "Export: a snap, a print, a JSON file or a PDF report")

| Item | Hint in the menu | What you get |
| --- | --- | --- |
| **Take a snap…** | The current view on an A4 page (PNG), in the NBE frame | A PNG picture of one A4 page. |
| **Print graph…** | The current view on an A4 page, in the NBE frame | The page, printed or downloaded as a PDF. |
| **Export JSON** | Download what is drawn as a graph file (production format) | A graph file you can import again or give to another analyst. |
| **Generate report…** | A PDF report of this graph (LinkX Graph Report template) | A full PDF report (see [The graph report](#graph-report)). |

The menu closes with [[Esc]] or a click outside it.

Before any export:

- While the graph is loading, a notice **Graph not ready** says "Wait until the graph has loaded." If loading failed, it says "The graph could not be loaded completely. Load it again first."
- If the graph is incomplete, **Incomplete graph** asks "The graph is incomplete: … Continue?". If it was loaded while its run was going, it asks "The graph was loaded while its run was still going, so it may lack what came after. Continue?". Choose **Continue** or **Cancel**.

Everything exported carries the **CONFIDENTIAL** marking and, where it applies, the run-settings remark.

### Take a snap and Print graph {#snap-print}

Both open the same popup, titled **Take a snap** or **Print graph**, with the frame's name (**NBE LinkX Chart Snap**). The picture is the view as the canvas shows it when you open the popup, so pan and zoom first. The footer says so: "What the canvas shows now: pan and zoom it first to frame the picture."

![Take a snap](images/graph-snap.png "The page, the profile cards to include, and a preview of the A4 page")

| Part | What it does |
| --- | --- |
| **Page** | **Landscape** (the default; "A4 on its side (most graphs are wide)") or **Portrait** ("A4 upright"). |
| **Node cards** ▸ **Show the profiles of** | The actor profile cards to draw beside their nodes, **n of 4**. The list holds the nodes you selected (up to 50); those whose card was open are ticked, marked **Card open**. At most 4 can be ticked ("At most 4 cards a picture"). A card that would cover another moves aside, with a line to its node. |
| Preview | The page as it will be, made again for each choice. It reads **Composing…** while it is made and **No preview** if it cannot be. The caption reads "1 A4 *orientation* page (PNG)" (snap) and "The view as drawn now, in the NBE LinkX Chart Snap frame." |
| **Take snap** (snap) | Downloads the PNG. The footer says "Making the picture…". |
| **Print** (print) | Opens the page to print. The footer says "Preparing the page…". |
| **Download PDF** (print only) | Downloads the page as a PDF. The footer says "Making the PDF…". |
| **Cancel**, × (**Close (Esc)**) | Closes the popup. [[Esc]] and a click outside do the same. |

Hints under **Node cards**:

- With no node selected: "Select nodes on the graph to show their profile cards in the picture."
- With actor profiles off: "Actor profiles are off for this graph: turn on Show actor profile on node click in the right panel's Settings tab."

The page has the NBE header with **LINK ANALYSIS · GRAPH SNAP**, the line "Source: *window title* · n nodes · m links drawn", the date and time, and the run-settings remark when it applies.

| File | Name |
| --- | --- |
| Snap | LinkxGraph_snapshot_*timestamp*.png |
| Print ▸ **Download PDF** | LinkxGraph_*window title*_*yyyymmdd-hhmm*.pdf |

### To take a snap or print the graph

1. Pan and zoom the canvas to frame what you want.
2. To add profile cards, select up to 4 nodes.
3. Choose **Export ▸ Take a snap…** or **Export ▸ Print graph…**.
4. Choose **Landscape** or **Portrait**, and tick the cards to show.
5. Choose **Take snap**, **Print** or **Download PDF**.

| Notice | Message | What to do |
| --- | --- | --- |
| **Take a snap** / **Print graph** | "The graph is not ready to capture yet." | Wait a moment and try again. |
| **Take a snap** / **Print graph** | "Graph is empty. Nothing to capture." | Draw something first. |
| **Take a snap** / **Print graph** | "The picture could not be drawn on a page." | Try again; if it persists, try a smaller view. |

### Export JSON {#export-json}

**Export JSON** downloads what is drawn, as a graph file. The file carries what you made on the graph: added and grouped elements, notes and attachments, **Customize** edits and icons, positions, the window's settings with its formatting rules, the element filter, the pins on what is drawn, and the graph's saved views. Nodes that are not drawn are not in the file.

The file is named LinkxGraph_export_*timestamp*_CONFIDENTIAL.json.

| Notice | Message |
| --- | --- |
| **Export JSON** | "Graph is empty. Nothing to export." |
| **Export JSON** | "Could not export the graph: …" |

## The graph report {#graph-report requires=graph:create}

**Export ▸ Generate report…** makes a PDF report of this window's graph, with any changes you made, in the **NBE LinkX Graph Report** template.

![The report form](images/graph-report-dialog.png "Cover, entities, analyst's parts, charts and tables, and range")

### To generate a graph report

1. Choose **Export ▸ Generate report…**. The form **Generate graph report** opens.
2. Check the **Cover**. Most fields are filled in from the graph.
3. Under **Entities**, choose how entities are named (**Identify entities by**).
4. Under **Analyst**, edit **Key findings**, write the **Assessment** and any **Follow-up actions**, and check the **Distribution marking**.
5. Under **Charts and tables**, check what the report takes.
6. Under **Range**, choose a **Preset**, or set your own limits.
7. Choose **Generate PDF**. The button reads **Generating…** and the footer "Drawing the PDF…" until the file downloads.

**Cancel**, × (**Close (Esc)**), [[Esc]] or a click outside closes the form. The form is greyed while the PDF is made.

### The report form

| Section | Field | Limit | What it is |
| --- | --- | --- | --- |
| **Cover** | **Case ID** | 80 characters | The case, for example "CASE-2026-014". Left empty, the cover reads "Case ID - Undefined". |
| | **Analysis Reference ID** | 80 characters | Filled with the evidence's reference, when there is one. It is also used in the file name. |
| | **Date & Time of Report** | read-only | When the form was opened. |
| | **Analyst / Investigator Details** | 160 characters | Filled with your name. |
| | **System Flagged Rule** | 300 characters | "The link analysis rule that flagged this evidence when it was ingested." |
| | **Graph Alert** | 300 characters | "This window's graph alert configuration." |
| | **Report title** | 160 characters | Starts as "Graph Report · *window title*". |
| | **Purpose** | 400 characters | Starts as "Link analysis of N entities and M relationships." For an incomplete graph, or one loaded mid-run, the caveat is added. |
| **Entities** | **Identify entities by** | | **Label (else the node ID)**, or a property such as a full name or account number. Entities without a value fall back to their label. It starts from the **Graph Alerts** card's **Name by** column, when one is chosen. While you have not edited **Key findings**, the draft follows this choice. |
| **Analyst** | **Key findings** | 4,000 characters; up to 200 lines | "One per line. Drafted from the graph; edit to your judgement." |
| | **Assessment** | 4,000 characters | "What the evidence means." Left empty, the report marks it "To be completed by the analyst". |
| | **Follow-up actions** | 4,000 characters; up to 200 lines | One per line: the action, then optionally the owner and the status, separated by a vertical bar. A missing status reads **Open**. |
| | **Distribution marking** | 120 characters | Starts as "CONFIDENTIAL · For authorised investigation use only". Printed in the footer of every page. |
| **Charts and tables** | **Measures (charts)** | | The charts of the Chart windows linked to this graph, with their colours and scope. With none linked, the automatic set: **Global Metrics**, **Degree Centrality**, **Betweenness Centrality**, **Flow In / Out / Net**, **Degree Distribution**, **Community Sizes** and **Heat Matrix (Day × Hour)**. A chart the data cannot support is left out and named after "Not charted:", with the reason (for example "*chart*: every value is 0 in this scope."). |
| | **Tables (Appendix B on)** | | The tables of the Table windows linked to this graph: their rows, filter, columns and sort. With none linked, the default tables: every entity and every relationship, flagged ones first. |
| **Range** | **Preset** | | **Brief** (the default), **Standard**, **Full** or **Custom**. |
| | **Subjects of interest**, **Profile cards**, **Strongest relationships**, **Rows per table** | whole numbers from 1; empty is **All** | How many of each go in. Each hint shows "n of m". Changing one makes the range **Custom**. |

| Preset | Subjects of interest | Profile cards | Strongest relationships | Rows per table |
| --- | --- | --- | --- | --- |
| **Brief** (the default) | 10 | 4 | 10 | 25 |
| **Standard** | 25 | 10 | 25 | 50 |
| **Full** | all | all | all | all, at most 2,000 per table |

**Full** is not unlimited for tables: "Every row of each table (at most 2,000)."

On the right, the preview shows the template's thumbnail, **Built-in · version n**, "Graph Report: this window's graph, with any analyst changes.", the list of **Sections in the report**, and a line summing up the range. The footer says "Sections with nothing to show are left out."

### What the PDF holds

- A cover with the case (or "Case ID - Undefined"), the reference, the flags and the run settings.
- The sections, each on its own page, in this order: **Summary**, **The graph**, **Subjects of interest**, **Relationships and patterns**, **Measures (charts)**, **Timeline**, **Alerts and indicators**, **Assessment and next steps**, **Method (Appendix A)**, **Tables (Appendix B on)**. Sections with nothing to show are left out.
- The **CONFIDENTIAL** watermark across every page but the cover, the distribution marking and the page number (n / N) in the footer, and the export record line when the export was recorded.

The file is named LinkxGraph_Report_*reference*_*timestamp*.pdf (without the reference when **Analysis Reference ID** is empty).

If the PDF cannot be made, a notice **Graph report** says "Could not generate the graph report: …".

## On-graph components {#on-graph-components}

![On-graph components](images/graph-overlay-menu.png "Choose what shows on the canvas")

**On-graph components** chooses what shows on the canvas. It is available to every account, view-only too. The button is lit while any component shows.

| Item | Where | What it shows | Starts |
| --- | --- | --- | --- |
| **All** | | Shows every component below except **Grid lines**, or hides them all when all show. A dash means some show. | |
| **Minimap** | Corner | Shown while part of the graph is outside the view. | On |
| **Relationship legend** | Bottom left | Line types. | On |
| **Node badges** | On nodes | Alert, pinned, flag, note, group and merged badges. | On |
| **Graph Alerts** | Bottom right | The alert card. | On |
| **Pinned Evidence** | Top right | The pinned items card. | On |
| **Merged & Grouped** | Top left | The merged and grouped nodes card. | On |
| **Grid lines** | Behind the graph | A reference grid: fine lines, with a stronger line every fifth. | Off |

Turning on **Graph Alerts**, **Pinned Evidence** or **Merged & Grouped** also opens that card and brings it to the front. Turning one off hides it in every Graph window.

Your choice is kept for your account in this browser and applies to every Graph window, in every tab of the browser. It is the same choice as **On-graph components** in **Libraries ▸ Graph defaults** (see [Graph defaults](#libraries-defaults/graph-components)).

### Grid lines, Snap to grid and Ruler unit

**Grid lines** are off until you tick them, and **All** leaves them as they are. The grid moves and scales with the graph as you pan and zoom; zoomed far out, lines that would crowd are left out. It is a guide on screen only: snaps, prints and the graph report do not show it. Its colours and thickness can be changed in **Theme Studio** (**Graph Window ▸ Grid Lines**).

While the grid shows, the menu adds:

- **Snap to grid**: an entity you drag settles on the nearest crossing of the grid's fine lines.
- **Ruler unit**: **Graph units** ("One graph unit is one screen pixel at 100% zoom"), **Centimetres** or **Inches** (as a print at 100% would measure). The ruler above the canvas marks distance from the graph origin, with faint subdivisions when there is room.

## Loading and errors {#loading}

While a graph loads, the window shows a loading screen with what it is fetching:

- "Fetching the evidence graph…", "Fetching the run's graph…", "Fetching all relationships…" or "Fetching "*relationship*"…", with a percentage or a count of items;
- "The … request is queued on the Service…" while the Service holds the request in its queue.

Large graphs arrive in parts. As soon as the first part is in, the graph is drawn and you can move around it; the counts show the loading message until the rest has come.

While a graph loads:

- editing is off (double-click, drawing links, annotations, **Add property**);
- right-click shows a notice **Graph loading**: "The graph can be edited once it has loaded.";
- **Undo**, **Redo**, **Reset graph**, **Import graph** and **Layout** are greyed, and **Export** asks you to wait.

| State | What you see | What to do |
| --- | --- | --- |
| Load failed | **Could not load the graph**, the reason (for example "Failed to fetch graph data.") and **Retry**. | Choose **Retry**. |
| Evidence with no graph | A notice **Graph Empty**: "No graph data found for this evidence." **The Graph window closes.** | Nothing to do: the evidence has no entities or links. |
| Part of the graph missing | **Incomplete** in the toolbar. | Load it again before relying on it. |
| Loaded while the run was going | The red dot before the counts. | Click the dot to load the latest graph (edits made in the window are lost). |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Nodes drawn by default | 25, unless **Libraries ▸ Graph defaults** say otherwise |
| **Nodes shown** range | 0 to 100,000 |
| Most nodes drawn, standard drawing | 2,000 |
| Most nodes drawn, GPU before the benchmark | 5,000 |
| Most nodes drawn, GPU after the benchmark | up to 20,000 |
| **Large view: may be slow**, standard drawing | above 300 drawn nodes |
| **Hierarchical** layout | fewer than 300 drawn nodes |
| Undo steps | the last 50 |
| Undo for edits to the graph | up to 4,500 entities and links together. Above that, a notice **History** says "Undo and Redo are off for this graph: it holds more than 4,500 entities and links together." **Bring to Front** and a card's **Show only these** can be undone at any size. |
| Source ID typed in **Enter source ID** | 128 characters |
| Graph file (import) | 50 MB, 100,000 nodes, 300,000 links |
| Profile cards in a snap or print | 4 |
| Report text fields | see [The report form](#graph-report) |
| Rows per table in a report | 2,000 |
| My graphs name / note | 120 / 500 characters |
| Evidence version and My graphs version (by default) | 20,000 entities, 50,000 links, 16 MB |
| Graph, Chart and Table windows open together | 5 |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Drawing limit reached** | The view is at the most this computer may draw. | Narrow the view, use a relationship tab, or turn on GPU drawing in **Libraries ▸ Graph rendering**. |
| **Limited to N** although the graph is larger | **Nodes shown** asks for more than the drawing limit. | Order the nodes by what matters (**Order by**) so the most useful ones are drawn, or turn on GPU drawing. |
| **Kept at N** | Your changes were made on a smaller view. | Change **Nodes shown** to start again with more nodes. Your expand and hide changes on that view are dropped. |
| Some link labels disappear briefly while panning or zooming | Standard drawing simplifies the view on graphs with more than 1,000 drawn links. | Pause to see the labels again. |
| **Incomplete** in the toolbar | The Service delivered only part of the graph. | Load it again before relying on it. |
| The graph disappeared after **Unlink** | Unlinking clears the graph. | Save to My graphs or export before you unlink. |
| **Graph link blocked** | The Source is not streaming, or the ID matches no Source window. | Start the Source run, check the ID, then link again. |
| **Waiting for the linked session** | The linked Source window has not reported relationships yet. | Wait, or check that its run is going. |
| **No graph data**: "This run has no relationships to draw." | The run's rows matched no rule. | Check the run's rules and data in the Source window. |
| The Graph window closed with **Graph Empty** | The evidence has no entities or links. | Nothing to do. |
| Buttons greyed with "Your account can view this graph, not change or export it." | A view-only account. | Ask an administrator if you need to change graphs. |
| No **Export** menu, no **Save to My graphs** | A view-only account. | As above. |
| No **Save to evidence** in an evidence graph | The account may not edit evidence, or the Service does not keep versions for it. | Ask an administrator. |
| **Customize: select a node, a link, a shape or an image first** | Nothing is selected. | Select something, then choose **Customize**. |
| **Layout** greyed | No data, the graph is loading, a layout is being applied, or a view-only account. | Wait for the graph, or see its tooltip. |
| "… cannot be saved: … more than the … a version may hold" | The graph is too large for a version. | Remove some of it, or save it as a file (**Export JSON**). |
| "The graph has not loaded in full: it cannot be saved." | The evidence graph is still loading or partial. | Wait for it, or load it again. |
| "The original evidence is archived (older than 180 days): it cannot be drawn or gone back to." | The original is in cold storage. | Work from the current version. |
| Undo and Redo stay greyed after edits | The graph holds more than 4,500 entities and links together. | Save to My graphs or export before large changes. |
| "GPU drawing stopped working…" | The graphics card failed. | Graphs are drawn without it for now. Try **Libraries ▸ Graph rendering ▸ Check again**. |
| **Could not open the graph file** | The file is too large, not JSON, damaged, or not a graph. | See [Messages when importing](#import). |
| "Refresh is unavailable for a graph with local edits or no recorded load baseline." | In presentation mode, a graph that was changed in its window cannot be refreshed from the Service. | Reload the graph in its window, or present it as it is (see [The workspace](#workspace)). |

For every message in the application, see [Messages and what to do](#messages).

## Keys {#keys}

With the Graph window in front, not loading, and no dialog or menu open:

| Keys | What they do |
| --- | --- |
| [[Ctrl+Z]] | **Undo** |
| [[Ctrl+Shift+Z]] | **Redo** |
| [[Ctrl+A]] | Select all visible components, including links (view-only too) |
| [[Ctrl+C]] / [[Ctrl+V]] | Copy (links with their ends) / paste near the centre of the view |
| [[Delete]] | Delete the selection, after you confirm |
| [[End]] | Fit the whole graph |
| [[Ctrl+End]] | Fit the selection |
| [[Shift+F10]] on **Layout** | Open the layout picker |
| [[Left]] / [[Right]] / [[Home]] / [[End]] on a relationship tab | Move along the tabs |
| [[Esc]] | Close a menu or popup |

On a Mac, use [[Cmd]] for [[Ctrl]]. See [Keyboard shortcuts](#shortcuts) for every key.

## Related {#related}

- [Working on the graph](#graph-canvas)
- [The Graph side panel and styling](#graph-panel)
- [Timeline and map](#graph-timeline-map)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
- [The co-analyst](#co-analyst)
- [Reports and evidence](#reports-and-evidence)
- [STR alerts](#alerts)
- [Libraries](#libraries)
- [Messages and what to do](#messages)
- [Keyboard shortcuts](#shortcuts)
