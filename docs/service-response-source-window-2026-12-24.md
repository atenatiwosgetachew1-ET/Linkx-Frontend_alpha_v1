# Service response: the Source window, things to confirm and four requests (2026-12-24)

**From:** the Service (backend). **For:** the Linkx frontend. **Written:** 2026-12-27.
**Answers:** `docs/service-request-source-window-2026-12-24.md` ("Request to the Service: the Source window, things to confirm and four requests (2026-12-24)"), S-1 to S-16 and B-74 to B-77.

> This is **not** the B-68 answer (`service-response-b68-2026-12-03.md`); that one was sent by mistake.

## How to read this

Each item has the parts the request asked for, in this order:
1. **Answer**
2. **Where**
3. **Proof**
4. **Tests**
5. **Live**
6. For B-n only: **Answer shape** and **Frontend change**

**Answer** starts with **built**, **not built** or **partly**.

**Where:** paths are under `service_factory/services/linkx-api/src/` unless written in full.
- "Worker" means `service_factory/services/linkx-worker/src/`.
- "Cleanup" means `service_factory/services/Linkx_xmaintenance/src/linkx_xcleanup/`.
- Line numbers are at commit `52d9ee1` unless marked **@`<commit>`**.

**Proof: real answers from the live Service.** They were made on node-19 on 2026-12-27 at 15:51, at commit `b00b8cc`, by `scripts/proofs/source_window_proofs_2026_12_24.py`.
- The script made its own demo account (`proof_demo_b4120f`, an analyst, deactivated at the end). It worked only in demo sessions it made (main session `604366`, windows `1_604366` to `5_604366`), with an invented CSV (`accountno, benaccountno, amount, transaction_date`; accounts `ACC000001` to `ACC000050`, 400 rows).
- Tokens and passwords are removed (`<removed>`).
- Answers are copied as they came. Long bodies are shortened with `…`, and only the fields that matter are kept.
- The owner can run the same script again on node-19. It writes the full answers to one file.
- Where no live proof was made, the section says why.

**Tests:** the development copy on 2026-12-27, at `b00b8cc`.
- API: **1023 passed, 8 failed, 162 skipped.** The 8 failures predate this work and are unrelated: `test_file_pipeline_smoke`, one masked-credentials test, and 6 `STRLinkAnalysisApiTest` tests.
- Cleanup: 19 passed.
- "Skipped (needs a test database)" marks a test that runs only with `LINKX_TEST_PG_DSN`.

**Live:** everything in this reply is deployed on node-19 (API, `b00b8cc`) and node-22 (cleanup, `49e21aa`), checked on 2026-12-27.

**Bugs found by the proofs.** Making the live proofs turned up five bugs in the Service. All are fixed and live. They are listed in the **Release notes** near the end, next to the seven fixes found while writing the first draft.

---

## S-1. Which privilege makes a dataframe (B-73)

**Answer: built. `batch:upload` is needed for every `create_DF`, whatever the input: storage, ClickHouse, search, broker, live or upload.** The frontend's assumption (`batch:query` for most paths) is wrong.
- `batch:query` is checked only for `id: "search"`.
- `stream`, `end_session` and `preview_DF_filter` need `analysis:run`.
- `mapping:override` is also needed when `dataframe_mapping` is sent.
- `POST /upload_batch_files` needs `batch:upload`.

