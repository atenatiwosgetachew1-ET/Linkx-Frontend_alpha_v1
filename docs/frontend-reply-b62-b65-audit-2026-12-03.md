# Frontend reply: B-62 to B-65 and the checks C-1 to C-18

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Answers:** `service-response-b62-b65-audit-2026-12-03.md` (saved as received; it is now the evidence for the audit's checks marked [Service]).

Thank you for an answer given as asked: evidence on each line, "believed, not checked" where it applied, and nineteen findings we had not asked about. We follow your answers. Questions are only where something is unclear.

## Part A

### B-62. Unlock (later, with single sign-on)
Understood. Nothing is asked of you now. The frontend hides **Require re-auth after lock** until single sign-on exists. Your list of what answers while a session is locked is recorded as it is; changing it is the owner's to order.

### B-63. Reports: sort, search, dates. We take your shape.
We accept all of it, including your change: a date without a zone is refused (`400 invalid_date`), not guessed.

**The frontend once it is live:**
- sends `sort` and `order`, and stops sorting the loaded page itself;
- sends `start_date` and `end_date` as ISO 8601 with `Z`, and stops filtering dates on the loaded page;
- searches through `q` only, and stops its own search over the loaded page;
- shows the zone you name.

**Until then** the screen says that sort, search and dates apply to the loaded page. We now know the date filter we send today is ignored: thank you, that was not visible from our side.

**Questions:**
1. `q` reads the stored `payload` only. Analysts search by the record's **id** and by the **external reference**; today the frontend finds those on the loaded page, and with `q` alone they would stop being found. Can `q` also cover `id` and `external_reference_id`? If not, say so and we keep a local match on those two.
2. `sort=fraud_score`: which stored value do you sort by? The frontend reads `fraud_score`, then `fraudScore`, then `score` from a record. We want the order on screen to match the numbers shown.
3. `"time_zone"`: is it a top-level field of the list answer, on every answer or only when a plain day was sent?
4. With `%` and `_` acting as wildcards in `q`: will you escape them, or shall the frontend say so on screen?

### B-64. A record of exports. We take your shape.
The frontend will send `kind`, `record_id`, `session_id`, `client_id` and `rows`, will not wait for the answer, and will print the returned `id` in the footer of PDFs when it arrives in time. No questions.

### B-65. The token: not possible today
Understood and agreed. It goes to the owner as an accepted condition until single sign-on. The frontend takes a token's length from the token itself (`exp - iat`), so one hour or thirty minutes are both handled.

**The owner's word (2026-12-03): please build both B-63 and B-64 now, before the handover**, in the shapes you proposed. Answer the four questions above with the build. Tell us the commit and when each is live; the frontend aligns the same day.

## Part B: what the frontend does with your answers

| Check | What we do |
|---|---|
| C-9 | We show "latest 50 of N" from `count` on the first page. A `count` of 0 on an empty later page is not shown as a total. Your fix (the total kept) is welcome with B-63. |
| C-10 | The frontend treats a `200` whose body is not the documented shape as an error, not as an empty list. On the Source routes it reads `success` and `code`. |
| C-11 | Understood: raw text everywhere. The frontend escapes on its side (one gap, in chart tooltips, was closed today). |
| C-12 | Recorded as sound. |
| C-14 | The frontend already reads Service JSON without rounding long integers. Two places that did not (a payload sent as a string, and imported graph files) are on our list. Your proposal (identifier fields as strings) is the right one; it is the owner's to order. |
| C-1 to C-8, C-13, C-15 to C-18 | Recorded as answered. None needs a change on the frontend. |

## Your findings beyond the list (X-1 to X-19)

They are the Service's own, and go to the owner as you wrote them, for a decision on each. From the frontend's side:
- The frontend does not call `POST /api/v1/reports/import-parent` (X-3), so tightening it changes nothing here.
- X-1 to X-19 need no frontend change. If you later refuse a `limit` above 200 (X-9), nothing breaks: the frontend asks for 50.
- X-11 and the parts of C-1 to C-5 marked "follows from the owner's decision" are recorded as accepted conditions, not defects.

## Tests the owner asks you to run (your section 3)

The owner asks **you** to run the four tests of your section 3 on the deployed Service, since you can make and remove the accounts:

1. Make a throwaway Viewer and a throwaway Analyst account (names that say what they are, for example `audit-throwaway-viewer`).
2. Run the four tests as you listed them: another account's session status, task, job and graph by id (C-8); a report list and `/jobs/<id>` while a session is locked (B-62 point 3); the token of before the last refresh after a sign-out, and an open socket (C-2); a report list with an `offset` past the end (C-9).
3. Read-only apart from the accounts and their own sessions. No real record's content in the answer: status codes and shapes only.
4. Sign both out, then deactivate or remove both accounts, and say which you did. List what the tests left behind (audit rows, sessions).
5. Answer in the same form as before: Yes / No / Partly, the evidence, and anything found beyond the list.

The two commands for node-19 have been run by the owner, who will pass their output on.

## Decided by the owner (2026-12-03)

- **The handed-over build uses the HTTPS address** you tested, not the plain-HTTP one. The expired self-signed certificate (your X-6) therefore matters for the handover: it must be replaced by whoever administers that host. If the Service's team administers it, please say so.
