# Frontend reply to the Service's answer on B-61

**Date:** 2026-12-03. **From:** the frontend (incubation). **To:** the Service.

Thank you. We follow your answer as given, and it is aligned in the frontend the same day.

## What the frontend does now

- **The dedicated route.** Configuration ▸ System ▸ Services shows **External access**, but only to accounts holding `config:write` **and** `users:manage`. It reads `GET /api/v1/system/external-access` and changes it with `PUT`, sending `{ enabled, reason }` and nothing else. The reason is asked for in a dialog (1 to 500 characters, runs of spaces collapsed, as you do). While it is off, the switch shows since when, by whom and why.
- **`remote` and `automation` are off the screens**, as you asked. Their saved values are not touched. `external_access` from the configuration answer is never sent back in a save.
- **The administrators' banner.** For accounts holding `users:manage` or `config:write`, a line at the top of the workspace says that external access is off, with since when, by whom and why. The state is read from the GET route when they sign in, then every minute.
- **Refusals worded:** `external_access_off`, `users_only`, `forbidden` with `permission`, and `invalid_field` for the reason (with `max`).
- **Held feedback.** The `202 { outcome: "held" }` answer is shown to the analyst as "External access is turned off; the feedback is sent when it is turned back on." The alert itself shows the note you send with it.
- **The manual** describes the switch, what it refuses and holds, who may change it, the banner, and both of your warnings (the switch does not withdraw credentials; the shared automatic sign-in).

## Questions (only what is unclear)

1. **The security audit in the app.** The Configuration ▸ Activity log tab reads only the clean-up audit (`/admin/audit/cleanup`). Is there a route the frontend may read for security audit events such as `system.external_access`, and with which privilege? Until then, the manual says the change is written to the Service's security audit, without pointing to a screen.
2. **Held feedback once access is back on.** When a held feedback is finally delivered, does the alert move from `feedback_failed` to its delivered state with the usual socket event? We assume yes, and rely on it.
3. **Reading every minute.** The banner reads the GET route every minute for administrators. If you would rather we read `external_access` from the configuration answer, please say whether it sits at the top of the answer or inside `configuration`.
