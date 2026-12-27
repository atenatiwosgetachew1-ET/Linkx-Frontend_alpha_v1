---
id: graph-canvas
title: Working on the graph
part: Analysts
order: 20.1
summary: Selecting, moving, zooming, drawing links, every right-click menu, paths and analysis tools, notes and annotations, shapes and images, event frames, and entity properties.
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

This chapter covers everything you do on the canvas of a **Graph** window: selecting and moving entities, zooming, the keys, drawing links, every right-click menu, paths and the analysis tools, notes, shapes and images, event frames, and the properties of entities you add yourself. For the window itself (opening it, the toolbar, saving and exporting) see [The Graph window](#graph). For the right panel and styling see [The Graph side panel and styling](#graph-panel).

![The right-click menu on a node](images/graph-context-menu.png "Select, Edit, Evidence and Analyze tools on a node")

## Who can use it {#who-can-use-it}

Every account that can open a Graph window can use the canvas. What you can do depends on your access:

- With full graph access (permission to create graphs) you can change the graph: add, link, delete, group, annotate, style and arrange.
- A **view-only** account can look, select, move the view, expand neighbours, find paths and use the tools that only read the graph. Items that would change the graph are greyed in the right-click menus, with the tooltip "Your account can view this graph, not change or export it." See [What a view-only account can do](#view-only).
- While a graph is still loading (or waiting its turn), the canvas cannot be edited: see [Right-click menus](#right-click-menus).

Sections of this chapter that only change the graph are shown only to accounts that may change it.

## Selecting {#selecting}

| Action | What happens |
| --- | --- |
| Click a node or a link | Selects only that item. Anything selected before is dropped. On a plain node, its **Actor profile** card opens beside it when **Show actor profile on node click** is on (**Settings ▸ Labels and cards**). |
| [[Ctrl]]-click, [[Cmd]]-click or [[Shift]]-click | Adds the item to the selection, or takes it out again. On a plain node it also adds its profile card, or removes the card when it is already shown. Up to 4 cards show at once; when a fifth is added, the oldest makes way. |
| [[Shift]]-drag or [[Ctrl]]-drag on the empty canvas | Draws a box in the selection colour and selects what lies inside it. A [[Ctrl]] press that starts on a node does not draw a box (it moves the node instead). There is no free-hand lasso. |
| Click the background, or a link | Closes the profile cards and any annotation box. Any click on the canvas, or any move of the view, also closes an open right-click menu. |
| Click a shape or an image | Selects it, and its corner handles appear. It opens no box and no profile card. |
| Click an annotation (label, comment box, text block, event frame, OLE object) | Opens that annotation's adjust box beside it (not for a view-only account). See [Notes and annotations](#annotations). |
| Click an annotation from far out | When the annotation is drawn less than 14 pixels wide, the view first zooms in to it (to zoom 0.5, centred on it), then its box opens. Clicks with [[Shift]], [[Ctrl]] or [[Cmd]] leave the view as it is. |
| [[Ctrl+A]] ([[Cmd+A]] on a Mac) | Selects every visible element, links included. Works for view-only accounts too. |
| Right-click ▸ **Select ▸ Select All** | Selects the drawn nodes only, not the links. |

**The selected look.** Selected nodes get a border, and selected links and their label plates take the theme's selection colour. A selected text label turns that colour.

**Hover titles.** Pointing at a node or link shows its title as plain text beside the pointer, when **Show titles on hover** is on (**Settings ▸ Labels and cards**). The title flips to the other side at the canvas edge and hides when the view moves or an item is grabbed. **Performance mode** (**Settings ▸ Drawing**) turns titles off.

The right panel's **Info** tab shows the selected node's properties. More selection tools are in the right-click menus: see [The background menu](#menu-background) and [The node menu](#menu-node).

## Moving entities {#moving}

| What you drag | What happens |
| --- | --- |
| A selected entity | Moves it, with the rest of the selection. When physics is on, the others follow live. |
| An entity that is not selected, with [[Ctrl]] or [[Cmd]] held | Moves it without selecting it first. |
| An entity that is not selected, with no key held | Draws a link instead (see [Drawing and labelling a link](#draw-link)). For a view-only account nothing happens. |
| A shape or an image that is not selected | Pans the view, as on the empty canvas, because a shape or image may lie under everything. Click it first; once selected, it moves. |
| A group frame | Select the frame first (or hold [[Ctrl]] or [[Cmd]]). It then moves with its visible, unlocked members, as one undo step. For a view-only account the members do not follow. Group frames are not drawn on the **Timeline** layout. |
| An entity on the **Timeline** layout | It moves only up or down; when you let go, its line takes its new place in the order. A dated event frame snaps back to its date. See [Timeline and map](#graph-timeline-map). |

**Snap to grid.** With **Grid lines** and **Snap to grid** on (toolbar ▸ **On-graph components**), a dragged entity lands on the nearest crossing of the fine grid when you let go.

Locked entities (toolbar ▸ **Layout** ▸ **Lock selected positions**) stay where they are when you use **Alignment** and **Spacing** or move a group frame.

## Zooming and panning {#zoom-and-pan}

- The mouse wheel on the canvas zooms in and out around the pointer.
- Drag the empty canvas to pan the view.
- The toolbar's **Zoom in**, **Zoom out**, **Zoom to area** and **Fit graph** buttons are described in [The Graph window](#graph). [[End]] fits the whole graph; [[Ctrl+End]] fits the selection.
- The **Minimap** shows while part of the graph lies outside the view: click or drag in it to move the view, and use the wheel over it to zoom.
- When the window is resized, docked, floated or brought back, the view keeps the same centre. A view that showed the whole graph fits the whole graph again.
- Choosing another relationship tab fits the view to what that tab draws.

## Keys on the canvas {#canvas-keys}

The keys work when the Graph window is the window in front. They are ignored while you type in a field, while any dialog, popup, menu or confirmation is open, while the graph is loading or waiting, with [[Alt]] held, and when a key is held down to repeat.

| Key | What it does | Conditions |
| --- | --- | --- |
| [[End]] | Fits the whole graph into the view. | All accounts. |
| [[Ctrl+End]] | Fits the selection into the view. | Does nothing when nothing is selected. |
| [[Ctrl+A]] | Selects every visible element, links included. | All accounts. |
| [[Ctrl+C]] | Copies the selection: the nodes, the links among them and their positions. | Not view-only. Ignored while text is selected on the page. |
| [[Ctrl+V]] | Pastes the copy at the centre of the view, in clear space. | Not view-only; something copied. |
| [[Delete]] | Asks, then deletes the selection (see below). [[Backspace]] does nothing. | Not view-only; something selected. |
| [[Ctrl+Z]] | Undo. | Not view-only; something to undo. |
| [[Ctrl+Shift+Z]] | Redo. | Not view-only; something to redo. |
| [[Esc]] | Closes or cancels what is open (see below). | — |

On a Mac, use [[Cmd]] in place of [[Ctrl]].

**The Delete dialog.** [[Delete]] opens **Delete selected components?**, for example: "This will delete 3 items and 2 links from the graph. Deleting an item also removes its attached links." Choose **Delete** to delete, as one undo step, or **Cancel**. The menu items **Delete Node**, **Delete Shape** and **Delete Image** delete at once, without asking.

**What Esc does, in order.** [[Esc]] goes to the first of these that is open: a right-click submenu, then the right-click menu; a dialog or popup; the **Add Node** popup; text being edited in place; an annotation's adjust box; **Customize**; **Conditional formatting**; the profile cards; **Zoom to area**. A corner resize in progress is cancelled. Only when none of these is open does [[Esc]] fold the open **Graph Alerts**, **Pinned Evidence** and **Merged & Grouped** cards (see [Alerts, pinned evidence and groups](#graph-cards)).

While you **Pick on the graph** for an event frame, [[Esc]] or [[Enter]] ends the picking and brings the popup back.

All shortcuts of the workspace are listed in [Keyboard shortcuts](#shortcuts).

## Drawing and labelling a link {#draw-link requires=graph:create}

### To draw a link

1. Press on an entity that is **not** selected, with the left button and no key held.
2. Drag. After 6 pixels of travel a dashed line with an arrowhead follows the pointer. Over another entity it turns solid and a ring marks the target.
3. Let go over the target entity. The link is made, with an arrow, and **Customize link** opens with the cursor in **Link label**.
4. Type a label, and **Link sub text** if you wish. Change the look if you wish.
5. Choose **Apply**. **Cancel** closes the popup and keeps the link as drawn.

Released anywhere other than an entity, nothing is made. No link starts from, or ends on, a shape or an image. Links cannot be drawn while the graph is loading, or by a view-only account.

### The Customize link popup

The header reads **Customize link** with how many links are selected ("1 selected"). Its main options:

| Option | What it does |
| --- | --- |
| **Link label** | The text on the link, with its own colour (**Theme** puts back the theme's). |
| **Link sub text** | A smaller line under the label, up to 40 characters, with its own colour. Left empty, the link shows the graph's sub text property (by default the date and time, set in **Settings ▸ Edges ▸ Link sub text**). |
| Colour | A picker and swatches for the line. |
| **Line style** | **Solid**, **Dashed**, **Dotted** or **Dashdot**. |
| Width | 1 to 6, in half steps. |
| **Label plate** | **Theme**, **Custom** (its own plate and ring colours) or **None** (the label on the link alone). |

The footer says "Nothing changed yet" or how many changes are waiting ("2 changes to apply"). Click and hold on the preview to compare with the old look. **Reset** puts back every option; **Apply** applies only what you changed, as one undo step. For every Customize option for nodes and links, see [The Graph side panel and styling](#graph-panel).

### To change a link's text in place

1. Double-click the link. A small **Link text** box opens on it, with **Label** and **Sub text** (up to 40 characters).
2. Type, then press [[Enter]] to save. [[Esc]] leaves without saving; a click outside saves. The reset mark at a field's right edge ("Put back what it was") restores what it held when the box opened.

Double-clicking an aggregated link expands or collapses its links instead (see [The link menu](#menu-link)).

To link several selected entities at once, use **Link Nodes** in [The selection menu](#menu-selection).

## Right-click menus {#right-click-menus}

Right-click the background, a node, a selection, a link, a shape, an image or a group frame to see what you can do there. The browser's own menu does not open on the canvas.

- **Right-click selects.** Right-clicking a node that is not selected makes it the whole selection first. Right-clicking the background or a link keeps the selection as it is.
- **Groups.** Most items sit in groups (**Add**, **Select**, **Analyze** and so on). Point at a group, or click it, to open its submenu; it opens to the left when there is no room on the right. Both levels stay inside the canvas.
- **Keys.** [[↑]] and [[↓]] move through the items; [[→]] or [[Enter]] opens a group; [[←]] or [[Esc]] closes the submenu; [[Esc]] on the main menu closes it. Clicking outside the menu, or any click or view move on the canvas, closes it too.
- **Greyed items say why.** Point at a greyed item to read the reason in its tooltip, for example "Select at least 2 nodes first.", "Nothing is drawn yet." or, for a view-only account, "Your account can view this graph, not change or export it." A group whose items are all greyed is greyed too; point at it to open it and read each item's reason.
- **While the graph loads.** Right-clicking while the graph is loading or waiting opens no menu. A notice **Graph loading** says "The graph can be edited once it has loaded."

The reference tables below list every item. The **View-only** column says whether an account that can only view graphs may use it.

## The background menu {#menu-background}

Right-click an empty part of the canvas. The groups come in this order: **Paste**, **Add**, **Select**, **Analyze**, **Open as**, **Clear Path Highlight**, **Views**, **Edge Bundling**, **Alert Rules**, **Pinned Evidence**.

| Item | What it does | Available when | View-only |
| --- | --- | --- | --- |
| **Paste** | Places the copy in clear space near where you right-clicked, then brings it into view and selects it. | Shown only when something was copied. | No |
| **Add ▸ Add Node** | Opens the **Add Node** popup (see [Adding entities](#add-entities)). | Always. | No |
| **Add ▸ Label** | Asks for the text (**Add Label**), then places a label. | Always. | No |
| **Add ▸ Comment Box** | Asks for the text (**Add Comment Box**), then places a comment box. | Always. | No |
| **Add ▸ Text Block** | Asks for the text (**Add Text Block**), then places a text block. | Always. | No |
| **Add ▸ Event Frame** | Asks for the title (**Add Event Frame**), then places an event frame. | Always. | No |
| **Add ▸ Theme Line** | Joins the selected nodes with dashed grey links labelled "Theme". | Greyed with fewer than 2 nodes selected. | No |
| **Add ▸ OLE Object** | Asks for the title (**Add OLE Object**), then places an object that can hold a link or a file. | Always. | No |
| **Add ▸ Shape…** | Opens **Add Shape** (see [Shapes and images](#shapes-images)). | Always. | No |
| **Add ▸ Image…** | Opens a file picker for a picture. | Always. | No |
| **Select ▸ Select All** | Selects every drawn node (not the links; [[Ctrl+A]] also selects links). | Greyed when nothing is drawn. | Yes |
| **Select ▸ Invert Selection** | Selects every drawn node that was not selected, and drops the rest. | Greyed when nothing is drawn. | Yes |
| **Select ▸ Select by Type…** | Opens **Select by Type**: "Selects the drawn nodes of the chosen types." Tick types, shown as *type (count)*, then **Select**. | Greyed when nothing is drawn. | Yes |
| **Select ▸ Select by Property…** | Opens **Select by Property**: choose a **Property** and type in **Value contains** (any case), then **Select**. An empty value selects every node that has the property. The result reads "N node(s) selected." or "No drawn node matches." | Greyed when nothing is drawn. | Yes |
| **Select ▸ Select Link Ends** | Selects both ends of the selected links. | Greyed when no link is selected. | Yes |
| **Select ▸ Show Hidden Nodes (n)** | Draws again the nodes hidden in this view; the label gives their count. Reports "N hidden node(s) shown again." | Greyed when none are hidden. | Yes |
| **Analyze ▸ Visualize by Degree** | Sizes and colours nodes by their number of drawn links. | Always. | No |
| **Analyze ▸ Visualize by Betweenness** | Sizes and colours nodes by betweenness. | Greyed below 3 drawn nodes. | No |
| **Analyze ▸ Visualize by Closeness** | Sizes and colours nodes by closeness. | Greyed below 2 drawn nodes. | No |
| **Analyze ▸ Visualize by Eigenvector** | Sizes and colours nodes by eigenvector centrality. | Greyed below 2 drawn nodes. | No |
| **Analyze ▸ Conditional Formatting…** | Opens the formatting rules (see [The Graph side panel and styling](#graph-panel)). | Always. | No |
| **Analyze ▸ Visualize by Property** | Opens **Visualize by Property**. | Always. | No |
| **Analyze ▸ Filter Elements** | Opens **Filter Graph Elements**. | Always. | Yes |
| **Analyze ▸ Detect Communities** | Finds communities, puts each on its own ring and colours it. | Always. | No |
| **Analyze ▸ Link Traversal (5 degrees)** | Draws up to 5 degrees around the selection and highlights them. | Greyed with nothing selected. | Yes |
| **Analyze ▸ Cut Points** | Marks and selects the cut points of the visible graph. | Always. | Yes |
| **Analyze ▸ Reset Node Styles** | Puts back what the visualize tools and Detect Communities changed. | Shown only after one of them changed node styles. | No |
| **Open as ▸ Table** | Opens this graph's Table window, or brings it to the front. | Greyed when nothing is drawn, or when no window may open (the tooltip gives the window limit). | Yes |
| **Open as ▸ Chart** | Opens this graph's Chart window, or brings it to the front. | As **Table**. | Yes |
| **Open as ▸ New Table** | Opens another Table window for this graph. | Greyed when nothing is drawn, or at the window limit. | Yes |
| **Open as ▸ New Chart** | Opens another Chart window for this graph. | As **New Table**. | Yes |
| **Clear Path Highlight** | Clears the path and traversal highlight. | Shown only while a highlight is on (see [Clear Path Highlight](#clear-path-highlight)). | Yes |
| **Views ▸ Save View** | Opens **Save View**: name the view (**View name**), then **Save view**. Kept on this device for this graph, up to 30; a view of the same name is replaced. | Always. | No |
| **Views ▸ Load View** | Opens **Load Saved View**: choose a **Saved view**, then **Load view**. | Shown only when this graph has saved views. | Yes |
| **Views ▸ Remove Saved Views** | Opens **Remove Saved Views**: tick views, then **Remove**. Removes them for this graph only. | Shown only when this graph has saved views. | No |
| **Edge Bundling ▸ Enable Edge Bundling** / **Disable Edge Bundling** | Turns edge bundling on or off for this graph. | Always. | No |
| **Edge Bundling ▸ Configure Edge Bundling** | Opens the bundling options. | Always. | No |
| **Alert Rules ▸ Enable Alert Rules** / **Disable Alert Rules** | Turns the graph alert rules on or off (see [Alerts, pinned evidence and groups](#graph-cards)). | Always. | No |
| **Alert Rules ▸ Configure Alert Rules** | Opens the alert rules. | Always. | No |
| **Alert Rules ▸ Run Alert Scan** | Scans the drawn graph now. | Greyed while the alert rules are off. | Yes |
| **Pinned Evidence ▸ Show Pinned Evidence** | Opens the **Pinned Evidence** card. | Greyed when nothing is pinned on this device. | Yes |
| **Pinned Evidence ▸ Clear Pinned Evidence** | Asks first ("Remove all N pinned item(s)? Pinned evidence is shared by every graph on this device."); **Clear all** then reports "Cleared N pinned item(s)." | Greyed when nothing is pinned. | No |

The menu remembers where you right-clicked: **Paste**, **Add Node**, the annotations, **Shape…** and **Image…** place their item there.

## The node menu {#menu-node}

Right-click a single node (it becomes the selection). The top two items stand alone; then come **Select**, **Edit**, **Evidence** and **Analyze**, and **Clear Path Highlight** at the bottom when a highlight is on.

| Item | What it does | Available when | View-only |
| --- | --- | --- | --- |
| **Expand Neighborhood** | Draws the node's neighbours, one degree. A **Drawing limit reached** notice says how many could not be drawn. | Always. | Yes |
| **Collapse Neighborhood** | Takes the neighbours away again, one degree. | Always. | Yes |
| **Select ▸ Select Linked** | Adds the node's drawn neighbours to the selection. | Always. | Yes |
| **Select ▸ Select Same Type** | Selects every drawn node of the same type. | Always. | Yes |
| **Select ▸ Hide Node** | Hides the node in this view. You can undo it, or bring it back with **Show Hidden Nodes**. | Always. | Yes |
| **Edit ▸ Copy** | Copies the node and its position. | Always. | No |
| **Edit ▸ Delete Node** | Deletes the node and its links at once, without asking (unlike [[Delete]]). | Always. | No |
| **Edit ▸ Ungroup** | Brings the members of a group node back, selected. | Shown only on a group node. | No |
| **Edit ▸ Unlink Node** | Removes all of the node's links. | Shown only when the node has a drawn link. | No |
| **Edit ▸ Bring to Front** | Draws only the node and its neighbours, highlighted and fitted into the view. Use it on one node after another, and **Undo** to step back. Past the drawing limit a notice says so. | Always. | No |
| **Evidence ▸ Pin Evidence** | Pins the node and opens the **Pinned Evidence** card. | Greyed when it is already pinned. | No |
| **Evidence ▸ Unpin Evidence** | Unpins it. | Greyed when it is not pinned. | No |
| **Analyze ▸ Link Traversal (5 degrees)** | Draws up to 5 degrees around the node and keeps them highlighted. | Always. | Yes |
| **Analyze ▸ Cut Points** | Marks and selects the cut points of the whole visible graph (not only around this node). | Always. | Yes |
| **Clear Path Highlight** | Clears the path and traversal highlight. | Shown only while a highlight is on. | Yes |

**Double-clicking a node** draws its first hidden neighbour, with a brief highlight. When the view is at the drawing limit, the **Drawing limit reached** notice shows instead. Double-click again for the next one.

## The selection menu {#menu-selection}

Right-click one of several selected items. The groups are **Select**, **Edit**, **Link Nodes**, **Alignment**, **Spacing**, **Paths**, **Evidence** and **Analyze**, then **Clear Path Highlight** when a highlight is on.

| Item | What it does | Available when | View-only |
| --- | --- | --- | --- |
| **Select ▸ Select Linked** | Adds the drawn neighbours of every selected node. | Always. | Yes |
| **Select ▸ Select Same Type** | Selects every drawn node of the selected types. | Always. | Yes |
| **Select ▸ Hide Selected Nodes** | Hides the selection in this view. | Always. | Yes |
| **Edit ▸ Copy Nodes/Edges** | Copies the nodes, the links among them and their positions. A group frame brings its drawn members with it. | Always. | No |
| **Edit ▸ Unlink Nodes** | Removes the links among the selected nodes. | Shown only when every pair is already linked (in place of **Link Nodes**). | No |
| **Edit ▸ Group Nodes** | Makes one "Group" node at their centre; links to the outside move to it. The **Merged & Grouped** card opens. | Always. | No |
| **Edit ▸ Create Group Frame…** | Opens **Create Group Frame** (see [The group frame menu](#menu-group-frame)). | Greyed with fewer than 2 shown entities ("Select at least 2 shown entities (frames do not count).") or on the **Timeline** layout ("Group frames are not drawn on the Timeline layout."). | No |
| **Edit ▸ Merge Nodes** | Opens **Merge Nodes** (see below). | Always. | No |
| **Edit ▸ Theme Line** | Joins the selected nodes with dashed grey links labelled "Theme", left to right (then top to bottom). | Always. | No |
| **Edit ▸ Bring to Front** | For entities: draws only them and their neighbours, highlighted and fitted. With shapes or images in the selection: puts those over everything else, keeping their order among themselves. | Always. | No |
| **Edit ▸ Send to Back** | Puts the selected shapes and images behind everything else, keeping their order. | Shown only when the selection holds a shape or image. | No |
| **Link Nodes ▸ → From the First Selected** | Links every pair not yet linked, in the order you selected them, each arrow pointing away from the earlier one. | Shown unless every pair is already linked. | No |
| **Link Nodes ▸ ← To the First Selected** | As above, each arrow pointing back to the earlier one. | As above. | No |
| **Link Nodes ▸ ↔ Both Ways** | As above, with an arrow at each end. | As above. | No |
| **Alignment ▸ Align Horizontally** | Puts the entities on one horizontal line, through the middle of where they stand. | Greyed below 2 entities ("Select at least 2 entities."). | No |
| **Alignment ▸ Align Vertically** | Puts them on one vertical line, through the middle. | Greyed below 2 entities. | No |
| **Alignment ▸ Align to Grid** | Moves each to the nearest crossing of the fine grid of the ruler's unit. | Needs 1 entity or more. | No |
| **Alignment ▸ Align Left** / **Align Right** / **Align Top** / **Align Bottom** | Lines them up with the outermost entity on that side. | Greyed below 2 entities. | No |
| **Spacing ▸ Space Evenly Horizontally** / **Space Evenly Vertically** | The two outermost stay; the others are spread between them at equal steps. | Greyed below 3 entities ("Select at least 3 entities."). | No |
| **Paths ▸ Find Shortest Path** | Opens **Find Shortest Path** (see [Finding paths](#paths)). | Shown (not greyed) only when exactly 2 nodes are selected. | Yes |
| **Paths ▸ Find All Paths** | Opens **Find All Paths**. | Greyed unless exactly 2 nodes are selected ("Select exactly 2 nodes."). | Yes |
| **Evidence ▸ Pin Evidence** / **Unpin Evidence** | Pins or unpins the selection. | Pin greyed when all are pinned; Unpin greyed when none is. | No |
| **Analyze ▸ Link Traversal (5 degrees)** | Draws up to 5 degrees around the selection, highlighted. | Always. | Yes |
| **Analyze ▸ Cut Points** | Marks and selects the cut points of the visible graph. | Always. | Yes |
| **Clear Path Highlight** | Clears the highlight. | Shown only while a highlight is on. | Yes |

**Alignment** and **Spacing** are one undo step each, and locked entities stay where they are.

### Link Nodes {#link-nodes requires=graph:create}

**Link Nodes** links every pair of the selected entities that is not yet linked, not only the first one to the others. The order is the order in which you selected them: select the source first when you want **→ From the First Selected** to run from it. The submenu is replaced by **Edit ▸ Unlink Nodes** once every pair is linked.

### To merge nodes {#merge-nodes requires=graph:create}

1. Select the nodes, the one to keep first.
2. Right-click one of them and choose **Edit ▸ Merge Nodes**.
3. The dialog says which node is kept and lists the properties of the others ("“Account A-1001” is kept. Properties of the others: …"), or says "No transferable custom keys found in the selected source nodes."
4. In **Property keys to carry (comma-separated, or all)**, leave **all** or name keys. In **Derived property variable (result: variable_propertyKey)**, keep **merged** or type another prefix.
5. Choose **Merge**. The first node is kept and moved to the centre; links among the merged nodes are dropped; carried properties are named *prefix_key*. The **Merged & Grouped** card opens.

Messages: "Variable name is required (the result is variable_propertyKey)." when the prefix is empty; "No valid property keys matched. Using all keys." when none of the named keys exists.

## The link menu {#menu-link}

Right-clicking a link shows its facts at the top of the menu. Right-clicking a link does not change the selection.

| Row or item | What it shows or does | Shown when |
| --- | --- | --- |
| **Edge Information** | The header for a single link. | A link that is not part of a folded pair. |
| **Semantic** | The link's kind, or N/A. | Always. |
| **Financial Flow** (**Call Session Flow** for call data) | Yes or No. | Always. |
| **Directed Display** | Yes or No: whether it is drawn with an arrow. | Always. |
| **Reason** | Why the link was made. | When the link has one. |
| **Aggregated Links (n)** | The header in place of **Edge Information** when the links between two entities are folded into one. | A folded pair. |
| **Links** | How many links the pair holds. | A folded pair. |
| **Directions** | How many run each way, for example "3 → · 1 ←". | A folded pair shown in combined mode. |
| **Total** *key* | The total of the summed value, or N/A. | A folded pair with a total. |
| **Expand Links (n)** | Draws the pair's links one by one. | A folded pair. View-only: Yes. |
| **Collapse Links** | Folds the pair again. | A link of an expanded pair. View-only: Yes. |

Double-clicking an aggregated link expands or collapses it. Double-clicking any other link edits its text in place (see [Drawing and labelling a link](#draw-link)).

## The shape and image menu {#menu-shape-image}

Right-click a shape or an image on its own. Because a shape or image may cover much of the canvas, its own group (**Shape** or **Image**) comes first, followed by the whole background menu.

| Item | What it does | Available when | View-only |
| --- | --- | --- | --- |
| **Customize and Resize…** | Opens **Customize Shape** or **Customize Image** (see [Shapes and images](#shapes-images)). | Always. | No |
| **Bring to Front** | Puts it over the entities, links and the other shapes and images. | Always. | No |
| **Send to Back** | Puts it behind everything. | Always. | No |
| **Copy** | Copies it. | Always. | No |
| **Delete Shape** / **Delete Image** | Deletes it at once, without asking. | Always. | No |
| The background menu | As in [The background menu](#menu-background). | Always. | As there |

When a shape or image is part of a larger selection, the selection menu opens instead, with **Bring to Front** and **Send to Back** for all the selected shapes and images.

## The group frame menu {#menu-group-frame}

A group frame is an outline drawn round chosen entities, with their name along the top. Create one from the selection menu: **Edit ▸ Create Group Frame…** opens **Create Group Frame**; type a **Group name** (default "Group frame", up to 80 characters) and choose **Create**. The frame is drawn round the visible members, with room for the name, and is selected.

The frame follows its members as they move. It is hidden while none of its members is visible, and on the **Timeline** layout.

Right-click the frame: its **Group Frame** group comes first, then the background menu.

| Item | What it does | Available when | View-only |
| --- | --- | --- | --- |
| **Rename…** | Opens **Rename Group Frame**: change the **Group name**, then **Save**. | Always. | No |
| **Select Members** | Selects the members that are drawn. | Always. | Yes |
| **Copy** | Copies the frame, with its drawn members. | Always. | No |
| **Remove Frame** | Removes the outline; the members stay. | Always. | No |

For groups and merged nodes as a whole, see [Alerts, pinned evidence and groups](#graph-cards).

## Finding paths {#paths}

Both path tools need exactly two nodes selected and are open to view-only accounts. Found paths stay highlighted until you choose **Clear Path Highlight**. Nodes on a path that were hidden are drawn, within the drawing limit; past it, a **Drawing limit reached** notice says so.

### To find the shortest path between two entities

1. Click the first node, then [[Ctrl]]-click the second.
2. Right-click one of them and choose **Paths ▸ Find Shortest Path**.
3. In **Find Shortest Path**, choose a **Path mode**:
   - **Fewest hops**: the fewest links, either way along them.
   - **Fewest hops, following edge direction**: the fewest links, only along their arrows.
   - **Lowest total weight**: the smallest sum of the links' weights (a link with no weight counts 1).
   - **Lowest total weight, following edge direction**: the same, only along the arrows.
4. Tick **Include theme lines** to let the path use theme lines.
5. Choose **Find path**. Your choices are remembered for next time.

The result reads "Path found. Nodes: 4. Hops: 3." (or "Total cost: 12.500." for a weight mode), or "No path found between the selected nodes."

### To find all paths between two entities

1. Select exactly two nodes, right-click one and choose **Paths ▸ Find All Paths**.
2. **Find All Paths** "Uses the edge direction and theme-line choices of Find Shortest Path." Set **Max depth (1–12, recommended 4–8)**: the most links a path may have. The default is 6.
3. Choose **Find paths**. Up to 400 paths are found and highlighted together.

Messages:

| Message | Meaning |
| --- | --- |
| "Found 12 path(s) within depth 6." | The paths are highlighted. |
| "… The search stopped at its limit, so there may be more." | Added when the search reached its limit (400 paths, or its step budget). |
| "No paths found between the selected nodes." | The two are not joined within that depth. |
| "No paths found before the search limit was reached. Try a smaller depth." | The search ran out before finding one. Lower the depth. |

## Analysis tools {#analysis-tools}

The analysis tools are in the background menu's **Analyze** group; **Link Traversal** and **Cut Points** are also on the node and selection menus. They read what is drawn in the current view.

### Visualize by Degree, Betweenness, Closeness and Eigenvector {#visualize-measures requires=graph:create}

Each sizes and colours the drawn nodes by a score: the highest score is largest and warmest, the lowest is smallest and blue. Each run is one undo step.

| Item | The score | Greyed when |
| --- | --- | --- |
| **Visualize by Degree** | How many drawn nodes each node is linked to. | — |
| **Visualize by Betweenness** | How often a node lies on the shortest paths between others (brokers, bridges). | Fewer than 3 drawn nodes ("Needs at least 3 drawn nodes."). |
| **Visualize by Closeness** | How near a node is to all the others. It is harmonic, so separate parts of the graph still count. | Fewer than 2 drawn nodes. |
| **Visualize by Eigenvector** | How well connected a node is to other well-connected nodes (influence). | Fewer than 2 drawn nodes. |

Betweenness, closeness and eigenvector are worked out in the background over the drawn links, taken as undirected and unweighted (one link per pair counts once); theme lines are left out. The result names the top three, for example "Betweenness: highest Account A-1001 (0.412), …". When every node scores 0 it reads "Betweenness: every drawn node scores 0."; when the measure fails, "Betweenness could not be computed: …".

### Visualize by Property {#visualize-property requires=graph:create}

1. Right-click the background and choose **Analyze ▸ Visualize by Property**.
2. In **Visualize by Property** ("Numbers scale size and colour; text values get one colour each."), choose a **Property**.
3. Choose **Apply**.

A property is treated as a number when enough drawn nodes hold numbers in it; otherwise each text value gets a colour of its own. When the drawn nodes have no property to use, the message reads "The visible nodes have no properties to visualize."

### Filter Elements {#filter-elements}

**Analyze ▸ Filter Elements** opens **Filter Graph Elements**. Under **Visible graph elements**, untick the kinds to hide, then choose **Apply**: **Nodes**, **Labels**, **Comment boxes**, **Text blocks**, **Event frames**, **Theme lines**, **OLE Objects**, **Shapes** and **Images**. All are ticked to begin with. The view fits what is left. The choice is kept on this computer and with the window. View-only accounts may use it.

### Detect Communities {#detect-communities requires=graph:create}

**Analyze ▸ Detect Communities** finds groups of drawn nodes that are more linked to each other than to the rest (label propagation, weighted by relationship, over 14 rounds; theme lines left out). Each community is moved onto a ring of its own and given a colour, each node gets a *community_id* property, and the view fits. One undo step.

Messages: "3 communities detected; the largest has 12 node(s)." or "No communities detected in the current visible graph."

### Link Traversal {#link-traversal}

**Analyze ▸ Link Traversal (5 degrees)** draws everything up to 5 links away from the selected nodes and keeps them highlighted. It reports "Expanded traversal up to 5 degree(s)."; past the drawing limit, a **Drawing limit reached** notice says how many could not be drawn. On the background menu it is greyed until something is selected ("Select a node first."). View-only accounts may use it.

### Cut Points {#cut-points}

**Analyze ▸ Cut Points** marks and selects every node whose removal would split the visible graph into separate parts. It always looks at the whole visible graph, also when chosen from one node's menu. Messages: "Found 2 cut point(s)." or "No cut points found in the current visible graph." View-only accounts may use it.

### Reset Node Styles {#reset-node-styles requires=graph:create}

**Analyze ▸ Reset Node Styles** puts back the sizes and colours that the visualize tools and **Detect Communities** changed. It appears only after one of them has changed node styles. One undo step.

### Clear Path Highlight {#clear-path-highlight}

**Clear Path Highlight** clears the highlight left by **Find Shortest Path**, **Find All Paths**, **Link Traversal**, **Cut Points** and **Bring to Front** (on entities). It appears only while such a highlight is on: on the background menu between **Open as** and **Views**, and at the bottom of the node and selection menus.

## Adding entities {#add-entities requires=graph:create}

### To add an entity

1. Right-click the background where it should go and choose **Add ▸ Add Node**, or double-click an empty spot (a shape or an image counts as empty canvas).
2. The **Add Node** popup opens. Under **Text**, type the **Node label** (up to 120 characters) and, if you wish, the **Entity type** (up to 60 characters; **Entity** when empty).
3. Under **Icon**, pick an icon from the album, or type in **Search icons** to find one by name ("No icon has that name" when none matches). **Upload** takes a picture from your computer. The plain dot is chosen to begin with. Picking an icon fills in the entity type with its name, until you type your own.
4. Choose **Add**, or press [[Enter]]. Double-clicking an icon adds the entity with it at once. **Cancel**, [[Esc]] or a click outside closes the popup.

The new entity is placed where you right-clicked or double-clicked, and selected. A label left blank becomes *Node* followed by its number while labels are shown. You can change its look later with **Customize**, and its properties in **Info** (see [Entity properties](#entity-properties)).

On a **Timeline** layout with **Hide entities with no link on the chart** on, a notice **Entity added, not shown yet** explains that the new entity appears once it is linked, or when that setting is turned off in **Settings ▸ Layout**.

## Notes and annotations {#annotations requires=graph:create}

Annotations are notes you put on the graph. Add them from the background menu's **Add** group: each asks for its text first (button **Add**), then is placed where you right-clicked. Their colours follow the light or dark theme in use when they are made.

| Annotation | Prompt and default text | Click opens | Double-click |
| --- | --- | --- | --- |
| **Label** | **Add Label**, **Label text**: "Label" | **Label Adjustment**: **Label**; **Font** with **Font family** (Georgia, Times New Roman, Arial, Verdana, Courier New, Tahoma; Georgia to begin with), **Font size** (8 to 96; 18 to begin with) and a colour. | Edit the text in place (up to 120 characters). |
| **Comment Box** | **Add Comment Box**, **Comment**: "New comment" | **Comment Box**: **Label** and **Text**. | Edit the text in place (up to 2,000 characters). |
| **Text Block** | **Add Text Block**, **Text block**: "Analyst note" | **Analyst Note**: **Label** and **Text**. | Edit the text in place (up to 2,000 characters). |
| **Event Frame** | **Add Event Frame**, **Event frame title**: "Event Frame" | The event frame box (see [Event frames](#event-frames)). | Opens the full event popup. |
| **Theme Line** | No prompt. Needs 2 or more selected nodes. | — | — |
| **OLE Object** | **Add OLE Object**, **OLE object title**: "External Object" | **Object Attachment** (below). | Opens what is attached. |

In the adjust boxes, a text field takes effect when you press [[Enter]] or leave the field; a colour applies as you move the picker. Close a box with × or [[Esc]].

### To edit an annotation's text in place

1. Double-click the label, comment box or text block. A small box opens on it (**Label text** or **Text**).
2. Type. In a comment box or text block, [[Shift+Enter]] starts a new line.
3. Press [[Enter]] to save, or [[Esc]] to leave without saving. A click outside saves.

### Theme lines

**Theme Line** joins the selected nodes with dashed grey links labelled "Theme", in order from left to right (then top to bottom). With fewer than two nodes selected it is greyed; the message "Select at least two nodes to create a Theme Line." shows if it is run without them. Theme lines are left out of the path tools unless **Include theme lines** is ticked, and out of the measures and **Detect Communities**.

### OLE objects

An OLE object holds a link, a file, or both. Click it to open **Object Attachment**:

| Field | What it does |
| --- | --- |
| **Label** (**Object label**) | The object's name on the graph. |
| **Attached Link** | A web or mail address (for example *www.example.com*; an address without a scheme opens as https). **›** opens it in a new tab. Only http, https and mailto links open. |
| **Attach File** | Attaches a file from your computer. It is kept in the graph. |
| **Attached Name** | The attached file's name (read-only). |
| Preview | An image, audio or video attachment plays or shows here. |
| **Open / Download File** | Downloads the attached file. |
| **Clear** | Removes the link and the file. |

Double-clicking an object that has an attachment downloads the file or, when there is no file, opens the link in a new tab. This also works for view-only accounts. Clicking an object that has lost its document icon gives the icon back.

## Shapes and images {#shapes-images requires=graph:create}

Shapes mark out areas of the chart; images bring in a picture such as a map or a plan. They are not entities: they have no profile card, cannot be linked, and layouts and physics leave them where you put them. They are kept with the graph, copied, undone and filtered like annotations. A new shape or image starts behind the graph.

### To add a shape

1. Right-click the background where it should go and choose **Add ▸ Shape…**.
2. In **Add Shape**, type a title under **Text** (**Title (along its top)**, up to 120 characters) if you wish.
3. Under **Shape**, pick one of the 19 outlines: Rounded rectangle, Rectangle, Ellipse, Diamond, Rounded diamond, Triangle, Rounded triangle, Pentagon, Rounded pentagon, Hexagon, Rounded hexagon, Octagon, Rounded octagon, Parallelogram, Parallelogram, leaning right, Tag, Banner, Chevron, Star.
4. Choose **Add**, or double-click an outline to add it at once.

A new shape has no fill, uses the theme's colours (and follows a change of theme until you give it colours of its own), and starts behind the graph. Wide outlines (rectangles, ellipse, parallelograms, tag, banner) start at 320 × 200 graph units; the regular figures at 240 × 240.

### To add an image

1. Right-click the background and choose **Add ▸ Image…**.
2. Choose a PNG, JPEG, WebP, GIF or SVG file of up to 12 MB.

The picture is kept at no more than 2,000 pixels on its longer side, and first shown at no more than 480 graph units on its longer side, its proportions kept. It is placed where you right-clicked and selected. Messages: "Choose an image file (PNG, JPEG, WebP, GIF or SVG).", "The image is too large (at most 12 MB).", "The image could not be read."

### To customize or resize a shape or image

Select the shape or image and choose **Customize** in the toolbar, or right-click it and choose **Customize and Resize…**.

**Customize Shape** has:

| Option | What it does |
| --- | --- |
| **Text** | The title along its top. |
| **Shape** | The outline, from the 19 above. |
| **Paint** | Choose **Fill** or **Border**, then a colour from the picker or the swatches; **Theme** goes back to the theme's colour. Giving a fill to a shape that has none sets the fill opacity to 20%. |
| **Size** | Width × height in graph units, from 20 to 20,000. |
| **Keep proportions** | Ties width and height together while you type. Off for a shape to begin with. |
| **Fill opacity** | 0 (reads **No fill**) to 100%. |

**Customize Image** has **Size**, **Keep proportions** (on to begin with) and **Opacity** (5% to 100%).

**Apply** applies only what you changed, as one undo step; [[Enter]] applies too. **Cancel**, [[Esc]] or a click outside closes without changes. With several shapes or images selected, the footer reads "What you change applies to all of them".

**Corner handles.** While one shape or image is selected on its own, four handles show at its corners ("Drag to resize"). Drag one: the opposite corner stays where it is. An image keeps its proportions and a shape does not; hold [[Shift]] to do the opposite. [[Esc]] while dragging puts it back. Each resize is one undo step.

**Order.** **Bring to Front** puts a shape or image over the entities, links and the other shapes and images; **Send to Back** puts it behind everything. With several selected, they move together and keep their order among themselves, as one undo step.

## Event frames {#event-frames requires=graph:create}

An event frame records something that happened: a meeting, a payment, an arrest. On the graph a frame with a type is drawn as that type's pill; with a start date it also takes its place on the **Timeline** chart (see [Timeline and map](#graph-timeline-map)).

### The event frame box

Click the frame to open its box:

- **Title** ("What happened").
- **Event type (one)**: one type, from five groups. Choosing a type lets go of the other; choosing it again clears it.

| Group | Types |
| --- | --- |
| Communication | Meeting, Calling, Email, Message, Interview |
| Money | Payment, Cash deposit, Cash withdrawal, Transfer, Loan, Purchase, Sale |
| Movement | Travel, Border crossing, Shipment |
| Enforcement | Surveillance, Arrest, Seizure or freeze, Court, Report filed |
| Records | Account opened, Account closed, Registration, Document, Online activity |

- **Full Informations**: opens the frame's popup. Beside it, a summary such as "No date · 2 involved · 1 filled".

### The Full informations popup

Double-click the frame, or choose **Full Informations** in its box. The popup **Event Frame** · **Full informations** shows the frame as drawn, with what is known at a glance (**Type**, **Starts**, **Lasts**, **Involves**, **Place**, **How sure**, **Source**, **Attached**). Nothing changes on the graph until **Apply**.

| Field | What it holds | Limit |
| --- | --- | --- |
| **Starts** | A date, then a time (midnight until you give one). | — |
| **Ends (optional)** | A date and a time. Shows "Lasts …" (for example "Lasts 2 days 3 hours"), or "A moment" with no end. An end before the start shows "It ends before it starts: the end is left out until that is put right." Without a start: "With a start, the frame takes its place on the timeline chart." | — |
| **Place** | Where it happened. | 200 characters |
| **Source or reference** | A document, case or informant. | 200 characters |
| **How sure** | **Confirmed** (a firm marker on the timeline), **Probable** or **Unconfirmed** (a broken marker, said on its flag). | — |
| **Colour** | A picker and swatches for the frame's own colour (on the graph, its ties and the timeline), or **Group's** for its type group's colour. | — |
| **Attachment** | **Link** (a web or mail address); **Attach a file** (**Replace file** once one is attached); **Open** what is attached now; **Clear** to remove both. | Link: 500 characters |
| **Involves** | The entities it concerns. Type in **Find or write an entity**: up to 8 matching entities are offered; **Add** (or [[Enter]]) adds the first match, or the name as written when none matches ("No entity of the graph has that name: Add keeps it as written."). × removes one. With none chosen: "None chosen: on the timeline its marker crosses every entity's line." | 120 characters a name |
| **Description** | What is known about it. | 2,000 characters |

The footer reminds you: "Title and type are changed in the frame's own box (click it)". **Apply** applies only what changed, as one undo step. **Cancel**, [[Esc]] or a click outside closes without changes; [[Enter]] in a one-line field applies (except in **Find or write an entity**, where it adds).

### To pick the involved entities on the graph

1. In the popup, choose **Pick on the graph** (greyed when no entity is drawn).
2. The popup steps aside. Click entities on the graph to add them, or click again to take them away. The picked entities are shown selected.
3. Press [[Esc]] or [[Enter]] to end. The popup comes back with them, and with what you had typed.

## Entity properties {#entity-properties requires=graph:create}

Select an entity and open **Info** in the right panel to read its properties. Properties that came from the data are read-only. For an entity you added yourself (with **Add Node**), **Node properties** lets you edit its values and add new ones.

### To add properties

1. Select the entity you added, open **Info** and, under **Node properties**, choose **Add property**.
2. In **Add properties**, fill one row per property: a **Name** (placeholder "phone, city…", up to 60 characters), a **Kind** (**Text**, **Number**, **Date**, **Date and time**, **Yes / No**) and a **Value** (up to 500 characters).
3. Choose **+ Add row** for more; × ("Remove this row") takes a row out. Empty rows are left out.
4. Choose **Add property**, or **Add N properties** for several. They are added as one undo step.

Each row is marked: a check when it is ready, a faint ring while empty, a warning sign when it will not do. Point at the warning sign, or reach it with [[Tab]], to read why:

| Warning | What to do |
| --- | --- |
| "Give the property a name." | Type a name. |
| "A name is at most 60 characters." | Shorten it. |
| "That name is used by Linkx itself." | Choose another name. |
| "The entity has a property of that name already." | Choose another name, or change that property in **Node properties**. |
| "This name is in the table twice." | Rename or remove one row. |
| "Write a number." | Type a number in a **Number** row. |
| "Choose a date." | Choose a date in a **Date** row. |
| "Choose a date and a time." | Choose both in a **Date and time** row. |
| "An entity holds at most 100 properties." | Remove rows, or properties from the entity. |

While any row has a warning, the footer reads "A row needs putting right (point at its warning sign), or taking out" (or "3 rows need…") and the add button is greyed.

### To import properties from a file

1. In **Add properties**, choose **Import from file…**.
2. Choose a CSV, TSV or TXT file, or an Excel workbook (.xlsx; its first sheet is read), of up to 5 MB, 5,000 rows and 200 columns. The file is read in your browser only; nothing is sent.
3. While it is read, "Reading *file*…" covers the popup. The rows it gives join the table, under what you had already typed, with a note such as "6 from contacts.csv".
4. Check the names, kinds and values, then add them.

Two layouts are understood:

- **Name and value pairs**: two columns, a name and its value on each row. A first row reading "name, value" is skipped.
- **A heading row over rows of values**: the first row holds the names, each later row one record. A **Row** chooser appears when there are several records (each shown with its number and first value); choosing another row puts its values in place of the last one's ("6 from contacts.csv, row 2").

Import errors:

| Message | What to do |
| --- | --- |
| "The file is larger than 5 MB." | Use a smaller file. |
| "Old Excel files (.xls) cannot be read: save it as .xlsx or CSV." | Save it in a newer format. |
| "This file is not an Excel workbook (.xlsx)." | Check the file and its extension. |
| "This workbook is packed in a way Linkx cannot read." | Save it again from Excel, or as CSV. |
| "This workbook has no sheet Linkx can read." | Check that the first sheet holds the data. |
| "The file has no rows to take properties from." | The file is empty. |
| "The file has a row of names but no row of values under it." | Add a row of values. |
| "The file could not be read." | Try again, or save the file anew. |

To label entities differently, see **Settings ▸ Labels and cards** in [The Graph side panel and styling](#graph-panel).

## What a view-only account can do {#view-only}

An account that may only view graphs (no permission to create them) works on the same canvas, read-only.

**Can:**

- Select (click, [[Ctrl]]/[[Shift]]-click, box selection, [[Ctrl+A]]) and use every **Select** tool, **Hide** and **Show Hidden Nodes**.
- Zoom, pan, fit ([[End]], [[Ctrl+End]]) and use the minimap.
- Move entities on the screen to read the graph better.
- **Expand Neighborhood**, **Collapse Neighborhood**, and double-click a node to draw a neighbour.
- Use **Find Shortest Path**, **Find All Paths**, **Link Traversal (5 degrees)**, **Cut Points**, **Filter Elements**, **Clear Path Highlight**, **Run Alert Scan**, **Show Pinned Evidence**, **Load View**, **Expand Links** and **Collapse Links**, **Select Members**, and **Open as** Table or Chart.
- Open an OLE object's attachment with a double-click.

**Cannot** (greyed in the menus with "Your account can view this graph, not change or export it.", or simply not offered):

- **Paste**, every **Add** item, **Copy**, the delete items, **Link Nodes** and **Unlink**, **Group Nodes**, **Ungroup**, **Merge Nodes**, the group frame's **Rename…** and **Remove Frame**, **Bring to Front** and **Send to Back**, **Alignment** and **Spacing**, and the shape and image items.
- The visualize tools, **Conditional Formatting…**, **Detect Communities**, **Reset Node Styles**, turning or configuring **Edge Bundling** and **Alert Rules**, pinning and unpinning, **Clear Pinned Evidence**, **Save View** and **Remove Saved Views**.
- Draw links, resize with corner handles, open annotation boxes, or edit by double-click (links, labels, notes, event frames, the empty canvas).
- [[Ctrl+C]], [[Ctrl+V]], [[Ctrl+Z]], [[Ctrl+Shift+Z]] and [[Delete]] are ignored.
- Dragging a group frame does not move its members; timeline lines cannot be re-ordered.

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Actor profile cards open at once | 4 |
| Drag before it counts as drawing a link | 6 pixels |
| Link sub text | 40 characters |
| Link width | 1 to 6 |
| Node label (Add Node) | 120 characters |
| Entity type (Add Node) | 60 characters |
| Label text, edited in place | 120 characters |
| Comment box or text block text, edited in place | 2,000 characters |
| Label font size | 8 to 96 |
| Group frame name | 80 characters |
| Saved views per graph, on this device | 30 |
| Find All Paths depth | 1 to 12 (default 6) |
| Find All Paths results | 400 paths |
| Link Traversal | 5 degrees |
| Shape title | 120 characters |
| Shape and image size | 20 to 20,000 graph units each side |
| Image opacity | 5% to 100% |
| Image file | PNG, JPEG, WebP, GIF or SVG; up to 12 MB; kept at 2,000 pixels on its longer side |
| Event frame: Place, Source or reference | 200 characters each |
| Event frame: Link | 500 characters |
| Event frame: Description | 2,000 characters |
| Event frame: matches offered under Involves | 8 |
| Property name | 60 characters |
| Property value | 500 characters |
| Properties per entity | 100 |
| Property file | CSV, TSV, TXT or XLSX; 5 MB; 5,000 rows; 200 columns |
| Undo and Redo | Off for a graph of more than 4,500 entities and links together |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| Right-click shows **Graph loading**: "The graph can be edited once it has loaded." | The graph is still loading or waiting. | Wait until it has loaded. |
| A menu item is greyed. | Its condition is not met, or the account is view-only. | Point at it: its tooltip says why. |
| Dragging an entity draws a link instead of moving it. | The entity is not selected. | Click it first, or hold [[Ctrl]] ([[Cmd]]) while dragging. |
| Dragging a shape, image or group frame moves the view. | It is not selected. | Click it first, then drag. |
| A dragged link made nothing. | It was let go off an entity, on a shape or image, with a key held, or after less than 6 pixels. | Drag from an unselected entity and let go over another. |
| [[Delete]] does nothing. | Nothing is selected, the cursor is in a field, a dialog is open, the account is view-only, or [[Backspace]] was pressed. | Select items on the canvas and press [[Delete]]. |
| [[Ctrl+Z]] does nothing; a notice says "Undo and Redo are off for this graph: it holds more than 4,500 entities and links together." | The graph is too large for the history. | Work on a smaller view, or save before large changes. |
| Clicking a note zooms in before its box opens. | It was drawn very small. | This is expected; the box opens once zoomed in. |
| No annotation box opens on a click. | The account is view-only. | Ask an administrator if you need to change graphs. |
| **Find Shortest Path** is missing. | Not exactly two nodes are selected. | Select exactly two nodes. |
| "No paths found before the search limit was reached. Try a smaller depth." | The search ran out. | Lower **Max depth**. |
| **Create Group Frame…** is greyed. | Fewer than two shown entities are selected, or the layout is **Timeline**. | Select more entities, or change the layout. |
| **Reset Node Styles** or **Clear Path Highlight** is missing. | Nothing has changed styles, or no highlight is on. | They appear when there is something to reset or clear. |
| "Entity added, not shown yet" | The Timeline hides entities with no link. | Link the entity, or turn off **Hide entities with no link on the chart** in **Settings ▸ Layout**. |
| "The visible nodes have no properties to visualize." | The drawn nodes carry no usable property. | Draw other nodes, or use another tool. |
| An image is refused. | Wrong type, over 12 MB, or unreadable. | Use a PNG, JPEG, WebP, GIF or SVG under 12 MB. |
| **Add property** is greyed. | A row has a warning, or the table is empty. | Point at the warning sign and put the row right, or take it out. |
| **Add property** is not offered. | The entity came from the data. | Only entities you added can take new properties. |

For every message of the Graph window, see [Messages and what to do](#messages).

## Related {#related}

- [The Graph window](#graph)
- [The Graph side panel and styling](#graph-panel)
- [Timeline and map](#graph-timeline-map)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
- [Keyboard shortcuts](#shortcuts)
- [Messages and what to do](#messages)
