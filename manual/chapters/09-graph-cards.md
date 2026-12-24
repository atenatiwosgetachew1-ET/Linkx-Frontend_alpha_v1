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

## Who can use them

Every account that can open a Graph window sees the cards. A **view-only** account can read them, click their rows, use **Show only these** and rescan, but cannot pin, unpin, group, merge, ungroup, or change or switch the alert rules.

## How the cards behave

| Card | Where it sits | Resize from |
| --- | --- | --- |
| **Merged & Grouped** | Top left | the bottom-right corner |
| **Pinned Evidence** | Top right | the bottom-left corner |
| **Graph Alerts** | Bottom right | the top-left corner |

- Folded, a card is a round mark with a count. Click it to open the card. Hover it for a short summary.
- Open, the card's header has **Collapse** (fold back to the mark) and **Close** (×).
- [[Esc]] folds every open card of the window in front.
- A card that cannot show anything yet is grey.
- Choose which cards show with the toolbar's **On-graph components** (see [The Graph window](#graph)).
- Click a row to select and centre what it is about. Its details open in the right panel's **Info** tab.

### To show only a card's entities

1. Open the card.
2. Click the funnel in its header (**Show only these**).
   The graph draws only the entities the card lists and the entities directly linked to them, and fits them in view. The funnel stays filled while this view is on. For a heavy-link alert, both ends of the link count; for a pinned link, both its ends.
3. Click the funnel again to bring back the view you had before, including where you were zoomed. **Undo** does the same.

The funnel shows only when the card lists something. Nothing in the graph changes, only what is drawn. If there are more entities than this computer may draw at once, the listed ones are drawn first.

## Graph Alerts

