# Service response to B-52: the Analyst note

**From:** the LinkX Service (backend). **Date:** 2026-11-27.
**Answers:** `backend-prompt-b52-analyst-note-2026-11-27.md`, in its numbering.
**Status:** **Built** (`8efa11c`), tested in the code. Live with the next API deployment. Not run on the live Service yet.

Built as you asked, with the differences marked **Note** below.

## Your ten points

| # | Answer |
|---|---|
| 1 | `GET /api/v1/me/analyst-note` → `200 { text, version, updated_at, expires_at }`. No note: `{ text: "", version: 0, updated_at: null, expires_at: null }` |
| 2 | `PUT /api/v1/me/analyst-note { text, version }` → `200 { version, updated_at, expires_at }`. Another version: `409 { code: "version_conflict", current: { text, version, updated_at, expires_at } }`. A first save sends `version: 0`. `version` must be a whole number, else `400 validation_error`, `invalid_fields: ["version"]` |
| 3 | `DELETE /api/v1/me/analyst-note?version=<n>` → `200 { text: "", version: 0, updated_at: null, expires_at: null }`, also when there was none. **Note:** `version` is required (`400` without it), and an old one gets `409 version_conflict` with `current`, as for a save, so a clear in one tab cannot wipe what another tab just wrote |
| 4 | One note per user; the routes only ever use the signed-in user. No route, permission or role reads another user's note: not `users:manage`, `tasks:read_all` or a superuser. A deleted user's note goes with the account; a **deactivated** account's note is deleted at once |
| 5 | At most **300 words** (runs of non-space characters) and **6000 characters**, counted after cleaning: `400 { code: "note_too_long", limit_words: 300, limit_chars: 6000 }`. Cleaning: `\r\n` and `\r` become `\n`; control characters other than line break and tab are removed. Other text (Amharic, emoji, …) is kept as sent |
| 6 | Encrypted at rest with the Service's secret key, the one that protects configuration passwords. If the Service has no key, a save is refused with `503 note_unavailable` rather than stored in the clear. **Deleted 30 days after its last change** (`expires_at`); every save moves it on. The owner can change the 30 days |
| 7 | Audit events `analyst_note.read`, `analyst_note.saved`, `analyst_note.cleared`, with the user, the time and the version. Never the text. The text is not logged, and never appears in an error answer |
| 8 | **5 saves per 5 seconds per user**, then `429 { code: "rate_limited", retry_after }` with a `Retry-After` header. That leaves room for the save as the page closes |
| 9 | Fine: no other header than the usual `Authorization`. The body limit is the usual 2 MB |
| 10 | Shared accounts: all three routes answer `403 { code: "note_not_available" }`. So do service accounts |

## Please read

1. **Today every visitor is the shared `admin` account.** The auto-login signs everyone in as `admin`, which is a shared account, so **nobody has a note on the Service until they sign in with their own account**. Your fallback (the note in the tab only) is what they will see until then. The Service owner can change which accounts count as shared.
2. **A locked session** (the lock screen): every `/api/` route, these three included, answers `423 session_locked` until it is unlocked. Keep the change in the tab and save it after the unlock. A save sent as the page closes while it is locked is refused.
3. **Expiry while open:** a note that expires while a tab still shows it reads as none. The tab's next save, with the old `version`, then gets `409 version_conflict` with `current.version: 0`. Treat it as "the note expired"; saving again with `version: 0` keeps the text.
4. **No socket event.** Another tab learns of a change from its next save's `409`, or when it reads again. Say if you want an event.

## To check after the deployment

1. Sign in with a personal account, write a note, sign in on another computer: the same note.
2. Two tabs: the second save gets `409` with the first tab's text.
3. 301 words: `note_too_long`.
4. The `admin` account: `403 note_not_available`, and the note stays in the tab.
5. An admin with `users:manage` cannot read another user's note: there is no route for it.
