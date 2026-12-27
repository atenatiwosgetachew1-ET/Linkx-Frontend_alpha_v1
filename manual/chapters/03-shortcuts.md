---
id: shortcuts
title: Keyboard shortcuts
part: General
order: 4
summary: Switching, minimizing and closing windows from the keyboard, the keys of each window, and the keys that work in lists, dialogs, Presentation and the lock screen.
---

Linkx can be used with the keyboard for the things you do most: moving between windows, clearing the screen, and closing everything at the end of a case. This chapter lists every key Linkx reacts to: the workspace shortcuts, the keys of each window, and the keys that work in lists, dialogs and popups. Where a window's chapter explains its keys in more detail, the section links to it.

## Who can use them

Everyone. The shortcuts act only on the windows you have open, so they need no special access. The Graph window keys that change a graph (copy, paste, delete, undo and redo) work only for accounts that can change graphs.

## The backquote key

Most workspace shortcuts use the key [[`]] (backquote). It is the key to the left of [[1]], under [[Escape]], on most keyboards. Linkx reads the key by its position, so it works whatever your keyboard layout prints on it.

## Windows and tabs {#window-keys}

The keys below work wherever you are in the workspace, except while Presentation is open (see [Presentation](#presentation-keys)).

| Keys | Floating windows | Docked tabs |
| --- | --- | --- |
| [[`]] | Back to the previous window, then older ones, press after press | The next tab, round at the end |
| [[Shift+`]] | The same, the other way | The tab before |
| [[Alt+`]] | Opens the window list; keep [[Alt]] held and press [[`]] again to move, let go to switch | — |
| [[Alt+Shift+`]] | The same, moving backwards | — |
| [[Ctrl+`]] | Minimizes every window; again brings them back | Hides the tabs and the window shown; again, or **Show windows (n)**, brings them back |
| [[Ctrl+Shift+`]] | Closes every window, after one confirmation | The same |

> **Note:** [[`]] and [[Shift+`]] alone do nothing while you are typing in a field, so you can type the character, and while any dialog is open, wherever the focus is. The other keys work while you type too. While Presentation is open, none of these keys does anything: the windows behind the board stay as they are.

### Stepping back through windows

With floating windows, [[`]] works like a "previous window" key:

1. Press [[`]] once to go back to the window you used before this one.
2. Press it again, within about a second, to go one further back, and so on.
3. Stop pressing. The window you stopped on is now the front window and the most recent.

While you step, a small tag shows the window's title, its label and its place, for example **2 / 4**. You need at least two open windows.

### Switching with the window list

To switch with [[Alt+`]]:

1. Hold [[Alt]] and press [[`]]. The window list opens with the next window highlighted.
2. Still holding [[Alt]], press [[`]] again to move down the list, or [[Shift+`]] to move up.
3. Let go of [[Alt]]. Linkx switches to the highlighted window.

