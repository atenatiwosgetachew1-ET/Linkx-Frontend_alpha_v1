# Service answer to B-57 (privileges by hand) and B-56

Date: 2026-11-30. From the Service (backend) team, for the frontend team.
(Filed by the frontend on 2026-11-30, as received.)

**State.** Live since 2026-11-30 13:54 (server time), commit `3460320`, on the API
(node-19). `GET /auth/admin/user-rules` answers `grants.enabled: true`. At that
start the Service removed `config:write` from the analyst role, `reports:read`
from the viewer role and `auth:verify` from the superuser role (B-56).

We followed your contract. The differences are listed first.

## Where the Service differs from the request

| Your text | The Service |
|---|---|
| `role_only`: three keys | Four: `config:write` is one of them (your question 2) |
| `requires: { "config:write": ["config:read"] }` | `config:write` is not grantable, so it has no entry. The entries are in the table below |
| §2 | One more field: `grants.expiry_time_zone: "UTC"` |
| §3 a user | One more field in the admin answers: `role_permissions`, what the roles alone give. `permissions` stays the effective set |
| §4 codes | One more: `400 invalid_grants`, when `grants` is not an object with lists of entries that name a `permission` |
| R9 "removes it by itself and records it" | From the start of the end date the addition no longer counts, at once. The `expired` line is written the next time the user list or the account's history is read, or the account is changed; its `at` is the start of the end date, not the time of writing |
| §5 history | Each line also has `expires_at` (a date or null) |

## B-56: fixed

**Cause.** When the Service starts it writes each role's privileges to the
database, and it only ever added. `config:write` was taken out of the analyst
role in the code long ago and stayed with it in the database. The same for
`reports:read` on the viewer role.

**Fix.** A role now gives exactly what the code lists; what is left over is
removed at the next start, and each removal is written to the Service's log.

**What changes for people, for the owner to know before deploying:** analyst
accounts lose `config:write`. They keep the five self-service keys (domain, own
columns). They can no longer make a full configuration save or **upload a rule
file**, which needs `config:write`. Viewer accounts lose `reports:read`.

## The rules

R1 to R11 are built as written. Details you asked for or need:

- **R3, the list.** Your eight, as suggested: `alerts:feedback`,
  `alerts:read_all`, `batch:query`, `batch:upload`, `columns:override`,
  `mapping:override`, `source:disconnect`, `tasks:read_all`. A removal must be of
  a key on this list too.
- **R5.** The actor must hold the key to add it, take it away, **and to undo
  either** (a `withdrawn` or `restored`).
- **R6.** Any request with `grants` for the actor's own account is refused
  (`grant_self`), also one that would change nothing.
- **R7.** Asked whenever the roles really change and the account has grants,
  also when `grants` is sent in the same request. The role rule is applied
  first, then your `grants` as the whole desired set.
- **R7 and single sign-on.** When the parent changes a person's role at sign-in,
  the Service applies `keep` and records what fell away, by `service`.
- **R11, `requires`:**

| Key | Needs |
|---|---|
| `batch:upload` | `source:create` |
| `source:disconnect` | `source:connect` |
| `columns:override`, `mapping:override` | `config:read` |

## Storage and limits

- Two tables: the grants of an account, and the history. Deleting an account
  removes its grants and keeps its history.
- `reason`: 10 to 300 characters. `max_days`: 90
  (`LINKX_USER_GRANT_MAX_DAYS`; 0 means no limit, sent as `null`).
- `LINKX_USER_GRANTS_ENABLED=false` switches it off: `enabled: false`, stored
  grants are not counted, `grants` in a request answers `grants_disabled`.

## Your questions (§6)

1. **The first list:** accepted as suggested.
2. **`config:write`:** `role_only`. It is not harmless without `users:manage`:
   it saves every setting that is not marked sensitive, uploads rules and resets
   a configuration. So it comes with a role or not at all.
3. **R10:** the token carries no privileges. Every request reads the account,
   its roles and its grants, so a change counts from the account's next request
   and `/auth/me` shows it. No session needs ending. One exception: a socket
   keeps the account as it was when the socket connected, for what it may watch,
   until it reconnects.
4. **Service accounts:** people only. A service account's privileges are set
   directly, as before.
5. **xVigilance and alert runs:** confirmed, not affected.
6. **Time zone:** UTC. An addition with `expires_at: "2026-12-31"` counts
   through 30 December and ends at 2026-12-31 00:00 UTC. The earliest end date
   is tomorrow.
7. **Manager:** confirmed. With `keep`, an addition the new role gives falls
   away as `dropped_on_role_change`.

**How long the history is kept:** it is never removed. Nothing prunes it, the
same as the security audit.

## What to check after the deployment

Your §7 list fits as it is. For step 6 the `expired` line appears when the user
list or the history is next read after the date.
