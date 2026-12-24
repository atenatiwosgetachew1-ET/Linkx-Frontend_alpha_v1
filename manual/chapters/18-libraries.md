---
id: libraries
title: Libraries
part: Administrators
order: 4
summary: Rule sets, graph rendering, window defaults, icon sets and report templates.
windows: window/libraries
---

The Libraries window keeps what windows and analyses build on: the rule sets of the session, how graphs are drawn on this computer, the settings new Graph, Table and Chart windows start with, node icons, and report templates.

## System and device libraries

Each library has a scope, shown in the window's header and beside each section's name:

| Scope | Applies to | Who changes it |
|---|---|---|
| **System** | The whole session, for everyone | Rules: accounts with `config:write` and `users:manage`, as for the shared configuration. Report templates: no one yet |
| **Device** | This browser on this computer only | You. It is kept in this browser and does not follow you to another computer |

The **Rules** section needs `config:read`; without it, the section is not shown. The footer repeats the scope: *Applies to the whole session* (or *read only*), or *Applies to this browser on this device only.*

| Section | Scope | Holds |
|---|---|---|
| **Rules** | System | The rule sets available to this session |
| **Graph rendering** | Device | GPU rendering for large graphs |
| **Graph defaults** | Device | Default graph settings |
| **Table defaults** | Device | Default table settings |
| **Chart defaults** | Device | Default chart settings |
| **Icon sets** | Device | Node icons for graphs |
| **Report templates** | System | Report and chart snap layouts |

## Rules

![Libraries: Rules](images/libraries-rules.png "The rule sets of this session; the active one is used by analyses")

The figures show how many rule sets are **Loaded**, how many are **Built-in** (kept by the Service) and **Custom** (uploaded), and the **Active rule**. The table lists each **Rule**, its **Type** and its **Status** (**Active** or **Available**). Type in **Filter rules** to narrow the list.

To upload a rule:

1. Click **Get the latest rule template** to download the Service's template, and write your rule from it.
2. Under **Upload a rule**, choose the **Rule file (JSON)**.
3. Optionally type a **Rule name**.
4. Click **Upload rule**. Linkx confirms *Rule uploaded*. The rule becomes available to every Source window of this session.

To remove a custom rule, click **Remove** on its row, then **Confirm remove**. Removing a rule deletes it permanently. Built-in rules are kept by the Service: removing one is refused.

To choose the rule analyses use, click **Choose active rule**. It opens Configuration ▸ Rules, where you pick it in **Change the active rule** and save. **Reload** in the footer loads the rule list again.

## Graph rendering

How Graph windows are drawn in this browser. **GPU drawing** is off by default. It can be turned on when the browser can use the graphics card.

To turn on GPU drawing:

1. Open **Graph rendering** and turn on **Use the GPU for graphs**.
2. A short benchmark runs first. It draws sample graphs and sets how many nodes this computer can show with the GPU. Keep the tab in front while it runs.
3. When it ends, Linkx says *GPU drawing is now on.*

The result is kept in this browser. Run the **Benchmark** again whenever you like (**Run benchmark**, then **Run again**). If the browser cannot use the GPU now, Linkx falls back to standard drawing and says what you can try, such as turning on graphics acceleration in the browser or updating the graphics driver; **Check again** tests it once more.

The benchmark includes graphs with Geo location halos. Run it again if your estimate was measured before map halos were added to the benchmark.

## Graph defaults

How a new Graph window starts. A Graph window follows these until it has settings of its own; windows already set up keep what they have.

| Block | Settings |
|---|---|
| **First view** | **Nodes shown first** (1 to 2,000; 25 by default; above 300 the Graph window warns that it may slow down), **Order of the nodes** (**First to last** or **Last to first**), **Layout**, and for a hierarchical layout its **Direction** (**Top to bottom** or **Left to right**) and **Order levels by** (**Edge direction** or **Hub size**) |
| **Drawing** | **Performance mode** (labels, titles, link weights and physics stay off), **Show labels**, **Show titles**, **Show link weights**, **Physics** (off anyway from 300 shown nodes) |
| **Helpers** | **Alert rules**, **Actor profile card**, **Domain formatting rules**, **Edge bundling** with its **Smallest bundle** (2 to 50) |
| **Geo location** | **Show the location** and **Map shown (km across)**. See [The Graph Window](#graph) for how to use the map. |
| **On-graph components** | The cards and marks drawn over a graph; these apply at once to every Graph window on this device, open ones too |

**Reset to built-in** puts every graph setting on the page back as it was built in; the on-graph components are not changed.

## Table defaults

How a new Table window starts: **Opens on** (**Nodes** or **Links**), the **Scope** of rows it lists first (**All in the scope** or **Selected on the graph**), **Follow selection**, the **Built-in columns** of each tab and how they are sorted, and how **Print table** begins (**Rows to print**, **Page orientation**). **Reset to built-in** puts them back.

## Chart defaults

How a new Chart window starts: its **Scope**, which **Starting charts** come up, whether charts are generated **Automatic** or **Manual**, **Colour charts by a schema** (off: charts are drawn in shades of grey), the **Colour schema**, and **Follow selection** (each chart zooms to what is selected on the graph). **Reset to built-in** puts them back.

## Icon sets

![Libraries: Icon sets](images/libraries-icons.png "The built-in set and your own sets, and the space they use")

The icons a node can be given in a Graph window: the **LinkX Standard** set that comes with Linkx, and sets of your own images. Turn a set on (**In album**) to offer its icons in the Graph window's icon album.

To make an icon set:

1. Click **New set**.
2. Type the **Set name** and, optionally, a **Description (optional)**.
3. Click **Choose images, or drop them here**, or drop image files on it. Square images on a clear background work best. Each file becomes one icon, named after the file.
4. Check the list of chosen images: change an icon's name if needed, or click **Leave out** to drop one.
5. Click **Create set with N icons**.

To add icons to a set later, choose the set and click **Add icons**. To remove a set, click **Delete set**, then **Confirm delete**.

To move a set to another browser, choose it and click **Export** to save it as a file; in the other browser, click **Import set…** and choose the file.

| Limit | Value |
|---|---|
| File types | SVG, PNG, JPEG or WebP |
| One image | Up to 100 KB |
| Icons in one set | Up to 200 |
| Custom sets | Up to 20 |
| All custom icons together | Up to 3 MB in this browser |
| A name | Up to 60 characters |

Custom sets are kept in this browser. An icon put on a node is saved with the graph, so graphs stay whole when a set is changed, deleted or missing on another device.

## Report templates

The layouts of reports and chart snaps. Each template shows a preview of a page drawn in it, with its **Kind**, **Version** and what it is **Used by**; the default of each kind is marked **Default**. Built-in templates cannot be changed. Uploading your own templates and choosing one per kind are coming later.

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *Uploading a rule needs config:write and users:manage.* (or *Removing a rule…*) | The account cannot change system libraries | Ask an administrator |
| *Built-in rules are kept by the Service; removal will be refused.* | The rule is built in | Nothing to do; choose another active rule instead |
| *The Service has no rule template.* | No template is offered | Ask technical support for the rule format |
| *The analysis session is not initialized yet.* | The session is still starting | Wait a moment and try again |
| GPU drawing says *Not available now* | The browser is not offering the graphics card | Follow the suggestions shown, then click **Check again** |
| *The benchmark stopped because this tab was not visible* | The tab went to the background | Keep the tab in front and run it again |
| Only some icons were added | The set is full | A set holds up to 200 icons: make a second set |

## Related

- [Configuration](#configuration)
- [The Graph window](#graph)
- [Table and Chart windows](#table-and-chart)
