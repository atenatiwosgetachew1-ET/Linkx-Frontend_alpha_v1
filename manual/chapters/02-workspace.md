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

Every account has a workspace. Its contents follow your access: the launcher offers only the windows your account may open, the system panel shows the sections your access allows, and a view-only account has no analyst note.

## The launcher

The launcher is the dark bar on the left. It shows icons only; point at an icon to see its name, or open the launcher out to see all the names.

![The launcher, opened out](images/workspace-launcher.png "The launcher opened out: windows at the top, the window list, analyst note, Dock and Sign out at the foot")

To open a window from the launcher:

1. Point at an icon to see its name, or choose the Linkx logo at the top to open the launcher out (**Expand launcher**).
2. Choose the window. It opens over the central panel and comes to the front.
3. The launcher closes back to icons by itself when you choose an item or click elsewhere.

### The launcher's buttons

| Button | Opens | Shown when your account… |
| --- | --- | --- |
| **Source** | A Source window, to connect a source and run an analysis | may create Source windows and can finish at least one kind of source (batch or real-time) |
| **Graph** | A new, empty Graph window | may create graphs |
| **Chart** | A Chart window, showing a graph's data as charts | is not view-only |
| **Table** | A Table window, showing a graph's data as rows | is not view-only |
| **Reports** | The Reports window: evidence, reports and STR alerts | may create graphs or read reports |
| **Tasks** | The Tasks window: the analyses you ran | is not view-only |
| **Libraries** | The Libraries window: rule sets, rendering and defaults | always |
| **Configuration** | The Configuration window | may read the configuration and is not view-only |
| **Settings** | The Settings window: profile, preferences and administration | always |

At the foot of the launcher:

| Button | What it does | Shown |
| --- | --- | --- |
| **Windows** | Opens the window list, with the number of open windows | With floating windows, when at least one is open |
| **Analyst note** | Opens or closes your private note. See [Your analyst note](#analyst-note) | For every account except view-only |
| **Dock** or **Float** | Switches between docked tabs and floating windows | Always |
| **Presentation** | Shows open Graph, Chart, and Table windows in a full-screen grid | Always |
| **Sign out** | Ends your session, after asking if something would be lost | Always |

### Badges

Two launcher buttons can carry a number:

- **Tasks** shows how many of your analyses are running. It stays while they run.
- **Reports** shows how many new reports and STR alerts arrived since you last looked. It clears when the Reports window comes to the front.

![A view-only account's launcher](images/workspace-launcher-viewer.png "A view-only account sees fewer buttons, and no analyst note")

> **Note:** A view-only account sees **Reports**, **Libraries** and **Settings** only. In Reports it reads System reports and Service evidence. It can still open a report's graph, with its Table and Chart windows, from Reports. See [Windows and tabs](#windows).

## The central panel

The central panel has two pages, one above the other.

- **The quick analysis panel** (first page) starts a short analysis from one file or the last hour of a source, without opening a Source window. See [Quick analysis](#quick-analysis).
- **The system panel** (second page) shows your work, the session and, for your access, the team and the Service.

To move between the pages, do either of the following:

- Choose one of the two dots at the right edge of the central panel (**Quick Analysis Panel** or **System Panel**).
- Choose the round arrow button in the middle of the footer (**Scroll to system panel**, or **Scroll to quick panel** on the way back).

While a window, or the dock, is open over the workspace, the central panel is hidden. It comes back as it was, with anything you had typed or chosen and any quick analysis still going, once every window is closed or minimized.

## The system panel

![The system panel](images/workspace-system-panel.png "The system panel as an administrator sees it: four sections, Online, Administrator view")

The system panel sums up what your windows hold, as cards you can read at a glance. It is arranged in sections, shown as tabs. Which sections you see depends on your access, and the label at the right of the tab bar says which view you have: **Analyst view**, **Supervisor view** or **Administrator view**.

| Section | Shown to | Cards |
| --- | --- | --- |
| **Your work** | Everyone | **Analysis sessions**, **Your tasks**, **Your STR alerts** (when STR alerts are in use), **Unattended runs** |
| **Session and this computer** | Everyone | **Session**, **Graph drawing** |
| **Team** | Accounts that may read all tasks or all alerts | **Team tasks**, **Team STR alerts** |
| **Administration** | Accounts that manage users | **Users**, **xVigilance feed** |

### The cards

| Card | What it shows |
| --- | --- |
| **Analysis sessions** | How many of your 3 analysis sessions are in use, and by what: **Source windows**, **Background streams**, **Quick and alert runs**, **Kept for graphs** |
| **Your tasks** | Your analyses running now; **Finished today**, **Stopped or failed today**, **Suspicious results**; a chart of the last 7 days; the latest task; **Open Tasks** |
| **Your STR alerts** | Alerts assigned to you that await analysis; **Data arriving**, **Feedback to send**, **Feedback failed**, **Assigned to you**; **Open Reports** |
| **Unattended runs** | Seats free for runs that go on after you sign out, and **Your run**, if you have one |
| **Session** | **Connected** or **Offline** to the Service; the **Domain** and **Rule** analyses run with; **Domains available**; **Open Configuration** if you may read it |
| **Graph drawing** | **GPU** or **Standard** drawing on this computer; **Nodes at once**; the **GPU benchmark** result; **Open windows**; **Open Libraries** |
| **Team tasks** | The same figures as **Your tasks**, for everyone. Shown once **All tasks** has been opened in the Tasks window |
| **Team STR alerts** | Everyone's alerts, including **Not assigned**. Shown once **All alerts** has been opened in the Reports window |
| **Users** | Accounts in total, **Active** and **Turned off**; **Open Settings** |
| **xVigilance feed** | The feed's state, **Graphs analysed**, **Last window end**, **Last run** and **Failed of recent runs**; **Open Settings** |

### Reading and refreshing it

- A card that needs attention is coloured, and the number on a section's tab counts those cards.
- **Online** or **Offline** at the right of the tab bar says whether the workspace is connected to the Service.
- **Service figures as of** gives the time the Service's figures were read. They are read when you turn to the page and when you choose **Refresh system panel** (the circular arrow at the top right). Your own figures update by themselves.
- When a section has more cards than fit, use the **Earlier cards** and **Later cards** arrows, or scroll sideways.
- The arrow keys, [[Home]] and [[End]] move between the section tabs from the keyboard.

> **Note:** The figures on the task and STR alert cards are counted from what the workspace has loaded: the newest 50 tasks and the newest 50 alerts. When the Service holds more, the card says so: *Counted from the latest 50 of 312 tasks.*

> **Note:** The task charts show the Service's count of tasks ended each day, so every task of the week is counted. If the Service cannot be reached, they count the last 50 tasks the workspace holds and say so: "The app holds its last 50 tasks: earlier ones in these days are not counted."

## The right panel

The right panel follows the window in front. It is active only while a **Source**, **Graph**, **Chart** or **Table** window is open; otherwise it shows **Analysis Panel Inactive**.

![The right panel's Overview](images/workspace-right-overview.png "Overview with a Graph window in front: figures, session, graph, co-analyst and activity")

### Its tabs

| Tab | Tooltip | Available when | What it shows |
| --- | --- | --- | --- |
| **Overview** | Session Overview | Any Source, Graph, Chart or Table window is open | The session at a glance (below) |
| **Assistant** | Co-Analyst | A Graph, Chart or Table window is in front | The co-analyst. See [The co-analyst](#co-analyst) |
| **Info** | Graph info | A Graph, Chart or Table window is in front | Details of the graph and what you selected. See [The Graph window](#graph) |
| **Filter** | Filter nodes | A Graph, Chart or Table window is in front | Filters for the graph's nodes |
| **Settings** | Analysis settings | A Graph, Chart or Table window is in front | The graph's analysis settings |

A tab that cannot be used is greyed out, and its tooltip says why, for example "(select a Graph, Chart or Table window)". When you bring a Source window to the front, the panel goes back to **Overview**. Otherwise it stays on the tab you chose: opening a window does not change it, and a restored workspace brings it back.

### The Overview tab

| Part | What it shows |
| --- | --- |
| Header | The window in front, and **Connected** or **Offline** |
| **Windows**, **Sessions**, **Tasks** | Open windows; analysis sessions in use out of 3; your running tasks |
| **Session** | **Signed in as**, the **Domain**, and how many Source windows (of 3) and Graph, Chart and Table windows (of 5) are open. Starts folded: choose it to open it |
| **Graph** | For the graph in front (or the one a Chart or Table window follows): **Window**, **Data**, **Nodes shown**, **Edges shown**, **Search** |
| **Co-analyst** | The graph's alerts, if any, and **Open co-analyst**, which starts the co-analyst with a question about them |
| **Activity** | Your last 3 analyses with their state; how many more are in Tasks |

### Folding the panel

To make more room for windows, choose **Collapse right panel** (the arrow at the right of the tabs). The panel shrinks to a narrow rail of tab icons. Choose any icon on the rail to open the panel again on that tab.

## Notices

Linkx tells you what happens in short notices at the bottom right: a finished analysis, a warning, an error. Each notice has a title, a message and where it came from (for example **WORKSPACE** or **AUTH**). Some carry a button, such as **View task** or **Open in Reports**.

- Up to 5 notices are shown at once; a sixth pushes the oldest out.
- Routine notices stay about 4 seconds, warnings and errors about 8. Some stay longer.
- Pointing at a notice pauses its countdown.
- Choose × (**Dismiss notification**) to close one at once.

Questions that need an answer, such as "Close all 2 windows?", open as a dialog in the middle of the screen instead.

## The footer

The footer at the bottom of the central panel carries the logos of the National Bank of Ethiopia, INSA (which developed Linkx), the Central Transaction Monitoring System (CTMS) that Linkx is part of, and Linkx itself; then the copyright line and four links:

| Link | Opens |
| --- | --- |
| **Privacy Policy** | How Linkx handles your information: what is kept about you, what stays in your browser, what the Service keeps, and who can see it |
| **Terms of Service** | The rules for using Linkx: who may use it, proper use, your account and workstation, what is recorded |
| **Contact Us** | Whom to ask, and for what: account and access, technical support, security, privacy |
| **Help** | This manual, inside the workspace |

![The Privacy Policy](images/workspace-privacy.png "A footer document; parts marked To be completed are filled in by your organisation")

Each document opens in a popup over the central panel. Close it with **Close**, ×, [[Escape]] or a click outside it. Parts marked **To be completed** are for your organisation to fill in, such as its name and contact details.

### What’s new

After an announced update, **What’s new** opens on your first workspace visit for that version in this browser. If Linkx offers to restore your workspace or starts the guided tour, the announcement waits. Point to the version number in the footer to read a short summary. Click the version to reopen the full announcement.

![What’s new](images/workspace-whats-new.png "The release announcement in the central workspace")

### Help

![Help](images/workspace-help.png "Help: topics by part on the left, the chapter on the right")

Help shows only the chapters and sections for what your account can use, so a colleague with other access sees a different list. A mention of a chapter you cannot read shows as plain text, not a link.

To find a topic in Help:

1. Choose **Help** in the footer.
2. Type a word in **Search the help**. The list keeps only the chapters that contain every word you typed.
3. Choose a chapter in the list. It opens on the right; links in it open other chapters in the same popup. To go straight to part of a chapter, choose the arrow at the right end of its name (**Show its sections**), then a section.
4. Choose **Close** when you are done. **Take the tour**, after it, closes Help and starts the [guided tour](#welcome).

To keep a topic at the top of the list, point to it and choose its pin (**Pin this topic to the top**). Pinned topics show under **Pinned**; choose the pin again to unpin. Help remembers your pins in this browser, for your account.

To get help for a window, choose **Help** (?) in its title bar, or on the tab bar when windows are docked. Help then opens over your windows, which stay as they are. See [Windows and tabs](#windows).

**Download manual** saves the chapters Help shows you as a PDF, with their pictures, prepared for you: every page carries your name and the date, under a CONFIDENTIAL watermark. It is for your own use; do not pass it outside your organisation.

To read on to the next topic, just keep scrolling. At the end of a topic, a bar appears, saying **End of this topic. Keep scrolling for** and the next topic's name. Scrolling on fills it; when it is full, the next topic opens at its top. A fast scroll stops at the end for a moment first, so you never skip past a topic by accident. If you stop, the bar drains back.

Scrolling up works the same way from the top of a topic: the topic before opens at its end. With a search, scrolling moves through the topics found.

## Limits

| Limit | Value |
| --- | --- |
| Analysis sessions (Source windows, background streams, quick and alert runs, finished runs kept for their graphs) | 3 at a time |
| Source windows | 3 at a time |
| Graph, Chart and Table windows together | 5 at a time |
| Notices on screen | 5 |
| Recent analyses in the Overview tab | 3 |

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| A launcher button described here is missing | Your account does not include that window | Check Settings ▸ **Profile**; ask your administrator |
| "Session is not ready yet." in the central panel after choosing **Source** | The workspace has not finished connecting to the Service | Wait a moment and try again |
| "Analysis session limit reached" | All 3 analysis sessions are in use | Wait for a task to finish, stop or release one in Tasks, or close a Source window |
| The right panel shows **Analysis Panel Inactive** | No Source, Graph, Chart or Table window is open | Open one of them |
| **Assistant**, **Info**, **Filter** and **Settings** are greyed out | A Source or another window is in front | Bring a Graph, Chart or Table window to the front |
| **Team tasks** shows **Not loaded** | The team's tasks have not been read yet | Open Tasks and choose **All tasks** |
| **Team STR alerts** shows **Not loaded** | The team's alerts have not been read yet | Open Reports and choose **All alerts** |
| **Users** or **xVigilance feed** shows **Could not be read** | The Service did not answer | Choose **Refresh system panel**; if it persists, check the Service |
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