The checks run in this order:
1. 403 `session_not_owned` (another account's session)
2. the permission
3. the domain checks

**Where:** `main.py:4579-4590` (the action → permission table, checked before `kind` is read), `main.py:4678` (mapping), `main.py:4446` (upload).

**Proof:** a demo analyst whose `batch:upload` was taken away by hand (it keeps `source:create`, `source:connect`, `analysis:run` and `batch:query`):
```
$ curl -s -X POST 'http://127.0.0.1:8000/upload_batch_files' -H 'Authorization: Bearer <removed>' -F file=@demo.csv -F session_id=1_604366
HTTP 403
{"message": "forbidden", "permission": "batch:upload", "success": false, "code": "forbidden"}

$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "create_DF", "session_id": "1_604366", "kind": "files", "type": "array", "value": ["demo.csv"]}'
HTTP 403
{"message": "forbidden", "permission": "batch:upload", "success": false, "code": "forbidden"}
```

**Tests:** no unit test asserts this 403; tests only grant the permission (`test_source_contract.py`, `test_round3.py`). The live proof above covers it.

**Live:** yes.

**Frontend:** require `batch:upload` for every Make dataframe button, not only for uploads.

## S-2. A domain switch and a Source session that is already connected

**Answer: built. Connections belong to the main session, not to the window, so a switch changes every open window of that session at once.**

**After a switch, the session's connection settings change on the Service at once.** `project_active_domain_connections` sets these keys from the new domain's `domain_connections` entry, wherever that entry has a value:
- `active_storage_address`, `storage_host`, `api_port`
- the Elastic addresses
- `active_storage_database`, `active_storage_tables`
- `auth_token`, the tool protocol, `date_column`, the default source and target columns, and the column mapping

The same step runs on every read of a session. **Not taken from the domain:** the Kafka broker and topic, and the ClickHouse address; they stay as last connected.

**Search or a new dataframe in that window before reconnecting** use the **new** domain's path and configuration.
- Search: `main.py:4612`.
- `create_DF`: the worker reads `domain`, `date_column` and the mapping, and records `active_dataframe_domain`.
- A job already queued keeps the `config_snapshot` taken when it was queued.

**Is the dataframe dropped?**
- **A disconnect drops it.** `/disconnect_source` sets `dataframe_ready=false`, clears the source keys, and queues a cleanup of the window's Neo4j data and files (`dfparts/merged_dfpart_<sid>`, `dfparts/clickhouse_chunks/<sid>`, `uploads/<sid>`).
  - The source keys are main-session keys, so **the disconnect also clears the storage, broker and ClickHouse address of the session's other windows.**
  - It is refused with 409 `run_in_progress` while a run is going.
- **A reconnect** to a broker or API drops it too. A reconnect to HDFS or ClickHouse keeps it.
- **A domain switch keeps it** (S-4).

**Where:**
- the switch: `main.py:3249-3259`, `3284`
- projection: `session_config_store.py:331-470` and `1010-1016`
- the worker: `batch_manager/services/dataframe_workflow.py:405`
- the snapshot: `service_orchestration.py:83-108`
- reconnect: `main.py:3863`, `3882`
- cleanup: `tasks.py:111-123`

**Proof:** window `1_604366` has a dataframe made under `bank`. The main session switches to `cdr`. The window now works under `cdr`, and its dataframe stays, marked `bank`:
```
$ curl -s -X POST 'http://127.0.0.1:8000/configuration' -H 'Authorization: Bearer <removed>' -d '{"id": "save", "session_id": "604366", "domain": "cdr"}'
HTTP 200
{"configurations": {"active_dataframe_domain": "bank", "active_dataframe_rows": 400, "active_domain": "cdr",
  "active_rule": ["call data records"], "active_storage_database": "cdrdb", "active_storage_tables": ["call_records", "sms_records"], …}, …}

$ curl -s -X GET 'http://127.0.0.1:8000/session/604366/status' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"source_sessions": [{"id": "1_604366", "window": 1, "domain": "cdr", "dataframe_ready": true,
  "dataframe": {"dataframe_id": "6501a44a-…", "domain": "bank", "num_rows": 400, …}, "tool_connected": true, …}], …}}
```
While a run is going, a disconnect is refused:
```
$ curl -s -X POST 'http://127.0.0.1:8000/disconnect_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": "1_584201"}'
HTTP 409
{"code": "run_in_progress", "detail": "Stop the analysis before disconnecting its source.", "message": "conflict", "status": "error", "success": false}
```
With no run going, the disconnect drops the dataframe:
```
$ curl -s -X POST 'http://127.0.0.1:8000/disconnect_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": "1_604366"}'
HTTP 200
{"cleanup_id": "b11a26b2-…", "message": "Disconnected!", "status": "success", "success": true, "code": "disconnected"}

$ curl -s -X GET 'http://127.0.0.1:8000/session/604366/status' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"source_sessions": [{"id": "1_604366", "dataframe": null, "dataframe_ready": false, "domain": "bank", …}], …}}
```
The `search` after a switch was **not** proved live, because a search reads the real storage and could return real records.

**Tests** (all passed):
- `test_session_config_cache.py::test_domain_switch_in_database_is_seen_by_long_lived_process`
- `test_session_config_partial_save.py::test_window_row_cannot_override_session_domain`
- `test_clickhouse_source.py::test_clickhouse_connection_belongs_to_the_session_not_a_window`
- `test_b54_sessions.py::test_disconnect_cleans_the_graph_and_keeps_the_window`
- `test_clickhouse_source.py::test_disconnect_clears_clickhouse`
- `test_round2_api.py::test_disconnecting_under_a_run_is_refused` (skipped, needs a test database; the live proof above covers it)

**Live:** yes.

## S-3. The answer to a domain switch

**Answer: built.** A successful switch always answers 200 with the configuration read again after the save.
- The configuration is in both `results.configuration` and `configurations`.
- Its `domain` and `active_domain` are the new domain. **The frontend can rely on `active_domain`.**
- **A switch is never refused with 200.** The only 200 + `"failed!"` answer on `/configuration` is "Invalid rule file." from a rule upload.

**Refusals:**

| Case | Answer |
|---|---|
| Unknown domain | **400 `{message:"validation_error", code:"unknown_domain", invalid_fields:["domain"], domain, detail:"No such domain."}`**. Built 2026-12-27 (`abe93e0`); before, an unknown domain was not refused (see Release notes, L-2). |
| Domain not granted | 403 `{message:"forbidden", detail:"domain_not_granted", domain, allowed_domains}`, code `domain_not_granted`. **Only while `LINKX_DC_DOMAIN_ACCESS` is on (it is off by default);** while off, the switch is allowed and audited. `users:manage` holders are never limited. |
| Deactivated domain | 409 `domain_inactive` |
| No `config:write` | 403 `forbidden`, `permission:"config:write"` |
| Another account's session | 403 |

**Where:**
- the answer: `main.py:874-882` (`_configuration_success`), `3254-3255`, `3289`
- domain access: `main.py:2531-2565`
- inactive domain: `main.py:1964-1973`
- unknown domain: `main.py` `configuration()` @`abe93e0`

**Proof:** a successful switch (analyst), then an unknown domain:
```
$ curl -s -X POST 'http://127.0.0.1:8000/configuration' -H 'Authorization: Bearer <removed>' -d '{"id": "save", "session_id": "604366", "domain": "cdr"}'
HTTP 200
{"configurations": {…, "active_domain": "cdr", …}, …}

$ curl -s -X POST 'http://127.0.0.1:8000/configuration' -H 'Authorization: Bearer <removed>' -d '{"id": "save", "session_id": "604366", "domain": "proof_no_such_domain"}'
HTTP 400
{"code": "unknown_domain", "detail": "No such domain.", "domain": "proof_no_such_domain", "invalid_fields": ["domain"], "message": "validation_error", "success": false}
```
The "domain not granted" refusal was not proved live, because domain access is not enforced on the live Service (`LINKX_DC_DOMAIN_ACCESS` off).

**Tests** (all passed):
- `test_round3.py::test_an_analyst_switches_domain_and_a_viewer_does_not`
- `test_domain_access.py::test_session_configuration_domain_switch_is_checked`
- `test_domain_access.py::test_session_save_with_a_nested_domain_switch_is_checked`
- `test_endpoint_policy.py::test_enforced_lock_allows_an_analyst_switch_to_a_domain_without_stored_settings`
- `test_endpoint_policy.py::test_a_switch_takes_no_address_the_analyst_sent`
- `test_endpoint_policy.py::test_a_switch_to_an_unknown_domain_is_refused`

**Live:** yes (the unknown-domain refusal since `abe93e0`, 2026-12-27).

## S-4. A batch run whose dataframe was made under another domain

**Answer: built, and unchanged since 2026-11-25.**
- A batch `stream` is refused with **409 `configuration_changed`**, carrying `dataframe_domain` and `domain`, when the dataframe was made under another domain.
- A changed column mapping gives the same 409 with `changed:["column_mapping"]`.
- An alias of the same domain (bank / banking) is not a change.
- **Live (real-time) runs:** the check is skipped, because a live run reads the source, not a dataframe.
- **A domain switch keeps every dataframe, batch or live.** A batch dataframe is then refused when the run starts; a live one is not checked.
- Since `b00b8cc` the check reads the stored settings, so it also holds for a run started at once after a switch (see Release notes, L-5).

**Where:** `main.py:4771-4783` (the check; @`b00b8cc` it reads `_fresh_session_config`), `main.py:4492-4500` (`_stream_is_live`).

**Proof:** window `1_604366`, dataframe made under `bank`, run started right after the switch to `cdr`:
```
$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "stream", "session_id": "1_604366", "value": {"tool": "neo4j", "action": "Link Analysis", "source_mode": "batch", "use_dataframe": true}}'
HTTP 409
{"changed": ["domain"], "code": "configuration_changed", "dataframe_domain": "bank",
 "detail": "The dataframe was made under another domain. Create it again, or switch back.", "domain": "cdr", "message": "conflict", "success": false}
```

**Tests** (all passed):
- `test_round2_api.py::test_a_dataframe_of_another_domain_is_refused` (4 cases)
- `test_round2_api.py::test_a_realtime_run_has_no_dataframe_to_compare`
- `test_b74_b77_source_window.py::test_a_run_at_once_after_a_switch_is_checked_against_the_stored_domain`

**Live:** yes.

## S-5. Upload limits

**Answer: partly the same as the frontend's.**

| Limit | Service | Refusal |
|---|---|---|
| Files per request | **25** | 400 `{code:"invalid_field", detail:"too_many_files", field:"file", invalid_fields:["file"]}` |
| Size per file | **no limit of its own** (only the total applies) | |
| Total size | **50 MB** (fixed in code) | 400 `code:"invalid_field"`, `detail:"upload_size_limit_exceeded_50mb"` |
| Request body | 100 MB (`LINKX_MAX_UPLOAD_BYTES`) | 413 `{message:"payload_too_large", code:"payload_too_large"}`. nginx also has `client_max_body_size 100m`; **nginx's own 413 is an HTML page, not JSON.** |
| File types | `csv`, `json`, `parquet`, `xlsx` | 400 `code:"invalid_field"`, `detail:"unsupported_file_type:.<ext>"` |
| No file part | | 400 `code:"file_required"` |
| Bad name | | 400 `invalid_field`, `detail` one of `missing_file_extension`, `unsafe_filename`, `empty_filename` |
| Quick run | 1 file, 5 MB, 20,000 rows | 400 `code:"quick_limit"` |

**Where:** `main.py:4444-4483`, `security/payload_validation.py:91-125`.

**Proof:**
```
$ curl -s -X POST 'http://127.0.0.1:8000/upload_batch_files' -H 'Authorization: Bearer <removed>' -F file=@d0.csv … -F file=@d25.csv -F session_id=1_604366
HTTP 400
{"code": "invalid_field", "detail": "too_many_files", "field": "file", "invalid_fields": ["file"], "message": "validation_error", "success": false}

$ curl -s -X POST 'http://127.0.0.1:8000/upload_batch_files' -H 'Authorization: Bearer <removed>' -F file=@notes.txt -F session_id=1_604366
HTTP 400
{"code": "invalid_field", "detail": "unsupported_file_type:.txt", "field": "file", "invalid_fields": ["file"], "message": "validation_error", "success": false}

$ curl -s -X POST 'http://127.0.0.1:8000/upload_batch_files' -H 'Authorization: Bearer <removed>' -F file=@demo.csv -F session_id=1_604366
HTTP 200
{"message": "success", "results": {"files": [{"original_name": "demo.csv", "saved_name": "1_604366_demo.csv", "path": "…"}], "session_id": "1_604366"}, "success": true, "code": "ok"}
```
The 50 MB total was not proved live: it would mean sending 50 MB of invented data to the live Service.

**Tests:** none for these limits. `test_file_pipeline_smoke.py` is one of the 8 failures that predate this work. The live proof covers 25 files and the type check.

**Live:** yes.

**Frontend:** 25 files and 50 MB in total match. "50 MB each" is not a separate Service limit. Take only the four types above.

## S-6. A finished run's graph after its window closes

**Answer: built, with limits.**
- The worker saves a finished run's graph to `run_graphs/<task_id>.json.gz` and **keeps it 24 hours**. It sets `graph_saved` and `graph_expires_at` on the task.
- The file belongs to no session, so closing the window does not remove it. The hourly sweep of expired artifacts does.
- **Which runs keep a graph:** batch runs that end normally, and real-time runs that end on their time limit with at least one row.
- **A stopped run keeps none.** Closing a window while its run is going stops the run first (B-74), so that run keeps no graph.
- **Opening it:** `POST /get_graph {"id":"relationship","task_id":…}` needs **`graph:read` only. `evidence:create` is not needed.**
  - Who may open it: the task's owner, `tasks:read_all`, or the current assignee of a parent alert.
  - Refusals: 404 `not_found` (not yours), 409 `task_running`, 404 `graph_not_kept`, 410 `graph_expired`.
  - Success: `results` with nodes, edges, task_id, settings_used, source_id, meta, total_nodes, total_edges, complete, truncated_by, expires_at.

**Where:**
- keeping the graph: worker `batch_manager/utils/run_graph.py:12` (`KEEP_HOURS = 24`), worker `analyzing/analyzer.py:1520-1526`, `1654-1655`
- opening it: `main.py:5040-5041`, `4943-4955`; `run_graphs.py:11-27`
- who may see a task: `api/tasks_api.py:26-32`

**Proof:**
1. The run on window `2_604366` finished, and the task shows when its graph expires.
2. The window was closed.
3. The demo account was made a **viewer** (no `evidence:create`, no `analysis:run`).
4. It opened the graph by `task_id`.
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/13c54664af4e4e3a9d11a5289acc0bba' -H 'Authorization: Bearer <removed>'
HTTP 200
{"task": {"status": "completed", "ended_reason": "finished", "graph_saved": true, "graph_expires_at": "2026-12-28T15:53:03.551220+00:00",
  "ended_at": "2026-12-27T15:53:04.503269+00:00", "verdict": "suspicious", "flags": {"FUND_FLOW": 652}, "rows_done": 400, "rows_total": 400, …}}

$ curl -s -X POST 'http://127.0.0.1:8000/close_source_window' -H 'Authorization: Bearer <removed>' -d '{"id": "close_source_window", "session_id": "604366", "window_id": "2"}'
HTTP 202
{"cleanup_id": "9c035ab5-…", "message": "cleanup_queued", "run_stopped": false, "session_id": "2_604366", "status": "success", "task_id": null, "success": true, "code": "cleanup_queued"}

$ curl -s -X PATCH 'http://127.0.0.1:8000/auth/admin/users/20' -H 'Authorization: Bearer <removed>' -d '{"roles": ["viewer"]}'
HTTP 200
{"result": {"permissions": ["config:read", "graph:read", "reports:read_evidence", "reports:read_system", "session:read"], "roles": ["viewer"], …}, …}

$ curl -s -X POST 'http://127.0.0.1:8000/get_graph' -H 'Authorization: Bearer <removed>' -d '{"id": "relationship", "task_id": "13c54664af4e4e3a9d11a5289acc0bba"}'
HTTP 200
{"code": "ok", "message": "success", "results": {"complete": true, "edges": [{"label": "FUND_FLOW", "run_id": "13c54664af4e4e3a9d11a5289acc0bba",
  "session_id": "2_604366", "reason": "beneficiary later acts as sender", …}, …], …}}
```

**Tests** (passed):
- `test_round2_api.py::test_a_finished_runs_graph_opens_without_its_session`
- `test_round2_api.py::test_evidence_uses_the_kept_graph`
- `test_session_connection_fixes.py::test_close_source_window_refuses_another_users_session`

**Live:** yes.

## S-7. Smaller points

**Answer:**
- **"Result out of bound!": not a Service message.** The Service never sends this text; it appears only in a code comment. It is probably the frontend's own wording.
  - What the Service sends when Elastic finds 100,000 matches or more: search answers 200 with one result `{type:"hive", size:<count>, has_more:1, message:"<n>+ results found; use Hive fetch"}` and no code.
  - A search too broad for Elastic gives the same shape with "Elastic fuzzy search was too broad; use Hive fetch".
  - Elastic 401/403 gives `error:"elastic_auth_failed"`.
  - **A `code` for these: not built.** Read `has_more:1` with `type:"hive"`.
- **ClickHouse row limit: built.** `LIMIT` = the request's `limit`, else the session's `dataframes_limit`, else `LINKX_CLICKHOUSE_MAX_ROWS`.
  - Both defaults are **1,000,000**, the same with or without dates.
  - It is set per domain configuration (`dataframes_limit`) or in the Service's `.env`.
  - **Reaching it is not reported in the answer** (S-8).
- **Broker messages: not built. No route lists them.** `/connect_to_source` with a topic reads a sample and answers only its shape (`columns`, `num_columns`, `num_rows`, `broker_url`, `topic`), with no rows.

**Where:**
- the comment: `batch_manager/batch_data_manager.py:765`
- the Hive answer: worker `utils/elastic_utils.py:204-220`
- the ClickHouse limit: `batch_manager/utils/clickhouse_utils.py:409-416`, `config_defaults.py:590`
- the broker sample: `main.py:594-616`, `3864-3870`

**Proof:** none live. A storage search or a broker connection would read real data. The answers above are read from the code.

**Tests:** `test_clickhouse_source.py` (limit and query shape, passed).

**Live:** yes.

## S-8. Large dataframes fail or come out short

**Answer: partly.**

**Queued or direct: always queued.** `create_DF` answers **202** while `LINKX_ASYNC_WORKER_JOBS` is on, which is the default on the live Service, for every input.
- So the web server's 60-second limit does not apply, as the frontend saw.
- Checks that fail before queuing answer 400 at once: `source_not_connected`, `empty_selection`, `invalid_date`, `quick_limit`, `invalid_field`.

**Times for 1, 5 and 20 million rows: not measured.** The Service has no benchmark for them. A dataframe job is stopped after **3600 s** and fails with `{"error":"job timed out","timeout_seconds":3600}`.

**Row caps: partly, and the answer never says one applied.**

| Input | Cap |
|---|---|
| ClickHouse, Hive, Elastic scroll | `dataframes_limit` (1,000,000) |
| Kafka batch topic | 200 messages and 1,000 rows |
| Kafka real-time | 1 message per read |
| Quick run | 20,000 rows (refused, not cut) |
| HDFS files, uploads | no cap |

- There is no memory guard. `dataframe_pandas_max_rows` (250,000) only switches from pandas to Spark.
- The result has `num_rows`, `columns`, `source_manifest`, `loaded_dataframes`, `timings`, `missing_fields`. **There is no `truncated`, `row_limit` or `source_rows`.**
- A short dataframe from ClickHouse, Hive or Elastic most likely hit the 1,000,000 limit, or the 3600 s timeout.

**Your proposals:**
- **1 and 6** (say when rows are cut; refuse early with `dataframe_too_large`): **agreed, not built.** They need a new B-n if the owner wants them.
- **2** (progress on the job): **not built**; `/jobs/<id>` has events but no row count or phase.
- **3, 4 and 5** (frontend pacing, "busy is not failed", cancel what is given up): **agreed.**
- **7** (no web-server change): agreed.

**`/jobs/<id>`** needs `session:read` and access to the session.
- It is a light read of two tables, not slowed by the dataframe job, which runs on node-21.
- It fails only if the API or Postgres is down.
- It sends no `Retry-After`.

**Cancel** (`POST /jobs/<id>/cancel`):

| Job | Answer |
|---|---|
| A waiting `search`, `dataframe` or `graph` job | 200 `cancelled` |
| A running one | 202 `cancel_requested` |
| Already finished | 200 with its final status |
| **An analysis** | **409 `use_end_session`**. The 409s in your logs mean this: stop analyses with `end_session` (B-75). **409 does not mean "already finished".** |
| Not found / another account's | 404 `not_found` / 403 `session_not_owned` |

- Cancel stops the job and frees its memory. The worker stops the child process (SIGTERM, then kill after 5 s) and marks the job `cancelled`.
- Partial chunk folders stay until the window disconnects or closes, or a sweep runs.
- A Spark job already handed to the cluster is not stopped by name.

**Where:**
- queuing: `main.py:319-343`
- the job read: `main.py:1040-1062`
- cancel: `main.py:1065-1088`
- the worker's timeout and stop: worker `linkx_worker/runner.py:104-110`, `291-298`, `350-353`, `420-422`

**Proof:** a 400-row dataframe, queued, then the job when it ended:
```
$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "create_DF", "session_id": "1_604366", "kind": "files", "type": "array", "value": ["demo.csv"]}'
HTTP 202   (496 ms)
{"job_id": "6501a44a-f557-47dc-8b82-9453e0d119ac", "queued": true, "status": "queued", "code": "queued", "success": true,
 "results": {"accepted": true, "action": "create_DF", "job_id": "6501a44a-…", "poll_url": "/jobs/6501a44a-f557-47dc-8b82-9453e0d119ac", "queue": "dataframe", "status": "queued"}, …}

