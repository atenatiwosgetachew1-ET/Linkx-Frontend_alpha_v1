# Prompt for the Service team: B-52, the Analyst note

Give the block below to the Service (backend) agent as it is. Its answer
should come back as `service-response-b52-2026-11-27.md` in this folder.

---

```text
You are working on the Linkx Service (the backend). The frontend team has built
a feature against a proposed API and needs you to implement that API exactly,
reliably and securely, or tell them precisely where you differ. This is a
national AML project: treat the note text as sensitive personal data.

## What the feature is

The "Analyst note" is a small sticky note in the analyst's workspace (at most
300 words) for quick remarks. The owner's decisions (2026-11-27):
- It is a PRIVATE SCRATCHPAD of one user, not a record. Only that user can
  read or change it. No supervisor, auditor, admin or superuser route may read
  another user's note, whatever permission they hold.
- It follows the user's account to any computer and comes back at every
  sign-in. The browser keeps none of its text.
- It is deleted 30 days after its last change.

## The API (proposed by the frontend; keep these names unless you must change them)

All routes act on the signed-in user ONLY, taken from the authenticated token.
Never accept a user id in the path, query or body.

1. GET /api/v1/me/analyst-note
   200 -> { "text": "...", "version": 7, "updated_at": "<ISO 8601 with zone>",
            "expires_at": "<ISO 8601 with zone>" }
   No note (never saved, cleared, or expired): 200 with
   { "text": "", "version": 0, "updated_at": null, "expires_at": null }.
   IMPORTANT: never answer 404 for "no note". The frontend reads 404/405/501
   as "this Service has no such route" and falls back to keeping the note in
   the browser tab only.
   Send Cache-Control: no-store.

2. PUT /api/v1/me/analyst-note   body { "text": "...", "version": <int> }
   - "version" is the version the client last read (0 when it read none).
   - It matches the stored version: save, version becomes stored + 1 (or 1 when
     creating), expires_at = now + 30 days.
     200 -> { "version": 8, "updated_at": "...", "expires_at": "..." }
   - It does not match (changed in another tab or on another computer):
     409 { "code": "version_conflict", "message": "...",
           "current": { "text": "...", "version": 9, "updated_at": "..." } }
     Do the check and the write atomically (one transaction / compare-and-set),
     so two concurrent saves can never both succeed.
   - Too long: 400 { "code": "note_too_long", "limit_words": 300, "message": "..." }

3. DELETE /api/v1/me/analyst-note?version=<int>
   - Version matches: delete the row (not a soft delete). 200 (an empty or
     {"status":"success"} body are both fine).
   - No note exists: 200 as well.
   - Version does not match: the same 409 version_conflict as PUT.
   The frontend clears a note by DELETE, never by PUT with empty text, but a PUT
   whose text is empty or only whitespace should behave like DELETE.

4. Accounts the Service keeps no note for: the SHARED auto-login account
   (every visitor signs in as the same user, so they would read each other's
   notes) and any other shared or service account. All three routes answer
   403 { "code": "note_not_available", "message": "..." }.
   The frontend then keeps the note in the browser tab only. Tell us how you
   recognise such accounts.

Errors use the usual envelope { "code", "message", ... }. 401 for a missing or
expired token, as everywhere else. A 403 for these routes must carry a code
(the frontend shows nothing for an uncoded 403 here).

## Validation the Service must do itself (never trust the client)

- text: a string. Remove control characters U+0000 to U+001F and U+007F
  EXCEPT tab (U+0009), line feed (U+000A) and carriage return (U+000D). Also
  remove the bidirectional override and isolate controls U+202A to U+202E and
  U+2066 to U+2069 (spoofing). Then:
  - at most 300 words, a word being a run of non-whitespace characters
    (Python: len(re.findall(r"\S+", text)) on a str), else 400 note_too_long;
  - at most 6000 characters, else 400 note_too_long.
  Refuse; do not cut silently. The frontend never sends more than these limits.
- version: a non-negative integer, else 400 { "code": "invalid_field",
  "invalid_fields": ["version"] }.
- Unknown body fields: ignore them.
- Request body larger than 32 KB: 413, as elsewhere.

## Security requirements

1. Authorization: the owner is the authenticated user. Write a test that user A
   can never read, save over or delete user B's note through any route,
   including admin ones.
2. Encryption at rest: encrypt the text field itself (application-level, with
   a key from your key management, rotatable), not only disk encryption.
   Never put the text in a search index.
3. No leaks: never write the text to logs, traces, error reports, audit
   records, metrics or exception messages, at any log level. Scrub it from any
   request-body logging you have for these routes.
4. Audit: record user, action (read / save / clear / refused), time, request
   id, result and the version, NEVER the text.
5. Rate limit per user: about 60 saves a minute is plenty (the frontend saves
   about one second after typing stops, and retries every 10 seconds after a
   failure). Answer 429 with your usual body and Retry-After.
6. Retention: a scheduled job deletes notes whose expires_at has passed; GET
   must already treat an expired note as none even before the job runs. State
   how long deleted text can survive in backups, and make that period known.
7. User removed, deactivated or losing workspace access: delete their note.
8. The frontend may send the last save with fetch `keepalive` while the page
   closes. Same headers as every other request (Authorization bearer token,
   Content-Type: application/json). Make sure CORS and your proxies accept PUT
   and DELETE on this route.
9. No socket events are needed. Do not broadcast note changes.

## What the frontend already does (so you know what it relies on)

- Reads the note at sign-in and each time the note is opened.
- Saves about one second after typing stops, with the version last read.
- On 409 version_conflict: shows "Changed elsewhere" and lets the user keep
  this text (PUT again with current.version) or take the other.
- On a network error or 5xx: keeps the text on screen, says "Not saved,
  retrying", retries every 10 seconds, and warns before leaving the page.
- On 404/405/501, or 403 note_not_available: keeps the note in the tab only.
  If the routes appear later and the user has no note on the Service, the text
  kept in the tab is moved to the Service (PUT with version 0).
- Accepts the response fields at the top level (preferred), or under "note" or
  "results".
- Never sends more than 300 words or 6000 characters.

## Tests we expect you to have

- GET with no note -> 200, text "", version 0.
- PUT version 0 creates (version 1); PUT with the right version updates; a
  stale version -> 409 with current; two concurrent PUTs with the same
  version -> exactly one succeeds.
- DELETE with the right version, with none present, and with a stale version.
- 301 words, 6001 characters, control characters and bidi controls.
- Another user's note is never reachable; the shared auto-login account gets
  403 note_not_available.
- Expired note reads as none; the purge job deletes it.
- The text appears in no log line or audit record (check captured logs).
- Rate limit answers 429.

## Your answer

Reply with a document (service-response-b52-2026-11-27.md) that has, for each
numbered item above (API 1 to 4, validation, security 1 to 9):
- Built / Built with changes / Refused / Later, and why;
- the exact field names, codes and status codes you ended up with, if any
  differ from this proposal;
- how you recognise shared accounts (item 4);
- the backup period (security 6);
- when it is deployed, and the environment to test it on.
Do not rename anything silently: the frontend is already built against these
names.
```
