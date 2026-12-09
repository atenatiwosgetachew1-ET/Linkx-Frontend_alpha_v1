---
id: shortcuts
title: Keyboard shortcuts
part: General
order: 4
summary: Switching, minimizing and closing windows from the keyboard, undo and redo on the graph, and the keys that work in lists, dialogs and the lock screen.
---

Linkx can be used with the keyboard for the things you do most: moving between windows, clearing the screen, and closing everything at the end of a case. This chapter lists every workspace shortcut and the keys that work in lists and dialogs.

## Who can use them

Everyone. The shortcuts act only on the windows you have open, so they need no special access.

## The backquote key

Most workspace shortcuts use the key [[`]] (backquote). It is the key to the left of [[1]], under [[Escape]], on most keyboards. Linkx reads the key by its position, so it works whatever your keyboard layout prints on it.

## Windows and tabs

The keys below work wherever you are in the workspace.

| Keys | Floating windows | Docked tabs |
| --- | --- | --- |
| [[`]] | Back to the previous window, then older ones, press after press | The next tab, round at the end |
| [[Shift+`]] | The same, the other way | The tab before |
| [[Alt+`]] | Opens the window list; keep [[Alt]] held and press [[`]] again to move, let go to switch | — |
| [[Alt+Shift+`]] | The same, moving backwards | — |
| [[Ctrl+`]] | Minimizes every window; again brings them back | Hides the tabs and the window shown; again brings them back |
| [[Ctrl+Shift+`]] | Closes every window, after one confirmation | The same |

> **Note:** [[`]] and [[Shift+`]] alone do nothing while you are typing in a field, or while a dialog is open, so you can type the character. The other keys work everywhere.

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

Press [[Escape]] before letting go to cancel.

## Closing everything

[[Ctrl+Shift+`]] closes every open window, floating or docked. It first asks **Close all N windows?** and says what would be lost.

![Close all](images/shortcuts-close-all.png "Close all asks first, and lists what would be lost")

| The dialog may say | What happens if you choose Close all |
| --- | --- |
| Running analyses go on in the background (follow them in Tasks) | Each running analysis continues as a background task |
| Finished runs not saved as evidence will lose their graph | Their graphs can no longer be shown or saved |
| Alert windows have adjustments not saved to the STR results | Those adjustments are lost |
| Evidence graphs have changes not saved as a version | The evidence stays as its last saved version |
| Graphs have changes not saved or exported | The changes are lost |
| Nothing open would be lost. | All windows simply close |

To close everything:

1. Press [[Ctrl+Shift+`]].
2. Read the list of what would be lost.
3. Choose **Close all**, or **Keep open** to change your mind. Nothing closes until you choose **Close all**.

Unlike closing windows one by one, Close all does not ask again for each window.

## In the window list

When the window list is open:

| Keys | Action |
| --- | --- |
| Typing | Narrows the list in **Find a window** |
| [[↑]] and [[↓]] | Move the highlight |
| [[Enter]] | Switches to the highlighted window |
| [[Escape]] | Closes the list |

## Elsewhere in the workspace

| Where | Keys | Action |
| --- | --- | --- |
| Confirmation dialogs, such as **Close all** | [[Escape]] | Keeps things as they are (the safe answer) |
| Confirmation dialogs, such as **Close all** | [[Enter]] | Confirms: the same as the dialog's main button |
| Message dialogs | [[Escape]] or [[Enter]] | Closes the message |
| Popups such as Help and the footer documents | [[Escape]] | Closes the popup |
| The restore offer | — | Needs **Restore** or **Start fresh**: [[Escape]] does nothing |
| System panel tabs | [[←]] [[→]] [[Home]] [[End]] | Move between the sections |
| Settings ▸ Preferences ▸ **Inactivity** | [[Enter]] | Keeps the time you typed |
| The lock screen's slider | [[→]] or [[↑]], [[←]] or [[↓]], [[Home]], [[End]] | Moves the handle; reaching the end unlocks |
| The Graph window in front | [[Ctrl+Z]] | **Undo**: one step back (on a Mac, [[Cmd+Z]]) |
| The Graph window in front | [[Ctrl+Shift+Z]] | **Redo**: one step forward again (on a Mac, [[Cmd+Shift+Z]]) |
| The Graph window in front | [[Ctrl+A]] | Select all visible components, including links |
| The Graph window in front | [[Ctrl+C]] | Copy the selection to the Graph clipboard |
| The Graph window in front | [[Ctrl+V]] | Paste from the Graph clipboard in clear space near the center of the view |
| The Graph window in front | [[Delete]] | Delete the selection after confirmation, including links attached to deleted items |
| The Graph window in front | [[End]] | Fit the whole graph in the window |
| The Graph window in front | [[Ctrl+End]] | Fit the selection in the window |

Use [[Cmd]] in place of [[Ctrl]] on a Mac. Copy, paste and delete require permission to edit the graph. When you copy a link, Linkx includes its endpoints so you can paste the link into another Graph window.

[[Ctrl+Z]] and [[Ctrl+Shift+Z]] work when the Graph window's **Undo** and **Redo** buttons could be pressed: not while the graph is loading, nor while a dialog or the right-click menu is open, nor for a view-only account. In a text field they undo your typing instead.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| [[`]] types the character instead of switching | The cursor is in a text field, or a dialog is open | Click outside the field first, or close the dialog |
| [[`]] does nothing | Fewer than two windows are open | Open another window |
| [[Alt+`]] does nothing | Windows are docked, or fewer than two are open | Use [[`]] with docked tabs |
| [[Ctrl+Z]] does nothing on the graph | Another window is in front, the cursor is in a field, or there is nothing to undo | Click the Graph window's canvas first; check that **Undo** is not greyed out |
| [[Ctrl+`]] seems to have closed everything | The windows are minimized, not closed | Press [[Ctrl+`]] again |
| The browser or the operating system acts on the key instead | Another program uses the same combination | Use the launcher's **Windows** button or the tab bar instead |

## Related

- [Windows and tabs](#windows)
- [The workspace](#workspace)
- [Locking and signing out](#lock-and-sign-out)
