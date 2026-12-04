---
id: lock-and-sign-out
title: Locking and signing out
part: General
order: 5
summary: What happens when you are away, how to unlock, and how to sign out without losing work.
---

Linkx protects an unattended workstation by itself. If you do nothing for a while, it warns you, then locks the workspace behind a locked screen, and in the end signs you out. You can also sign out yourself at any time. This chapter explains each step, what happens to your windows and analyses, and how to come back.

## Who it applies to

Everyone. Your organisation sets the longest times for the warning, the lock and the sign-out; an administrator who may change the configuration sets them in the Configuration window. You can choose shorter times for yourself in Settings ▸ Preferences ▸ **Inactivity**, never longer ones. See [Your preferences](#preferences).

Until the organisation's times have loaded, Linkx uses these:

| Step | After this long without activity |
| --- | --- |
| Warning | 12 minutes |
| Lock | 15 minutes |
| Sign-out | 30 minutes |

All three are counted from your last activity. Moving the mouse, clicking, pressing a key, touching the screen or scrolling counts as activity.

## When you are away

![The inactivity warning](images/lock-warning.png "The warning comes a few minutes before the lock")

| Step | What you see | What happens |
| --- | --- | --- |
| Warning | A notice **Inactivity warning**: "Your session will lock in about N minutes if it stays inactive." | Nothing yet. Any activity cancels it |
| Lock | The locked screen, and a notice **Workspace locked**: "Your workspace is preserved. It will sign out in about N minutes if it remains locked." | The workspace is hidden. Your windows and their work stay as they were |
| Sign-out | The sign-in screen, and a notice **Signed out**: "You were signed out after inactivity." | Your session ends, as if you had signed out yourself |

When an analysis of yours is running, the warning and the lock notices add, for example, "Signing out stops your running analysis." An analysis that has a seat for unattended runs is not stopped; see [Tasks](#tasks).

## The locked screen

![The locked workspace](images/lock-screen.png "Slide the handle to the end to unlock")

| Part | What it shows or does |
| --- | --- |
| **Workspace locked** | The title |
| **Welcome back,** and your name | Who is signed in |
| "Your windows and their work are kept as they were." | Nothing was closed by the lock |
| "Locked after N minutes without activity. You are signed out after N minutes." | Your times, as they apply now |
| **Sign out** | Ends your session from the locked screen |
| **Slide to unlock** | The slider: drag its handle to the end to unlock. It reads **Unlocking…** while Linkx checks your session |

While the workspace is locked, nothing behind the lock screen can be clicked, typed into or reached with the keyboard.

> **Note:** The lock hides your work from someone passing by. It does not ask for a password: anyone at the computer can slide to unlock. Sign out when you leave the computer unattended.

### Unlocking

To unlock with the mouse or a touch screen:

1. Press on the round handle at the left of **Slide to unlock**.
2. Drag it to the right end of the track and let go there. If you let go before the end, the handle slides back.
3. Wait while the slider reads **Unlocking…**. A notice **Session unlocked** says "Your workspace is ready."

To unlock from the keyboard:

1. Press [[Tab]] until the handle is focused.
2. Press [[End]], or [[→]] repeatedly until the handle reaches the end. [[Home]] or [[←]] move it back.

[[Enter]] and [[Space]] do nothing on the handle, for the same reason a click does nothing.

> **Note:** A click or a tap never unlocks, so a stray one cannot open your workspace. Only a deliberate slide to the end does.

If the Service refuses the unlock, Linkx says "Unlock failed. Signing out for a fresh session." and signs you out. Sign in again; your last workspace is offered back if **Remember window layout** is on.

## Signing out

You can sign out in two places:

- **Sign out** at the foot of the launcher.
- **Log out** at the foot of the Settings window.

Both work the same way. If nothing would be lost, you are signed out at once. Otherwise Linkx first asks **Sign out now?** and lists what would be lost.

To sign out:

1. Choose **Sign out** on the launcher.
2. If the dialog **Sign out now?** opens, read the list.
3. Choose **Stay** to go back and save your work, or **Sign out anyway** to sign out now.

When one of your analyses has a seat for unattended runs, the dialog offers instead:

- **Keep running and sign out**: the analysis goes on without you.
- **Stop it and sign out**: the analysis is stopped first.
- **Stay**: nothing changes.

[[Escape]], × and a click outside the dialog all mean **Stay**.

### What the dialog may list

| Line | Meaning |
| --- | --- |
| "1 running analysis will be stopped." | An analysis without a seat stops when you sign out |
| "1 running analysis keeps running (it has a seat)." | An analysis with a seat goes on |
| "1 finished background run keeps its session: its graph will be lost." | A finished background run was not saved; its graph goes with the session |
| "1 completed run is not saved as evidence: its graph will be lost." | Save it as evidence first if you need it |
| "1 graph was drawn or changed here: those changes will be lost." | Save or export the graph first |
| "1 evidence graph was changed and not saved to evidence: those changes will be lost." | Save it as a new version first |
| "The Analyst note has a change that is not saved yet: it may be lost." | Wait a moment for the note to save |
| "Your windows can be restored when you sign in again." | **Remember window layout** is on: your windows are offered back next time |

### What signing out does

- Your session ends, and your Source windows are closed with it.
- Analyses without a seat are stopped. When you next sign in, a notice tells you how runs ended while you were away, for example **A run ended while you were away**.
- What was kept for the analyst note, your evidence and your reports stays with the Service.
- Your last workspace is kept in this browser, if **Remember window layout** is on, and offered back when you sign in again.

## Reloading or closing the tab

Reloading the page or closing the browser tab is not the same as signing out. Your session stays, and a reload attaches your Source windows again with their work. If leaving would lose something, such as a running analysis or a changed graph, the browser asks first in its own words.

> **Warning:** An analysis without a seat stops about 2 minutes after your last Linkx page is gone. Reload quickly, or give it a seat, if it must go on.

### Several tabs, and signing in as yourself

Your Linkx tabs in one browser share one sign-in. A new tab takes it from the tabs already open, and signing out or signing in on one tab is followed by the others. Another browser has its own.

For your security, the page never saves your sign-in where its own scripts could read it. When you reload with no other Linkx tab open, Linkx gets your sign-in back from the Service, for up to 12 hours from when you signed in. After that, or in a browser that blocks this, a sign-in you made with your own account (not the default one) shows the sign-in page: sign in again, or continue with the default account. Your session and workspace are kept.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| The workspace locked while you were reading | No mouse, key or scroll activity for the lock time | Move the mouse now and then, or ask for longer times within your organisation's limits |
| A click on the locked screen does nothing | Unlocking needs a slide, by design | Drag the handle to the end of the track |
| The handle slides back | You let go before the end | Drag it all the way to the right |
| "Unlock failed. Signing out for a fresh session." | The Service refused the unlock, for example because the session ended meanwhile | Sign in again |
| "Signed out" after inactivity | The sign-out time passed while locked | Sign in again and restore your workspace |
| You cannot set a longer time in **Inactivity** | Your own times can only be shorter than the organisation's | Ask your administrator |
| "A run lost its seat" | Your analysis no longer has a seat for unattended runs | It goes on while you are here and stops about 2 minutes after you leave; ask for a seat again in Tasks |
| **Sign out now?** opens every time | Something would be lost, as listed | Save the work listed, or choose **Sign out anyway** |

## Related

- [Your preferences](#preferences)
- [Windows and tabs](#windows)
- [Tasks](#tasks)
- [Your analyst note](#analyst-note)
