---
id: reference
title: Reference: limits and privileges
part: Appendix
order: 2
summary: Every numeric limit you may meet, and every privilege with what it allows and which levels hold it.
---

This appendix gathers in one place the limits Linkx applies and the privileges an account can hold. Limits marked *set by the Service* are the values your Service sends as delivered; your organisation may set others.

## Limits

### Sign-in, sessions and the workspace

| Limit | Value | Where it applies |
|---|---|---|
| Analysis sessions at once | 3 per person | Source windows, quick analyses and alert analyses together; the sessions meter in Tasks |
| A sign-in lasts | At most 12 hours | Then you sign in again |
| An unused session ends | After 6 hours | A session no one uses |
| Idle warning | 0 to 1,439 minutes | Configuration ▸ System ▸ Session timeout policy |
| Idle lock and log out | 1 to 1,440 minutes each | Configuration ▸ System ▸ Session timeout policy; each person may choose shorter times in Preferences |
| Last workspace kept | Up to 7 days | Settings ▸ Preferences ▸ Remember window layout; in this browser, without passwords, files or graph contents |
| Analyst note | Kept 30 days; up to 300 words | The analyst note, kept by the Service, private to you |

### Analyses and runs

| Limit | Value | Where it applies |
|---|---|---|
| Quick analysis file | Up to 5 MB, one file | The quick analysis panel |
| Quick analysis rows | Up to 20,000 | The quick analysis panel |
| Quick analysis period | The last hour (batch), or the next 15 minutes (live source) | The quick analysis panel |
| A finished run's graph | Kept 24 hours | Unless saved as evidence |
| Keep running while away | Up to 60 minutes, with a seat; one run per person; batch runs only | Tasks |
| A run without a seat | Ends 2 minutes after your last browser is gone | Tasks |
| Dataframe filter | Up to 20 conditions; a value up to 200 characters; up to 50 values in a list | Source window ▸ dataframe filter |
| Column mapping for one dataframe | Up to 50 rows; a name up to 128 characters | Source window, with `mapping:override` |

### Graphs, tables, evidence and alerts

| Limit | Value | Where it applies |
|---|---|---|
| Nodes shown first | 1 to 2,000; 25 by default; a warning above 300 | Libraries ▸ Graph defaults |
| Physics | Turned off from 300 shown nodes | Graph windows |
| GPU drawing | Up to 5,000 nodes until this computer's benchmark; the benchmark tests up to 20,000 | Libraries ▸ Graph rendering |
| Saved views | Up to 30 per graph, on this device | Graph window |
| Graph file import | Up to 50 MB; 100,000 nodes; 300,000 links | Graph window ▸ open a graph file |
| Table printed to PDF | The first 5,000 rows | Table window ▸ Print table |
| Evidence version | 20,000 nodes, 50,000 links and 16 MB by default (set by the Service) | Saving a graph to evidence |
| Evidence title and summary | 300 and 4,000 characters | Save as evidence |
| Alert feedback picture | Up to 3 MB each | STR alert feedback |
| Alert feedback comments | Up to 4,000 characters | STR alert feedback |
| Alert feedback content | Up to 20 tables, 2,000 rows each, 20 charts and 200 findings; 10 MB in all | STR alert feedback |
| Alert scan as a graph loads | Graphs up to 5,000 nodes and 25,000 links | Graph window ▸ Alert rules |

### Administration

| Limit | Value | Where it applies |
|---|---|---|
| Username | 3 to 120 characters; cannot be changed | Settings ▸ Users |
| Display name | Up to 120 characters | Users, service accounts, domains |
| Password | At least 8 characters, no spaces | Settings ▸ Users |
| Reason for a privilege by hand | 10 to 300 characters (set by the Service) | Settings ▸ Users ▸ Privileges |
| End date of an added privilege | From tomorrow to 90 days ahead, ending 00:00 UTC (set by the Service) | Settings ▸ Users ▸ Privileges |
| Domain access | At least one domain, or All domains | Settings ▸ Users ▸ Domain access |
| Client ID | 3 to 80 characters; cannot be changed | Settings ▸ Service Accounts |
| Export password | At least 12 characters, 5 of them different, no space at either end | Configuration ▸ Export |
| Domain id | 2 to 40 lower case letters, digits or _ | Configuration ▸ Domain profiles |
| Domain description | Up to 1,000 characters | Configuration ▸ Domain profiles |
| Reason to activate or deactivate a domain | Up to 500 characters | Configuration ▸ Domain profiles |
| Base score of a typology | 0 to 100 | Configuration ▸ Domains ▸ Score lineage |
| Activity log page | 1 to 100 rows; 20 by default | Configuration ▸ Activity log |
| Linkx Vigilance refresh | Every 10 seconds | Settings ▸ Linkx Vigilance |
| Custom icons | 100 KB an image, 200 icons a set, 20 sets, 3 MB in all | Libraries ▸ Icon sets |

## How exported files are marked