$ curl -s -X GET 'http://127.0.0.1:8000/jobs/6501a44a-f557-47dc-8b82-9453e0d119ac' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"attempts": 1, "error_message": null, "finished_at": "2026-12-27T15:52:18.809501+00:00", "events": [
   {"event_type": "job_succeeded", "payload": {"result": {"results": {"num_rows": 400, "num_columns": 4,
      "timings": {"load_s": 0.5, "align_s": 0.02, "merge_save_s": 0.4, "register_s": 0.13, "response_s": 1.35}, …}}}},
   {"event_type": "job_progress", "message": "Finished execution ok=True"},
   {"event_type": "job_progress", "message": "Running create_DF on worker"},
   {"event_type": "job_started", "message": "Job claimed by linkx-worker-1"}], …}}
```
Large inputs (1, 5 and 20 million rows) were not run on the live Service: invented data of that size would load the shared Service for everyone.

**Tests:**
- passed: `test_source_contract.py::test_cancel` (3 cases), `::test_cancel_refusals`, `::test_create_df_refused_before_queueing`, `test_manual_tasks.py::test_job_status_carries_the_task_flags_and_verdict`
- skipped (needs a test database): `::test_cancel_job_sql`

**Live:** yes.

## S-9. Tasks: statuses, kept graphs and the task list

**Answer: built.**
- **Statuses:** `queued`, `running`, `completed`, `terminated`, `failed`, and **no others**.
  - **"lost" is not a status.** A queued or running task whose job record is gone becomes `status:"failed"`, `ended_reason:"job_lost"`, `verdict:"undetermined"`. It is not going on.
  - "lost" appears only as a count in `/api/v1/tasks/summary`.
  - **If the frontend shows an unknown status as Completed, that is wrong:** show it as unknown.
- **Lifecycle:** `active | expiring | expired | archived`. **The value is `expiring`, not `expires_soon`.**
  - `active` lasts 24 h from the last activity; a queued or running task is always active.
  - `expiring` is the last hour of that.
  - `archived` comes 180 days after the last activity.
- **`ended_reason`:** `finished`, `error`, `user`, `browser_disconnected`, `session_closed`, `signed_out`, `account_deactivated`, `time_limit`, `cancelled`, `quick_limit`, `job_lost`.
- **`has_graph` on a saved evidence:** built. `POST /api/v1/reports/evidence` (needs `evidence:create`) answers `{evidence, created}` with 201 or 200. The record always carries `has_graph` and `graph_archived`.
- **A kept graph after reload or sign-out:** yes, for 24 h by `task_id`, for the runs listed in S-6. The frontend may stop warning, except for stopped runs and live runs that did not reach their time limit.
- **`GET /api/v1/tasks`:**
  - `limit` 1-200 (default 50) and `offset`; the answer is `{data, count}`, and `count` is always sent.
  - The order is newest first and stable: `started_at DESC, task_id DESC`.
  - A page past the end keeps the real `count` (fixed 2026-12-27, C-4). "Load older tasks" can rely on both.
- **`POST /api/v1/tasks/<id>/reconfirm`:**
  - 200 `{task}`, now `active`, with `expires_at` = now + 24 h and `archived_at` cleared.
  - A task that is not expiring, expired or archived: 200 `{task}`, unchanged.
  - Not yours: 404 `{message:"not_found", code:"not_found"}`.
  - A parent-alert task for someone who is not the assignee: 409 `not_assignee`.
- **`task_updated` events:** every 3 s, changed tasks are sent as `{task}` **to the owner only** (not to supervisors). Expiring, expired, archived and the lost-job reconciliation all count as changes. A supervisor's view still needs a read.

**Where:**
- statuses and lost jobs: `manual_tasks.py:25`, `473-486`
- lifecycle: `manual_tasks.py:138-152`
- events: `manual_tasks.py:490-539`
- evidence: `api/report_records.py:107-108`
- the list and reconfirm: `api/tasks_api.py:63-84`, `97-114`

**Proof:**
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/13c54664af4e4e3a9d11a5289acc0bba' -H 'Authorization: Bearer <removed>'
HTTP 200
{"task": {"task_id": "13c54664af4e4e3a9d11a5289acc0bba", "status": "completed", "lifecycle": "active", "ended_reason": "finished",
  "expires_at": "2026-12-28T15:53:04.503269+00:00", "graph_saved": true, "graph_expires_at": "2026-12-28T15:53:03.551220+00:00",
  "log_file": "logfile_2_604366_[2026-12-27_15-52-34].log", "mode": "batch", "origin": "analyst", "quick": false,
  "source_session_id": "2_604366", "verdict": "suspicious", …}}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks?limit=5&offset=100000' -H 'Authorization: Bearer <removed>'
HTTP 200
{"count": 3, "data": []}
```
The demo account had 3 visible tasks.

**Tests** (passed): `test_manual_tasks.py::test_reconfirm_expired`, `::test_reconfirm_active_is_a_no_op`, `::test_emit_goes_to_the_owner_only`, `test_fixes_2026_12_27.py` (list_tasks), `test_analyst_evidence.py` (some skipped, need a test database).

**Live:** yes.

## S-10. Reports: lists, evidence versions and My graphs

**Answer:** each item is marked as built, not built or partly.

**Report lists**
1. **Status values: partly.**
   - Stored values: parent alerts `NEW`, then `FLAGGED`, `RESOLVED` or `INVESTIGATING` after feedback; xVigilance `FLAGGED` or `NEW`; evidence `FLAGGED`, `RESOLVED` or `INVESTIGATING`.
   - The filter groups `success|completed|succeeded` and `error|failed` (case ignored) and matches any other value exactly. **No report is stored as success or failed, so `status=success` and `status=error` always return nothing.** Send stored values, for example `status=flagged`.
   - A **Flagged** option is right. "open" and "reviewed" do not exist.
2. **Fatal band: as stored only.** `score_band` matches only the stored band (`Critical`, `High`, `Medium`, `Low`); it is never worked out from the score, and nothing stores "fatal".
   - `min_fraud_score` reads the first of `fraud_score`, `fraudScore`, `score`; a record with no score is left out.
   - So a "fatal" band with no score matches `score_band=fatal` only, and a record without `score_band` does not match `score_band=high`.
3. **`q`: built.** It matches the record id, `external_reference_id` and the whole payload JSON (key names too). `%` and `_` are taken literally. Fields merged from the alert table are not searched.
4. **Dates: built.** `start_date` is included and `end_date` excluded, both on `created_at`; the default sort is `created_at`.
   - **A plain day `end_date=2026-12-24` leaves out all of the 24th.** To include a day, send the next day.
   - A start at or after the end: 400 `invalid_date`.
5. **Score sort:** `network_centrality_score` does not count as a score. Unscored records go last in both orders.
6. **`requester_type=service`** includes evidence without a `requester_type`.
7. **403 per tab:**
   - `/parent` needs `reports:read`.
   - `/xvigilance` needs `reports:read` or `reports:read_system`.
   - `/evidence` needs `reports:read` or `reports:read_evidence`.
   - `graph:create` alone gets 403 on all three.
   - `reports:read_evidence` returns every evidence row, analyst rows included.
8. **`count`** is the total after search and filters. A page past the end still gives the total.
9. **Alert paging: built.** `/api/v1/reports/parent` takes limit (1-200), offset, q, sort, order, the dates, status, score_band, min_fraud_score, requester and assignee. `updated_since` is not built.

**Evidence and versions**
1. **`has_graph`** is on every record of all three lists. The probe can go.
2. **`has_graph` vs `graph_archived`:** `has_graph` is true only when the original (version 0) has nodes. `graph_archived` = not `has_graph` and the original was archived. They are never both true.
   - Versions 1 and up stay readable when the original is archived. Only version 0 (or a revert to it) answers 410 `graph_archived`.
3. **`GET …/evidence/<id>/versions`:**
   - `reports:read_evidence` without `evidence:edit` gets **200**.
   - Without either: 403 `{message:"forbidden", code:"forbidden", permission:"reports:read"}`.
   - Unknown id: 404 `not_found`.
4. **Kinds:** `original`, `modified`, `reverted` only (a database check). `analyst` is not a kind.
5. **`POST …/versions`** answers **200, not 201**, unwrapped: `{version, kind, saved_by, saved_at}`.
   - It needs a user, `evidence:edit` **and `reports:read`**; `reports:read_evidence` is not enough.
   - On 400 `invalid_graph`, read `code`.
6. **`get_graph` without `version`** returns the current version **only when `id` is `"evidence"`**; with any other id it returns the original.
   - A version above 0 carries `version` and `kind`, so a revert opens as Reverted.
   - Version 0 carries `version:0` and no `kind`.
7. **xVigilance `settings_used`: not built** (not stored, so null).
8. **B-64 `record_id`:** free text, 1 to 128 characters, never looked up. The Service suggests the report id or trace id, so the record can be found again.
9. **429:** `{message:"rate_limited", code:"rate_limited", retry_after}` and a `Retry-After` header. The limit is 10 saves a minute, counted per process.

**My graphs**
1. **403** without `graph:create`: `{message:"forbidden", code:"forbidden", permission:"graph:create"}`. `graph:create` is the only permission checked, for list, read, rename and delete.
2. **Limits:**
   - `graph_limit` is **409**.
   - `storage_limit` is **413** with `limit` and `detail`.
   - A body over 16 MB: 413 `{message:"payload_too_large", limit:"json", max_bytes}`.
   - Too many nodes or edges: 413 `graph_too_large`.
3. **`usage` and `limits`** are always in the list answer. The limits are the same for every account; the usage is per account.
4. **`current_version`** is the newest version number. Only the newest 20 versions are kept, so "all n versions" is wrong after 20 saves. Read the version list.
5. **Scope:** by account only. My graphs has no domain, so there is no need to reload on a switch. The report lists are not filtered by the active domain either.
6. **Saves:** 10 a minute per account, 429 `rate_limited` with `retry_after`.
7. A service account gets 403 `users_only`. The shared auto-login account is a user, so all its visitors share one list.
8. **A 403 never means a dead token.** A dead token is always 401 with `token_*`.
9. **A missing route answers Flask's HTML 404.** A graph that is missing or is another account's answers JSON `{code:"not_found"}`. Tell them apart by the JSON `code`.
10. **PATCH rename:** control characters are removed and whitespace collapsed; 1-120 characters, else 400 `invalid_field` with `field:"name"`. `updated_at` is set to now.

**Where:**
- lists: `api/reports_api.py:99-182`, `batch_manager/utils/reports_utils.py:31-112` (status groups `45-53`)
- evidence: `api/report_records.py`
- My graphs: `api/saved_graphs_api.py`, `saved_graphs.py`

**Proof:**
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/reports/evidence?status=success&limit=2' -H 'Authorization: Bearer <removed>'
HTTP 200
{"count": 0, "data": [], "limit": 2, "offset": 0, "order": "desc", "sort": "created_at", "time_zone": "Africa/Addis_Ababa"}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/graphs/mine?limit=1' -H 'Authorization: Bearer <removed>'
HTTP 200
{"count": 0, "data": [], "limit": 1, "offset": 0, "order": "desc", "sort": "updated_at",
 "limits": {"bytes": 16777216, "edges": 50000, "graphs": 200, "nodes": 20000, "stored_bytes": 536870912, "versions_kept": 20},
 "usage": {"graphs": 0, "stored_bytes": 0}}
