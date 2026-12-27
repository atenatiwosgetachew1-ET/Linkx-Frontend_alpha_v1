---
id: graph-cards
title: Alerts, pinned evidence and groups
part: Analysts
order: 21
summary: The cards on the graph: Graph Alerts, Pinned Evidence, Merged & Grouped, and the actor profile cards.
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

Three cards sit on the Graph window's canvas and keep track of what matters in the graph: **Graph Alerts**, **Pinned Evidence** and **Merged & Grouped**. A fourth kind, the **Actor profile** card, opens beside a node when you click it.

![The cards open](images/graph-cards.png "Graph Alerts open, with Pinned Evidence and Merged & Grouped above it")

## Who can use them {#who}

Every account that can open a Graph window sees the cards. A **view-only** account can read them, click their rows, use **Show only these**, choose **Name by** and press **Rescan**. It sees no **Unpin** (×) on Pinned Evidence rows and no **Ungroup** on Merged & Grouped rows, and cannot pin, group, merge, clear the pinned evidence, or change or switch the alert rules: those right-click items are greyed with the reason "Your account can view this graph, not change or export it."

## How the cards behave {#behaviour}

| Card | Where it sits | Resize from |
| --- | --- | --- |
| **Merged & Grouped** | Top left | the bottom-right corner |
| **Pinned Evidence** | Top right | the bottom-left corner |
| **Graph Alerts** | Bottom right | the top-left corner |

