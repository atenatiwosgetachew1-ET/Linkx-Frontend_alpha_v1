---
id: windows
title: Windows and tabs
part: General
order: 3
summary: Opening, arranging, labelling and closing windows, using Presentation, and getting your workspace back after a reload.
---

Every tool in Linkx opens in a window: a Source window to read data, a Graph window to look at it, and Reports, Tasks and the others from the launcher. You can have several open at once. Use **Floating** to move and resize windows freely, **Docked** to work in tabs, or **Presentation** to show graphs, charts and tables together in a full-screen grid.

## Who can use it

Everyone. You can open only the windows your account allows; see [The workspace](#workspace) for which launcher button needs what. A view-only account can open Reports, Libraries and Settings, and the Graph, Table and Chart windows of a report it opens. Trying to open any other window says "Your account can view reports and their graphs, not open … windows."

## Kinds of windows

| Window | How many at once | Opening it again |
| --- | --- | --- |
| **Source** | Up to 3 | Opens another, while you are under the limit and an analysis session is free |
| **Graph**, **Chart**, **Table** | Up to 5 in all, together | Opens another, while you are under the limit |
| **Reports**, **Tasks**, **Libraries**, **Configuration**, **Settings** | 1 each | Brings the open one to the front |

Windows that can be opened more than once are numbered in their title, for example **Graph 1** and **Graph 2**. When a limit is reached, Linkx brings the most recent window of that kind to the front and says, for example, "You can have up to 3 Source windows open at a time. Close one to open another."

## Floating windows

With floating windows, windows float over the workspace. The window you click comes to the front and is highlighted. To use them, choose **Float** on the launcher, or turn off **Dock windows as tabs** in Settings ▸ **Preferences**.

![Two floating windows](images/windows-floating.png "Windows float over the workspace; the one in front is highlighted")

| Part | Where | What it does |
| --- | --- | --- |
| Title bar | Top of the window | Drag it to move the window |
| Title | Left of the title bar | The kind of window and its number |
| **Add a label** | Under the title | Your own label for the window, up to 120 characters |
| **Help** (?) | Right of the title bar | Opens Help over your windows, at this window's chapter. In Settings and Configuration, it opens at the tab you are on. Shown only when your account can read that chapter |
| **Maximize** / **Restore** | Right of the title bar; Graph, Chart and Table windows only | Fills the centre and the right panel's area; again puts the window back where it was |
| × | Far right of the title bar | Closes the window, after asking if something would be lost |
| Edges | Left, right and bottom edges and the two bottom corners | Drag to resize |

To move and size a window:

1. Drag its title bar to where you want it. The window stays within the workspace.
2. Drag its left, right or bottom edge, or a bottom corner, to resize it. A window is at least 640 × 420 pixels, or as large as the space allows.
3. For a Graph, Chart or Table window, choose **Maximize** to give it the whole working area. Choose **Restore** to go back.

To label a window:

1. Click **Add a label** under the window's title.
2. Type the label, for example the case you are working on. It is kept as you type.

The label also shows in the window list, in docked tabs and in the restore offer, so you can tell windows of the same kind apart.

## Docked tabs

Windows open docked by default: as tabs along the top of the workspace, one window shown at a time. Use **Dock** on the launcher to switch back to tabs.

The switch **Dock windows as tabs** in Settings ▸ **Preferences** makes the same choice. Linkx remembers your choice in this browser, for your account, whichever of the two you used.

![Windows docked as tabs](images/windows-docked.png "Docked: one window at a time, the others as tabs")

| Part | What it does |
| --- | --- |
| A tab | Choose it to show its window. Its tooltip shows the title and your label |
| **Add a label** | In each tab: your label for that window |
| × on a tab | Closes that window |
| Dragging a tab | Drop it on another tab to reorder them |
| **Help** (?) | Left of **Show all windows**: opens Help at the chapter of the window shown, or of the Settings or Configuration tab you are on |
| **Show all windows** | The button at the right end of the tab bar: lists every open window; choose one to show it |

When you close the tab you are looking at, Linkx shows the window you looked at before it, not simply the next tab.

## Presentation

![A fullscreen Presentation board](images/workspace-presentation.png "Graph, Chart, and Table panes in a Presentation grid")

Choose **Presentation** on the launcher, just below **Dock** or **Float**. Open Graph, Chart, and Table windows automatically fill available panes. Presentation chooses a grid that fits them until you pick **2 × 1**, **2 × 2**, **3 × 2**, or **3 × 3** (columns × rows) from the sidebar. Use the window menu at the top of each pane to change its assignment or clear it. A dot marks the current choice. You can show the same window in several panes for independent views.

Drag a grip at an inward-facing corner to resize adjacent panes. Where four panes meet, each pane has a grip that resizes both rows and columns. In the **2 × 1** layout, drag the vertical grip halfway down the shared divider. With a grip focused, you can also use the arrow keys. Choose **Reset pane sizes** below the grid presets to restore equal pane sizes for the current grid. Graph previews reuse the Graph window's saved entity positions and fit that arrangement when first opened. Resizing a pane keeps its current zoom and the point at the centre of the view. Use **Fit graph** to fit it again after panning or zooming. Drag the graph background to pan, drag entities or group frames within the preview, and use the wheel to zoom. You can select graph elements, chart points and table rows in their own panes. Charts support their usual zoom gestures and tables scroll in both directions. In large graphs, the pane shows up to 2,000 of the drawn nodes and displays the preview count.

Each pane header has an **Interactivity** switch. Turn it off to freeze the preview, including graph dragging, panning, zooming, layout and Fit, chart selection and zoom, table selection and scrolling, and the Chart **Color schema** control. The window picker remains available. Graph panes also have the Graph toolbar's **Layout** and **Fit graph** buttons. Graph previews retain the renderer's automatic display pixel ratio, even in fast drawing mode; the preview node cap still applies. Chart previews keep the saved card order and scroll position. A Chart pane starts with **As saved** to preserve its chart colours; choosing a **Color schema** changes only the preview, not the Chart window's saved settings.

The status strip counts panes that are waiting or need attention. Each pane footer shows source details on the left and counts on the right. Source details include the data state, linked graph, scope, and last completed load time when available. Hover over the footer details to read text that does not fit. A saved or imported graph can show **Snapshot**.

Open **Source issues** for failed loads, incomplete data, and sources that need a reload. Open **Analysis alerts** for the latest alerts reported by the source Graph windows. Each shared graph counts once, and its row lists all panes that use it. Graph rules check the items drawn in the source window. Select a row to jump to the first Graph pane for that source, or the first linked pane if the graph itself is absent. The lists stay readable while the display is locked, and jumping is available when unlocked.

Each alert card opens below its pill. Drag its header to move it within Presentation. Press [[Escape]] to close the card and return keyboard focus to its pill. Closing and reopening the card puts it back below the pill.

Select a source in **Analysis alerts** to focus its pane and expand its findings. Select a finding to zoom to the flagged entity in an interactive Graph pane. A link finding selects both the link and its starting entity. The card and its expanded lists stay open as you switch between panes. Returning to the grid collapses the lists and leaves the alert card open.

Choose **Refresh sources** to reload the eligible graph sources shown in the grid. Panes linked to the same graph share one request. They keep displaying the previous data until the request completes. An incomplete or failed response leaves that data in place and shows **Refresh failed**. Saved snapshots and graphs with local data edits are skipped. Graph panes keep their zoom and the positions of entities that are still present.

Set **Auto refresh** to an interval to repeat the same refresh while Presentation is visible. The status strip shows the next scheduled refresh. Use **Pause**, **Resume**, or **Off** to control it. A failed refresh doubles the wait before the next automatic attempt. The interval is off when the app is reloaded.

Choose **Lock display** to protect the board from accidental changes. The resize handles disappear and the editing controls dim. Pane titles, status, and alerts stay visible. Data updates continue, and you can still refresh sources or change the automatic refresh interval. Choose **Unlock display** to resize panes, change assignments, and interact with their contents again.

Use the expand icon beside a pane’s window picker to focus that pane. The pane fills the grid area while the other previews stay open. Use **Return to grid** in the same spot to restore the previous grid and pane sizes. Each press of [[Escape]] takes one step back. It closes an open alert card first, then restores the grid if a pane is focused, then exits Presentation.

A focused Graph pane fits its content if the graph is zoomed far out. Returning to the grid restores the view from before that automatic fit. Selecting an alert zooms to its flagged entity.

Linkx requests browser fullscreen and control of [[Escape]] once when you enter Presentation. Switching panes or grid sizes keeps the same fullscreen session. If your browser reserves [[Escape]] or denies keyboard access, use **Return to grid** to stay in fullscreen.

Use **Boards** on the left of the status strip to name and save the grid. One saved board is kept per account and domain in this browser. Open it from the same menu to restore the grid, pane sizes, assignments, and preview choices. Linkx can reopen saved evidence and runs if the Service still has them. When a source cannot be reopened, its pane keeps its place so you can choose a replacement. The board keeps setup and references only.

Choose **Exit presentation** at the bottom of the sidebar to return directly to your working layout. The grid size, pane sizes, and pane assignments are kept during the session, including assignments in panes hidden by a smaller grid.

## The window list

With floating windows, the **Windows** button at the foot of the launcher shows how many windows are open. Choose it to open the window list.

![The window list](images/workspace-switcher.png "The window list: most recent first, with a search")

| Part | What it shows or does |
| --- | --- |
| **Find a window** | Type to keep only the windows whose title, label or kind contain every word |
| A row | The window's title and, under it, your label or its status. Choose it to switch to that window |
| **Running** | An analysis is running in that window |
| **Current** | The window in front |
| × on a row | Closes that window |
| The hint line | The keys you can use |

The list puts the windows you used most recently first. Use [[↑]] and [[↓]] to move, [[Enter]] to switch and [[Escape]] to close the list. With docked tabs, use **Show all windows** instead.

## Minimizing and closing everything

- [[Ctrl+`]] minimizes every window, so you can see the central panel. Press it again to bring them all back. A minimized window keeps its state, size and graph.
- [[Ctrl+Shift+`]] closes every window, after one question. See [Keyboard shortcuts](#shortcuts).

## Closing a window that holds work

Most windows close at once. A few ask first, so that work is not lost by accident. In each of these dialogs, [[Escape]], × or a click outside keeps the window open.

| Window | Dialog | Choices |
| --- | --- | --- |
| A Source window whose analysis is still running | **Analysis still running** | **Keep running in background** (follow it in Tasks), **Stop analysis** |
| A Source window whose finished run is not saved as evidence | **Save this run first?** | **Save as evidence**, **Close without saving**, **Cancel** |
| A Graph window of saved evidence, changed and not saved as a new version | **Close without saving?** | **Close anyway**, **Keep open** |
| An STR alert's Graph, Table or Chart window, adjusted and not saved to the STR results | **Close without saving?** | **Close anyway**, **Keep open** |

> **Warning:** Once a Source window is closed, the graph of its unsaved run can no longer be shown or saved. The task itself stays in Tasks.

A run kept running in the background still holds one of your analysis sessions after it completes, until you save it with its graph or release it in Tasks.

## After a reload

When you reload the page or sign in again, Linkx offers your last workspace back.

![The restore offer](images/windows-restore.png "Restore brings the windows back; Start fresh begins with none")

To restore your workspace:

1. Read the dialog **Restore your last workspace?**. It says how many windows you left open, and when.
2. Point at a window in the list to see what comes back of it. The mark at its right says **Comes back**, **Comes back in part** or **Cannot come back**.
3. Choose **Restore** to bring the windows back, or **Start fresh** to begin with none. Start fresh forgets the kept workspace.

The right panel comes back on the tab you left it on (Overview, Assistant, Info, Filter or Settings), when that tab can be used.

The dialog needs an answer: [[Escape]] and a click outside do nothing.

### What comes back

| Window | What comes back |
| --- | --- |
| Source window, same session | The same window, with its connections, dataframe and graph, while the Service keeps them. If they are gone, its setup returns in a new session |
| Source window, new session | Its setup, in a new session. Choose its files again and type any password that was not saved. A running analysis does not come back |
| Graph window of saved evidence | Loaded again from the evidence, without its search, filters or changes made here |
| Graph window of a finished run kept by the Service | Loaded again while the Service keeps it (24 hours), without changes made here |
| Graph window of a run whose session has ended | Cannot come back |
| Graph window you drew or changed and never saved or exported | Cannot come back |
| Table or Chart window | Comes back; in part if the graph it was linked to does not come back |
| Reports | Where it was, without its search |
| Tasks, Libraries, Configuration, Settings | Where they were, as they were |

Whether the windows were floating or docked, and which one was in front, come back too. Window positions and sizes come back with them.

### What is kept, and where

- The workspace is kept **in this browser only**, for **up to 7 days**, one copy for each user.
- At most 20 windows are kept.
- Only which windows were open, where, their labels and plain settings are kept. **Never** passwords, files, uploaded data, graph contents, searches, filter values or formatting rules.
- Several tabs of your own: a reload offers that tab's own workspace; a new tab offers your last one unless another tab of yours is using it.

> **Note:** To keep nothing of your workspace in this browser, turn off Settings ▸ Preferences ▸ **Remember window layout**. Turning it off also forgets what was kept.

If closing the tab or reloading would lose work, such as an analysis still running or a graph changed and not saved, the browser asks first in its own words.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Source window limit reached" | 3 Source windows are open | Close one to open another |
| "Graph, Chart and Table window limit reached" | 5 Graph, Chart and Table windows are open in all | Close one of them |
| "Analysis session limit reached" | All 3 analysis sessions are in use | Wait for a task to finish, stop or release one in Tasks, or close a Source window |
| "Not available" | A view-only account tried to open a window it may not | Use Reports, Libraries and Settings |
| No **Windows** button on the launcher | Windows are docked, or none is open | Use **Show all windows** on the tab bar |
| No **Maximize** button | Only Graph, Chart and Table windows can be maximized | Resize the window from its edges |
| No restore offer after a reload | **Remember window layout** is off, or the kept workspace is older than 7 days | Turn the option on for next time |
| "Workspace restored in part" | Some windows could not come back, for example "a window you have no permission for" or "a Source window (all analysis sessions are in use)" | Open them again by hand once you can |
| "Source window data gone" | The Service no longer held a Source window's work | The window opened new with its setup: connect and build the dataframe again |
| "Source windows kept" | Source windows came back with their work on the Service | Nothing to do; a running analysis is followed in Tasks |
| "This window ran into a problem." | The window met something it could not show | Close the window and open it again. Your other windows are not affected; if it happens again with the same record, tell your administrator |

## Related

- [The workspace](#workspace)
- [Keyboard shortcuts](#shortcuts)
- [The Source window](#source-window)
- [Tasks](#tasks)
- [Your preferences](#preferences)
