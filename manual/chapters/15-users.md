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
| Add or take away a privilege by hand | `users:manage`, and you must hold the privilege yourself |
| Create domains, change a domain's profile, deactivate a domain | `domains:manage` (Superuser), in Configuration ▸ Domain profiles |

The Service checks every one of these again. What the screen offers is what your account may do; anything else is hidden.

## The Users page

The page opens with four figures and two actions.

| Figure | Means |
|---|---|
| **Users** | Accounts in total |
| **Active** | Accounts that can sign in |
| **Inactive** | Accounts switched off |
| **Locked** | Accounts marked locked by the Service; the note under it counts the superusers |

- **Create user** opens the form for a new account.
- **Existing users** opens the list of accounts.

## Existing users

![Existing users](images/users-existing.png "Each account: its access level, privileges held and domains")

The list shows one card per account. Type in **Search** to find an account by its username, display name, level, privilege, or the words *active*, *inactive* or *locked*. The pills under it filter the list: **All**, **Active**, **Inactive** and **Locked**. The popup's subtitle says how many accounts there are, and its foot says how many are shown.

| Part of a card | Means |
|---|---|
| Initial and username | The account's sign-in name |
| Display name · level | The name shown in the workspace, and the account's level |
| **Locked** | The Service has marked the account locked |
| *18 of 53* | How many privileges the account holds, of all the privileges Linkx knows |
| *+ batch:upload*, *− alerts:feedback* | Privileges added (+) or taken away (−) by hand |
| *2 not from its level* | Privileges the account holds, or lacks, that neither its level nor a change by hand explains. Hover to see which |
| *2 domains* or *All domains* | The account's domain access; click it to change it |
| Pencil | **Edit** the account (Modify User) |
| Switch | **Active** or **Inactive**; changes at once |

An account at a level you may not assign (for example an administrator, when you do not hold `superuser:manage`) shows no pencil and no switch. Its domains are shown, but cannot be changed.

## Access levels

Each account has one access level. The level is the account's role, and the role sets its privileges. The Service decides what each level gives; the number of privileges shows beside each level in the form.

| Level | As described in the form | Typical use |
|---|---|---|
| **Viewer** | Reads System reports, Service evidence and their graphs; changes and exports nothing. | Reviewers and auditors |
| **Analyst** | Connects sources, runs analyses, builds graphs and evidence. | Day-to-day investigation |
| **Manager** | Defined by the Service; its privileges show once chosen. | Team leads: also every task and every alert |
| **Admin** | Everything an analyst does, plus configuration and user management. | System administrators |
| **Superuser** | Every privilege, including the service-level ones. | A small number of trusted owners |

