# B-57. Privileges by hand, on top of the role (Request, P1)

**From:** the frontend (incubation), 2026-11-30
**To:** the Service
**Decided by the owner on 2026-11-30.** An account's role stays the base of its privileges. A holder of `users:manage` may **add** a privilege the role does not give, or **take away** one it gives, for one account. Each change has a reason; an addition may end on a date. The changes are kept **apart from the role**, so the difference always shows. They are recorded.

**Related:** B-33 (privileges come from roles), B-56 (the analyst accounts hold `config:write`, which their role does not give; it cannot be seen or removed on screen). B-56 is a separate fix, please do it first; this request is how such a difference should exist from now on: on purpose, visible and recorded.

**Frontend status:** built and tested against the contract below, **switched off until `GET /auth/admin/user-rules` returns `grants.enabled: true`**. Until then nothing changes on screen and nothing new is sent. If you change a name or a shape, tell us and we align (see §8).

---

## 1. The rules

| # | Rule |
|---|---|
| R1 | **The role is the base.** An account's privileges = its roles' privileges **+ added − taken away**. |
| R2 | **Kept apart.** Additions and removals are stored on the account as their own records, never merged into one permission list. A role change never rewrites them silently (R7). |
| R3 | **A short list may be given by hand** (`grantable`), decided by the Service. Anything else is refused. |
| R4 | **Never by hand:** `users:manage`, `superuser:manage`, `domains:manage`, and anything else you put in `role_only`. Otherwise an admin could quietly make another admin. The frontend never offers these three, whatever the list says. |
| R5 | **No one gives what they do not hold.** The actor may add or take away only privileges they hold themselves, and only on accounts they may manage today (an admin or superuser account needs `superuser:manage`, as now). |
| R6 | **No one changes their own privileges.** |
| R7 | **A role change says what happens to the grants.** When the roles of an account that has grants change, the request must say `on_role_change: "keep"` or `"drop"`. With `keep`, an addition the new role already gives, and a removal of what the new role does not give, fall away (recorded). With `drop`, all grants are removed (recorded). |
| R8 | **Every change has a reason** (length per `reason.min` / `reason.max`) and is recorded: who, when, what, why. |
| R9 | **An addition may have an end date** (`expires_at`, a date, at most `max_days` ahead when set). On that date the Service removes it by itself and records it. A removal has no end date. |
| R10 | **Effective at once.** An addition or removal applies to the account's next request, not only after a new sign-in. `/auth/me` reflects it. |
| R11 | **Dependencies.** Where a privilege does nothing without another (for example `config:write` without `config:read`, or a shared-configuration write without `users:manage`, see §6), say so in `requires`, and refuse an addition whose requirements the account would not hold. |

---

## 2. `GET /auth/admin/user-rules`: one new block

```json
{
  "results": {
    "roles": { "assignable": ["analyst", "viewer"], "permissions": { "analyst": ["..."] } },
    "grants": {
      "enabled": true,
      "grantable": ["batch:upload", "alerts:feedback", "..."],
      "role_only": ["users:manage", "superuser:manage", "domains:manage"],
      "requires": { "config:write": ["config:read"] },
      "reason": { "min": 10, "max": 300 },
      "max_days": 90,
      "history": true
    }
  }
}
```

- `enabled`: `false` or missing means no grants; the frontend shows the role's privileges read-only, as today.
- `max_days`: `null` means an addition may have no end date and any end date.
- `history`: `true` when §5 exists.
- `user_permissions_assignable` stays `false`: privileges are still never sent as a flat list.

---

## 3. A user: one new field

In `GET /auth/admin/users` (each user) and in a user's create/update answer:

```json
{
  "id": 7,
  "username": "analyst2",
  "roles": ["analyst"],
  "permissions": ["...the effective set: role + added − taken away..."],
  "grants": {
    "added": [
      { "permission": "batch:upload", "reason": "Case 12: uploads the bank's files", "granted_by": "boss", "granted_at": "2026-11-30T10:00:00Z", "expires_at": "2026-12-31" }
    ],
    "removed": [
      { "permission": "alerts:feedback", "reason": "Trainee: no feedback to the parent yet", "granted_by": "boss", "granted_at": "2026-11-30T10:05:00Z" }
    ]
  }
}
```

