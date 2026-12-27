---
id: glossary
title: Glossary
part: Appendix
order: 3
summary: The terms you meet in Linkx, each in a sentence or two.
---

The terms below are used throughout Linkx and this manual, in alphabetical order.

| Term | Meaning |
|---|---|
| **Access level** | The role of an account: Viewer, Analyst, Manager, Admin or Superuser. The level sets the account's privileges. See [Users and privileges](#users). |
| **Acknowledged** | The last status of an STR alert: the parent case system confirmed it received the feedback. The alert is then closed. See [Reporting back](#alerts-feedback). |
| **Active rule** | The rule set the session applies by default to new analyses. Chosen in Configuration ▸ Rules (see [Active rule](#configuration/active-rule)). |
| **Activity log** | Two things share this name. In the Tasks window, a task's log: what its run wrote, line by line, live while it runs (see [A task's details](#tasks-task)). In Configuration, the record of session clean-ups, for administrators. The context says which. |
| **Actor profile card** | The card that opens beside a node when you click it, showing the person or account behind it (name, ID, account number, telephone, address). What it shows is set in Configuration ▸ Rules ▸ Profile mapping fields. |
| **Administrator** | In the Configuration window, an account that holds `config:read`, `config:write` and `users:manage` (the Admin and Superuser levels as delivered). Only an administrator changes the shared configuration. |
| **Alert** | Either an STR alert forwarded by the parent case system and assigned to an analyst, or a finding the graph's alert rules raise as a graph loads. The context says which. |
| **Analysis session** | The workspace on the Service that one Source window, quick analysis or alert analysis uses. You can have 3 in use at once. |
| **Analyst note** | A short private note kept for you by the Service for 30 days. For an account the Service keeps no note for, it is kept in the browser tab only, and closing the tab or signing out loses it. See [The analyst note](#analyst-note). |
| **Assignee** | The analyst an STR alert is assigned to by the parent case system. Only the assignee extracts its results and sends its feedback; a supervisor may also run its analysis. See [STR alerts](#alerts/who). |
| **Assortativity** | In the Chart window, whether linked entities have alike numbers of links, from -1 to 1. Positive when busy entities (hubs) link to other hubs; negative when hubs link to quiet entities. See [The Chart window](#chart-window). |
| **Audit trail** | The list of saved versions of a domain's settings: who saved each one, when, and what changed. |
| **Auto fill fields** | A Configuration setting: when on, a new Source window starts with its fields filled from the session configuration. See [Services](#configuration/services). |
| **Background run** | A run that goes on after its Source window was closed. It still uses one of your analysis sessions, and is followed in Tasks. |
| **Base score** | The points a finding of a typology starts with, from 0 to 100, before scale is added. Part of the score lineage. |
| **Betweenness centrality** | How often an entity lies on the shortest paths between other entities, from 0 to 1. High values mark brokers and bridges. **Edge betweenness** is the same for links. |
| **Centralization** | How much a network's links gather on one entity, from 0 (spread evenly) to 1 (a star around one entity). Shown as **Network Centralization** in the Chart window. |
| **Chart scope** | What a Chart or Table window reads from its graph: **Drawn** (what the graph draws now), **Selected** (what is selected on it) or **All** (everything in the graph). |
| **Chart snap** | A picture of charts on an A4 page in the NBE LinkX Chart Snap frame, marked CONFIDENTIAL, made from the Chart window's **Export** menu. |
| **Classified entities** | The trusted and risk lists of a domain: named accounts or numbers marked trusted (passed through when chosen) or a risk (never passed through). Kept in Configuration ▸ Rules; an entry without a key is not saved (see [Classified entities](#configuration/classified-entities)). |
| **Closeness centrality** | How near an entity is to all the others, counting steps along links. Linkx uses the harmonic form, so separate parts of the network still count. |
| **Clustering coefficient** | For one entity, how many of its neighbours are linked to each other, from 0 to 1. **Transitivity** is the same idea for the whole network. |
| **Co-analyst** | The assistant in the right panel, beside Graph, Table and Chart windows. See [The co-analyst](#co-analyst). |
| **Colour schema** | The colour scale a chart's values are coloured along, from the smallest to the largest, such as Viridis (the default) or Grayscale. |
| **Column mapping** | Which source column is which field of the domain (the account, the amount, the date and so on). Set per domain by an administrator; a mapping for one dataframe can be added with `mapping:override`. |
| **Community** | A group of entities more linked to each other than to the rest, as **Analyze ▸ Detect Communities** finds them. An entity in no group of two or more is alone. |
| **Constraint** | Burt's constraint (structural holes): low for an entity that brokers between neighbours not linked to each other. |
| **Dataframe** | The table of records a Source window prepares from the chosen files or search, before it is analysed. |
| **Degree centrality** | How many links an entity has (its degree). **In degree** counts the links arriving, **out degree** those leaving. |
| **Density** | How many pairs of entities are linked, out of all the pairs that could be, from 0 to 1. |
| **Device library** | A library that describes this computer and is kept in this browser, the same for every account that signs in on it: Graph rendering (GPU drawing and its benchmark). See [Libraries](#libraries/scopes). |
| **Domain** | A kind of data with its own rules and settings, such as bank transactions, microfinance, insurance, call data records or social media. |
| **Domain access** | The domains an account may start sessions and runs in: chosen domains, or **All domains** (new ones too). Set per account in Settings ▸ Users; administrators always have every domain. See [Domain access](#users). |
| **Domain pillar** | The domain the session is working in now. It is switched in Configuration ▸ System, or in a Source window (see [Switching the domain](#configuration/switch-domain)). |
| **Domain profile** | What a domain is: its rule set, how its records become a graph, and where its data is kept. Changed by a superuser. |
| **Ego network** | An entity together with its direct neighbours and the links among them. |
| **Eigenvector centrality** | How well connected an entity is to other well-connected entities. The highest in the scope is 1. |
| **Encrypted configuration file** | A `.lxac` file made by Configuration ▸ **Export**: the session configuration, encrypted with a password that cannot be recovered. Loaded again with **Import**. See [Export and import](#configuration/export-import). |
| **Evidence** | A record kept by the Service with its graph: evidence produced for other services, or a run an analyst saved as evidence so it is kept beyond the 24 hours a run's graph is kept. Listed in Reports ▸ **Service evidence**. See [A report record](#report-record). |
| **Evidence report** | A PDF of an evidence graph, made from a record in Reports with **Download report**, without opening a Graph window. See [The evidence report](#report-record/evidence-report). |
| **Evidence version** | One saved state of a piece of Service evidence, numbered from 0. Version 0 is the original; each save from its Graph window adds the next version, **Modified** or **Reverted to the original**, and earlier ones stay. See [Evidence versions](#report-record/evidence-versions). |
| **External access** | The emergency switch in Configuration ▸ System ▸ Services. Off, it refuses every service account and external party at once; people signed in to Linkx go on working. See [External access](#configuration/external-access). |
| **Extracted results** | What an STR alert's answer is made of: a picture of the graph, tables, charts and a summary of findings, gathered from the alert's windows or its graph. Kept by the page until a reload or sign-out. See [STR alerts](#alerts/extract). |
| **Fan-in / fan-out** | How many distinct entities send to (fan-in) or receive from (fan-out) an entity. Many in and one out collects; one in and many out spreads. |
| **HITS** | Two scores for each entity: **Authority** (receives links from good hubs) and **Hub** (links to good authorities). |
| **K-core** | A group in which every member has at least *k* links to other members. An entity's k-core number is the deepest such core it belongs to. |
| **Modularity** | How cleanly a network splits into its communities: near 0, not at all; towards 1, cleanly. |
| **Network measure** | A figure worked out from the links of a graph, such as degree or betweenness. The Chart window charts them, computed in your browser. |
| **Notification list** | The list, opened from the bell at the foot of the launcher, of the last 50 notices and messages shown in this tab. Kept in the tab's memory only. See [The notification list](#workspace/notification-list). |
| **Original** | Version 0 of a piece of Service evidence: the graph as the Service analysed it. It is never overwritten; after 180 days it is archived and can no longer be drawn. |
| **Own columns** | Search and fetch columns an analyst with `columns:override` uses instead of the domain's, for their own work only. Set in Configuration ▸ Connections (**Your columns**); what is made under them says so. See [Own columns](#configuration/own-columns). |
| **Fetch columns** | The columns a search or dataframe reads from the source. |
| **Finding** | Something a rule found in the data, with the rule that raised it and its score. |
| **Flag** | The mark a rule leaves on a run or a record when it raises a finding. A run's flags are listed with its verdict. |
| **Follow selection** | In a Table or Chart window: when on, selecting on the linked graph scrolls the table to the first selected row, or zooms each chart to what is selected. |
| **Formatting rules** | Conditional formatting: when a node or link matches, how it is drawn. A domain's rules apply below each graph's own. |
| **GPU drawing** | Drawing graphs with the computer's graphics card (WebGL) instead of standard drawing, so larger graphs can be shown. Off by default; turned on per browser in Libraries ▸ Graph rendering, after a short benchmark that sets this computer's limit. See [Graph rendering](#libraries/graph-rendering). |
| **Grouped** | Nodes gathered into one group on the graph so the picture is simpler; they can be ungrouped. Shown on the Merged & Grouped card. |
| **Inactive account** | An account switched off in Settings ▸ Users: it cannot sign in until an administrator switches it on again. Its history and work are kept; accounts are not deleted. |
| **Inactivity** | No mouse, key, touch or scroll activity in any of your Linkx tabs in this browser. After the times set for it, Linkx warns, locks the workspace, then signs you out. Your tabs count together; another browser counts on its own. See [Locking and signing out](#lock-and-sign-out). |
| **Kept session** | The analysis session of a finished background run, kept so its graph can still be shown and saved. It counts towards your 3 sessions until you save the run as evidence with its graph or press **Release session**. See [Keeping a run's results](#tasks-keeping). |
| **Last workspace** | The windows you had open, kept in this browser for up to 7 days while **Remember window layout** is on, and offered back after a reload or sign-in with **Restore** or **Start fresh**. See [What is kept, and where](#windows/what-is-kept). |
| **Lifecycle** | Where a task is in its life on the Service: active, then **Expires soon**, **Expired** and **Archived**. An expired or archived task is read-only until it is reconfirmed. |
| **Linked graph** | The Graph window a Table or Chart window follows. Its rows or charts come from that graph. See [Table and Chart windows](#table-and-chart). |
| **Link analysis** | The analysis that builds a graph of who is linked to whom from the dataframe. |
| **Linkx Vigilance** | The engine that analyses the transaction stream on its own, window by window. Its findings are the System reports. See [Linkx Vigilance](#linkx-vigilance). |
| **Locked account** | An account the Service has marked locked; Settings ▸ Users shows it and counts it, but cannot unlock it. |
| **Locked workspace** | The workspace hidden behind the locked screen after inactivity, with your windows and their work kept. Slide to unlock. Not the same as a locked account. See [The locked screen](#lock-and-sign-out/locked-screen). |
| **Modified (STR results)** | Extracted results saved from an STR alert's Graph window and its linked Table and Chart windows with **Save to STR results**, so they hold your adjustments. The feedback and its PDF say so. See [STR alerts](#alerts/save-str-results). |
| **PageRank** | An entity's importance from the incoming links of important entities. The values in a scope add up to 1. |
| **Parent case system** | The organisation's case system that forwards STR alerts to Linkx, receives the feedback, and can open Linkx for its users. |
| **Pass through** | A trusted classified entity whose records do not raise alerts. A risk is never passed through. |
| **Personal library** | A library kept for your account in this browser only: the Graph, Table and Chart defaults and the icon sets. Another account on the same browser has its own; it does not follow you to another browser. See [Window defaults and icon sets](#libraries-defaults). |
| **Pinned** | A node or link kept on the Pinned Evidence card so it stays at hand while you work on the graph. |
| **Presentation board** | A Presentation grid saved under a name: its panes, their windows and choices. One per account and domain is kept in this browser. See [Boards](#presentation/boards). |
| **Preset** | A named set of thresholds applied at once to a domain, in Configuration ▸ Domains ▸ Sensitivity. |
| **Privilege** | One thing an account may do, such as `batch:upload`. Privileges come from the access level; single ones can be added or taken away by hand. See [Reference: limits and privileges](#reference). |
| **Privilege by hand** | A privilege added to, or taken away from, one account on top of its level, with a reason and, for an addition, an optional end date. Recorded with who made it and when. See [Privileges by hand](#users). |
| **Provenance** | The line in an evidence or graph report that says where its graph came from: as the Service analysed it, a saved version changed in LinkX, or the original. See [What the PDF holds](#report-record/pdf-contents). |
| **Quick analysis** | A short run from the central panel with the session configuration: one file, the last hour of a source, or the next 15 minutes of a live source. |
| **Reciprocity** | The share of links answered by a link back in the other direction. |
| **Reconfirm** | To bring an expired or archived task of your own back, in Tasks, so it can be saved or reported again. |
| **Reverted** | An evidence version saved back to the original: the original drawn again with **Reset graph ▸ Back to the original evidence** and saved. Shown as **Reverted · version n** and **Reverted to the original**. |
| **Relationship** | A link between two nodes of a graph, with a name (for example a transfer between two accounts). |
| **Rule** | A detection pattern, such as fund flow or smurfing, that looks for suspicious behaviour in the data. In a Source window, **Rule to apply** chooses the rule a dataframe is analysed with. |
| **Rule set** | A file of rules that a domain or a session applies. Built-in rule sets are kept by the Service and cannot be removed; custom ones are uploaded as JSON files in Libraries ▸ Rules, and apply to every Source window of the session. See [Rules](#libraries/rules). |
| **Run** | One analysis, from start to result. Every run is a task. |
| **Run settings** | What a run was made with: the domain's settings, or an analyst's own columns or column mapping, as the Service recorded it when the run was queued. Every record, export and report made from a run carries them. See [Run settings](#report-record/run-settings). |
| **Scope** | In a Table or Chart window, which part of the linked graph is used: **Drawn** (what the graph shows), **Selected** (what is selected on it) or **All** (everything loaded). |
| **Score band** | The class of a fraud score: Low (0-19), Medium (20-49), High (50-79), Critical (80-89) or Fatal (90+). |
| **Score lineage** | How a finding's risk score is built in a domain: the base score of its typology, then points added by scale. |
| **Score tier** | One step of the score lineage: from a minimum (a number of nodes, an amount, a duration), the points it adds. |
| **Search columns** | Where a search looks: strict (exact) or fuzzy. |
| **Seat** | Permission from the Service for one batch run to keep going for up to 60 minutes after you leave. Seats are few; one run per person. |
| **Service** | The Linkx server that runs analyses, keeps results and checks every permission. |
| **Service account** | An account for another service, not a person, with a client ID and a secret. See [Service accounts](#service-accounts). |
| **Session** | Either your sign-in (at most 12 hours) or an analysis session on the Service. The context says which. |
| **Session configuration** | The settings the session's Source windows, quick analyses and alert analyses start from: the domain, the connections, the graph tool and the rules. Kept in the Configuration window. |
| **Session timeout policy** | The organisation's longest idle times before the warning, the lock and the sign-out, set in Configuration ▸ System and saved at once. Each person may choose shorter times. See [Session timeout policy](#configuration/session-timeout-policy). |
| **Sensitivity** | How strict a domain's detection is, set by applying a preset. |
| **Source window** | The window that connects to a data source, prepares a dataframe and starts an analysis. See [The Source window](#source-window). |
| **STR** | Suspicious transaction report: the reports behind the alerts the parent case system forwards. |
| **STR alert** | An STR forwarded by the parent case system to one analyst for link analysis, listed on **Reports ▸ Alert reports**. It is answered in three steps: Analyse, Extract results, Report back. See [STR alerts](#alerts). |
| **STR feedback** | The answer sent back to the parent case system for an STR alert: the verdict, the key findings, comments and the parts of the extracted results you include. Once sent it cannot be changed. See [Reporting back](#alerts-feedback). |
| **System library** | A library that applies to the whole session, for everyone: the rule sets (changed only by accounts with `config:write` and `users:manage`) and the report templates (read only). See [Libraries](#libraries/scopes). |
| **Task** | The entry in the Tasks window for a run: its state, verdict, flags, log and result. |
| **Threshold** | A value a rule must see before it raises a finding, such as a minimum amount or count. Set per domain. |
| **Typology** | A kind of suspicious pattern, such as a sanctioned entity match or a high-risk link, with its own base score. |
| **Verdict** | A run's overall result, such as Suspicious, Clean or Not determined, shown in its task (see [A task's details](#tasks-task)). For an STR alert, the answer you send: **Suspicious**, **Clean** or **Undetermined** (see [STR alerts](#alerts)). |
| **View-only** | An account without `graph:create` (the Viewer level): it can read graphs, tables and charts but not change or export them. |

## Related

- [Reference: limits and privileges](#reference)
- [Messages and what to do](#messages)
