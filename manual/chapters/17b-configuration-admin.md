---
id: configuration-admin
title: Domain profiles and the Activity log
part: Administrators
order: 3.2
summary: Creating domains, changing what a domain is (its profile, with versions and history), switching a domain off and on, and cleaning up a session's artifacts with the record of what was cleaned.
windows: configuration/profiles, configuration/activity
requires: domains:manage, users:manage
---

This chapter covers the last two tabs of the Configuration window. **Domain profiles** is where a superuser creates domains and changes what each domain is. **Activity log** is where an administrator cleans up a session's artifacts and reads what was cleaned.

The other Configuration chapters:

- [Configuration](#configuration): the window, saving, export and import, System, Connections, Tools and Rules.
- [Domains](#configuration-domains): each domain's thresholds, sensitivity, score lineage, columns and column mapping.

## Who can use it {#who}

| Tab | Shown to | What it does |
| --- | --- | --- |
| **Domain profiles** | Accounts with `config:read` and `domains:manage` (the **Superuser** level as delivered) | Creates domains, changes a domain's profile, and activates or deactivates a domain |
| **Activity log** | Accounts with `config:read` and `users:manage` (the **Admin** and **Superuser** levels as delivered) | Previews and queues session cleanups, and lists what was cleaned |

An account without the permission does not see the tab. You see only the parts of this chapter your account can use.

Both tabs save on their own, with their own buttons. The window's footer shows the tab's description: *Create domains and change what each one is: rule set, graph shape, storage.* or *Session cleanup and cleanup audit trail.* **Reload**, **Reset**, **Export** and **Import** in the footer act on the session configuration, not on profiles or the log (see [Configuration](#configuration)).

## Domain profiles {#profiles requires=domains:manage}

![Configuration: Domain profiles](images/configuration-profiles.png "The domain picker, the masthead and a domain's profile")

A domain's *profile* is what the domain is: its name, the rule set its runs use, how its records become a graph, and where its data is kept. Every saved change is a new version of the profile and applies to **new runs only**. Runs that are already going keep what they started with.

A domain's thresholds, scoring, columns and column mapping are not part of the profile. An administrator sets them on the Domains tab (see [Domains](#configuration-domains)).

While the tab loads, it says *Loading the domains…*. If the list cannot be read, it says *The list of domains could not be loaded.* with a **Retry** button. If the Service does not offer domain profiles, the tab says *The Service does not offer this yet. When it does, a superuser creates domains and changes their profiles here.*

### Choose a domain {#profiles-domain}

The row at the top lists every domain, active domains first, then by name. Click one to show its profile. Showing a domain here does not switch your session to it.

| Mark on a domain | Means |
| --- | --- |
| *active* | The domain your session works in |
| *inactive* | The domain is switched off: it takes no new work |

**New domain**, at the end of the row, opens the form to create a domain (see [Create a domain](#profiles-new)).

At first the tab shows your session's domain. If you have unsaved changes to the shown profile and click another domain, Linkx asks **Leave the unsaved changes?**: *The profile of {name} has changes that are not saved. They are dropped if you show another domain.* Click **Drop them** to go on, or cancel to stay.

The masthead above the profile shows:

| Part | What it shows |
| --- | --- |
| Above the name | **Built-in domain** (part of the Service) or **Created domain** (created by a superuser) |
| Name and the line below it | The display name and the description. Without a description: *Id {id}. Runs, evidence and access point at it.* |
| Pill | **Inactive** when the domain is switched off |
| **Rule set** | The rule set new runs use (*for new runs*) |
| **Profile version** | The latest saved version, such as **v2** (*latest*); **—** (*as built in*) when no version was ever saved |
| **Domains** | How many domains there are, and how many of them were created (*{n} created*) |
| **Inactive** | How many domains are switched off (*take no new work*) |

### Change a profile {#profiles-edit}

The **Profile** block shows the domain's fields in groups. Hover over a group's name to read what it holds.

| Group | Field | What it does (the field's ⓘ) |
| --- | --- | --- |
| **About** | **Display name** | What every screen calls the domain. No two domains share one. At most 120 characters |
| | **Description** | What the domain is for. At most 1,000 characters |
| | **Rule set** | The detection rules new runs use. Running runs keep theirs. Choose one of the rule sets the Service offers |
| **Graph** | **Source column** | The node a relationship starts from in the graph |
| | **Target column** | The node a relationship ends at |
| | **Relationship name** | The name of the link between them |
| | **Node label** | The label of the nodes in the graph |
| | **Date column** | A field the column mapping fills or the data has |
| **Storage** | **Storage databases** | One per line. The address and login stay in the connection settings |
| | **Storage database in use** | One of the storage databases |
| | **Storage tables** | One per line |
| | **Storage tables in use** | Some of the storage tables |
| | **Storage path** | Where the domain’s files are kept |
| **Other** | Any further field | Further fields the Service sends |
| **Patterns (shown only)** | | The patterns the rule set produces. They change only with another rule set. *None named.* when the Service names none |

How the fields are shown:

- Each field has a badge saying where its value comes from: **Built in** (from the Service's code) or **Superuser** (changed by a superuser). The badge's ⓘ says what the field does and where its value comes from.
- A field the Service does not let you change is marked *shown only*, and its value is shown as text.
- The Service says what kind of value each field takes: a choice from a list, a switch, a number, a text, or a list of names. In a list of names, type one name per line; a comma also separates names.
- Names that go into graph queries and storage (the **Graph** fields, the storage databases and tables) take letters, digits and _ only.
- A changed field is highlighted.

To change a profile:

1. Choose the domain at the top.
2. Change the fields. A field with a wrong value says what is wrong under it, for example *Display name is at most 120 characters.*
3. Optionally click **Preview** to see what saving would change.
4. Click **Save N changed** (for example **Save 2 changed**), read the confirmation, and click **Save new version**.
5. Linkx confirms with **Profile saved**: *New runs in this domain use it.*

When you change the **Rule set**, the field says *New runs only. Thresholds and columns stay as the admin set them.* The domain's thresholds, scoring, columns and column mapping were made for the old rule set, and the Service may warn of this before and after the save (see [Preview and save](#profiles-save)). Check them on the Domains tab afterwards.

#### Back to built in {#profiles-built-in}

On a built-in domain, a field a superuser changed shows **Back to built in**. Click it to return the field to the Service's own value. The field then says *The built-in value, once saved.* Nothing changes until you save. Created domains have no built-in values, so they have no **Back to built in**.

#### Unsaved changes {#profiles-draft}

Your unsaved changes are kept for each domain while you go to another tab of the window, or close the window and open it again. They are kept in this page only: reloading the page or signing out drops them. Showing another domain asks first (see [Choose a domain](#profiles-domain)).

To drop your changes, click **Discard changes** (shown only while something is changed). Linkx asks **Discard your changes?** and names them: *One unsaved change to the profile of {name} will be dropped: {field}: {from} → {to}.* (or *N unsaved changes …*). Click **Discard changes** to drop them all.

### Preview and save {#profiles-save}

**Preview** asks the Service what saving would change, without saving. It is shown when the Service keeps versions of the profile. The popup **Saving would change** lists each field as *{field} {from} → {to}* (or *Nothing.*), with any warning of the Service in red below, and says *Nothing is saved yet.* Click **Close**, then save on the page.

**Save** and **Preview** are greyed while nothing is changed, while a field has a problem, and while Linkx is busy (**Checking…**, **Saving…**).

The save confirmation is titled **Change the profile of {name}?** and says: *New runs in this domain use it; running runs keep what they started with.*, followed by each change (*{field}: {from} → {to}*; a field put back reads *the built-in value*). When you change the rule set, Linkx asks the Service first and adds its warnings after *Note:*, for example: *The thresholds, scoring, columns and column mapping saved for this domain were made for {old rule set}, not {new rule set}.*

After the save, each warning of the Service also shows as a notice, **Check the domain’s settings**.

| Notice | What happened |
| --- | --- |
| **Profile saved**: *New runs in this domain use it.* | The new version is saved |
| **Profile not saved**: the reason, or *The profile could not be saved.* | The Service refused the save. A field it refused is marked *The Service refused this value.* |
| **No preview**: the reason, or *The Service could not show what would change.* | The Service refused the preview |

### When someone else saved first {#profiles-conflict}

Each save names the version you started from. If another superuser saved a new version in the meantime, Linkx does not overwrite it:

- On **Save**: **Not saved**: *{user} saved another version meanwhile. Your changes are kept: check them, then save again.*
- On **Preview**: **Changed meanwhile**: *Someone saved another version of this profile. Check your changes against it.*

The fields then show the other version, and your changes stay on top of it. When the Service announces a change by someone else while the profile is open, it is read again in the same way. While you have changes, the block says: *Someone saved another version since you began. The values below are theirs; your changes are kept until you discard them.*

Check your changes against theirs, then save again, or click **Discard changes**.

### Profile history {#profiles-history}

The **Audit trail** block lists every saved version of the profile, newest first: **Version**, **Updated by**, **Date** and **Changed**. **Changed** says what was done (**Created**, **Changed**, **Deactivated** or **Activated**), the fields it changed, and the reason given, for example *Deactivated · “Merged into the retail domain”*. A domain whose profile was never saved shows no **Audit trail** block.

If the history cannot be read, the block says *The history could not be read: {reason}.* Click **Retry** to read it again.

### Deactivate or activate a domain {#profiles-active}

An inactive domain takes no new work: no new searches, dataframes or runs. Runs that are going go on, and its runs, evidence and reports stay readable. While a domain is inactive, its profile says: *This domain takes no new work: no new searches, dataframes or runs. Its runs, evidence and reports stay readable; switch it on to take work again.*

The switch at the end of the **Profile** block's buttons shows **Active** or **Inactive**.

To deactivate a domain:

1. Choose the domain and click the **Active** switch.
2. In **Deactivate {name}?**, type the **Reason**: why it is deactivated, 1 to 500 characters. The reason is kept in the domain's history.
3. Click **Deactivate**. It is greyed until you type a reason.
4. Linkx confirms with **Domain deactivated**: *{name} takes no new work. Its records stay readable.*

To activate it again, click the **Inactive** switch, type the reason in **Activate {name}?** and click **Activate**. Linkx confirms with **Domain activated**: *{name} takes new work again.*

The Service refuses to deactivate a domain that still has work tied to it, such as the default domain. Linkx shows **Not changed** with the reason, for example *This domain still has work tied to it, so it cannot be deactivated. Used by: it is the default domain (monitoring, and every request that names none); the parent’s alert runs use it.*

### Create a domain {#profiles-new}

![New domain](images/configuration-new-domain.png "The New domain form: id, display name, description, rule set and the domain to copy")

A new domain runs on a rule set that exists, and starts as a copy of a domain on that rule set.

**New domain** is greyed, with the reason on hover, while it cannot be used:

| Reason on hover | What to do |
| --- | --- |
| *Rule sets are loading.* | Wait a moment |
| *The rule sets could not be read: {reason}. Reload to try again.* | Open the tab again, or reload the page |
| *The Service sent no rule sets.* | A domain cannot be created until the Service offers a rule set |

To create a domain:

1. Click **New domain**.
2. Type the **Id**: 2 to 40 lower case letters, digits or _. Capitals are made lower case as you type. The id can never be changed afterwards.
3. Type the **Display name**: what every screen calls it. No two domains share one.
4. Optionally type a **Description**: what it is for, at most 1,000 characters.
5. Choose the **Rule set**. Its help names the fields it needs and the patterns it produces.
6. Choose the domain to **Start as a copy of**: its thresholds, scoring, entity lists, presets, columns and column mapping are copied. Only domains on the chosen rule set are offered; an inactive one is marked *(inactive)*.
7. Optionally click **Preview**. The popup **The Service would create** lists the new profile's fields and **Copied from** the domain, with what is copied, and says *Nothing is saved yet.* Click **Close**.
8. Click **Create domain**.
9. Linkx confirms with **Domain created**: *{name} starts as a copy of {domain} ({what was copied}). An admin can now tune its thresholds and columns on the Domains page.* The new domain is then shown.

Each field shows its state at its right; hover over the mark to read *Required.*, *Optional.* or *Looks good.* A wrong value is named beside the field's name once you type, or for every field when you click **Preview** or **Create domain**:

| Field | Message | Why |
| --- | --- | --- |
| **Id** | *Give the domain an id.* | The id is empty |
| | *The id is 2 to 40 lower case letters, digits or _.* | The id has other characters, or is too short or too long |
| | *A domain with this id exists.* | The id is taken |
| | *This id is another name of an existing domain.* | The Service already reads this id as a domain (for example **banking**, **mfi** or **telecom**) |
| | *Taken, or another name of a domain.* | The Service refused the id |
| **Display name** | *Give the domain a display name.* | The name is empty |
| | *Another domain has this name.* | The Service refused the name |
| **Rule set** | *Choose a rule set.* | No rule set is chosen |
| **Start as a copy of** | *No domain uses this rule set.* | There is no domain to copy on that rule set |
| Any field | *Refused by the Service.* | The Service refused the value |

When the Service refuses, Linkx also shows **No preview** or **Domain not created** with the reason, such as *A domain with this id, or with this id as another name, exists already.* or *Another domain has this display name.*

To close the form, click **Cancel** or ×, or press [[Esc]]. If you have typed something, Linkx asks **Close the new domain form?**: *What you typed is not kept, and no domain is created.* Click **Close the form** to close it.

### Limits {#profiles-limits}

| Limit | Value |
| --- | --- |
| Domain id | 2 to 40 lower case letters, digits or _; never changes |
| Display name | 120 characters; no two domains share one |
| Description | 1,000 characters |
| Reason to deactivate or activate | 1 to 500 characters |
| Changes listed in a confirmation | 12; the rest are counted (*and N more*) |
| Profile history | The latest 50 versions |

For every limit in the application, see [Reference](#reference).

### Troubleshooting {#profiles-troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| *The profile could not be loaded. The profile is unknown, so it cannot be edited.* | The Service did not send the profile | Click **Retry** |
| *The Service’s answer was not a domain profile. The profile is unknown, so it cannot be edited.* | The Service's answer was not a profile | Click **Retry**; if it stays, tell the Service's team |
| **Save** greyed | Nothing is changed, a field has a problem, or Linkx is busy | Change a field, or put right the field marked in red |
| No **Preview** button | The Service keeps no versions of this profile | Save; the confirmation lists the changes |
| **Not saved**: *… saved another version meanwhile.* | Another superuser saved first | Check your changes against theirs and save again |
| *This part of a domain’s profile cannot be changed from a screen.* | The field cannot be changed from a screen | Leave it as it is |
| *Your account lacks the “domains:manage” permission.* | The account no longer holds the permission | Ask an administrator |
| **Not changed**: *This domain still has work tied to it, so it cannot be deactivated.* | The domain is the default domain, or alert runs or a service account use it | Move that work to another domain first |
| **Deactivate** greyed | No reason is typed | Type the reason |
| **New domain** greyed | The rule sets are loading or could not be read | Hover over it for the reason |
| *The history could not be read: …* | The Service did not send the history | Click **Retry** |
| No **Audit trail** block | The profile was never saved | Nothing to do |

For every message in the application, see [Messages and what to do](#messages).

## Activity log {#activity requires=users:manage}

![Activity log](images/configuration-activity.png "Manual cleanup, and the record of what was cleaned")

A session's *artifacts* are what its work leaves on the Service: dataframes, graphs and graph tool (Neo4j) data. A cleanup removes them. The Activity log lets you clean up a session by hand and shows the record of every cleanup.

The masthead shows four figures:

| Figure | What it counts |
| --- | --- |
| **Log entries** | Cleanups in the log that match the filters |
| **Succeeded** | Cleanups on this page that succeeded |
| **Failed** | Cleanups on this page that failed |
| **Artifacts removed** | Artifacts the cleanups on this page removed |

### Clean up a session {#activity-cleanup}

The **Manual cleanup** block has these fields:

| Field | What it does |
| --- | --- |
| **Session ID** | The session to clean up. It starts with the session shown in the window's header. Letters, digits and _ . : - only, at most 128 characters |
| **Cleanup type** | **Auto** (the Service decides), **Session**, **Session tree**, **Window**, **Run** or **Neo4j session** |
| **Run ID** | Optional: one run of the session. The same characters as the Session ID |
| **Preserve session configuration** | On (the default): keep the session's saved configuration; only its artifacts are removed |

To clean up a session:

1. Under **Manual cleanup**, type the **Session ID**, choose the **Cleanup type** and, optionally, type the **Run ID**.
2. Leave **Preserve session configuration** on to keep the session's saved configuration.
3. Optionally type a **Reason**; it is kept with the cleanup and its audit entry.
4. Click **Preview cleanup**. Nothing is removed: the preview is queued like a cleanup. Linkx says *Preview queued: what it would remove shows in its entry under Cleanup activity once it has run (Refresh).* Refresh **Cleanup activity** after a moment and read the entry.
5. Read the entry, then click **Queue cleanup**.
6. Linkx asks **Queue cleanup?**: *Queue cleanup for {run or session}? Session artifacts will be removed.* Click **Queue cleanup**.
7. Linkx says *Cleanup queued.* The Service removes the artifacts.

The result under the form shows:

| Line | Means |
| --- | --- |
| **Type** | The cleanup type the Service used (*auto* when it did not say) |
| **Status** | The cleanup's status, as the Service gives it (*unknown* when it did not say) |
| **Dry run** | *yes* for a preview, *no* for a queued cleanup |
| **Cleanup ID** | The cleanup's number, when the Service gives one |
| **Artifacts** | How many artifacts it would remove (a preview) or removes, when the Service says |

Below the result, Linkx lists the artifacts the Service named, each as its kind and name: the first 50, then *and N more*. When the Service names none, only the lines above are shown: the preview cannot then say which artifacts would be removed.

After a preview or a cleanup, **Cleanup activity** below shows the log of that session, from its first page.

Problems with the form show in red under it:

| Message | Why |
| --- | --- |
| *Provide a valid session ID before cleanup.* | The Session ID is empty |
| *Session ID: only letters, digits and _ . : - are accepted.* (or *Run ID: …*) | The id has another character, such as a space or a slash |
| *Session ID: at most 128 characters.* (or *Run ID: …*) | The id is too long |
| *Cleanup type is not valid.* | The cleanup type is not one of the list |
| *Cleanup request failed.*, or the reason for a refusal | The Service refused or did not answer |

### Cleanup activity {#activity-list}

**Cleanup activity** lists what was cleaned, newest first.

| Column | What it shows |
| --- | --- |
| **Created** | When the cleanup was made |
| **Session** | The session it cleaned |
| **Type** | The cleanup type |
| **Status** | The status the Service gives; successes and failures are marked in colour |
| **Owner** | The number of the user who owns the session |
| **Artifacts** | Removed of found, such as *3/4* |
| **Error** | The Service's error, if it failed; hover to read it whole |

To filter the list:

1. Type any of the filters: **Session ID**, **Cleanup type** (for example *window*) and **Status** (for example *succeeded*). Type the values as the Service writes them; they are not chosen from a list.
2. Set the **Limit**: rows per page, a whole number from 1 to 100. Empty means 20.
3. Click **Refresh**. The list shows the first page that matches.

The range above the list says which rows are shown, such as *1–20 of 57*. **Prev** and **Next** page through the rows of the last **Refresh**, with the filters applied then; filters typed since are used at the next **Refresh**. They are greyed at either end and while the list loads.

While the list loads, it says *Loading cleanup activity…*. With nothing to show: *No cleanup activity found.* If the list cannot be read, the block says *Could not load cleanup activity logs.* or the reason for the refusal. A **Limit** outside 1 to 100 is marked, the block says *Limit: a whole number from 1 to 100.*, and nothing is loaded.

### Troubleshooting {#activity-troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| *Provide a valid session ID before cleanup.* | The Session ID is empty | Type the Session ID |
| *Session ID: only letters, digits and _ . : - are accepted.* | The id has a space, a slash or another character | Copy the id again, without the extra characters |
| The preview lists no artifacts | The Service did not name them | Read **Artifacts** for the count, if given; check **Cleanup activity** after the cleanup |
| *Limit: a whole number from 1 to 100.* | The limit is outside the range or not a whole number | Type a number from 1 to 100, or leave it empty for 20 |
| **Next** shows rows that do not match the filters you typed | **Next** keeps the filters of the last **Refresh** | Click **Refresh** to apply the new filters |
| *No cleanup activity found.* | Nothing matches the filters | Clear the filters and click **Refresh** |
| *Could not load cleanup activity logs.* | The Service did not answer | Click **Refresh** |
| *Your account lacks the “users:manage” permission.* | The account no longer holds the permission | Ask an administrator |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [Configuration](#configuration)
- [Domains](#configuration-domains)
- [Users and privileges](#users)
- [Service accounts](#service-accounts)
- [Reference: limits and privileges](#reference)
- [Messages and what to do](#messages)
