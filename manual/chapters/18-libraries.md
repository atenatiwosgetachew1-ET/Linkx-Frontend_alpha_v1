---
id: libraries
title: Libraries
part: Administrators
order: 4
summary: The Libraries window, its sections and scopes (System, Device, Personal), and who sees which; the session's rule sets (list, upload, remove, the rule template); graph rendering with the GPU and its benchmark; and the report templates.
windows: window/libraries, libraries/rules, libraries/graph-rendering, libraries/report-templates
---

The **Libraries** window keeps what windows and analyses build on: the rule sets of the session, how graphs are drawn on this computer, the settings new Graph, Table and Chart windows start with, the node icons, and the report templates. Its heading reads **Libraries**, with the line *Rule sets, window defaults, icon sets, rendering and report templates.*

This chapter covers the window, **Rules**, **Graph rendering** and **Report templates**. The window defaults and the icon sets are in [Window defaults and icon sets](#libraries-defaults): [Graph defaults](#libraries-defaults/graph-defaults), [Table defaults](#libraries-defaults/table-defaults), [Chart defaults](#libraries-defaults/chart-defaults) and [Icon sets](#libraries-defaults/icon-sets).

## Who can use it {#who}

Every account can open Libraries: the launcher's **Libraries** button needs no privilege. Which sections you see depends on your account:

| Section | Scope | The line under its name | Who sees it |
| --- | --- | --- | --- |
| **Rules** | System | *Rule sets available to this session.* | Accounts with `config:read`. Changing rules needs `config:write` and `users:manage` |
| **Graph rendering** | Device | *GPU rendering for large graphs.* | Everyone |
| **Graph defaults** | Personal | *Default graph settings.* | Everyone |
| **Table defaults** | Personal | *Default table settings.* | Everyone |
| **Chart defaults** | Personal | *Default chart settings.* | Everyone |
| **Icon sets** | Personal | *Node icons for graphs.* | Everyone except view-only accounts (without `graph:create`), which cannot give nodes icons |
| **Report templates** | System | *Report and chart snap layouts.* | Everyone; no one can change them |

A section your account does not see is not shown at all. The bar of sections down the left of the window shows each section's name, with its scope and its line under it.

## Scopes {#scopes}

Each section has a scope. The window's header shows the scope of the section you are on (**Scope**), and the footer says what it means:

| Scope | Applies to | The footer reads |
| --- | --- | --- |
| **System** | The whole session, for everyone | *System library. Applies to the whole session.* when your account may change it (Rules, with `config:write` and `users:manage`). Otherwise, and on **Report templates** for everyone: *System library. Applies to the whole session; read only.* |
| **Device** | This browser on this computer, for every account that signs in here | *Device library. Applies to this browser on this device only.* |
| **Personal** | Your account, in this browser only | *Personal library. Applies to your account in this browser only.* |

A **Device** setting describes the computer: it is the same for everyone who signs in on this browser, and stays after you sign out. A **Personal** setting is yours: another account signing in on the same browser has its own, and it does not follow you to another browser or computer.

The header also shows **Session**: the analysis session the window works with (point at it to read the whole id), or *not initialized* while the session is starting.

## Opening the window {#opening}

There is one Libraries window at a time. Each of these opens it, or brings it to the front and switches it to the section named:

| From | What it opens |
| --- | --- |
| The launcher's **Libraries** button | The window, on the section it was on last. A new window opens on **Rules**, or, without `config:read`, on **Graph rendering**. |
| **Manage rules** in Configuration ▸ Rules | **Rules**. See [Configuration](#configuration). |
| **Rules library** in a Source window, under **Review before analysis** | **Rules**, in a window titled **Rules library**. See [Rules library](#source-dataframe/rules-library). |
| **Open Libraries** on the Graph window notices **Faster drawing available** and **GPU benchmark needed** | **Graph rendering**. See [Drawing limits and faster drawing](#messages/graph-drawing-messages). |

If a link asks for a section your account does not see (for example **Rules** without `config:read`), the window stays on the section it shows, or opens on the first section you see.

The window keeps the section it is on, also when your workspace is restored.

### The window's title {#title}

A window opened from a Source window is titled **Rules library**. Its title then follows the section you choose: **Graph rendering**, **Icon sets** and so on, and **Rules library** again on **Rules**. A window opened any other way keeps the title **Libraries**, and a title you typed yourself is never changed.

### Help {#help}

The window's Help button (*Help for this window*) opens this manual at the section you are on: this chapter for **Rules**, **Graph rendering** and **Report templates**, and [Window defaults and icon sets](#libraries-defaults) for the defaults and the icon sets.

## Rules {#rules requires=config:read}

![Libraries: Rules](images/libraries-rules.png "The rule sets of this session; the active one is used by analyses")

The rule sets the session can apply to an analysis. The page is headed **Rules library**, **Rule sets**, with the line *The rule sets loaded for this session. The active one is chosen in Configuration → Rules.* The section needs `config:read`; without it, it is not shown.

### The list {#rules-list}

The figures at the top:

| Figure | Shows |
| --- | --- |
| **Loaded** | How many rule sets the session has (*rule sets*) |
| **Built-in** | How many are built in (*kept by the Service*) |
| **Custom** | How many were uploaded (*uploaded*) |
| **Active rule** | The rule set analyses use by default (*in use*), or **—** and *none chosen* when there is none |

Under **Rule sets** (*Every rule set this session can apply.*), the table lists each **Rule**, its **Type** (**Built-in** or **Custom**) and its **Status** (**Active** or **Available**). Type part of a name in **Filter rules** to narrow the list; upper and lower case are the same. *No rules loaded for this session.* shows when the session has none, and *No rule matches the filter.* when the filter matches none.

The list is loaded when the window first needs it, with *Loading rules…* over the window. **Reload**, in the footer of the **Rules** section, loads it again. It is greyed while a rule is being uploaded or removed (*Wait until the current rule action has finished.*) and while the session is starting (*The analysis session is not initialized yet.*).

When the Service refuses to remove a rule because it is built in, Linkx marks that rule **Built-in** from then on, until you sign out.

### Who can change rules {#rules-who}

Rules apply to everyone in the session, so changing them needs `config:write` **and** `users:manage`, as the shared configuration does. Only accounts with both see **Choose active rule**, **Remove** and **Upload a rule** with its rule template. Other accounts see the list only, and the footer reads *System library. Applies to the whole session; read only.*

**Choose active rule** (*Choose the active rule in Configuration → Rules*) opens Configuration ▸ Rules, where you choose the rule in **Change the active rule** and save. See [Configuration](#configuration).

### Upload a rule {#rules-upload}

**Upload a rule**: *A JSON rule file. It becomes available to every Source window of this session.*

To upload a rule:

1. Click **Get the latest rule template** to download the Service's template, `Linkx_Rules_Template.zip`, and write your rule from it. While it downloads the link reads **Downloading…**, and a second click does nothing.
2. Under **Rule file (JSON)**, choose the `.json` file.
3. Optionally type a **Rule name**, up to 120 characters.
4. Click **Upload rule**. It is greyed until a file is chosen (*Choose a rule file first.*) and while another rule action runs. *Uploading rule…* shows over the window.
5. Linkx confirms **Rule uploaded**: *Rule uploaded successfully.* The form is cleared and the list shows the new rule.

If the rule was uploaded but the list could not be read again, the notice says so: **Rule uploaded**: *Rule uploaded, but the list could not be read again: Reload to see it.* Click **Reload**.

When the Service refuses the file, Linkx shows its reason:

| Notice | Meaning |
| --- | --- |
| **Rule upload**: the Service's reason, or *Rule upload failed.* | The Service answered but did not take the rule |
| **Rule upload failed**: *“…”: This rule name belongs to a built-in rule set. Choose another.* | The name is reserved for a built-in rule set |
| **Rule upload failed**: *“…”: A relationship in this rule is a built-in pattern. Rename it.* | A relationship in the file has a built-in name |
| **Rule upload failed**: *Rule upload failed.*, or the Service's reason, such as *Your account lacks the “…” permission.* | The upload was refused |

### Remove a rule {#rules-remove}

![Confirm remove](images/libraries-rules-confirm.png "Remove armed: the countdown, and the line under the list")

Only custom rules can be removed: built-in rules have no **Remove**. Removing a rule deletes it for good, for the whole session.

To remove a rule:

1. Click **Remove** on its row. The button turns into **Confirm remove (6 s)** and counts down, and the line *Click “Confirm remove” within 6 seconds to permanently remove “…”.* appears under the list.
2. Click **Confirm remove** before the count reaches 0. If you wait, the button goes back to **Remove** and nothing is removed.
3. *Removing rule “…”…* shows over the window. Linkx confirms **Rule removed**: *Rule “…” was removed.*

If the rule was removed but the list could not be read again: **Rule removed**: *Rule “…” was removed, but the list could not be read again: Reload to see it.* Click **Reload**.

| Notice | Meaning |
| --- | --- |
| **Built-in rule**: the Service's reason | The rule is built in and the Service keeps it. Linkx marks it **Built-in**, and **Remove** goes from its row |
| **Rule removal**: the Service's reason, or *Could not remove the selected rule. Try again.* | The Service did not remove the rule |

## Graph rendering {#graph-rendering}

![Libraries: Graph rendering](images/libraries-graph-rendering.png "How graphs are drawn in this browser, and the benchmark")

How Graph windows are drawn in this browser: with **standard drawing**, or with the graphics card (**GPU drawing**), which can draw larger graphs. This is a **Device** setting: it describes this computer, applies to every account that signs in on this browser, and needs no privilege.

The page is headed **Graph rendering**, with the title **Standard drawing** or **GPU drawing** and the line *How Graph windows are drawn. The choice applies to this browser only.* Its mark reads **GPU off**, **GPU on**, or **GPU chosen, not in use** when you chose GPU drawing but it cannot be used now.

### Can the browser use the graphics card? {#gpu-status}

A web page cannot see the computer's graphics card, only what the browser offers it. Linkx checks this when it first needs to, with a short drawing test. The figures show the result:

- **GPU drawing**: the status word below, *in this browser*.
- **Last checked**: when the check ran, *kept for this browser tab*. A check is kept for this tab only, for up to 12 hours.

| Status | What it means (as the page says it) |
| --- | --- |
| **Available** | The browser draws with the graphics card (it may hide which card). GPU drawing can be used. |
| **Available, may be slow** | GPU drawing can be used, but the check found something that may slow it. The page says *GPU drawing may be slow here:* followed by what it found: *The draw test was slow, so large graphs may not be smoother than with standard drawing.*, *The browser expects drawing with this card to be slow.* or *The browser reports about … GB of computer memory, which large graphs may run short of.* |
| **Not in use** | *The browser is drawing in software, without the graphics card. This does not mean the computer has none.* |
| **Not confirmed** | *The browser will not confirm that it draws with a graphics card. This does not mean the computer has none.* |
| **Not available now** | *The browser is not offering WebGL 2 to this page. It may be turned off, blocked after a fault, or not supported. This does not mean the computer has no graphics card.* |
| **Test failed** | *The browser offers the graphics card, but the draw test did not finish.* |
| **Paused** | *A graph could not be drawn with the GPU, so GPU drawing is paused in this browser tab. This can follow sleep, a driver restart or a browser fault.* |

Only **Available** and **Available, may be slow** let you use GPU drawing. For the others, the page lists **What you can try**:

- **Not in use** and **Not confirmed**: *In the browser settings, turn on graphics (hardware) acceleration, then restart the browser.* · *Update the graphics driver.* · *A remote desktop or virtual machine often cannot use the computer's graphics card.* · *To see what the browser uses, open chrome://gpu, edge://gpu or about:support (Firefox).*
- **Not available now** and **Test failed**: *Restart the browser, then press Check again.*, then the same four.
- **Paused**: *Press Check again to try once more.* · *If it keeps happening, turn GPU drawing off or update the graphics driver.*

**Check again**, beside **Drawing**, shows while GPU drawing cannot be used. It checks the browser once more at once; **Last checked** shows the new time. Open Graph windows follow the new result.

### Turn GPU drawing on or off {#gpu-switch}

Under **Drawing** (*GPU drawing is off by default. It can be turned on when the browser can use the graphics card.*):

To turn on GPU drawing:

1. Turn on **Use the GPU for graphs** (*Can be faster for large graphs. Turning it on first runs a short benchmark that sets how many nodes this computer can show. If the GPU fails, graphs switch back to standard drawing on their own.*). The switch is greyed while the browser cannot use the graphics card.
2. If this computer has no benchmark result yet, the **GPU benchmark** page opens first. Click **Start benchmark** (see [The GPU benchmark](#gpu-benchmark)).
3. When the benchmark gives a limit, Linkx says *GPU drawing is now on.* With a result already kept, the switch turns on at once.

To turn it off, turn off the switch: it takes effect at once, without a question. A choice already made can always be turned off, even when the GPU cannot be used now.

The line under the switch says how graphs are drawn now: *Graphs are drawn with* **the GPU** or **standard drawing**. The choice applies at once to every open Graph window, also in other tabs of this browser.

Other lines you may see:

- *You chose GPU drawing, but it cannot be used now, so standard drawing is used. You can leave the choice on or turn it off.*
- *GPU graphs use a temporary limit of 5,000 nodes until the benchmark is run.* GPU drawing is on, but this computer has not been measured. Run the benchmark.
- **Choice not kept**: *This browser would not keep the GPU drawing choice (its storage is full or blocked), so graphs stay with standard drawing.* The browser refused to store the choice.

### The benchmark result {#gpu-result}

Under **Benchmark** (*Sets how many nodes a GPU graph may show on this computer. Kept in this browser; run it again whenever you like.*):

| What you see | Meaning |
| --- | --- |
| *Not run yet.* | This computer has not been measured |
| *Up to … nodes; may be slow above ….* | The limit the benchmark set, and from how many nodes a GPU graph is marked "may be slow" |
| *Standard drawing suits this computer better: 2,000 nodes were too slow with the GPU.* | The last benchmark found the GPU slower than standard drawing; GPU drawing is off |
| *This result may be out of date: …* | The graphics card in use changed (*the graphics card in use changed*), or the browser was updated (for example *the browser was updated (Chrome 156 to Chrome 157)*). Run it again |
| *The last benchmark did not finish: the browser stopped at … nodes.* (and *The result below is from before.*) | The browser froze or closed during a run. The result shown, if any, is the one before |

Below the result, each size tested: *… nodes: … frames a second (smooth)*, *(usable)*, *(too slow)* or *(failed)*, then *Run … with … in …. A guide: graphs with many labels, icons or links run slower.*, naming when it ran, the graphics card and the browser.

**Run benchmark** (or **Run again** once there is a result) opens the benchmark page. It is greyed while the browser cannot use the graphics card (*GPU drawing cannot be used now (see Drawing above), so there is nothing to measure.*).

**Copy details** copies a plain-text summary for technical support: the time, the browser and its version, the screen size, the check's result and reasons, your choice, the limits in use and each benchmark size. It holds no names, addresses or session. The button reads **Copied**, or **Could not copy** when the browser refused, for a moment.

### The GPU benchmark {#gpu-benchmark}

The benchmark fills the whole page. Its title is **GPU benchmark**, with the name of the graphics card under it, or *The browser hides the name of the graphics card*.

**Before you start**: *Sample graphs are drawn at growing sizes and moved, with geo location maps around some of their entities, to find how many nodes this computer can show. It usually takes 15 to 30 seconds and stops at the first size that is too slow.*

- *Keep this tab in front.*
- *Close other heavy programs, and plug a laptop in.*
- *The page may pause for a few seconds on the larger sizes.*

Nothing runs until you click **Start benchmark**. The sample graphs are drawn on the left (*The sample graphs are drawn here.*, then *Finished.*).

**Sizes** lists **1,000 nodes**, **2,000 nodes**, **5,000 nodes**, **10,000 nodes** and **20,000 nodes**. Each reads *Waiting*, then *Drawing…* and *Measuring…*, then how many frames a second it drew and its word:

| Word | Means |
| --- | --- |
| **Smooth** | 30 frames a second or more |
| **Usable** | 15 frames a second or more |
| **Too slow** | Under 15 frames a second: the run stops here |
| **Failed** | The size could not be drawn |

Sizes not reached read *Not run*. The page says *Smooth: 30 frames a second or more. Usable: 15 or more.*

When it ends, **Result** says one of these:

| Result | What happens |
| --- | --- |
| **Up to … nodes**: *GPU graphs on this computer can show up to … nodes at once. Above …, they are marked “may be slow”.* (or *All of them ran smoothly.*) | The limit is the largest size that was usable, up to 20,000. It is kept in this browser. If you came from the switch, *GPU drawing is now on.* |
| **Standard drawing suits this computer better**: *With the GPU, 2,000 nodes ran below 15 frames a second. Standard drawing already allows 2,000, so GPU drawing is off.* | The result is kept, and GPU drawing is turned **off**, also when it was on before you ran the benchmark again |
| *The smallest graph could not be drawn with the GPU, so there is no result and nothing was changed.* | Nothing is kept; the earlier result, if any, stays |

If the run stops, **Stopped** says why, and nothing is changed:

| Message | Cause |
| --- | --- |
| *The benchmark was cancelled. Nothing was changed.* | You clicked **Cancel** or pressed [[Esc]] |
| *The benchmark stopped because this tab was not visible, which would make the result wrong. Keep it in front and run it again.* | The tab went to the background |
| *The browser is holding frames back (a battery saver, or a very busy computer), so nothing could be measured. Plug the computer in, close other heavy programs, and run it again.* | The browser slowed itself down |
| *The benchmark could not run. Nothing was changed.* | Something else went wrong |

Then **Run again** runs it once more and **Done** closes the page. The page ends with *A guide, not a promise: graphs with many labels, icons or links run slower than the sample.*

The button at the top reads **Cancel** while the benchmark runs and **Close** otherwise. [[Esc]] cancels a run, and closes the page when nothing runs. [[Tab]] moves only between the page's buttons. When the page closes, you are back where you were.

The result is kept in this browser for every account that signs in here, and other tabs of this browser follow it. Graph windows use its limit: see [Reference: limits and privileges](#reference).

## Report templates {#report-templates}

![Libraries: Report templates](images/libraries-report-templates.png "The report and chart layouts, read only")

The layouts graph reports, tabular reports and chart snaps are drawn in. The page is headed **Reports**, **Report templates**, with the line *The layouts graph reports, tabular reports and chart snaps are drawn in. Built-in templates cannot be changed or removed.* The section is read only for everyone; its footer reads *System library. Applies to the whole session; read only.*

| Figure | Shows |
| --- | --- |
| **Templates** | How many templates there are (*available*) |
| **Built-in** | How many come with Linkx (*cannot be changed*) |
| **Defaults** | How many are the default of their kind (*one per kind of report*) |
| **Kinds** | The kinds of template: *Graph report, Table, Chart snap* (*3 kinds*) |

Under **Available templates** (*Each with a preview of a page drawn in it.*), each template shows a preview, its name with **Default** and **Built-in**, a description, and its **Kind**, **Version** and what it is **Used by**. Click *… sections* under it to list its sections.

| Template | Kind | Version | Used by | Sections |
| --- | --- | --- | --- | --- |
| **NBE LinkX Graph Report** | Graph report | 1 | Graph window ▸ Export ▸ Generate report…; Reports ▸ Download report | 11: Cover, Summary, The graph, Subjects of interest, Relationships and patterns, Measures (charts), Timeline, Alerts and indicators, Assessment and next steps, Method (Appendix A), Tables (Appendix B on) |
| **NBE LinkX Table** | Table | 1.0 | Table window ▸ Export ▸ Print table… | 3: the header (NBE logo; LINK ANALYSIS · TABLE; source), the table with its column header on every page, the footer (CONFIDENTIAL · For authorised investigation use only; page n / N) |
| **NBE LinkX Chart Snap** | Chart snap | 1.0 | Chart window ▸ Export ▸ Take snaps… and Print charts | 3: the header (NBE logo; LINK ANALYSIS · CHART SNAP; source), the body (the charts; CONFIDENTIAL watermark), the footer (CONFIDENTIAL · For authorised investigation use only) |

The page ends with *Uploading your own templates and choosing one per kind are coming later.*

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| No **Rules** section | Your account lacks `config:read` | Ask an administrator if you need it |
| No **Upload a rule**, **Remove** or **Choose active rule** | Changing rules needs `config:write` and `users:manage` | Ask an administrator |
| **Rules not loaded**: *Could not load configuration. Try again.* (or the Service's reason) | The rule list could not be read | Click **Reload**; if it stays, see [Messages and what to do](#messages/libraries-messages) |
| **Session not ready**: *The analysis session is not initialized yet.* | The session is still starting | Wait a moment and try again |
| **Rule template**: *The Service has no rule template.* | The Service offers no template | Ask technical support for the rule format |
| **Rule template**: *The rule template could not be downloaded.* | The download failed | Try again later |
| **Rule uploaded** or **Rule removed**, *… but the list could not be read again: Reload to see it.* | The change was made; the list is out of date | Click **Reload** |
| **Remove** went back to itself | The 6 seconds to confirm ran out | Click **Remove**, then **Confirm remove** in time |
| **GPU drawing** reads **Not available now**, **Not in use**, **Not confirmed** or **Test failed** | The browser is not offering the graphics card to Linkx | Follow **What you can try**, then click **Check again** |
| **GPU drawing** reads **Paused** | A graph lost the graphics card (after sleep, a driver restart or a browser fault) | Click **Check again**; if it keeps happening, turn GPU drawing off |
| **Use the GPU for graphs** and **Run benchmark** are greyed | The browser cannot use the graphics card now | As above |
| *The benchmark stopped because this tab was not visible…* | The tab went to the background | Keep the tab in front and run it again |
| *The browser is holding frames back…* | A battery saver or a busy computer | Plug the computer in, close other programs, and run it again |
| *Standard drawing suits this computer better…*, and GPU drawing is off | The GPU was slower than standard drawing | Use standard drawing; run the benchmark again after a driver or browser update |
| **Choice not kept** | The browser would not store the choice | Free space in the browser, or allow it to store site data |

All Libraries messages are listed in [Messages and what to do](#messages/libraries-messages).

## Related {#related}

- [Window defaults and icon sets](#libraries-defaults)
- [Configuration](#configuration)
- [The Graph window](#graph)
- [Reference: limits and privileges](#reference)