Press [[Escape]] before letting go to cancel. Leaving the browser window (for example with the operating system's own window switch) cancels too.

## Closing everything {#close-all}

[[Ctrl+Shift+`]] closes every open window, floating or docked. It first asks **Close all N windows?** and says what would be lost.

![Close all](images/shortcuts-close-all.png "Close all asks first, and lists what would be lost")

| The dialog may say | What happens if you choose Close all |
| --- | --- |
| Running analyses go on in the background (follow them in Tasks) | Each running analysis continues as a background task |
| Finished runs not saved as evidence will lose their graph | Their graphs can no longer be shown or saved |
| Finished runs will lose their graph: the Service has not said it keeps them, and your account cannot save evidence | For an account without **evidence:create**: the graphs are lost once the windows close |
| Alert windows have adjustments not saved to the STR results | Those adjustments are lost |
| Evidence graphs have changes not saved as a version | The evidence stays as its last saved version |
| Graphs have changes not saved or exported | The changes are lost |
| Configuration has changes that are not saved | Those changes are lost, and a typed password is dropped |
| Nothing open would be lost. | All windows simply close |

To close everything:

1. Press [[Ctrl+Shift+`]].
2. Read the list of what would be lost.
3. Choose **Close all**, or **Keep open** to change your mind. Nothing closes until you choose **Close all**.

Unlike closing windows one by one, Close all does not ask again for each window. [[Ctrl+Shift+`]] does nothing while Presentation is open.

## In the window list {#window-list-keys}

When the window list is open (floating windows; see [The window list](#windows/window-list)):

| Keys | Action |
| --- | --- |
| Typing | Narrows the list in **Find a window**. [[`]] types into the search here; it does not switch |
| [[↑]] and [[↓]] | Move the highlight |
| [[Enter]] | Switches to the highlighted window |
| [[Escape]] | Closes the list |
| [[Tab]] out of the list | Closes the list |

The hint line at the foot of the list says the same: "↑ ↓ to choose · Enter to switch · Esc to close". Closing a window from the list is done with the mouse, with × on its row.

## In the Show all windows menu {#show-all-keys}

With docked tabs, **Show all windows** at the right end of the tab bar lists every open window (see [Docked tabs](#windows/show-all-windows)).

| Keys | Action |
| --- | --- |
| [[Tab]] from **Show all windows** | Reaches the menu |
| [[↑]] and [[↓]] | Move between the windows, round at the ends |
| [[Enter]] | Shows the window you are on |
| [[Escape]] | Closes the menu and puts the focus back on **Show all windows** |

## Dialogs and popups {#dialog-keys}

| Where | Keys | Action |
| --- | --- | --- |
| Confirmation dialogs, such as **Close all** or **Close without saving?** | [[Escape]] | Keeps things as they are (the safe answer) |
| Confirmation dialogs | [[Enter]] | Presses the button that has the focus. When the dialog opens, its main button has the focus; after [[Tab]] to **Keep open** or **Cancel**, [[Enter]] presses that one |
| Message dialogs | [[Escape]] or [[Enter]] | Closes the message |
| Popups such as Help and the footer documents | [[Escape]] | Closes the popup |
| Popups such as Help and the footer documents | [[Tab]] and [[Shift+Tab]] | Go round the popup's own controls only |
| **Analysis still running**, **Save this run first?** and **Close and lose this run’s graph?** | [[Escape]] | Keeps the window open |
| The closing dialogs and the restore offer | [[Tab]] and [[Shift+Tab]] | Go round the dialog's own buttons only; a click on the page behind does not take the focus away |
| The restore offer | — | Needs **Restore** or **Start fresh**: [[Escape]] does nothing |
| The sign-out dialog | [[Escape]] | Means **Stay**. See [Locking and signing out](#lock-and-sign-out) |

While the screen is locked, open dialogs and their keys wait behind the lock screen; they come back as they were when you unlock.

## Elsewhere in the workspace {#workspace-keys}

| Where | Keys | Action |
| --- | --- | --- |
| System panel tabs | [[←]] [[→]] [[Home]] [[End]] | Move between the sections |
| Settings ▸ Preferences ▸ **Inactivity** | [[Enter]] | Keeps the time you typed |
| The lock screen's slider | [[→]] or [[↑]], [[←]] or [[↓]], [[Home]], [[End]] | Moves the handle; reaching the end unlocks |
| The guided tour, or a window tour | [[→]], or [[Enter]] on its card | The next step |
| The guided tour, or a window tour | [[←]] | The step before |
| The guided tour, or a window tour | [[Escape]] | Ends the tour. See [Welcome to Linkx](#welcome) |

## The Analyst note {#note-keys requires=graph:create}

See [Analyst note](#analyst-note).

| Where | Keys | Action |
| --- | --- | --- |
| The note's top bar (**Analyst note**), focused | [[←]] [[→]] [[↑]] [[↓]] | Moves the note, a small step a press |
| The note's folded corner, focused | [[←]] [[→]] [[↑]] [[↓]] | Makes the note narrower, wider, shorter or taller |
| The question before clearing the note | [[Escape]] | Keeps the note as it is |

## The co-analyst {#co-analyst-keys requires=graph:create,graph:read,reports:read,reports:read_system,reports:read_evidence}

In the right panel's **Assistant** tab, in **Message assistant...**: [[Enter]] sends the message, and [[Shift+Enter]] starts a new line. See [Asking a question](#co-analyst/asking).

## Presentation {#presentation-keys}

The window keys ([[`]], [[Alt+`]], [[Ctrl+`]], [[Ctrl+Shift+`]]) do nothing while Presentation is open. Presentation has its own keys; see [Presentation](#presentation) for the board.

| Where | Keys | Action |
| --- | --- | --- |
| Anywhere on the board | [[Escape]] | One step back each time: closes an open alert card first, then returns a focused pane to the grid, then leaves Presentation |
| A resize grip between panes, focused | [[←]] [[→]], and [[↑]] [[↓]] on a grip that also resizes rows | Resizes the panes next to it, a small step a press |
| A pane's window picker button | [[↓]] or [[↑]] | Opens the picker |
| A pane's window picker | [[↑]] [[↓]] [[Home]] [[End]] | Move between the windows offered |
| A pane's window picker | [[Escape]] | Closes the picker |

The Graph window's own keys are in the next section.

## The Graph window {#graph-keys}

These keys act on the Graph window that is in front. Use [[Cmd]] in place of [[Ctrl]] on a Mac.

### On the canvas

| Keys | Action | Who |
| --- | --- | --- |
| [[End]] | Fits the whole graph in the window | Everyone |
| [[Ctrl+End]] | Fits the selection in the window; nothing happens when nothing is selected | Everyone |
| [[Ctrl+A]] | Selects every drawn component, links included | Everyone |
| [[Ctrl+C]] | Copies the selection to the Graph clipboard. A copied link takes its two ends with it, so it can be pasted into another Graph window. Ignored while text is selected on the page | Accounts that can change graphs |
| [[Ctrl+V]] | Pastes from the Graph clipboard in clear space near the centre of the view. Nothing happens when the clipboard is empty | Accounts that can change graphs |
| [[Delete]] | Asks **Delete selected components?** ("This will delete … items and … links from the graph. Deleting an item also removes its attached links."), then deletes when you choose **Delete**. **Cancel** keeps everything. [[Backspace]] does nothing | Accounts that can change graphs |
| [[Ctrl+Z]] | **Undo**: one step back | Accounts that can change graphs, when there is a step to undo |
| [[Ctrl+Shift+Z]] | **Redo**: one step forward again | Accounts that can change graphs, when there is a step to redo |

The canvas keys are ignored:

- while the cursor is in a text field, a list or any other place you type in (there the keys act on your typing);
- while a dialog, the right-click menu, the **Add Node** box, an in-place edit, **Customize** or any other popup is open;
- while the graph is loading or waiting in the Service's queue;
- with [[Alt]] held, and when a key is held down and repeats;
- when another window is in front.

For a view-only account, [[Ctrl+C]], [[Ctrl+V]], [[Ctrl+Z]], [[Ctrl+Shift+Z]] and [[Delete]] do nothing; [[End]], [[Ctrl+End]] and [[Ctrl+A]] still work.

### Escape, in order

[[Escape]] closes one thing at a time, in this order:

1. An open right-click menu, dialog, edit box (such as **Add Node**, an in-place edit or an annotation's box), **Customize**, **Conditional formatting**, or **Zoom to area**.
2. The actor profile cards.
3. The open cards on the canvas (**Graph Alerts**, **Pinned Evidence**, **Merged & Grouped**): they fold back into their round marks.

While you type in a field, [[Escape]] stays with the field and does not fold the cards.

### Elsewhere in the Graph window

| Where | Keys | Action |
| --- | --- | --- |
| The relationship tabs above the canvas | [[←]] [[→]] | Move to the tab before or after, round at the ends |
| The relationship tabs above the canvas | [[Home]] [[End]] | Move to the first or the last tab |
| The relationship tabs above the canvas | [[Enter]] | Loads the tab you moved to |
| The toolbar's **Layout** button | [[Shift+F10]] or the menu key | Opens the layout picker, as a right-click does. A plain click moves on to the next layout |
| The layout picker | [[Escape]] | Closes it and goes back to the **Layout** button |
| Editing a label or a comment box on the graph | [[Enter]] | Saves the text. A click outside saves too |
| Editing a comment box on the graph | [[Shift+Enter]] | Starts a new line |
| Editing on the graph | [[Escape]] | Cancels: the text stays as it was |
| Picking entities for an event frame (**Pick on the graph**) | [[Escape]] or [[Enter]] | Ends picking; the **Event Frame** popup comes back with the entities you picked |
| The **Event Frame** popup's **Find or write an entity** | [[Enter]] | Adds the first match, or the name as written |
| Dragging an entity that is not selected | [[Ctrl]] or [[Cmd]] held | Moves it without selecting it first (see [Moving entities](#graph-canvas/moving)) |
| A right-click menu on the graph | [[↑]] [[↓]] | Move through the items |
| A right-click menu on the graph | [[→]] or [[Enter]] | Opens a group's submenu |
| A right-click menu on the graph | [[←]] or [[Escape]] | Closes the submenu; [[Escape]] on the main menu closes the menu (see [Right-click menus](#graph-canvas/right-click-menus)) |
| Number and value fields in the right panel (**Nodes shown** **From** / **To**, **Map shown**, a property value) and the adjust box | [[Enter]] | Applies the value, as leaving the field does. [[Escape]] in a property value puts the old value back |
| **Find nodes…** on the **Filter** tab | [[Enter]] | Applies the search |
| The **Range** slider on the **Filter** tab, focused | [[←]] [[→]] [[↑]] [[↓]], [[Page Up]] [[Page Down]], [[Home]] [[End]] | Moves a handle; the search runs when you let go of the key |
| The **Customize** preview, focused | Hold [[Space]] or [[Enter]] | Shows the old look while held |

See [Working on the graph](#graph-canvas) for what each action does, and [The right panel's keys](#graph-panel/keys) for the panel.

## The Table window {#table-keys}

These keys act in the Table window. Use [[Cmd]] in place of [[Ctrl]] on a Mac. See [Table and Chart windows](#table-and-chart).

| Where | Keys | Action |
| --- | --- | --- |
| The rows | [[Tab]] | Reaches the rows, one at a time |
| A row | [[Enter]] | Selects the row on the graph and centres it there, as a double-click does |
| A row | [[Space]] | Selects the row on the graph, in place of what was selected |
| A row | [[Ctrl+Space]] or [[Shift+Space]] | Adds the row to the graph's selection, or takes it out |
| A row | [[Ctrl]]-click or [[Shift]]-click | Adds the row to the selection, or takes it out. [[Shift]] does not select a range |
| The **Columns** chooser | [[Escape]] | Closes it; a click outside does too |
| The right-click menu of an unlinked window (**New Graph window**) | [[Escape]] | Closes it; a click elsewhere does too |
| The **Print table** popup | [[Enter]] | **Print**: opens the PDF in a new tab, ready to print |
| The **Print table** popup | [[Escape]] | Closes it, as **Cancel** does; not while the PDF is being made |

## The Chart window {#chart-keys}

These keys act in the Chart window's **New chart** menu and its popups. See [The Chart window](#chart-window).

| Where | Keys | Action |
| --- | --- | --- |
| The **New chart** menu | [[↓]] [[↑]] | Move to the next or the previous heading or chart, round at the ends |
| The **New chart** menu | [[Home]] [[End]] | Move to the first or the last entry |
| The **New chart** menu | [[Enter]] or [[Space]] | Adds the chart, or ticks or unticks the heading, as a click does |
| The **New chart** menu | [[Escape]] | Closes the menu and puts the focus back on **New chart** |
| The **New chart** menu | [[Tab]] | Closes the menu and moves on |
| A chart shown full screen | [[Escape]] | Returns to the board, as **Return** does |
| A chart | [[Ctrl]] + scroll, [[Ctrl]] + drag | Zooms the chart, slides it |
| A chart's right-click menu | [[Escape]] | Closes it; a click elsewhere does too |
| **Take snaps** and **Print charts** | [[Enter]] | Takes the snaps, or prints |
| **Take snaps** and **Print charts** | [[Escape]] | Closes the popup; not while the pictures or pages are being made |

## The Source window {#source-keys requires=source:create}

These keys act in the Source window that is in front. See [The Source window](#source-window).

| Where | Keys | Action |
| --- | --- | --- |
| The busy screen ("Uploading files…", "Creating dataframe…" and the like) | [[Esc]] | Cancels the action, as **Esc or click here to cancel** does. Only the window in front reacts |
| A search field (**Search files by keyword**, **Search tables by name**, the Elasticsearch keyword) | [[Enter]] | Runs the search |
| The **Filter dataframe** popup | [[Escape]] | Closes it and drops the changes not applied |
| The **Filter dataframe** popup's tabs | [[←]] [[→]] | Move to the tab before or after, round at the ends |
| The **Map columns** popup | [[Escape]] | Closes it; your picks are kept for the next time you open it |
| **Analysis still running** and **Save this run first?** | [[Escape]] | Keeps the window open |

While the busy screen is up, the rest of the window cannot be reached with the keyboard: [[Tab]] stays on **Esc or click here to cancel**.

## The Tasks window {#tasks-keys requires=graph:create}

These keys act in the Tasks window. See [Tasks](#tasks).

| Where | Keys | Action |
| --- | --- | --- |
| The task list | [[Tab]] | Reaches the list, on the chosen task or the first one. One more [[Tab]] leaves the list |
| The task list | [[↓]] [[↑]] | Choose the next or the previous task; it opens on the right at once. They stop at the first and the last task |
| The task list | [[Home]] [[End]] | Choose the first or the last task |
| A task's activity log | [[Tab]], then the arrow keys | Reach the log, then scroll it |
| The notice **This run is using a session** (the **Kept** filter) | [[Escape]] or [[Enter]] | Closes the notice, as **Got it** does |
| **Clear N finished tasks?** and **Terminate this run?** | [[Escape]] / [[Enter]] | Keep things as they are / press the focused button, as in every confirmation dialog |
| The **Save as evidence** popup | [[Escape]] | Closes it without saving; not while it is saving (see [Save as evidence](#tasks-keeping/save-evidence)) |
| The **Save as evidence** popup | [[Tab]] | Moves only between the popup's own fields and buttons |

## Reports {#reports-keys requires=graph:create,reports:read,reports:read_system,reports:read_evidence}

These keys act in the Reports window. See [Reports and evidence](#reports-and-evidence).

| Where | Keys | Action |
| --- | --- | --- |
| A row of the list | [[Enter]] or [[Space]] | Opens the record's details (see [Opening a record](#reports-and-evidence/open-record)) |
| The list's menus | [[Escape]] | Closes the menu; a click outside does too |
| The version choice over a record's details | [[Escape]] | Closes the choice; the details stay open |
| A record's details, with a tab chosen | [[←]] [[→]] | Move to the tab before or after (see [The tabs](#report-record/details-tabs)) |
| A row of **My graphs** | [[Enter]] or [[Space]] | Opens the saved graph's popup (see [The list](#my-graphs/list)) |
| The **My graphs** save popup | [[Escape]] | Closes it; not while it is saving |
| An STR alert's **Verdict** | [[←]] [[→]] or [[↑]] [[↓]], [[Home]] [[End]] | Choose the verdict before or after, or the first or the last (see [The verdict](#alerts-feedback/verdict)) |

## Settings {#settings-keys}

These keys act in the Settings window.

| Where | Keys | Action |
| --- | --- | --- |
| Theme Studio's menus | [[Escape]] | Closes the menu; a click outside does too (see [Finding what to change](#preferences/finding-what-to-change)) |
| **Pick on screen** | [[Escape]] | Stops picking |
| **Pick on screen** | [[Ctrl]] held | Clicks act as usual, so you can open a tab, a page or a menu (see [Picking on screen](#preferences/pick-on-screen)) |

### Users and service accounts {#settings-users-keys requires=users:manage}

| Where | Keys | Action |
| --- | --- | --- |
| A row of the user list | [[Enter]] or [[Space]] | Opens the user |
| **Create user**, **Modify User** and the other forms | [[Escape]] | Closes the form, after asking if something changed; not while it is saving (see [Close a form without saving](#users/close-without-saving)) |
| **Register a custom domain** | [[Enter]] | Adds the domain |
| **Fetch columns** | [[Enter]] or the comma key | Adds the columns typed (see [Service accounts](#service-accounts)) |

### Linkx Vigilance {#settings-vigilance-keys requires=reports:read,users:manage,graph:create+reports:read_system}

| Where | Keys | Action |
| --- | --- | --- |
| A run in the audit log | [[Enter]] or [[Space]] | Opens the findings of that run, for an account that can read reports (see [Findings](#linkx-vigilance/findings)) |

## Libraries {#libraries-keys}

These keys act in the Libraries window. See [Libraries](#libraries) and [Window defaults and icon sets](#libraries-defaults).

| Where | Keys | Action |
| --- | --- | --- |
| The GPU benchmark page | [[Escape]] | Cancels a run; closes the page when nothing runs |
| The GPU benchmark page | [[Tab]] | Moves only between the page's buttons |
| Number fields of the window defaults, such as **Nodes shown first** | [[Enter]] | Keeps the number, as leaving the field does |
| **Icon name**, **Set name** and **Description** of an icon set | [[Enter]] | Keeps the change, as leaving the field does |

## Configuration {#configuration-keys requires=config:read}

In the Configuration window's text fields, [[Enter]] keeps what you typed, as leaving the field does. See [Configuration](#configuration).

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| [[`]] types the character instead of switching | The cursor is in a text field, or the window list is open | Click outside the field first, or close the list |
| [[`]] does nothing | A dialog is open, or Presentation is open | Close the dialog, or leave Presentation |
| [[`]] does nothing, with no dialog open | Fewer than two windows are open | Open another window |
| [[Alt+`]] does nothing | Windows are docked, fewer than two are open, or Presentation is open | Use [[`]] with docked tabs |
| [[Ctrl+`]] or [[Ctrl+Shift+`]] does nothing | Presentation is open | Leave Presentation first |
| [[Ctrl+Z]] does nothing on the graph | Another window is in front, the cursor is in a field, or there is nothing to undo | Click the Graph window's canvas first; check that **Undo** is not greyed out |
| [[Ctrl+`]] seems to have closed everything | The windows are minimized, not closed | Press [[Ctrl+`]] again, or choose **Show windows (n)** with docked tabs |
| [[Enter]] in a question did not confirm | The focus was on **Keep open** or **Cancel**, so [[Enter]] pressed that button | Choose the main button, or [[Tab]] to it and press [[Enter]] |
| No key works, and the lock screen is up | The screen is locked: dialogs and their keys wait behind it | Unlock first |
| The browser or the operating system acts on the key instead | Another program uses the same combination | Use the launcher's **Windows** button or the tab bar instead |

## Related

- [Windows and tabs](#windows)
- [The workspace](#workspace)
- [Presentation](#presentation)
- [Locking and signing out](#lock-and-sign-out)
