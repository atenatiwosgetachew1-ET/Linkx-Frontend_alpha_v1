---
id: team-work
title: Following your team's work
part: Managers
order: 1
summary: What a manager's account adds: everyone's tasks, every alert and the team's figures.
requires: tasks:read_all, alerts:read_all
---

A manager does everything an analyst does, and can also follow the work of the whole team. This chapter explains what a manager's account adds, where to find it, and what it does not include.

## Who this chapter is for

The **Manager** access level is defined by the Service: the privileges it gives are shown in **Settings ▸ Users** when the level is chosen. Two privileges make the difference between an analyst and a manager:

| Privilege | Shown as | What it adds |
|---|---|---|
| `tasks:read_all` | Tasks · read all | **All tasks** in the Tasks window, and the **Team tasks** card on the system panel |
| `alerts:read_all` | Alerts · read all | **All alerts** in Reports ▸ Alert reports, the right to analyse any alert, and the **Team STR alerts** card |

An administrator can also give one of these privileges to a single analyst by hand, for a limited time, without changing the analyst's level. See [Users and privileges](#users).

> **Note:** Changing the shared configuration and managing accounts are not part of the manager level. They need an administrator.

## Everyone's tasks {#everyones-tasks requires=tasks:read_all}

In the Tasks window, the **Scope** list appears only for an account that holds `tasks:read_all`. It switches between **My tasks** and **All tasks**.

![All tasks](images/team-tasks.png "Scope set to All tasks: the team's runs with your own")

To see the team's tasks:

1. Open **Tasks** from the launcher.
2. In **Scope**, choose **All tasks**.
3. Use the filters along the top (**Active**, **Completed**, **Stopped / failed** and the others) as you would for your own tasks.
4. Turn on **Archived** to include older tasks.
5. Choose a task to see its verdict, flags, run details and activity log on the right.

With **All tasks**, each task shows who ran it. You can read the result, flags and log of any task in the list.

## Every alert {#every-alert requires=alerts:read_all}

STR alerts come from the parent case system and are assigned to one analyst. In Reports ▸ **Alert reports**, the **Assigned** list appears for an account that holds `alerts:read_all`. It switches between **Assigned to me** and **All alerts**.

To review the team's alerts:

1. Open **Reports** from the launcher and choose **Alert reports**.
2. In **Assigned**, choose **All alerts**.
3. Click an alert to open its details.
4. To analyse it, start the analysis as you would for your own alert.

What a manager may do with an alert that is not assigned to them:

| Action | Assignee | Manager (`alerts:read_all`) |
|---|---|---|
| See the alert in the list | Yes | Yes, with **All alerts** |
| Open its details | Yes | Yes |
| Analyse it | Yes | Yes |
| Send its feedback to the parent | Yes | No: only the assignee sends feedback |

> **Note:** The parent case system owns assignment. If an alert is reassigned, the previous assignee can no longer send its feedback, and Linkx says so: *The alert was reassigned; you can no longer send its feedback.*

## The system panel

The central panel has two pages. The second page, the **System panel**, shows figures from your open windows and from the Service. Its tabs depend on what your account holds. The label at the right of the tabs says which view you have, and the **Team** tab comes from the team privileges alone:

| View | When | Tabs |
|---|---|---|
| **Analyst view** | Neither `users:manage` nor a team privilege | **Your work**, **Session and this computer** |
| **Supervisor view** | `tasks:read_all` or `alerts:read_all`, without `users:manage` | **Your work**, **Session and this computer**, **Team** |
| **Administrator view** | `users:manage` | **Your work**, **Session and this computer**, **Administration**; and **Team** only if the account also holds `tasks:read_all` or `alerts:read_all` |

An administrator without a team privilege therefore has no **Team** tab, though the view is called Administrator view.

To open it, use the page dots at the right edge of the central panel (**Navigate to System Panel**), the round arrow button at the foot of the panel (**Scroll to system panel**), or scroll the central panel down.

### The Team tab {#team-tab requires=tasks:read_all,alerts:read_all}

The **Team** tab shows everyone's analyses and alerts, as loaded in the Tasks and Reports windows (its note: *Everyone’s analyses and alerts, as loaded in the Tasks and Reports windows.*). Each card needs its own privilege:

| Card | Shown when | Figure | Rows |
|---|---|---|---|
| **Team tasks** | The account holds `tasks:read_all` | How many team tasks are running | **Finished today**, **Stopped or failed today**, **Suspicious results**; a chart of tasks ended in the last 7 days (*Team tasks ended, last 7 days*); the latest task, or *No team tasks yet.* |
| **Team STR alerts** | The account holds `alerts:read_all`, and STR alerts are in use | Alerts awaiting analysis, of the total | **Data arriving**, **Feedback to send**, **Feedback failed**, **Not assigned** |

The cards read what the Tasks and Reports windows have loaded. Until you have chosen **All tasks** in Tasks, the Team tasks card says **Not loaded** and *Shown once All tasks is opened in the Tasks window.* The same applies to **All alerts** and the Team STR alerts card (*Shown once All alerts is opened in the Reports window.*). Each card has a button that opens the window it reads from (**Open Tasks**, **Open Reports**), when your launcher offers that window.

When the workspace holds fewer tasks or alerts than the Service, the card says so, for example *Counted from the latest 50 of 312 tasks.* When the alerts shown are samples rather than the Service's, the Team STR alerts card says *Sample alerts: not from the Service.* The chart's notes are explained in [The system panel](#workspace/system-panel).

![The system panel, administrator view](images/system-panel-admin.png "The tabs of the system panel; an administrator also sees Administration")

## What a manager cannot do

- Change the shared configuration: Connections, Tools, Rules, thresholds, sensitivity, score lineage, columns and column mapping need an administrator.
- Create, change or switch off accounts, or manage service accounts.
- Pause or rewind Linkx Vigilance.
- Send feedback for an alert assigned to someone else.

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| There is no **Scope** list in Tasks | The account does not hold `tasks:read_all` | Ask an administrator to check your level, or to add the privilege by hand |
| There is no **Assigned** list in Alert reports | The account does not hold `alerts:read_all`, or alerts are switched off | Ask an administrator |
| *Your account cannot see every alert.* | The Service refused **All alerts** for this account | Ask an administrator to check your privileges |
| *Only the assignee of this alert (or a supervisor) can do that.* | The action is reserved for the assignee | Ask the assignee, or use an account with `alerts:read_all` |
| The Team card says **Not loaded** | **All tasks** or **All alerts** has not been opened yet | Open the window from the card's button and choose the team scope |
| There is no **Team** tab, although the panel says **Administrator view** | The account manages users but holds neither `tasks:read_all` nor `alerts:read_all` | Ask an administrator to add the privilege, if you need the team's figures |
| There is a **Team** tab but no **Team STR alerts** card | The account does not hold `alerts:read_all`, or STR alerts are switched off | Ask an administrator |

## Related

- [Tasks](#tasks)
- [Reports and evidence](#reports-and-evidence)
- [STR alerts](#alerts)
- [Users and privileges](#users)
- [Reference: limits and privileges](#reference)
