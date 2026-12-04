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
| **Active rule** | The rule set the session applies by default to new analyses. Chosen in Configuration ▸ Rules. |
| **Activity log** | The record of session clean-ups, in Configuration, for administrators. |
| **Actor profile card** | The card that opens beside a node when you click it, showing the person or account behind it (name, ID, account number, telephone, address). What it shows is set in Configuration ▸ Rules ▸ Profile mapping fields. |
| **Alert** | Either an STR alert forwarded by the parent case system and assigned to an analyst, or a finding the graph's alert rules raise as a graph loads. The context says which. |
| **Analysis session** | The workspace on the Service that one Source window, quick analysis or alert analysis uses. You can have 3 in use at once. |
| **Analyst note** | A short private note kept for you by the Service for 30 days, never in the browser. |
| **Audit trail** | The list of saved versions of a domain's settings: who saved each one, when, and what changed. |
| **Base score** | The points a finding of a typology starts with, from 0 to 100, before scale is added. Part of the score lineage. |
| **Classified entities** | The trusted and risk lists of a domain: named accounts or numbers marked trusted (passed through when chosen) or a risk (never passed through). |
| **Co-analyst** | The assistant in the right panel, beside Graph, Table and Chart windows. See [The co-analyst](#co-analyst). |
| **Column mapping** | Which source column is which field of the domain (the account, the amount, the date and so on). Set per domain by an administrator; a mapping for one dataframe can be added with `mapping:override`. |
| **Dataframe** | The table of records a Source window prepares from the chosen files or search, before it is analysed. |
| **Device library** | A library kept in this browser only: graph rendering, window defaults and icon sets. |
| **Domain** | A kind of data with its own rules and settings, such as bank transactions, microfinance, insurance, call data records or social media. |
| **Domain access** | The domains an account may start sessions and runs in. Set per account in Settings ▸ Users. |
| **Domain pillar** | The domain the session is working in now. It is switched in Configuration ▸ System, or in a Source window. |
| **Domain profile** | What a domain is: its rule set, how its records become a graph, and where its data is kept. Changed by a superuser. |
| **Evidence** | A run, or a graph, saved to be kept beyond the 24 hours a run's graph is kept. |
| **Evidence version** | One saved state of a piece of evidence. The original is the graph as the Service analysed it; each save from a Graph window adds a version, and earlier ones stay. |
| **Fetch columns** | The columns a search or dataframe reads from the source. |
| **Finding** | Something a rule found in the data, with the rule that raised it and its score. |
| **Flag** | The mark a rule leaves on a run or a record when it raises a finding. A run's flags are listed with its verdict. |
| **Formatting rules** | Conditional formatting: when a node or link matches, how it is drawn. A domain's rules apply below each graph's own. |
| **Grouped** | Nodes gathered into one group on the graph so the picture is simpler; they can be ungrouped. Shown on the Merged & Grouped card. |
| **Link analysis** | The analysis that builds a graph of who is linked to whom from the dataframe. |
| **Linkx Vigilance** | The engine that analyses the transaction stream on its own, window by window. Its findings are the System reports. See [Linkx Vigilance](#linkx-vigilance). |
| **Parent case system** | The organisation's case system that forwards STR alerts to Linkx, receives the feedback, and can open Linkx for its users. |
| **Pass through** | A trusted classified entity whose records do not raise alerts. A risk is never passed through. |
| **Pinned** | A node or link kept on the Pinned Evidence card so it stays at hand while you work on the graph. |
| **Preset** | A named set of thresholds applied at once to a domain, in Configuration ▸ Domains ▸ Sensitivity. |
| **Privilege** | One thing an account may do, such as `batch:upload`. Privileges come from the access level; single ones can be added or taken away by hand. See [Reference: limits and privileges](#reference). |
| **Privilege by hand** | A privilege added to, or taken away from, one account on top of its level, with a reason and, for an addition, an optional end date. |
| **Quick analysis** | A short run from the central panel with the session configuration: one file, the last hour of a source, or the next 15 minutes of a live source. |
| **Relationship** | A link between two nodes of a graph, with a name (for example a transfer between two accounts). |
| **Rule** | A detection pattern, such as fund flow or smurfing, that looks for suspicious behaviour in the data. |
| **Rule set** | A file of rules that a domain or a session applies. Built-in rule sets are kept by the Service; custom ones are uploaded in Libraries. |
| **Run** | One analysis, from start to result. Every run is a task. |
| **Score band** | The class of a fraud score: Low (0-19), Medium (20-49), High (50-79), Critical (80-89) or Fatal (90+). |
| **Score lineage** | How a finding's risk score is built in a domain: the base score of its typology, then points added by scale. |
| **Score tier** | One step of the score lineage: from a minimum (a number of nodes, an amount, a duration), the points it adds. |
| **Search columns** | Where a search looks: strict (exact) or fuzzy. |
| **Seat** | Permission from the Service for one batch run to keep going for up to 60 minutes after you leave. Seats are few; one run per person. |
| **Service** | The Linkx server that runs analyses, keeps results and checks every permission. |
| **Service account** | An account for another service, not a person, with a client ID and a secret. See [Service accounts](#service-accounts). |
| **Session** | Either your sign-in (at most 12 hours) or an analysis session on the Service. The context says which. |
| **Sensitivity** | How strict a domain's detection is, set by applying a preset. |
| **Source window** | The window that connects to a data source, prepares a dataframe and starts an analysis. See [The Source window](#source-window). |
| **STR** | Suspicious transaction report: the reports behind the alerts the parent case system forwards. |
| **System library** | A library that applies to the whole session: rule sets and report templates. |
| **Task** | The entry in the Tasks window for a run: its state, verdict, flags, log and result. |
| **Threshold** | A value a rule must see before it raises a finding, such as a minimum amount or count. Set per domain. |
| **Typology** | A kind of suspicious pattern, such as a sanctioned entity match or a high-risk link, with its own base score. |
| **Verdict** | A run's overall result: Suspicious, Clean or Undetermined. |
| **View-only** | An account without `graph:create` (the Viewer level): it can read graphs, tables and charts but not change or export them. |

## Related

- [Reference: limits and privileges](#reference)
- [Messages and what to do](#messages)
