---
id: integration
title: Integration notes
part: Administrators
order: 2.5
summary: Settings ▸ Integration: short notes on how the interface signs in to the Service, keeps its session, stays connected and handles refusals.
windows: settings/integration
requires: users:manage
---

Settings ▸ **Integration** is a short page of notes for administrators: how the Linkx interface and the Linkx Service work together. It helps when you talk with the people who run the Service or connect other services to Linkx (see [Service accounts](#service-accounts)). The page only shows notes: nothing on it can be changed, and opening it sends nothing to the Service.

## Who can use it {#who-can-use-it}

The **Integration** tab is shown only to an account that holds `users:manage`. Other accounts do not see the tab at all. Check your own permissions in [Your profile](#profile).

## Opening the page {#open}

1. Choose **Settings** on the launcher.
2. Choose **Integration** in the list of tabs on the left. Under its name it reads *Keep the interface and Service contract notes in view.*

The page's header reads **Integration**, **Service contract**, with the line *Notes for service contract boundaries and frontend tokens.* The same line as under the tab name shows in the window's footer. The window's Help button (**Help for this window**) opens this chapter.

## The notes {#notes}

![Settings, Integration](images/integration.png "Four notes on how the interface and the Service work together")

Four notes sit under the header. The table gives each one as written on the page, and what it means:

| Note | As written | What it means |
| --- | --- | --- |
| **Auth token** | *Kept in the page’s memory only, never in browser storage; open tabs share it* | Your sign-in is held only while a Linkx page is open, and is never written to the browser's storage. A new Linkx tab gets it from a tab that is already open, so you do not sign in again |
| **Linkx session** | *Stored separately as session* | The number of your analysis session is kept apart from your sign-in. Signing in again does not change it on its own; the **Session** chip in the window's header shows it |
| **Socket auth** | *io(API_URL, auth token)* | The live connection to the Service, which brings run progress and notices, signs in with the same sign-in as the page |
| **Forbidden handling** | *Central auth fetch handles 403 responses* | When the Service refuses a request because the account lacks a permission, Linkx handles that refusal in one place, so every window reacts to it the same way |

The Service decides what each account may do. Linkx hides what an account cannot use, but the Service checks every request.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| The **Integration** tab is missing | Your account does not hold `users:manage` | This is expected for non-administrators |
| You need the Service's full integration details | The page holds short notes only | Ask the team that runs the Service |

## Related {#related}

- [Service accounts](#service-accounts)
- [Users and privileges](#users)
- [Your profile](#profile)
