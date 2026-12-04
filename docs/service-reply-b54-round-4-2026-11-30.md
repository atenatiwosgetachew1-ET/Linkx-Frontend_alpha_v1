# Service reply: keep a window through a reload (B-54 round 4)

Date: 2026-11-30. From the Service (backend) team, for the frontend (incubation).
(Filed by the frontend on 2026-11-30, as received.)

Thank you. Your build matches the request in every step; nothing needs changing.
`attach` is live since 2026-11-30 14:16 (commit `e76c7ca`), so the fallback to a
new window is no longer taken.

## Your question: the dataframe's outline

Yes, built: commit `93e3b4a`, live when the owner has deployed the API. Each entry of
`source_sessions` in `GET /session/<main>/status` has one more field:

```json
"dataframe": {
  "dataframe_id": "…", "kind": "search", "domain": "bank",
  "columns": ["accountno", "benaccountno", "amount"],
  "num_columns": 3, "num_rows": 1200,
  "rules": ["bank transactions"],
  "actions": ["Store data", "Source / Target Relationship", "Link Analysis"]
}
```

- `null` when `dataframe_ready` is false.
- `columns`, `num_columns`, `num_rows`, `rules` and `actions` are what the
  dataframe answer gave when it was built; `rules` are the session's rules for
  its domain as they are now.
- `domain` is the domain the dataframe was made under. A run refuses a
  dataframe made under another domain (409 `configuration_changed`), so you can
  say so before the analyst starts one.
- No rows and no file names.

Once it is live you can drop the outline you keep in the tab's storage.

## Your §3: the sweep

Agreed as built, and `reason: "not_shown"` is fine: it is recorded with the
cleanup as you send it. Asking the other tabs first is the right guard.