A new account starts at **Analyst**. Only the levels your account may assign are offered; the Service says which they are. For the full list of privileges each level holds, see [Reference: limits and privileges](#reference).

## Create an account

![Create user, step 1](images/users-create.png "The account: username, display name, password twice, and whether it is active")

To create a user:

1. Open **Settings ▸ Users** and click **Create user**.
2. Type the **Username**: at least 3 characters, at most 120. Letters, digits and the characters . _ @ - are accepted. It cannot be changed later.
3. Optionally type a **Display name** (at most 120 characters). It is shown in the workspace instead of the username.
4. Type the **Password**: at least 8 characters, without spaces.
5. Type it again in **Confirm password**.
6. Leave **Active** on so the person can sign in once the account is created, or turn it off to create it switched off.
7. Click **Next**. If a field is wrong, Linkx stays on this step and says what is wrong beside the field.
8. Choose the **Access level**.
9. Optionally open **Privileges** to see what the level gives, and to add or take away privileges by hand (below). Click **Done** to return.
10. Click **Create user**.

Linkx confirms with *User created*. Give the person their username and password through a safe channel.

![Create user, step 2](images/users-create-level.png "The access levels this account may assign, each with its number of privileges")

Each field shows its state at its right end: a circle while empty, a tick when it looks good, and a warning mark with the problem written beside the field's name. The round arrow at the right of each step's title resets that step: **Clear the account fields**, or **Back to the level it started with**.

| Field | Rule | Message when wrong |
|---|---|---|
| **Username** | Required; 3 to 120 characters | *Username is required.* / *Username must be at least 3 characters.* |
| **Display name** | Optional; at most 120 characters | *Display name contains unsupported characters.* |
| **Password** | Required; at least 8 characters; no spaces or control characters | *Password is required.* / *Password must be at least 8 characters.* |
| **Confirm password** | The same as Password | *Type the password again.* / *The passwords do not match.* |
| **Access level** | One level | *At least one allowed role is required.* |

## Change an account

To modify a user:

1. Open **Existing users** and click the pencil on the account's card. The **Modify User** form opens on the account.
2. Change the **Display name** if needed. The **Username** is locked: usernames cannot be changed.
3. To set a new password, type it in **New password** and again in **Confirm password**. Leave both empty to keep the current password.
4. Turn **Active** on or off.
5. Click **Next** to change the **Access level**, or open **Privileges**.
6. Click **Update user**. You can update from either step. **Cancel** returns to Existing users without saving.

Linkx confirms with *User updated*. A change of level or privileges applies from the account's next request; the person does not need to sign in again.

### When the level changes and the account has privileges by hand

If you change the level of an account that has privileges added or taken away by hand, the form asks you to choose under **Access level**:

- **Keep them:** the additions and removals stay on top of the new level. What the new level already gives, or does not give, falls away.
- **Drop them:** the account gets exactly what the new level gives.

Until you choose, the account cannot be updated, and Linkx says *The level changes and the account has privileges by hand: choose to keep or drop them (Access level).*

## Switch an account on or off

To deactivate an account, open **Existing users** and turn its switch off. Linkx confirms with *User deactivated*: the person can no longer sign in. Turn the switch on again to reactivate it (*User activated*). The account, its history and its work are kept.

> **Note:** Use deactivation, not domain access, to block an account. Domain access cannot be set to no domain at all.

## Privileges by hand

On top of the level, single privileges can be **added** to one account or **taken away** from it. Use this for temporary cover or a special assignment, instead of creating a new level. Every change is recorded with who made it, when and why.

![An account's privileges](images/users-privileges.png "What the level gives, what was added or taken away, and what the account holds")

The **Privileges** popup shows, from the top:

- An overview of every privilege, grouped by area, with those the account will hold highlighted. It is read-only.
- The sum: what the level gives, **+** added, **−** taken away, **=** held.
- **Added for this account:** the privileges the level does not give, each with its reason and optional end date.
- **Taken away from the level:** the privileges the level gives that this account does not get, each with its reason.
- **History:** every change by hand, newest first (folded at first).

To add a privilege by hand:

1. Open the account (Modify User), or start a new one, and click **Privileges**.
2. Under **Added for this account**, choose the privilege in **Privilege to add…** and click **Add**.
3. Type the **Reason**: at least 10 characters, at most 300. The counter shows how many you have typed.
4. Optionally choose an end date in **Until**. It must be tomorrow or later, and at most 90 days ahead. The privilege ends at 00:00 UTC on that day.
5. Click **Done**, then **Update user** (or **Create user**).

To take a privilege away, choose it in **Privilege to take away…** under **Taken away from the level**, click **Take away**, type the reason, and update the account.

To undo a change before saving, click **Withdraw** (for an addition) or **Give back** (for a removal). A saved change is marked **Recorded** and shows who made it and when; a change not yet saved is marked **New**.

![Adding a privilege, and the history](images/users-grant-history.png "A new addition with its reason, and the account's history of changes")

### Rules for privileges by hand

- Only privileges the Service allows by hand are offered. `users:manage`, `superuser:manage`, `domains:manage` and `config:write` always come with a level only.
- You can only give or take a privilege your own account holds.
- You cannot change your own privileges.
- If an added privilege needs another one the account would not hold, Linkx warns: *Needs …, which the account would not hold: without it, this does nothing.* Add the missing one too, or choose another level.
- An addition already given by the level, or a removal of something the level does not give, is not offered.

## Domain access

**Domain access** chooses the domains an account may work in. Click the domain count on the account's card (*2 domains* or *All domains*).

![Domain access](images/users-domains.png "The domains an account may work in")

To limit an account to some domains:

1. Click the account's domain count.
2. Turn off **All domains**.
3. Turn on each domain the account may work in. The heading shows how many are chosen.
4. Click **Save domains**.

Linkx confirms with *Domain access saved*. **All domains** gives every domain, including the ones added later.

- It limits the sessions and runs the account can start. Tasks, reports, evidence and alerts of other domains stay visible.
- A change applies from the account's next request. Runs already going are not stopped.
- At least one domain must be chosen: *Choose at least one domain. To block the account, deactivate it.*
- Administrators always have every domain; for them the switches are disabled.
- A domain marked *Inactive: takes no new work* can still be chosen.
- If the Service does not enforce domain access at the moment, the popup says so.

## Your own account

To protect you from locking yourself out:

- You cannot deactivate your own account: *You cannot deactivate your own account. Ask another administrator to do it.*
- You cannot change your own access level.
- You cannot change your own privileges.

## What only a superuser can do

A superuser holds every privilege, including two that no other level has as delivered:

- `superuser:manage` lets the account assign or remove the **Admin** and **Superuser** levels, and change accounts at those levels.
- `domains:manage` lets the account create domains, change a domain's profile, and activate or deactivate a domain, in Configuration ▸ **Domain profiles**. See [Configuration](#configuration).

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *That username is already taken.* | Another account has this username | Choose another username |
| *The username is not accepted: 3 to 120 letters, digits, or . _ @ : -* | The Service refused the username | Use only the accepted characters |
| *The password does not meet the Service's password rules.* | The Service has stricter rules than the form | Choose a longer, less common password |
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
| An account has no pencil or switch | It is at a level you may not assign | Ask a superuser |

## Related

- [Service accounts](#service-accounts)
- [Configuration](#configuration)
- [Reference: limits and privileges](#reference)
- [Messages and what to do](#messages)
