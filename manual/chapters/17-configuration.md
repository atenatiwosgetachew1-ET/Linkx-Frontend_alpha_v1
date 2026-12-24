---
id: configuration
title: Configuration
part: Administrators
order: 3
summary: The domain, connections, tools, rules and each domain's thresholds, sensitivity, score lineage, columns and mapping.
windows: window/configuration, configuration/system, configuration/connections, configuration/tools, configuration/rules, configuration/domains, configuration/profiles, configuration/activity
requires: config:read
---

The Configuration window holds the shared settings that Source windows, quick analyses and alert analyses start from: the active domain, the connections, the graph tool, the analysis rules, and each domain's detection settings. Administrators change them; other accounts see only what they may read or change for themselves.

## Who sees what

The window opens from the launcher for any account that holds `config:read`. Inside it, each tab is shown only when the account can read or do something there.

| Tab | Shown to | What can be changed |
|---|---|---|
| **System** | `config:read` | Administrators: everything. Analysts: the domain pillar only (with `analysis:run`). Viewers: nothing |
| **Connections** | Administrators; analysts with `columns:override` see it as **Your columns** | Administrators: the endpoints and their own columns. Analysts: their own columns |
| **Tools** | Administrators | The graph tool's connection |
| **Rules** | Administrators | The active rule, classified entities, formatting rules and profile mapping |
| **Domains** | `config:read` | Accounts with `users:manage`: each domain's settings. Others read them |
| **Domain profiles** | `domains:manage` (Superuser) | Creating domains, changing a domain's profile, activating and deactivating it |
| **Activity log** | `users:manage` | Previewing and queuing session clean-ups |

In this chapter, *administrator* means an account that holds `config:read`, `config:write` and `users:manage` (the **Admin** and **Superuser** levels as delivered). `config:write` without `users:manage` changes nothing shared: such an account sees what a reader sees.

![Configuration as an analyst sees it](images/configuration-reader.png "An analyst sees System (the domain pillar), Your columns and Domains")

The header shows the **Session** and the active **Domain**. The footer says whether there are unsaved changes, and holds the actions:

| Button | Who | What it does |
|---|---|---|
| **Reload** | Everyone | Loads the saved session configuration again |
| **Reset** | Administrators | Loads the default configuration for this session, after a confirmation |
| **Export** | Administrators | Saves the configuration as an encrypted file |
| **Import** | Administrators | Loads an encrypted configuration file |
| **Save** | Administrators, on System, Connections, Tools and Rules | Saves the changes on those tabs |

Domains, Domain profiles and Activity log have their own buttons and save on their own.

## Save, reload and reset

Changes on the System, Connections, Tools and Rules tabs are kept as a draft until you click **Save**. While there are unsaved changes, the footer says *Unsaved changes. Save to apply them to the session and new Source windows.* The draft survives switching tabs and docking, but not reloading the page.

To save the configuration:

1. Make your changes on one or more of the four tabs.
2. Click **Save**.
3. If someone else saved the domain's profile mapping or formatting rules since you opened them, Linkx asks: **Keep mine** replaces theirs with yours; **Take theirs** loads theirs, and you save again to keep your other changes.
4. Linkx confirms with *Configuration saved*.

Changes apply to new connections and Source windows. Runs already sent keep the configuration they were queued with.

If a storage or tool address changed, the Service drops the password saved for the old address, and Linkx says *Saved password cleared*: enter the password again.

To start again from the defaults, click **Reset** and confirm. It replaces the current settings for every Source window of the session, and discards unsaved changes.

## Export and import {#export-import requires=config:write+users:manage}

An exported configuration is an encrypted `.lxac` file. Use it as a backup, or to move a configuration to another session.

![Export configuration](images/configuration-export.png "The encryption password, typed twice")

To export the configuration:

1. Click **Export**. If you have unsaved changes, Linkx reminds you that export uses the saved configuration: save first to include them.
2. Type an **Encryption password**: at least 12 characters, at least 5 of them different, and no space at either end.
3. Type it again in **Confirm encryption password**.
4. Click **Export**. The file is downloaded, and Linkx confirms *Configuration exported*.

The password cannot be recovered. Keep it safe, apart from the file. The file holds your own columns of the session, if you have any.

To import a configuration:

1. Click **Import** and confirm if you have unsaved changes: they will be discarded.
2. Choose the `.lxac` file. Linkx checks it is a Linkx encrypted configuration file.
3. Type the **Decryption password** and click **Import**.
4. Linkx confirms *Configuration imported*.

Column lists in the file that differ from the domain's become your own columns (Connections ▸ **Own columns**, where they can be restored).

## System {#system}

![Configuration: System](images/configuration-system.png "The active domain, the timeout policy and the services")

The top of the System tab shows the **Domain pillar (session)**: the active domain, whether it is **Configured**, and its target database, storage port, date field, source and target columns, storage path and tables.