- The cards appear, folded, once a graph has loaded, and on a new blank graph too. They do not show while a graph is loading or after it failed to load. **Graph Alerts** appears after the first alert scan of the loaded graph.
- Folded, a card is a round mark with a count. Hover it for a short summary and **Click to open**; click it to open the card.
- A folded card with nothing to show is grey and shows a refresh sign. Its hint reads **Nothing here · click to recheck**: a click looks again (**Rechecking…**) instead of opening it.
- Open, the card's header has a single **×** (**Collapse**), which folds it back into its mark. There is no separate close: to hide a card, turn it off in the toolbar's **On-graph components** (see [The Graph window](#graph)). The choice is kept on this computer, for every Graph window; turning a card back on also opens it.
- Drag the card's header to move it, and the corner grip (**Drag to resize**) to resize it. The size is kept while the card stays open; each time it is unfolded it starts again at its first size.
- [[Esc]] folds every open card of the Graph window in front, but not while you type in a field, and not while a menu, a dialog, an edit box, **Customize**, **Conditional formatting**, **Zoom to area** or an actor profile card is open: [[Esc]] closes those first (see [Keyboard shortcuts](#shortcuts)).
- Click a row to select and centre what it is about. Its details open in the right panel's **Info** tab.

### To show only a card's entities {#show-only}

1. Open the card.
2. Click the funnel in its header (**Show only these**).
   The graph draws only the entities the card lists and the entities directly linked to them, and fits them in view. The funnel stays filled while this view is on. For a heavy-link alert, both ends of the link count; for a pinned link, both its ends.
3. Click the funnel again to bring back the view you had before, including where you were zoomed. **Undo** does the same.

The funnel shows only when the card lists something, and is hidden while Graph Alerts scans. Nothing in the graph changes, only what is drawn. If there are more entities than this computer may draw at once, the listed ones are drawn first and a **Drawing limit reached** notice says how many were left out.

## Graph Alerts {#graph-alerts}

**Graph Alerts** scans what is drawn against the alert rules and lists what it finds, **High** first, then **Medium**, each group with its count. The card follows the graph: change what is drawn and it scans again.

The alerts come from what is drawn now. Entities and links that are not drawn, because of the node limit, a search or a filter, are not checked, and a hub counts only its drawn neighbours. The card's footer says so: "Scans only what is drawn: entities and links not drawn are not checked or counted." To check more of the graph, draw more of it (see [The Graph window](#graph)), then **Rescan**.

Alerts also mark the affected item on the canvas: a red outline on a flagged node or link. A flagged label changes text colour. A flagged note, event frame, shape or image is highlighted along its outline.

### The summary line {#alert-summary}

The summary under the card's title, also shown on the right panel's **Overview** (see [The co-analyst](#co-analyst)), reads one of:

| Summary | When |
| --- | --- |
| "2 alerts · 1 high · 1 medium · 25 of 26 entities checked" | Alerts were found. "… of … entities checked" shows when not every entity is drawn |
| "… more not listed" (in the summary) | More entities passed the high-degree rule than **Most-connected nodes checked** lists |
| "No alerts among the 25 drawn of 26 entities." | Nothing was found, and part of the graph is not drawn |
| "No alerts in this graph." | Nothing was found in the whole graph |
| "No alert rule is on." | Both rules are switched off in **Configure Alert Rules** |
| "Not scanned: too many items are drawn. Press Rescan." | More than 5,000 nodes or 25,000 links are drawn |
| "Alert rules are off." | The alert rules are disabled for this graph (Overview) |

### The card {#alert-card}

| Control | What it does |
| --- | --- |
| **High** / **Medium** chips | How many alerts of each severity. |
| **Name by** | Which node property names the alerts. **Auto (first property)** by default. When a node lacks the chosen property, its row says "No “…” on this node; named automatically."; when no alerted node has it any more, the card goes back to **Auto**. |
| **Rescan** | Runs the alert scan again (**Scanning…**). It also turns the Graph Alerts component back on and brings the card to the front. Greyed while scanning, and when the alert rules are off (its tooltip then says **Alert rules are off**). |
| A row | Its category, the name, a short text and a figure. Click it to select and centre the entity (for a link, the link and the node it starts from); its details open in **Info**. Its tooltip gives the longer explanation. |

| Category | Short text | Figure |
| --- | --- | --- |
| **Highly connected** | "Hub linked to … nodes." | "… links" |
| **High-value link** | "Unusually high value: …." | "… weight" |

When nothing matches, the card says "No alerts triggered. The current view did not match any active alert rule."

### The alert rules {#alert-rules}

Two rules are used.

| Field | Default | Allowed | Meaning |
| --- | --- | --- | --- |
| **High-degree rule** | on | on / off | Alerts on entities with many links. |
| **Minimum degree to alert** | 3 | 1 to 100,000 | Drawn neighbours an entity needs to raise an alert. |
| **Degree for HIGH severity** | 8 | 1 to 100,000 | From how many drawn neighbours the alert is High. |
| **Most-connected nodes checked** | 5 | 1 to 1,000 | How many of the best-linked entities are listed. |
| **Heavy-edge rule** | on | on / off | Alerts on links with a very high weight. |
| **Weight percentile** | 95 | 50 to 99.99 | A link must be in this top share of weights. |
| **Minimum weighted edges** | 4 | 2 to 100,000 | Weighted links needed before the rule runs. |
| **Heaviest edges reported** | 5 | 1 to 1,000 | How many heavy links are listed. |
| **Minimum edge weight** | 0 | 0 or more | A link must weigh at least this. |

How they count:

- **High-degree**: an entity's degree is the number of different drawn entities it is linked to (a link to itself counts once). Only the top entities, as many as **Most-connected nodes checked**, are listed; others over the minimum are counted in the summary as "more not listed". The alert is **High** from the **Degree for HIGH severity**, else **Medium**.
- **Heavy-edge**: a link's weight is its **weight**, else its **value**, else its **width**. Theme lines are left out. A link must be heavier than the lightest link, at or above the percentile and at or above the minimum weight; when every link weighs the same, none is listed. Heavy-edge alerts are always **Medium**.

### To configure the alert rules {#configure-alert-rules requires=graph:create}

1. Right-click the background of the graph.
2. Choose **Alert Rules ▸ Configure Alert Rules**. Each field shows its range, for example **Minimum degree to alert (1–100000)**.
3. Change the values and choose **Save rules**. Values outside a range are set to its nearest limit, and a value that is not a number goes back to its default. "Alert rules updated." confirms; the rules are kept on this computer.

### To turn the alert rules off or on {#toggle-alert-rules requires=graph:create}

1. Right-click the background of the graph.
2. Choose **Alert Rules ▸ Disable Alert Rules** (or **Enable Alert Rules**). The choice is kept with this window's graph settings.
3. While they are off the card says: "Alert rules are turned off. Turn them on from the right-click menu: Alert Rules ▸ Enable Alert Rules." **Run Alert Scan** and **Rescan** are greyed.

> **Note:** The scan runs by itself only while up to 5,000 nodes and 25,000 links are drawn. Above that, use **Rescan** or right-click ▸ **Alert Rules ▸ Run Alert Scan**.

## Pinned Evidence {#pinned-evidence}

Pin what matters and it is listed here, newest first, in two groups, **Nodes** and **Links**, each with its count.

![The Pinned Evidence card](images/graph-pinned.png "A pinned node, its relationship badge and when it was pinned")

### To pin evidence {#pin-evidence requires=graph:create}

1. Right-click a node, or select several nodes and links and right-click one of the selected nodes.
2. Choose **Evidence ▸ Pin Evidence**. With several selected, every selected node and link is pinned.
3. The items show in **Pinned Evidence**, which comes to the front (and is turned back on if it was hidden), and a pin badge shows on each node.

To unpin, right-click and choose **Evidence ▸ Unpin Evidence**, or click × (**Unpin**) on the item's row. **Pin Evidence** is greyed when everything chosen is pinned already ("Already pinned."), **Unpin Evidence** when none of it is ("Not pinned.").

| Part | What it shows or does |
| --- | --- |
| Summary | "… pinned in this graph", or "None in this graph". |
| "… nodes" / "… links" chips | How many pinned nodes and links of this graph. |
| "… hidden" chip | Pinned items not drawn at the current limit ("Not shown at the current limit"). |
| **Show all** | Draws and fits every pinned item of this graph, past the limit if needed, going to **All** when a relationship tab hides some. Greyed when nothing is pinned. |
| A row | The name, **Node** or **Link**, and for a node "Pinned 12 Mar, 14:00 · " with the first sentence of the run settings it came from; for a link, "→" and the node it goes to. "not shown at this limit" marks an item not drawn. Click it to select and centre the item; its details open in **Info**. Its tooltip shows the run settings behind it. |
| × | Unpins the item. Not shown to a view-only account. |
| "… more pinned in other graphs." | Items pinned in other graphs on this computer. |

The empty card says: "Nothing in this graph is pinned. Right-click a node: Evidence ▸ Pin Evidence."

### To show or clear all pinned evidence {#clear-pinned}

1. Right-click the background of the graph.
2. Choose **Pinned Evidence ▸ Show Pinned Evidence** to draw them all, or **Clear Pinned Evidence**. Both are greyed when nothing is pinned on this computer; **Clear Pinned Evidence** is greyed for a view-only account.
3. Clearing asks "Remove all … pinned item(s)? Pinned evidence is shared by every graph on this device." Choose **Clear all**. "Cleared … pinned item(s)." confirms.

> **Note:** Pinned evidence is kept on this computer, for at most 300 items across all graphs, newest first, and is shared live by all your Graph windows, in every tab of this browser. Each pin keeps a copy of the item's data as it was when pinned. It is not saved on the Service. To keep evidence for others, use **Save to evidence** or a report.

## Merged & Grouped {#merged-grouped}

Nodes you grouped or merged are listed here, in two groups, **Groups** and **Merged**, each with its count.

### To group or merge nodes {#group-merge requires=graph:create}

1. Select two or more nodes ([[Ctrl]]-click or [[Shift]]-click).
2. Right-click one of them and choose **Edit ▸ Group Nodes** or **Edit ▸ Merge Nodes**.
3. The new node shows on the graph and in **Merged & Grouped**, which comes to the front.

| Part | What it shows or does |
| --- | --- |
| Summary | "… grouped · … merged", or "None in this graph". |
| "… grouped" / "… merged" / "… hidden" chips | How many of each; hidden ones are not drawn at the current limit. |
| A group row | The name, "… members" and the members' names. "not shown at this limit" marks one not drawn. Click it to select and centre it (drawn first if hidden); its details open in **Info**. |
| A merged row | The name, "… nodes merged" and "Merged from" with the merged nodes' ids. |
| Members chevron (**Show members** / **Hide members**) | Lists "Members of …" with each member's name and type. The list is open by default. |
| **Ungroup** | Splits a group back into its members. Not shown to a view-only account. |

The empty card says: "No merged or grouped nodes in this graph. Select nodes and right-click: Edit ▸ Group Nodes or Merge Nodes."

## Group frames {#group-frames}

Use a frame to show which items belong together while keeping each item and its links visible. **Group Nodes** puts its members into one group node. **Create Group Frame…** draws a named outline behind the members.

### To create a group frame {#create-group-frame requires=graph:create}

1. Select at least two items on the graph.
2. Right-click a selected item and choose **Edit** ▸ **Create Group Frame…**. Enter a **Group name** (up to 80 characters are kept) and choose **Create**.
3. Click an open part of the frame and drag it to move its visible, unlocked members together. The frame follows the members as you move them or change layouts.

Right-click the frame and open **Group Frame** to **Rename…**, **Select Members**, **Copy**, or **Remove Frame**. Removing the frame leaves its members and their links in place. The **Timeline** layout hides group frames, and **Create Group Frame…** is greyed there ("Group frames are not drawn on the Timeline layout.").

To arrange the entities inside a frame, select the frame, then right-click **Layout** and choose **Selected only**. Choose a layout to move the visible, unlocked entities within the frame.

## Under a relationship tab {#relationship-tabs}

Each row of **Pinned Evidence** and **Merged & Grouped** shows, as small badges, the relationships its item belongs to: up to 3, then "+…" for the rest (hover it for their names). A row that the chosen relationship tab cannot show is dimmed, with the tooltip "Not in the drawn relationship tab: a click shows it under All"; clicking it switches to **All** and shows it there.

## Actor profile cards {#actor-profile}

Click a node to open its **Actor profile** card beside it: the details your organisation chose to show for an entity.

![An actor profile](images/graph-profile.png "The card follows its node as the view moves")

- A plain click shows one card. [[Ctrl]]-click (on a Mac [[Cmd]]-click) or [[Shift]]-click another node to add its card, up to 4 at once: a fifth replaces the oldest. [[Ctrl]]-click or [[Shift]]-click a node whose card is shown to remove that card.
- Click the background or a link, or press [[Esc]], to close the cards; × (**Close profile**) closes one.
- The card shows **Full name**, **ID**, **Acc No.**, **Tel** and **Address**, as chosen, with a square portrait on the left. Values are shown whole and wrap. A detail the node does not have shows "—".
- The portrait is drawn only from a web link (http or https) or a picture held in the value; otherwise, or when it cannot be loaded, a **No portrait** placeholder shows.
- A card that would cover another moves aside, with a dashed line back to its node. A card whose node is out of sight is hidden until the node comes back into view. The cards are hidden while **Customize**, **Conditional formatting** or the right-click menu is open.
- Turn the cards off for a graph with **Show actor profile on node click** in the right panel's **Settings** tab. A view-only account cannot change it.
- Which details show, and whether profiles are used at all for a domain, are set by an administrator in **Configuration ▸ Rules ▸ Profile mapping fields**. When profiles are turned off there, no card opens. When no details are chosen, the card says "No details chosen. An administrator chooses them in Configuration ▸ Rules ▸ Profile mapping fields."

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Not scanned: too many items are drawn. Press Rescan." | More than 5,000 nodes or 25,000 links are drawn. | Press **Rescan**, or draw less. |
| "No alert rule is on." | Both rules are switched off in **Configure Alert Rules**. | Switch one on. |
| "Alert rules are turned off…" | Alert rules are disabled for the graph. | Right-click ▸ **Alert Rules ▸ Enable Alert Rules**. |
| **Rescan** or **Run Alert Scan** is greyed | The alert rules are off, or a scan is running. | Enable the alert rules, or wait. |
| A card is grey | It has nothing to show. | Click it to recheck after you change the graph. |
| A card is missing | It is turned off in **On-graph components**, or the graph has not loaded. | Turn it on, or wait for the graph. |
| A pinned item is missing from another computer | Pinned evidence is kept on each computer. | Save to evidence, or pin it again there. |
| No × or **Ungroup** on the rows | Your account is view-only. | Ask an administrator if you need to change graphs. |
| A row is dimmed | The relationship tab in use cannot show it. | Click it; the graph switches to **All**. |
| **n hidden** in a card | Those items are not drawn at the current limit. | Choose **Show all**, or widen **Nodes shown**. |
| No profile card opens | **Show actor profile on node click** is off, or profiles are turned off for the domain. | Turn the setting on, or ask an administrator. |
| A profile card disappeared | Its node moved out of sight, or **Customize**, **Conditional formatting** or the menu is open. | Bring the node into view, or close the box or menu. |
| "No details chosen. An administrator chooses them in Configuration ▸ Rules ▸ Profile mapping fields." | No profile fields are chosen for the domain. | Ask an administrator to choose them. |

## Related {#related}

- [The Graph window](#graph)
- [Working on the graph](#graph-canvas)
- [The co-analyst](#co-analyst)
- [Reports and evidence](#reports-and-evidence)
