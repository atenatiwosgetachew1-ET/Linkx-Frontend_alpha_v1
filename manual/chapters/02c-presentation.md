---
id: presentation
title: Presentation
part: General
order: 3.5
summary: Showing graphs, charts and tables together on one full-screen board: grids, panes, refreshing sources, the display lock, saved boards and keys.
---

**Presentation** shows your open Graph, Chart and Table windows side by side, full screen, in a grid of up to nine panes. Use it on a wall screen or in a meeting to follow several sources at once: each pane shows how fresh its data is, problems and analysis alerts are gathered at the top, and the sources can refresh by themselves.

![A full-screen Presentation board](images/workspace-presentation.png "Graph, Chart and Table panes in a Presentation grid")

## Who can use it {#who}

Everyone. The **Presentation** button is on every launcher, a view-only account's too. A pane can show any Graph, Chart or Table window you have open, so what you can present follows the windows your account may open; see [Windows and tabs](#windows).

## Opening and leaving Presentation {#open-and-leave}

To open Presentation:

1. Open the Graph, Chart or Table windows you want to show.
2. Choose **Presentation** at the foot of the launcher, just below **Dock** or **Float**.
3. Linkx fills the screen. It asks the browser for full screen and for control of [[Escape]], once; your browser may show its own message about it.

Your open Graph, Chart and Table windows fill the panes by themselves, the window in front first. Linkx picks the smallest grid that fits them, until you choose a grid yourself.

To leave Presentation, do one of these:

