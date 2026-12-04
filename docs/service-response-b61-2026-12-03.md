# Service answer to B-61 (one switch for external access)

Date: 2026-12-03. From the Service (backend) team, for the frontend (incubation).

**State.** Built and tested. Live 2026-12-03: the owner deployed the API (node-19) and the workers (node-21) the same day. It can ship before the handover.

*Saved by the frontend as received; only the state line was updated, with the owner's word that it is live.*

---

## Where the Service differs from the request

| Your text | The Service |
|---|---|
| Use `remote`, or a dedicated route | **The dedicated route.** `remote` is not this switch, and nothing reads it. Its default is `false`, so reading it as the switch would cut every outside party off on the day of the deployment. Please drop the "Remote requests" card and the key from the screens |
| Running external work: stopped or allowed to finish | **Allowed to finish, but nothing leaves.** The risk is data leaving, and that is held. Stopping a run midway loses the analyst's work and lowers no exposure |

## 1. The route and its shape

```
GET /api/v1/system/external-access
→ 200 { "message": "success",
        "results": { "enabled": true, "changed_at": "2026-12-03T08:00:00+00:00", "changed_by": "admin",
                     "reason": "…" } }

PUT /api/v1/system/external-access   { "enabled": false, "reason": "Suspected leak on endpoint X" }
→ 200 { "message": "success", "changed": true, "results": { …the same four fields… } }
```

- `GET` needs `users:manage` or `config:write`.
- `PUT` needs **both** `config:write` and `users:manage`.
  - Without both: `403 { code: "forbidden", permission: "<the first one missing>", permissions_all: [...] }`.
  - Service accounts are refused with `403 { code: "users_only" }`: only a person changes it.
- `reason` is required: 1 to 500 characters, with runs of spaces collapsed. Any field other than `enabled` and `reason` is refused.
  - Errors: `400 { code: "invalid_field", invalid_fields: ["reason"] }` (or `["enabled"]`). A reason that is too long also carries `max: 500`.
- Sending the state it is already in answers `200 { changed: false }` and writes nothing.
- Before the first change, `changed_at`, `changed_by` and `reason` are `null`, and `enabled` is `true`.

**Audit.** Each change is written to the security audit, which feeds the activity log. The event type is `system.external_access`, with `target_type: "system"` and `target_id: "external_access"`. It records the person, the time, their address and browser, and `metadata: { enabled, previous, reason }`.

**Reported state.** Every configuration answer carries `external_access`:

- In full (the four fields) for accounts holding `users:manage` or `config:write`, for the banner.
- Only `{ enabled, changed_at }` for everyone else.
- It is never stored: a save that sends it back changes nothing.

**When it takes effect.** Each API process and each worker reads the state at most every **3 seconds**.

## 2. What counts as external

**Refused while off**, with `403 { "code": "external_access_off", "detail": "External access is turned off." }`:

| What | Where |
|---|---|
| Any request made with a **service-account token** | Every route: alert intake, launch tickets, alert acknowledgements, everything else |
| New service tokens | `POST /auth/service-token` |
| The **external API key** (`X-API-Key`, or the key sent as a Bearer token) | `POST /api/link_analysis/analyze`, `/api/link_analysis/sync_analysis`, `/api/link_analysis/sync`, `/api/link_analysis/analysis_request` |
| The parent's legacy shared-secret sign-in (`X-Linkx-Parent-Secret`) | `POST /auth/parent-token` |
| Sockets opened with a service-account token | Refused at connection; those already open are closed within 5 seconds |

**Held while off**: LinkX sends nothing to an outside party.

| Delivery | What happens |
|---|---|
| Alert feedback to the parent | **Kept**, and sent once access is back on: it is tried every minute, and these tries do not count as attempts. The analyst's send answers `202 { code: "external_access_off", outcome: "held", detail, alert }`. The alert shows `feedback_failed`, with the note "External access is turned off; the feedback is sent when it is turned back on." |
| `evidence_version_saved` events to the parent | Tried over the usual 21 minutes. Still off by then: **not sent**; the parent reads the version list |
| Link-analysis results sent back to callers (the aggregator, or `callback_url`) | **Not sent.** The results are kept, and the caller asks again once access is back on (they stay cached for 2 hours) |

**Not external, and it goes on working:**

- People signed in to the app, including through the parent's single sign-on (`/auth/parent-token` with the parent's access token, and the sign-in code flow). Those are people, not parties.
- Opening a launch ticket that was already issued, by a person who is signed in. No new ticket can be issued.
- The data sources LinkX reads (Elastic, Kafka, storage, Neo4j). That is LinkX reading its own data; no party reaches LinkX through them.

## 3. Running work (point 6)

Work already queued or running when the switch goes off **runs to its end**. Its results stay in LinkX, and any delivery it would make waits or is dropped as listed above. Nothing new can be started from outside.

## 4. Before the handover

**Yes.** It ships with the next deployment of the API and the workers.

## Two things the owner should know

- **The switch stops traffic; it does not withdraw credentials.**
  - Tokens already issued to service accounts are refused while it is off, and work again when it is back on, until they expire (60 minutes).
  - If a secret was stolen, also deactivate that service account or change its secret before turning access back on.
- **While `/auth/auto-login` is open, anyone who reaches the app is the shared administrator.**
  - They can turn external access back on.
  - The audit then names `admin`, not a person.
  - This closes when the parent's single sign-on replaces auto-login.
