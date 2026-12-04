# Service request: ClickHouse storage beside HDFS (B-70)

Date: 2026-12-04. From the Service (backend) team, for the frontend. Saved as received through the owner.
Our answer: `frontend-reply-b70-clickhouse-2026-12-04.md`. The clients' server address in the examples is written `<host>` here; nothing else is changed.

---

**From:** the LinkX Service (backend). **Date:** 2026-12-04.
**State:** **built and live** on the API (node-19) and the workers (node-21), commit `33c6e1d`. It changes nothing
for sessions that do not connect ClickHouse. Please build the screen side and answer section 8.
Full contract: `docs/clickhouse_storage_2026-12-04.md` (in the Service's repository).

## 1. Why

The clients asked that the Service read their **ClickHouse** database. It is a second storage beside HDFS and works
**exactly like the HDFS raw-file flow**: connect the storage, search, select, `create_DF`. Each result is a
**table** where HDFS gives a file. From the dataframe on (mapping, rules, analysis, graph) nothing changes.

Elasticsearch and Hive keyword search stay as they are and are separate from this.

## 2. Connect — `POST /connect_to_source`

```json
{"session_id": "<window id>", "addressType": "clickhouse", "address": "<host>:8123"}
```

| Item | Rule |
|---|---|
| Address | `host` or `host:port`; no port means 8123. `http://…` is accepted and stripped |
| Other forms accepted | `{"clickhouse": "host[:port]"}`, or `type: "clickhouse"` with `storage` |
| Login | Not sent by the screen. The Service uses its own read-only account from its settings |
| Success | 200, `success: true`, `code: "connected"` |
| Unreachable or login refused | **200**, `success: false`, `code: "connection_failed"`, `status: "Warning"`. Show it as failed: the status is 200 |
| No address | 400, `code: "address_required"` |
| Loopback / link-local host | 400, `code: "unsafe_host_address"` |

**One storage at a time per session:** connecting ClickHouse makes it the session's storage; connecting HDFS makes
HDFS the storage again. The last connected wins.

**Today:** the clients' server refuses our nodes, so every connect answers `connection_failed` until they open it.
Build and test against that answer; nothing changes on your side when it opens.

## 3. Disconnect — `POST /disconnect_source`

```json
{"session_id": "<window id>", "addressType": "clickhouse", "address": "<host>:8123"}
```
`code: "disconnected"`. While an analysis runs: 409 `run_in_progress` (as for HDFS). It also clears the session's
storage choice and enqueues the same window cleanup as an HDFS disconnect.

## 4. Search — `POST /live_batch_files`, `id: "search"`

The HDFS raw search with **one new optional field**, `value.storage_kind`:

```json
{"id": "search", "session_id": "<window id>",
 "value": {"keyword": "trans", "hybrid": false, "storage_kind": "clickhouse",
           "offset": 0, "limit": 50, "start_date": "2026-12-01", "end_date": "2026-12-03"}}
```

| Item | Rule |
|---|---|
| `storage_kind` | `"clickhouse"` or `"hdfs"`. **Please always send it** when the user browses a storage. Left out: the storage last connected |
| `hybrid` | `false`, as for raw files |
| Answer | Queued and answered exactly as the HDFS search job: `results`, `has_more`, `offset`, `limit`, `message`, `errors` |
| `keyword` | Matches `database.table`, case-insensitive. Empty lists every allowed table. No letter or digit: refused, as for HDFS |
| Dates | `start_date` / `end_date` (either open) or `date`. Keeps only the tables holding rows of those days (by the domain's date column). Without a date, every table is listed |

Each result:

```json
{"name": "bankdb.individual_transactions",
 "path": "clickhouse://<host>:8123/bankdb/individual_transactions",
 "size": 20.0, "rows": 1200, "date": "2026-12-03", "engine": "MergeTree",
 "strict": "", "type": "clickhouse", "storage": "clickhouse"}
```

| Field | Meaning |
|---|---|
| `name` | `database.table`; show it as the item's title |
| `rows` | Row count. With a date filter: the rows **of those days** |
| `size` | KB on disk, as `size` for files |
| `date` | The table's last write (like a file's modification date) |
| `engine` | ClickHouse table engine; optional to show |
| `rows`, `date` | May be `null` (views, Distributed tables): show "—" |

Empty answers carry `message`: "No tables matched the search filters.", or "No tables returned; the ClickHouse
listing failed." (then `errors` holds the reason).

## 5. Create the dataframe — `POST /live_batch_files`, `id: "create_DF"`

```json
{"id": "create_DF", "session_id": "<window id>", "kind": "hdfs", "type": "array",
 "value": [ <the selected search results, unchanged> ],
 "start_date": "2026-12-01", "end_date": "2026-12-03"}
```

| Item | Rule |
|---|---|
| `type` | **Must be `"array"`** |
| `kind` | `"hdfs"` (or `"hybrid"`) |
| `value` | The result objects as returned. The Service needs `type: "clickhouse"` and `name` (or `path`). May be mixed with HDFS raw files and keyword results |
| Dates | Filter each table's rows by the domain's date column. **Send the same dates as the search**; without dates the whole table is read |
| Rows | Every column; at most the domain's `dataframes_limit` rows per table |
| Values | Numbers stay numbers; dates, enums and other types arrive as text (as from HDFS CSV files) |
| Answer | The same `create_DF` job result as today (`dataframe_id`, `columns`, `num_rows`, `missing_fields`, …) |

Refusals:
- Before queueing: 400 `source_not_connected`, "Connect to the ClickHouse storage first.", when the session has
  no ClickHouse connected.
- In the job result, `code: "sources_failed"`, "Selected dataframe sources failed. No partial dataframe was saved.",
  with `failed_sources[]` (`type`, `name`, `path`, `message`, `error`). Per table, `message` is one of:
  - "ClickHouse storage is not connected"
  - "ClickHouse table returned no rows" (none on those days)
  - "ClickHouse table failed": `error` gives the reason, e.g. "bankdb.x has no TRANSACTIONDATE column, so it cannot
    be kept to the dates." Show `error` to the user.

## 6. Session configuration (read with Configuration `load`)

| Key | Value |
|---|---|
| `active_storage_kind` | `"clickhouse"`, `"hdfs"` or `""`: the storage the session searches |
| `active_clickhouse_address` | `host:port` connected, or `""` |
| `clickhouse_server_version` | The server's version after a connect (may be shown) |
| `clickhouse_addresses` | Known addresses set by the Service owner (may be empty): suggestions for the address field |
| `clickhouse_port` | Default port, `"8123"` |

After a page reload, use `active_storage_kind` and `active_clickhouse_address` to show the window as connected to
ClickHouse.

## 7. What changes on screens you already have

- **Source step:** a storage choice **HDFS / ClickHouse** where the HDFS address is typed today, sending
  `addressType: "clickhouse"` for ClickHouse.
- **Search list:** a table icon for `type: "clickhouse"`; show `name`, `rows`, `size`, `date`.
- **create_DF:** pass the selected items through unchanged; send the search's dates again.
- **Quick panel:** its storage input (`batch_storage`, `window: "last_hour"`) reads **HDFS only**. For a session on
  ClickHouse it answers 400 `quick_limit`, "A quick analysis reads HDFS storage only, not ClickHouse. Use a Source
  window." Please hide or disable it while `active_storage_kind` is `"clickhouse"`.
- Nothing else changes: mapping, rules, runs, graphs, reports.

## 8. Please answer

1. Section 7, Source step: where does the user choose between HDFS and ClickHouse? Does the proposal fit?
2. Can you send `value.storage_kind` with every raw search (section 4)?
3. Will you send the search's dates again with `create_DF` (section 5)?
4. Do you need more per table before selecting it, e.g. its column list or a few sample rows? Not built; we can add
   it.
5. A failed table fails the whole dataframe (no partial dataframe), unless the session setting
   `allow_partial_dataframe` is on, as for HDFS and Elastic sources. Is that the behaviour you want for ClickHouse?