The alerts come from what is drawn now. Entities and links that are not drawn, because of the node limit, a search or a filter, are not checked, and a hub's links count only its drawn neighbours. The card's footer says so too. To check more of the graph, draw more of it (see [The Graph window](#graph)), then **Rescan**.

**Graph Alerts** scans what is drawn against the alert rules and lists what it finds, **High** first, then **Medium**. The card follows the graph: change what is drawn and it scans again.

Alerts also mark the affected item on the canvas. A flagged label changes text colour. A flagged note, event frame, shape, or image is highlighted along its outline.

The summary line says what was found, for example "2 alerts · 1 high · 1 medium · 25 of 26 entities checked". It also reads "No alerts in this graph.", "No alert rule is on." or "Not scanned: too many items are drawn. Press Rescan."

| Control | What it does |
| --- | --- |
| **High** / **Medium** chips | How many alerts of each severity. |
| **Name by** | Which node property names the alerts. **Auto (first property)** by default. |
| **Rescan** | Runs the alert scan again. |
| A row | Selects and centres the entity or link; its details open in **Info**. |

### The alert rules

Two rules are used. Right-click the background and choose **Alert Rules ▸ Configure Alert Rules** to change them; **Save rules** keeps them on this computer. Values outside a range are set to its nearest limit.

| Field | Default | Allowed | Meaning |
| --- | --- | --- | --- |
| **High-degree rule** | on | on / off | Alerts on entities with many links. |
| **Minimum degree to alert** | 3 | 1 to 100,000 | Links an entity needs to raise an alert. |
| **Degree for HIGH severity** | 8 | 1 to 100,000 | From how many links the alert is High. |
| **Most-connected nodes checked** | 5 | 1 to 1,000 | How many of the best-linked entities are checked. |
| **Heavy-edge rule** | on | on / off | Alerts on links with a very high weight. |
| **Weight percentile** | 95 | 50 to 99.99 | A link must be in this top share of weights. |
| **Minimum weighted edges** | 4 | 2 to 100,000 | Weighted links needed before the rule runs. |
| **Heaviest edges reported** | 5 | 1 to 1,000 | How many heavy links are listed. |
| **Minimum edge weight** | 0 | 0 or more | A link must weigh at least this. |

High-degree alerts are **High** from the **Degree for HIGH severity**, else **Medium**. Heavy-edge alerts are always **Medium**.

### To turn the alert rules off or on

1. Right-click the background of the graph.
2. Choose **Alert Rules ▸ Disable Alert Rules** (or **Enable Alert Rules**).
3. While they are off the card says: "Alert rules are turned off. Turn them on from the right-click menu: Alert Rules ▸ Enable Alert Rules."

> **Note:** The scan runs by itself only while up to 5,000 nodes and 25,000 links are drawn. Above that, use **Rescan** or right-click ▸ **Alert Rules ▸ Run Alert Scan**.

The right panel's **Overview** repeats the alert summary in its **Co-analyst** card (see [The co-analyst](#co-analyst)).

## Pinned Evidence

Pin what matters and it is listed here, newest first, with when you pinned it.

![The Pinned Evidence card](images/graph-pinned.png "A pinned node, its relationship badge and when it was pinned")

### To pin evidence

1. Right-click a node (or select several nodes and right-click one of them).
2. Choose **Evidence ▸ Pin Evidence**.
3. The item shows in **Pinned Evidence**, and a pin badge shows on the node.

To unpin, right-click and choose **Evidence ▸ Unpin Evidence**, or click × on the item's row.

| Control | What it does |
| --- | --- |
| Summary | How many items of this graph are pinned, as nodes and links. |
| **Show all** | Draws and fits every pinned item of this graph. |
| **n hidden** chip | Pinned items not drawn at the current limit. |
| A row | Selects and centres the item; its details open in **Info**. Its tooltip shows the run settings behind it. |
| × | Unpins the item. |

Right-click the background for **Pinned Evidence ▸ Show Pinned Evidence** and **Clear Pinned Evidence**. Clearing asks first, because the list is shared by every graph on this computer.

> **Note:** Pinned evidence is kept on this computer, for at most 300 items, and is shared by all your Graph windows. It is not saved on the Service. To keep evidence for others, use **Save to evidence** or a report.

## Merged & Grouped

Nodes you grouped or merged are listed here.

### To group or merge nodes

1. Select two or more nodes ([[Ctrl]]-click or [[Shift]]-click).
2. Right-click one of them and choose **Edit ▸ Group Nodes** or **Edit ▸ Merge Nodes**.
3. The new node shows on the graph and in **Merged & Grouped**.

| Control | What it does |
| --- | --- |
| Summary | How many grouped and merged nodes the graph has. |
| A row | Selects and centres the group or merged node. |
| **Show members** / **Hide members** | Lists the nodes inside it. |
| **Ungroup** | Splits a group back into its members. |

The empty card says: "No merged or grouped nodes in this graph. Select nodes and right-click: Edit ▸ Group Nodes or Merge Nodes."

## Group frames

Use a frame to show which items belong together while keeping each item and its links visible. **Group Nodes** puts its members into one group node. **Create Group Frame…** draws a named outline behind the members.

1. Select at least two items on the graph.
2. Right-click a selected item and choose **Edit** ▸ **Create Group Frame…**. Enter a **Group name** and choose **Create**.
3. Click an open part of the frame and drag it to move its visible, unlocked members together. The frame follows the members as you move them or change layouts.

Right-click the frame and open **Group Frame** to **Rename…**, **Select Members**, **Copy**, or **Remove Frame**. Removing the frame leaves its members and their links in place. The **Timeline** layout hides group frames.

To arrange the entities inside a frame, select the frame, then right-click **Layout** and choose **Selected only**. Choose a layout to move the visible, unlocked entities within the frame.

## Under a relationship tab

Each row of **Pinned Evidence** and **Merged & Grouped** shows, as small badges, the relationships its item belongs to. A row that the chosen relationship tab cannot show is dimmed; clicking it switches to **All** and shows it there.

## Actor profile cards

Click a node to open its **Actor profile** card beside it: the details your organisation chose to show for an entity.

![An actor profile](images/graph-profile.png "The card follows its node as the view moves")

- [[Ctrl]]-click or [[Shift]]-click more nodes to show up to 4 cards at once.
- Click the background or a link, or × on the card, to close them.
- Turn the cards off with **Show actor profile on node click** in the right panel's **Settings** tab.
- Which details show is set by an administrator in **Configuration** (profile mapping fields). When none are chosen the card says so.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Not scanned: too many items are drawn. Press Rescan." | More than 5,000 nodes or 25,000 links are drawn. | Press **Rescan**, or draw less. |
| "No alert rule is on." | Both rules are switched off in **Configure Alert Rules**. | Switch one on. |
| "Alert rules are turned off…" | Alert rules are disabled for the graph. | Right-click ▸ **Alert Rules ▸ Enable Alert Rules**. |
| A pinned item is missing from another computer | Pinned evidence is kept on each computer. | Save to evidence, or pin it again there. |
| A row is dimmed | The relationship tab in use cannot show it. | Click it; the graph switches to **All**. |
| **n hidden** in a card | Those items are not drawn at the current limit. | Choose **Show all**, or widen **Nodes shown**. |
| Profile card shows no details | No profile fields are chosen for the domain. | Ask an administrator to choose them in **Configuration**. |

## Related

- [The Graph window](#graph)
- [The co-analyst](#co-analyst)
- [Reports and evidence](#reports-and-evidence)