```
The demo account had no evidence and no saved graphs, so the version answers were not proved live.

**Tests** (passed):
- `test_b63_b64.py` (dates, search, page past the end, score order)
- `test_report_records.py::test_graph_archived`
- `test_b53.py::test_saving_needs_its_permission` and others (some skipped, need a test database)
- `test_b67_my_graphs.py` (all)

**Live:** yes. My graphs has been live since 2026-12-03.

## S-11. Table and Chart exports

**Answer: built.**
- **Kinds:** `evidence_report_pdf`, `reports_list_pdf`, `table_csv`, `table_pdf`, `graph_file`, `snap`, `copy_json`, `log`.
  - `table_csv` for a clipboard copy is agreed; the Service needs no separate kind.
  - A page count in `rows` for `snap` is accepted (0 to 100,000,000).
  - A chart print is not told apart from a graph snap. If that matters, ask for a new kind; it is a one-line change.
- **Fields:** only `kind` (required), `rows`, `record_id`, `session_id` and `client_id`. Any other field: 400 `invalid_field`.
  - A user is needed (403 `users_only`); no permission is checked.
  - It is stored as one `export.recorded` security event: target id = `record_id`, metadata `{kind, client_id, rows}`, plus the IP and User-Agent.
  - Answer: 201 `{id, recorded_at}`, or 503 `not_recorded`.
- **Response time:** one database insert in the request, with no queue. Usually a few milliseconds, but not promised. The 600 ms wait is fine; do not block on it.
- **`graph.view.charts` in a saved version:**
  - Size is checked only on the whole request (16 MB).
  - `view` is limited to 8 levels of nesting (400 `invalid_graph`, "view: nested more than 8 levels").
  - The keys `__proto__`, `constructor` and `prototype` are refused.
  - There is no limit on key count or string length.
- **STR feedback charts are refused, never trimmed.**
  - More than 20: 400 `validation_error`, `detail:"charts: a list of at most 20 charts"`.
  - An image over 3 MB: **413 `image_too_large`, `detail:"charts[<i>].image: larger than 3 MB"`**; the index names the chart.
  - The body over 10 MB: 413 `payload_too_large`.

**Where:** `api/audit_exports_api.py:14-80`, `saved_graphs.py` (view check), `parent_feedback.py:34-41`.

**Proof:**
```
$ curl -s -X POST 'http://127.0.0.1:8000/api/v1/audit/exports' -H 'Authorization: Bearer <removed>' -d '{"kind": "table_csv", "rows": 12, "record_id": "PROOF-DEMO-1"}'
HTTP 201   (360 ms)
{"id": "f48ed0c3-cd93-4356-b2d9-c65ef0fd71d8", "recorded_at": "2026-12-27T15:53:35+00:00"}
```
The chart limits were not proved live: they would need an STR alert from the parent.

**Tests** (passed): `test_b63_b64.py::test_an_export_is_recorded_against_the_account` and the rest of that file, `test_parent_feedback.py::test_big_image_is_413`.

**Live:** yes.

## S-12. STR alerts: events, feedback delivery and limits

**Answer:** each item is marked.

**Screens**
1. **Limits: refused, not trimmed.** 4,000-character comments, 200 findings of 1,000 characters, 20 tables of 2,000 rows, 20 charts, 3 MB per JPEG or PNG image.
   - Over a count: 400 `validation_error` with `detail` "field: rule".
   - An image over 3 MB: 413 `image_too_large`.
   - Silent changes: column names cut to 200 characters, empty findings dropped.
   - `graph: {image: null}` is accepted. **Telling the parent a picture was left out: not built.**
2. **Held feedback: built.** 202 `{message:"held", code:"external_access_off", outcome:"held"}`.
   - The alert shows `feedback_failed` with a note.
   - `parent_alert_updated` is sent on each retry (about every minute while access is off) and again when it is sent.
3. **The feedback PDF's export kind:** `evidence_report_pdf` is acceptable; a separate kind can be added on request.
4. **Older alerts: built.** `/api/v1/reports/parent` pages and searches like the other lists (S-10, item 9).
5. **Permissions: built.**
   - `…/analysis` checks `analysis:run`; `…/feedback` checks `alerts:feedback`.
   - A missing one: 403 `{message:"forbidden", code:"forbidden", permission}`.
   - A non-assignee gets 403 `not_assignee` on analysis and 409 `reassigned` on feedback.
6. **A supervisor's drafts:** the Service allows analysis by the assignee or `alerts:read_all`. Where drafts live is a frontend matter; the Service holds none.
7. **Reopening an alert's session graph: not built for users.** The finished run's graph opens by `task_id` while it is kept (S-6).
8. **History: not built.** The table `parent_alert_events` exists, but no route returns it.

**Runtime and routes**
1. **Socket events go to the current assignee only.** On a reassignment both the old and new assignee are told. **A supervisor who started a run is not told: not built.**
2. **Catch-up:** there is no `updated_since`, and events are not replayed. Re-reading the list on reconnect is the right catch-up.
3. **Task and alert:** the task's `external_reference_id` **is the `alert_id`**, and `parameters.alert_id` is set. The alert record carries `task_id` and `session_id`. `GET /api/v1/parent/alerts/<id>` is for the parent's service account only.
4. **Codes:** the alert routes' own refusals carry codes, for example 404 `alert_not_found`.
   - 403, 413 (`{message:"payload_too_large", limit:"json", max_bytes}`), 503 and 500 get their `code` from the Service's refusal hook: `forbidden`, `payload_too_large`, `database_error`, `internal_server_error`.
   - A proxy's 413 is HTML.
5. **429:** `…/analysis` answers 429 `session_limit` or `too_many_analyses`. **`…/feedback` has no 429.**
6. **Idempotency: a flaw, still open.** A resend after a failure reuses the same `feedback_id` (the delivery id), so the parent may drop corrected feedback as a duplicate. The new body is stored and sent, but under the old id. This waits for the parent team (see Release notes, Still open).
7. **Held (B-61):** 202 as in item 2. After access returns, `parent_alert_updated` with the sent state.
8. **Retries:** after 1, 2, 5, 15, 30 and 60 minutes, 7 attempts in all. Success sends `parent_alert_updated`. A manual send during a retry gets 409 `delivery_in_progress`.
9. **Limits:** unchanged, as in Screens item 1.
10. **Withdrawn alerts: not built.** A reassigned alert leaves the old assignee's list, and both people are told.
11. **Domain:** alert runs always use the `bank` domain settings (`ALERT_DOMAIN`). A domain switch changes nothing for alerts.
12. **`alert_too_large`:** **413** with `limit` (`LINKX_ALERT_MAX_RECORDS`, 50,000). The analyst should escalate to a supervisor or technical support; a narrower window must come from the case system.
13. **`intake_not_complete`:** 409. The detail gives the counts only when the parent has called complete.

**Added after the fixes (B-74..B-77 section of the request):**
- `alert_too_large` is **413** (not 422).
- The task carries `alert_id` in `parameters.alert_id`, and its `external_reference_id` is the `alert_id`.
- The alert gives the run's `session_id` while held.
- Re-reading the list is the right catch-up; events are not replayed.

**Where:** `parent_feedback.py:34-41` (limits), `api/parent_alerts_api.py` (routes, retries, events), `manual_tasks.py` (task ↔ alert).

**Proof:** none live. Every alert route needs a real STR alert from the parent system, and this run used invented data only.

**Tests** (passed, some skipped where they need a test database): `test_parent_feedback.py` (limits, held, retries, `test_big_image_is_413`), `test_parent_alerts_api.py`, `test_parent_alert_analysis_api.py` (assignee, codes).

**Live:** yes.

## S-13. Libraries: rules

**Answer:**
1. **Template path: built.** `GET /api/v1/rules/template` and `GET /api/rules/template` are the same route. It needs `config:read` and answers a **ZIP** (`application/zip`, `Linkx_Rules_Template.zip`). The bare `/api/rules` also answers the template; the rule list is at `/api/v1/rules/catalog`.
2. **Upload alone: built.** `id`, `session_id`, the file and `rule_name` are enough.
   - The upload saves the rule and returns; **other form fields are not saved.**
   - Up to 5 files, `.json` or `.lxac`; only the first rule file is used.
   - It needs `config:write` and `users:manage`.
3. **A blank `rule_name`:** the name comes from the file's own `rule_name`, then from the file name.
   - The form field is limited to 255 characters; the file's `rule_name` has no limit.
   - Since `98ac428`: a typed name is text, so `2024` stays a name, and `null`, `undefined` and an empty value count as blank (Release notes, C-7).
4. **Codes: partly.**
   - `rule_name_reserved` and `relationship_name_reserved` are live: 400 `{code, detail, invalid_fields, name, names}`.
   - Invalid JSON, schema errors, more than 50 rules, and bad identifiers or operators all answer 400 `{message:"failed!", error:"rule_upload_failed"}` with code `rule_upload_failed`. **No finer codes.**
   - Size: 50 MB in all (`upload_size_limit_exceeded_50mb`).
   - **Duplicate names are not refused;** an upload with the same name replaces the rule.
5. **Removing a built-in: not built.** It answers 200 `{message:"success!", results:"Rule '…' is a sovereign built-in…"}` with no code. `rule_builtin` can be added on request.
6. **`builtin_rules`: partly.** It is sent only when the stored configuration has it, and it is always the three built-ins, whatever the domain. Not reliable for every load.
7. **Removing the active rule:** allowed. The active rule becomes the first remaining rule, or none. A rule used by a running job is not checked.
8. **Scope:** the file belongs to the session folder and its windows. The name is also saved to the account's configuration, so other sessions list it without having the file. It is not domain-wide. It survives a restart, and goes when the session is cleaned.
9. **Audit: not built.**

**Where:** `api/rules_catalog_api.py:151-158` (template), `main.py:3037-3092` (upload), `main.py` `remove_rule`.

**Proof:**
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/rules/template' -H 'Authorization: Bearer <removed>'
HTTP 200
Content-Type: application/zip
Content-Disposition: attachment; filename=Linkx_Rules_Template.zip
(2410 characters of a file; not copied)
```
The same day's domain-switch answer (S-3, to `cdr`) carried `"builtin_rules": ["bank transactions", "call data records", "social media (tweeter)"]`, the same three as for `bank`.
Uploads and removals were not run live: they need an administrator, and they change rules that other people use.

**Tests** (passed): `test_template_lxac_dates.py::test_rule_template`, `test_round4_rules.py::test_an_upload_stays_in_its_session` and the reserved-name tests, `test_fixes_2026_12_27.py` (rule names).

**Live:** yes.

## S-14. Configuration: save, domains, profiles and the activity log

**Answer:** each item is marked.

**Window, System, Connections, Tools, Rules, External access**
1. **B-4 (a version on `/configuration` save): not built,** and not dated; the owner decides. Only the domain settings are versioned.
2. **B-10: built.** `load_default`, the domain switch and `/configuration/import/encrypted` all answer the full configuration, plus `credentials_cleared` when it applies.
3. **Connection fields: not validated.** Ports, URLs, endpoints, `elastic_scroll_limit` and tool ports are not checked. What exists:
   - the endpoint lock for non-admins (403 `endpoint_admin_only`);
   - entity lists (400 `invalid_field`);
   - columns (`required_field_removed`);
   - sensitive keys (403 `sensitive_keys`).
4. **Session policy:** the order is enforced on PATCH (warning ≤ lock ≤ sign-out), else 400 `idle_warning_ms_must_not_exceed_idle_lock_ms` or `max_idle_timeout_ms_must_be_greater_than_or_equal_to_idle_lock_ms`.
   - The warning may be 0 to 7 days, so **1,440 minutes is accepted.**
   - `editable_fields` lists all four fields for `config:write` and `[]` for everyone else.
5. **Export password:** **10 characters, not 12**, at least 5 different, no space at either end. Refusal: 400 `code:"password_policy"`.
   - Import: `wrong_password_or_damaged` (400, integrity).
   - Other import refusals carry a `detail` slug that becomes the code: `wrong_password`, `invalid_lxac_format`, `not_lxac_file`, `invalid_base64`, `password_required`, `file_required`.
   - **`invalid_password` and `tampered_file` do not exist.**
6. **Import permission: fixed 2026-12-27** (`98ac428`, Release notes S-1). The import used to check only `config:write`. It now also needs:
   - `users:manage` when the file changes credentials or the shared entity lists (403 `sensitive_keys`);
   - `users:manage` when it changes the rules (403 `forbidden`);
   - domain access and an active domain for a domain switch.

   Unchanged or masked (`"***"`) values do not count. Both paths merge; they do not replace.
7. **Classified entities:** a row without `key` is **accepted**; a row is any `{field: value}`. Refused with 400 `invalid_field`:
   - an empty row, or one that is not an object;
   - a field name over 128 characters, or an empty value or one over 512;
   - more than 500 rows, or more than 20 fields.
8. **External access GET with `config:write` only:** allowed. Changing it needs both permissions.

**Domains**
1. **Score lineage: not checked.** No ranges are checked; only that `base_scores` is an object and `node_thresholds` a list. There is no `keys` block yet.
2. **`version_id`: built.** It is honoured (409 `version_conflict` with `current`). The GET carries `version_id`, which is null before the first save.
3. **Every typology: not built.** The GET returns the saved lineage or the profile's default lineage only.
4. **Preset level or description: not built.** The presets are `baseline`, `balanced_production` and `high_signal`.
5. **`enforced: false`:** that section's feature switch (`LINKX_DC_COLUMNS` / `LINKX_DC_MAPPING`) is off. Values are saved and shown but not applied. An administrator cannot change this; it is set in the Service's environment.
6. **History rows:**
   - thresholds, lineage, columns and mapping keep the **full** `config`;
   - sensitivity keeps `{preset, threshold_version_id}`;
   - the before/after difference is only in the audit event `admin.domain_config.changed`.
