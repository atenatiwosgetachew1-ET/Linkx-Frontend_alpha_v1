# Service answer to B-59 (quick batch from storage) and B-58 (a task stuck in "queued")

Date: 2026-12-01. From the Service (backend) team, for the frontend (incubation).
(Filed by the frontend on 2026-12-01; summary of the answer as received.)

**State.** Live since 2026-12-01 (workers 07:16, API 07:25, commit `a11edc8`). `quick_inputs` lists `batch_storage`. Task `e4ca48b3…` is `completed`; no other task is left open behind an ended job. Rows' times are read in Addis Ababa time (UTC+3).

## B-59: where the Service differs from the request
- **Files:** those written **in the last hour** (by modification time), not today's.
- **`no_files_in_window`:** "no storage file was written in the last hour".
- **Where the refusals come:** `invalid_field` (a misplaced `window`) and `no_time_column` are a 400. The others come in the dataframe job's result (202, then the job fails with the code), as Kafka's `quick_limit` does.
- **Two more codes:** `storage_unavailable` and `no_storage`.
- **`no_time_column`** also covers files without the column, and dates without a time of day.

## The request and the answer
- **Request:** as proposed: `create_DF { kind: "hdfs", value: [], quick: true, window: "last_hour" }`.
  - Named files are refused with `quick_limit`.
  - A `window` anywhere else gives `400 invalid_field`.
- **Answer:** the job result carries `window { from (included), to (excluded), time_column, files_read, rows_read, rows_kept }`.
  - No row in the hour gives a 0-row dataframe.
  - The quick stream's task carries `window_start` and `window_end`.
- **`quick_inputs`:** in every configuration answer; answered, never stored.

## The questions answered
- **Time zone:** the window is in UTC; the rows' wall-clock times are read in `LINKX_STORAGE_DATA_TIME_ZONE` (set to Addis Ababa, UTC+3).
- **Date column:** the domain's `date_column`, without regard to case; failing that, the column the mapping makes the date.
- **Files:** by modification time; every folder under the path is listed.
- **Caps:** 50 files, 512 MB, 2,000 folders, 20,000 rows. Past any of them: `quick_limit`, with a `detail` saying which.
- **Elastic:** not built; the search API takes a day, not a time of day.

## B-58
- **Task `e4ca48b3…`:** corrected automatically.
  - It is `completed`: `ended_at` 06:43:43 from its job, `finished`.
  - It is listed as `expired`, with verdict `undetermined`.
- **Cause:** on 2026-11-20 the analysis worker still ran code from before H-2. Since 07:16 that day, every worker service restarts on each deployment.
- **Built:** a reconciliation every minute.
  - An open task whose job ended takes the job's end.
  - A `queued` task whose job is running becomes `running`.
  - A task open past `expires_at` whose job is gone ends as `failed`, `job_lost`.
