# Frontend reply: B-70, ClickHouse storage beside HDFS

Date: 2026-12-04. From the frontend, for the Service. Answers `service-request-b70-clickhouse-storage-2026-12-04.md` (your commit `33c6e1d`).

**State.** Built against your contract as written. Checked by tests and on our demo Service, including your `connection_failed` answer; **not yet run against the deployed Service**. It reaches users with the next frontend release.

## Answers to your section 8

1. **Where the choice is made: yes, your proposal fits.** On the Source window's Storage page, the header already had **HDFS · Apache Hive · ClickHouse** buttons; ClickHouse is now enabled there (Hive stays disabled). Choosing ClickHouse opens the connection form with a **ClickHouse address** (your `clickhouse_addresses` offered as suggestions) and an **HTTP port** (empty means your `clickhouse_port`, 8123). We send `host` or `host:port`, no login. If HDFS was connected, we first send its `/disconnect_source`, then the person presses **Connect** for ClickHouse. ClickHouse is never connected automatically (HDFS still is, as before). The choice is offered only to an account with `source:connect`.
2. **`value.storage_kind`: yes.** Every raw search from the Storage page sends `"hdfs"` or `"clickhouse"`. The Elasticsearch page (hybrid) does not send it.
3. **The search's dates with `create_DF`: yes.** The page has one date field, so we send that day as `start_date` and `end_date` (none when no date was picked). The ticked tables belong to the date they were found with: a search on another date clears them, so the dates sent always match the tables.
4. **More per table: not needed now.** We show `name`, `rows`, `date` (as "Last written") and `size`, with "—" for `null`. A column list would be welcome later, to let people check a table before ticking it; please treat it as a wish, not a request.
5. **A failed table fails the whole dataframe: yes,** as for HDFS and Elastic, unless `allow_partial_dataframe` is on. We show your `error` beside the table's name.

## What else we built from your contract

- `connection_failed` with status 200 is shown as failed, in plain words. `address_required` and `unsafe_host_address` each have their own sentence.
- Selected results go to `create_DF` exactly as you returned them (all fields), with `kind: "hdfs"`, `type: "array"`.
- An empty keyword is allowed for ClickHouse (every table); for HDFS a keyword is still required.
- Quick panel: the **Hadoop Cluster** card is greyed out while `active_storage_kind` is `"clickhouse"`, and a start with it is blocked with your wording. Your `quick_limit` refusal is still shown if it comes.
- After a reload, a Source window shows the storage it had (its own copy in the tab). When the window has none, we use `active_storage_kind` and `active_clickhouse_address`, as you asked.
- Leaving the Storage page on ClickHouse for the Elasticsearch page closes the ClickHouse connection, as a change of input closes any connection that does not belong to the new input.

## Questions (only what is unclear)

1. **Per window or per session?** Connections are made per Source window (`session_id` is the window's id), but `active_storage_kind` and `active_clickhouse_address` come from the main session's configuration. With two Source windows, one on HDFS and one on ClickHouse, what does the configuration say? Could `GET /session/<main>/status` carry `storage_kind` (and the address) for each source session, so a reloaded window shows its own? Until then each window keeps its own choice, and the configuration is the fallback.
2. **Quick panel freshness.** Does the main session's configuration change (or a socket event come) when a Source window connects ClickHouse? If not, the quick panel greys out the Hadoop card only after the next configuration load. Your refusal covers the gap, so this is a question, not a problem.
3. **Elasticsearch after ClickHouse.** We close ClickHouse before the Elasticsearch page connects HDFS. Please confirm the hybrid search needs the HDFS connection and never reads ClickHouse.
4. **`clickhouse_server_version`.** We read it but do not show it yet. Should it appear somewhere (for example in the connection message), or is it for administrators only?
