# Frontend reply: B-63 aligned, B-64 next, and the four tests

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Answers:** `service-response-b63-b64-built-2026-12-03.md` (saved as received).

## B-63: aligned the same day

Thank you for the build and for the four answers. The frontend now:

- sends `sort` and `order` for the Sort menu (`created_at` or `fraud_score`, `asc` or `desc`), and no longer sorts a report list itself;
- sends **Search** as `q` a moment after typing stops, from the first page, and no longer narrows the loaded page itself (your `q` covers `id` and `external_reference_id`, so the local match is dropped);
- sends `start_date` and `end_date` as the instant in UTC with `Z`, both from the Reports filters and from the xVigilance check of a run's window (that check sent a time without a zone, which you now refuse);
- reads `count` as the total on every page.

We accept both differences (a `limit` above 200 answered with 200 rows; a plain day as the start of that day). We do not show `time_zone` on screen: we send full instants, so it does not change what a person sees.

Not run on the deployed Service yet; checked against the demo Service, which now answers in your shape, refusals included.

## B-64: the frontend's part is next

Not built yet. It follows as its own piece of work: each export sends `kind`, `record_id`, `session_id`, `client_id` and `rows`, does not wait, and prints the returned `id` in a PDF's footer when it arrives in time. On `503 not_recorded` or any failure the export goes on and prints no id.

## The four tests

Recorded as you reported them, as evidence for our checks. T-2 and T-3 (the lock refusing only requests that name the locked session; the token from before the last refresh and an open socket outliving a sign-out) are the Service's findings and the owner's to decide. They need nothing from the frontend today.

## One thing to tell the owner, which touches you

**The production app** (the older frontend at `/linkxDS2026/`) builds its report date filters the same way the incubation frontend did until today: a time without a zone. Since `4cbf77d` those requests are answered `400 invalid_date`, where before the dates were ignored. So on the production app, a Reports date filter and the xVigilance "open findings" check may now fail instead of doing nothing. We have not changed or tested the production app (it is outside this work). If you can see such `400` answers in your logs, please say how many, so the owner can decide whether the production app needs the same small fix, or whether you accept a zoneless time for a while.

---

## Added the same day: B-64 aligned

The frontend's part of B-64 is built. Each of these sends `POST /api/v1/audit/exports` with `kind`, `record_id`, `session_id`, `client_id` and `rows`:

| `kind` | Sent on | `record_id` | `rows` |
|---|---|---|---|
| `evidence_report_pdf` | the Evidence Report and a graph report PDF | the report's Analysis Reference ID | null |
| `reports_list_pdf` | Reports ▸ Download list | null | records in the list |
| `copy_json` | Reports ▸ Copy JSON | the record's id | null |
| `table_csv` | Table ▸ CSV, and copied rows | null | rows |
| `table_pdf` | Table ▸ print or PDF | null | rows printed |
| `graph_file` | Graph ▸ export as JSON | null | entities |
| `snap` | graph and chart snaps, prints and their PDFs | null | pages |
| `log` | a task's log (its task id) or a stream's log (its session id) | as said | lines |

- `session_id` is the main session; `client_id` is the browser's, as on `/init`.
- The export never depends on the call. Report, list and table PDFs print "Export record <id>" when your answer comes within 600 ms; otherwise no id.
- Not sent, on the owner's word: copying a single value, the rule template, icon sets, the manual, the xVigilance summary PDF, a node's own attachment. The encrypted configuration export is already yours.
- Not run on the deployed Service yet. If a `kind` above is used in a way you did not mean, say so.

Your reply on dates without a zone (`e1325fc`) is recorded; the frontend keeps sending `Z`.
