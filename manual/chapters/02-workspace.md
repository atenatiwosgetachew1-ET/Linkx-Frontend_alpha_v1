---
id: workspace
title: The workspace
part: General
order: 2
summary: A tour of the launcher, the central panel and its system panel, the right panel, notices and the footer.
windows: right/overview
---

The workspace is the screen you see after signing in. Everything in Linkx happens in it: windows open over its centre, the launcher on the left opens them, and the right panel follows the window in front. This chapter describes each area. Windows themselves are covered in [Windows and tabs](#windows).

## Who can use it

Every account has a workspace. Its contents follow your access: the launcher offers only the windows your account may open, the quick analysis panel offers analyses only to an account that can run them, the system panel shows the sections and cards your access allows, and a view-only account has no analyst note.

## The launcher

The launcher is the dark bar on the left. It shows icons only; point at an icon to see its name, or open the launcher out to see all the names.

![The launcher, opened out](images/workspace-launcher.png "The launcher opened out: windows at the top, the window list, analyst note, Dock and Sign out at the foot")

To open a window from the launcher:

1. Point at an icon to see its name, or choose the Linkx logo at the top to open the launcher out (**Expand launcher**). Opened out, the logo reads **Linkx** · **Web analyzer**; choose it again to close the launcher (**Collapse launcher**).
2. Choose the window. It opens over the central panel and comes to the front.
3. The launcher closes back to icons by itself when you choose an item or click elsewhere.

### The launcher's buttons

| Button | Opens | Shown when your account… |
| --- | --- | --- |
| **Source** | A Source window, to connect a source and run an analysis. While Linkx opens its session, the button is greyed out and its tooltip reads **Opening a Source window…** | may create Source windows and can finish at least one kind of source (batch or real-time) |
| **Graph** | A new, empty Graph window | may create graphs |
| **Chart** | A Chart window, showing a graph's data as charts | is not view-only |
| **Table** | A Table window, showing a graph's data as rows | is not view-only |
| **Reports** | The Reports window: evidence, reports and STR alerts | may create graphs or read reports |
| **Tasks** | The Tasks window: the analyses you ran | is not view-only |
| **Libraries** | The Libraries window: rule sets, rendering and defaults | always |
| **Configuration** | The Configuration window | may read the configuration and is not view-only |
| **Settings** | The Settings window: profile, preferences and administration | always |

At the foot of the launcher, under a thin line, are the buttons that do not open a window:

| Button | What it does | Shown |
| --- | --- | --- |
| **Windows** | Opens the window list, with the number of open windows | With floating windows, when at least one is open |
| **Notifications** (bell) | Opens the list of the notices and messages shown in this tab. A dot, and the number when the launcher is expanded, says how many came since you last looked. See [The notification list](#notification-list) | Always |
| **Analyst note** | Opens or closes your private note. See [Your analyst note](#analyst-note) | For every account except view-only |
| **Dock** or **Float** | Switches between docked tabs and floating windows | Always |
| **Presentation** | Shows open Graph, Chart, and Table windows in a full-screen grid. See [Presentation](#presentation) | Always |
| **Sign out** | Ends your session, after asking if something would be lost | Always |

On a short screen the launcher closes up its spacing, so every button stays in view.

### Badges

Two launcher buttons can carry a number:

- **Tasks** shows how many of your analyses are running. It stays while they run.
- **Reports** shows how many new reports and STR alerts arrived since you last looked. It clears when the Reports window comes to the front.

![A view-only account's launcher](images/workspace-launcher-viewer.png "A view-only account sees fewer buttons, and no analyst note")

> **Note:** A view-only account sees **Reports**, **Libraries** and **Settings** only. In Reports it reads System reports and Service evidence. It can still open a report's graph, with its Table and Chart windows, from Reports. See [Windows and tabs](#windows).

## Above the central panel {#canvas}

### Your name {#your-name}

Your name shows at the top left of the centre, after the first letter of it in a circle: your display name, else your user name. It tells you which account is signed in, which matters on a shared computer.

### The notice line {#notice-line}

A short line under your name can say why something could not start:

| Text | When | What to do |
| --- | --- | --- |
| *Session is not ready yet.* | You chose **Source** before the workspace finished connecting to the Service | Wait a moment and choose **Source** again |
| *Your session could not be started. Refresh the page to try again.* | The workspace could not start its session with the Service | Reload the page |
| *Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again.*, the Service's reason, or *Source window could not be initialized.* | A Source window could not be opened | Reload the page and try again; if it persists, ask your administrator |

Choose × (**Close this notice**) to close the line. It also goes when you next choose a launcher button.

### The external access banner {#external-access-banner requires=users:manage,config:write}

An account that manages users or may change the configuration sees a banner at the top of the centre while external access to the Service is switched off. It is there so that an emergency switch is not forgotten once the incident is over.

| Banner | What it says |
| --- | --- |
| **External access is off** | Since when and by whom, the reason given, then: *Turn it back on in Configuration ▸ System.* for an account that holds both `users:manage` and `config:write`; otherwise *Service accounts and external parties are refused.* |
| **External access could not be checked** | Linkx could not read the state twice in a row. It gives the Service's reason when there is one, then *Last tried at* the time*; it is tried again every minute.* The state read before is not shown, as it may be out of date |

Linkx reads the state when you sign in and every minute after that. The banner goes by itself once access is on again, or once a read succeeds and access is on. See [Configuration](#configuration).

### The background {#background}

Behind the panels, a network picture moves slowly. It stands still while a Graph window is in front, while you present, while your browser tab is hidden, and when your computer asks for reduced motion. Turn its movement off in [Preferences](#preferences).

## The central panel

The central panel has two pages, one above the other.

- **The quick analysis panel** (first page) starts a short analysis from one file or the last hour of a source, without opening a Source window. See [Quick analysis](#quick-analysis). An account that cannot run analyses sees no inputs there, only the line *Your account cannot run analyses, so the quick analysis is not offered here.* and the **Tasks** and **Reports** shortcuts its account may use.
- **The system panel** (second page) shows your work, the session and, for your access, the team and the Service.

To move between the pages, do either of the following:

- Choose one of the two dots at the right edge of the central panel (**Quick Analysis Panel** or **System Panel**).
- Choose the round arrow button in the middle of the footer (**Scroll to system panel**, or **Scroll to quick panel** on the way back).
- Scroll the central panel up or down.

While a window, or the dock, is open over the workspace, the central panel is hidden. It comes back as it was, with anything you had typed or chosen and any quick analysis still going, once every window is closed or minimized.

## The system panel {#system-panel}

![The system panel](images/workspace-system-panel.png "The system panel as an administrator sees it: four sections, Online, Administrator view")

The system panel sums up what your windows hold, as cards you can read at a glance. It is arranged in sections, shown as tabs. Which sections and cards you see depends on your access, and the label at the right of the tab bar says which view you have: **Analyst view**, **Supervisor view** (an account that may read all tasks or all alerts) or **Administrator view** (an account that manages users).

| Section | Its note | Shown to | Cards |
| --- | --- | --- | --- |
| **Your work** | *Your own analyses and the STR alerts assigned to you.* | Everyone | **Analysis sessions** and **Unattended runs** (only for an account that can start an analysis), **Your tasks**, **Your STR alerts** (when STR alerts are in use) |
| **Session and this computer** | *The analysis session’s set-up and how graphs are drawn here.* | Everyone | **Session**, **Graph drawing** |
| **Team** | *Everyone’s analyses and alerts, as loaded in the Tasks and Reports windows.* | Accounts that may read all tasks or all alerts | **Team tasks** (may read all tasks), **Team STR alerts** (may read all alerts, when STR alerts are in use) |
| **Administration** | *Read from the Service when this page is shown.* | Accounts that manage users | **Users**, **xVigilance feed** |

An administrator sees the **Team** section only if the account may also read all tasks or all alerts. See [Following your team's work](#team-work).

### The cards

| Card | What it shows |
| --- | --- |
| **Analysis sessions** | How many of your 3 analysis sessions are in use, and by what: **Source windows**, **Background streams**, **Quick and alert runs**, **Kept for graphs** |
| **Your tasks** | Your analyses running now; **Finished today**, **Stopped or failed today**, **Suspicious results**; a chart of the last 7 days (*Your tasks ended, last 7 days*, *None in these days* when there were none); the latest task (*Latest:* its title and state), or *No tasks yet.*; **Open Tasks**, which opens Tasks at that task |
| **Your STR alerts** | Alerts assigned to you that await analysis; **Data arriving**, **Feedback to send**, **Feedback failed**, **Assigned to you**; **Open Reports** if your account may open Reports. *Sample alerts: not from the Service.* when the alerts shown are samples |
| **Unattended runs** | Seats free for batch runs that go on after you sign out (*A seat keeps one batch run going after you sign out.*), and **Your run**, if you have one (else **None**). Instead of a count it can say *Not offered to you*, *Not offered by the Service*, *Could not be read* or *Not read yet* |
| **Session** | **Connected** or **Offline** to the Service (*no session yet* while the session is starting); the **Domain** and **Rule** analyses run with (*Not set* when no rule is chosen); **Domains available** (*Not read yet* until the list is read) and **Domains turned off**, if any; **Open Configuration** if the launcher offers you Configuration |
| **Graph drawing** | **GPU** or **Standard** drawing on this computer; **Nodes at once**; the **GPU benchmark** result (**Measured**, **Not suitable** or **Not run yet**) with its chart of frames per second by nodes, dashed at the least usable rate; **Open windows**; **Open Libraries**. Until the benchmark has run: *Run the GPU benchmark in Libraries to see how this computer draws.* |
| **Team tasks** | The same figures as **Your tasks**, for everyone (*No team tasks yet.* when there are none). Shown once **All tasks** has been opened in the Tasks window |
| **Team STR alerts** | Everyone's alerts, including **Not assigned**. Shown once **All alerts** has been opened in the Reports window |
| **Users** | Accounts in total, **Active** and **Turned off**, with the share active; **Open Settings**, which opens Settings at **Users** |
| **xVigilance feed** | The feed's state (**Paused**, **Running** or the state the Service gives), **Graphs analysed**, **Last window end**, **Last run** and **Failed of recent runs**, with a chart of the recent runs' times (*No runs yet* before the first); **Open Settings**, which opens Settings at **Linkx Vigilance** |

A card's button opens only a window the launcher offers you: without Tasks in your launcher there is no **Open Tasks**, and so on.

While **Users** and **xVigilance feed** are being read, they say **Reading…**. If the Service refuses the read, the card says **Refused**, with the Service's reason under it. If the Service does not answer, or its answer cannot be read, it says **Could not be read**.

### Reading and refreshing it

- A card that needs attention is coloured and tagged **Attention** (a warning) or **Check** (something failed, or the connection is lost). The number on a section's tab counts those cards; point at it to read *need attention*.
- **Online** or **Offline** at the right of the tab bar says whether the workspace is connected to the Service.
- **Service figures as of** gives the time of the last read from the Service that succeeded. The Service's figures are read when you turn to the page and when you choose **Refresh system panel** (the circular arrow at the top right). If every read fails, the time does not move, so an old time tells you the figures may be out of date. Your own figures update by themselves.
- When a section has more cards than fit, use the **Earlier cards** and **Later cards** arrows, or scroll sideways. A greyed arrow says why: *All cards are in view*, *These are the first cards* or *These are the last cards*.
- Scrolling sideways on past the last card turns to the next section; past the first card, to the section before, which opens at its last cards.
- The arrow keys, [[Home]] and [[End]] move between the section tabs from the keyboard.
- Point at a part of a chart, or move to it with [[Tab]], to read its figures.

> **Note:** The figures on the task and STR alert cards are counted from what the workspace has loaded: the newest 50 tasks and the newest 50 alerts. When the Service holds more, the card says so: *Counted from the latest 50 of 312 tasks.*

> **Note:** The task charts show the Service's count of tasks ended each day, so every task of the week is counted. If the Service's counts cannot be read, the chart counts the tasks the workspace holds and says so under it: *The Service’s day counts could not be read: these are counted from the tasks the app holds.* When the workspace holds its full 50 tasks and all of them ended within these days, so that earlier ones may be missing, it adds: *The app holds its last 50 tasks: earlier ones in these days are not counted.*

## The right panel

The right panel follows the window in front. It is active only while a **Source**, **Graph**, **Chart** or **Table** window is open; otherwise it is greyed out and shows **Analysis Panel Inactive**: *Open a Source, Graph, Chart or Table window to use this panel.*

![The right panel's Overview](images/workspace-right-overview.png "Overview with a Graph window in front: figures, session, graph, co-analyst and activity")

### Its tabs

The tabs run along the top of the panel as icons; only the tab you are on shows its name. Point at an icon to read its tooltip.

| Tab | Tooltip | Available when | What it shows |
| --- | --- | --- | --- |
| **Overview** | Session Overview | Any Source, Graph, Chart or Table window is open | The session at a glance (below) |
| **Assistant** | Co-Analyst | A Graph, Chart or Table window is in front | The co-analyst. See [The co-analyst](#co-analyst) |
| **Info** | Graph info | A Graph, Chart or Table window is in front | Details of the graph and what you selected. See [The Graph window](#graph) |
| **Filter** | Filter nodes | A Graph, Chart or Table window is in front | Filters for the graph's nodes |
| **Settings** | Analysis settings | A Graph, Chart or Table window is in front | The graph's analysis settings |

A tab that cannot be used is greyed out, and its tooltip says why:

- *(open a Source, Graph, Chart or Table window)* while the whole panel is inactive, for example *Session Overview (open a Source, Graph, Chart or Table window)*;
- *(select a Graph, Chart or Table window)* while such a window is open but another window is in front.

When any window other than a Graph, Chart or Table window comes to the front (a Source window, Reports, Tasks, Settings and the others), the panel goes back to **Overview**. Otherwise it stays on the tab you chose: opening a window does not change it, and a restored workspace brings it back. A window can also turn the panel to **Info** itself, for example when you go to a graph alert's entities; a folded panel then opens.

### The Overview tab

| Part | What it shows |
| --- | --- |
| Header | The window in front (or *No window selected*), and **Connected** or **Offline** |
| **Windows**, **Sessions**, **Tasks** | Open windows; analysis sessions in use out of 3; your own running tasks |
| **Session** | **Signed in as**, the **Domain**, and how many Source windows (of 3) and Graph, Chart and Table windows (of 5) are open. Starts folded |
| **Graph** | Only while a Graph window is in front, or a Chart or Table window that follows a graph: **Window**; **Data**, which reads **Loading**, **Not loaded**, **Empty**, **Incomplete** or **Ready**; **Nodes shown** and **Edges shown**, as shown of all; **Search**, the keyword searched for, or **None** |
| **Co-analyst** | The graph's **Graph Alerts**: a summary (*No graph selected*, *No graph loaded*, *Not scanned yet*, or what the alert rules found), how many are high and medium, and a hint for what to ask. A **Suspicious** mark at the block's title when the alert rules flagged something (*The graph's alert rules flagged something here*). **Open co-analyst** starts the co-analyst with a question about the alerts, ready for you to send |
| **Activity** | Your last 3 analyses: each with its title, where it was started and since or when it ended, and its state (point at an ended one's state to read how it ended); how many more are in Tasks (*2 more in Tasks.*). Before your first analysis: *No analysis has run yet.* |

**Open co-analyst** is greyed out while no Graph, Chart or Table window is in front; its tooltip says *Bring a Graph, Chart or Table window to the front.*

Each block folds: choose its title, or its arrow (*Collapse Session*, *Expand Session* and so on). A value too long for its line is cut short; point at it, or move to it with [[Tab]], to read all of it.

### Folding the panel

To make more room for windows, choose **Collapse right panel** (the arrow at the right of the tabs). The panel shrinks to a narrow rail:

- **Expand right panel**, the arrow at the top of the rail, opens the panel again on the tab you were on. It always works.
- Below it, the tab icons: choose an icon that is not greyed out to open the panel on that tab. A greyed icon says why, as the tabs do.

The panel opens again in full when you reload the page.

![The folded right panel](images/workspace-right-rail.png "Folded: Expand right panel at the top, then the tab icons")

## Notices

Linkx tells you what happens in short notices at the bottom right: a finished analysis, a warning, an error. Each notice has an icon for its kind (done, warning, error or information), a title, a message and where it came from (for example **WORKSPACE** or **AUTH**). Some carry a button, such as **View task** or **Open in Reports**; choosing it closes the notice and does what it says.

- Up to 5 notices are shown at once; a sixth pushes the oldest out.
- Routine notices (done, information) stay about 4 seconds, warnings and errors about 8. Some stay longer, as a finished quick analysis does. A thin bar shows the time left.
- Pointing at a notice, or moving the focus to it, pauses its countdown; it goes on when you move away.
- Choose × (**Dismiss notification**) to close one at once.
- Routine notices can be turned off in Settings ▸ Preferences ▸ **Enable notifications**. Warnings and errors always show. See [Preferences](#preferences).
- While the workspace is locked, notices are held: none shows and their time stops. They come back, with the time they had left, once you unlock.

### The notification list {#notification-list}

A notice that went before you could read it is still in the notification list. Choose the bell (**Notifications**) at the foot of the launcher to open it beside the launcher.

![The notification list](images/notifications-list.png "Newest first: the title, the message, then the kind, where it came from and the time")

- It lists the notices, and the messages you confirmed with **OK**, newest first: the title, the message, then the kind (**Done**, **Information**, **Warning** or **Error**), where it came from and the time. A coloured dot shows the kind.
- The bell shows a dot when something new has come since you last opened the list; with the launcher expanded, it shows the number. Opening the list counts them as seen. The ones that were new stay shaded while the list is open.
- Point at an entry and choose × (**Remove from the list**) to take it out, or choose **Clear all** to empty the list.
- [[Esc]], or a click outside the list, closes it.
- It keeps the last 50. The list is kept in this tab only, in its memory and never in browser storage: closing or reloading the tab, signing out, or another account signing in empties it. The lock screen closes it.
- Buttons on a notice, such as **View task**, are not in the list: look where it happened, such as the task in **Tasks** or the alert in **Reports**.
- A routine notice turned off in Preferences is not shown, so it is not in the list either.

Questions that need an answer, such as "Close all 2 windows?", open as a dialog in the middle of the screen instead:

- A question has two buttons, for example **Continue** and **Cancel**. [[Esc]], × (**Cancel**) or a click outside it cancel. [[Enter]] presses the button that has the focus; with the focus on neither, it answers yes.
- A message has **OK**; [[Enter]], [[Esc]], × (**Close message**) or a click outside it close it.

Dialogs, too, wait while the workspace is locked.

## The footer

The footer at the bottom of the central panel carries the logos of the National Bank of Ethiopia, INSA (which developed Linkx), the Central Transaction Monitoring System (CTMS) that Linkx is part of, and Linkx itself (point at a logo to read its name); then the copyright line, the version of Linkx, and four links:

| Link | Opens |
| --- | --- |
| **Privacy Policy** | How Linkx handles your information: what is kept about you, what stays in your browser, what the Service keeps, and who can see it |
| **Terms of Service** | The rules for using Linkx: who may use it, proper use, your account and workstation, what is recorded |
| **Contact Us** | Whom to ask, and for what: account and access, technical support, security, privacy |
| **Help** | This manual, inside the workspace |

![The Privacy Policy](images/workspace-privacy.png "A footer document; parts marked To be completed are filled in by your organisation")

Each document opens in a popup over the central panel, with the date it was last changed under its title (for example *Last updated 1 December 2026*). Close it with **Close**, ×, [[Escape]] or a click outside it.

Until your organisation has confirmed them, the documents say so at their top: *Draft for review: your organisation’s compliance or legal team confirms it before it is final.* (the Privacy Policy and the Terms of Service) or *Contacts to be completed: the teams, addresses and hours below are filled in by your organisation.* (Contact Us). Parts marked **To be completed** are for your organisation to fill in, such as its name and contact details.

### What’s new

The version in the footer (for example **Linkx v1.0.0**) opens **What’s new**, the announcement of what changed in this version; point at it to read a one-line summary. After an update it also opens by itself, once. See [What’s new](#welcome/whats-new).

### Help

**Help** opens this manual over the central panel, showing only the chapters and sections for what your account can use. You can search it, pin topics, jump to a section, read on from topic to topic, download it as a PDF and start the guided tour from it. To get help for a window, choose **Help** (?) in its title bar, or on the tab bar when windows are docked. [Using Help](#about-this-manual/using-help) explains it all.

## Limits

| Limit | Value |
| --- | --- |
| Analysis sessions (Source windows, background streams, quick and alert runs, finished runs kept for their graphs) | 3 at a time |
| Source windows | 3 at a time |
| Graph, Chart and Table windows together | 5 at a time |
| Notices on screen | 5 |
| Help pins | 50 |
| Notification list | the last 50, in this tab only |
| Recent analyses in the Overview tab | 3 |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| A launcher button described here is missing | Your account does not include that window | Check Settings ▸ **Profile**; ask your administrator |
| "Session is not ready yet." under your name after choosing **Source** | The workspace has not finished connecting to the Service | Wait a moment and try again |
| "Your session could not be started. Refresh the page to try again." | The workspace could not start its session with the Service | Reload the page; if it persists, ask your administrator |
| The quick analysis panel shows only "Your account cannot run analyses, so the quick analysis is not offered here." | Your account may not run analyses | Ask your administrator if you need to |
| A card has no **Open Tasks**, **Open Reports** or **Open Configuration** button | The launcher does not offer you that window | Nothing to do: the card's figures are still yours to read |
| "Analysis session limit reached" | All 3 analysis sessions are in use | Wait for a task to finish, stop or release one in Tasks, or close a Source window |
| The right panel shows **Analysis Panel Inactive** | No Source, Graph, Chart or Table window is open | Open one of them |
| **Assistant**, **Info**, **Filter** and **Settings** are greyed out | A Source or another window is in front | Bring a Graph, Chart or Table window to the front |
| The right panel is folded and its icons are greyed out | No window it can follow is open | Choose **Expand right panel** at the top of the rail, or open a Source, Graph, Chart or Table window |
| **Team tasks** shows **Not loaded** | The team's tasks have not been read yet | Open Tasks and choose **All tasks** |
| **Team STR alerts** shows **Not loaded** | The team's alerts have not been read yet | Open Reports and choose **All alerts** |
| **Users** or **xVigilance feed** shows **Could not be read** | The Service did not answer, or its answer could not be read | Choose **Refresh system panel**; if it persists, check the Service |
| **Users** or **xVigilance feed** shows **Refused** | The Service refused the read; its reason is under the figure | Ask an administrator to check the account's privileges |
| **Service figures as of** shows an old time | The Service's figures could not be read since then | Choose **Refresh system panel**; check **Online** or **Offline** |
| A task chart says "The Service’s day counts could not be read: these are counted from the tasks the app holds." | The Service's daily counts could not be read | The chart still shows what the workspace holds; refresh later |
| **External access could not be checked** | Two reads of the state failed in a row | Linkx tries again every minute; check the connection to the Service |
| **External access is off** | External access to the Service was switched off | Turn it back on in Configuration ▸ System once the reason has passed, or ask an administrator who may |
| A notice went before you could read it | Notices stay a few seconds | Choose the bell (**Notifications**) at the foot of the launcher; it lists the last 50 shown in this tab |
| The notification list is empty after a reload | It is kept in the tab's memory only, never in browser storage | Look where it happened (Tasks, Reports) |
| **Offline** in the system panel or the Overview | The connection to the Service was lost | Wait for it to reconnect; reload the page if it does not |
| "Linkx ran into a problem." with a **Reload** button | The app met an error it could not recover from | Choose **Reload**. You stay signed in; work that was not saved in a window is lost |

## Related

- [Welcome to Linkx](#welcome)
- [Windows and tabs](#windows)
- [Keyboard shortcuts](#shortcuts)
- [Quick analysis](#quick-analysis)
- [The co-analyst](#co-analyst)
- [Tasks](#tasks)
- [Following your team's work](#team-work)
- [Presentation](#presentation)
- [Using Help](#about-this-manual/using-help)