7. **Reading other domains (B-45): not enforced.** `GET /domain-config`, `/rule-thresholds` and `/config/score-lineage` take `?domain=` with `config:read` for any domain. The history routes need `users:manage`.
8. **Domain columns:** `required_field_removed` is built for the session's own `fetch_columns` save. A mapping save that leaves a required field unmapped answers 200 with `warnings`.
9. **Mapping targets:** never checked against `canonical_fields`. Any column-shaped name, or null, is accepted.
10. **`domain_config_changed`** carries `{domain, section, version_id}`. **`updated_by` is not built.**

**Domain profiles and the Activity log**
1. **B-49: built.** All profile routes are live.
2. **`editable` types:** `text`, `name`, `names`, with `max_length`, `pattern`, `allowed_values` and `required`. `not_editable` is `["domain_id","relationships"]`.
3. **History rows:** `{version_id, domain, action (created|changed|activated|deactivated), changed:{field:[was,now]}, reason, updated_by, created_at, …}`.
4. **Dry run:** `changed:{field:[before, after]}`. A rule set change adds the warning `{code:"rule_set_changed", from, to, detail}`.
5. **`GET /rule-sets`:** `[{name, required_fields, canonical_fields, relationships, domains}]`.
6. **`domains_changed`** is sent on create, activate and deactivate, to every socket.
7. **Cleanup dry run: no preview.** `POST /admin/cleanup/session` answers **202 queued.** The result is in the cleanup run's `summary` afterwards (`artifacts{count,…}`, `filesystem{deleted,…}`); Neo4j gives no counts.
8. **`GET /admin/audit/cleanup`:**
   - `cleanup_type` is one of `session`, `session_tree`, `window`, `run`, `neo4j_session`, `artifacts_expired`, …;
   - `status` is one of `created`, `queued`, `running`, `retry`, `succeeded`, `failed`;
   - `limit` is 1-200;
   - there is no username, only `session.owner_user_id`.
9. **Reason: built.** Free text up to 255 characters. Since `98ac428` it stays in `summary.reason` and is in the audit event `admin.cleanup.request` (Release notes, C-5). The frontend may let the person type it.
10. **Cleanup refusals:** only a schema 400, a 403, and 500 `cleanup_enqueue_failed`. There is no check for an unknown session or one in use.

**Where:**
- session policy: `auth/routes.py:364-405`
- domain profiles: `main.py:1988-2192`
- import: `main.py` `configuration_import_encrypted` and `_import_refusal` @`98ac428`
- cleanup: `main.py` `/admin/cleanup/session`; Cleanup `worker.py` `finish_cleanup` @`98ac428`

**Proof:** an analyst (no `config:write`, no `users:manage`) imports an administrator's encrypted file. The file was exported in memory only, from a session the script made:
```
$ curl -s -X POST 'http://127.0.0.1:8000/configuration/import/encrypted' -H 'Authorization: Bearer <removed>' -F file=@proof.lxac -F session_id=604366 -F password=<removed>
HTTP 403
{"message": "forbidden", "permission": "config:write", "code": "forbidden"}
```
**The `sensitive_keys` refusal could not be shown live,** and today no person account can reach it. The Service's rules give `config:write` only through a role, and every role with `config:write` also has `users:manage`. The live rules say so:
```
$ curl -s -X GET 'http://127.0.0.1:8000/auth/admin/user-rules' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"grants": {"role_only": ["users:manage", "superuser:manage", "domains:manage", "config:write"], …},
 "roles": {"permissions": {"admin": [… "config:write", … "users:manage"], "analyst": […no config:write…], "manager": […no config:write…], …}}, …}}
```
The check guards against an account that has `config:write` without `users:manage` (a service account, or a future role). The other items were not run live: they would change shared configuration.

**Tests** (passed, or skipped where marked):
- `test_fixes_2026_12_27.py` (import refusals, 16 tests)
- `test_template_lxac_dates.py::test_export_password_policy`
- `test_sensitivity_presets.py`
- `test_cleanup_reason_kept.py` (Cleanup)
- skipped (need a test database): `test_round3.py::test_score_lineage_history_stays_in_its_domain`, `test_round4_domains.py`

**Live:** yes.

## S-15. Settings: profile, inactivity, users, service accounts and Vigilance

**Answer:** each item is marked.

**Profile, Preferences, Integration**
1. **B-55 shape: built.** GET and PUT answer `{results:{idle_warning_ms, idle_lock_ms, max_idle_timeout_ms, policy:{…}}}`. **The frontend may take the ceiling from `policy`.**
   - Out of order: 400 `invalid_field` with `field` and the detail "The warning must come before the lock." or "The sign-out cannot come before the lock."
   - Below the minimum: `invalid_field`. Above the ceiling: `above_policy` with `max`.
   - The shared account gets 403 `not_available`.
2. **Account details: partly.** `/api/v1/me` gives `preferred_language`, `supported_languages` and `personal_settings`. `/auth/me` gives `id`, `actor_type`, `username`, `display_name`, `is_active`, `roles`, `permissions`, `allowed_domains` and `preferred_language`. **`email`, `locale`, `time_zone` and `is_locked` are not built.**
3. **Integration contract:** `docs/integration_contract.md` exists in the Service's repository. It covers `/auth/me`, service accounts and users, but not idle preferences.
4. Per-account preferences: waiting for the owner, as the frontend says.

**Users**
1. **Locked accounts: there is no account lock.** No `is_locked` exists anywhere; `/auth/lock` locks a session. Remove "Locked" from the user list.
2. **`DELETE /auth/admin/users/<id>`:** still accepted. It stops the account's runs and deletes the account, so its history loses its owner. Whether to offer it is the owner's decision; the Service recommends deactivation.
3. **Username:** `^[A-Za-z0-9_.@:-]{3,120}$`, with the colon, unique with case ignored.
4. **Password: built.** 8 to 1024 characters, no whitespace. `GET /auth/admin/user-rules` publishes `password.min_length`, `max_length` and `whitespace` (proof below).
5. **User version / ETag: not built,** and not planned; the owner decides.
6. **`PATCH {is_active}` alone:** accepted. Send only that.
7. **Assignable roles:** an admin without `superuser:manage` may assign `analyst` and `viewer` only (proof below). A superuser may assign every role.
8. **The last admin: not protected.** Only self-lockout is checked, so two admins can deactivate each other.
9. **Own domains:** an admin may restrict their own domains, and a superuser may restrict another superuser. The list is stored but has no effect: `users:manage` holders are never restricted (`GET …/domains` reports `unrestricted:true`).

**Service accounts and Linkx Vigilance**
1. A duplicate client ID: 409 `code:"client_id_taken"`.
2. **Rotation stops the old secret at once** (401 `invalid_client_credentials`). **Tokens already issued stay valid until they expire,** up to 1 hour (`LINKX_SERVICE_TOKEN_SECONDS`). Deactivating the account ends them at once.
3. A non-superuser admin may give what they hold plus the service-only permissions, minus `superuser:manage`, `users:manage` and `domains:manage`.
   - Refusals: 403 `cannot_grant_permissions` (with `refused_permissions`), 400 `unknown_permissions`.
   - The grantable list is in `GET /auth/admin/user-rules` → `service_accounts.grantable_permissions`.
4. The storage host and stored secret for service accounts: **not checked in this round.**
5. **System accounts:** 403 with one of these codes:
   - `cannot_deactivate_system_service_account`
   - `cannot_modify_system_service_account_permissions`
   - `cannot_modify_system_service_account_secret` (also on rotation)
   - `cannot_delete_system_service_account`
6. B-4 for service accounts: not built, not dated.
7. **xVigilance health: fixed 2026-12-27** (`98ac428`, Release notes S-2). It was open without a token.
   - It now needs **`reports:read`, `reports:read_system` or `users:manage`**: 401 without a token, 403 `{code:"forbidden", permissions_any:[…]}` without the permission.
   - `limit` is capped at 200. A failure answers 500 `health_unavailable` with no internal text.
   - Show the tab to accounts with one of those three.
8. **Rewind:** needs `users:manage` and checks only that `target_date` is present (400, code `failed`). There are no date limits, and a bad date gives 500. It is audited as `xvigilance.rewind`, with no reason.
9. **`checkpoint.status`:** always `active` in practice; nothing changes it. Pause is `is_paused`.
10. B-14 (ETag for health): not built.

**Where:**
- idle preferences: `api/me_api.py`
- users: `auth/user_admin.py`, `auth/routes.py:1250-1400`
- grants: `auth/user_grants.py`
- health: `api/reports_api.py` `/xvigilance/health` @`98ac428`

**Proof:**
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/me/idle-preferences' -H 'Authorization: Bearer <removed>'
HTTP 200
{"message": "success", "results": {"idle_lock_ms": null, "idle_warning_ms": null, "max_idle_timeout_ms": null,
 "policy": {"idle_lock_ms": 900000, "idle_warning_ms": 840000, "max_idle_timeout_ms": 3600000}}}

$ curl -s -X PUT 'http://127.0.0.1:8000/api/v1/me/idle-preferences' -H 'Authorization: Bearer <removed>' -d '{"idle_warning_ms": 600000, "idle_lock_ms": 300000}'
HTTP 400
{"code": "invalid_field", "detail": "The warning must come before the lock.", "field": "idle_warning_ms", "invalid_fields": ["idle_warning_ms"], "message": "validation_error"}

$ curl -s -X GET 'http://127.0.0.1:8000/auth/admin/user-rules' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"password": {"max_length": 1024, "min_length": 8, "whitespace": false}, "roles": {"assignable": ["analyst", "viewer"], …},
 "manageable_roles": ["analyst", "viewer"], "grants": {"grantable": ["alerts:feedback", "alerts:read_all", "batch:query", "batch:upload",
 "columns:override", "mapping:override", "source:disconnect", "tasks:read_all"], "max_days": 90, "reason": {"max": 300, "min": 10}, …}, …}}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/reports/xvigilance/health?limit=1'