- Choose **Exit presentation** at the foot of the sidebar.
- Press [[Escape]] until it closes (see [Keys](#keys)).
- Leave the browser's full screen; Linkx takes that as [[Escape]].

Presentation also closes by itself when the workspace locks, and when the layout changes between **Docked** and **Floating**. Your windows are as you left them. The next time you choose **Presentation**, the grid size, pane sizes and assignments are as you left them, including assignments in panes that a smaller grid hides. They are kept while the page is open; a reload, a sign-out or a change of domain starts afresh (save a [board](#boards) to keep them).

## The board at a glance {#at-a-glance}

| Part | Where | What it shows or does |
| --- | --- | --- |
| Grid buttons | Sidebar, top | **2 × 1**, **2 × 2**, **3 × 2**, **3 × 3**: the grid, in columns × rows |
| **Reset pane sizes** | Sidebar, below the grid buttons | Makes the panes of this grid equal again |
| **Exit presentation** | Sidebar, foot | Back to your workspace |
| Board name and pane count | Status strip, left | The saved board's name, or **Presentation**, and for example **3 / 4 panes**: panes with a window, out of the panes in the grid |
| **Boards** | Status strip, left | Save the board, or open the saved one (see [Boards](#boards)) |
| Status summary | Status strip | For example **2 queued, updating, or waiting** and **1 source protected from refresh** |
| **Source issues** | Status strip | Panes whose source has a problem (see [Issues and alerts](#issues-and-alerts)) |
| **Analysis alerts** | Status strip | Alerts reported for the shown graphs |
| **Refresh sources** | Status strip | Loads the shown graphs again (see [Refreshing](#refresh)) |
| **Auto refresh** | Status strip | Refreshes them on a timer |
| **Display lock** | Status strip, right | **Lock display** / **Unlock display** (see [Display lock](#display-lock)) |
| **About preview mode** (ⓘ) | Status strip, right | A short note on what the panes show |
| The panes | Below | One window each, with its header, its content and its footer |

**About preview mode** says: "Panes show content from open windows. Graphs reuse saved entity positions and fit when opened. Preview controls apply within Presentation. Large graphs can show a limited set of nodes. “Last loaded” is the time Linkx last completed a data request for the source graph."

## Grids and pane sizes {#grids}

| Grid | Panes | Tooltip |
| --- | --- | --- |
| **2 × 1** | 2 | "2 columns × 1 row" |
| **2 × 2** | 4 | "2 columns × 2 rows" |
| **3 × 2** | 6 | "3 columns × 2 rows" |
| **3 × 3** | 9 | "3 columns × 3 rows" |

To resize panes:

1. Drag a grip at an inward corner of a pane. Where four panes meet, each pane has a grip that resizes both the row and the column. In **2 × 1**, drag the grip halfway down the shared divider.
2. Or focus a grip with [[Tab]] and use the arrow keys.
3. Choose **Reset pane sizes** to make the panes of this grid equal again.

Each grid keeps its own pane sizes. **Reset pane sizes** is greyed while the display is locked ("Reset pane sizes (unlock the display first)") and while a pane is focused ("Reset pane sizes (return to the grid first)").

## The panes {#panes}

### Choosing a window for a pane {#choose-window}

1. Open the window menu at the top of the pane (its tooltip reads **Window:** and the window's title; an empty pane reads "Choose a window").
2. Choose a window, or **Empty pane** to clear the pane. A dot (●) marks the current choice.

You can show the same window in several panes, each with its own view. A window you take out of a pane is not put back there by itself. With the menu button focused, [[↓]] or [[↑]] opens the menu; in it, [[↑]], [[↓]], [[Home]] and [[End]] move, and [[Escape]] closes it.

An empty pane says "Choose a window above to fill this pane.", or "Open a Graph, Chart, or Table window to present it here." when no such window is open.

### The pane header {#pane-header}

| Control | Panes | What it does |
| --- | --- | --- |
| **Interactivity** | Graph, Chart, Table | On: you can work in the preview. Off: the preview is frozen (no dragging, panning, zooming, selecting or scrolling). The window menu stays usable |
| **Layout** | Graph | Arranges the preview with another layout, or only the selected items, as in the Graph window |
| **Fit graph** | Graph | Fits the whole graph in the pane again |
| **Color schema** | Chart | **As saved** keeps the Chart window's colours; another schema changes only this preview |
| **Focus pane N** / **Return to grid** | All with a window | The pane fills the whole grid area; the other panes stay open behind. **Return to grid** puts the grid back as it was |
| Window menu | All | Chooses the pane's window |

With **Interactivity** off, **Layout**, **Fit graph** and **Color schema** are greyed and say why: "Turn Interactivity on to use this." (**Fit graph** reads "Fit graph (turn Interactivity on to use this)").

### Working in a pane {#working-in-a-pane}

- Graph panes reuse the Graph window's entity positions and fit them when first shown. Drag the background to pan, the wheel to zoom, and drag entities or group frames. Resizing a pane keeps the zoom and the centre of the view. Click an entity to open its actor profile card; [[Shift]], [[Ctrl]] or [[⌘]] with a click adds up to four cards. Large graphs show up to 2,000 of the drawn entities, and the footer shows both counts.
- Chart panes keep the chart's card order and scroll position, and their usual zoom.
- Table panes scroll both ways and let you select rows.

What you change in a pane (layout, colours, selection) stays in Presentation: the window itself is not changed. A focused Graph pane that is zoomed far out fits its content; returning to the grid restores the earlier view.

While a pane loads, it reads **Loading graph preview…**, **Loading chart preview…** or **Loading table preview…**. A Graph pane can also say:

| Message | Meaning |
| --- | --- |
| "Waiting for the Graph window…" | The Graph window has not drawn its graph yet |
| "No graph data is visible." | The Graph window shows nothing to draw |
| "The graph preview could not be loaded." | The preview failed; see the pane footer and **Source issues** |

### The pane footer {#pane-footer}

On the left, the footer gives the source's details; on the right, its counts, for example "120 nodes · 340 links · 2 selected" (or "1,800 / 5,200 nodes" when not all are shown). Point at the details to read text that does not fit.

| Detail | Meaning |
| --- | --- |
| **Loaded** | The data is loaded and current |
| **Snapshot** | A saved or imported graph: it does not refresh |
| **Queued** / **Updating** | A load is waiting or under way |
| **Waiting for source** / **Waiting for data** | The source window has not loaded yet |
| **No data** | The last load returned nothing |
| **Partial data** | Only part of the data arrived |
| **Updates may be pending** / **Reload needed** | The run behind the graph has moved on; reload the graph in its window |
| **Refresh failed** | The last refresh failed; the earlier data stays shown |
| **Load failed** | The graph could not be loaded |
| **Source unavailable** | The pane's linked graph is no longer open |
| **Last loaded** and a time | When Linkx last finished loading the source graph |
| **All loaded data**, **Drawn items**, **Selected items**, **Filter:** | For Chart and Table panes: which data of the linked graph they show |

## Issues and alerts {#issues-and-alerts}

**Source issues** gathers the panes that need attention, under **Errors** and **Warnings**: failed loads, incomplete data, sources that need a reload, and saved windows that could not be reopened ("Saved window unavailable"). A graph shown in several panes is listed once ("Shared graph sources are listed once."); its row names all its panes. With nothing to report it says "No source problems reported."

**Analysis alerts** gathers the latest alerts the source Graph windows report, under **Sources with high alerts** and **Sources with medium alerts**. Its note reads "Expand a source to see its findings. Select a finding to zoom to it in its Graph pane."

To follow an alert:

1. Choose **Analysis alerts**, then a source. Its pane is focused and its findings open.
2. Choose a finding. An interactive Graph pane zooms to the flagged entity; a link finding selects the link and its first entity.
3. If no Graph pane with **Interactivity** on shows that source, the list says "Show this source in an interactive Graph pane to zoom to a finding."

Each card opens below its button. Drag its header to move it; × (**Close analysis alerts**) or [[Escape]] closes it. While the display is locked the lists can be read, and say "Unlock the display to jump to a pane."

## Refreshing the sources {#refresh}

**Refresh sources** loads every graph shown in the panes again; panes that share a graph share one request. The panes keep their data until the new data arrives, and Graph panes keep their zoom and the places of entities still there. A failed or incomplete answer leaves the earlier data and shows **Refresh failed**. While it works, the button reads **Refreshing sources…**.

Some graphs are never refreshed: snapshots, graphs still loading, and graphs changed in their window (counted as **protected from refresh**, so your changes are not overwritten). **Refresh sources** is greyed, and its tooltip says why, when:

| Tooltip | Why |
| --- | --- |
| "No pane shows a graph." | Only empty panes, or panes without a graph source |
| "No pane shows a graph that can be refreshed now: snapshots, graphs changed here and graphs still loading are skipped." | Every shown graph is skipped |
| "Wait until the refresh ends." | A refresh is under way |

**Auto refresh** repeats the same refresh on a timer: **Off**, **30 sec**, **1 min**, **2 min** or **5 min**. **Next** and a time says when the next one comes. **Pause** stops it for now, **Resume** goes on. It runs only while Presentation is on screen; after a failed refresh it waits twice as long. It is **Off** again after a reload.

## Display lock {#display-lock}

Choose **Lock display** (the padlock) to protect the board from accidental changes, for example on a wall screen. Choose **Unlock display** to undo it.

While the display is locked:

- The grid buttons, **Reset pane sizes**, the pane headers, the window menus, **Focus pane**, **Boards** and the resize grips are greyed or hidden; their tooltips say "Unlock the display to change this." (the grid buttons, for example, "2 columns × 2 rows (unlock the display to change this)").
- The panes cannot be worked in.
- The data still updates, and **Refresh sources** and **Auto refresh** still work.
- **Source issues** and **Analysis alerts** can be read but do not jump to a pane.

The display lock is not the workspace lock: it asks for nothing and anyone can undo it. See [Locking and signing out](#lock-and-sign-out).

## Boards {#boards}

A board is the setup of your grid, saved under a name, so you can show it again later. One board is kept for your account and domain in this browser.

To save the board:

1. Choose **Boards** in the status strip.
2. Type a **Board name** (up to 80 characters).
3. Choose **Save board**. Linkx says "Saved “Name” in this browser."

When a board is already saved for this domain, the button reads **Replace saved board**, and Linkx asks first: "Replace the saved board “Name”? Only one board is kept for this domain." Choose **Replace** to save over it, or **Keep it** (or [[Escape]]) to leave it.

To open the saved board, choose **Boards**, then **Open “Name”**. The grid, pane sizes, windows and pane choices come back.

| What | Detail |
| --- | --- |
| Kept | The name, the grid, the pane sizes, each pane's window title and choices (Interactivity, layout, colour schema), and the windows' setup and references. No graph data |
| Where | In this browser, for your account and the domain you work in |
| How many | One per account and domain; at most 20 boards in this browser. When one more is saved or opened, the boards not used for longest are removed |
| At sign-out | Kept |

When you open a board, Linkx reopens saved evidence and runs whose graphs the Service still has and your account may open, within the window limits. A window that cannot come back keeps its place: its pane says "Saved window unavailable. Choose a replacement above.", and **Source issues** lists it. If the board cannot be saved (the browser refuses), Linkx says "The board could not be saved in this browser."

![Boards](images/presentation-boards.png "Save the board, open it, or replace the saved one after confirming")

## Keys {#keys}

| Key | What it does |
| --- | --- |
| [[Escape]] | One step back each time: answers **Keep it** to the replace question, closes an open alert card, returns a focused pane to the grid, then leaves Presentation |
| Arrow keys | On a focused resize grip: resize the panes. In a window menu: move between windows |
| [[↓]] / [[↑]] | On a window menu button: open the menu |
| [[Home]] / [[End]] | In a window menu: first or last window |
| [[Tab]] | Moves between the controls |

While Presentation is open, the workspace's window keys, such as [[`]], [[Shift+`]], [[Ctrl+`]] and [[Ctrl+Shift+`]], do nothing: the windows behind it stay as they are. The right-click menu does not open in Presentation either.

If your browser keeps [[Escape]] for itself or refuses full screen, use **Return to grid** and **Exit presentation** instead.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Panes | Up to 9 (**3 × 3**) |
| Entities drawn in a Graph pane | Up to 2,000 |
| Actor profile cards in a pane | Up to 4 |
| Auto refresh | 30 seconds, 1, 2 or 5 minutes |
| Saved boards | 1 per account and domain; at most 20 in this browser |
| Board name | Up to 80 characters |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Open a Graph, Chart, or Table window to present it here." | No such window is open | Leave Presentation, open one, and choose **Presentation** again |
| Nothing in the pane can be clicked | **Interactivity** is off, or the display is locked | Turn **Interactivity** on, or choose **Unlock display** |
| Controls are greyed | The display is locked, a pane is focused, or Interactivity is off | Hover the control to read why |
| **Refresh sources** is greyed | No shown graph can be refreshed now | Hover it to read why |
| **Refresh failed** in a footer | The last refresh failed | The earlier data stays; try again, or reload the graph in its window |
| "Saved window unavailable. Choose a replacement above." | A saved window could not be reopened | Choose another window for the pane |
| **Replace saved board** asks first | One board is kept per domain | Choose **Replace**, or **Keep it** |
| Presentation closed by itself | The workspace locked, or the layout changed | Choose **Presentation** again |
| [[Escape]] leaves full screen but not Presentation | The browser keeps [[Escape]] | Use **Return to grid** or **Exit presentation** |

## Related

- [Windows and tabs](#windows)
- [The Graph window](#graph)
- [Table and Chart windows](#table-and-chart)
- [Locking and signing out](#lock-and-sign-out)
- [Keyboard shortcuts](#shortcuts)
