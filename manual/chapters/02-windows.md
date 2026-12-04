---
id: windows
title: Windows and tabs
part: General
order: 3
summary: Opening, arranging, labelling and closing windows, floating or docked, and getting your workspace back after a reload.
---

Every tool in Linkx opens in a window: a Source window to read data, a Graph window to look at it, and Reports, Tasks and the others from the launcher. You can have several open at once, and arrange them in one of two ways: **floating** windows that you move and size freely, or **docked** tabs that show one window at a time.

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

Windows open docked by default: as tabs along the top of the workspace, one window shown at a time. The launcher's **Float** button turns them into floating windows, and **Dock** turns them back.

The switch **Dock windows as tabs** in Settings ▸ **Preferences** makes the same choice. Linkx remembers your choice in this browser, for your account, whichever of the two you used.

![Windows docked as tabs](images/windows-docked.png "Docked: one window at a time, the others as tabs")

| Part | What it does |
| --- | --- |
| A tab | Choose it to show its window. Its tooltip shows the title and your label |
| **Add a label** | In each tab: your label for that window |
| × on a tab | Closes that window |
| Dragging a tab | Drop it on another tab to reorder them |
| **Show all windows** | The button at the right end of the tab bar: lists every open window; choose one to show it |

When you close the tab you are looking at, Linkx shows the window you looked at before it, not simply the next tab.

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