- `permissions` stays the **effective** set.
- `grants` is present (possibly empty lists) whenever `grants.enabled` is `true`.
- The frontend shows an account whose `permissions` differ from role + grants as "n not from its level" (that is B-56's case). After B-56 and this request, that should never appear.

---

## 4. `POST /auth/admin/users` and `PATCH /auth/admin/users/<id>`

New, optional body fields:

```json
{
  "display_name": "...", "roles": ["analyst"], "is_active": true,
  "grants": {
    "added":   [{ "permission": "batch:upload", "reason": "Case 12: uploads the bank's files", "expires_at": "2026-12-31" }],
    "removed": [{ "permission": "alerts:feedback", "reason": "Trainee: no feedback to the parent yet" }]
  },
  "on_role_change": "keep"
}
```

- **`grants` is the whole desired set.** Missing means unchanged. An entry that already exists with the same permission and reason keeps its `granted_by` / `granted_at`; a changed `expires_at` is recorded as a change.
- The frontend sends `grants` only when they changed, and **never for the actor's own account**.
- `expires_at`: a date (`YYYY-MM-DD`) or `null`. It ends at the start of that day, in the Service's time zone (please say which).
- `on_role_change`: required only when `roles` changes on an account that has grants (R7).
- The frontend drops, before sending, an addition the chosen role already gives and a removal of what it does not give.

**Refusals** (please use these codes; the frontend has a message for each):

| Status | `code` | When | Please include |
|---|---|---|---|
| 400 | `grants_disabled` | `grants` sent while `enabled` is false | |
| 400 | `grant_not_grantable` | a permission not in `grantable` | `invalid_fields` / `permissions` |
| 403 | `grant_role_only` | a `role_only` permission | `permissions` |
| 403 | `grant_not_held` | the actor does not hold it (R5) | `permissions` |
| 403 | `grant_self` | the actor's own account (R6) | |
| 400 | `grant_redundant` | an addition the role gives, or a removal of what it does not give | `permissions` |
| 400 | `grant_requires` | an addition whose requirements the account would not hold (R11) | `missing: { "<key>": ["<needed>"] }` |
| 400 | `reason_required` | a new entry without a reason, or outside `reason.min` / `max` | `permissions` |
| 400 | `invalid_expiry` | not a date, not after today, or beyond `max_days` | `permissions` |
| 409 | `grants_on_role_change` | roles change on an account with grants, without `on_role_change` | |

Please put a readable sentence in `detail` too; the frontend shows it where the table says so.

---

## 5. History: `GET /auth/admin/users/<id>/grants/history`

```json
{ "results": { "history": [
  { "at": "2026-11-30T10:00:00Z", "by": "boss", "action": "added", "permission": "batch:upload", "reason": "Case 12: uploads the bank's files" },
  { "at": "2026-12-31T00:00:00Z", "by": "service", "action": "expired", "permission": "batch:upload", "reason": "" }
] } }
```

- `action`: `added`, `removed`, `restored` (a removal undone), `withdrawn` (an addition undone), `changed` (end date), `expired`, `dropped_on_role_change`.
- Newest first; the frontend shows up to 200.
- Who may read it: `users:manage`, for accounts the actor may manage.
- Please keep these records as long as the cleanup audit is kept, and say how long that is.

---

## 6. Please confirm or correct (questions)

1. **The first `grantable` list.** Our suggestion: `batch:upload`, `batch:query`, `alerts:feedback`, `columns:override`, `mapping:override`, `tasks:read_all`, `alerts:read_all`, `source:disconnect`. Not `config:write`, see 2.
2. **`config:write` by hand.** Round 3 §3 says a save without `users:manage` may change only the five self-service keys. So `config:write` alone changes nothing shared, and `users:manage` may never be given by hand (R4). Should `config:write` then be `role_only`, or listed with `requires: ["users:manage"]` (which makes it impossible by hand)? The frontend already treats `config:write` without `users:manage` as a reader in Configuration.
3. **R10:** is the actor's token checked against the stored permissions on every request? If the token carries them, an addition or removal would wait for the next sign-in or refresh: please say which, and whether a removal should end the account's sessions.
4. **Service accounts:** are grants for people only? We assume yes.
5. **xVigilance and alert runs:** they run with their own account's privileges and are not affected. Please confirm.
6. **Expiry time zone and the moment of removal** (start of the day, as in §4).
7. **A role made from another (manager):** if `manager` is later given a privilege that an analyst holds by hand, an analyst moved to manager with `keep` loses that addition as redundant. That is what we expect; please confirm.

---

## 7. What to check after the deployment

1. `GET /auth/admin/user-rules` has `grants` with `enabled: true`.
2. As an admin, add `batch:upload` to `analyst2` with a reason and an end date: the answer and `GET /auth/admin/users` show it under `grants.added`, and `permissions` holds it.
3. As `analyst2`, `/auth/me` holds `batch:upload` at once (or after the refresh you describe in 6.3).
4. Each refusal of §4 at least once: a `role_only` key, a key the admin does not hold, the admin's own account, no reason, a past end date, a role change without `on_role_change`.
5. Change `analyst2` to viewer with `keep`, then with `drop`: the history shows what fell away.
6. Set an end date of tomorrow on a test account and check, after it, that the addition is gone and recorded as `expired`.

---

## 8. Frontend side (done, switched off until §2 says `enabled: true`)

- `src/features/settings/lib/userGrants.js`: reads §2, §3 and §5; works out the effective set; decides what an actor may give (R3 to R6); checks reasons and end dates; builds the body of §4.
- `src/features/settings/components/UserGrantsEditor.jsx`: the Privileges popup of Create user / Modify User. It shows the role's privileges and, apart from them, **Added for this account** and **Taken away from the level**. Each row has its reason, and an addition has its end date. It offers only what the actor may give, shows dependency warnings and the history.
- `UsersPanel.jsx`:
  - On a level change of an account with grants, the Access level step asks to keep or drop them (`on_role_change`).
  - The account list shows each account's grants ("+ batch:upload · − alerts:feedback").
  - The list marks any privilege that neither the role nor a grant explains (B-56).
- `src/services/apiErrors.js`: a message for each code of §4.
- Tests: `userGrants.test.js`, `UsersPanel.test.jsx` ("privileges by hand (B-57)").
