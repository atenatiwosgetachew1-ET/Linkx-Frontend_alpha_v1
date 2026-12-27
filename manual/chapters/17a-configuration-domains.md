---
id: configuration-domains
title: Domains in Configuration
part: Administrators
order: 3.1
summary: Each domain's thresholds, sensitivity, score lineage, columns and column mapping, your own columns, the audit trail, unsaved changes, and how the active domain reaches Source windows.
windows: configuration/domains
requires: config:read
---

## Domains {#domains}

![Configuration: Domains](images/configuration-domains.png "A domain's thresholds, sensitivity, score lineage, columns and mapping")

The **Domains** tab of the Configuration window shows what detection uses for everyone in a domain. Each domain has five parts, each saved on its own:

| Part | What it holds |
| --- | --- |
| [Thresholds](#thresholds) | What a rule must see before it raises a finding |
| [Sensitivity](#sensitivity) | Presets that set many thresholds at once |
| [Score lineage](#score-lineage) | How a finding's risk score is built |
| [Columns](#columns) | The search and fetch columns everyone in the domain starts from |
| [Column mapping](#column-mapping) | Which source column is which field of the domain |

The rest of the Configuration window is in [Configuration](#configuration). Your own search and fetch columns are on the Connections tab: see [Own columns](#own-columns) below.

## Who may read and who may change {#who}

| Account | What it sees and does |
| --- | --- |
| `config:read` | Sees the **Domains** tab and reads every part of every domain listed. The page shows **Read-only** beside the domain name, the fields cannot be changed, and no buttons to change them are offered |
| `config:read` and `users:manage` | Changes every part, and sees each part's **Audit trail** |

Changing a domain needs `users:manage`, not `config:write`: an account with `config:write` but without `users:manage` reads this tab as a reader does. The Service checks every change itself.

What a reader reads instead of each part's description:

| Part | Reader text |
| --- | --- |
| Thresholds | *You need users:manage to change detection thresholds.* |
| Sensitivity | *You need users:manage to apply a preset.* |
| Score lineage | *You need users:manage to change the score lineage.* |
| Columns | *You need users:manage to change a domain’s columns.* |
| Column mapping | *Managed by an administrator (users:manage).* |

The footer of the window then reads *Each domain’s thresholds, sensitivity, score lineage, columns and column mapping, to read.* For an account that may change them it reads *Each domain’s thresholds, sensitivity, score lineage, columns and column mapping.*

## The page {#page}

### Choosing the domain {#domain-picker}

The buttons at the top list the domains. Click one to show it. Looking at a domain does not switch the session to it: the session's domain is switched in **Configuration ▸ System** (see [Configuration](#configuration/system)).

| Mark on a domain button | Means |
| --- | --- |
| *unsaved* | You have unsaved changes in one of its parts, in this window |
| *active* | It is the session's active domain |

Until you pick a domain, the page shows the session's active domain and follows it when the session switches. Once you have unsaved changes in a domain, that domain stays shown, even if the session switches elsewhere.

### The page header and its figures {#figures}

The header names the domain under **Domain**, and says *What detection uses for everyone in this domain. It is this session’s active domain.* or, for another domain, *… It is not this session’s active domain: looking here does not switch it.*

| Figure | Shows |
| --- | --- |
| **Thresholds** | How many thresholds the page shows, and *in N groups*. *–* and *not loaded* until they are read |
| **Latest version** | The latest saved version of the **thresholds** (for example *v12*) and *by* who saved it. *no saved version* when there is none. A reader sees *—* and *needs users:manage*, because the version is read from the threshold history |
| **Typologies** | How many typologies have a base score on the page (*base scores*) |
| **Score tiers** | How many score tiers there are, in both lists (*scale multipliers*) |

### The part tabs {#part-tabs}

Below the header, the tabs **Thresholds**, **Sensitivity**, **Score lineage**, **Columns** and **Column mapping** open each part. A tab whose part has unsaved changes is marked *unsaved*. **Sensitivity** is never marked: a preset is applied at once, not kept as an edit.

While a part is read from the Service, the page says *Loading the domain’s settings…* (Thresholds and Score lineage), *Loading the domain’s sensitivity…*, *Loading the domain’s columns…* or *Loading the domain’s column mapping…*.

Once you open a part, it keeps what you typed in it while you move between parts. Each part is read again when another administrator changes it, so the page shows the Service's current values.

## Thresholds {#thresholds}

**Rule thresholds**: what a rule must see before it raises a finding, for everyone in this domain: amount floors, ratios, counts and operating hours. Only what you change is saved.

The fields come in groups:

| Data | Groups |
| --- | --- |
| Banking | **Global baseline floor**, **Per-rule amount floors (false positive suppression)**, **Structural & ratio settings**, **Regulatory limits & operating hours** |
| Call data | **Call patterns & relays**, **Durations & night activity**, **Network dispersion & towers**, **Telecom fraud & telephony exploits** |

Thresholds the Service lists that fit none of these groups are shown under **Other thresholds** (or **Thresholds**, when there is no other group).

Each field is a number or an on/off switch. Its ⓘ says what it is for, then what it accepts: *Range X to Y*, *Whole number*, *Step N* and *Default N* (or *Default on* / *Default off*). A field marked *default* or *not set* has no value from the Service: *The Service sent no value for this one. It is saved only if you change it.*

To change thresholds:

1. Change the fields. Changed fields are highlighted.
2. Optionally, click **Fill in defaults** (or **Fill in built-in defaults**, when the Service sent no list of its own) to start from the defaults. A notice says *Defaults filled in*: *Not saved yet.*
3. Click **Save N changed**.
4. Read the confirmation, **Change** *Domain* **thresholds?**: *Everyone working in* Domain *gets this from their next run.*, then each change, from and to (up to 12, then *and N more*). Click **Save**.
5. A notice says **Thresholds saved**: *Domain: N changed. They apply from the next run.*

While a save runs, the fields cannot be changed. After it, only the values that were sent count as saved.

### Checks on a value {#threshold-checks}

A typed value is checked at once. The reason shows under the field, and **Save N changed** is greyed until it is put right:

| Under the field | Means |
| --- | --- |
| *Enter a number.* | The field is empty or not a number |
| *Enter a whole number.* | The threshold takes whole numbers only |
| *At least N.* | Below the lowest value allowed |
| *At most N.* | Above the highest value allowed |

If the Service refuses a value, its reason also shows under that field.

### Adding a threshold {#add-threshold}

Some domains accept thresholds of any name (an *open* domain, as the Service says). For those, a box under the fields adds one:

1. Type the name in the box (*new_threshold_name*): small letters, digits and underscores, starting with a letter, at most 80 characters.
2. Click **Add threshold**. The new field appears under **Added**.
3. Type its value and save as above.

*Use small letters, digits and underscores, starting with a letter.* or *It is there already.* shows under the box when the name cannot be added. An added threshold that is not saved yet is taken away only with **Discard changes**.

### What else the part shows {#thresholds-other}

- **Other thresholds of this domain (read-only here)**: values the Service sent that the page has no field for (up to 100), shown but not editable. Empty lists show *none*.
- *This domain has no thresholds yet.* when there is nothing to show.

## Sensitivity {#sensitivity}

A preset sets many thresholds at once, for everyone in this domain. What it changes is listed before it is applied.

Each preset is a card with a gauge. Its strictness is read from its name: **Relaxed**, **Balanced**, **Strict** or **Strictest**, or **Preset** when the name says nothing about it. The card may carry:

| Tag | Means |
| --- | --- |
| **In use** | The domain uses this preset |
| **In use, changed by hand** | The domain uses this preset, and some of its thresholds were changed by hand since |
| **N thresholds** | How many thresholds the preset sets |

To apply a preset:

1. Click **Apply…** on its card (**Apply again** on the preset in use, when thresholds were changed by hand since). The button reads **Checking…** while Linkx asks the Service what the preset would change; the other buttons are greyed meanwhile.
2. Read the confirmation, **Apply “**preset**” to** *Domain***?**: *Everyone working in* Domain *gets this from their next run.*, then what it changes:
   - *It changes N thresholds, those set by hand too:* followed by each change, from and to. Thresholds set by hand are overwritten.
   - *No threshold changes value.*
   - *The Service did not say which thresholds it changes.*
3. Click **Apply**. A notice says **Preset applied**: *Domain uses “preset” from the next run.*

If the domain is on that preset already and nothing was changed by hand, a notice says **Nothing to change**: *Domain is on the preset “preset” already.*

### Apply again {#apply-again}

**Apply again** puts the preset in use back over thresholds that were changed by hand since it was applied. The part lists those thresholds: *Changed by hand since the preset was applied: …* (12 named, then *and N more*). With nothing changed by hand, **Apply again** is greyed: *Already on this preset; nothing was changed by hand.*

### Notes on the part {#sensitivity-notes}

- *You have unsaved thresholds in this domain. A preset does not include them, and they stay unsaved.*: you have unsaved changes on the Thresholds part. The preset does not take them in.
- *Saved, but the Service does not apply it at the moment.*: the Service keeps the setting but does not use it now. The same alert can show on Columns and Column mapping.
- *This domain has no presets. Set its thresholds one by one.*

A preset changes the thresholds, so the Thresholds part is read again after it.

## Score lineage {#score-lineage}

![Score lineage](images/configuration-lineage.png "Base scores by typology, and the tiers added by scale")

How a finding's risk score is built, for everyone in this domain: points per typology, then points added by scale. Each save is a new version.

| Block | What it holds |
| --- | --- |
| **Base scores by typology** | One slider per typology, 0 to 100: the points a finding of this typology starts with, before the multipliers. Its ⓘ gives the range and the default |
| **Node count multipliers** (banking) or **Network scale / subscriber multipliers** (call data) | Tiers: from **Min nodes** (or **Min contacts / MSISDNs**) in a finding, **Add points** are added |
| **Financial value multipliers** (banking) or **Cumulative duration volume score tiers** (call data) | Tiers: from **Min amount** (or **Min duration (sec)**, with the duration shown beside it, such as *~2.0 hrs*, *~15 min* or *45s*), **Add points** are added |

Typologies that the Service sends but the page has no slider for are not shown. A save sends them back unchanged.

### Tiers and their checks {#tiers}

Each tier adds **Add points** to the risk score once the minimum beside it is reached. **+ Add threshold** adds a tier; the bin icon (**Remove**) takes one away, without a question. *No tiers yet.* shows on an empty list.

Both values of a tier are whole numbers from 0. A wrong value is marked under the field, and **Save new version** is greyed (*A tier value is wrong: see the marked field.*):

| Under the field | Means |
| --- | --- |
| *Enter a number.* | The field is empty or not a number |
| *Enter a whole number.* | The value has decimals |
| *At least 0.* | The value is negative |

The order of the tiers is not checked.

### Built-in values {#built-in-values}

When the Service has no score lineage for the domain, the part says *Built-in values: the Service has none for this domain yet.* When only some of it is missing, each missing typology or tier list is marked *built-in*: *The Service sent none: these are built-in values, saved only if you change something.* A save sends the whole score lineage, built-in values included.

### Saving a new version {#lineage-save}

1. Change the sliders and tiers.
2. Click **Save new version**. It is greyed with nothing changed (*Nothing changed yet.*).
3. Read the confirmation, **Change** *Domain* **score lineage?**: *Everyone working in* Domain *gets a new version.*, then each change, from and to.
4. Click **Save**. A notice says **Score lineage saved**: *Domain: saved as a new version.*

Each save is a new version, listed in the **Audit trail**.

### When another administrator saved first {#lineage-conflict}

Linkx never replaces a version you have not seen. A save goes with the version your edits began from, and the Service refuses it if another administrator saved a newer one.

When that happens:

1. A notice says **Not saved: changed meanwhile**: *Name saved* Domain *score lineage since you began. Theirs is shown now and your edits are kept: Apply again puts them back on top of theirs, then save again.*
2. The part shows their version, with *Another administrator saved a version first: theirs is shown. Your edits are kept, not saved.* and an **Apply again** link.
3. Check their version. To go on with yours, click **Apply again**: your edits are put back on top of the version shown.
4. Click **Save new version** and confirm.

**Discard changes** drops the kept edits instead.

### Edits kept from before {#lineage-kept-edits}

Unsaved score lineage edits stay while you work elsewhere in the window (see [Unsaved changes](#unsaved-changes)). If another administrator saved a version since you began them, the part says *Someone saved another version since you began these edits. It is not replaced: Save is refused and shows theirs, with your edits kept to apply again. Discard changes shows it now.* The confirmation begins with the same warning. If you save, the Service refuses, and the steps above follow.

## Columns {#columns}

The search and fetch columns everyone in this domain starts from. A user's own columns come before these, for that user only (see [Own columns](#own-columns)).

| List | What it is for |
| --- | --- |
| **Fetch columns** | What a search or a dataframe reads from the source |
| **Search columns – strict** | Where an exact search looks |
| **Search columns – fuzzy** | Where a fuzzy search looks |

Each list shows where it comes from and how many columns it holds (*N columns*). Under it, the profile's list: *Profile: …* (or *none*, or *not sent*).

| Origin | Means |
| --- | --- |
| **Profile** | Built into the domain's profile |
| **Admin** | Set by an administrator for everyone in the domain |
| **Service account** | Set on a service account |
| **Own** | Set by you, for your own runs |

Another value is shown as the Service sends it, with *The Service did not say more.*

To change a list:

1. Type the column names in its box, separated by commas or new lines. A name typed twice (in any case) is kept once.
2. Click **Save columns**.
3. Read the confirmation, **Change** *Domain* **columns?**: *Everyone working in* Domain *without columns of their own gets this.*, then for each list what is *added* and *removed* (or *another order*). It warns when a list would be empty: *Fetch columns would be empty.*
4. Click **Save**. A notice says **Columns saved**: *Domain: it applies from the next search and dataframe.*

Column names may hold letters, digits, `_`, `.` and `-` only, up to 128 characters each, and a list holds at most 200 columns. Otherwise, under the list: *Not accepted: “name”, … Use letters, digits, _ . and - only.* or *At most 200 columns (N now).* **Save columns** is greyed until it is put right.

### Reset to profile {#columns-reset}

**Reset to profile** puts the lists set by an administrator back to the domain's profile: the button at the top for all of them, the link beside a list for that list (shown only on a list marked **Admin**). The button is greyed when no list is set by an administrator: *Every list is the profile’s: nothing to reset.*

The confirmation, **Reset all columns of** *Domain***?** (or **Reset fetch columns of** *Domain***?**, and so on), says *Everyone working in* Domain *without columns of their own goes back to the domain’s profile.* and lists each list, from its count to the profile's. Click **Reset**. A notice says **Columns reset**.

After a save or a reset, the Service may warn about the result: **Check the columns**, with its text.

If another administrator changed a list while you were editing it, the list says *Someone changed this list since you began: it is now …* (or *empty*).

## Column mapping {#column-mapping}

![Configuration: Column mapping](images/configuration-column-mapping.png "Each source column, the field it fills, and where the row comes from")

Which source column is which field of the domain: the account, the amount, the date and the others the rules need. Only the rows you change are saved. The part says: *The mapping decides which source field is the account, amount or date in analyses. Changes apply to all users and service accounts of this domain.*

The table has three columns:

| Column | Shows |
| --- | --- |
| **Source column** | The column's name in the data |
| **Field of the domain** | The field it fills, chosen from the domain's fields. When the Service sends no list of fields, you type it (up to 128 characters). *not mapped* when it fills none |
| **From** | Where the row comes from (**Profile**, **Admin**, **Service account** or **Own**), or *unsaved* for a row you changed. *profile: X* shows when the row differs from the profile |

*No rows yet.* shows on an empty table.

When a field the rules need has no row, the part warns: *No row is mapped to: A or B. Data must have that field under its own name, or rules that need it cannot run.*

To change the mapping:

1. Change a row's field, or use the row's actions:
   - **Remove** takes the row out. Choosing **Choose a field** in a row's list does the same.
   - **Back to profile** puts an adjusted row back to the profile.
   - **Undo** drops your change to that row.
2. To add a row, type the **Source column**, choose the **Field of the domain**, and click **Add row**. The source column takes letters, digits, `_`, `.` and `-` (at most 128): otherwise *Use letters, digits, _ . and - only (at most 128).* A column already in the table: *This column is in the list already.*
3. Click **Save N changed**.
4. Read the confirmation, **Change** *Domain* **column mapping?**. It warns when a field the rules need would lose its last row: *Nothing would be mapped to … any more, so rules that need it may not run.*, then lists each change. Click **Save**.
5. A notice says **Column mapping saved**: *Domain: it applies to dataframes made from now on. One made before must be made again.*

**Reset to profile** drops every adjustment, after the question **Reset** *Domain* **column mapping?** (*Every adjustment is dropped and* Domain *goes back to its profile, for all its users and service accounts.*). Click **Reset**; a notice says **Column mapping reset**. The button is greyed when there is nothing to reset: *No adjustments: the mapping is the profile’s.*

After a save or a reset, the Service may warn: **Check the column mapping**, for example *Nothing is mapped to … any more.*

A Source window that holds a dataframe made before the change cannot run it: see [The active domain in Source windows](#source-windows).

**Rules ▸ Column mapping ▸ Open in Domains** opens this part on the session's active domain.

## Own columns {#own-columns}

Your own search and fetch columns are not on the Domains tab. They are at the foot of **Configuration ▸ Connections**, under **Own columns**. An account that may change only its own columns sees the tab as **Your columns**, with **Own columns** alone on it.

**Own columns** sets the columns you use in the session's active domain, for your own work only. They come before the domain's columns. The three lists are the same as on [Columns](#columns): **Fetch columns** (what a search reads from the source), **Search columns – strict** and **Search columns – fuzzy**. Each list shows its origin (**Own** when it is yours), and under it *The domain’s: …*.

Changing them needs `columns:override` and `analysis:run`. Without them the block reads *The columns in use. You need columns:override to change them for yourself.*

To use your own columns:

1. Type the names in a list, as on Columns. The same checks apply.
2. Click **Save own columns**.
3. Read the confirmation, **Use your own columns in** *Domain***?**: *For your own work in* Domain *only, until you restore them. What you make from a search under them (runs, evidence, reports, snaps, prints, exports) says so.* Click **Save**.
4. A notice says **Own columns saved**: *Domain: it applies from your next search and dataframe.*

To go back to the domain's columns, click **Restore** beside one of your lists, or **Restore all**. The question, **Restore the columns of** *Domain***?** (or **Restore the fetch columns of** *Domain***?**, and so on), says *Back to the domain’s.* Click **Restore**; a notice says **Columns restored**. **Restore all** is greyed when you use the domain's columns already: *You use the domain’s columns already.*

If the Service refuses, a notice **Own columns not saved** gives its reason. When the fetch columns no longer hold a field the rules need, the reason also shows under **Fetch columns**.

## Audit trail {#audit-trail requires=users:manage}

Each part keeps an **Audit trail** below it: every saved version, newest first. It is shown only to accounts with `users:manage`, and only when there is a version.

| Column | Shows |
| --- | --- |
| **Version** | The version number, such as *v4* |
| **Updated by** | Who saved it |
| **Date** | When |
| Last column | What was saved: **Config snippet** (Thresholds and Score lineage), **Preset** (Sensitivity: the preset, and the threshold version it made), **Columns** (each list) or **Adjustments** (Column mapping: *SOURCE → field*, or *removed*) |

The **Latest version** figure in the header is the latest line of the thresholds' audit trail.

## Unsaved changes {#unsaved-changes}

Edits on a part stay as unsaved changes until you save them. They are kept per Configuration window, domain and part, so they survive moving to another domain, part or tab, and docking the window. They are lost when you reload the page or sign out, and they are never stored in the browser.

### Discard changes {#discard}

**Discard changes** is shown on a part with unsaved changes (on Score lineage, also when edits are kept after another administrator's save). It asks first:

**Discard unsaved changes?**: *Your unsaved changes to* Domain *thresholds are dropped and the saved values are shown again. This cannot be undone.* (*… score lineage*, *… columns*, *… column mapping*, or *your own columns in* Domain.) Click **Discard**.

### In the footer, and when you close or leave {#unsaved-footer}

While any Domains part has unsaved changes, in any domain, also when the Domains tab is not shown:

- The window's footer says *Domains has changes that are not saved.*
- Closing the Configuration window asks **Close without saving?**: *Configuration has changes that are not saved. Close it, and they are lost.* **Close anyway** closes it; **Keep open** keeps it.
- Closing all windows counts it: *Configuration has changes that are not saved*.
- Leaving the page (reload, closing the browser tab, signing out) lists *Configuration has changes that are not saved: they will be lost.*

They count every unsaved change kept in the window: in another domain (marked *unsaved* on its button) or on another tab too, until it is saved or discarded, or the window closes. Unsaved own columns show their own line: *Your own columns have changes that are not saved.*

The footer's **Reload** reloads the session configuration, not the Domains parts, and keeps their unsaved changes.

## When another administrator was first {#changed-meanwhile}

Each part saves with the version it was read at. If another administrator saved the same part since, the Service refuses, and Linkx shows theirs:

| Part | Notice | What you see |
| --- | --- | --- |
| Thresholds | **Not saved: changed meanwhile**: *Name saved* Domain *thresholds since you opened them. Theirs are shown now and your edits are kept. Check them, then save again.* | Their values, with your edits on top |
| Sensitivity | **Not applied: changed meanwhile**: *Name changed* Domain *meanwhile. It is shown now; apply the preset again if you still want it.* | Their settings; apply the preset again |
| Score lineage | **Not saved: changed meanwhile** | Their version; your edits kept aside for **Apply again** (see [above](#lineage-conflict)) |
| Columns | **Not saved: changed meanwhile**: *Name changed* Domain *columns since you opened them. Theirs are shown beside your edits. Check them, then save again.* | Your edits, with *Someone changed this list since you began: …* under each list they changed |
| Column mapping | **Not saved: changed meanwhile**: *Name changed* Domain *column mapping since you opened it. Theirs is shown now and your edits are kept. Check them, then save again.* | Their rows, with your edits on top |

When the Service does not name the other administrator, the notice says *Someone else*.

When an administrator changes a setting of the session's active domain, everyone whose session is on that domain gets a notice, *Domain* **settings changed**: *An administrator changed the thresholds.* (or *sensitivity*, *score lineage*, *columns*, *column mapping*, *domain profile*), followed by *Runs that start from now on use them.* (or *use it.*), *The next search and dataframe use them.* (columns) or *Dataframes made before must be made again.* (column mapping). Your own saves are not announced back to you.

## When a part cannot be shown {#part-missing}

| What the part says | Means |
| --- | --- |
| *The Service does not offer this.* | The Service has no such part for this domain |
| Its reason, then *The current values are unknown, so they cannot be edited or saved.*, and **Retry** | The part could not be read (*The Service’s answer could not be read.* or *It could not be loaded.* when there is no other reason) |
| *Could not load detection thresholds. The current thresholds are unknown, so they cannot be edited or saved.*, and **Retry** | The thresholds could not be read |
| *Could not load the score lineage. The current values are unknown, so they cannot be edited or saved.*, and **Retry** | The score lineage could not be read |

Nothing is shown in place of values the Service did not send, so nothing unknown can be saved by mistake.

## Greyed buttons {#greyed}

Point at a greyed button to read why:

| Button | Greyed because |
| --- | --- |
| **Save N changed** (Thresholds) | Nothing changed, a value fails a check, or a save is running |
| **Save new version** | *Nothing changed yet.* / *A tier value is wrong: see the marked field.* |
| **Apply…** / **Apply again** | *Wait until the preset being checked is done.* / *Already on this preset; nothing was changed by hand.* |
| **Reset to profile** (Columns) | *Every list is the profile’s: nothing to reset.* / *Wait for the save to finish.* |
| **Reset to profile** (Column mapping) | *No adjustments: the mapping is the profile’s.* / *Wait for the save to finish.* |
| **Restore all** (Own columns) | *You use the domain’s columns already.* / *Wait for the save to finish.* |
| **Apply again** (Score lineage) | *Wait for the save to finish.* |
| **Save columns**, **Save own columns** | Nothing changed, or a list fails a check |
| **Add threshold**, **Add row** | The name is empty or not accepted; **Add row** also needs a field |

## The active domain in Source windows {#source-windows}

The session works under one active domain, switched in **Configuration ▸ System** or on a Source window's Storage page (see [Getting the data in](#source-input/domain)). Looking at a domain here does not switch it. What the Domains tab saves applies to the domain it was saved for: runs that start from then on, and the next search and dataframe, use it. A run already sent keeps the settings it was sent with.

When the session's domain changes:

- **A connected Source window reconnects** with the new domain's values when it is the window on top. A window behind others, or minimized, keeps its connection until you bring it forward, then reconnects: *Domain changed to* Domain*: reconnecting the storage…*, then **Reconnected to** *Domain*, or **Disconnected after domain change** with the reason.
- **A window that holds a dataframe keeps its domain.** On the Dataframe or Stream step, its connection and dataframe stay as they are. The footer shows **Window domain**, for example *Bank · session on Microfinance*; its tooltip gives the full notice: *This dataframe was made under …; the session is on …. Switch back to analyse it, or go back and create it again.* The run button stays greyed until the session is back on that domain, or you go back to the input step and make the dataframe again. Going back to the input step is also when the window takes the new domain.
- **A column mapping change** makes older dataframes unusable: *The column mapping has changed since this dataframe was made. Go back and create it again to use the new one.*

Source windows read the fields the domain's rules need from its column mapping, when you map a dataframe's columns and in the filter. In the mapping, those fields are marked *required*. See [Making the dataframe](#source-dataframe).

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| The fields cannot be changed and **Read-only** shows | The account lacks `users:manage` | Ask an administrator |
| **Not saved: changed meanwhile** | Another administrator saved the same part first | Check theirs, then save again (on Score lineage, **Apply again** first) |
| **Save failed** | The Service refused the thresholds or the score lineage; the reason is in the notice, or *The thresholds could not be saved.* / *The score lineage could not be saved.* | Read the reason; put the marked fields right |
| **Preset not applied** | The Service refused the preset (*The preset could not be applied.*) | Read the reason; try again |
| **Columns not saved** | The Service refused (*The columns could not be saved.*); the reason shows under the list it refused, such as *The fetch columns no longer hold a field the rules need.* | Add the column back, or fix the list |
| **Column mapping not saved** | The Service refused (*The column mapping could not be saved.*); the reason shows beside the row | Fix the row and save again |
| *Saved, but the Service does not apply it at the moment.* | The Service keeps this part but does not use it now | Ask the Service's administrators |
| *Could not load detection thresholds.* | The Service did not answer | Click **Retry** |
| *The Service does not offer this.* | The Service has no such part | Nothing to do here |
| *No row is mapped to: …* | A field the rules need has no row | Add a row for it, or make sure the data has that field under its own name |
| A Source window shows **Window domain** and its run is greyed | The window's dataframe was made under another domain | Switch the session back, or go back and make the dataframe again |
| A Source window has not reconnected after a switch | It is behind other windows or minimized | Bring it forward |

## Related {#related}

- [Configuration](#configuration)
- [Getting the data in](#source-input)
- [Source window](#source-window)
- [Users and privileges](#users)
- [Messages and what to do](#messages)
