---
id: profile
title: Your profile
part: General
order: 6
summary: The Settings window, and Settings ▸ Profile, where you check who you are signed in as and what your account may do.
windows: window/settings, settings/profile
---

Settings ▸ **Profile** shows the account you are signed in with: your name, your access level, the domain you work in, and every permission your account holds or does not hold. Use it whenever a window or a button you expect is missing: the profile shows whether your account includes it.

The profile is read-only. Your administrator changes your account; see [Users and privileges](#users).

## Who can use it {#who-can-use-it}

Everyone, including view-only accounts. It needs no special access.

## The Settings window {#settings-window}

The Settings window holds your profile, your preferences and, for administrators, the workspace's administration. Open it with **Settings** on the launcher. Its header reads **Settings**, with the line *Your profile, preferences and workspace administration.*

It opens on **Profile**. A Settings window brought back with your last workspace opens on the tab it showed; if your account may no longer see that tab, it opens on **Profile** instead.

The tabs run down the left. Each shows its name and, under it, a short line on what it is for:

| Tab | Line under the tab | Shown to | Contents |
| --- | --- | --- | --- |
| **Profile** | *Review identity, access, and current session details.* | Everyone | This chapter |
| **Preferences** | *Adjust local workspace behaviour and visual motion.* | Everyone | Your own choices. See [Your preferences](#preferences) |
| **Linkx Vigilance** | *xVigilance engine health, audit runs and findings.* | Every account except view-only | See [Linkx Vigilance](#linkx-vigilance) |
| **Users** | *Manage analyst accounts, roles, and permissions.* | Accounts that manage users | See [Users and privileges](#users) |
| **Service Accounts** | *Control service clients and generated secrets.* | Accounts that manage users | See [Service accounts](#service-accounts) |
| **Integration** | *Keep the interface and Service contract notes in view.* | Accounts that manage users | See [Integration notes](#integration) |

A tab your account cannot use is not shown at all; it is never shown greyed out.

Other parts of the window:

| Part | Where | What it does |
| --- | --- | --- |
| **Session** | Top right | The number of the analysis session this window belongs to. Point at it to read the whole number. **Not started** means this window has no session yet |
| Help button (**Help for this window**) | Window header, or the dock bar when docked | Opens Help at the chapter of the tab you are on, for example this one on **Profile** |
| Footer line | Bottom left | The line of the open tab, as under its name |
| **Refresh** | Bottom right | Reads this window's session number again and, on the administration tabs, reloads their lists |
| **Log out** | Bottom right | Signs you out, as **Sign out** on the launcher does: Linkx asks first when analyses are still running. See [Locking and signing out](#lock-and-sign-out) |

The **Session** chip shows only this window's own session. Another browser tab, or another account signed in on this computer, never changes it.

## Reading your profile {#reading-your-profile}

![Settings, Profile](images/profile.png "Your profile, with the permissions opened")

### The header

| Part | What it shows |
| --- | --- |
| The initial | The first letter of your display name |
| Name | Your display name. Without one, your username (or the client ID of a service account); **unknown** when Linkx has neither |
| Under the name | Your username and the account type (**user**, or **service** for a service account) |
| Status | **Active**, **Locked** or **Inactive** |
| **Authenticated** | You are signed in with a valid sign-in. **No token** means the sign-in is missing |

### The figures

| Figure | Meaning |
| --- | --- |
| **Permissions** | How many permissions your account holds, of all the permissions there are |
| **Roles** | How many access levels (roles) your account has, and their names; **none assigned** when it has none |
| **Areas** | How many areas you have at least some access to, of all areas |
| **Domain pillar** | The domain your session works in, for example **Bank Transactions**. **Not known yet** means neither the session nor your account names a domain yet |

### Account

The **Account** block shows your **Email**, **Locale** and **Time zone**. A value the account does not hold shows as **Not provided**. When the account has no time zone, the one of this computer is shown.

### Permissions

The **Permissions** card starts folded, every time you open the tab. Folded, it sums up your access in one sentence, for example "Full access to 7 areas, partial access to 2 areas, no access to 3 areas.", and lists each area with how many of its permissions you hold. Point at an area to read its standing, for example "Graph: full access". When your account holds no permission at all, the card says "No permissions to show."

![The permissions summary](images/profile-summary.png "Folded: one line per area, with how many of its permissions you hold")

To see every permission:

1. Choose the arrow at the left of **Permissions** (**Expand permissions**).
2. Read each area's row. A permission you hold is ticked; one you do not hold is struck through. The legend **Granted** and **Not granted** explains the marks.
3. Point at a permission to see its exact name, for example `graph:create · granted`. Quote that name when you ask your administrator for access.
4. Choose the arrow again to fold the card.

### The permission areas

| Area | Its permissions control |
| --- | --- |
| **Session** | Starting and reading an analysis session |
| **Configuration** | Reading and changing the configuration, and managing domains |
| **Source** | Creating Source windows and connecting or disconnecting sources |
| **Graph** | Creating, reading and linking graphs |
| **Batch** | Uploading files and querying stored data |
| **Analysis** | Running analyses and overriding columns or the column mapping |
| **Reports** | Reading reports and creating evidence |
| **Alerts** | Reading all STR alerts, sending feedback, and taking alerts in |
| **Tasks** | Reading everyone's tasks |
| **Admin** | Managing users |
| **Auth** | Verifying sign-ins |

An area's colour says whether you have full, partial or no access to it. Permissions your account holds that are not in this list appear under an area of their own, such as **Evidence** in the picture above.

## Checking whether you can do something {#check-access}

To find out why a window or button is missing:

1. Open **Settings** ▸ **Profile**.
2. Choose **Expand permissions**.
3. Find the area of the window, for example **Graph** for the Graph window.
4. Point at the struck-through permission to read its name.
5. Ask your administrator for that permission, quoting its name.

If a change your administrator made does not show yet, sign out and sign in again.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **Domain pillar** shows **Not known yet** | No domain is set for your session or your account yet | Nothing is wrong with your account. If you expect a domain, ask your administrator which one your session should use |
| **Session** shows **Not started** | This window has no analysis session yet | Nothing to do; it shows the number once a session starts. Choose **Refresh** to read it again |
| The name reads **unknown** | Your account has no display name, username or client ID that Linkx could read | Sign out and sign in again; if it stays, ask your administrator |
| **Email**, **Locale** or **Time zone** shows **Not provided** | Your account does not hold that detail | Ask your administrator if it should |
| A window is missing from the launcher, but the permission is ticked | The window needs more than one permission, or your account is view-only | Check the other permissions of the area; see [The workspace](#workspace) |
| The status shows **Locked** or **Inactive** | Your account was locked or turned off | Ask your administrator |
| **No token** | The sign-in is missing or ended | Sign out and sign in again |
| **Users**, **Service Accounts** and **Integration** tabs are missing | Your account does not manage users | This is expected for non-administrators |
| **Linkx Vigilance** is missing | Your account is view-only | This is expected for view-only accounts |

## Related {#related}

- [Your preferences](#preferences)
- [Integration notes](#integration)
- [The workspace](#workspace)
- [Users and privileges](#users)
- [Locking and signing out](#lock-and-sign-out)