| Export | Where the marking is |
| --- | --- |
| PDFs (reports, lists, tables, summaries) and pictures | **CONFIDENTIAL** on the page itself |
| Table CSV, the graph file, task and stream logs | In the file name, which ends `_CONFIDENTIAL` before its extension. The contents are left as plain data, so they open as before |
| Text copied to the clipboard (**Copy JSON**, copied rows) | No marking: handle it as confidential |

## What is recorded when you export

Linkx keeps a record each time you take data out of it. The record says who exported, when, from which session and browser, what kind of export it was, and how many rows or pages it held. It does not hold the exported data itself.

| Export | Recorded as |
| --- | --- |
| **Download report** (the Evidence Report or a graph report) | Evidence report |
| Reports ▸ **Download list** | Reports list |
| Reports ▸ **Copy JSON** | Copied payload |
| Table ▸ export as CSV, or copy rows | Table rows |
| Table ▸ print or download as PDF | Table PDF |
| Graph ▸ export as JSON | Graph file |
| A snap, a print or a PDF of a graph or of charts | Snap |
| A task's or a stream's log download | Log |

Report, list and table PDFs print **Export record** and the record's number in their footer or header, when the record was made in time. With that number an administrator can find who made a file. The export itself never waits for the record: if the record cannot be made, your file is still produced, without the number.

## Privileges

Each access level gives a set of privileges, as the Service defines them. The table shows each privilege's key, how Linkx writes it in the Privileges popup, what it allows, and which levels hold it as delivered (V Viewer, A Analyst, M Manager, Ad Admin, S Superuser). An administrator can see the exact list of each level in Settings ▸ Users, beside each level.

| Privilege | Shown as | Allows | Levels |
|---|---|---|---|
| `session:create` | Session · create | Create analysis sessions | A, M, Ad, S |
| `session:read` | Session · read | Read analysis sessions | V, A, M, Ad, S |
| `config:read` | Config · read | Open Configuration and Libraries ▸ Rules, and read the configuration | V, A, M, Ad, S |
| `config:write` | Config · write | With `users:manage`: save, reset, export and import the configuration; upload and remove rules. Never given by hand | Ad, S |
| `domains:manage` | Domains · manage | Create domains, change their profile, deactivate and activate them. Never given by hand | S |
| `source:create` | Source · create | Open Source windows | A, M, Ad, S |
| `source:connect` | Source · connect | Connect sources and the graph tool; needed for every analysis path | A, M, Ad, S |
| `source:disconnect` | Source · disconnect | Disconnect sources | A, M, Ad, S |
| `batch:query` | Batch · query | Query batch data: searches and dataframes | A, M, Ad, S |
| `batch:upload` | Batch · upload | Upload batch files | A, M, Ad, S |
| `analysis:run` | Analysis · run | Run analyses; switch the session's domain | A, M, Ad, S |
| `columns:override` | Columns · override | Use your own columns instead of the domain's | A, M, Ad, S |
| `mapping:override` | Mapping · override | Map columns for one dataframe, to fill missing fields | A, M, Ad, S |
| `graph:create` | Graph · create | Create and change graphs; without it an account is view-only | A, M, Ad, S |
| `graph:read` | Graph · read | Read graphs | V, A, M, Ad, S |
| `graph:link` | Graph · link | Run graph link analysis | A, M, Ad, S |
| `reports:read` | Reports · read | Read every kind of report: STR alerts, System reports and Service evidence | A, M, Ad, S |
| `reports:read_system` | Reports · read system | Read System reports and open their graphs | V, A, M, Ad, S |
| `reports:read_evidence` | Reports · read evidence | Read Service evidence and its versions, and open their graphs | V, A, M, Ad, S |
| `evidence:create` | Evidence · create | Save an analysis run as evidence | A, M, Ad, S |
| `evidence:edit` | Evidence · edit | Save a changed evidence graph as a new version | A, M, Ad, S |
| `alerts:feedback` | Alerts · feedback | Send findings back to the parent for an alert | A, M, Ad, S |
| `alerts:read_all` | Alerts · read all | See every alert, not only those assigned to you, and analyse any | M, Ad, S |
| `tasks:read_all` | Tasks · read all | See every analyst's tasks | M, Ad, S |
| `users:manage` | Users · manage | Manage users, levels and service accounts; Activity log; each domain's detection settings; pause and rewind Linkx Vigilance. Never given by hand | Ad, S |
| `superuser:manage` | Superuser · manage | Assign or remove the Admin and Superuser levels. Never given by hand | S |
| `alerts:ingest` | Alerts · ingest | Forward parent alerts to the Service | Service accounts only |
| `launch:issue` | Launch · issue | Issue launch tickets that open Linkx from the parent | Service accounts only |
| `auth:verify` | Auth · verify | Verify tokens | Service accounts only |

The Privileges popup may also list, under **Other**, privileges the Service uses between its own components (for example those starting with `ai:`, `ml:`, `risk_scoring:` or `rule_engine:`). They are meant for service accounts, and no access level holds them as delivered.

## Related

- [Users and privileges](#users)
- [Service accounts](#service-accounts)
- [Messages and what to do](#messages)
- [Glossary](#glossary)
