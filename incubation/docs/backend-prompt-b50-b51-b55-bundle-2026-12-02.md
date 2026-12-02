# B-50, B-51, B-55: three requests in one handover

**From:** the frontend (incubation), 2026-12-02
**To:** the Service

Three requests written earlier and not yet sent, bundled so they arrive together. They are independent: answer and deliver them in any order. None of them changes an existing request or answer; each adds something.

| Item | What | Priority | Written |
| --- | --- | --- | --- |
| **B-50** | Tasks ended per day, counted by the Service | P3 | 2026-11-26 |
| **B-51** | Each user's language, and a code on every message | P2 | 2026-11-27 |
| **B-55** | Each user's own inactivity times | P3 | 2026-11-29 |

---

# B-50. Tasks ended per day, counted by the Service (P3)

## Why

The System panel shows "tasks ended, last 7 days" as a chart. The app counts it from the tasks it holds, which are the last 50 (`MAX_TASKS` in `taskRegistry.js`). For a busy analyst, and for a supervisor's "All tasks", the earlier days of the week can come out short. The panel says so on the card when that may be the case, but it cannot give the true count.

## What we ask

A count by day:

```
GET /api/v1/tasks/summary?scope=mine|all&days=7
→ 200 {
    "time_zone": "Africa/Addis_Ababa",
    "days": [
      { "date": "2026-11-26", "completed": 12, "failed": 1, "terminated": 2 },
      …
    ]
  }
```

- `scope=all` needs `tasks:read_all`, as `GET /api/v1/tasks` does. Without it, `403` as there.
- `days`: 1 to 31; default 7. One entry per day, oldest first, including days with zeros.
- Days in the Service's time zone, named in the answer.
- Running tasks are not counted: only those that ended (completed, failed, terminated; `expired` and `job_lost` count as failed, or give them their own fields, and say which).

## Please answer

1. The route and its exact shape, if different.
2. How `expired` and `job_lost` are counted.

**Frontend until then:** the chart counts what the app holds, with the note. Once the route is live it reads it instead.

---

# B-51. Each user's language, and a code on every message (P2)

## Why

The frontend is becoming multi-language: **English, Amharic, Afaan Oromo and Tigrinya** first, more later, chosen by each user for themselves. The plan is in `multi-language-delivery-plan.md`. Some of its decisions (§1) are still the owner's; they concern the frontend's wording and do not block the four parts below.

## What we ask

1. **The user's language.** A `preferred_language` on the user, as a BCP 47 tag (`en`, `am-ET`, `om-ET`, `ti-ET`), returned with the signed-in user (`/auth/me` and the sign-in answer) and changeable by the user themselves, for example `PATCH /api/v1/me { "preferred_language": "am-ET" }`. The Service accepts only tags from a list it holds, and says which, so the two lists match. Unknown tag: `400 { code: "unsupported_language", supported: [...] }`.
2. **A code on every message a user may see.** Refusals, `detail` texts and socket notices carry a stable `code` and named `params`, for example `{ "code": "session_limit", "params": { "limit": 3 }, "detail": "All analysis sessions are in use." }`. The frontend translates by `code`; the English `detail` stays as the fallback. Many refusals already have a code; this asks for all of them, socket notices included.
3. **Names compared in a normalized form.** Display names that must be unique (domains, users, service accounts) compared after NFKC normalization, case folding and treating look-alike characters as the same, so names that only look alike are refused (`409 { code: "name_in_use" }` as today).
4. **Locale-neutral values in exports and records.** Exports and audit records keep ISO 8601 times with time zone, codes and raw numbers, never text formatted for one language.

## Please answer

1. The field, the route to change it, and the supported list.
2. Which user-visible messages have no `code` today, and when they will.
3. Whether part 3 changes any name that already exists, and how clashes found would be handled.

**Frontend until then:** the choice is kept per user in the browser; a Service message without a code is shown as it arrives, under a translated general line.

---

# B-55. Each user's own inactivity times (P3)

## Why

**Owner's decision 2026-11-29:** the idle warning, lock and sign-out times are a personal preference, like the theme, that any signed-in user sets for themselves. The session policy (`/auth/session-policy`, changed with `config:write`) stays the organisation's and is the **ceiling**: a user may choose shorter times, never longer, so an idle workstation still locks within the organisation's limits.

Today the frontend keeps a user's times in the browser (Settings ▸ Preferences ▸ Inactivity), so they do not follow the user to another computer.

## What we ask

1. `GET /api/v1/me/idle-preferences` → `{ "idle_warning_ms": …, "idle_lock_ms": …, "max_idle_timeout_ms": … }`, each `null` when the user has set none (the policy's then applies). Any signed-in user, for themselves only; never another user's.
2. `PUT /api/v1/me/idle-preferences` with the same fields (`null` clears one). A value above the policy's is refused, `400 { code: "above_policy", field, max }`, rather than lowered silently; values out of range are refused as the policy route does.
3. Please say whether the Service itself acts on these times anywhere. As we understand round 2, it does not lock or sign out on its own; if so, nothing else changes on your side.
4. The shared auto-login account: one preference for every visitor would be wrong. Answer `403 { code: "not_available" }` for it; the frontend keeps that account's times in the browser.

## Please answer

1. The routes and shapes, if different.
2. Point 3.

**Frontend once done:** reads the times at sign-in and saves them there instead of the browser; keeps the browser copy only for the shared account.
