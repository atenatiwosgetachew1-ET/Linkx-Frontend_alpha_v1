---
id: configuration
title: Configuration
part: Administrators
order: 3
summary: Who sees which tab, the footer, saving, reloading and resetting, unsaved changes, switching the domain, export and import, and the System, Connections, Tools and Rules tabs.
windows: window/configuration, configuration/system, configuration/connections, configuration/tools, configuration/rules
requires: config:read
---

The Configuration window holds the shared settings that Source windows, quick analyses and alert analyses start from: the session's domain, the connections, the graph tool and the analysis rules. Administrators change them; other accounts see only what they may read or change for themselves.

This chapter covers the window itself and the **System**, **Connections**, **Tools** and **Rules** tabs. The other tabs have their own chapters:

- [Domains](#configuration-domains): each domain's thresholds, sensitivity, score lineage, columns and column mapping.
- [Domain profiles and the Activity log](#configuration-admin): creating and changing domains, and cleaning up sessions.

## Who sees what {#who}

The window opens from the launcher for any account that holds `config:read`. Inside it, each tab is shown only when the account can read or do something there. Under each tab's name, a line says what it holds; for some tabs that line, or the name itself, changes for an account that only reads.

| Tab | Shown to | Its line | What can be changed |
|---|---|---|---|
| **System** | `config:read` | "Domain pillar, session timeout policy and service toggles." A reader sees "The session’s domain pillar." | Administrators: everything. With `analysis:run`: the domain only. Others: nothing |
| **Connections** | Administrators. Accounts with `columns:override` and `analysis:run` see it as **Your columns** | "Broker, storage and search endpoints used by Source windows." As **Your columns**: "The search and fetch columns you use in this domain." | Administrators: the endpoints and their own columns. Others: their own columns |
| **Tools** | Administrators | "Graph tool (Neo4j) connection defaults." | The graph tool's connection |
| **Rules** | Administrators | "Analysis rules, classified entities, profile mapping and formatting rules." | The active rule, classified entities, profile mapping and formatting rules |
| **Domains** | `config:read` | See [Domains](#configuration-domains) | Accounts with `users:manage`: each domain's settings. Others read them |
| **Domain profiles** | `domains:manage` | See [Domain profiles and the Activity log](#configuration-admin) | Creating domains, changing their profiles, activating and deactivating them |
| **Activity log** | `config:read` and `users:manage` | See [Domain profiles and the Activity log](#configuration-admin) | Previewing and queuing session clean-ups |

In this chapter, *administrator* means an account that holds `config:read`, `config:write` and `users:manage` (the **Admin** and **Superuser** levels as delivered). `config:write` without `users:manage` changes nothing shared: such an account sees what a reader sees.

![Configuration as an analyst sees it](images/configuration-reader.png "An analyst sees System (the domain pillar), Your columns and Domains")

## Opening the window {#opening}

There is one Configuration window. Opening it again brings it to the front. It also opens from:

- **Choose active rule** in Libraries ▸ Rules: it opens the window, or switches it, to the **Rules** tab.
- A Source window's **Open configuration**: it opens titled **Source defaults** (see [Source window](#source-window)).

The window remembers the tab you were on. If that tab is no longer shown to your account, it opens at the first tab you may see. **Help** on the window opens Help at the tab you are on.

The header shows **Configuration**, the line "The session's domain, connections, tools and analysis rules.", and two facts:

| Fact | Shows |
|---|---|
| **Session** | The session's id; point at it for the whole id. *not initialized* while the session is still starting |
| **Domain** | The session's domain |

## The footer {#footer}

The left of the footer says what state the window is in:

| The footer says | When |
|---|---|
| "Unsaved changes. Save to apply them to the session and new Source windows." | An administrator has unsaved changes on System, Connections, Tools or Rules, and is on one of those tabs |
| "Unsaved changes in System, Connections, Tools or Rules: Save them there." | The same, while another tab is shown |
| "Domains has changes that are not saved." | A part of Domains has unsaved edits. It is added to the line above when both apply. Unsaved edits of your own columns are counted here too |
| "Changes apply to the session after Save; the session timeout policy is saved at once." | An administrator on System, with nothing unsaved |
| "Changes apply to the session after Save." | An administrator on Connections, Tools or Rules, with nothing unsaved |
| The tab's own line | Any other case |

The buttons on the right:

| Button | Who | What it does |
|---|---|---|
| **Reload** | Everyone | Loads the saved session configuration again ("Reload the saved session configuration") |
| **Reset** | Administrators | Loads the default configuration for this session, after a question ("Load the default configuration") |
| **Export** | Administrators | Saves the configuration as an encrypted file ("Export an encrypted configuration file") |
| **Import** | Administrators | Loads an encrypted configuration file ("Import an encrypted configuration file") |
| **Save** | Administrators, on System, Connections, Tools and Rules | Saves the changes on those four tabs. It is highlighted while there are unsaved changes |

The buttons are greyed while the window is busy. Domains, Domain profiles, Activity log and **Own columns** have their own buttons and save on their own.

## Saving, reloading and resetting {#saving}

Changes on the System, Connections, Tools and Rules tabs are kept as one draft until you click **Save**. The draft survives switching tabs, docking and undocking, and minimizing the window. It does not survive reloading the page, signing out or closing the window.

### To save the configuration {#to-save requires=config:write+users:manage}

1. Make your changes on one or more of the four tabs.
2. Click **Save**. The window shows "Saving profile and formatting…" if you changed the profile mapping or formatting rules, then "Saving configuration…". A save cannot be cancelled.
3. If someone else saved the domain's profile mapping or formatting rules since you opened them, Linkx asks **Changed meanwhile**: "… saved this domain’s profile mapping or formatting rules since you opened them. Replace theirs with yours?"
   - **Keep mine** replaces theirs with yours, and the save goes on.
   - **Take theirs** loads theirs and stops: "Theirs were loaded. Save again to keep your other changes."
4. Linkx confirms with **Configuration saved**: "Configuration saved successfully."

Changes apply to new connections and Source windows. Runs already sent keep the configuration they were queued with.

Only the profile mapping and formatting rules are checked for a save made by someone else meanwhile. The other settings are saved as your window shows them, and replace whatever was saved since you loaded them. If two administrators may be working at once, click **Reload** before you start.

If a storage or tool address changed, the Service drops the password saved for the old address, and Linkx says **Saved password cleared**: "The address changed, so the Service dropped: …. Enter it again."

### Reload {#reload}

**Reload** loads the saved session configuration again, with "Loading configuration…", and confirms "Latest session configuration loaded." The load can be cancelled: press [[Escape]] or click the cancel line on the loading screen ("The configuration request was cancelled.").

If System, Connections, Tools or Rules have unsaved changes, Linkx asks first: **Discard unsaved changes?** "Reloading discards your unsaved configuration changes. Continue?" Choose **Reload** to drop them, or **Cancel** to keep them. Unsaved edits in Domains and in your own columns are kept through a reload.

### Reset {#reset requires=config:write+users:manage}

To start again from the defaults:

1. Click **Reset**.
2. Linkx asks **Reset to defaults?** "Load the default configuration for this session? It replaces the current settings for every Source window." With unsaved changes, it adds that they are discarded.
3. Click **Reset**. The window shows "Loading default configuration…" and confirms **Configuration reset**: "Default configuration loaded for this session."

### Unsaved changes {#unsaved}

Linkx asks before anything drops unsaved changes:

| You | Linkx asks | Choices |
|---|---|---|
| Click **Reload** | **Discard unsaved changes?** | **Reload**, **Cancel** |
| Click **Reset** | **Reset to defaults?** (it says the changes are discarded) | **Reset**, **Cancel** |
| Click **Import** | **Discard unsaved changes?** "Importing a configuration replaces the current settings and discards your unsaved changes. Continue?" | **Continue**, **Cancel** |
| Switch the domain | **Discard unsaved changes?** "Switching the domain pillar discards unsaved configuration changes. Continue?" | **Switch domain**, **Cancel** |
| Close the window, with unsaved changes anywhere in it (Domains and your own columns included) | **Close without saving?** "Configuration has changes that are not saved. Close it, and they are lost." | **Close anyway**, **Keep open** |
| Close all windows | **Close all … windows?** lists "Configuration has changes that are not saved" | **Close all**, **Keep open** |
| Sign out | **Sign out now?** lists "Configuration has changes that are not saved: they will be lost." | **Sign out anyway**, **Stay** |
| Reload the page or close the browser tab | The browser asks whether to leave the page | The browser's own |

Closing the window drops its drafts, typed passwords included: the next Configuration window starts clean. See [Windows](#windows) and [Lock and sign out](#lock-and-sign-out).

### When the Service does not send the configuration back {#not-sent-back}

After **Reset**, **Import** or a domain switch, Linkx loads the configuration the Service now holds. If the Service did not send it, and it cannot be loaded either, Linkx keeps what the window showed and says "The Service did not send the configuration back; nothing was changed here. Reload to see what it holds." Click **Reload**.

After **Save**, the same case says "Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows."

## Switching the domain {#switch-domain requires=config:write+users:manage,analysis:run}

The session works in one domain at a time. **Switch domain pillar**, on the System tab, lists the domains your account may work in, each marked **Ready** or **Unconfigured**. It is shown to administrators and to accounts with `analysis:run`.

To switch the domain:

1. Open **System** and click the domain under **Switch domain pillar**.
2. If there are unsaved changes, Linkx asks first, because switching discards them. Choose **Switch domain**.
3. The window shows "Switching domain to …" and the block says "Switching pillar and projecting configuration…". It cannot be cancelled.
4. Linkx confirms **Domain pillar switched**: "Session domain switched to …. Storage targets and connection settings re-projected."

The switch takes effect at once for the session and every Source window: the Service re-projects the database catalogs, ports, storage paths and column mappings. It can also be switched in a Source window (see [Getting the data in](#source-input)).

## Export and import {#export-import requires=config:write+users:manage}

An exported configuration is an encrypted `.lxac` file. Use it as a backup, or to move a configuration to another session.

![Export configuration](images/configuration-export.png "The encryption password, typed twice")

### To export the configuration {#to-export}

1. Click **Export**. If you have unsaved changes, Linkx reminds you: "Export uses the saved session configuration. Save first to include your edits."
2. Type an **Encryption password**: "At least 10 characters, 5 of them different, and no space at either end. It cannot be recovered."
3. Type it again in **Confirm encryption password**. Tick **Show password characters** to see what you typed.
4. Click **Export**. The button says **Exporting…** meanwhile. The file is downloaded as `Linkx_config_<date>_<time>.Lxac`, and Linkx confirms **Configuration exported**: "Encrypted configuration exported as …. Keep your password safe."

The password cannot be recovered. Keep it safe, apart from the file. The file holds your own columns of the session, if you have any.

**Export** in the dialog is greyed until you type a password; point at it for the reason. The password checks are made when you click it.

### To import a configuration {#to-import}

1. Click **Import**. If you have unsaved changes, Linkx asks first: they will be discarded.
2. Choose the `.lxac` file. Linkx refuses any other kind of file.
3. The Service checks the file first: the window shows "Checking the file…". A file that is not a Linkx encrypted configuration is refused.
4. The **Import configuration** dialog opens with the file's name and size. ✕ drops the file, and **Select file…** chooses another (it is checked the same way, and the dialog says "Checking the file…").
5. Type the **Decryption password** and click **Import**. The button says **Importing…** meanwhile.
6. Linkx confirms **Configuration imported**: "Configuration decrypted and imported. Multi-domain settings applied."

The imported configuration replaces the session's settings for every Source window. Column lists in the file that differ from the domain's become your own columns (Connections ▸ **Own columns**, where they can be restored).

The dialog cannot be closed while it exports or imports. **Import** is greyed until a file is chosen and a password typed, and while the file is checked; point at it for the reason.

### When export or import is refused {#lxac-refused}

| Message | Cause |
|---|---|
| "Use at least 10 characters for the encryption password." | The export password is too short |
| "Use at least 5 different characters." | The password repeats too few characters |
| "The password cannot start or end with a space." | A space at an end |
| "Passwords do not match." | The two passwords differ |
| "Failed to export encrypted configuration. Try again." | The export did not work |
| **Invalid file type**: "Only LinkX encrypted configuration files (.lxac) are supported." | The file's name does not end in `.lxac` |
| **Invalid file format**: "The selected file is not a valid LinkX encrypted configuration file." (or the Service's reason) | The Service did not accept the file |
| "The password is wrong, or the file is damaged." | Wrong password, or a changed file |
| "Incorrect password. Please verify the password and try again." | Wrong password |
| "Integrity check failed: the file appears to be damaged or modified." | The file was changed after export |
| "Could not decrypt configuration file. Try again." | The import did not work |

The messages without a title show in red in the dialog, which stays open so you can try again.

## System {#system}

![Configuration: System](images/configuration-system.png "The active domain, the timeout policy and the services")

The top of the System tab shows the **Domain pillar (session)**: the session's domain, **Configured** or **Unconfigured**, and the line "The active investigative pillar. Switching re-projects database catalogs, ports, storage paths and schema mappings on the Service." Under it:

| Fact | Shows |
|---|---|
| **Target DB** | The domain's storage database |
| **Storage port** | The storage port; *5000* when none is set |
| **Date field** | The date column |
| **Source / target** | The source and target columns the graph is drawn from; **Auto** when they are not set |
| **Storage path** | The storage folder |
| **Tables** | The domain's storage tables, when it has any |

Below it, **Switch domain pillar** lists the domains (see [Switching the domain](#switch-domain)). Everything after it is shown to administrators only.

### Session timeout policy {#session-timeout-policy requires=config:write+users:manage}

The organisation's limits for idle sessions. Each person may choose shorter times for themselves in Settings ▸ Preferences (see [Your preferences](#preferences)).

| Field | Range | Means |
|---|---|---|
| **Warn after** | 0 to 1,439 minutes | Minutes without activity before the idle warning shows |
| **Lock after** | 1 to 1,440 minutes | Minutes without activity before the session locks |
| **Log out after** | 1 to 1,440 minutes | Minutes without activity before the account is logged out |

The policy is saved to the Service **at once**, a moment after you change a field, without **Save**. **Reload**, **Reset** and **Save** do not touch it. Whole minutes only; a value under the range is raised to its lowest.

The Service says which of these fields may be changed; the others are greyed ("The Service does not let this be changed."). The fields are also greyed while the policy is read ("Reading session policy…") or saved ("Saving session policy…"). The block may show the sign-in token's lifetime ("Auth token lifetime: … minute(s).").

If the policy cannot be saved, Linkx says **Session policy save failed** ("Could not save the Service session policy." or the Service's reason). If it cannot be read, the block says "Could not refresh the Service session policy."

### Services {#services requires=config:write+users:manage}

"Auto fill is saved with the configuration; External access applies at once."

| Switch | Means |
|---|---|
| **Auto fill fields** | "Fill Source window fields from this configuration." Saved with **Save** |
| **External access** | An emergency switch: off refuses every service account and external party at once. Saved at once (below) |

With **Auto fill fields** on (the default), a new Source window starts with its fields filled from this configuration: the broker, storage tables, source and target columns and search endpoints. With it off, the fields start empty and the window says "Auto fill is off, so saved values are not filled in for you." The change applies to Source windows opened after you save.

### External access {#external-access requires=config:write+users:manage}

![Configuration: the Services block](images/configuration-external-access.png "Auto fill fields and the External access switch")

**External access** is for emergencies, such as a suspected leak through an outside connection. Turning it off cuts every outside party off at once, instead of deactivating service accounts one by one. It is saved by the Service at once, not with **Save**, and the Service applies it within a few seconds.

The switch reads its state from the Service when the tab opens. Until it knows, the switch is greyed ("Reading the state of external access…"); if the state cannot be read, it stays greyed and says why ("The state of external access could not be read." or the Service's reason).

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
2. Turn **External access** off. **Turn external access off?** opens.
3. Type the **Reason** (at most 500 characters), for example "Suspected leak on the alert intake endpoint". **Turn off** is greyed until you do ("Give the reason for the change.").
4. Click **Turn off**. Linkx confirms **External access is off**: "Every request from service accounts and external parties is refused. People signed in to Linkx go on working."

To turn it back on, turn the switch on (**Turn external access back on?**), type the reason, and click **Turn on**. Linkx confirms **External access is on**: "Service accounts and external parties are accepted again." Held feedback is sent within a minute.

Every change is written to the Service's security audit: who, when, from which address and browser, on or off, and the reason. While it is off, the switch says since when, by whom and why: "Off since … by …: …. Service accounts and external parties are refused."

Accounts holding `users:manage` or `config:write` also see a line at the top of the workspace while external access is off, so it is not forgotten after the incident:

![The workspace while external access is off](images/workspace-external-access-off.png "External access is off: since when, by whom and why")

> **Warning:** the switch stops traffic; it does not withdraw credentials. Service-account tokens already issued are refused while it is off, and work again when it is back on, until they expire (60 minutes). If a secret may have been stolen, also deactivate that service account or change its secret (see [Service accounts](#service-accounts)) before turning access back on.

> **Note:** while the shared automatic sign-in is in use, anyone who reaches Linkx signs in as the shared administrator and could turn external access back on; the audit then names that account, not a person. This ends when the parent's single sign-on replaces the automatic sign-in.

### Notes {#notes requires=config:write+users:manage}

The **Notes** block at the foot of System reminds administrators:

- "Modifications apply to the next instances (new connections and Source windows)."
- "Rule sets are uploaded and removed in Libraries ▸ Rules."
- "Remember to back up (Export)."

## Connections {#connections requires=config:write+users:manage,columns:override+analysis:run}

![Configuration: Connections](images/configuration-connections.png "Broker, storage and search endpoints offered to Source windows")

For administrators, the tab shows the endpoints offered to Source windows ("Broker, storage and search": "The endpoints offered to Source windows. Saved with the configuration."), then **Own columns**. For other accounts it is called **Your columns** and shows only **Own columns**.

The figures at the top:

| Figure | Shows |
|---|---|
| **Broker** | The Kafka address chosen, and its topic ("no topic chosen" when none) |
| **Storage** | The storage address chosen, and its database ("no database chosen" when none) |
| **Tables** | How many storage tables are listed |
| **Search endpoints** | How many of the 5 endpoints are set, and how large searches are read (**Elastic scroll** or **Hive / Spark**) |

The settings, saved with **Save**:

| Block | Fields |
|---|---|
| **Broker** | "Kafka addresses and topics offered to realtime Source windows." The **IP address** and **Topic** lists, each with a box for a custom value ("Custom Kafka / API address", "Custom Kafka topic") |
| **Storage** | "HDFS / Hive storage used by batch Source windows." The **IP address** and **Database** lists, each with a box for a custom value ("Custom HDFS address", "Custom database name"). **Ports**: **Hadoop RPC**, **Hadoop Web**, **Spark**, **Hive** and **API**. **Location**: the **Storage path** ("Base folder searched by the Storage step. Switching the domain pillar re-projects it.") and the **Tables** (comma separated) |
| **Search** | "Endpoints used by file, Elastic and Hive searches." The **API search endpoint**, **Elasticsearch fuzzy endpoint**, **Elasticsearch strict endpoint**, **Hive fuzzy endpoint** and **Hive strict endpoint** |
| **Large searches** | **Large search retrieval**: **Hive / Spark query** or **Elasticsearch scroll**. With scroll, the **Elasticsearch scroll limit** ("Used when large fuzzy search results are converted into a dataframe."; 1,000,000 by default). The limit is greyed with Hive / Spark ("Used only with Elasticsearch scroll.") |

A value typed in a custom box becomes the chosen one when you save, and joins its list. Ports and endpoints are not checked as you type: check them before you save.

### Own columns {#own-columns}

**Own columns** sets the search and fetch columns you use in the session's domain, for your own work only. It needs `columns:override`; without it, the block shows the columns in use, to read ("The columns in use. You need columns:override to change them for yourself.").

| List | Means |
|---|---|
| **Fetch columns** | What a search reads from the source |
| **Search columns – strict** | Where an exact search looks |
| **Search columns – fuzzy** | Where a fuzzy search looks |

Each list shows where it comes from (**Own** for yours), and under it the domain's own list ("The domain’s: …"). The domain's lists, for everyone, are in Domains ▸ Columns (see [Domains](#configuration-domains)).

To use your own columns:

1. Type the column names in a list, separated by commas.
2. Click **Save own columns**. Linkx asks **Use your own columns in …?** and lists what changes.
3. Click **Save**. Linkx confirms **Own columns saved**: "…: it applies from your next search and dataframe."

What you make from a search under your own columns (runs, evidence, reports, snaps, prints and exports) says so. **Restore** puts one list back to the domain's; **Restore all** puts them all back, after a question. **Discard changes** drops edits you have not saved. Own columns are saved on their own, never with **Save** in the footer.

## Tools {#tools requires=config:write+users:manage}

![Configuration: Tools](images/configuration-tools.png "The graph tool's address, sign-in and data")

"Graph tool (Neo4j) defaults used when Source windows connect a tool." The figures at the top show the **URL address** and its port, the **Database**, the **Account** (whether a password is saved, will be cleared, or is new on save) and the number of **Tables**.

| Block | Fields |
|---|---|
| **Connection** | **Tool**, **URL address** (for example `bolt://host:7687`), **Protocol port**, **Web UI port** |
| **Sign-in** | **Username** and **Password** |
| **Data** | The **Database** (with a box for a custom name) and the **Tables** (comma separated) the tool works on |

The password:

- A saved password shows as **Password · saved**, with the box empty ("Saved; type to replace"). Leave it empty to keep it.
- Type to replace it.
- **Clear** removes it when you save ("Will be cleared on save"); **Keep** undoes **Clear** before you save.

## Rules {#rules requires=config:write+users:manage}

![Configuration: Rules](images/configuration-rules.png "The active rule, the column mapping, classified entities and more")

The top of the tab shows the **Active rule** ("No active rule" when none), marked **Built-in** for a built-in rule set, and the line "The rule this session applies by default, and how its data is mapped, classified and drawn." The figures:

| Figure | Shows |
|---|---|
| **Rules** | How many rule sets are loaded |
| **Column mapping** | How many of its rows are filled |
| **Classified entities** | How many entries, and how many pass through |
| **Profile fields** | How many profile fields are shown ("profile card off" when the card is off) |
| **Formatting rules** | How many, and how many are on |

Everything on this tab is saved with **Save**, except the column mapping, which is changed in Domains.

### Active rule {#active-rule}

"The rule this session applies by default. … rules loaded." The card says "Applied to this session by default" and names the rule, marked **In use**; with none, it says "Nothing is applied by default", "No rule chosen" and **Choose a rule**.

To choose the active rule:

1. Open **Change the active rule**. Built-in rule sets are marked "(Built-in)". While no rule (or a rule that is no longer loaded) is active, the list shows **Choose a rule**.
2. Choose the rule.
3. Click **Save**.

Rule sets are uploaded and removed in Libraries ▸ Rules, not here: **Manage rules** opens it ("Upload or remove rules in the Libraries window"). See [Libraries](#libraries/rules).

### Column mapping {#rules-column-mapping}

"Which source column is which field of the domain. It is the domain's, for everyone, and is changed in Domains." The table shows each **Database column**, the **Data model column** it fills ("not mapped" when none) and where the row comes **From**. It is read only here: **Open in Domains** opens Domains ▸ Column mapping for the session's domain (see [Domains](#configuration-domains)).

### Classified entities {#classified-entities}

The trusted and risk lists of the domain. "The category decides the list: one that names a risk (Risk, PEP, Sanction, SIM_BOX, WANGIRI…) is a risk, any other is trusted. A trusted entry is passed through when its switch is on."

Each row has:

| Column | Call data records call it | Holds |
|---|---|---|
| **Entity name** | **Subscriber / contact** | The name |
| **Key** | **Identifier (MSISDN)** | The identifier the entry is found by. A row without one is not saved |
| **Value** | **Phone / contact number** | The value |
| **Category** | **Telecom classification** | The list it belongs to |
| **Pass through** | **Pass through (suppress alerts)** | **Passing** or **Restricted** |

For call data the block is called **Classified entities (telecom whitelist / watchlist)**.

- **Category** offers the domain's categories: **Trusted**, **Risk**, **PEP** and **Sanction**; for call data **Emergency / Service Hotlines**, **SIM_BOX**, **WANGIRI**, **HIGH_RISK**, **Trusted** and **Risk**. Risk categories are marked "(risk)". **Other…** lets you type a category of your own (at most 80 characters).
- **Pass through** is greyed for a risk: "A risk is never passed through."
- **Add row** adds an entry. For call data, **Load emergency presets** adds the emergency hotlines (911, 994, 991 and 980) that are not there yet; if all are, Linkx says "Emergency hotlines (911, 994, 991, 980) are already present."
- The bin at the end of a row removes it, without a question. Nothing is saved until you click **Save**; to get a removed row back before that, **Reload** (which drops your other unsaved changes too).

A row without a **Key** is left out when you save. The block says so under the table before you save: "Row … has no Key: it is left out when you save." (for call data, "no Identifier").

### Formatting rules {#rules-formatting}

"Conditional formatting every Graph window of this domain applies, below its own rules: when a node or link matches, how it is drawn." The rules are listed, each with a sample; a rule turned off is marked *off*. **Edit rules…** opens the editor, **Formatting rules · …**, where property names are typed (there is no graph to pick them from). With none: "No formatting rules for this domain yet."

### Profile mapping fields {#profile-mapping}

"What the actor profile card shows when a node is clicked in a Graph window: the node property behind the portrait and each detail."

- **Show the actor profile on node click** ("Open the profile card when a node is clicked in a Graph window.") turns the card on or off. While it is off, the fields below are greyed ("Turn on Show the actor profile on node click first.").
- **Portrait**: the node property that holds an image link ("An image link property, e.g. PHOTO_URL (empty: no portrait)").
- **Full name**, **ID**, **Acc No.**, **Tel** and **Address**: the node property behind each, each with a **Shown** switch. Empty shows —.

Type property names exactly as they appear in the graph's node data. The portrait takes an `https` or `data:image` link.

## Limits {#limits}

| Limit | Value |
|---|---|
| **Warn after** | 0 to 1,439 minutes |
| **Lock after**, **Log out after** | 1 to 1,440 minutes each |
| Export password | At least 10 characters, 5 of them different, no space at either end |
| Reason for turning external access off or on | 1 to 500 characters |
| **Elasticsearch scroll limit** | 1 or more; 1,000,000 by default |
| Classified entity | Name and value up to 500 characters each, key up to 160, a typed category up to 80 |
| Profile mapping property | Up to 120 characters |
| Profile mapping and formatting rules together | Up to 1 MB per domain |
| Own columns | Up to 200 names per list; letters, digits, `_`, `.` and `-`, up to 128 characters each |

See also [Reference](#reference).

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
|---|---|---|
| *The configuration has not been loaded, so it cannot be saved. Reload it first.* | The window opened before the configuration arrived | Click **Reload**, then make the changes again |
| *Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows.* | The save worked, the reload did not | Click **Reload** |
| *The Service did not send the configuration back; nothing was changed here. Reload to see what it holds.* | After Reset, Import or a domain switch, the configuration could not be loaded | Click **Reload** |
| *Only an administrator can change passwords and the trusted and risk lists.* | The Service refused those settings for the account | Ask an administrator who holds `config:write` and `users:manage` |
| **Profile and formatting not saved** | The Service refused the profile mapping or formatting rules, or they were changed again meanwhile | Read the reason; save again |
| *The profile and formatting settings are over 1 MB together. Use smaller or fewer icons.* | The profile mapping and formatting rules are too large | Use smaller or fewer icons in the formatting rules |
| *Could not save configuration. Try again.* | The save failed | Try again; if it goes on, note the time and contact support |
| *Session is still initializing. Please try again in a moment.* | The session has not started yet | Wait a moment and try again |
| **Domain switch failed** (for example *There is no such domain.*) | The Service refused the switch | Choose a domain from the list, or ask an administrator for access |
| *Failed to switch domain pillar.* | The switch did not work | Try again |
| A row of **Classified entities** is gone after saving | It had no **Key** | Add the row again, with its key |
| The timeout fields are greyed | The Service does not let them be changed, or the policy is being read or saved | Point at the field for the reason |
| *Session policy save failed* | The Service did not save the timeout policy | Try again |
| *Only LinkX encrypted configuration files (.lxac) are supported.* | Another kind of file was chosen | Choose the `.lxac` file |
| *The password is wrong, or the file is damaged.* | Wrong decryption password, or a changed file | Check the password; export the file again |
| *Use at least 10 characters for the encryption password.* | The password is too short | Type a longer password |
| *External access is turned off.* (reported by an outside party or a service account) | An administrator turned **External access** off | Check its reason under **Services**; turn it back on when the incident is over |
| **External access** is greyed | Its state is being read, or could not be read | Point at the switch for the reason; reopen the tab |
| *Only a person signed in to Linkx can do that, not a service account.* | A service account tried to change external access | Change it from the app, signed in as a person |
| **External access** is not under **Services** | The account lacks `config:write` or `users:manage` | Ask an administrator who holds both |
| **Tools**, **Rules** or the connection settings are not shown | The account is not an administrator | Ask an administrator |

All the messages of the Configuration window are listed in [Messages and what to do](#messages/configuration-messages).

## Related

- [Domains](#configuration-domains)
- [Domain profiles and the Activity log](#configuration-admin)
- [Libraries](#libraries)
- [Users and privileges](#users)
- [Your preferences](#preferences)
- [Source window](#source-window)
- [Messages and what to do](#messages)
