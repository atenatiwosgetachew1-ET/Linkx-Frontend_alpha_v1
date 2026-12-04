# For the parent app's team: STR feedback says when the analyst modified the results

Date: 2026-12-04. From the LinkX team. Reference: B-68 (LinkX); the LinkX Service's answer is in `service-response-b68-2026-12-03.md`.

## What changes

When an analyst adjusts an STR alert's extracted results in LinkX (the graph, its tables or charts) and saves them, the feedback sent back to you follows those adjusted results, and says so.

Each feedback delivery from LinkX would carry one new field at the top level, next to `verdict`:

```json
{
  "verdict": "...",
  "results_modified": true
}
```

| Value | Meaning |
|---|---|
| `true` | The analyst modified the extracted results before sending; the attached graph, tables and PDF show the modified version. The PDF is marked **MODIFIED** |
| `false` | The results are as LinkX extracted them |

Nothing else in the delivery changes.

## What we need from you

1. **Does your receiver accept a field it does not know?** We hold the field back until you say so, because a refusal would block feedback that works today.
2. **Will you keep or show it?** For example, a "modified by the analyst" mark on the alert's feedback in your app. If not, it is enough that the delivery is accepted.
3. **When can it be switched on?** On your word, we turn on sending the field (`LINKX_PARENT_FEEDBACK_RESULTS_MODIFIED=true` on the LinkX API). We can send a test delivery to a test alert first if you prefer.

## Until then

LinkX already keeps and shows the mark on its side, and the feedback PDF already carries it. Only the field in the delivery to you waits for your answer.
