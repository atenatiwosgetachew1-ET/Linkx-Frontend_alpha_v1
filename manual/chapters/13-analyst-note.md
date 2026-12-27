---
id: analyst-note
title: Your analyst note
part: Analysts
order: 26
summary: A private sticky note that follows you to any computer: saving, limits, the 30-day rule, changes made in two places, and the note kept in one tab only.
requires: graph:create
---

The **Analyst note** is a sticky note for your own quick reminders. It floats over your windows, follows your account to any computer and comes back every time you sign in.

![The analyst note](images/analyst-note.png "A private note, saved as you type")

## Who can use it

Every account that can work on analyses has one note. A **view-only** account has no analyst note: the launcher does not show the button, and nothing of a note is loaded for it.

The note is private: only you can read it. Its text is kept by the Service, not in the browser. The one exception is an account the Service keeps no note for: then the text stays in this page's memory only, until you reload, close the tab or sign out (see [Kept in this tab only](#tab-only)).

> **Warning:** Keep case details in evidence and reports, not in the note. It is a reminder, not a record, and it is deleted after 30 days without a change.

## Opening and moving the note

### To open the note

1. Choose **Analyst note** at the foot of the launcher.
2. The note opens at the top right, or where you last left it in this browser tab.
3. Choose **Analyst note** again, or **Close** on the note, to put it away. The text stays.

| Part | What it does |
| --- | --- |
| Top bar (**Analyst note**) | Drag it to move the note (its tooltip reads "Drag to move"). With the bar focused, the arrow keys move it too. |
| **Clear** (bin) | Empties the note, after asking. Greyed when it cannot be used; its tooltip says why (see below). |
| **Close** (×) | Puts the note away. |
| **Note text** | Where you type. When empty it reads "Jot down a remark…"; while the note is read from the Service, "Loading your note…". |
| Word count | **n / 300 words**. |
| State | **Saved**, **Saving…** and the other states below. Hover it for details. |
| **Retry** | Shows when a save or a load failed. |
| Folded corner | Drag it to resize the note (its tooltip reads "Drag to resize"). With the corner focused, the arrow keys resize it. |

The note stays on screen and above your windows. Its place and size are kept for this browser tab only; they hold no text.

## Typing and saving

The note saves itself shortly after you stop typing. You do not need to press anything.

| State | Meaning |
| --- | --- |
| **Loading…** | The note is being read from the Service. |
| **Saving…** | Your change is being saved. |
| **Saved** | Kept privately for you by the Service. Hover it to read until when, for example "Kept privately for you by the Service, until 25 Jan unless changed again." |
| **Not saved, retrying** | "The Service could not save it. Your text stays here." Linkx tries again by itself; **Retry** tries now. |
| **Not loaded, retrying** | "The Service could not be reached. The note can be edited once it is loaded." Until then the note cannot be typed in. |
| **Changed elsewhere** | The note was changed in another tab or on another computer (see below). |
| **Kept in this tab only** | "The Service does not keep this note: it is gone when the page reloads, the tab closes or you sign out." See [Kept in this tab only](#tab-only). |

Opening the note reads it again from the Service, so a change made on another computer shows.

If you try to leave Linkx while a change is not saved yet, you are warned first: **Sign out now?** lists "The Analyst note has a change that is not saved yet: it may be lost.", and a reload or a closed tab makes the browser ask in its own words. Signing out sends what is waiting before the note is forgotten on that page.

### To clear the note

1. Choose **Clear** on the note's bar.
2. Linkx asks **Clear the note?**: "Its text is removed. This cannot be undone."
3. Choose **Clear**, or **Keep** to leave it. [[Escape]], × (**Keep the note**) and a click outside the question also keep it.

**Clear** is greyed, and its tooltip says why, when:

| Tooltip | Why |
| --- | --- |
| "Nothing to clear" | The note is empty. |
| "Wait until the note is loaded" | The note has not been read from the Service yet. |
| "Choose “This one” or “The other” first" | The note was changed elsewhere; settle that first. |

## Kept in this tab only {#tab-only}

Some accounts have no note on the Service, for example the shared default account some installations open with, or a Service that does not keep notes. The note still works, and its state reads **Kept in this tab only**:

- The text is kept in this page's memory only, never in the browser's storage. A reload loses it, as closing the tab or signing out does.
- Closing the tab or signing out loses it. Another tab, browser or computer does not see it.
- Before you sign out, **Sign out now?** says "The Analyst note is kept in this tab only: reloading, closing the tab or signing out loses it." A reload or a closed tab makes the browser ask in its own words. The inactivity warning and the locked screen list it too (see [Locking and signing out](#lock-and-sign-out/idle-losses)).

Copy anything you need into evidence or a report before you reload, close the tab or sign out.

![A note kept in this tab only](images/analyst-note-tab-only.png "The state reads Kept in this tab only")

## Two browsers, one note

You have one note, wherever you sign in. If it was changed in another tab or on another computer while you were typing here, the note says **Changed elsewhere**:

"Changed in another tab or on another computer. Which one do you keep?"

### To settle a change made elsewhere

1. Read both versions: the one on screen is this browser's.
2. Choose **This one** to keep the text on screen; it is saved over the other.
3. Or choose **The other** to show the text saved elsewhere instead; this browser's text is dropped.

Until you choose, the note cannot be edited, so neither text is lost by accident.

## Limits

| Limit | Value |
| --- | --- |
| Words | 300. Text past the limit is cut, and the note says **Cut to 300 words.** |
| Characters | 6,000 |
| Kept for | 30 days after its last change. Each change starts the 30 days again. |
| Notes per account | 1 |
| Note size | from 200 × 160 to 640 × 720 pixels, within the screen |
| Saved | about a second after typing stops |
| Retried | every 10 seconds after a failed save or load |

If the note expired on the Service while it was open on your screen, your text is saved again as a new note.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| No **Analyst note** in the launcher | A view-only account. | Nothing to do; the note is for analysts. |
| **Not saved, retrying** | The Service could not save it. | Keep working; it retries. Choose **Retry** to try now. |
| **Not loaded, retrying** and the note cannot be typed in | The Service could not be reached. | Wait, or choose **Retry**. |
| **Changed elsewhere** | The note changed in another tab or on another computer. | Choose **This one** or **The other**. |
| **Kept in this tab only** | The Service keeps no notes for this account or setup. | Copy anything you need elsewhere before closing the tab or signing out. |
| **Clear** is greyed | The note is empty, not loaded yet, or changed elsewhere. | Hover **Clear** to read why. |
| **Cut to 300 words.** | The text was longer than 300 words. | Shorten it. |
| The note is empty after a month away | It was deleted 30 days after its last change. | Keep lasting notes in evidence or reports. |
| The note is empty after a reload or closing the tab | It was kept in this tab only. | Nothing to recover; keep such text elsewhere. |

## Related

- [The workspace](#workspace)
- [Locking and signing out](#lock-and-sign-out)
- [Reports and evidence](#reports-and-evidence)
