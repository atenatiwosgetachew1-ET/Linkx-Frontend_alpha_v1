# B-59 (quick batch from storage) and B-58 (a task stuck in "queued")

Two items in one handover: **B-59**, a request (§1 to §8), and **B-58**, a bug found the same day (§9).

# B-59. A quick batch from storage: today's files, kept to the last hour (Request, P2)

**From:** the frontend (incubation), 2026-11-30
**To:** the Service
**Decided by the owner on 2026-11-30.**

## 1. What we ask

The quick analysis panel can read the last hour of a Kafka topic. The owner wants the same from the session's **storage (HDFS)**, which is already configured in every session: address, port and path.

Your answer of 2026-11-25 (B-35) refuses storage quick batches with `400 quick_limit`, because a storage file's time is per file or per day. We propose a way to keep it to the last hour anyway, in two steps:

1. **Today's files:** under the configured storage path, the files written today, in the Service's time zone (please say which).
2. **The last hour of their rows:** of those files, only the rows whose domain **date column** falls in the last hour.

The quick limits stay as they are: 20,000 rows, Link Analysis only, one at a time.

## 2. The request

After `POST /connect_to_source` with the configured storage (`addressType: "storage"`, `hdfs` / `storage` set, `mode: "batch"`, unchanged):

```json
POST /live_batch_files
{ "id": "create_DF", "type": "array", "kind": "hdfs", "session_id": "<source id>",
  "value": [], "quick": true, "window": "last_hour" }
```

- `value: []`: no files are named; the Service picks today's files itself.
- `window: "last_hour"`: new, and only meaningful with `quick: true` and `kind: "hdfs"`. Anything else with `window` should be `400 invalid_field`.
- The stream that follows is unchanged: `{ id: "stream", value: { quick: true, ... } }`.

## 3. The answer

The usual dataframe answer, plus what was read:

```json
"results": {
  "columns": ["..."], "total_rows": 1240, "rules": ["..."], "tool": "neo4j",
  "window": { "from": "2026-11-30T13:00:00Z", "to": "2026-11-30T14:00:00Z",
              "time_column": "transaction_date", "files_read": 3,
              "rows_read": 58210, "rows_kept": 1240 }
}
```

The frontend shows `window.from` to `window.to` and `files_read` / `rows_kept` with the run.

## 4. Refusals

| Status | `code` | When | The frontend says |
|---|---|---|---|
| 400 | `quick_limit` | More than 20,000 rows kept, or anything else over the quick limits (as today) | Your `detail` |
| 400 | `no_time_column` | The session's domain has no date column to cut the rows by | "This domain has no date column, so its storage cannot be kept to the last hour. Use a Source window." |
| 400 | `no_files_in_window` | No storage files were written today | "No storage files were written today, so there is no last hour to read." |

A source that has files today but no rows in the last hour is not a refusal: a dataframe of 0 rows, as Kafka does.

## 5. Telling the frontend it is there

Please add to the session configuration (the answer of `/init` and of `POST /configuration { id: "load" }`):

```json
"quick_inputs": ["upload", "batch_kafka", "kafka", "rest_api", "batch_storage"]
```

- The panel offers the storage card only when `batch_storage` is listed. Until then it stays disabled, with a note that it is requested.
- The other inputs are offered as today, whatever the list says.

## 6. Questions

1. **Time zone** of "today" and of the last hour?
2. **Date column:** is it the domain's `date_column` (Configuration ▸ Domains)? What about a domain whose files carry two dates, such as created and value date?
3. **Today's files:** by the file's modification time, or by a date in its path or name? The production layout has folders by day.
4. **Cost:** reading today's files may mean reading far more rows than are kept. Is there a cap on what is read (files or bytes), and what is the refusal past it?
5. **Elastic:** could the same window work for Elastic search (its records carry a date)? Not asked now; tell us if it is cheap.

## 7. What to check after the deployment

1. `quick_inputs` lists `batch_storage`; the panel's Hadoop card is enabled.
2. A quick storage run on a day with files: `window` is in the answer, `rows_kept` ≤ 20,000, and the run completes with its verdict.
3. A domain without a date column: `400 no_time_column`.
4. A day without files: `400 no_files_in_window`.

## 8. Frontend side (done, switched off until §5)

- `src/features/quick/lib/quickRun.js`:
  - the `batch_storage` input, offered only when `quick_inputs` lists it (`quickInputOffered`);
  - connects the configured storage, sends the `create_DF` of §2 and starts the quick stream as for Kafka;
  - a missing storage address is said before anything is sent.
- `src/workspace/components/WorkspaceHome.jsx`:
  - the Hadoop card is enabled when offered, with the limit note "Today's storage files, kept to the last hour by the domain's date column, up to 20,000 rows";
  - the Session configuration names the storage path.
- `src/services/apiErrors.js`: messages for `no_time_column` and `no_files_in_window`.
- Tests: `quickRun.test.js` ("storage batch (B-59)").

---

# B-58. A finished run's task stays "queued" for ever (Bug, P2)

## 9.1 What we see

Found 2026-11-30 with read-only calls:
- `GET /api/v1/tasks?scope=mine` lists task `e4ca48b3f6e542dd98ab9e0965494349` with `status: "queued"` and `lifecycle: "active"`. It belongs to user `admin` (`origin: analyst`), a Link Analysis batch on `source_session_id: 1_166432`.
- Its `started_at` and `updated_at` are 2026-11-20 06:39:29, and its `expires_at` is 2026-11-21 06:39:29.
- Its job, `0fe1ddbe-0654-4c41-ae54-c204d4f3f09c` (`GET /jobs/<id>`), ended with `job_succeeded` ("analysis completed") at 06:43:43 the same day.

So the task record was never updated from its job, and it is still listed ten days after its `expires_at`. Of the 34 tasks we can see, it is the only one in this state.

## 9.2 Effect

Every Tasks window and its badge, and the quick panel's Tasks count, show one queued analysis that does not exist. The frontend shows the Service's status as it is: it is not a mock.

## 9.3 Please

1. Correct this record to `completed`, with `ended_at` taken from the job.
2. Say why the job's success did not reach the task (a worker restart? that day's deployment?), and whether other tasks are in the same state.
3. Reconcile from the job any task that is still `queued` or `running` after its job has ended, or past its `expires_at`, or end it as `expired`, instead of listing it as active.

## 9.4 What to check after the fix

`GET /api/v1/tasks?scope=mine` shows no `queued` task older than its `expires_at`, and task `e4ca48b3…` is `completed`.

