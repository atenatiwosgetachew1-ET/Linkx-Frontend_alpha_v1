---
id: my-graphs
title: My graphs
part: Analysts
order: 24.2
summary: Your own saved graphs in Reports ▸ My graphs: saving a graph from a Graph window, its versions, opening, renaming and deleting it, and what signing out and restoring do.
windows: window/reports
requires: graph:create
---

**My graphs** is where you keep graphs of your own: one you built from scratch, or one you reworked from a run, an import or another saved graph. You save them from a Graph window, and find them again in the **My graphs** tab of the **Reports** window.

The other Reports chapters:

- [Reports and evidence](#reports-and-evidence): the Reports window and its lists of records.
- [A report record](#report-record): one record's details, its run settings and its evidence report.

## Who can use it {#who}

| Part | Who sees it |
| --- | --- |
| The **My graphs** tab in Reports | Accounts that can make graphs |
| **Save to My graphs** in a Graph window | The same accounts. Not in a Graph window opened from **Service evidence** or from an STR alert: those have their own save |
| The **My graphs** folder icon in a Graph window | The same accounts. Not in evidence or STR alert graphs, and not in a window linked to a Source |

A view-only account has none of these.

## What My graphs is {#what}

- **Your own graphs.** The Service keeps them for your account only, so they are there on any computer you sign in on. Nobody else sees them.
- **Not evidence.** A saved graph never appears in **Service evidence**, and saving one never changes an evidence record. To change evidence, use **Save to evidence** in an evidence Graph window (see [A report record](#report-record)).
- **Everything made on the graph.** A save keeps the entities and links, their positions, styling, pins, saved views, settings and filters, and how its linked **Table** and **Chart** windows were set up.
- **Versions.** Each later save of the same graph is its next version. The Service keeps the newest versions (20 by default).
- **Kept until you delete them.** Saved graphs do not age out.

To pass a graph to a colleague, export it as a JSON file from its Graph window (**Export** ▸ **Export JSON**); they import it in theirs.

> **Note:** While Linkx is entered without a personal sign-in, everyone shares one account, so everyone sees the same **My graphs** list. Once each person signs in as themselves, each list is that person's own. Graphs saved under the shared account stay with that account.

## The My graphs tab {#tab}

Open **Reports** from the launcher and choose the **My graphs** tab. From a Graph window, the folder icon takes you there directly (see [The My graphs icon](#folder-icon)).

![The My graphs tab](images/my-graphs-tab.png "Your saved graphs: version, entities, links and when each was last saved")

### Search and sort {#search-sort}

- **Search by name**: type part of a name. The list is asked again of the Service a moment after you stop typing, and goes back to the first page. The search looks in the whole list, not only the page shown, and ignores case.
- **Sort**: the Service sorts the whole list. Changing it goes back to the first page.

| Sort | Order |
| --- | --- |
| **Last saved, newest first** | The graph saved (or renamed) most recently first. This is the default. |
| **Last saved, oldest first** | The other way round. |
| **Created, newest first** | The graph created most recently first. |
| **Name, A to Z** | By name. |
| **Name, Z to A** | By name, the other way round. |

Under the search, a note reminds you: *Your own graphs, not evidence. Saved from a Graph window with the save icon (Save to My graphs), and seen by your account only. To pass one to a colleague, export it as a JSON file from its Graph window.*

### The list {#list}

| Column | What it shows |
| --- | --- |
| **Name** | The graph's name. A long name is cut; point at it to read it in full. |
| **Version** | The newest version's number. |
| **Entities** | Entities in the newest version. |
| **Links** | Links in the newest version. |
| **Last saved** | When it was last saved or renamed. |

A dash (–) means the Service did not give the value. Click a row, or press [[Enter]] or [[Space]] on it, to open the graph's popup (see [A saved graph](#saved-graph)).

### The footer {#footer}

- *Showing a to b of n*, or *No graphs* when there are none.
- How much you keep, when the Service says: for example *12 of 200 graphs kept · 3 MB of 512 MB used*. A small total reads *under 1 MB*.
- **Refresh** asks the Service for the page again. Its icon turns while the list loads.
- **Previous page** and **Next page** move 50 graphs at a time. Their tooltips say *Previous page: this is the first page.* or *Next page: this is the last page.* when there is nowhere to go.

While the list loads, **Refresh** and the page buttons are greyed with the tooltip *Wait: the list is loading.*

### What the list may show {#list-states}

| What you see | What it means |
| --- | --- |
| *Loading My graphs…* | The first page is on its way. |
| **No graphs saved yet**: *In a Graph window, choose the save icon (Save to My graphs) beside Redo to keep a graph here.* | You have no saved graphs. |
| **No saved graph has that in its name**: *Try another word, or clear the search.* | The search found nothing. |
| **Access denied**, with the reason | The Service refused the list, for example *Your account may not see My graphs (it lacks the “graph:create” permission).* or *A service account cannot use My graphs.* |
| **Could not load My graphs**, with the reason and **Retry** | The list could not be read. Linkx shows this instead of an empty list, so an empty list always means you have no graphs. |

### The tab remembers where you were {#tab-kept}

Each Reports window keeps its own search, sort and page on the **My graphs** tab. Switch to another tab and back, and you find the list as you left it. This is kept in the page only: it is cleared when you sign out or reload.

## A saved graph {#saved-graph}

Click a graph's row. A popup shows it: its name, **My graph · version n**, and:

| Part | What it shows |
| --- | --- |
| **Graph** | **Versions saved** (how many versions the Service keeps of it; a dash until the Service answers), **Entities** and **Links** of the newest version. |
| **Saved** | **Created** and **Last saved**. |

The footer has **Delete**, **Rename**, **Versions** and **Open**. While one of them runs, all four are greyed with the tooltip *Wait: the last action on this graph is still running.* Close the popup with ×, [[Esc]] or a click outside it.

![A saved graph](images/my-graphs-details.png "A saved graph: its versions, size and dates, with Delete, Rename, Versions and Open")

### To open a saved graph {#open}

1. Choose **Open** in the popup. It reads **Working…** while the graph is fetched.
2. The newest version is drawn in a new Graph window, as it was saved, with the graph's name as the window's title.
3. The Table and Chart windows saved with it open beside it. Their rows and figures are worked out again from the graph.

The window is now *tied* to the saved graph: its next save is the graph's next version (see [To save the next version](#save-next)).

- If a Graph window already shows this graph, that window comes to the front instead.
- Graph, Chart and Table windows together are limited to 5 at a time. When the limit is reached, nothing opens, and the notice **Graph, Chart and Table window limit reached** says *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.*
- When there is room for the graph but not for every window saved with it, the notice **Not every window opened** says how many did not open. Close a window, then use **Open as table** or **Open as chart** in the Graph window.

If it cannot be opened, the notice **Could not open the graph** gives the reason (see [Troubleshooting](#troubleshooting)).

### Versions {#versions}

**Versions** lists the kept versions in the popup, newest first; the button then reads **Hide versions**. Each line shows **Version n**, when it was saved, its entities and links, and its note (*No note* when it has none).

- **Open (newest)** on the newest version does what **Open** does.
- **Open this version** on an older one draws it in a new Graph window titled *name (version n)*. The notice **An older version** says *Version n of “name” is drawn. Saving it makes it the newest version; the ones after it stay in the history.*

The last line says *The Service keeps the newest N versions of a graph.* (or *The Service keeps only the newest versions of a graph.* when it gives no number). When a new version is saved, the oldest beyond that number is removed. Version numbers go on rising, so a graph at version 25 keeps versions 25 down to 6.

While the list loads, it reads *Loading the versions…*; if it cannot be read, the reason shows in its place (or *The versions could not be loaded.*).

### To rename a saved graph {#rename}

1. Choose **Rename**. A **Name** field opens with the current name.
2. Type the new name: 1 to 120 characters. Spaces in a row count as one, and spaces at either end are dropped. Two graphs may have the same name.
3. Choose **Save name**, or press [[Enter]]. It reads **Saving…** meanwhile. **Cancel** keeps the old name.

**Save name** is greyed, with the tooltip *Type a name first.*, while the field is empty. Graph windows showing the graph take the new name. Renaming counts as a save for **Last saved**, so the list may reorder.

If the Service refuses, the notice **Not renamed** gives the reason, for example *The Service refused the name or the note. Use a name of 1 to 120 characters.* (or *The graph could not be renamed.*).

### To delete a saved graph {#delete}

1. Choose **Delete**.
2. Linkx asks **Delete this graph?**: *“name” and all n of its versions are removed from My graphs for good. A Graph window showing it stays open, and can be saved again as a new graph.* With one version it says *its one version is*; when the number could not be read, *all of its versions are*.
3. Choose **Delete** to remove it, or **Cancel**.

A Graph window showing the graph stays open but is no longer tied to it: its next save makes a new graph. If the Service refuses, the notice **Not deleted** gives the reason (or *The graph could not be deleted.*).

## Saving from a Graph window {#save}

The save icon beside **Redo** in a Graph window's toolbar is **Save to My graphs**. Only one save icon shows in a window: in a Service evidence graph it is **Save to evidence**, and in an STR alert graph **Save to STR results**. Those save to the evidence or the alert, never to **My graphs**.

### The save icon {#save-icon}

| What the tooltip says | When |
| --- | --- |
| *Save to My graphs: keep this graph for yourself, under a name* | The window is not tied to a saved graph. |
| *Save to My graphs (“name”, version n)* | The window shows a saved graph, unchanged since it was opened or saved. |
| *Changed since it was saved: save “name” to My graphs as version n+1* | It changed since. The icon shows a dot. |
| *Save to My graphs: reason* | The icon is greyed (see below). |

The dot marks changes to the graph itself. Changing only a linked Table or Chart window does not add the dot: save the graph again to keep the new setup.

### When the icon is greyed {#save-greyed}

| Reason in the tooltip | What to do |
| --- | --- |
| *Wait for the graph to finish loading.* | Wait. |
| *The graph has not loaded in full. Reload it before saving.* | Load it again. |
| *The graph could not be loaded. Reload it before saving.* | Load it again. |
| *There is nothing on this graph to save yet.* | Add something first. |
| *The graph has not loaded.* | The graph is in another state. Wait, or load it again. |

### To save a new graph {#save-new}

1. Choose **Save to My graphs**. The popup **Save to My graphs** opens, headed **A new graph**.
2. Type a **Name**, up to 120 characters (for example "Hub accounts, first pass"). If the window has a title of its own, it is offered.
3. If you wish, add a **Note** on what this version is, up to 500 characters.
4. Choose **Save**. It reads **Saving…** meanwhile.

The popup closes, the window takes the name and is tied to the new graph, and the notice **Saved to My graphs** says *“name” is saved in Reports ▸ My graphs.*

![Save to My graphs](images/my-graphs-save.png "Saving the next version of a graph the window already follows; tick the box to keep it as a new graph instead")

### To save the next version {#save-next}

A window opened from **My graphs**, or saved there, is tied to that graph.

1. Change the graph. The save icon shows a dot.
2. Choose it. The popup is headed **Next version of “name”**. The **Name** is fixed; its tooltip says *The name of the graph this version is saved to. To use another name, tick “Save as a new graph instead”.* The hint says *Saved as version n+1 of this graph. Its earlier versions stay in its history.*
3. Add a **Note** if you wish, and choose **Save**. The notice adds *as version n*.

To keep it as a separate graph instead, tick **Save as a new graph instead**. The name becomes *name (copy)*, which you can change, and the hint says *Kept as a separate graph; this window then follows the new one.*

A window opened on an older version is tied to the graph's newest version: saving it makes it the next version, and the versions in between stay in the history.

If the same graph was saved from another window while you worked, Linkx asks **Saved elsewhere**: *“name” was saved as version n in another window while you worked. Save this one over it as the next version? The other stays in its history.* **Save mine** saves yours as the next version. **Not now** saves nothing; the popup stays open and says *“name” was saved elsewhere in the meantime (version n).*

### The save popup {#save-popup}

| Part | What it is |
| --- | --- |
| Heading | **A new graph** or **Next version of “name”** |
| Text | *Your own copy, kept by the Service for your account only, with everything made on the graph: positions, styling, pins, saved views, settings and filters. It is not evidence, and no evidence record is changed.* |
| **Analysis snapshot** | Shown when the graph comes from a Source analysis that is still running (*The source analysis is still running. This saves a snapshot of the graph as it is now. Later results will not appear in this saved version.*) or was loaded while it ran (*This graph was loaded while the source analysis was running. Reload it to include any later results before saving.*) |
| **Name** | The graph's name, up to 120 characters. Fixed when saving a next version. |
| Hint under the name | For a window not tied to a saved graph: *Saved as a new graph. To save a new version of a graph already in My graphs, open it from Reports ▸ My graphs first.* For a tied window, one of the hints above. |
| **Save as a new graph instead** | Only in a tied window. |
| **Note** | What this version is (optional), up to 500 characters. Shown in the graph's **Versions**. |
| **Cancel**, ×, [[Esc]], a click outside | Close without saving. Not while saving. |
| **Save** | Saves. Greyed with the tooltip *Give the graph a name.* while the name is empty, with the reason the graph cannot be saved, or with *Wait for the save to finish.* while saving. |

### When the save is refused {#save-refused}

The popup stays open and says why in red. There is no separate notice.

| Message | What to do |
| --- | --- |
| *You have reached the number of saved graphs allowed (n). Delete one in Reports ▸ My graphs, then save again.* | Delete a graph you no longer need. |
| *Your saved graphs have used the space allowed (n MB). Delete one in Reports ▸ My graphs, then save again.* | Delete a graph you no longer need. |
| *This graph cannot be saved: … Remove some of it, or save it as a file instead (Export).* | Linkx found the graph too large before sending it, for example *25,000 entities, more than the 20,000 a version may hold*. Remove some of it, or use **Export JSON**. |
| *This graph has more entities or links than a saved graph may hold. Save it as a file instead (Export).* | The Service found it too large. Use **Export JSON**. |
| *This graph is larger than a saved graph may be. Save it as a file instead (Export).* | The save was more than the Service accepts at once. Use **Export JSON**. |
| *The Service could not read this graph, so it was not saved. Save it as a file instead (Export).* | Use **Export JSON**, and tell your administrator. |
| *Too many saves in a short time. Wait a minute, then save again.* | Wait a minute. |
| *The Service refused the name or the note. Use a name of 1 to 120 characters.* | Change the name or the note. |
| *This graph is no longer in My graphs. It may have been deleted.* | The graph was deleted meanwhile. Tick **Save as a new graph instead**. |
| *A service account cannot save graphs.* | Sign in as a person. |
| *Your account may not save graphs (it lacks the “graph:create” permission).* | Ask your administrator. |
| *The Service’s answer could not be read: the graph may not have been saved.* (or *…: the version may not have been saved.*) | Look in **Reports ▸ My graphs** before saving again, so you do not save it twice. |
| *The graph could not be saved.* (or the Service's own text) | Try again later. |

## The My graphs icon {#folder-icon}

The folder icon beside the save icon in a Graph window, tooltip *My graphs: open your saved graphs in Reports*, opens **Reports** on the **My graphs** tab, or brings an open Reports window to the front on that tab. Opening, renaming and deleting are done there.

## Closing, signing out and restoring {#leaving}

### Warnings about unsaved graphs {#warnings}

A graph drawn or changed in a Graph window is counted in these warnings:

- **Close all**: *1 graph has changes not saved or exported*;
- **Sign out now?**: *1 graph was drawn or changed here: those changes will be lost.* (see [Locking and signing out](#lock-and-sign-out));
- the browser's own question when you reload or close the tab.

A Graph window opened from **My graphs**, or saved there, counts as saved and is left out of these warnings, until you change it again. Saving to **My graphs** is therefore enough to clear the warning. Closing a single Graph window does not ask.

### Signing out {#sign-out}

Your saved graphs stay with the Service. What the page held for **My graphs** is cleared: the tab's search, sort and page, the limits last read from the Service, which windows count as saved, and the graphs opened from **My graphs** that were kept to be drawn. Nothing of one account's **My graphs** stays in the page for the next person.

### Restoring the workspace {#restore}

A Graph window brought back when your workspace is restored is **no longer tied** to its saved graph:

- its save icon offers a new graph, and the save popup says *Saved as a new graph. To save a new version of a graph already in My graphs, open it from Reports ▸ My graphs first.*;
- it counts as drawn here in the warnings above.

To go on with the saved graph's versions, open it again from **Reports ▸ My graphs**.

## Limits {#limits}

The Service sets these limits and can change them; the values shown are the defaults. The tab's footer shows yours.

| Limit | Value |
| --- | --- |
| Saved graphs per account | 200 |
| Space per account | 512 MB in all, stored compressed |
| Versions kept of a saved graph | The newest 20 |
| A saved version | 20,000 entities, 50,000 links, 16 MB |
| Saves (new graphs and new versions) | 10 a minute per account |
| Name | 1 to 120 characters |
| Note | Up to 500 characters |
| Graphs per page in the tab | 50 |
| Table and Chart windows saved with a graph | Up to 4 |
| Graph, Chart and Table windows open at a time | 5 |

For every limit in the application, see [Reference](#reference).

## Troubleshooting {#troubleshooting}

| What you see | Why | What to do |
| --- | --- | --- |
| No **My graphs** tab, and no **Save to My graphs** | Your account may not make graphs. | Ask your administrator. |
| The save icon says **Save to evidence** or **Save to STR results** | The window shows Service evidence or an STR alert, which have their own save. | Use that save, or **Export JSON** and import it into a new Graph window. |
| No folder icon in a Graph window | The window is linked to a Source, or shows evidence or an STR alert. | Open **Reports** from the launcher. |
| A save makes a new graph instead of a new version | The window is not tied to the saved graph: it was restored, or the graph was deleted. | Open the graph from **Reports ▸ My graphs**, then save. |
| **Access denied** in the tab | The Service refused the list. | Ask your administrator. |
| **Could not load My graphs**: *The Service did not find the My graphs list, so it could not be loaded.* | The Service does not offer My graphs. | Ask your administrator. |
| **Could not load My graphs**: *The server could not be reached. Check the connection and try again.* | No connection to the Service. | Choose **Retry**. |
| **Could not open the graph**: *This saved graph is empty.* | The version has no entities. | Open another version. |
| **Could not open the graph**: *That version is no longer kept: only the newest versions of a graph are.* | A newer save removed it. | Choose **Versions** again. |
| **Could not open the graph**: *This graph is no longer in My graphs. It may have been deleted.* | It was deleted, perhaps in another tab. | Choose **Refresh**. |
| **Could not open the graph**: *Your account may not open saved graphs (it lacks the “graph:create” permission).* | Your account lost the right. | Ask your administrator. |
| **Graph, Chart and Table window limit reached** after **Open** | 5 such windows are open. | Close one, then **Open** again. |
| **Not every window opened** | Not enough room for all the Table and Chart windows saved with the graph. | Close a window, then **Open as table** or **Open as chart**. |
| *You have reached the number of saved graphs allowed…* or *…used the space allowed…* | The account's limit is used up. | Delete a graph you no longer need. |
| *Too many saves in a short time…* | More than 10 saves in a minute. | Wait a minute. |
| **Sign out now?** lists a graph you saved | It changed after the save, or it was restored and is no longer tied. | Save it again, or export it. |

For every message in the application, see [Messages and what to do](#messages).

## Related {#related}

- [Reports and evidence](#reports-and-evidence)
- [A report record](#report-record)
- [The Graph window](#graph)
- [Table and Chart windows](#table-and-chart)
- [Locking and signing out](#lock-and-sign-out)
- [Reference: limits and privileges](#reference)