HTTP 401
{"code": "token_missing", "message": "unauthorized"}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/reports/xvigilance/health?limit=1' -H 'Authorization: Bearer <removed>'   (administrator)
HTTP 200
{"checkpoint": {"feed_name": "hourly_transaction_detective", "is_paused": false, "status": "active", …}, "recent_runs": [{"status": "succeeded", …}], "success": true}
```
Service accounts and rotation were not run live: they would change real accounts.

**Tests:**
- passed: `test_b60_b50_b51_b55.py::test_idle_preferences`, `test_user_admin.py::test_bad_usernames`, `::test_self_lockout`, `test_fixes_2026_12_27.py` (health 401, 403, 500)
- skipped (needs a test database): `::test_privileged_and_system_service_accounts`

**Live:** yes.

## S-16. The workspace: shell, windows, panels, lock and sign-out

**Answer:** each item is marked.

**Launcher, central and System panel**
1. **`GET /auth/admin/users`:** not paged and not capped, with no `total`. The row count is the total.
2. **xVigilance health:** needs `reports:read`, `reports:read_system` or `users:manage` (S-15, Vigilance item 7). The *xVigilance feed* card can follow that rule.
3. **`/api/v1/unattended-seats`:**
   - without `analysis:run`: 403 `forbidden`;
   - with no seats on the Service: 404 `not_offered`;
   - otherwise `{seats:{available, total}}` (proof below).
4. **`/api/v1/tasks/summary?scope=all`** without `tasks:read_all`: **403** `{code:"forbidden", detail:"tasks_read_all_required"}`. It is not silently scoped (proof below).
5. **External access changes:** there is no ETag and no socket event. The state is cached 3 s on the Service, so a read every 60 s is cheap.

**Windows, restore and shortcuts**
1. **A per-person id under auto-login: no.** An identifier the browser chooses proves nothing, so the Service will not key data on it (the same reason as B-67). Keep it per browser until SSO.
2. **Evidence cover data:** not checked in this round.
3. **How long a window is kept after the page is gone:**
   - The hourly idle cleanup ends a main session unused for `LINKX_ABANDONED_SESSION_MINUTES` (**360 = 6 hours**), with all its windows, so a window lasts 6 to 7 hours.
   - Alert sessions are excluded.
   - Dataframe parts also expire after 3 days.
4. **Window limits:** the Service has none for Source or Graph windows. It limits only running analyses (`LINKX_ANALYSIS_SESSIONS_PER_USER`, 3, else 429 `session_limit`). Keep the frontend's constants.

**Right panel, Quick analysis, analyst note, Presentation**
1. **The note per auto-login visitor: no**, for the same reason as Windows item 1. Keep it in memory only.
2. **B-52 live:** the routes are built.
   - 423 answers `code:"session_locked"`.
   - **503 answers `code:"lock_state_check_failed"`** (from its `detail`). The analyst note's own 503 is `note_unavailable`.
3. **Quick runs:** tasks carry **`quick: true`; `origin` stays `"analyst"`** (no `origin:"quick"`). A quick verdict is never `clean`: it is suspicious if a rule hit, else undetermined.
4. **`quick_inputs`** includes `batch_storage`: `["upload","batch_kafka","kafka","rest_api","batch_storage"]`.
5. **Stopping a quick run:** the same `end_session` as any run (B-75). There is no answer of its own.

**Lock, sign-out, sign-in, notices**
1. **Lock and idle time-out** with `session_id` act on the main session, so every tab sharing it is locked. This is intended. **A `session_locked` / `session_unlocked` socket event is not built.** Share activity between tabs.
2. **`/auth/logout` with `session_id`:**
   - If any window of that main session has a run with a seat, **nothing is ended**; the answer lists it in `kept_sessions`.
   - Otherwise the main session's jobs **and its Source windows' running jobs** are stopped at once (since `98ac428`, Release notes C-3), and a cleanup of the whole tree is queued.
   - So "signing out closes your Source windows and stops their runs" is true.
3. **`existing_session` of another account:** not continued. A new session is made with `previous_session:{id, ended_reason:"not_owned", ended_at:null}`.
4. **`/auth/exchange` codes:**
   - 503 `parent_oauth_disabled`
   - 400 `redirect_uri_required`, `invalid_redirect_uri`, `code_and_verifier_required`, `validation_error`
   - 401 `invalid_authorization_code`, `parent_userinfo_rejected`, `parent_subject_missing`
   - 502 `parent_access_token_missing`, `parent_userinfo_missing_subject`, `parent_oauth_error`
   - 403 `parent_user_inactive`, `parent_role_not_authorized`
   - 429 `rate_limited` with `retry_after`
5. **A `title` on `notification` events: not built.** The fields are `session_id`, `level`, `code`, `message`, `source`, `details` and `created_at`.
6. **`/auth/auto-login` codes:**
   - switched off: 404 `not_found`;
   - account missing: 404 `admin_user_not_found`;
   - not rate-limited;
   - no code for "Service starting" (the connection simply fails).
7. **`previous_session.ended_reason`:** `signed_out`, `idle_timeout`, `idle_cleanup`, `rotated`, `unknown`, `not_owned`. No others.

**Where:**
- seats and summary: `api/tasks_api.py`
- sign-out: `auth/routes.py` `logout`, `service_orchestration.request_session_cancellation` (`include_windows`) @`98ac428`
- `/init`: `main.py:2438-2470`
- idle cleanup: Cleanup `tasks.py`

**Proof:**
```
$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/summary?scope=all' -H 'Authorization: Bearer <removed>'   (analyst, no tasks:read_all)
HTTP 403
{"code": "forbidden", "detail": "tasks_read_all_required", "message": "forbidden"}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/unattended-seats' -H 'Authorization: Bearer <removed>'   (analyst)
HTTP 200
{"seats": {"available": 1, "total": 1}}
```
Signing out while a window's run is going:
```
$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "stream", "session_id": "5_604366", "value": {"tool": "neo4j", "action": "Link Analysis", "source_mode": "batch", "use_dataframe": true}}'
HTTP 202
{"task_id": "839e775376984894b53ef80f185a8cdf", "status": "queued", "code": "queued", …}

$ curl -s -X POST 'http://127.0.0.1:8000/auth/logout' -H 'Authorization: Bearer <removed>' -d '{"id": "logout", "session_id": "604366"}'
HTTP 202
{"message": "success", "results": {"cancelled_sessions": 1, "cleanup_requested": true, "ended_sessions": ["604366"], "kept_sessions": [],
 "reason": "user_logout", "scope": "session", "status": "logged_out", "stopped_api_sessions": 6, "token_invalidated": true, …}}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/839e775376984894b53ef80f185a8cdf' -H 'Authorization: Bearer <removed>'   (administrator)
HTTP 200
{"task": {"status": "terminated", "ended_reason": "signed_out", "ended_at": "2026-12-27T15:53:48.947500+00:00", "message": "Job cancelled during execution", …}}
```

**Tests** (passed, or skipped where marked):
- `test_b54_sessions.py::test_a_sign_out_ends_the_session_it_names_and_leaves_the_others` (checks C-3 too)
- `test_b54_sessions.py::test_init_tells_an_unknown_session_from_another_accounts`
- `test_round2_api.py::test_seat_routes`
- `test_b60_b50_b51_b55.py::test_summary_refusals`
- `test_analyst_note.py::test_a_shared_account_has_none`
- `test_quick_runs.py::test_the_configuration_answer_lists_the_quick_inputs`
- `test_session_connection_fixes.py::test_a_sign_out_stops_the_runs_of_the_windows_too` (skipped, needs a test database; the live proof above covers it)

**Live:** yes.

---

## B-74. Reattach a running live run after a reload

**Answer: built** (`55515e1`).
1. **`GET /session/<main>/status`** lists each Source window of the caller's main session with what is needed to reattach: window number, `mode`, whether a run is going, `task_id`, `log_file`, `job_id`, `job_status`, `stopping`, and the `domain` it runs under.
2. **The stream** records `run_mode` and `run_domain` on its job.
3. **A second stream** on a window that is running answers **409 `run_in_progress` with the `task_id`** (confirmed), plus `log_file`, `mode` and `job_status`.
4. **`/close_source_window` with a run still going:**
   - **without** a seat, the run is stopped first (`terminated`, `ended_reason:"session_closed"`), then the window's cleanup is queued. **That run keeps no graph.** The 202 says so with `run_stopped:true` and `task_id`.
   - **with** a seat (unattended run), the close is refused: 409 `unattended_run`, with `task_id`.

**Where:** `main.py:3761-3825` @`55515e1` (status), `service_orchestration.py:333` @`55515e1` (`live_analysis_run`), `main.py:4817`, `4855` @`55515e1` (stream).

**Proof:** a run on window `2_604366`, the status as a reloaded page reads it, then a second stream:
```
$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "stream", "session_id": "2_604366", "value": {"tool": "neo4j", "action": "Link Analysis", "source_mode": "batch", "use_dataframe": true}}'
HTTP 202
{"job": {"job_id": "c35d3352-…", "job_type": "start_session", "queue": "analysis", "run_id": "13c54664af4e4e3a9d11a5289acc0bba", "status": "queued", …},
 "results": "logfile_2_604366_[2026-12-27_15-52-34].log", "task_id": "13c54664af4e4e3a9d11a5289acc0bba", "status": "queued", "code": "queued", "success": true, …}

$ curl -s -X GET 'http://127.0.0.1:8000/session/604366/status' -H 'Authorization: Bearer <removed>'
HTTP 200
{"results": {"source_sessions": [ …window 1…,
  {"id": "2_604366", "window": 2, "domain": "bank", "running": true, "run": "live", "mode": "batch", "stopping": false,
   "task_id": "13c54664af4e4e3a9d11a5289acc0bba", "job_id": "c35d3352-7657-4c13-b87c-c2119da33844", "job_status": "queued",
   "log_file": "logfile_2_604366_[2026-12-27_15-52-34].log", "dataframe_ready": true, "tool_connected": true, …}], …}}

$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "stream", "session_id": "2_604366", "value": {…the same…}}'
HTTP 409
{"code": "run_in_progress", "detail": "An analysis is already running in this Source window.", "job_id": "c35d3352-…", "job_status": "queued",
 "log_file": "logfile_2_604366_[2026-12-27_15-52-34].log", "message": "conflict", "mode": "batch", "task_id": "13c54664af4e4e3a9d11a5289acc0bba", "success": false}
```
Closing a window while its run is going (window `4_604366`):
```
$ curl -s -X POST 'http://127.0.0.1:8000/close_source_window' -H 'Authorization: Bearer <removed>' -d '{"id": "close_source_window", "session_id": "604366", "window_id": "4"}'
HTTP 202
{"cleanup_id": "e1e9bba3-…", "message": "cleanup_queued", "run_stopped": true, "session_id": "4_604366", "status": "success",
 "task_id": "7fdfa4aae3c6402e972cde6ccfc7b215", "success": true, "code": "cleanup_queued"}
```

**Tests** (`tests/test_b74_b77_source_window.py`, all passed):
- `test_the_status_says_which_window_runs_what`
- `test_a_run_being_stopped_says_so`
- `test_window_numbers` (4 cases)
- `test_a_second_stream_is_told_how_to_reattach`
- `test_the_stream_records_its_mode_and_domain_on_the_job`
- `test_the_live_run_from_the_jobs_table` (6 cases)
- `test_closing_says_whether_it_stopped_a_run` (3 cases)

Also passing: `test_round2_api.py::test_closing_a_window_stops_its_run_first`, `test_b54_sessions.py::test_the_status_carries_the_outline_of_a_windows_dataframe`.

**Live:** yes, on node-19 since 2026-12-27.

**Answer shape.** Each item of `results.source_sessions` (new fields in bold):

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `"<n>_<main>"` |
| **`window`** | int \| null | the window number `n` |
| **`domain`** | string \| null | the domain the window works under now |
| `run` | `"live"` \| `"none"` | (unchanged) |
| **`running`** | bool | a run is waiting or going |
| **`mode`** | `"realtime"` \| `"batch"` \| null | how the run was started; null when not running |
| **`task_id`** | string \| null | the run's task: for Tasks, the kept graph and B-76 |
| **`job_id`** | string \| null | the worker job |
| **`job_status`** | `"created"` \| `"queued"` \| `"retry"` \| `"running"` \| `"cancel_requested"` \| null | |
| **`log_file`** | string \| null | for `log_stream_plug` |
| **`stopping`** | bool | a stop was asked and the worker has not stopped it yet |
| `status`, `source_connected`, `source_type`, `dataframe_ready`, `dataframe`, `tool_connected`, `tool_credentials`, `tool_url` | | (unchanged) |

- **409 `run_in_progress`:** `{message:"conflict", code, detail, job_id, task_id, log_file, mode, job_status, success:false}`.
- **202 from `/close_source_window`:** `{status, message:"cleanup_queued", session_id, cleanup_id, run_stopped: bool, task_id: string|null, code:"cleanup_queued", success:true}`.
- **409 `unattended_run`:** carries `task_id`.

**Frontend change:**
- On reload, read `/session/<main>/status`. For each window with `running:true`, plug `log_file`, show Terminate and disable Run.
- On 409 `run_in_progress`, reattach to `task_id` / `log_file` instead of showing an error.
- Before closing a running window, warn that the run will be stopped and its graph not kept.

## B-75. Confirm a stop

**Answer: built** (`55515e1`).
- `end_session` always answers **202** with `results.status`:
  - `stopped`: the run had not started; it was cancelled at once and its task is already `terminated`;
  - `stopping`: the worker is stopping it;
  - `not_running`: nothing was running.
- **There is no "failed" answer.** A stop is a database change. If the database cannot be reached the route answers 503 `{message:"service_unavailable", code:"database_error"}`, or 500 `{code:"internal_server_error"}` on an unexpected error. Show "Stop not confirmed" only then.
- **Poll `GET /api/v1/tasks/<task_id>`** (the `poll_url`), every 2 s. The run has stopped when **`task.status` is `terminated`** (`ended_reason:"user"`). It may also read `completed` or `failed` if the run ended by itself first.
- The owner also gets a `task_updated` socket event with the same task, so the poll can stop when that arrives.
- A repeated `end_session` while stopping answers `stopping` again; it is harmless.
- A stopped run keeps no graph.

**Where:** `main.py:4910-4945` @`55515e1`.

**Proof:** a run on window `3_604366`, stopped, polled, then stopped again:
```
$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "end_session", "session_id": "3_604366"}'
HTTP 202
{"message": "success", "results": {"cancellation_requested": true, "job_id": "b6e8e792-…", "job_status": "cancel_requested",
 "poll_url": "/api/v1/tasks/0b4b481d9b744dc6bdc9826a88c5a67a", "preserve_session": true, "session_id": "3_604366",
 "status": "stopping", "task_id": "0b4b481d9b744dc6bdc9826a88c5a67a", "orchestration": {…}}, "success": true, "code": "queued"}

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/0b4b481d9b744dc6bdc9826a88c5a67a' -H 'Authorization: Bearer <removed>'
HTTP 200
{"task": {"status": "terminated", "ended_reason": "user", "ended_at": "2026-12-27T15:53:23.609619+00:00", "message": "Job cancelled during execution",
 "graph_saved": false, "rows_done": 0, "rows_total": 400, "verdict": "undetermined", …}}

