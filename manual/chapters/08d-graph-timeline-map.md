---
id: graph-timeline-map
title: Timeline and map
part: Analysts
order: 20.3
summary: Filtering a graph by date with the timeline, the Timeline layout chart, and showing where entities are on a map.
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

A Graph window can show when things happened and where entities are. Three tools do this:

- **The timeline**, a strip at the foot of the window, draws the dates on the shown nodes and links as bars. You keep one period, step through periods or play through time; the graph shows only what falls in the period.
- **The Timeline layout** redraws the graph as a chart: each entity on a line of its own, time running to the right, and each dated link drawn at its date.
- **Geo location** draws a ring of map, a *halo*, around an entity whose properties hold coordinates.

None of them changes the graph's data. They change what is shown and how it is drawn.

## Who can use it {#who-can-use-it}

| Tool | Full graph access | View-only account |
| --- | --- | --- |
| The timeline strip (every control) | Yes | Yes |
| Reading a graph drawn in the Timeline layout | Yes | Yes |
| Choosing the Timeline layout, its **Settings ▸ Layout** options, and re-ordering its lines | Yes | No |
| **Settings ▸ Geo location** (**Show the location**, **Map shown**) | Yes | Yes |
| **Libraries ▸ Graph defaults ▸ Geo location** | With access to Libraries | With access to Libraries |

