# Service answer to B-68 (STR feedback says when the results were modified)

Date: 2026-12-03. From the Service (backend) team, for the frontend (incubation).

**State.** Built and tested. **Not live yet**: it waits for the owner's deployment of the API. Do not send
`results_modified` before we say it is live (see question 1).

## Your questions

1. **Unknown fields are not refused today; they are dropped without a word.** Sent now, `results_modified`
   would be accepted and silently lost.
   - From this deployment it is read as a field.
   - `true` or `false` are accepted; absent means `false`.
   - Any other value is `400 validation_error` ("results_modified: must be true or false").
2. **The parent's contract has no such field yet.** We cannot tell whether their receiver ignores a field it
   does not know or refuses the delivery. A refusal would block feedback that works today, so:
   - It is **stored and shown in LinkX from this deployment**.
   - It is **sent to the parent only once they confirm**: the owner then sets
     `LINKX_PARENT_FEEDBACK_RESULTS_MODIFIED=true` on the API.
   - From then on, every delivery carries `"results_modified": true | false` at the top level, next to
     `verdict`.
   - We will put this to the parent's team.
3. **Taking your word.**
   - The Service keeps no record of an alert's results being saved from the windows. Versions exist only for
     Service evidence (B-53), so we cannot work it out ourselves.
   - The graph image, tables and charts in the feedback come from the browser anyway; the flag describes them
     and comes from the same place.

## Where it shows

- **The feedback record:** kept with the stored feedback, and in its summary.
- **The alert:** each STR alert record (Reports ▸ parent list, `GET` of one alert, the feedback answer, the
  `parent_alert_updated` socket event) carries `results_modified`:

| Value | Meaning |
|---|---|
| `true` / `false` | What the delivered feedback said |
| `null` | No feedback delivered yet (still held, failed or never sent), or feedback sent before this deployment, which did not record it |

Other reports do not carry the field; Service evidence keeps its own **Modified** marks (B-53).

Nothing else in the feedback changes. A repeat send of feedback stored before this deployment is still
recognised as the same feedback.
