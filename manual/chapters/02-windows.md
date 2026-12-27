---
id: windows
title: Windows and tabs
part: General
order: 3
summary: Opening, arranging, labelling and closing windows, the window list, and getting your workspace back after a reload.
---

Every tool in Linkx opens in a window: a Source window to read data, a Graph window to look at it, and Reports, Tasks and the others from the launcher. You can have several open at once. Use **Floating** to move and resize windows freely, or **Docked** to work in tabs. To show graphs, charts and tables together on one full-screen board, use [Presentation](#presentation).

## Who can use it

Everyone. You can open only the windows your account allows; see [The workspace](#workspace) for which launcher button needs what. A view-only account can open Reports, Libraries and Settings, and the Graph, Table and Chart windows of a report it opens. Trying to open any other window says "Your account can view reports and their graphs, not open … windows."

## Kinds of windows

| Window | How many at once | Opening it again |
| --- | --- | --- |
| **Source** | Up to 3 | Opens another, while you are under the limit and an analysis session is free |
| **Graph**, **Chart**, **Table** | Up to 5 in all, together | Opens another, while you are under the limit |
| **Reports**, **Tasks**, **Libraries**, **Configuration**, **Settings** | 1 each | Brings the open one to the front, and back into view if it was minimized |

Graph, Chart and Table windows are numbered in their title, for example **Graph 1** and **Graph 2**. A Source window carries the number of its analysis session on the Service, for example **Source 12**. When a limit is reached, Linkx brings the most recent window of that kind to the front and says, for example, "You can have up to 3 Source windows open at a time. Close one to open another."

### Opening a Source window {#opening-source}

While a Source window is being opened, the launcher's **Source** button is greyed and its tooltip says **Opening a Source window…**. It comes back as soon as the window is open, or as soon as opening fails.

If the window cannot be opened, a line at the top of the central area says why, for example "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." or "Source window could not be initialized." The same line says "Your session could not be started. Refresh the page to try again." when your session could not be started. Choose × (**Close this notice**) at its right to close it. See [Troubleshooting](#troubleshooting) for each message.

While a window's parts load the first time, it shows **Loading…**.

## Floating windows

With floating windows, windows float over the workspace. Each header starts with the window kind's icon, as on the docked tabs. The window you click comes to the front and is highlighted. To use them, choose **Float** on the launcher, or turn off **Dock windows as tabs** in Settings ▸ **Preferences**.

![Two floating windows](images/windows-floating.png "Windows float over the workspace; the one in front is highlighted")

| Part | Where | What it does |
| --- | --- | --- |
| Title bar | Top of the window | Drag it to move the window |
| Title | Left of the title bar | The kind of window and its number |
| **Add a label** | Under the title | Your own label for the window, up to 120 characters |
| **Help** (?) | Right of the title bar | Opens Help over your windows, at this window's chapter. In Settings, Configuration and Libraries, it opens at the tab you are on. Shown only when your account can read that chapter |
| **Maximize** / **Restore** | Right of the title bar; Graph, Chart and Table windows only | **Maximize** fills the central area, and the right panel's area too when the panel is open. **Restore** puts the window back where it was |
| × | Far right of the title bar | Closes the window, after asking if something would be lost |
| Edges | Left, right and bottom edges and the two bottom corners | Drag to resize |

A new window opens in the middle of the central area, never over the right panel. Each further window opens a little lower and to the right of the one before, so that they do not cover each other exactly.

To move and size a window:

1. Drag its title bar to where you want it. The window stays within the workspace.
2. Drag its left, right or bottom edge, or a bottom corner, to resize it. A window is at least 640 × 420 pixels, or as large as the space allows, and at most 1800 × 1200 pixels.
3. For a Graph, Chart or Table window, choose **Maximize** to give it the whole working area. Choose **Restore** to go back to the size and place it had before.

Moving and resizing are done with the mouse; there are no keys for them. Moving or resizing a maximized window ends **Maximize**: the button reads **Maximize** again. A maximized window stays maximized when you switch between **Dock** and **Float**, and when your workspace is restored after a reload; **Restore** still returns it to its earlier size.

The windows follow the right panel. With the panel folded, windows stay in the central area. When you open the panel, windows that would be out of reach move to the left, and shrink if they must. With the panel open, you can move or stretch a window over it.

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
| A tab | Choose it to show its window. Its tooltip shows the title and your label, or the window's status when it has no label |
| **Add a label** | In each tab: your label for that window. Clicking into it also shows that tab's window |
| × on a tab | Closes that window, after asking if something would be lost |
| Dragging a tab | Drop it on another tab to reorder them (with the mouse) |
| **Help** (?) | Left of **Show all windows**: opens Help at the chapter of the window shown, or of the Settings, Configuration or Libraries tab you are on |
| **Show all windows** | The button at the right end of the tab bar: lists every open window; choose one to show it |

When there are more tabs than fit, the bar scrolls so that the tab of the window shown stays in view. When you close the tab you are looking at, Linkx shows the window you looked at before it, not simply the next tab.

A Chart window you have shown once stays ready in the background while it is open, so coming back to its tab is quick.

### The Show all windows menu {#show-all-windows}

**Show all windows** opens a menu with every open window, its title and its label or status. Choose one to show it.

- From the keyboard, press [[Tab]] on **Show all windows** to reach the menu. [[↑]] and [[↓]] move between its windows, round at the ends; [[Enter]] shows the one you are on.
- [[Escape]] closes the menu and puts the focus back on **Show all windows**.
- A click anywhere outside the menu closes it too.

### When every tab is hidden {#show-windows}

[[Ctrl+`]] hides the tabs together with the window shown, so you can see the central panel. While they are hidden, a **Show windows (n)** button appears at the top right of the central workspace (under a notice, if one is showing there), where *n* is the number of open windows. Choose it, or press [[Ctrl+`]] again, to bring them all back as they were. Taking the guided tour, or opening Help from the co-analyst, hides them the same way.

## Presentation {#presentation-mode}

Choose **Presentation** on the launcher, just below **Dock** or **Float**, to show your Graph, Chart and Table windows side by side on a full-screen board. While it is open, the window keys of this chapter do nothing: the windows behind the board stay as they are. Everything about the board is in [Presentation](#presentation).

## The window list {#window-list}

With floating windows, the **Windows** button at the foot of the launcher shows how many windows are open. Choose it to open the window list. The button is not there with docked tabs, or while Presentation is open.

![The window list](images/workspace-switcher.png "The window list: most recent first, with a search")

| Part | What it shows or does |
| --- | --- |
| **Find a window** | Type to keep only the windows whose title, label or status, kind or Source session number contain every word you type |
| A row | The window's title and, under it, your label or its status. Choose it to switch to that window |
| **Running** | An analysis is running in that window |
| **Current** | The window in front |
| × on a row | Closes that window (with the mouse) |
| **No window matches.** | Nothing fits what you typed in **Find a window** |
| The hint line | The keys you can use: "↑ ↓ to choose · Enter to switch · Esc to close" |

The list puts the windows you used most recently first, and [[Enter]] straight after opening it takes you back to the window you used before this one. No row is highlighted until you press [[↑]] or [[↓]], type in **Find a window**, or point at a row; the highlight goes when the pointer leaves the list. Use [[↑]] and [[↓]] to move, [[Enter]] to switch and [[Escape]] to close the list. A click outside the list closes it, and so does moving the keyboard focus out of it with [[Tab]].

When you open the list with [[Alt+`]], the hint reads "Release Alt to switch · ` next · Shift+` back" instead. See [Keyboard shortcuts](#shortcuts/window-keys).

With docked tabs, use **Show all windows** instead.

## Minimizing and closing everything

- [[Ctrl+`]] minimizes every window, so you can see the central panel. Press it again to bring them all back. A minimized window keeps its state, size and graph. With docked tabs, **Show windows (n)** brings them back too.
- [[Ctrl+Shift+`]] closes every window, after one question. See [Keyboard shortcuts](#shortcuts/close-all).

Neither key does anything while Presentation is open.

## Closing a window that holds work {#closing}

Most windows close at once. A few ask first, so that work is not lost by accident. In each of these dialogs, [[Escape]], × or a click outside keeps the window open.

| Window | Dialog | Choices |
| --- | --- | --- |
| A Source window whose analysis is still running | **Analysis still running** | **Keep running in background** (follow it in Tasks), **Stop analysis** |
| A Source window whose finished run is not saved as evidence, for an account that can save evidence | **Save this run first?** | **Save as evidence**, **Close without saving**, **Cancel** |
| A Source window whose finished run your account cannot save as evidence, when the Service has not said it keeps the graph | **Close and lose this run’s graph?** | **Close anyway**, **Cancel** |
| A Graph window you drew or changed here, and did not save or export | **Close without saving?** ("This graph has changes not saved or exported. Close it, and they are lost.") | **Close anyway**, **Keep open** |
| A Graph window of saved evidence, changed and not saved as a new version | **Close without saving?** | **Close anyway**, **Keep open** |
| The Configuration window with unsaved changes, on any tab (see [Configuration](#configuration/unsaved)) | **Close without saving?** | **Close anyway**, **Keep open** |
| An STR alert's Graph, Table or Chart window, for the alert's assignee while the alert is **Analysed** or **Feedback failed**: its results never extracted (even with nothing adjusted), or the windows changed since they were saved (see [STR alerts](#alerts/closing)) | **Close without saving?** | **Close anyway**, **Keep open** |

A Graph window opened from My graphs, and not changed since, closes without a question: nothing would be lost.

> **Warning:** Once a Source window is closed, the graph of its unsaved run can no longer be shown or saved. The task itself stays in Tasks.

A run kept running in the background still holds one of your analysis sessions after it completes, until you save it with its graph or release it in Tasks.

### How these dialogs behave {#dialog-keys}

- The keyboard stays in the dialog: [[Tab]] and [[Shift+Tab]] go round its own buttons only, and a click on the page behind does not take the focus away. When the dialog closes, the focus goes back to where it was.
- In **Close without saving?** and the other questions with two buttons, [[Enter]] presses the button that has the focus. With the focus on **Keep open**, [[Enter]] keeps the window open.
- [[`]] and [[Shift+`]] do nothing while a dialog is open, wherever the focus is.
- If the screen locks while a dialog is open, the dialog waits behind the lock screen. It comes back as it was when you unlock, and nothing is answered for you meanwhile. See [Locking and signing out](#lock-and-sign-out).

## After a reload

When you reload the page or sign in again, Linkx offers your last workspace back.

![The restore offer](images/windows-restore.png "Restore brings the windows back; Start fresh begins with none")

To restore your workspace:

1. Read the dialog **Restore your last workspace?**. It says how many windows you left open, and when.
2. Point at a window in the list to see what comes back of it. The mark at its right says **Comes back**, **Comes back in part** or **Cannot come back**.
3. Under **Will not open now:**, read the windows that will not open this time, each with its reason (see below).
4. Choose **Restore** to bring the windows back, or **Start fresh** to begin with none. Start fresh forgets the kept workspace. While the windows are coming back, the button reads **Restoring…** and both buttons are greyed.

The right panel comes back on the tab you left it on (Overview, Assistant, Info, Filter or Settings), when that tab can be used.

The dialog needs an answer: [[Escape]] and a click outside do nothing.

### Windows that will not open now {#will-not-open}

Before you choose, the offer checks each window against your account as it is now. A window that cannot open is listed under **Will not open now:**, with one of these reasons. Point at it to read "Will not open." and the reason.

| Reason | What it means |
| --- | --- |
| "Your account cannot open this window now." | Your account no longer has the access this window needs, or it is a view-only account |
| "All analysis sessions are in use." | Each Source window needs a free analysis session, and there are not enough |
| "Over the limit: up to 3 Source windows can be open at a time." or "Over the limit: up to 5 Graph, Chart and Table windows can be open at a time." | Windows already open count towards the limits |


After **Restore**, the notice **Workspace restored in part** names each window that did not come back, with its reason, for example "Not restored: Source, Case 4 (all analysis sessions are in use)." Open them again by hand once you can.

### What comes back {#what-comes-back}

| Window | What comes back |
| --- | --- |
| Source window, same session | The same window, with its connections, dataframe and graph, while the Service keeps them. If they are gone, its setup returns in a new session |
| Source window, new session | Its setup, in a new session. Choose its files again and type any password that was not saved. A running analysis does not come back |
| Graph window of saved evidence | Loaded again from the evidence, without its search, filters or changes made here |
| Graph window of a finished run kept by the Service | Loaded again while the Service keeps it (24 hours), without changes made here |
| Graph window of a run whose session has ended | Cannot come back |
| Graph window you drew or changed and never saved or exported | Cannot come back |
| Table or Chart window | Comes back; in part if the graph it was linked to does not come back |
| Reports | Where it was: its tab, the choices made from its lists (such as status, band, requester and sort), its page and the record you had selected. Not its search words and not its **From** and **To** dates |
| Tasks | Where it was, as it was |
| Libraries, Configuration, Settings | Where they were, on the tab you left them on |

Whether the windows were floating or docked, and which one was in front, come back too. Window positions and sizes come back with them, and a maximized window comes back maximized.

> **Note:** A Graph window of saved evidence keeps only which evidence it shows. Until you open that evidence again from Reports, an evidence report (PDF) made from the restored window lacks the score, the domain and the system rules on its cover.

### What is kept, and where {#what-is-kept}

- The workspace is kept **in this browser only**, for **up to 7 days**, one copy for each user. Copies are kept for at most 5 users on one browser; the oldest goes first.
- Each browser tab also keeps its own copy, until the tab is closed.
- At most 20 windows are kept.
- It is kept as you work, a moment after each change, and again when you leave the page or sign out.
- Only which windows were open, where, their labels and plain settings are kept:
  - for a Source window, its setup: the connection type, addresses, ports, topic, database, paths, columns, rule and the graph tool's user name. An address that holds a login, and a value that is the same as the default, are left out;
  - for a Graph window of saved evidence, only which evidence it is; for an STR alert's graph, only which alert it belongs to;
  - for Reports, the choices made from its lists, its page and the selected record.
- **Never** passwords, files, uploaded data, graph contents, typed searches or dates, filter text or formatting rules.
- Several tabs of your own: a reload offers that tab's own workspace; a new tab offers your last one unless another tab of yours is using it.
- Your choice of **Dock** or **Float** is kept on its own, in this browser, for the 20 accounts that used it most recently. It has no time limit.

> **Note:** To keep nothing of your workspace in this browser, turn off Settings ▸ Preferences ▸ **Remember window layout**. Turning it off asks first, then forgets what was kept for your account in this browser; other accounts' kept workspaces stay.

If closing the tab or reloading would lose work, such as an analysis still running or a graph changed and not saved, the browser asks first in its own words.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Source window limit reached" | 3 Source windows are open | Close one to open another |
| "Graph, Chart and Table window limit reached" | 5 Graph, Chart and Table windows are open in all | Close one of them |
| "Analysis session limit reached" | All 3 analysis sessions are in use | Wait for a task to finish, stop or release one in Tasks, or close a Source window |
| "Not available" | A view-only account tried to open a window it may not | Use Reports, Libraries and Settings |
| "Permission denied": "You need config:read to open Configuration." | Your account cannot read the configuration, and a link tried to open it | Ask your administrator if you need it |
| The **Source** button is greyed, with the tooltip **Opening a Source window…** | A Source window is being opened | Wait a moment |
| "Session is not ready yet." | Your session was still starting when you chose **Source** | Wait a moment and choose **Source** again |
| "Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again." | Your sign-in has expired, or your account cannot open Source windows | Refresh the page and try again; ask your administrator if it stays |
| "Source window could not be initialized." | The Service did not open a session for the window | Try again; if it stays, tell your administrator |
| "Your session could not be started. Refresh the page to try again." | Linkx could not start your session with the Service | Refresh the page |
| No **Windows** button on the launcher | Windows are docked, none is open, or Presentation is open | Use **Show all windows** on the tab bar |
| The tabs and windows have gone, and **Show windows (n)** shows | [[Ctrl+`]] hid them | Choose **Show windows (n)** or press [[Ctrl+`]] |
| No **Maximize** button | Only Graph, Chart and Table windows can be maximized | Resize the window from its edges |
| **Maximize** shows again on a window that filled the area | You moved or resized it | Choose **Maximize** again |
| The window keys do nothing | Presentation is open. [[`]] and [[Shift+`]] also do nothing while a dialog is open or while you type in a field | Close Presentation or the dialog, or click outside the field, first |
| No restore offer after a reload | **Remember window layout** is off, or the kept workspace is older than 7 days | Turn the option on for next time |
| A window is listed under **Will not open now:** | Your access, the free analysis sessions or the window limits do not allow it now | Read its reason; open it again by hand once you can |
| "Workspace restored in part" | Some windows could not come back, for example "a Source window (all analysis sessions are in use)" | Open them again by hand once you can |
| "Source window data gone" | The Service no longer held a Source window's work | The window opened new with its setup: connect and build the dataframe again |
| "Source window not reattached" | The Service did not attach a Source window to its earlier session, and said why | The window opened new with its setup: connect and build the dataframe again |
| "Source windows kept" | Source windows came back with their work on the Service | Nothing to do; a running analysis is followed in Tasks |
| An evidence report from a restored Graph window has no score, domain or system rules on its cover | The kept workspace holds only which evidence the window showed | Open the evidence again from Reports, then make the report |
| "This window ran into a problem." | The window met something it could not show | Close the window and open it again. Your other windows are not affected; if it happens again with the same record, tell your administrator |

## Related

- [The workspace](#workspace)
- [Presentation](#presentation)
- [Keyboard shortcuts](#shortcuts)
- [The Source window](#source-window)
- [Tasks](#tasks)
- [Your preferences](#preferences)