$ curl -s -X POST 'http://127.0.0.1:8000/live_batch_files' -H 'Authorization: Bearer <removed>' -d '{"id": "end_session", "session_id": "3_604366"}'
HTTP 202
{"message": "success", "results": {"cancellation_requested": false, "job_id": null, "job_status": null, "poll_url": null,
 "status": "not_running", "task_id": null, …}, "success": true, "code": "queued"}
```
The task read `terminated` within a second of the stop.

**Tests:**
- passed: `test_b74_b77_source_window.py::test_the_answers_of_a_stop` (3 cases)
- skipped (needs a test database): `test_session_connection_fixes.py::test_end_session_cancels_a_queued_stream`

**Live:** yes, on node-19 since 2026-12-27.

**Answer shape:**
```
202 {"message":"success","code":"queued","success":true,"results":{
  "status": "stopped" | "stopping" | "not_running",
  "session_id": string, "cancellation_requested": bool,
  "task_id": string | null, "job_id": string | null,
  "job_status": "cancelled" | "cancel_requested" | null,
  "poll_url": "/api/v1/tasks/<task_id>" | null,
  "preserve_session": true, "orchestration": {…}}}
```
The top-level `code` is `"queued"` for every `end_session` answer. **Read `results.status`, not `code`.**

**Frontend change:** treat `stopped` as an immediate success. On `stopping`, poll `poll_url` until `task.status` is `terminated`, `completed` or `failed`. Show "Stop not confirmed" only on 5xx.

## B-76. The whole log of a run

**Answer: built** (`55515e1`; the route works on real runs since `b00b8cc`, see Release notes L-4).
- `GET /api/v1/tasks/<task_id>/log` returns the whole log file from its first line, **streamed** in 64 KB pieces, as plain text.
- **Who may read it:** whoever may see the task: the owner, `tasks:read_all`, and the current assignee of a parent alert's run.
- For a run still going, the file is sent as far as it reaches, with `X-Linkx-Log-Complete: false`; keep following the live part with the socket.
- **How long it is kept:** at least as long as the run's graph.
  - The cleanup no longer deletes a log that a run still needs: a run not ended, a run that ended less than 24 h ago (`LINKX_RUN_LOG_KEEP_HOURS`), or a run whose kept graph has not expired.
  - After that, the normal expiry of log files applies (`LINKX_LOG_RETENTION_DAYS`, 30 days).

**Where:** `api/tasks_api.py:103-163` @`55515e1` (route), `_log_path` @`b00b8cc`; Cleanup `tasks.py:111-150`, `243-249` @`55515e1` (`kept_run_logs`).

**Proof:** the finished run of window `2_604366`, read by its owner, then by the same account as a viewer after the window was closed, then a task that does not exist:
```
$ curl -s 'http://127.0.0.1:8000/api/v1/tasks/13c54664af4e4e3a9d11a5289acc0bba/log' -H 'Authorization: Bearer <removed>' -o run.log
HTTP 200   (171 ms)
Content-Type: text/plain; charset=utf-8
Content-Length: 3911
X-Linkx-Log-Complete: true
X-Linkx-Task-Status: completed
Cache-Control: no-store
lines: 37; first line: New session started at 2026-12-27_15-52-36

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/13c54664af4e4e3a9d11a5289acc0bba/log' -H 'Authorization: Bearer <removed>'   (viewer, window closed)
HTTP 200
Content-Type: text/plain; charset=utf-8
Content-Length: 3911

$ curl -s -X GET 'http://127.0.0.1:8000/api/v1/tasks/00000000-0000-0000-0000-000000000000/log' -H 'Authorization: Bearer <removed>'
HTTP 404
{"code": "not_found", "message": "not_found"}
```
This run's log has 37 lines. A run of more than 5,000 lines was not made live; `test_the_whole_log_as_plain_text` sends a 20,000-line log whole.

**Tests:**
- `test_b74_b77_source_window.py`, all passed:
  - `test_the_whole_log_as_plain_text` (20,000 lines come back whole)
  - `test_a_running_log_is_sent_as_far_as_it_goes`
  - `test_who_may_read_a_log`
  - `test_only_the_runs_own_log_is_served` (6 cases, including path tricks)
  - `test_a_removed_log_is_gone`
  - The test task record now has the real shape (`source_session_id`).
- Cleanup `tests/test_clickhouse_cleanup.py`, passed: `test_a_closed_windows_cleanup_keeps_the_logs_its_runs_still_need`, `test_without_the_tasks_table_nothing_is_kept`.

**Live:** yes. The route has been on node-19 since 2026-12-27 and works on real runs since `b00b8cc`. Keeping the logs has run on node-22 since 2026-12-27.

**Answer shape:**

| Status | Body | Headers / code |
|---|---|---|
| 200 | the log, plain text | `Content-Type: text/plain; charset=utf-8`, `Content-Length`, `Content-Disposition: inline; filename="logfile_….log"`, `Cache-Control: no-store`, `X-Linkx-Task-Status: <task status>`, `X-Linkx-Log-Complete: true\|false` |
| 401 | JSON | `token_*` |
| 404 | JSON | `not_found`: no such task, or not yours |
| 404 | JSON | `log_not_kept`: the run wrote no log file, or its name is not the run's own log |
| 410 | JSON | `log_expired`: the file has been removed |

**Frontend change:** **Download log** fetches `GET /api/v1/tasks/<task_id>/log` with the bearer token and saves the body, instead of saving the kept 5,000 lines. The 5,000-line view on screen can stay.

## B-77. Say what a refused connection means

**Answer: built** (`55515e1`). Every refusal of `/connect_to_source`, `/disconnect_source`, `/connect_to_tool`, `/disconnect_tool` and `/close_source_window` carries `success:false`, a **`code`**, and a **`detail`** a person can read.
- This is done in one place for all five routes, including answers made by the sign-in and permission checks.
- **Where an older answer already had a slug in `detail`** (for example `unsafe_host_address`, `session_id_required`, `neo4j_connection_failed`), the slug stays, and the sentence is in **`detail_text`**.
- **A route's own sentence is kept** when it had one.
- **Five failures still answer HTTP 200,** as before. Tell them by `success:false` and the code: `connection_failed`, `wrong_port`, `neo4j_connection_failed`, `saved_password_not_accepted`, and `disconnect_failed` on `/disconnect_tool`.
- **`permission_denied` is not a Service code.** A missing permission is `forbidden` with `permission`.
- **New on 2026-12-27:** `invalid_host_address` (400) for a malformed address, which used to be a 500 (Release notes, L-3).

**Where:** `source_contract.py:36-95`, `160-166` @`55515e1` (codes and sentences); `main.py` `_network_host` @`f8d9bc7`.

**Proof:** one call for each kind of refusal:
```
$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_source' -d '{"session_id": "1_604366"}'   (no token)
HTTP 401
{"code": "token_missing", "message": "unauthorized", "success": false, "detail": "Sign in again."}

$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": "1_604366", "type": "broker"}'
HTTP 400
{"message": "Connection failed! Missing broker address.", "status": "error", "success": false, "code": "address_required", "detail": "Enter the source address."}

$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": "1_999999", "type": "broker"}'
HTTP 403
{"code": "session_not_owned", "message": "forbidden", "status": "error", "success": false, "detail": "This session belongs to another account."}

$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": "1_604366", "type": "broker", "broker": "169.254.169.254:9092"}'
HTTP 400
{"detail": "unsafe_host_address", "message": "Connection rejected by security policy.", "status": "error", "success": false,
 "code": "unsafe_host_address", "detail_text": "This address is not allowed by the security policy."}

$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_tool' -H 'Authorization: Bearer <removed>' -d '{"tool_name": "neo4j", "session_id": "1_604366", "source_id": "1_604366", "url": "bolt://10.0.0.5:7687", "username": "demo"}'
HTTP 400
{"detail": "'password' is a required property", "endpoint": "/connect_to_tool", "message": "validation_error", "success": false, "code": "validation_error"}

$ curl -s -X POST 'http://127.0.0.1:8000/connect_to_tool' -H 'Authorization: Bearer <removed>' -d '{"tool_name": "neo4j", "session_id": "1_604366", "source_id": "2_604366", "url": "bolt://10.0.0.5:7687", "username": "demo", "password": "<removed>"}'
HTTP 400
{"detail": "session_id_and_source_id_must_match_for_connect_to_tool", "field": "session_id", "invalid_fields": ["session_id", "source_id"],
 "message": "validation_error", "success": false, "code": "session_id_and_source_id_must_match_for_connect_to_tool",
 "detail_text": "session_id and source_id must name the same window."}

$ curl -s -X POST 'http://127.0.0.1:8000/close_source_window' -H 'Authorization: Bearer <removed>' -d '{"id": "close_source_window", "session_id": "999999", "window_id": "1"}'
HTTP 403
{"code": "session_not_owned", "message": "forbidden", "status": "error", "success": false, "detail": "This session belongs to another account."}

