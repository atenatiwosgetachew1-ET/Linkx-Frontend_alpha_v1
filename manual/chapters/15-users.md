---
id: users
title: Users and privileges
part: Administrators
order: 1
summary: Accounts, access levels, privileges added or taken away by hand, domains, and what only a superuser can do.
windows: settings/users
requires: users:manage
---

Administrators manage the people who sign in to Linkx in **Settings ▸ Users**. This chapter covers creating and changing accounts, access levels, privileges added or taken away by hand, domain access, and the limits that protect your own account.

## Who can use it

The **Users** tab is shown only to an account that holds `users:manage` (the **Admin** and **Superuser** levels as delivered). Other accounts do not see the tab at all. Some actions need more:

| Action | Needs |
|---|---|
| Open Settings ▸ Users, create accounts, switch accounts on and off | `users:manage` |
| Give or change the **Admin** or **Superuser** level, or change an account at that level | `superuser:manage` (Superuser) |
| Give or change the **Manager** level, or change a Manager account | A level the Service lets your account assign |
| Add or take away a privilege by hand | `users:manage`, and you must hold the privilege yourself |
| Create domains, change a domain's profile, deactivate a domain | `domains:manage` (Superuser), in Configuration ▸ Domain profiles |

The Service checks every one of these again. What the screen offers is what your account may do; anything else is hidden.

If your account loses `users:manage` while the tab is open, the page shows **Access restricted** with *You need users:manage to open this tab.* and a **Locked** mark. Close Settings; ask an administrator if you still need the tab.

## The Users page

The page is headed **Application users**, *Manage application users and their permissions.* It opens with four figures and two actions.

| Figure | Means |
|---|---|
| **Users** | Accounts in total |
| **Active** | Accounts that can sign in |
| **Inactive** | Accounts switched off |
| **Locked** | Accounts marked locked by the Service (red when there is at least one); the note under it counts the superusers |

- **Create user** opens the form for a new account (*Create a new analyst account and assign access.*; any level your account may assign can be chosen).
- **Existing users** opens the list of accounts (*Review, search and update accounts.*).