**Switch domain pillar** lists the domains your account may work in, each marked **Ready** or **Unconfigured**. Click one to switch the session to it. Switching takes effect at once for the session and every Source window; the Service re-projects the database catalogs, ports, storage paths and column mappings. If there are unsaved changes, Linkx asks first, because switching discards them.

### Session timeout policy {#session-timeout-policy requires=config:write+users:manage}

The organisation's limits for idle sessions. Each person may choose shorter times for themselves in [Preferences](#preferences).

| Field | Range | Means |
|---|---|---|
| **Warn after** | 0 to 1,439 minutes | Minutes without activity before the idle warning shows |
| **Lock after** | 1 to 1,440 minutes | Minutes without activity before the session locks |
| **Log out after** | 1 to 1,440 minutes | Minutes without activity before the account is logged out |

The Service says which of these may be changed; the others are shown but disabled.

### Services {#services requires=config:write+users:manage}

| Switch | Who sees it | Means |
|---|---|---|
| **Auto fill fields** | Administrators | Fill Source window fields from this configuration |
| **External access** | Accounts with `config:write` **and** `users:manage` | An emergency switch: off refuses every service account and external party at once |

With **Auto fill fields** on (the default), a new Source window starts with its fields filled from this configuration: the broker, storage tables, source and target columns and search endpoints. With it off, the fields start empty and the window says "Auto fill is off, so saved values are not filled in for you." The change applies to Source windows opened after you save.

### External access {#external-access requires=config:write+users:manage}

![Configuration: the Services block](images/configuration-external-access.png "Auto fill fields and the External access switch")

**External access** is for emergencies, such as a suspected leak through an outside connection. Turning it off cuts every outside party off at once, instead of deactivating service accounts one by one. It is saved by the Service at once, not with **Save**, and the Service applies it within a few seconds.

While it is off:

