---
id: lock-and-sign-out
title: Locking and signing out
part: General
order: 5
summary: What happens when you are away, how to unlock, how to sign out without losing work, and what Linkx says about your sign-in and session.
---

Linkx protects an unattended workstation by itself. If you do nothing for a while, it warns you, then locks the workspace behind a locked screen, and in the end signs you out. You can also sign out yourself at any time. This chapter explains each step, what happens to your windows and analyses, how to come back, and the notices Linkx gives about your sign-in and your session.

## Who it applies to

Everyone. Your organisation sets the longest times for the warning, the lock and the sign-out; an administrator who may change the configuration sets them in the Configuration window. You can choose shorter times for yourself in Settings ▸ Preferences ▸ **Inactivity**, never longer ones. See [Your preferences](#preferences).

Until the organisation's times have loaded, Linkx uses these:

| Step | After this long without activity |
| --- | --- |
| Warning | 12 minutes |
| Lock | 15 minutes |
| Sign-out | 30 minutes |

All three are counted from your last activity. Moving the mouse, clicking, pressing a key, touching the screen or scrolling counts as activity. Linkx checks every few seconds.

### Several tabs count as one {#activity-in-any-tab}

Activity in any of your Linkx tabs in this browser counts for all of them. A tab left in the background does not warn, lock or sign out while you work in another one: each tab counts from your newest activity in any of them. Only the fact that you were active, and when, passes between your tabs; nothing else.

Another browser, or another computer, counts on its own. In a browser that cannot pass activity between tabs, each tab counts its own.

## When you are away

![The inactivity warning](images/lock-warning.png "The warning comes a few minutes before the lock")

| Step | What you see | What happens |
| --- | --- | --- |
| Warning | A notice **Inactivity warning**: "Your session will lock in about N minutes if it stays inactive." | Nothing yet. Any activity cancels it |
| Lock | The locked screen | The workspace is hidden. Your windows and their work stay as they were |
| Sign-out | The sign-in screen, and a notice **Signed out**: "You were signed out after inactivity." | Your session ends, as if you had signed out yourself |

### What a sign-out would lose {#idle-losses}

When signing out would lose something, the warning adds "If you are signed out:" and the same list that **Sign out now?** shows, for example:

"Your session will lock in about 3 minutes if it stays inactive. If you are signed out: 1 running analysis will be stopped. 1 graph was drawn or changed here: those changes will be lost."

The locked screen shows the same list under **If you are signed out:**. The list can name running analyses, unsaved graphs and evidence, STR alert results not sent, unsaved configuration and the analyst note; see [What the dialog may list](#lock-and-sign-out/dialog-list). An analysis that has a seat for unattended runs is not stopped; see [Tasks](#tasks).

> **Warning:** The sign-out after inactivity does not ask, as **Sign out now?** does. What the warning and the locked screen list is lost. Come back before the sign-out time, or save the work before you leave.

### The default account {#shared-account}

Some installations open with a shared default account. When your browser has no session of its own on that account, locking and the sign-out after inactivity apply to this screen only: the people using the default account elsewhere are not locked or signed out with you.

## The locked screen {#locked-screen}

![The locked workspace](images/lock-screen.png "Slide the handle to the end to unlock")

| Part | What it shows or does |
| --- | --- |
| **Workspace locked** | The title, with the Linkx logo |
| **Welcome back,** and your name | Who is signed in |
| "Your windows and their work are kept as they were." | Nothing was closed by the lock |
| "Locked after N minutes without activity. You are signed out after N minutes." | Your times, as they apply now |
| "This session was locked in another tab of this browser, or by the Service." | Shown when the lock did not come from this tab's own inactivity |
| **If you are signed out:** and a list | What a sign-out would lose, as in **Sign out now?**. Not shown when nothing would be lost |
| **Sign out** | Signs you out from the locked screen, asking first when something would be lost. Greyed while Linkx unlocks |
| **Slide to unlock** | The slider: drag its handle to the end to unlock. It reads **Unlocking…** while Linkx checks your session |

Behind the box, the screen shows the moving Linkx background, or a still picture when **Enable background animations** is off in Settings ▸ Preferences (or the video cannot play).

### Nothing else while locked {#nothing-else-while-locked}

While the workspace is locked, nothing behind the locked screen can be seen, clicked, typed into or reached with the keyboard. Nothing else shows over it either:

- Notices, message boxes and questions, such as a question about closing a window or restoring your last workspace, wait behind the lock. Their time does not run, and they show when you unlock.
- The guided tour waits too, and goes on when you unlock.
- Presentation closes. Choose **Presentation** again after unlocking.
- Tooltips are hidden.

The only box that can show over the locked screen is **Sign out now?**, when you chose **Sign out** on the locked screen yourself.

> **Note:** The lock hides your work from someone passing by. It does not ask for a password: anyone at the computer can slide to unlock. Sign out when you leave the computer unattended.

### Unlocking

To unlock with the mouse or a touch screen:

1. Press on the round handle at the left of **Slide to unlock**.
2. Drag it to the right end of the track and let go there. If you let go before the end, the handle slides back.
3. Wait while the slider reads **Unlocking…**. A notice **Session unlocked** says "Your workspace is ready." (only when **Enable notifications** is on in Settings ▸ Preferences).

To unlock from the keyboard:

1. Press [[Tab]] until the handle is focused.
2. Press [[End]], or [[→]] repeatedly until the handle reaches the end. [[Home]] or [[←]] move it back.

[[Enter]] and [[Space]] do nothing on the handle, for the same reason a click does nothing.

> **Note:** A click or a tap never unlocks, so a stray one cannot open your workspace. Only a deliberate slide to the end does.

What waited while you were locked (notices, questions, the guided tour) shows once the locked screen has gone.

### When the unlock is refused {#unlock-failed}

If the Service refuses the unlock, for example because your session ended meanwhile, the locked screen says in red: "Unlock failed. Signing out for a fresh session." **Sign out** and the slider are greyed. About two seconds later Linkx signs you out, and a notice **Unlock failed** repeats the message. Sign in again; your last workspace is offered back if **Remember window layout** is on.

![The unlock was refused](images/lock-unlock-failed.png "The locked screen says why, then Linkx signs you out")

## Signing out

You can sign out in three places:

- **Sign out** at the foot of the launcher.
- **Log out** at the foot of the Settings window.
- **Sign out** on the locked screen.

All three work the same way. If nothing would be lost, you are signed out at once. Otherwise Linkx first asks **Sign out now?** and lists what would be lost.

To sign out:

1. Choose **Sign out** on the launcher.
2. If the dialog **Sign out now?** opens, read the list.
3. Choose **Stay** to go back and save your work, or **Sign out anyway** to sign out now.

When one of your analyses has a seat for unattended runs, the dialog offers instead:

- **Keep running and sign out**: the analysis goes on without you.
- **Stop it and sign out**: the analysis is stopped first.
- **Stay**: nothing changes.

[[Escape]], × and a click outside the dialog all mean **Stay**. On the locked screen, **Stay** takes you back to the locked screen.

![Sign out now? over the locked screen](images/lock-sign-out-confirm.png "Sign out on the locked screen asks first, with the same list")

### Signing out… {#signing-out-busy}

After **Stop it and sign out**, Linkx stops your running analyses before it signs you out. Meanwhile a box **Signing out…** says "Stopping your running analyses, then signing you out. This can take a few seconds." There is nothing to press; it closes by itself when you are signed out. In Tasks, the stopped analyses read "Stopped at sign-out."

### What the dialog may list {#dialog-list}

Each line has a form for one item and for several, for example "1 graph was drawn or changed here: those changes will be lost." and "3 graphs were drawn or changed here: those changes will be lost."

| Line | Meaning |
| --- | --- |
| "1 running analysis will be stopped." / "N running analyses will be stopped." | An analysis without a seat stops when you sign out |
| "1 running analysis keeps running (it has a seat)." | An analysis with a seat goes on |
| "1 finished background run keeps its session: its graph will be lost." / "N finished background runs keep their sessions: their graphs will be lost." | A finished background run was not saved; its graph goes with the session |
| "1 completed run is not saved as evidence: its graph will be lost." / "N completed runs are not saved as evidence: their graphs will be lost." | Save it as evidence first if you need it |
| "1 graph was drawn or changed here: those changes will be lost." / "N graphs were drawn or changed here: those changes will be lost." | Save it to My graphs or export it first. A graph opened from or saved to My graphs is not counted until it is changed again (see [My graphs](#my-graphs/warnings)) |
| "1 evidence graph was changed and not saved to evidence: those changes will be lost." / "N evidence graphs were changed and not saved to evidence: those changes will be lost." | Save it as a new version first |
| "1 STR alert has extracted results that were not sent: they will be lost." / "N STR alerts have extracted results that were not sent: they will be lost." | Send the feedback first (see [Reporting back](#alerts-feedback)), or extract the results again after signing in |
| "The Analyst note has a change that is not saved yet: it may be lost." | Wait a moment for the note to save |
| "The Analyst note is kept in this tab only: reloading, closing the tab or signing out loses it." | The Service keeps no note for your account here. Copy the text elsewhere first (see [Your analyst note](#analyst-note)) |
| "Configuration has changes that are not saved: they will be lost." | The Configuration window, its Domains tab or your own columns have unsaved changes. Save them first (see [Unsaved changes](#configuration/unsaved)) |
| "Your windows can be restored when you sign in again." | **Remember window layout** is on: your windows are offered back next time |

### What signing out does

- Your session ends, and your Source windows are closed with it.
- Analyses without a seat are stopped.
- What was kept for the analyst note, your evidence and your reports stays with the Service. A note kept in this tab only is lost.
- Your last workspace is kept in this browser, if **Remember window layout** is on, and offered back when you sign in again.
- Your other Linkx tabs in this browser are signed out too.

When you next sign in, a notice tells you how runs ended while you were away, for example **A run ended while you were away** or **3 runs ended while you were away**, with up to five runs named ("And N more" for the rest) and a **View tasks** button. It shows even when **Enable notifications** is off, because it is said only once.

## Reloading or closing the tab

Reloading the page or closing the browser tab is not the same as signing out. Your session stays, and a reload attaches your Source windows again with their work. If leaving would lose something, such as a running analysis or a changed graph, the browser asks first in its own words.

> **Warning:** An analysis without a seat stops about 2 minutes after your last Linkx page is gone. Reload quickly, or give it a seat, if it must go on.

### Several tabs, and signing in as yourself

Your Linkx tabs in one browser share one sign-in. A new tab takes it from the tabs already open, and signing out or signing in on one tab is followed by the others. Another browser has its own.

For your security, the page never saves your sign-in where its own scripts could read it. When you reload with no other Linkx tab open, Linkx gets your sign-in back from the Service, for up to 12 hours from when you signed in; meanwhile the screen reads **Preparing sign-in…**. After that, or in a browser that blocks this, a sign-in you made with your own account (not the default one) shows the sign-in page: sign in again, or continue with the default account. Your session and workspace are kept.

## Your sign-in and session {#sign-in-and-session}

### Renewing your sign-in {#renewing}

Linkx renews your sign-in by itself shortly before it runs out, and again when you come back to a tab after a long time. You see nothing while it works.

- **The default account** is renewed where it stands: your workspace and session stay.
- **Your own account** is renewed for up to 12 hours from when you signed in. When the Service refuses to renew it, a notice **Session expired** says "Your sign-in ended. Please sign in again." and the sign-in page shows.

### When the default account cannot sign in {#auto-login-failed}

In installations that open with the default account, Linkx signs in by itself. If it cannot (the Service cannot be reached, or refuses), the workspace still opens, and a notice **Not signed in** says "Linkx could not sign in to the Service. Windows that need the Service will not work until it does." Choose **Try again** on the notice to sign in again. The notice stays until the sign-in works or you close it; Linkx never puts the sign-in page in its place.

![Not signed in](images/auth-not-signed-in.png "The default account could not sign in: Try again")

### After signing out of your own account {#signed-out-page}

In installations with the default account, signing out of your own account shows the sign-in page with the note "You are signed out. Sign in with your own username and password, or continue with the default account." Sign in, or choose **Continue with the default account**. The sign-in page stays in this tab until you do either. See [Welcome to Linkx](#welcome).

### Single sign-on errors {#sso-errors}

When single sign-on does not work, the sign-in page says why in its red line:

| Message | What to do |
| --- | --- |
| "Single sign-on could not be checked. Sign in again." | The sign-in was not started from this tab, was already used, or took longer than 10 minutes. Start it again |
| "Single sign-on was refused. Sign in again." | The Service did not accept it. Start it again, or sign in with your username and password |
| "Single sign-on is not switched on in the Service yet." | Sign in with your username and password; ask your administrator |
| "Single sign-on failed. Try again, or sign in with your username and password." | Something else went wrong. Try again |

### When your session cannot start {#session-not-started}

Signing in starts your session with the Service. If it cannot start, a line over the central panel says "Your session could not be started. Refresh the page to try again." Reload the page. Choose × (**Close this notice**) to put the line away.

### Notices about your session {#session-notices}

| Notice | Message | What it means |
| --- | --- | --- |
| **Session expired** | "Your session expired. Please sign in again." | The Service no longer accepts your sign-in. You are signed out; sign in again |
| **Session expired** | "Your sign-in ended. Please sign in again." | Your own sign-in ran out or could not be renewed. Sign in again |
| **Sign-in required** | "Your sign-in could not be verified for this action." | One request was refused. You stay signed in; try the action again, or reload |
| **New session** | "The Service started a new session (…) in place of …: it was signed out." (or "it was idle too long", "it was unused for hours", "it was too old"), then what was kept, for example "Its configuration was kept. Not kept: Source windows, source connections, Neo4j connections, dataframes, runs, graphs, uploaded rules." | The Service did not go on with your earlier session. When it adds "Source windows opened before belong to the earlier session: close them and open new ones.", do that |
| **Not allowed** | "Your account does not have permission for this action." (or the Service's reason) | Your account cannot do this. Ask your administrator |
| **Slow down** | "Too many requests. Retry after N seconds." | Wait, then try again |
| **Upload too large** | "The request is larger than the server accepts." | Use a smaller file or fewer items |
| **Connection blocked** | "Connection rejected by security policy." (or the Service's reason) | A security rule refused the request. Ask your administrator |
| **STR Report Analysis** | "Analysis session … is ready." | An STR report analysis was routed to your session |
| **Service Notice** | "The Service sent a notice about this session." (or the Service's own words) | A notice about one of your Source windows' sessions; its source reads **Session** and the window's session number |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| The workspace locked while you were reading | No mouse, key or scroll activity in any Linkx tab for the lock time | Move the mouse now and then, or ask for longer times within your organisation's limits |
| A background tab locked although you were working | You worked in another browser, or the browser cannot pass activity between tabs | Work in one browser; unlock the tab |
| "This session was locked in another tab of this browser, or by the Service." | Another tab locked your session, or the Service locked it | Slide to unlock |
| A click on the locked screen does nothing | Unlocking needs a slide, by design | Drag the handle to the end of the track |
| The handle slides back | You let go before the end | Drag it all the way to the right |
| A notice or question appears just after unlocking | It came while the workspace was locked, and waited | Read it as usual |
| "Unlock failed. Signing out for a fresh session." | The Service refused the unlock, for example because the session ended meanwhile | Sign in again |
| "Signed out" after inactivity | The sign-out time passed while locked | Sign in again and restore your workspace |
| Work listed under **If you are signed out:** is gone | The sign-out after inactivity does not ask | Save work before you leave the computer |
| You cannot set a longer time in **Inactivity** | Your own times can only be shorter than the organisation's | Ask your administrator |
| "A run lost its seat" | Your analysis no longer has a seat for unattended runs | It goes on while you are here and stops about 2 minutes after you leave; ask for a seat again in Tasks |
| **Sign out now?** opens every time | Something would be lost, as listed | Save the work listed, or choose **Sign out anyway** |
| **Signing out…** stays a while | Your running analyses are being stopped first | Wait; it closes by itself |
| "Not signed in" with **Try again** | The default account could not sign in to the Service | Choose **Try again**; if it persists, ask your administrator |
| "Session expired" | Your sign-in ended or could not be renewed | Sign in again |
| "Your session could not be started. Refresh the page to try again." | The Service could not start your session | Reload the page; if it persists, ask your administrator |

## Related

- [Your preferences](#preferences)
- [Windows and tabs](#windows)
- [Presentation](#presentation)
- [Tasks](#tasks)
- [Your analyst note](#analyst-note)
- [Welcome to Linkx](#welcome)
