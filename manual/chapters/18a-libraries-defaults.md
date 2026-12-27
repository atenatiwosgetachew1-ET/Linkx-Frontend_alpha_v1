---
id: libraries-defaults
title: Window defaults and icon sets
part: Administrators
order: 4.1
summary: How new Graph, Table and Chart windows start, the node icons of your own, and how Linkx keeps them for your account in this browser.
windows: libraries/graph-defaults, libraries/table-defaults, libraries/chart-defaults, libraries/icon-sets
---

This chapter covers four sections of the Libraries window: **Graph defaults**, **Table defaults**, **Chart defaults** and **Icon sets**. They hold how your new Graph, Table and Chart windows start, and the node icons you add yourself.

The other sections of the window (**Rules**, **Graph rendering** and **Report templates**) are in [Libraries](#libraries).

## Who can use it {#who}

| Part | Who sees it |
| --- | --- |
| **Graph defaults**, **Table defaults**, **Chart defaults** | Every account that can open Libraries, view-only accounts too. They need no permission: they are your own settings. |
| **Print table** on **Table defaults** | Accounts that can print a table (with the right to create graphs). A view-only account has no **Print table** in its Table window, so the part is not shown. |
| **Icon sets** | Accounts that can create graphs. A view-only account cannot put icons on nodes, so the section is not shown. |

## How these are kept {#kept}

These four sections are *personal* libraries. The window's header shows **Scope** · **Personal**, each section's name in the list reads *Personal · …*, and the footer says *Personal library. Applies to your account in this browser only.*

- They are kept in this browser, for your account. Another account that signs in on the same browser has its own.
- They do not follow you to another browser or computer, and nothing is sent to the Service. To use an icon set elsewhere, export it as a file (see [Icon sets](#icon-sets)).
- Signing out does not remove them: they are there when you sign in again in this browser.
- A change shows at once in your other Linkx tabs in this browser.
- **Graph rendering** is not personal: it describes this computer and applies to every account on this browser (see [Graph rendering](#libraries/graph-rendering)).

**Values kept before they were per account.** Earlier, this browser kept one copy of these values for everyone who used it. The first account that uses them after signing in takes that copy over, once; the shared copy is then removed, so every other account starts from the built-in values.

**How many accounts.** A browser keeps the personal values of the 20 accounts that signed in most recently. When another account signs in, the values of the account that signed in longest ago are removed.

**What is not kept here.** What depends on a graph's data is set in each window, not here: a label's property, link aggregation and formatting rules in the Graph window, and the property columns in the Table window. No records or graph data are kept. The icons you upload are kept as images, in this browser.

### Which windows follow them {#which-windows}

| Window | What follows the defaults |
| --- | --- |
| A new window | Starts from them. |
| An open window that has no settings of its own yet | Follows a change at once. |
| A window that has settings of its own (after its first change) | Keeps its own. A change here does not reach it. |
| **Print table** | Its **Rows** and **Page** are read from **Table defaults** each time you open **Print table…**, in every Table window, open ones too. They are not kept per window. |
| **On-graph components** | Apply at once to every Graph window, open ones too. |
| **Icon sets** | A change shows at once in the icon album of every open Graph window. |

A Chart window has settings of its own after its first change, or once its first charts come up.

Two places in the Graph window go back to **Graph defaults** even after the graph has its own settings: **Reset this graph** in **Settings** (see [The Graph side panel](#graph-panel/settings)), and **Reset graph** (see [Reset graph](#graph/reset-graph)). Each newly fetched graph also starts with the **Nodes shown first** set here (see [How much is drawn](#graph/how-much-is-drawn)).

### When the browser does not keep a change {#not-kept}

If the browser's storage is full or blocked, the change still applies until the page is reloaded, and a warning says so once while the page is shown:

**Defaults not kept**: *This browser would not keep the change (its storage is full or blocked). It applies until the page is reloaded.*

For icon sets, the change is not made: see [Limits and messages](#icon-messages).

## Graph defaults {#graph-defaults}

![Libraries: Graph defaults](images/libraries-graph-defaults.png "How a new Graph window starts")

**Graph defaults** (**Graph window defaults**) sets *how a new Graph window starts: how much it shows first, how it is laid out, what it draws, which helpers are on, and how the geo location is shown.*

The pill beside the title reads **Built-in defaults** until you change something, then **Customised**. Four figures sum up the page:

| Figure | Shows |
| --- | --- |
| **Shown first** | The number of nodes, *nodes* |
| **Layout** | The layout's name; *left to right* or *top to bottom* for **Hierarchical** and **Layered**, otherwise *starting layout* |
| **Performance mode** | **On** (*labels, weights and physics off*) or **Off** (*draws labels, titles, link weights*, as many as are on, or *nothing extra drawn*) |
| **On-graph components** | How many are shown, *of 7 shown* |

The line under them says: *A Graph window follows these until it has settings of its own (its first change); windows already set up keep what they have. What depends on the data (a label's property, link aggregation, formatting rules) is set in each graph.*

### First view {#graph-first-view}

*How much of a graph is drawn when it opens, and how it is arranged.*

| Setting | Choices | Built in |
| --- | --- | --- |
| **Nodes shown first** | 1 to 2,000. Its tip: *How many nodes a graph draws when it is fetched. Range 1 to 2,000 · Default 25 · Above 300 the Graph window warns that it may slow down.* | 25 |
| **Order of the nodes** | **First to last**, **Last to first** (*Which end of the graph's own order the first nodes are taken from.*) | **First to last** |
| **Layout** | The layouts below | **Concentric (default)** |
| **Links along the chart** | Only for **Timeline**: **By time (true distance)**, **Even (same room for each link)** | **By time (true distance)** |
| **Direction** | Only for **Hierarchical** and **Layered**: **Top to bottom**, **Left to right** | **Top to bottom** |
| **Order levels by** | Only for **Hierarchical**: **Edge direction**, **Hub size** | **Edge direction** |

Type the number in **Nodes shown first**; it is kept when you leave the field or press [[Enter]]. A number outside the range is brought to the nearest limit; anything that is not a number puts the old value back. Above 300, the page says *More than 300 nodes at once can make standard drawing slow.*

Choosing **Hierarchical** sets **Direction** back to **Top to bottom** and **Order levels by** back to **Edge direction**.

The layouts, with the hint shown under them (and when you point at one):

| Layout | Hint |
| --- | --- |
| **Concentric (default)** | *Rings around the most connected entities.* |
| **Hierarchical** | *Levels, top down. Needs fewer than 300 shown nodes; layered is used above that.* |
| **Layered** | *Layers by distance from the start, for larger graphs.* |
| **Circle** | *Every entity on one circle.* |
| **Star** | *One hub in the middle, the rest around it.* |
| **Radial** | *Rings by distance from the centre.* |
| **Grid** | *Rows and columns.* |
| **Spiral** | *One line winding out from the centre.* |
| **Peacock (hubs and their leaves)** | *Hubs with their leaves fanned around them.* |
| **Grouped (clusters by type or property)** | *Clusters by node type.* |
| **Minimize crossed links** | *Each connected group on its own ring, ordered to cross as few links as it can. Physics stays off.* |
| **Timeline (entities on lines, links by date)** | *Each entity on a line of its own, links placed by their date.* |

For what each layout does in a graph, see [Layouts](#graph-panel/layouts) and [The Timeline layout](#graph-timeline-map/timeline-layout).

### Drawing {#graph-drawing}

*What a new graph draws. Performance mode keeps large graphs quick by leaving the rest off.*

| Switch | What it does | Built in |
| --- | --- | --- |
| **Performance mode** | *Labels, titles, link weights and physics stay off while it is on.* | On |
| **Show labels** | *The name beside each node.* | Off |
| **Show titles** | *The title over each link.* | Off |
| **Show link weights** | *Each link's weight, drawn on it.* | Off |
| **Physics** | *Nodes settle by themselves after a layout.* With **Nodes shown first** at 300 or more: *Nodes settle by themselves. Off anyway from 300 shown nodes.* | Off |

While **Performance mode** is on, the other four are greyed and shown off, with the tip *Performance mode is on: it keeps this off.* Turn it off to choose them.

### Helpers {#graph-helpers}

*What a new graph has turned on.*

| Switch | What it does | Built in |
| --- | --- | --- |
| **Alert rules** | *Scan the graph for alerts as it loads.* | On |
| **Actor profile card** | *Open the profile card when a node is clicked.* | On |
| **Domain formatting rules** | *Apply the domain's rules (Configuration ▸ Rules) under the graph's own.* | On |
| **Edge bundling** | *Draw links between the same pair as one bundle.* | Off |
| **Smallest bundle** | Shown while **Edge bundling** is on. Its tip: *How many links a pair needs before they are bundled. Range 2 to 50 · Default 2* | 2 |

### Geo location {#graph-geo}

*The ring of map around an entity whose properties hold where it is.*

| Setting | Choices | Built in |
| --- | --- | --- |
| **Show the location** | **Follow pointer** (*The map appears around the entity the pointer is on, and moves on with the pointer.*), **Selected entities** (*The map appears around each selected entity, faint until the pointer is over it.*), **Off** (*No map is shown.*) | **Follow pointer** |
| **Map shown (km across)** | 1 to 20,000. Its tip: *How much of the map the ring shows, from side to side. Range 1 to 20,000 km · Default 1,500 · A few kilometres shows streets; thousands show countries.* Greyed while **Show the location** is **Off**. | 1,500 |

The page adds: *Entities with coordinates in their properties (latitude and longitude, lat and lon, location, a plus code…) get the ring of map. The map is kept with Linkx: nothing is asked of an outside map service. Roads, rivers and place names are shown where the detailed map is installed (Ethiopia); elsewhere only coasts and country borders.* and *Map data © OpenStreetMap contributors.*

For using the map in a graph, see [Geo location](#graph-timeline-map/geo-location).

### On-graph components {#graph-components}

*The cards and marks drawn over a graph. These apply at once to every Graph window of yours in this browser, open ones too.* They are the same switches as **On-graph components** in the Graph window (see [On-graph components](#graph/on-graph-components)): a change in either place is a change in both. Like the rest of this page, they are kept for your account in this browser.

| Switch | What it shows | Built in |
| --- | --- | --- |
| **Minimap** | *Shown while part of the graph is outside the view.* | On |
| **Relationship legend** | *Line types, bottom-left.* | On |
| **Node badges** | *Alert, pinned, flag, note, group and merged badges on nodes.* | On |
| **Graph Alerts** | *Alert card, bottom-right.* | On |
| **Pinned Evidence** | *Pinned items card, top-right.* | On |
| **Merged & Grouped** | *Merged and grouped nodes card, top-left.* | On |
| **Grid lines** | *A reference grid behind the graph; on screen only.* | Off |

### To put the graph defaults back {#graph-reset}

1. Press **Reset to built-in** at the top of the page. It is greyed while the page is as built in, with the tip *Nothing on this page differs from the built-in values.* Otherwise its tip is *Put every graph setting on this page back as it was built in (the on-graph components are not changed)*.
2. **Reset graph defaults?** asks: *Every graph setting on this page goes back to how it was built in. The on-graph components are not changed. This cannot be undone.*
3. Press **Reset**, or **Cancel** to keep them.

## Table defaults {#table-defaults}

![Libraries: Table defaults](images/libraries-table-defaults.png "How a new Table window starts, and how Print table starts")

**Table defaults** (**Table window defaults**) sets *how a new Table window starts: the rows it opens on, its columns and their order, and how Print table begins.* For a view-only account it reads *… the rows it opens on, and its columns and their order.*

The pill reads **Built-in defaults** or **Customised**. Four figures sum up the page: **Opens on** (*first tab*), **Scope** (*which rows are listed*), **Built-in columns** (how many, *of 10 shown*) and **Sorted by** (the column of the first tab, or **Graph order**; *ascending*, *descending* or *no sorting*).

The line under them says: *A Table window follows these until it has settings of its own (its first change); windows already set up keep what they have. Print table is read at every Print, in every Table window. Property columns come from each graph’s data and are shown or hidden in the window.* **Print table** is the exception: see [Which windows follow them](#which-windows).

### Starting point {#table-start}

*Which rows a new Table window lists first.*

| Setting | Choices | Built in |
| --- | --- | --- |
| **Opens on** | **Nodes** (*The graph’s entities as rows.*), **Links** (*The graph’s links as rows.*) | **Nodes** |
| **Scope** | **Drawn** (*What the graph draws now (after its limit, filters, timeline and hidden items).*), **Selected** (*What is selected on the graph.*), **All** (*Everything in the graph, drawn or not.*) | **Drawn** |
| **Follow selection** | *Scroll to what is selected on the graph.* | On |

### Columns and order {#table-columns}

*The built-in columns each tab shows first, and how its rows are sorted.*

For **Nodes** and for **Links**, the page lists the built-in columns with a count, *N of 5 shown*. Press a column to hide or show it (its tip: *Shown: click to hide it by default* or *Hidden: click to show it by default*). All are shown as built in.

| Tab | Built-in columns |
| --- | --- |
| **Nodes** | **Label**, **ID**, **Type**, **Links**, **Flags** |
| **Links** | **Label**, **From**, **To**, **Type**, **Flags** |

The last column shown in a tab cannot be hidden: it is greyed, with the tip *At least one column stays shown.*

Under each tab's columns:

| Setting | Choices | Built in |
| --- | --- | --- |
| **Sort nodes by** / **Sort links by** | **No sorting (the graph’s order)**, or one of the tab's built-in columns | **No sorting (the graph’s order)** |
| **Direction** | **Ascending**, **Descending**. Greyed until a column is chosen, with the tip *Choose a column to sort by first.* | **Ascending** |

Property columns are not listed here: they come from each graph's data, and you show, hide and order them in the Table window (see [Columns](#table-and-chart/columns)).

### Print table {#table-print requires=graph:create}

*How Export ▸ Print table… starts. Both can still be changed in the dialog.*

| Setting | Choices | Built in |
| --- | --- | --- |
| **Rows** | **As shown** (*Filtered and sorted as in the window.*), **All in the scope** (*Without the filter.*), **Selected on the graph** (*Only what is selected.*) | **As shown** |
| **Page** | **Auto** (*Landscape once there are many columns.*), **Portrait** (*A4 upright.*), **Landscape** (*A4 on its side.*) | **Auto** |

These two are read each time you open **Print table…**, in every Table window: a change here reaches open windows too. See [To print the table, or save it as a PDF](#table-and-chart/print).

### To put the table defaults back {#table-reset}

1. Press **Reset to built-in** (greyed while the page is as built in, with the tip *Nothing on this page differs from the built-in values.*; otherwise its tip is *Put every setting on this page back as it was built in*).
2. **Reset table defaults?** asks: *Every setting on this page goes back to how it was built in. This cannot be undone.*
3. Press **Reset**, or **Cancel**.

## Chart defaults {#chart-defaults}

![Libraries: Chart defaults](images/libraries-chart-defaults.png "How a new Chart window starts")

**Chart defaults** (**Chart window defaults**) sets *how a new Chart window starts: what it measures, which charts come up by themselves, and how they are coloured.*

The pill reads **Built-in defaults** or **Customised**. Four figures sum up the page:

| Figure | Shows |
| --- | --- |
| **Scope** | **Drawn**, **Selected** or **All**; *what a chart measures* |
| **Generation** | **Automatic** (*charts come up by themselves*) or **Manual** (*the board starts empty*) |
| **Starting charts** | How many, *of N charts*; under **Manual**, 0 and *manual generation* |
| **Colours** | The schema and *colour schema*, or **Greyscale** and *colour off* |

The line under them says: *A Chart window follows these until it has settings of its own (its first change, or its first charts coming up); windows already set up keep what they have.*

### Starting point {#chart-start}

*What a new Chart window measures, and whether it fills its board by itself.*

| Setting | Choices | Built in |
| --- | --- | --- |
| **Scope** | **Drawn**, **Selected**, **All**, with the same hints as in Table defaults | **Drawn** |
| **Generation** | **Automatic** (*The starting charts come up by themselves once the window is linked to a graph.*), **Manual** (*The board starts empty; charts are added in the window (New chart).*) | **Automatic** |

### Starting charts {#chart-starting}

*The charts that come up by themselves once a Chart window is linked to a graph. Others are added in the window.*

The charts are listed in three groups, **Global-Level Charts**, **Node-Level Charts** and **Edge-Level Charts**, each with a count (*n of N*). Press a chart to add it to the starting charts or take it out; point at it for what it shows. A chart tagged *specialist* is a specialist network measure. Each group has **All** to choose every chart in it, or **Clear** when all are chosen.

Two buttons above the list:

- **Global only** puts the built-in choice back: every Global-Level chart.
- **None** chooses no starting chart. It is greyed when none is chosen (*No starting charts are chosen.*).

As built in, the starting charts are the Global-Level Charts.

Under **Manual**, the text reads *Generation is Manual, so none come up by themselves. Switch to Automatic to choose them.*, and the list, **All**, **Clear**, **Global only** and **None** are greyed. Their tip says *Generation is Manual, so no charts come up by themselves.* Your choice is kept for when you switch back to **Automatic**.

For the charts themselves, see [The charts](#chart-window/charts).

### Colours and selection {#chart-colours}

*How new charts are coloured, and whether they follow what is selected on the graph.*

| Setting | What it does | Built in |
| --- | --- | --- |
| **Colour charts by a schema** | *Off: charts are drawn in shades of grey.* | On |
| **Follow selection** | *Each chart zooms to what is selected on the graph.* | On |
| **Colour schema** | **Viridis**, **Inferno**, **Magma**, **Coolwarm**, **Sunset**, **Emerald**, **Ocean**, **Pastel**, **Cubehelix**, **Grayscale**. Greyed while **Colour charts by a schema** is off. | **Viridis** |

**Preview** shows the schema as a strip, or grey with colour off: *Low values on the left, high on the right.*

A new Chart window takes both colour on or off and the schema from here (see [Colours](#chart-window/colours)).

### To put the chart defaults back {#chart-reset}

1. Press **Reset to built-in** (greyed while the page is as built in, with the tip *Nothing on this page differs from the built-in values.*; otherwise its tip is *Put every setting on this page back as it was built in*).
2. **Reset chart defaults?** asks: *Every setting on this page goes back to how it was built in. This cannot be undone.*
3. Press **Reset**, or **Cancel**.

## Icon sets {#icon-sets requires=graph:create}

![Libraries: Icon sets](images/libraries-icons.png "The built-in set and your own sets, and the space they use")

**Icon sets** (**Node icons**) holds *the icons a node can be given in a Graph window: the set that comes with LinkX, and sets of your own images.*

The pill reads **Built-in only**, or the number of your sets (**1 custom set**, **N custom sets**). Four figures sum up the page:

| Figure | Shows |
| --- | --- |
| **Sets** | Every set, the built-in one included; *n in the icon album* |
| **Built-in icons** | 103; *9 categories* |
| **Custom icons** | The icons in your sets; *in n sets* |
| **Space used** | What your icons take, in KB; *of 3 MB for your account* |

The line under them says: *Custom sets are kept in this browser. An icon put on a node is saved with the graph, so graphs stay whole when a set is changed, deleted or missing on another device.*

### The sets {#icon-set-list}

*Turn a set on to offer its icons in the Graph window's icon album.*

Each set shows up to five of its icons, its name, its number of icons (and, for your own sets, the space they take), and **Built-in** or **Custom**. Press a set to open it below the list.

The switch beside each set reads **In album** or **Off** (tips: *Offered in the icon album*, *Not offered in the icon album*). You can turn off the built-in **LinkX Standard** set too. A set with no icons is not offered, even when it is on. New sets start in the album.

**LinkX Standard** is the set that comes with Linkx: *The icons that come with LinkX. They follow the theme (white on dark graphs) and cannot be changed or removed.* It has 103 icons in 9 categories.

### To find an icon {#find-icon}

1. Open a set.
2. Type in **Find an icon**: the icons whose names hold what you type are shown, with a count (*n of N*).
3. In **LinkX Standard**, you can also choose a category: **All**, **People**, **Money & trade**, **Communication**, **Transport**, **Places**, **Technology**, **Documents & time**, **Marks & symbols** or **Weather**, each with its number of icons.

When nothing matches: *No icon matches.* A set without icons says *This set has no icons yet. Use Add icons to upload some.* Opening another set clears the search.

### To make an icon set {#new-icon-set}

1. Press **New set**. **New icon set** opens: *Name it, then add its images*, with the reminder *SVG, PNG, JPEG or WebP · up to 100 KB each*.
2. Type the **Set name** (for example *e.g. Telecom equipment*; up to 60 characters) and, if you like, a **Description (optional)** (*What these icons are for*; up to 200 characters).
3. Press **Choose images, or drop them here**, or drop image files on it. It reads **Reading…** while the files are read. *Square images on a clear background work best. Each file becomes one icon, named after the file.*
4. Check the list: change an icon's name if you like, or press the bin (**Leave out**) to drop an image.
5. Press **Create set with N icons**, or **Create empty set** when no image is chosen. The button is greyed until the set has a name, and while images are being read.

**Icon set created** says *The set is ready with N icons, and is offered in the icon album.* The new set opens.

### To add icons to a set {#add-icons}

1. Open your set and press **Add icons**. **Add icons to** *set* opens, with *N of 200 icons used*.
2. Choose or drop images, as for a new set.
3. Press **Add N icons**. It is greyed until at least one image can be used.

**Icons added** says *N icons added.*

### Images that cannot be used {#refused-images}

An image that cannot be used stays in the list in red, with its reason, and the popup says *N images cannot be used and will be left out.* (*1 image …* for one) It is left out when you create the set or add the icons; you can also take it out with **Leave out**.

| Reason | What to do |
| --- | --- |
| *Not an SVG, PNG, JPEG or WebP image.* | Save the image in one of these types. |
| *Larger than 100 KB.* | Make the image smaller. |
| *Not a valid SVG image.* | The file has no SVG drawing in it. Save it again from the drawing program. |
| *The image could not be read.* | The file is damaged or is not the image it says. |
| *The file could not be read.* | Choose the file again. |

When there are more good images than the set has room for: *Only the first N fit: a set holds up to 200 icons.* Only those are added.

An icon is named after its file, without the extension, up to 60 characters. When two icons in a set have the same name, the second becomes, for example, *Phone 2*. An SVG image is cleaned before it is kept: scripts, embedded content, event attributes and links to outside addresses are removed.

### To rename or remove an icon {#edit-icon}

1. Open your set and press an icon. Its picture, its **Icon name** and its size open below the icons.
2. Change **Icon name**. It is kept when you leave the field or press [[Enter]]. Left empty, it becomes *Icon*.
3. Or press **Remove icon**. **Remove this icon?** asks: *“name” is removed from “set”. Graphs that use it keep it. This cannot be undone.* Press **Remove**, or **Cancel**.

Press the icon again to close it. The icons of **LinkX Standard** cannot be renamed or removed.

### To rename a set {#rename-set}

Open your set and change **Set name** or **Description** above its icons. A change is kept when you leave the field or press [[Enter]]. A set name left empty becomes *Icon set*.

### To delete a set {#delete-set}

1. Open your set and press **Delete set**.
2. The button becomes **Confirm delete (6 s)** and counts down, and the page says *Click “Confirm delete” within 6 seconds to delete “name” for good.*
3. Press **Confirm delete** before the count ends. If you wait, or open another set, nothing is deleted.

**Icon set deleted** says *“name” was removed. Graphs that use its icons keep them.* **LinkX Standard** opens.

### To move a set to another browser {#export-import}

A set is kept in this browser only. To use it in another browser, or to give it to someone:

1. Open your set and press **Export**. The set is saved as a file named after it, ending in *.lxicons.json*. **Icon set exported** says *“name” was saved as a file. Import it in another browser to use it there.* **Export** is greyed for a set with no icons (*The set has no icons to export.*).
2. In the other browser, open **Libraries ▸ Icon sets**, press **Import set…** (*Add a set from an exported file*) and choose the file.
3. The file becomes a new set, and opens. **Icon set imported** says *N icons added as a new set.*

Each icon in the file is checked as an upload is: the same types, up to 100 KB, SVG images cleaned again, and up to 200 icons. Icons that do not pass are left out and counted, for example *12 icons added as a new set. 2 left out: 2 larger than 100 KB.* The reasons are *not an SVG, PNG, JPEG or WebP image*, *larger than 100 KB*, *not a valid SVG image* and *over the 200 icons a set holds*.

| Message | What it means |
| --- | --- |
| **Icon sets**: *That is not an icon set file.* | The file is not a set exported from Linkx. |
| **Icon sets**: *The file holds no usable icons.* (with the reasons when some were left out) | No icon in the file passed the checks. |

### How a graph uses an icon {#graph-icons}

In a Graph window, **Choose an icon** opens the icon album, which offers the sets that are **In album** here (see [Customize](#graph-panel/customize)).

- A built-in icon follows the theme (white on dark graphs).
- An icon from your own set is put on the node as the image itself. It is saved with the graph, and goes with it in a graph file, so the graph stays whole when you rename the icon, remove it, delete its set, or open the graph in another browser that does not have the set.
- Removing an icon or a set, or turning a set off, only changes what the album offers. Nodes that have the icon keep it.

### Limits and messages {#icon-messages}

| Limit | Value |
| --- | --- |
| File types | SVG, PNG, JPEG or WebP |
| One image | Up to 100 KB |
| Icons in one set | Up to 200 |
| Your own sets | Up to 20 |
| All your icons together | Up to 3 MB |
| A set or icon name | Up to 60 characters |
| A set's description | Up to 200 characters |

**Space used** counts what the browser keeps, which is a little more than the image files: about a third more for PNG, JPEG and WebP images.

At the limits, **New set** and **Import set…** are greyed (*No more than 20 icon sets.*), and so is **Add icons** (*A set holds up to 200 icons.*).

When a change cannot be kept, nothing changes, and the reason shows in the popup, or in a warning titled **Icon sets**:

| Message | What to do |
| --- | --- |
| *The icon library is full (3 MB for your account). Remove some icons first.* | Remove icons or sets you no longer need. |
| *This browser has no room left to keep the icons.* | The browser's storage is full or blocked. Remove some icons, or ask your administrator about the browser's storage. |
| *No more than 20 icon sets.* | Delete a set first, or add the icons to a set you have. |
| *A set holds up to 200 icons.* | Make a second set. |
| *That icon set no longer exists.* | The set was deleted in another tab. Open another set. |

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| A window does not follow what is set here | It has settings of its own (after its first change). | Set it in the window. For a graph, **Reset this graph** in **Settings** goes back to these defaults. |
| An open Table window prints with other **Rows** or **Page** than before | **Print table** reads them from **Table defaults** at every Print. | Change them here, or in the **Print table** dialog. |
| **Show labels**, **Show titles**, **Show link weights** and **Physics** are greyed | **Performance mode** is on. | Turn **Performance mode** off. |
| The starting charts are greyed | **Generation** is **Manual**. | Choose **Automatic**. |
| **Defaults not kept** | The browser's storage is full or blocked. | The change holds until you reload. Free some browser storage, or ask your administrator. |
| My defaults or icon sets are gone in another browser | They are kept per account in each browser. | Set them again there; export icon sets and import them. |
| My defaults or icon sets are gone on a shared computer | More than 20 accounts signed in on this browser since you last did. | Set them again; keep an exported copy of your icon sets. |
| No **Icon sets** section | View-only accounts cannot put icons on nodes. | Ask your administrator if you need to. |
| An icon set is not in the Graph window's album | It is **Off**, or has no icons. | Turn it on (**In album**) and add icons. |
| Some images were left out | They were not of a usable type or size, or the set was full. | See [Images that cannot be used](#refused-images). |
| **Confirm delete** went back to **Delete set** | The 6 seconds ran out, or you opened another set. | Press **Delete set** again, then **Confirm delete** in time. |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [Libraries](#libraries): the window, [Rules](#libraries/rules), [Graph rendering](#libraries/graph-rendering) and [Report templates](#libraries/report-templates)
- [The Graph window](#graph)
- [The Graph side panel and styling](#graph-panel)
- [Table and Chart windows](#table-and-chart)
- [The Chart window](#chart-window)
