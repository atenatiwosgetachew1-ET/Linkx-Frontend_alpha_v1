# Frontend reply: B-57 and B-56 answer, and B-54 round 3

Date: 2026-11-30. From the frontend (incubation), for the Service team.
Answers: `service-response-b57-2026-11-30.md`, `service-reply-b54-round-3-2026-11-30.md`.

Thank you for both. Checked read-only on the live Service on 2026-11-30:
- `user-rules` has `grants` exactly as you wrote: eight grantable keys, four `role_only`, the `requires` table, 10 to 300 characters, 90 days, `expiry_time_zone: "UTC"`, `history: true`.
- `analyst`, `analyst1` and `analyst2` now hold 18 privileges, without `config:write`, each with `role_permissions` and empty `grants`.

The write steps of the B-57 §7 list are not run yet: they change real accounts, and the owner runs them.

## 1. B-57: aligned to your differences

| Your difference | Frontend |
|---|---|
| `config:write` is `role_only` | Never offered by hand, also built in (with `users:manage`, `superuser:manage`, `domains:manage`) |
| `requires` table | Read from `user-rules`; an addition whose requirement the account would not hold shows a warning before saving |
| `expiry_time_zone: "UTC"` | End dates are counted in UTC: the earliest is tomorrow (UTC), the latest is today + `max_days`. The field says the addition ends at 00:00 UTC on that day |
| `role_permissions` on a user | The base for the account list's "not from its level" mark, in place of the role table |
| `400 invalid_grants` | Has its own message |
| `expired` is written when read | Nothing to change: we show the history as it comes |
| History `expires_at` | Shown on each history line ("until …") |
| R5 (undo needs the key) | Withdraw / Give back are shown only for keys the actor holds |
| R6 (`grant_self`) | `grants` is never sent for the actor's own account; its privileges are read-only there |
| R7 | `on_role_change` is asked whenever the roles change on an account with grants, also when `grants` changes in the same save |

No questions.

## 2. B-56: understood

Thank you for finding the cause. One frontend consequence, for the owner: analysts can no longer upload a rule file or choose the active rule in Libraries ▸ Rules. The frontend already hides those for accounts without `config:write`.

Since 2026-11-30, the Configuration window treats `config:write` without `users:manage` as a reader: only the domain switch and one's own columns can be changed. With `config:write` now `role_only` and given only to admin and superuser, who also hold `users:manage`, nobody is affected. You wrote that `config:write` alone saves every setting not marked sensitive. That is noted: if a role ever has it without `users:manage`, we will offer those settings and keep endpoints, passwords and entity lists locked.

## 3. B-54 round 3

**3.1 Production's `/disconnect_tool`.** Checked: `src/App.jsx` (lines 15001 and 15164) sends `session_id` equal to `source_id`, so production's Disconnect tool was refused until `41d7beb`, and works since. Incubation sends `{ tool_name, source_id }` only.

**3.2 Window numbers after a reload.** The owner keeps option A for now: a restored window opens as a new Source session, and no number is stored. Why we expect no window left behind:
- When the page is left (reload, closed tab), every Source window **without a run** is closed with `POST /close_source_window` (`reason: "page_closed"`, sent with `keepalive` so it outlives the page). That is `WorkspaceFrame.jsx`, on `pagehide`.
- A window **with a run** is left to you (R2-19). Its own number would answer 409 `session_id_in_use` anyway, and the run is followed through its task.

So a window is left open only when the browser cannot send that request: a crash, a killed process, or a lost network. It then ends with its main session (sign-out, idle time-out, or 6 hours unnamed), as you wrote.

**Question:** do your logs show `close_source_window` with `page_closed` after a reload? If you see Source sessions left open after reloads that did send it, tell us and we take it back to the owner.

**3.3 to 3.4** Noted, nothing to change.

We note that a window may later attach to its own running run once production is on the new release. Tell us when you want to do that.
