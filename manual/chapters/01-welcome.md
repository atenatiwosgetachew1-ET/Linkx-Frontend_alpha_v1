---
id: welcome
title: Welcome to Linkx
part: General
order: 1
summary: What Linkx is, signing in, opening Linkx from a link, and the screen at a glance.
---

Linkx is a link-analysis workspace for anti–money laundering work. You connect the sources your organisation has configured, build analyses of the records in them, look at the results as graphs, tables and charts, and keep what matters as evidence and reports. Suspicious transaction report (STR) alerts sent to Linkx arrive in the same workspace, ready for analysis.

Linkx runs in your web browser. It works together with the **Linkx Service**, which reads the sources, runs the analyses and keeps your evidence, reports and settings. When this manual says "the Service", it means that part.

## Who can use it

Anyone with a Linkx account. What you see after signing in follows three things your administrator sets:

- **Your access level** (role), such as analyst, manager, administrator or view-only, and the privileges it gives.
- **Privileges added or taken away by hand** for your account alone.
- **The domains** you may work in, such as bank transactions or call data records.

A colleague's screen may therefore show more or fewer windows and buttons than yours. Linkx hides what your account cannot use, rather than showing it greyed out. A view-only account, for example, sees only the windows for reading reports and their graphs, and its quick analysis panel offers no analysis.

A button that is greyed out is one your account may use, but not at this moment, for example **Open co-analyst** while no graph is in front. Point at it: its tooltip says why.

## Signing in

![The sign-in screen](images/welcome-sign-in.png "Sign in with your own account; at the foot, the logos of the National Bank of Ethiopia, INSA, CTMS and Linkx")

The sign-in page has three parts:

- **The panel**, in the middle: at its top, the Linkx logo and the name **Linkx**, with **Web Analyzer** beneath; then the **Username** and **Password** fields and **Sign in**.
- **The background**: a still picture. When background animations are switched on in this browser (Settings ▸ Preferences ▸ **Enable background animations**, off unless chosen), a video plays over the picture and fades in once it starts. If the video cannot play, the picture stays.
- **The footer**: the logos of the National Bank of Ethiopia, INSA, CTMS and Linkx (point at a logo to read its name), and the line "© 2026 INSA. All rights reserved. Authorized use only. Unauthorized access is prohibited and may be monitored."

To sign in:

1. Open the Linkx address your organisation gave you.
2. Type your **Username**.
3. Type your **Password**.
4. Choose **Sign in**. The button reads **Signing in…** while Linkx checks your account.
5. If you left windows open last time, Linkx asks whether to restore them. Choose **Restore** or **Start fresh**. See [Windows and tabs](#windows).

The workspace opens with your name at the top left: your display name, else your user name.

### The sign-in fields

| Field | What to enter | Rules |
| --- | --- | --- |
| **Username** | The account name your administrator gave you | Required; at least 3 characters, at most 120 (the field takes no more) |
| **Password** | Your password | Required; at most 256 characters; no spaces or control characters |

For security, Linkx gives the same message whether the username or the password was wrong, and never says which.

### Single sign-on and the default account

Your organisation may sign you in for you:

- **Single sign-on.** When Linkx is opened from another application of your organisation, it may complete the sign-in by itself. The button then reads **Completing SSO…** until it is done.
- **A default account.** Some installations open with a shared default account. When you sign out of your own account there, the sign-in screen says so and offers **Continue with the default account** to go back to it.

## Opening Linkx from a link

Another application of your organisation can send you to a piece of evidence in Linkx through a link. When you open such a link:

1. Sign in, if you are not signed in already.
2. Linkx opens **Reports** on the **Service evidence** tab with that evidence selected, and its whole graph in a **Graph** window. If that graph is already open, Linkx brings its window to the front instead.

What you may do with the evidence then follows your own access. A link made for another user does not open for you: sign out and sign in as that user.

When the link cannot open what it points to, a notice titled **Opened from the parent** says why; some of these notices carry a button, **Sign out** or **Try again**. See the troubleshooting table below.

## The screen at a glance

![The Linkx workspace](images/welcome-workspace.png "The launcher on the left, the central panel in the middle, the right panel")

| Area | Where | What it does |
| --- | --- | --- |
| **Launcher** | Left edge | Opens the windows your account may use; at its foot, the window list, the notification list (bell), the analyst note, **Dock** or **Float**, **Presentation**, and **Sign out** |
| **Your name** | Top left of the centre | Shows who is signed in |
| **Central panel** | Centre | First page: the quick analysis panel. Second page: the system panel |
| **Footer** | Bottom of the centre | The partners' logos, the copyright and the version of Linkx (for example **Linkx v1.0.0**; quote it when you report a problem), then **Privacy Policy**, **Terms of Service**, **Contact Us** and **Help** |
| **Right panel** | Right edge | An overview of the session and details of the Graph, Table or Chart window in front |
| **Notices** | Bottom right | Short messages from the workspace; some carry a button, such as **View task** |

The windows you open (Source, Graph, Reports and the others) sit over the central panel. [The workspace](#workspace) describes every area in detail.

## The guided tour {#guided-tour}

The first time you sign in on a computer, a short guided tour starts once the workspace is ready: after the question about restoring your last workspace, if there is one, and never during a presentation. Each step veils the screen except one part, and a card beside it says what it is. While the tour runs, clicks outside its card do nothing.

![The guided tour](images/welcome-tour.png "Each step lights one part of the workspace, with a card beside it")

### Moving through it {#tour-controls}

| Control | What it does |
| --- | --- |
| **Start**, **Next** | Go to the next step. [[→]], or [[Enter]] while the card has the focus, do the same |
| **Back** | Go to the step before (not on the first step). [[←]] does the same |
| **Finish** | On the last step: ends the tour |
| **Skip tour** | Leaves the tour at once. It reads **Close** on the last step. [[Esc]] does the same at any time |
| **Learn more** | Ends the tour and opens [Help](#about-this-manual/using-help) at the section about that part |
| *3 of 14* | Where you are in the tour; the dots below the text show the same |

### Its steps {#tour-steps}

The tour shows only the parts that are on your screen, so the steps follow your access: an account that cannot run analyses, for example, has no **Quick analysis** step, and a view-only account has a shorter tour.

| Step | What its card says |
| --- | --- |
| **Welcome to Linkx** | A short tour of your workspace: where things are and what they are for. It takes about a minute. Use the arrow keys, or Esc to leave it at any time. |
| **The launcher** | Every window opens from here. It shows only what your account can use, so a colleague may see more or fewer buttons than you. |
| **Source windows** | A full analysis: choose where the data comes from, prepare it as a dataframe, and run Link Analysis, a mapping or a store. Up to three analysis sessions at once. |
| **Quick analysis** | A short run with the session’s settings: one file, the last hour of a source, or the next 15 minutes of a live one. For anything bigger, use a Source window. |
| **Reports** | Service evidence and system reports, and the STR alerts sent to you. Open a record to read it, open its graph, or download its report. |
| **Tasks** | Every analysis is a task here: follow it while it runs, then read its verdict, flags and log, open its graph, or save it as evidence. |
| **The right panel** | Your session at a glance, and, with a Graph, Table or Chart window in front, its details, filters, settings and the co-analyst. |
| **The system panel** | This button scrolls to the system panel: your work, your session and, for your access, the team and the Service, in figures. |
| **Floating or docked** | Switch between docked tabs and floating windows. Use the Presentation button just below to show graphs, charts and tables in a full-screen grid. |
| **Your analyst note** | A private sticky note for your own reminders, saved as you type and kept for 30 days. |
| **Settings** | Your profile and preferences: the theme and your own inactivity times. |
| **Help, always at hand** | Help holds the whole manual, with a search. The Privacy Policy, Terms of Service and Contact Us are here too. |
| **Locking and signing out** | An idle workspace warns, then locks, then signs you out. Sign out here when you are done; Linkx says first if anything would be lost. |
| **You are all set** | That is the workspace. Find everything else in Help, where you can also take this tour again. |

### Taking it again {#tour-again}

Take the tour again at any time with **Take the tour** at the foot of Help, beside **Close**. Help closes and your windows are minimized while it runs; [[Ctrl]]+[[`]] brings them back afterwards.

If the workspace locks while the tour is running, the tour is held: its card is hidden and its keys do nothing. Once you unlock, it goes on at the same step.

The tour starts by itself only once per user on each computer: Linkx keeps a small mark that you have seen it, in this browser, for the last 20 users who signed in there. Nothing else about it is kept.

## Window tours {#window-tours}

The first time you open each of the main windows (**Source**, **Graph**, **Reports**, **Tasks** and **Configuration**), a short tour of that window starts once it has loaded. It looks and works like the guided tour: the same card, the same buttons and keys (see [Moving through it](#tour-controls)). It waits until you have seen the guided tour, and it does not start while the question about restoring your workspace is open or another tour is running. Your windows stay as they are, and **Learn more** opens Help over them.

Each window tour shows only the parts that are on your screen, so it follows your access, as the guided tour does.

| Window | Its steps |
| --- | --- |
| **Source** | **The Source window**, **Input mode**, **Where the data comes from**, **What you need**, **This window’s session**, **Continue** |
| **Graph** | **The Graph window**, **The toolbar**, **Relationship tabs**, **The drawing**, **On-graph cards**, **The timeline**, **The right panel** |
| **Reports** | **Reports**, **The tabs**, **Finding a record**, **The list**, **The footer** |
| **Tasks** | **Analysis tasks**, **Sessions in use**, **Filters**, **The list**, **The task** |
| **Configuration** | **Configuration**, **The tabs**, **The settings**, **The footer** |

**To take a window's tour again:** in that window, choose **Help** (?) in its title bar, or on the tab bar when windows are docked, then **Tour this window** at the foot of Help.

Each window tour starts by itself once per user and window on each computer. Linkx keeps a small mark for each window whose tour you have seen, in this browser, for the last 20 users who signed in there. Nothing else about it is kept.

## What’s new {#whats-new}

After Linkx is updated to a version with an announcement, **What’s new** opens by itself on your first visit to the workspace with that version. It waits until nothing else needs you first: the question about restoring your workspace, the guided tour (on your very first visit, the announcement opens once the tour has ended), a footer document or Help that is open, the lock screen and a presentation.

![What’s new](images/workspace-whats-new.png "The release announcement in the central workspace")

- The popup is titled **What’s new in Linkx v**… with the version. Beside × a small label gives the version and its release date (for example *Version 1.2.3 · Released 27 December 2026*). Below come the changes, grouped in sections.
- Close it with **Close**, ×, [[Esc]] or a click outside it. The focus goes back to the version number in the footer.
- To read it again, choose the version number in the footer (for example **Linkx v1.0.0**). Point at it, without choosing it, to read the version, its one-line summary and the build.
- If the version you use has no announcement, its popup and tooltip say *Release details are unavailable for this build.*

Linkx remembers which announcements you have seen per account, in this browser: another person who signs in on the same computer still sees the announcement once, and you see it once more on another computer.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Username is required." or "Password is required." | A field was left empty | Fill in both fields |
| "Username must be at least 3 characters." | The username is too short | Check the username your administrator gave you |
| "Username contains unsupported characters." or "Password contains unsupported whitespace or control characters." | A space or a hidden character was typed or pasted | Type the value again by hand, without spaces |
| "Unable to sign in at this time. Please try again later." | Wrong username or password, an account that is turned off, or the Service cannot be reached | Check your details and try again; if it persists, ask your administrator |
| A window or button in this manual is missing | Your account does not include it | Check Settings ▸ **Profile**; ask your administrator for the access you need |
| "This link was made for another user. Sign out, sign in as that user, and it opens." | The link was made for a different account | Sign out, then sign in as that user |
| "This link has expired. Open it again from where you came." | The link was already used or is too old | Open the link again from the other application |
| "The workspace is locked. Unlock it, then Try again." | The link arrived while the workspace was locked | Unlock, then choose **Try again** on the notice |
| "This evidence is not available to your account." | Your account may not see that evidence | Ask your administrator or the evidence's owner |
| "The link opened nothing this page can show." | The Service found nothing behind the link that the workspace can open | Open the link again from the other application; if it happens again, tell the person who sent it |
| "Too many attempts. Wait a moment, then Try again." | The link was tried too often in a short time | Wait a moment, then choose **Try again** on the notice |
| "The link could not be opened. Open it again from where you came." | The link could not be opened for another reason | Open it again from the other application |
| "Opening from the parent is not available yet." | This installation of Linkx cannot yet open links from other applications | Find the evidence in **Reports** instead |
| A greyed-out button | It cannot be used at this moment | Point at it: its tooltip says why |

## Related

- [About this manual](#about-this-manual) and [Using Help](#about-this-manual/using-help)
- [The workspace](#workspace)
- [Windows and tabs](#windows)
- [Locking and signing out](#lock-and-sign-out)
- [Your profile](#profile)
- [Reports and evidence](#reports-and-evidence)