| What | What happens |
|---|---|
| Requests made with a service account's credentials (alert intake, launch tickets, every other call) | Refused with *External access is turned off.* New service tokens are refused too |
| Calls with the external API key, and the parent's older shared-secret sign-in | Refused |
| Live connections opened by service accounts | Closed within a few seconds |
| Feedback on an STR alert | Kept, and sent when access is back on. The analyst sees *External access is turned off; the feedback is sent when it is turned back on.* |
| Evidence versions announced to the parent | Not announced if access is still off after about 20 minutes; the parent reads the version list instead |
| Link-analysis results sent back to outside callers | Not sent. The results are kept for 2 hours, and the caller asks again |
| People signed in to Linkx (also through the parent's single sign-on) | Go on working, so administrators can investigate |
| Work already running | Runs to its end. Its results stay in Linkx; nothing it would send out leaves |
| The data sources Linkx reads (Elasticsearch, Kafka, storage, the graph tool) | Unaffected |

To turn external access off:

1. Open **Configuration** ▸ **System** and find **Services**.
2. Turn **External access** off.
3. Type the **Reason** (up to 500 characters), for example "Suspected leak on the alert intake endpoint".
4. Click **Turn off**.

To turn it back on, turn the switch on, type the reason, and click **Turn on**. Held feedback is sent within a minute.

Every change is written to the Service's security audit: who, when, from which address and browser, on or off, and the reason. While it is off, the switch says since when, by whom and why.

Accounts holding `users:manage` or `config:write` also see a line at the top of the workspace while external access is off, so it is not forgotten after the incident:

![The workspace while external access is off](images/workspace-external-access-off.png "External access is off: since when, by whom and why")

> **Warning:** the switch stops traffic; it does not withdraw credentials. Service-account tokens already issued are refused while it is off, and work again when it is back on, until they expire (60 minutes). If a secret may have been stolen, also deactivate that service account or change its secret (see [Service accounts](#service-accounts)) before turning access back on.

> **Note:** while the shared automatic sign-in is in use, anyone who reaches Linkx signs in as the shared administrator and could turn external access back on; the audit then names that account, not a person. This ends when the parent's single sign-on replaces the automatic sign-in.

## Connections {#connections requires=config:write+users:manage,columns:override+analysis:run}

![Configuration: Connections](images/configuration-connections.png "Broker, storage and search endpoints offered to Source windows")

The endpoints offered to Source windows, saved with the configuration.

| Section | Fields |
|---|---|
| **Broker** | Kafka **IP address** and **Topic** offered to realtime Source windows; each list has a box for a custom value |
| **Storage** | **IP address** and **Database**; ports for **Hadoop RPC**, **Hadoop Web**, **Spark**, **Hive** and **API**; the **Storage path** searched by the Storage step; the **Tables** (comma separated) |
| **Search** | The **API search endpoint**, and the Elasticsearch and Hive fuzzy and strict endpoints |
| **Large searches** | **Large search retrieval**: **Hive / Spark query** or **Elasticsearch scroll**; with scroll, the **Elasticsearch scroll limit** |

### Own columns

At the foot of Connections (or alone, as **Your columns**, for an analyst), **Own columns** sets the search and fetch columns you use in the active domain, for your own work only:

- **Fetch columns:** what a search reads from the source.
- **Search columns – strict:** where an exact search looks.
- **Search columns – fuzzy:** where a fuzzy search looks.

It needs `columns:override`. What you make from a search under your own columns (runs, evidence, reports, snaps, prints and exports) says so. **Restore** puts one list back to the domain's; **Restore all** puts them all back.

## Tools {#tools requires=config:write+users:manage}

![Configuration: Tools](images/configuration-tools.png "The graph tool's address, sign-in and data")

The graph tool (Neo4j) defaults used when Source windows connect a tool.

| Section | Fields |
|---|---|
| **Connection** | **Tool**, **URL address** (for example `bolt://host:7687`), **Protocol port**, **Web UI port** |
| **Sign-in** | **Username** and **Password**. A saved password shows *saved*; type to replace it, leave empty to keep it, or click **Clear** to remove it on save |
| **Data** | The **Database** and **Tables** (comma separated) the tool works on |

## Rules {#rules requires=config:write+users:manage}

![Configuration: Rules](images/configuration-rules.png "The active rule, the column mapping, classified entities and more")

| Section | What it holds |
|---|---|
| **Active rule** | The rule the session applies by default. Choose it in **Change the active rule**. **Manage rules** opens Libraries, where rules are uploaded and removed |
| **Column mapping** | Which source column is which field of the domain, with where each row comes from. It is changed in Domains: **Open in Domains** goes there |
| **Classified entities** | Trusted and risk lists (below) |
| **Formatting rules** | The conditional formatting every Graph window of this domain applies, below its own rules. **Edit rules…** opens the editor |
| **Profile mapping fields** | What the actor profile card shows when a node is clicked: the **Portrait** property and the **Full name**, **ID**, **Acc No.**, **Tel** and **Address** properties, each with a **Shown** switch. **Show the actor profile on node click** turns the card on or off |

### Classified entities

Each row has an **Entity name**, a **Key**, a **Value**, a **Category** and a **Pass through** switch. The category decides the list: a category that names a risk (**Risk**, **PEP**, **Sanction**, and for call data **SIM_BOX**, **WANGIRI**, **HIGH_RISK**) is a risk; any other is trusted. A trusted entry is passed through when its switch is on (**Passing**); a risk is never passed through. **Add row** adds an entry; for call data, **Load emergency presets** adds the emergency hotlines (911, 994, 991 and 980) that are not there yet.

> **Note:** Passwords, and the trusted and risk lists, can only be changed by an administrator.

## Domains {#domains}

![Configuration: Domains](images/configuration-domains.png "A domain's thresholds, sensitivity, score lineage, columns and mapping")

The Domains tab shows what detection uses for everyone in a domain. Choose the domain at the top; looking at a domain does not switch the session to it. The figures show the number of **Thresholds**, the **Latest version** and who saved it, the number of **Typologies** and of **Score tiers**.

Each domain has five parts, each saved on its own. A part with unsaved changes is marked *unsaved* on its tab. Only accounts with `users:manage` can change them; others read them. Every part saves a new version and keeps an **Audit trail** (Version, Updated by, Date, and what changed), shown to accounts with `users:manage`.

If someone saved the same part while you were editing, Linkx does not overwrite it: *Not saved: changed meanwhile*. Theirs is shown, your edits are kept; check them and save again.

### Thresholds

What a rule must see before it raises a finding: amount floors, ratios, counts and operating hours. For banking data they are grouped as **Global baseline floor**, **Per-rule amount floors (false positive suppression)**, **Structural & ratio settings**, and **Regulatory limits & operating hours**. Each field's ⓘ gives its range and default; a field marked *default* or *not set* has no saved value.

To change thresholds:

1. Change the fields. Changed fields are highlighted.
2. Optionally click **Fill in built-in defaults** (or **Fill in defaults**) to start from the defaults. Nothing is saved yet.
3. Click **Save N changed** and confirm. The confirmation lists each change, from and to.

Only what you change is saved. **Discard changes** drops your edits. Thresholds apply from each user's next run.

### Sensitivity

A preset sets many thresholds at once. Each preset shows how strict it is and how many thresholds it sets; the one in use is marked **In use** (or *In use, changed by hand*). Click **Apply…** (or **Apply again**), read what it changes, and confirm. Unsaved thresholds are not included in a preset.

### Score lineage

How a finding's risk score is built: points per typology (**Base scores by typology**, 0 to 100 each), then points added by scale (**Node count multipliers** and **Financial value multipliers**; for call data, network scale and duration tiers). Each tier adds **Add points** once its minimum is reached. **+ Add threshold** adds a tier. **Save new version** saves it.

![Score lineage](images/configuration-lineage.png "Base scores by typology, and the tiers added by scale")

### Columns

The search and fetch columns everyone in the domain starts from. A user's own columns come before these, for that user only. **Reset to profile** puts a list, or all of them, back to the domain's profile.

### Column mapping

![Configuration: Column mapping](images/configuration-column-mapping.png "Each source column, the field it fills, and where the row comes from")

Which source column is which field of the domain: the account, the amount, the date and the others the rules need. Each row shows where it comes from (**Profile**, **Admin**, **Service account** or **Own**). Change a row's field, **Remove** a row, or add one with **Add row**. **Back to profile** undoes one adjustment; **Reset to profile** drops them all. The confirmation warns if a field the rules need would no longer be mapped. A new mapping applies to dataframes made from then on: one made before must be made again.

## Domain profiles (superuser) {#profiles requires=domains:manage}

Shown only to an account with `domains:manage`. It changes what a domain is: its **About** (Display name, Description, Rule set), its **Graph** (Source column, Target column, Relationship name, Node label, Date column) and its **Storage** (databases, tables, path). Every change is a new version and applies to new runs only.

To create a domain:

1. Click **New domain**.
2. Type the **Id**: 2 to 40 lower case letters, digits or _. It never changes.
3. Type the **Display name** (no two domains share one) and, optionally, a **Description** of at most 1,000 characters.
4. Choose the **Rule set**, and the domain to **Start as a copy of** (its thresholds, scoring, entity lists, presets, columns and column mapping are copied).
5. Click **Preview** to see what the Service would create, then **Create domain**.

To deactivate or activate a domain, use the **Active** switch on its profile and give a reason of at most 500 characters. An inactive domain takes no new searches, dataframes or runs; its runs, evidence and reports stay readable.

## Activity log {#activity requires=users:manage}

![Activity log](images/configuration-activity.png "Manual clean-up, and the record of what was cleaned")

Session clean-up removes a session's artifacts (dataframes, graphs and graph tool data). Shown to accounts with `users:manage`.

To clean up a session:

1. Under **Manual cleanup**, type the **Session ID**, choose the **Cleanup type** (**Auto**, **Session**, **Session tree**, **Window**, **Run** or **Neo4j session**) and, optionally, the **Run ID**.
2. Leave **Preserve session configuration** on to keep the session's saved configuration.
3. Click **Preview cleanup** to see what would be removed.
4. Click **Queue cleanup** and confirm to remove it.

**Cleanup activity** lists what was cleaned, newest first: Created, Session, Type, Status, Owner, Artifacts (removed of found) and Error. Filter by Session ID, Cleanup type and Status, set the **Limit** (1 to 100 rows per page, 20 by default), and click **Refresh**. **Prev** and **Next** page through it.

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *Only an administrator can change passwords and the trusted and risk lists.* | The account lacks `users:manage` | Ask an administrator |
| *Not all of it can be saved* | Some changes need an administrator; the rest was saved | Ask an administrator for those changes |
| *The configuration has not been loaded, so it cannot be saved. Reload it first.* | The window opened before the configuration arrived | Click **Reload**, then make the changes again |
| *Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows.* | The save worked, the reload did not | Click **Reload** |
| *Only LinkX encrypted configuration files (.lxac) are supported.* | Another kind of file was chosen | Choose the `.lxac` file |
| *The password is wrong, or the file is damaged.* | Wrong decryption password, or a changed file | Check the password; export the file again |
| *Use at least 12 characters for the encryption password.* | The password is too short | Type a longer password |
| *Session is still initializing. Please try again in a moment.* | The session has not started yet | Wait a moment and try again |
| *Could not load detection thresholds.* | The Service did not answer | Click **Retry** |
| *This domain is inactive: it takes no new searches, dataframes or runs.* | A superuser deactivated the domain | Switch to another domain, or ask a superuser |
| *The fetch columns no longer hold a field the rules need.* | A required column was removed | Add the column back |
| *External access is turned off.* (reported by an outside party or a service account) | An administrator turned **External access** off | Check its reason under **Services**; turn it back on when the incident is over |
| **External access** cannot be turned on or off: *Give the reason for the change.* | The reason is empty | Type the reason |
| *Only a person signed in to Linkx can do that, not a service account.* | A service account tried to change it | Change it from the app, signed in as a person |
| **External access** is not under **Services** | The account lacks `config:write` or `users:manage` | Ask an administrator who holds both |

## Related

- [Libraries](#libraries)
- [Users and privileges](#users)
- [Preferences](#preferences)
- [Source window](#source-window)
- [Messages and what to do](#messages)