When the tab opens, Linkx reads three things from the Service: the accounts, the levels your account may assign with the privileges each level gives, and the list of privileges. **Refresh** in Settings reads all three again. If the accounts cannot be read, the page says *The users could not be read.* (or the Service's reason, such as *You do not have access to do that.*). See [When something cannot be read](#read-failures).

## Existing users

![Existing users](images/users-existing.png "Each account: its access level, privileges held and domains")

The list shows one card per account, every account in one list, in the order the Service sends them. Your own account is always in the list, first if the Service did not send it. Type in **Search** (*Name, role or permission*) to find an account by its username, display name, level, privilege, or the words *active*, *inactive* or *locked*. The pills under it filter the list: **All**, **Active**, **Inactive** and **Locked**. The popup's subtitle says how many accounts there are, and its foot says *Every account in this workspace.* or, while a search or filter hides some, *Showing 3 of 5.*

While the list is read for the first time it shows *Loading users…*. With no accounts it says *No users to show.*; when the search or filter matches none, *No matching users.*

| Part of a card | Means |
|---|---|
| Initial and username | The account's sign-in name |
| Display name · roles | The name shown in the workspace, and the account's roles as the Service names them (for example *analyst*), or *no role* |
| **Locked** | The Service has marked the account locked |
| *18 of 53* | How many privileges the account holds, of all the privileges Linkx knows |
| *+ batch:upload*, *− alerts:feedback* | Privileges added (+) or taken away (−) by hand |
| *2 not from its level* | Privileges the account holds, or lacks, that neither its level nor a change by hand explains. Hover to see which |
| *2 domains* or *All domains* | The account's domain access; click it to change it. Shown only when the Service sends the account's domains |
| Pencil | **Edit** the account (Modify User) |
| Switch | **Active** or **Inactive**. Switching on is saved at once; switching off asks first |

A switched-off account's card is dimmed.

An account at a level you may not assign shows no pencil and no switch: an **Admin** or **Superuser** account when you do not hold `superuser:manage`, and a **Manager** account when the Service does not let your account assign Manager. Its domains are shown, but cannot be changed. Your own card never has a switch (see [Your own account](#your-own-account)).

## Access levels

Each account has one access level. The level is the account's role, and the role sets its privileges. The Service decides what each level gives; the number of privileges shows beside each level in the form, and pointing at the number lists them.

| Level | As described in the form | Typical use |
|---|---|---|
| **Viewer** | Reads System reports, Service evidence and their graphs; changes and exports nothing. | Reviewers and auditors |
| **Analyst** | Connects sources, runs analyses, builds graphs and evidence. | Day-to-day investigation |
| **Manager** | Defined by the Service; its privileges show once chosen. | Team leads: also every task and every alert |
| **Admin** | Everything an analyst does, plus configuration and user management. | System administrators |
| **Superuser** | Every privilege, including the service-level ones. | A small number of trusted owners |

A new account starts at **Analyst** (or the first level you may assign, if Analyst is not one). Only the levels your account may assign are offered; the Service says which they are. In Modify User the account's present level is always shown and marked **Current**, even if you could not give it. If a level is ever shown locked, its line says why: *The Service does not let your account assign this level.*, or *Needs superuser:manage to assign.* while the Service's rules have not been read. For the full list of privileges each level holds, see [Reference: limits and privileges](#reference).

An account can hold roles that are not access levels. Modify User keeps them as they are; a new level replaces only the old level.

## Create an account

![Create user, step 1](images/users-create.png "The account: username, display name, password twice, and whether it is active")

To create a user:

1. Open **Settings ▸ Users** and click **Create user**. The form opens at *Step 1 of 2*.
2. Type the **Username**: 3 to 120 letters, digits, or . _ @ : - (the hint under the field says so). Other characters are dropped as you type. Usernames are unique whatever their case: *a.kebede* and *A.Kebede* are the same. The username cannot be changed later.
3. Optionally type a **Display name** (at most 120 characters). It is shown in the workspace instead of the username.
4. Type the **Password**: at least 8 characters, at most 256. Spaces are dropped as you type.
5. Type it again in **Confirm password**. It is only a check against a slip; it is never sent.
6. Leave **Active** on (*Can sign in once created.*) so the person can sign in once the account is created, or turn it off (*Created switched off.*).
7. Click **Next**. If a field is wrong, Linkx stays on this step and says what is wrong beside the field.
8. Choose the **Access level**. **Back** returns to the account step without losing anything.
9. Optionally click **Privileges** to see what the level gives, and to add or take away privileges by hand (below). Click **Done** to return.
10. Click **Create user**. The button reads **Creating…** while the Service answers.

Linkx confirms with **User created**: *a.kebede was created. It is shown in Existing users.* This notice shows even when routine notices are off in Preferences. The form closes and **Existing users** opens on its own, with its search and filter cleared, at the new account: its card is marked **New** until you close the list. Give the person their username and password through a safe channel. If the Service refuses, the notice **User not created** gives its reason (or *The user could not be created.*), and the form stays open with what you typed, so you can correct it. See [Troubleshooting](#troubleshooting).

![Create user, step 2](images/users-create-level.png "The access levels this account may assign, each with its number of privileges")

The foot of the form says what each step is for: *Who the account is for and how it signs in.*, then *The level is the account’s role, and the role sets its privileges. Open Privileges to see them.* (or, when the Service allows privileges by hand, *… Under Privileges, some can be added or taken away by hand.*). Once a step is behind you, its title shows a tick and what you chose, for example *a.kebede · Abebe Kebede · active* beside **Account**, *Analyst* beside **Access level**, and *18 of 53 · + batch:upload* beside **Privileges**. Click a step's title to go back to it.

Each field shows its state at its right end: a circle while empty (pointing at it says *Required.* or *Optional.*), a tick when it looks good (*Looks good.*), a lock when it cannot be changed (*Cannot be changed.*), and a warning mark with the problem written beside the field's name. The round arrow at the right of each step's title resets that step: **Clear the account fields** (in Modify User it puts back the account as saved), or **Back to the level it started with**.

| Field | Rule | Message when wrong |
|---|---|---|
| **Username** | Required; 3 to 120 letters, digits, or . _ @ : - | *Username is required.* / *Username must be at least 3 characters.* / *Username: 3 to 120 letters, digits, or . _ @ : -.* |
| **Display name** | Optional; at most 120 characters | *Display name contains unsupported characters.* |
| **Password** | Required; 8 to 256 characters; no spaces or control characters | *Password is required.* / *Password must be at least 8 characters.* |
| **Confirm password** | The same as Password | *Type the password again.* / *The passwords do not match.* |
| **Access level** | One level | *At least one allowed role is required.* |

## Change an account

To modify a user:

1. Open **Existing users** and click the pencil on the account's card. The **Modify User** form opens on the account (*a.kebede · step 1 of 2*).
2. Change the **Display name** if needed. The **Username** is locked: *Usernames cannot be changed.*
3. To set a new password, type it in **New password** and again in **Confirm password**. Leave both empty to keep the current password. This is the only way to give someone a new password.
4. Turn **Active** on (*Can sign in.*) or off (*Cannot sign in.*).
5. Click **Next** to change the **Access level**, or open **Privileges**.
6. Click **Update user** (it reads **Updating…** while the Service answers). You can update from either step. **Cancel** returns to Existing users without saving, and without asking.

Linkx confirms with **User updated**: *a.kebede was updated.*, and Existing users opens again as you left it. A change of level or privileges applies from the account's next request; the person does not need to sign in again. If the Service refuses, the notice **User not updated** gives its reason (or *The user could not be updated.*), and the form stays open with your changes.

### When the level changes and the account has privileges by hand

If you change the level of an account that has privileges added or taken away by hand, the form asks you to choose under **Access level**, below **Privileges by hand:** and the list of them: *The level changes. Keep these additions and removals on top of the new level, or drop them?*

- **Keep them:** the additions and removals stay on top of the new level. What the new level already gives, or does not give, falls away.
- **Drop them:** the account gets exactly what the new level gives.

Until you choose, the account cannot be updated, and Linkx says *The level changes and the account has privileges by hand: choose to keep or drop them (Access level).* The Privileges popup is greyed meanwhile and says *The level changes: choose under Access level whether to keep or drop the privileges by hand first.*

## Close a form without saving {#close-without-saving}

The **×**, [[Esc]] and a click outside the form close **Create user** or **Modify User**. While the form is saving they do nothing.

If you have changed something, Linkx asks first:

| Form | Question | Buttons |
|---|---|---|
| **Modify User** | **Discard the changes to a.kebede?** *What you changed in Modify User is not saved.* | **Discard** · **Keep editing** |
| **Create user** | **Discard the new account?** *What you typed is not kept, and no account is created.* | **Discard** · **Keep editing** |

![Discarding changes](images/users-discard.png "Closing Modify User with unsaved changes asks first")

- **Discard** closes the form. A discarded Create user form opens empty next time, password included. Modify User returns to Existing users.
- **Keep editing** leaves the form open as it was.

Nothing is asked when nothing has changed, or when you click **Cancel** in Modify User: Cancel always drops the changes.

## Switch an account on or off

To deactivate an account:

1. Open **Existing users** and turn the account's switch off (*Active: switch off to deactivate*).
2. Linkx asks **Switch off a.kebede?** *They are signed out and cannot sign in until an administrator switches the account on again. Their runs stop and their analyst note is deleted.*
3. Click **Switch off**, or **Cancel** to leave the account as it is.

![Switching an account off](images/users-switch-off.png "Switching an account off asks first")

Linkx confirms with **User deactivated**: *a.kebede can no longer sign in.* To reactivate an account, turn its switch on (*Inactive: switch on to activate*): nothing is asked, and Linkx confirms with **User activated**: *a.kebede can sign in again.* The account, its history and its work are kept either way. If the Service refuses, the notice **User not updated** gives its reason, and the switch stays as it was.

While a switch is being saved, the whole list is greyed and cannot be closed.

> **Note:** Use deactivation, not domain access, to block an account. Domain access cannot be set to no domain at all.

## Privileges by hand

On top of the level, single privileges can be **added** to one account or **taken away** from it. Use this for temporary cover or a special assignment, instead of creating a new level. Every change is recorded with who made it, when and why.

This part is offered only when the Service allows privileges by hand. When it does not, the Privileges popup shows only what the level gives (*… given by the role. They cannot be given one by one.*), and nothing can be added or taken away.

![An account's privileges](images/users-privileges.png "What the level gives, what was added or taken away, and what the account holds")

The **Privileges** popup (subtitle: the username and level) shows, from the top:

- An overview of every privilege, grouped by area (and **Other** for the rest), with those the account will hold highlighted. It is read-only.
- The sum: *18 from the Analyst level*, **+** added, **−** taken away, **=** held.
- **Added for this account:** *Privileges the Analyst level does not give.*, each with its reason and optional end date. With none: *Nothing beyond what the Analyst level gives.*
- **Taken away from** the level, with its name (for example *Taken away from the Analyst level*): *Privileges the Analyst level gives that this account does not get.*, each with its reason. With none: *Everything the Analyst level gives is kept.*
- A footnote: *Each change needs a reason of 10 to 300 characters and is recorded. An addition may end on a date, at most 90 days ahead; it ends at 00:00 UTC that day.*
- **History:** every change by hand, newest first (folded at first). Shown when the Service keeps a history.

The foot of the popup says how many the account holds, for example *20 of 53: the role’s, with what is added or taken away by hand.*

To add a privilege by hand:

1. Open the account (Modify User), or start a new one, and click **Privileges**.
2. Under **Added for this account**, choose the privilege in the **Privilege to add** list and click **Add**.
3. Type the **Reason** (*Why, at least 10 characters*): at most 300. The counter shows how many you have typed.
4. Optionally choose an end date in **Until**. It must be tomorrow or later, and at most 90 days ahead. The privilege ends at 00:00 UTC on that day (pointing at *until …* on the row says so).
5. Click **Done**, then **Update user** (or **Create user**).

To take a privilege away, choose it in the **Privilege to take away** list under **Taken away from** the level, click **Take away**, type the reason, and update the account.

To undo a change before saving, click **Withdraw** (for an addition) or **Give back** (for a removal). A saved change is marked **Recorded** and shows its reason (*No reason recorded.* when it has none) and who made it and when; a change not yet saved is marked **New**.

![Adding a privilege, and the history](images/users-grant-history.png "A new addition with its reason, and the account's history of changes")

**History** lists each change with its time, what was done, the privilege, who did it, the reason and any end date. What was done is one of *Added*, *Taken away*, *Given back*, *Withdrawn*, *Ended (date reached)*, *Dropped on a role change* or *Changed*. An account with no changes shows *No changes by hand yet.*

### Rules for privileges by hand {#rules-for-privileges-by-hand}

- Only privileges the Service allows by hand are offered. `users:manage`, `superuser:manage`, `domains:manage` and `config:write` always come with a level only.
- You can only give or take a privilege your own account holds.
- You cannot change your own privileges.
- If an added privilege needs another one the account would not hold, Linkx warns: *Needs …, which the account would not hold: without it, this does nothing.* Add the missing one too, or choose another level.
- An addition already given by the level, or a removal of something the level does not give, is not offered. If you change the level, such a change falls away.
- A recorded row you may not change says why, beside it: *Comes with a role only.*, *The Service does not allow it by hand.* or *Your account does not hold it, so it cannot give or take it.* It has no **Withdraw** or **Give back**, and its **Until** date is greyed.

Before saving, Linkx checks every new change. Each message starts with the privilege:

| Message | What to do |
|---|---|
| *…: give a reason of at least 10 characters.* | Type a fuller reason |
| *…: the reason is longer than 300 characters.* | Shorten the reason |
| *…: the end date is not a date.* | Choose the date again in **Until** |
| *…: the end date must be tomorrow (UTC) or later.* | Choose a later date |
| *…: the end date is more than 90 days away.* | Choose a nearer date |

## Domain access

**Domain access** chooses the domains an account may work in. Click the domain count on the account's card (*2 domains* or *All domains*). The popup shows *Loading the domains…* while it reads the account's domains.

![Domain access](images/users-domains.png "The domains an account may work in")

To limit an account to some domains:

1. Click the account's domain count.
2. Turn off **All domains** (*Every domain, and the ones added later.*). While it is on, the list says *Covered by All domains*.
3. Turn on each domain the account may work in. The heading shows how many are chosen, for example *2 of 5 chosen*.
4. Click **Save domains** (it reads **Saving…** meanwhile). **Cancel** closes without saving.

Linkx confirms with **Domain access saved**: *a.kebede: Bank Transactions, Microfinance.* **All domains** gives every domain, including the ones added later.

- *It limits sessions and runs. Tasks, reports, evidence and alerts of other domains stay visible.*
- *Applies from the account’s next request. Runs that go on are not stopped.*
- At least one domain must be chosen: *Choose at least one domain. To block the account, deactivate it.*
- Administrators always have every domain; for them the switches are disabled and the popup says *Administrators always have every domain.*
- A domain marked *Inactive: takes no new work* can still be chosen.
- If the Service does not enforce domain access at the moment, the popup says *The Service does not enforce domain access at the moment.*

**Save domains** is greyed until there is something to save; pointing at it says why: *Nothing changed.*, *Choose at least one domain.*, *Administrators always have every domain.*, *The domains are still being read.* or *The domains could not be read.*

If the domains cannot be read, the popup says *The domains could not be read.* (or *The Service’s answer could not be read.*, or the Service's reason) with **Retry**. If saving fails, the popup stays open with the Service's reason, or *The domains could not be saved.*, and you can try again.

## Your own account {#your-own-account}

To protect you from locking yourself out:

- Your own card has no **Active** switch, and Modify User has none for your own account: you cannot deactivate yourself. Ask another administrator to do it.
- You cannot change your own access level. In Modify User only your level is shown, marked **Current**; pointing at it, or at the greyed round arrow of **Access level**, says *You cannot change your own access level.*
- You cannot change your own privileges: the Privileges popup says *You cannot change your own privileges.*, and offers no **Add**, **Take away**, **Withdraw** or **Give back**.

Whether you can open your own account at all depends on your level:

- A **Superuser** (or any account the Service lets assign its own level) has a pencil on their own card, and can change their own **Display name** and set a **New password** in Modify User.
- An **Admin** without `superuser:manage` has no pencil on their own card, because the Admin level is above what the account may assign. To change your own display name or password, ask a superuser.

## What only a superuser can do

A superuser holds every privilege, including two that no other level has as delivered:

- `superuser:manage` lets the account assign or remove the **Admin** and **Superuser** levels, and change accounts at those levels.
- `domains:manage` lets the account create domains, change a domain's profile, and activate or deactivate a domain, in Configuration ▸ **Domain profiles**. See [Configuration](#configuration).

## When something cannot be read {#read-failures}

Linkx says so when it cannot read what this page needs, instead of showing a guess as fact.

| Where | Message | What happens | What to do |
|---|---|---|---|
| The page, or Existing users | *The users could not be read.* | The list is empty or out of date | Click **Refresh** in Settings |
| Create user or Modify User | *The role and privilege rules could not be read. Until they are read, the levels offered are a guess and privileges by hand are not offered.* | Without the Service's rules, only Analyst and Viewer are offered (all five with `superuser:manage`), and **Privileges** shows the same message | Click **Retry** |
| The Privileges popup, History | *The privilege history could not be read.* | The rest of the popup works | Click **Retry** |
| Domain access | *The domains could not be read.* / *The Service’s answer could not be read.* | **Save domains** stays greyed | Click **Retry** |

Where the Service gives a reason, it is shown instead, for example *You do not have access to do that.* or *Your session expired. Please sign in again.*

## Why a control is greyed or missing {#greyed-and-hidden}

| What you see | Why |
|---|---|
| No pencil and no switch on a card | The account is at a level your account may not assign |
| No switch on your own card | You cannot deactivate yourself |
| Domains shown as plain text, not a link | The account is at a level your account may not assign |
| No domain count on a card | The Service did not send that account's domains |
| Only one level, marked **Current**, in your own Modify User | *You cannot change your own access level.* |
| **Access level**'s round arrow greyed | *You cannot change your own access level.* |
| No **Add** or **Take away** | Nothing is left that your account may give or take, or it is your own account |
| A recorded privilege row with no **Withdraw** or **Give back** | The row says why (see [Rules for privileges by hand](#rules-for-privileges-by-hand)) |
| The Privileges popup greyed | Choose **Keep them** or **Drop them** under Access level first |
| **Save domains** greyed | Pointing at it says why |
| Every button greyed, × does nothing | Linkx is saving; wait for the answer |

## What this page does not do {#not-on-this-page}

- No deleting accounts. Switch an account off instead: it keeps its history and its work.
- No unlocking. The **Locked** mark comes from the Service, and nothing here removes it. Ask your technical support.
- No separate password reset. Set a new password in Modify User (**New password**).
- No paging or sorting. Every account is in one list, in the Service's order; use **Search** and the filter pills.
- No changes to several accounts at once. Each account is changed on its own.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
|---|---|---|
| *That username is already taken.* | Another account has this username (whatever its case) | Choose another username |
| *The username is not accepted: 3 to 120 letters, digits, or . _ @ : -* | The Service refused the username | Use only the accepted characters |
| *The password does not meet the Service’s password rules.* | The Service has stricter rules than the form | Choose a longer, less common password |
| *Your account cannot give that role.* | The level is above what your account may assign | Ask a superuser |
| *Your account cannot change this account.* | The account is at a level above yours | Ask a superuser |
| *That privilege comes with a role only.* | The privilege cannot be given by hand | Change the account's level instead |
| *Your account cannot give or take a privilege it does not hold.* | You do not hold the privilege yourself | Ask an administrator who holds it |
| *… give a reason of at least 10 characters.* | A new change by hand has no reason, or a short one | Type a fuller reason |
| *… the end date is more than 90 days away.* | The end date is too far ahead | Choose a nearer date |
| *… the end date must be tomorrow (UTC) or later.* | The end date is today or in the past | Choose a later date |
| *That would lock you out of your own account.* | The change would remove your own access | Ask another administrator to make it |
| *The account no longer exists.* | It was removed meanwhile | Click **Refresh** in Settings |
| *The Service has not said which privileges this role gives.* | The Service's rules have not loaded | Click **Refresh**, then reopen the form |
| **User not created** or **User not updated** with *… The Service said the request was invalid but gave no reason.* | The Service refused without a reason | Check each field, then try again; if it repeats, contact technical support |
| *The users could not be read.* | The list could not be read | Click **Refresh** in Settings |
| An account has no pencil or switch | It is at a level you may not assign | Ask a superuser |
| You cannot open your own account | You are an Admin without `superuser:manage` | Ask a superuser to change your name or password |
| A character does not appear in the username or password | It is not accepted there, and is dropped as you type | Use the accepted characters |

For every message of this page, see [Messages and what to do](#messages).

## Related

- [Service accounts](#service-accounts)
- [Configuration](#configuration)
- [Reference: limits and privileges](#reference)
- [Messages and what to do](#messages)