A view-only account is one that can read graphs but not create or change them. For such an account the **Layout** button is greyed and its tooltip says: "Your account can view this graph, not change or export it." In **Settings**, the **Layout** group is locked, but **Geo location** stays usable: it changes only what you see, not the graph. See [The Graph window](#graph) for what view-only means elsewhere.

## The timeline {#timeline}

![The timeline](images/graph-timeline.png "The timeline expanded: date field, slicing, the player, the options and the bars")

### Opening the timeline

The timeline is folded by default: only its header shows, at the foot of the Graph window. To open or fold it, do either of these:

- Click **Timeline** in the toolbar. Its tooltip reads **Timeline: expand or collapse the date filter**. The button is highlighted while the strip is open, and marked, with the tooltip **Timeline (a period is applied)**, while a period or **Hide undated** is in force.
- Click the arrow at the right end of the strip (**Expand** / **Collapse**).

The strip is shown only when the graph has data; with an empty graph the toolbar **Timeline** button is greyed. Whether it is open, the field, the period and the options are kept per window, so they stay as they are when you dock or float the window.

### What the timeline reads

The timeline reads only what the search, the filters and the relationship tab leave: the nodes and links that would be shown without a period. A node hidden by a filter, or outside the current relationship tab, is not counted in the bars.

A period then narrows that view further: what is dated outside the period is not drawn. Because the Graph Alerts scan the shown view, a period also narrows what Graph Alerts scan: an alert on a link outside the period goes until you clear the period. See [Alerts, pinned evidence and groups](#graph-cards).

### The parts of the strip

The header holds, from left to right: the **Timeline** title with the **Date field** and **Slice by** lists; the player (**Previous period**, **Rewind**, **Play**, **Fast forward**, **Next period**) in the middle; and **Speed**, **Reset** and the fold arrow at the right. On a narrow window the player moves to a line of its own.

Expanded, the strip also shows a line of options (**Auto reset**, **Autoplay**, **Hide undated**) and the histogram: one bar per slice, its height the number of dated nodes and links in it. The first and last slice are named under the bars.

When none of the shown nodes or links has a usable date, the header shows only the message **No dates found on the shown nodes or links.** in place of the controls.

### Controls

| Control | What it does | Default | When greyed or hidden |
| --- | --- | --- | --- |
| **Date field** | Which property gives the dates. Each option reads *FIELD (count)*: the field's name and how many of the shown nodes and links have a date in it. Changing it clears the period. | The first field in the preferred order (below) | Hidden when no field qualifies. |
| **Slice by** | How the dates are cut into bars: **Auto**, **Hourly**, **Daily**, **Weekly**, **Monthly**, **Quarterly** or **Yearly**. **Auto** shows the unit it chose, for example **Auto (day)**. Changing it clears the period and stops **Play**. | **Auto** | A unit that would make about 2,000 bars or more is greyed. |
| **Previous period** / **Next period** | Moves the period one step back or on, keeping its width and skipping bars with nothing in them. With no period, **Next period** goes to the first bar and **Previous period** to the last. Focuses the period's nodes. | — | Greyed at the start or the end. |
| **Rewind** / **Fast forward** | Jumps 5 periods back or on (tooltips "Rewind: 5 periods back" and "Fast forward: 5 periods on"), as far as it can go, with the same width and skipping empty bars. | — | Greyed when there is no step to take that way. |
| **Play** / **Pause** | Moves the period on one bar at a time, skipping empty bars, and focuses each period's nodes and the ends of its links. | Off | Greyed with fewer than 2 bars. |
| **Speed** | How fast **Play** moves: **0.5×**, **1×**, **2×** or **4×**. One step takes 700 ms divided by the speed: 1.4 seconds at 0.5×, 175 ms at 4×. | **0.5×** | — |
| **Reset** | Clears the period and **Hide undated**, and stops **Play**. Every date shows again. | — | Greyed when neither a period nor **Hide undated** is set. |
| **Expand** / **Collapse** | Opens or folds the strip. | Folded | — |
| **Auto reset** | When **Play** reaches the last bar, shows all dates again and brings every shown node back into view. Off: the last period stays. | On | Shown only when expanded. |
| **Autoplay** | Starts **Play** from the first bar whenever the timeline is expanded. Ticking it starts **Play** at once. | Off | Shown only when expanded. |
| **Hide undated** | Also hides the nodes and links that have no date in the chosen field. | Off | Shown only when expanded. |
| Histogram | Click a bar, or drag across bars, to keep that period. Point to a bar to read its slice and count, for example *Mar 2026: 14*. | — | Shown only when expanded. |

### Which dates the timeline accepts

- **Accepted values:** year-first dates and date-times, such as 2026-03-05, 2026-03-05 14:30 or 2026-03-05T14:30:00Z. Plain numbers (epoch seconds or milliseconds) count only in fields whose name says they hold a date or time (such as *created*, *timestamp*, *call_date* or a name ending in *_at*), because amounts are numbers too. Other formats, such as 05/03/2026, are not read as dates.
- **Years:** only dates from 1900 to 2200 count.
- **The 60% rule:** a field is listed only when at least 60% of its filled values are dates, so a stray date-looking value does not make a field.
- **Sample:** the list of fields is built from the first 3,000 shown nodes and the first 3,000 shown links. The bars themselves count every shown node and link.
- **Preferred order:** **TRANSACTIONDATE**, **TX_DATE**, **CALL_DATE**, **START_TIME** and **TIMESTAMP** come first, in that order, whatever their letter case; then the other fields, the most used first.

If the field you chose is no longer in the list (after a search or a filter, for example), the timeline takes the first field again and clears the period.

### How Auto slices the dates

**Auto** looks at the time between the first and the last date:

| Span of the dates | Auto slices by |
| --- | --- |
| Up to 3 days | Hour |
| Up to 120 days | Day |
| Up to 2 years | Week |
| Up to 12 years | Month |
| Longer | Year |

**Auto** never chooses **Quarterly**; choose it yourself. Weeks start on Monday. Months, quarters and years start on their first day, in your computer's local time.

### What a period keeps

- A **node** stays when its date is in the period, or when it has no date in the field (unless **Hide undated** is on).
- A **link** stays only if both of its ends stay, and then only when its own date is in the period or it has none (again, unless **Hide undated** is on).

While a period is kept, its name shows as a title at the top left of the canvas, for example *12 Mar 2026* or *Q1 2026 – Q2 2026*.

### To keep one period

1. Expand the timeline.
2. Choose the **Date field** and, if you wish, a **Slice by** unit.
3. Click one bar, or drag across several. Only that period stays drawn, and its name shows above the canvas.
4. To widen or move it, drag again, or use **Previous period** and **Next period**.
5. Choose **Reset** to show every date again.

### To step through periods

1. Keep a period of the width you want (one bar or several).
2. Choose **Next period** or **Previous period** to move it by one step, or **Fast forward** or **Rewind** to move it by 5. The width stays the same and bars with nothing in them are skipped. The view focuses on the new period's nodes.

### To play through time

1. Expand the timeline. **Play** needs at least 2 bars.
2. Choose a **Speed**.
3. Choose **Play**. The period moves on one bar at a time from where it is (from the first bar when no period is kept), skipping empty bars, and the view follows each period's nodes.
4. Choose **Pause** to stop on the current period, or let it reach the end. With **Auto reset** on, every date shows again at the end.

**Play** keeps playing when you dock or float the window. Changing **Slice by**, or choosing **Reset**, stops it.

To start **Play** each time you open the strip, tick **Autoplay**.

### To hide items that have no date

1. Expand the timeline.
2. Tick **Hide undated**. Nodes and links with no date in the chosen field are hidden, with or without a period.
3. To bring them back, untick it or choose **Reset**.

## The Timeline layout {#timeline-layout}

The **Timeline** layout draws the graph as a chart over time. It uses the same entities and links as any other layout: selecting, **Customize**, labels, shapes and pictures work as usual. When you change to another layout, the entities go back to where they were in it.

![Timeline layout in a Graph window](images/graph-timeline-layout.png "Entity lines, dated links and event frames on a time scale")

### The parts of the chart

- *Lines.* Each entity has a horizontal line, with its name at the left. Names stay at the left edge when you scroll along the chart. Shapes, images and notes get no line. Lines are ordered as you placed them by dragging, then by when each entity is first seen: its own date or its earliest link's date.
- *The scale* along the top marks the start of each hour, day, week, month or year, chosen from the length of the period, as **Auto** does on the strip.
- *Dated links* are drawn at their date, from the sender's line to the receiver's. Two links on one line at the same moment are set side by side. Point to a link to read its date on the scale; selected links keep their dates shown.
- *The No date band.* Links with no date in the field are gathered past the right end of the chart, under the label **No date**.
- *Entity date marks.* An entity's own dates (properties named like dates) are drawn on its line as marks, labelled with the property's name and the date. The shape says what the date is, read from the property's name:

  | Shape | Meaning | Property names such as |
  | --- | --- | --- |
  | Triangle | A start | opened, started, created, registered, incorporated, issued, joined, founded |
  | Square | An end | closed, ended, expired, terminated, dissolved, cancelled, revoked, suspended |
  | Circle | A birth | birth, born, DOB |
  | Diamond | Any other date | — |

  At most 3 marks are drawn per entity, or 12 with **Show every date**. A date before or after the chart's time sits just off its end.
- *Event frames* that have a date sit above the lines at their date, with a marker running down through the lines of the entities they involve (all lines when they name none). Their flag under the scale reads *Label · date*, then *→ end* when the event lasts and its status when it is not confirmed, for example *Account frozen · 3 Mar 2026 → 10 Mar 2026 · probable*. An event that lasts is shaded to its end. An event that is not confirmed has a broken marker line. Two events near each other sit at different heights. To add one, choose **Event Frame** from the canvas **Add** menu (see [Working on the graph](#graph-canvas)).

The chart is drawn by the timeline strip's **Date field** and stretches over its period. While **Play** runs, the scale stays that of the whole span, so the chart holds still and the periods pass over it. A chart with no dated links and no undated links shows **No dated links to place** on its scale.

### Chart settings

With the **Timeline** layout on, **Settings ▸ Layout** in the right panel shows:

| Control | What it does | Default |
| --- | --- | --- |
| **Links along the chart** | **By time (true distance)**: links sit at their true distance in time. **Even (same room for each link)**: links sit in date order with the same room each, so a busy day is not a pile and an empty month is not a gap; the chart then runs from the first shown link to the last. | **By time (true distance)** |
| **Hide entities with no link on the chart** | Leaves out the lines of entities that have no link on the chart. | Off |
| **Show every date (links' other dates, all of an entity's)** | Also draws a link's other dates (up to 3, on the sender's line) and up to 12 of an entity's own dates. | Off |
| **Order lines by date again** | Puts the lines back in the order of their first dates. Shown only after you have re-ordered lines by dragging. | — |

### How the chart behaves

- *Dragging:* an entity moves only up or down. Let go between two other lines and the lines take the new order, kept with the window's settings. Let go without passing another line and it goes back to its own line. A view-only account can drag, but the entity always goes back.
- *Event frames* snap back to their date when dragged.
- *Group frames* are not drawn on the Timeline layout. In the right-click menu, **Create Group Frame…** is greyed, with the tooltip "Group frames are not drawn on the Timeline layout."
- In the **Layout** menu, **Selected only** is not offered and **Timeline** is greyed when **Selected only** is chosen: the chart is always for the whole graph. **Lock selected positions** and **Unlock selected positions** are not shown.
- When **Hide entities with no link on the chart** is on and you add an entity, it has no link yet, so it is not drawn. A notice says so: **Entity added, not shown yet**, "The timeline is set to hide entities with no link on the chart, and the new entity has none yet. It appears once it is linked, or when "Hide entities with no link on the chart" is turned off in Settings ▸ Layout."
- Snaps, prints and reports drawn in this layout include the chart's lines and scale.

### To arrange the graph by date {#arrange-by-date requires=graph:create}

1. In the timeline strip, choose the **Date field** the chart should use. Keep a period if you want the chart to cover only that period.
2. Right-click **Layout** in the toolbar and choose **Timeline** (*entities on lines, links by date*). Or click **Layout** until it reaches **Timeline**.
3. In **Settings ▸ Layout**, choose how **Links along the chart** are spaced and whether to hide entities with no link.

### To re-order the lines {#reorder-lines requires=graph:create}

1. Drag an entity up or down past one or more other lines, and let go.
2. The lines take the new order, and **Order lines by date again** appears in **Settings ▸ Layout**.
3. To go back to date order, choose **Order lines by date again**.

### To show every date on the chart {#every-date requires=graph:create}

1. With the **Timeline** layout on, open **Settings ▸ Layout**.
2. Turn on **Show every date (links' other dates, all of an entity's)**. A link's other dates (a value date beside a transaction date, for example) appear on the sender's line, and up to 12 of each entity's own dates.

## Geo location {#geo-location}

Geo location draws a halo, a circular map centred on an entity's coordinates, behind an entity whose properties say where it is. The map fades out toward the entity and again at its outer edge. Halos are drawn behind the graph and take no clicks: you move and arrange the graph as usual.

![Geo location on a Graph window](images/graph-geo-location.png "An entity with a map halo and the Geo location controls")

### Settings ▸ Geo location

| Control | What it does | Default | When greyed |
| --- | --- | --- | --- |
| **Show the location** | **Follow pointer**: a halo around the entity the pointer is on, at full strength. **Selected entities**: a halo around each selected entity, up to 8, faint until the pointer is over one. **Off**: no halos. | **Follow pointer** | When the graph has no data. |
| **Map shown · N km across** | How much of the map a halo shows, from side to side: from 1 to 20,000 km. A slider and a number field. Smaller widths zoom in. | 1,500 km | When **Show the location** is **Off**, or the graph has no data. |

Both stay usable for view-only accounts.

*The slider and the field.* The slider is logarithmic: each step widens the view by the same share, so 50 to 500 km gets as much travel as 2,000 to 20,000 km. It applies as it moves. The field takes an exact figure (to two decimals) and applies it when you press [[Enter]] or leave the field. A figure above 20,000 or below 1 is brought within the range; an empty field keeps the current width.

With **Follow pointer**, the halo appears around the entity under the pointer and stays while the pointer is anywhere on the halo, so you can read the map. It moves on when the pointer reaches another located entity, and goes when the pointer leaves the halo, leaves the canvas, or moves onto an entity with no place. Shapes and images do not change it.

With **Selected entities**, the first 8 selected entities that have a place get a halo. Halos are faint until the pointer is over one, which then shows at full strength.

Halos fade in and out. If your system asks for reduced motion, they appear and go at once.

### Which properties hold a place

Linkx reads an entity's place from these properties. Each name is read in lower case, upper case or with a capital first letter (*latitude*, *LATITUDE*, *Latitude*):

| Form | Property names | Example values |
| --- | --- | --- |
| A pair | latitude, lat, geo_lat, geo_latitude, y_coordinate; with longitude, lon, lng, long, geo_lon, geo_lng, geo_longitude, x_coordinate | 9.0301 and 38.7402; 9.03 N and 38.74°E |
| One property holding both | location, coordinates, coordinate, geo, geolocation, geo_location, gps, latlng, latlon, lat_lng, lat_lon, position_gps | "9.0301, 38.7402"; "9.0301 38.7402"; [9.0301, 38.7402]; a GeoJSON point (longitude first) |
| A plus code | plus_code, pluscode, plus_codes, olc, open_location_code, location_code (or a location value that is a plus code) | 6GXQ2QJ3+2W7, with or without a town after it |

Latitude must be within 90° and longitude within 180°; S and W make a value negative. A place of exactly 0, 0 is treated as not filled in and ignored. A pair is read first, then a property holding both, then a plus code. Event frames, notes and other drawn items never get a halo.

### The halo caption

Under each halo two lines say where it is:

- the place as a plus code: with a town property (city, town, locality, municipality, city_name or town_name), the short code and the town, for example *2Q84+M5J, Addis Ababa*; without one, the full code;
- the country, when the map has it, and the coordinates, for example *Ethiopia · 9.03° N, 38.74° E*.

### The maps

- The detailed map (roads, railways, rivers, lakes and place names) is drawn in a halo narrow enough to show them, where it is installed: Ethiopia.
- Elsewhere, and for wider halos, the outline map shows land, water and coasts; from 400 km across it also shows country borders and names.
- Both maps come from Linkx's own files. No outside map service is contacted, so where a subject is never leaves the network. The outline map is loaded the first time a halo is needed.
- While you pan or zoom, a halo's picture is stretched; it is drawn sharp again once the view stops.
- Map data © OpenStreetMap contributors. The credit is shown in **Libraries ▸ Graph defaults ▸ Geo location**.

### In snaps and prints

Halos go into snaps, prints and report pictures only in **Selected entities** mode. With **Follow pointer**, nothing is under the pointer when the picture is made, so no halo is drawn. To include halos, choose **Selected entities**, select the entities, then take the snap or print.

### To show where entities are

1. With the Graph window active, open **Settings** in the right panel and expand **Geo location**.
2. Under **Show the location**, choose **Follow pointer** and point to an entity, or choose **Selected entities** and select up to 8 entities.
3. Read the map and the caption under the halo.
4. Choose **Off** to hide halos.

### To change how much of the map a halo shows

1. In **Settings ▸ Geo location**, move the **Map shown** slider, or type a width in kilometres in the field beside it and press [[Enter]].
2. A few kilometres shows streets; thousands show countries.

### To set how new Graph windows start

1. Open **Libraries ▸ Graph defaults** and find **Geo location**.
2. Choose **Show the location**. A hint under it explains the choice.
3. Type the **Map shown (km across)** width (1 to 20,000; greyed when **Show the location** is **Off**).

These defaults apply to Graph windows opened afterwards. A window whose settings you have changed keeps its own. See [Libraries](#libraries).

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Dates read | year-first dates and date-times; plain numbers only in date-named fields |
| Years counted | 1900 to 2200 |
| A field is listed when | at least 60% of its filled values are dates |
| Sample used to list fields | the first 3,000 shown nodes and 3,000 shown links |
| Bars per unit | a unit that would make about 2,000 bars or more is greyed |
| **Rewind** / **Fast forward** | 5 periods |
| **Play** step | 700 ms ÷ speed (1.4 s at 0.5×, 175 ms at 4×) |
| **Play** needs | at least 2 bars |
| Entity date marks on the chart | 3 per entity; 12 with **Show every date** |
| A link's other dates on the chart | 3 |
| Halos at once (**Selected entities**) | 8 |
| **Map shown** | 1 to 20,000 km across; default 1,500 |
| Country borders and names in a halo | from 400 km across |
| Detailed map | where installed (Ethiopia) |

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| **No dates found on the shown nodes or links.** | No field of the shown items has dates in a form the timeline reads, or fewer than 60% of a field's values are dates. | Check the values in **Info**: dates must be year-first (2026-03-05). Clear a search or filter that hides the dated items. |
| A date field you expect is not listed | It is under 60% dates, holds dates before 1900 or after 2200, holds numbers in a field not named like a date, or is filled only beyond the first 3,000 nodes and links. | Check the field's values in **Info**; narrow the view so the dated items come first. |
| The period disappeared | You changed the **Date field** or **Slice by**, or the field left the list after a search or filter. | Keep the period again. |
| A **Slice by** unit is greyed | It would make about 2,000 bars or more. | Choose a longer unit, or keep a period and narrow the view. |
| **Play** is greyed | There are fewer than 2 bars. | Choose a shorter **Slice by** unit. |
| A link is not shown although its date is in the period | One of its ends is outside the period. | Widen the period so both ends fall in it: a link stays only when both of its ends stay. |
| Graph Alerts changed after keeping a period | Alerts scan only the shown view, and the period narrows it. | Choose **Reset** to scan everything shown again. |
| **No dated links to place** on the Timeline chart | No shown link has a date in the chosen field. | Choose another **Date field** in the timeline strip, or **Reset** the period. |
| **Entity added, not shown yet** | **Hide entities with no link on the chart** is on, and the new entity has no link. | Link it, or turn the setting off in **Settings ▸ Layout**. |
| An entity dragged on the Timeline chart goes back | It did not pass another line, or your account is view-only. | Drag it past another line. View-only accounts cannot re-order lines. |
| **Create Group Frame…** is greyed | The graph is in the Timeline layout. | Change to another layout to make group frames. |
| No map halo around an entity | The entity has no readable coordinates (or 0, 0), **Show the location** is **Off**, or, in **Selected entities** mode, it is not selected or more than 8 are. | Check the entity's properties in **Info** and the mode in **Settings ▸ Geo location**. |
| **Show the location** is greyed | The graph has no data. | Load the graph first. |
| A halo shows only land, water and borders | No detailed map is installed for that place, or the halo is too wide for detail. | Lower **Map shown**. Outside Ethiopia, only the outline map is available. |
| Halos are missing from a snap or print | **Show the location** is **Follow pointer**. | Choose **Selected entities** and select the entities first. |

For the full list of messages, see [Messages and what to do](#messages).

## Related {#related}

- [The Graph window](#graph)
- [Working on the graph](#graph-canvas)
- [The Graph side panel and styling](#graph-panel)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Libraries](#libraries)
- [Messages and what to do](#messages)