$ curl -s -X POST 'http://127.0.0.1:8000/disconnect_source' -H 'Authorization: Bearer <removed>' -d '{"session_id": ""}'
HTTP 400
{"detail": "session_id_required", "message": "Disconnecting failed!", "status": "error", "success": false, "code": "session_id_required", "detail_text": "Name the Source session."}
```
Two more, from the run of 15:31 to 15:45, before the fixes:
- An analyst with a wrong password: `HTTP 200 {"credential_source": "<removed>", "detail": "neo4j_connection_failed", "message": "Not connected!", "status": "error", "success": false, "code": "neo4j_connection_failed", "detail_text": "The graph database did not accept the connection."}`
- Before `dc799e4`, an analyst's connection to the configured graph database: `HTTP 403 {"detail": "endpoint_admin_only", "error": "Storage and tool endpoints and column mapping are managed by an administrator.", "fields": ["tool_credentials.url"], "message": "forbidden", "success": false, "code": "endpoint_admin_only", "detail_text": "Storage and tool endpoints and column mapping are managed by an administrator."}`. That answer still holds for an analyst who sends **another** address.

The refusal of a missing password (`validation_error`) is the request schema's own. A body **with** a blank password is refused 400 `password_required`.

**Tests** (`test_b74_b77_source_window.py`, all passed):
- `test_every_code_of_the_table_reads_as_a_sentence`
- `test_a_routes_own_sentence_wins_and_a_slug_is_replaced`
- `test_connect_refusals_carry_a_detail`
- `test_a_permission_refusal_carries_a_detail`
- `test_disconnect_refusals_carry_a_detail`
- `test_close_refusals_carry_a_detail`
- `test_an_older_slug_detail_stays_and_the_sentence_goes_beside_it`
- `test_a_success_gets_no_detail`
- `test_a_malformed_address_is_refused_with_a_code_not_a_500`
- `test_connect_to_tool_answers_400_invalid_host_address`

**Live:** yes, on node-19 since 2026-12-27 (`invalid_host_address` since `f8d9bc7`).

**Answer shape: the codes**

| Code | HTTP | Routes | `detail` / `detail_text` |
|---|---|---|---|
| `unauthorized`, `token_missing`, `token_invalid`, `token_expired`, `token_revoked` | 401 | all | Sign in again. / The sign-in has expired… / The sign-in was ended… |
| `forbidden` (with `permission`) | 403 | all | This account may not do this. |
| `session_not_owned` | 403 | all | This session belongs to another account. |
| `external_access_off` | 403 | all (service callers only) | External access is turned off. |
| `session_locked` | 423 | all | The session is locked. Unlock it first. |
| `lock_state_check_failed` | 503 | all | The Service could not check the lock. Try again. |
| `session_ended` | 409 | all but close | This session has ended. Start a new one. |
| `payload_too_large` | 413 | all | The request is too large. |
| `validation_error`, `unknown_field`, `json_body_required`, `json_object_required`, `unsafe_control_character`, `string_too_long` | 400 | all | The request is not valid. / … |
| `address_required` | 400 | connect_to_source | Enter the source address. |
| `missing_host`, `host_not_allowed`, `host_resolution_failed`, `unsafe_host_address`, **`invalid_host_address`** | 400 | connect_to_source, connect_to_tool | security policy sentences; *The address is not valid. Check it for stray characters.* |
| `connection_failed` | 200 or 400 | connect_to_source | The source did not answer. Check the address and try again. |
| `wrong_port` | 200 | connect_to_source | (route's own: "Connection failed! WebHDFS must use port N.") |
| `session_id_required` | 400 | disconnect_source | Name the Source session. |
| `run_in_progress` | 409 | disconnect_source | (route's own: "Stop the analysis before disconnecting its source.") |
| `disconnect_failed` | 500 (source), 200 (tool) | disconnect_source, disconnect_tool | Disconnecting failed. Try again. |
| `session_id_and_source_id_must_match_for_connect_to_tool` / `…_disconnect_tool` | 400 | the tool routes | session_id and source_id must name the same window. |
| `password_required`, `password_required_for_new_host` | 400 | connect_to_tool | Enter the password for this graph database (host). |
| `endpoint_admin_only` | 403 | connect_to_tool | Storage and tool endpoints and column mapping are managed by an administrator. |
| `neo4j_connection_failed`, `saved_password_not_accepted` | 200 | connect_to_tool | The graph database did not accept the connection. / The saved password was not accepted… |
| `neo4j_credential_persistence_failed` | 500 | connect_to_tool | The login could not be saved. Try again. |
| `missing_required_connection_fields` | 400 | connect_to_tool | Enter the address, user and password. |
| `missing_session_id` | 400 | close_source_window | Name the Source session. |
| `unattended_run` | 409 | close_source_window | (route's own sentence) |
| `cleanup_enqueue_failed` | 500 | close_source_window | The window could not be closed. Try again. |
| `failed` | any | all | The request failed. (anything else) |

**Frontend change:** word the refusal from `code`. With no wording for a code, show `detail_text` if present, else `detail`. Never decide by HTTP status alone on these routes. Add `invalid_host_address`.

---

## Release notes (2026-12-27)

Two groups of fixes. Both belong in the next release notes, under **Security fixes** and **Corrections**.

### A. Found while writing this answer (commit `98ac428`)

**Security fixes**

| # | What was wrong | What it does now | Frontend change |
|---|---|---|---|
| S-1 | `POST /configuration/import/encrypted` checked only `config:write`. An account without `users:manage` could import a file that replaced credentials, the shared entity lists or the rules, or switch to a domain it may not use. | The import gets the same checks as a save: `users:manage` for changed credentials or entity lists (403 `sensitive_keys`) and for changed rules (403 `forbidden`); domain access (403 `domain_not_granted`) and an active domain (409 `domain_inactive`) for a switch. Unchanged or masked (`"***"`) values do not count. | Word `sensitive_keys`: "This file changes credentials or shared lists. An administrator must import it." |
| S-2 | `GET /api/v1/reports/xvigilance/health` answered anyone, without sign-in, with the feed's state, its last runs and their error messages. `limit` had no cap, and a failure sent the internal error text. | It needs `reports:read`, `reports:read_system` or `users:manage`. `limit` is 1-200. A failure answers 500 `{code:"health_unavailable"}` with no internal text. | Send the bearer token; show the cards only to those three permissions. |

**Corrections**

| # | What was wrong | What it does now | Frontend change |
|---|---|---|---|
| C-3 | `/auth/logout` and `/auth/idle-timeout` did not stop the Source windows' running jobs at once. | They are stopped with the main session; runs with a seat are left alone. | None |
| C-4 | `GET /api/v1/tasks`: a page past the end answered `count: 0`, and tasks started in the same instant could swap between pages. | The real `count` is kept; the order is `started_at DESC, task_id DESC`. | "Load older tasks" may rely on `count`. |
| C-5 | The reason of an admin cleanup was overwritten by the worker's result and was not in the audit event. | `summary.reason` (and `reason_detail`) stay; `admin.cleanup.request` records `reason`. | The person may type the reason. |
| C-7 | A rule upload with `rule_name` = `2024`, `null` or `undefined` failed with `rule_upload_failed`. | `2024` is kept; `null`, `undefined` and empty fall back to the file's own name. | None |

**Tests:** `tests/test_fixes_2026_12_27.py` (16, passed), `test_b54_sessions.py` sign-out test (passed), Cleanup `tests/test_cleanup_reason_kept.py` (passed). `test_session_connection_fixes.py::test_a_sign_out_stops_the_runs_of_the_windows_too` was skipped (needs a test database).

**Proof:** S-2 is in S-15, C-3 in S-16 and C-4 in S-9. S-1 is in S-14 (no person account can reach it today).

**Live:** yes, since 2026-12-27 03:19 on node-19 and node-22.

### B. Found by the live proofs (commits `abe93e0`, `f8d9bc7`, `dc799e4`, `b00b8cc`)

**Corrections**

| # | What was wrong | What it does now | Commit |
|---|---|---|---|
| L-1 | **An analyst could not switch domain.** A switch to a domain the session had no stored settings for was refused 403 `endpoint_admin_only`: the connections the Service writes for the new domain were counted as the analyst's edit. | A switch is allowed. It takes nothing the caller sends for the endpoints, so the lock does not apply to it. Stored secrets are still bound to their hosts. | `abe93e0` |
| L-2 | A switch to a domain that does not exist was not refused by its own check. | 400 `unknown_domain` (S-3). | `abe93e0` |
| L-3 | `/connect_to_tool` (and the other connection routes) answered **500** to a malformed address such as `[neo4j://10.0.0.5`. | 400 `invalid_host_address` with a sentence (B-77). | `f8d9bc7` |
| L-4 | **Analysts could not connect to the graph database at all.** Their connection to exactly the configured address (`neo4j://host`) was refused 403 `endpoint_admin_only`: the sent address was compared as `bolt://host:7687`, the configured one as `host`. | Both are compared in the form the Service connects with. Another host, or another port, stays refused. | `dc799e4` |
| L-5 | **B-76 never served a real run's log:** it answered 404 `log_not_kept`, because the task record names its window `source_session_id` and the route read `session_id`. | The route reads the real field (B-76). | `b00b8cc` |
| L-6 | A batch run started within 2 seconds after a domain switch was **not** refused, though its dataframe was made under the old domain: the check read a cached copy of the settings. | The check reads the stored settings, so it holds at once (S-4). | `b00b8cc` |

**Frontend change:** none is needed. L-1 and L-4 make the analyst paths work as the frontend already expects. Add the wording for `invalid_host_address` (L-3).

**Tests:** every fix has a test, and each of those tests fails on the code before the fix exactly as the live Service did:
- `test_endpoint_policy.py::test_enforced_lock_allows_an_analyst_switch_to_a_domain_without_stored_settings`, `::test_a_switch_takes_no_address_the_analyst_sent`, `::test_a_switch_to_an_unknown_domain_is_refused`, `::test_analysts_reach_the_configured_tool_host_written_without_a_port`
- `test_b74_b77_source_window.py::test_a_malformed_address_is_refused_with_a_code_not_a_500`, `::test_connect_to_tool_answers_400_invalid_host_address`, `::test_a_run_at_once_after_a_switch_is_checked_against_the_stored_domain`, and the B-76 log tests with the real task shape

Full API suite: 1023 passed, 8 failed (the same 8 as before), 162 skipped.

**Proof:** L-1 and L-2 are in S-3, L-3 in B-77, L-4 in S-2 and B-74 (the windows connect), L-5 in B-76, and L-6 in S-4.

**Live:** yes, on node-19 since 2026-12-27 (`b00b8cc`, deploy check PASS).

### Still open (not fixed)
1. **A feedback resend reuses its `feedback_id`** (S-12, Runtime item 6). This waits for the parent team to say how they detect duplicates.
2. **`create_DF` does not report a row cap** (S-8). This is a new feature; it needs a B-n if the owner wants it.

---

## Check list (for the frontend, against the live Service)

**The quickest way:** the owner runs, on node-19,
```
python3 /opt/linkx-backend-update/scripts/proofs/source_window_proofs_2026_12_24.py
```
pressing Enter at each prompt.
- It makes a demo analyst, demo sessions and an invented CSV, and runs every call below in order.
- It writes all requests and answers, without tokens or passwords, to `~/linkx-proofs-source-window-<time>.md`, and deactivates the demo account at the end.
- Compare each answer with the "Expect" column.

**By hand**, with invented data only, start with:
```
API=http://127.0.0.1:8000
TOKEN=$(curl -s -X POST $API/auth/auto-login | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
H="Authorization: Bearer $TOKEN"
```
For the analyst checks, use an analyst account; the script makes one.

| # | Item | Call (in this order) | Expect |
|---|---|---|---|
| 1 | — | `POST /init {"client_id":"check-1"}` | 200, `results.session_id` (`$S`) |
| 2 | — | `POST /init_source {"id":"source_window","session_id":"$S"}` | 200, `results.source_id` (`$W` = `1_$S`) |
| 3 | S-1 | As an analyst without `batch:upload`: `POST /upload_batch_files` (form `file`, `session_id=$W`), then `POST /live_batch_files {"id":"create_DF","session_id":"$W","kind":"files","type":"array","value":["demo.csv"]}` | both 403 `forbidden`, `permission:"batch:upload"` |
| 4 | S-5 | 26 files in one upload; then one `.txt` | 400 `invalid_field` `too_many_files`; 400 `invalid_field` `unsupported_file_type:.txt` |
| 5 | S-8 | Upload `demo.csv`, then the `create_DF` of step 3 | 202 `queued` with `poll_url`; `GET /jobs/<id>` ends with `job_succeeded` and `num_rows` |
| 6 | S-2, S-4, B-77 | `POST /connect_to_tool` with the configured Neo4j address, then `POST /configuration {"id":"save","session_id":"$S","domain":"cdr"}`, `GET /session/$S/status`, then `stream` on `$W` | 200 `connected`; 200 with `active_domain:"cdr"`; the window has `domain:"cdr"` and `dataframe.domain:"bank"`; **409 `configuration_changed`** |
| 7 | S-3 | `POST /configuration {"id":"save","session_id":"$S","domain":"no_such_domain"}`, then back to `bank` | 400 `unknown_domain`; 200 |
| 8 | B-77 | the eight calls in B-77's Proof | the codes shown there |
| 9 | B-74 | A new window with a dataframe and a connection; `stream`; `GET /session/$S/status`; `stream` again | 202 with `task_id`; the window has `running:true`, `task_id`, `log_file`, `mode`; 409 `run_in_progress` with `task_id` |
| 10 | S-9, B-76 | When the run ends: `GET /api/v1/tasks/<task_id>`, then `GET /api/v1/tasks/<task_id>/log` | `completed`, `graph_expires_at`; 200 `text/plain`, `X-Linkx-Log-Complete: true` |
| 11 | S-6 | Close that window; make the account a viewer; `POST /get_graph {"id":"relationship","task_id":…}` and the log again | 202 `cleanup_queued`; 200 graph; 200 log |
| 12 | B-75 | A run on a third window; `end_session`; poll `poll_url`; `end_session` again | 202 `stopping` + `poll_url`; `terminated` / `user`; 202 `not_running` |
| 13 | B-74 | A run on a fourth window; `POST /close_source_window` at once | 202 `run_stopped:true`, `task_id` |
| 14 | S-9 (C-4) | `GET /api/v1/tasks?limit=5&offset=100000` | `data:[]`, `count` = the real number |
| 15 | S-16 | As the analyst: `GET /api/v1/tasks/summary?scope=all`; `GET /api/v1/unattended-seats` | 403 `tasks_read_all_required`; 200 `seats` |
| 16 | S-15 (S-2 fix) | `GET /api/v1/reports/xvigilance/health` without, then with a token | 401; 200 |
| 17 | S-15 | `GET /api/v1/me/idle-preferences`; `PUT` with the warning after the lock | 200 with `policy`; 400 `invalid_field` |
| 18 | S-13 | `curl -s -D- -o /dev/null $API/api/v1/rules/template -H "$H"` | 200 `application/zip` |
| 19 | S-16 (C-3) | A run on a fifth window; `POST /auth/logout {"id":"logout","session_id":"$S"}`; then, as an administrator, `GET /api/v1/tasks/<task_id>` | 202 `logged_out`; `terminated`, `ended_reason:"signed_out"` |
| 20 | B-76 (cleanup) | On node-20, after step 11: `sudo docker exec linkx-postgres psql -U linkx -d linkx -c "SELECT summary->'filesystem'->'deleted' FROM cleanup_runs WHERE cleanup_type='window' ORDER BY created_at DESC LIMIT 1"` | the closed window's run log is **not** among the deleted paths (not yet run live) |
| 21 | S-14 (C-5) | `POST /admin/cleanup/session {"id":"cleanup_session","session_id":"$S","dry_run":true,"reason":"demo check"}`; a minute later `GET /admin/audit/cleanup?session_id=$S&limit=1` | `items[0].summary.reason` = `"demo check"` (not yet run live) |

Steps 1 to 19 were run live on 2026-12-27 at 15:51 and gave the answers in this file. Steps 20 and 21 are still to be run.
