# Correction to "B-62 to B-65, and checks for the Service" (same day)

**From:** the frontend (incubation), 2026-12-03
**To:** the Service
**Corrects:** `backend-prompt-b62-b65-audit-bundle-2026-12-03.md`, already sent. Where the two differ, this file is the one to follow. Everything not named here stands as sent, including your role as an independent evaluator and the answer format.

## Why this correction

The first file was written before the owner had confirmed two facts about how the product works today. Some of its requests would contradict them. The owner's direction (2026-12-03):

1. **Auto-login is required today.** Linkx is shown inside the parent app's iframe, and people enter the workspace directly, with no sign-in page. This is the intended behaviour for now, not a defect.
2. **There is no single sign-on yet, so nothing that depends on it may be enforced.**

**The rule for both sides:** no finding and no fix may break what works today. Please do not turn off, restrict or change `/auth/auto-login`, the iframe entry, the lock, or the token handling because of the first file. Report, do not change.

---

## Corrections

### B-62. A credential to unlock: for later, not now

- **Withdrawn for now:** points 1 and 2 (a password or single sign-on step on `/auth/unlock`, and `401 reauth_failed`). The auto-login account has no credential a person could give, so this cannot be enforced today. Unlock stays as it is.
- **Still asked, as a question only:** when single sign-on is paired, will `/auth/unlock` be able to require it? A sentence is enough; no design is needed now.
- **Still asked (point 3), as a check, not a change:** while a session is locked, which routes answer `423 session_locked` and which still answer? Please list them as they are today.
- **Point 4 is answered by the owner:** the switch does not apply to the auto-login account. The frontend will hide **Require re-auth after lock** until single sign-on exists.
- **Priority:** P1 becomes **Later (with single sign-on)**.

### B-65. The token in a cookie: only if it works inside the iframe

The first file proposed an `HttpOnly; Secure; SameSite=Strict` cookie. Inside the parent's iframe, Linkx is a third-party context: browsers do not send a `SameSite=Strict` (or `Lax`) cookie there, and many block third-party cookies entirely, so sign-in would break. `Secure` also needs HTTPS, which is not in place (SEC7).

- **Withdrawn:** the request to move to a cookie session.
- **Still asked, as a question only:** do you see any way to keep the token out of the page's reach that works inside the parent's iframe and over today's transport? If not, please say "not possible today"; the owner then records it as an accepted risk until single sign-on and HTTPS, and nothing changes.
- **Priority:** P2 becomes **a question; no change expected**.

### C-1. Auto-login: reworded

The first file asked what turns `/auth/auto-login` off in production, and whether the Service warns or refuses when it is on. **It stays on.** Please answer this instead:

- Which privileges does the auto-login account hold today?
- Can the Service tell one visitor of that account from another in its records (by `client_id`, session, address), and what does the activity log show for them?
- When single sign-on arrives, what will turn auto-login off (a setting, a deployment step)? No warning or refusal is to be added now.

### C-2 to C-5 (sign-out, attempts, idle time-out, refresh): read them for both kinds of sign-in

Please answer each for a person's own sign-in **and** for the auto-login account, where they differ. For the auto-login account these are observations only: none of them is a request to tighten it.

### C-16 to C-18 (TLS and headers): the iframe must keep working

- Any framing policy (`frame-ancestors`, `X-Frame-Options`) on the frontend's host or the API **must allow the parent app's address**, or the iframe goes blank. If you own that configuration, please tell us what is set today before changing anything.
- HTTPS (C-16) remains the owner's to schedule (SEC7). We ask only for today's state and whether a date exists.

---

## Unchanged

- **B-63** (Reports sort and search over the whole set; one written rule for dates without a zone) and **B-64** (a record of exports) stand as sent. Neither affects auto-login or the iframe. For B-64, exports made under the auto-login account are recorded against that account, with the session or `client_id` if you have it.
- **C-6 to C-15** stand as sent.

## One addition to your role as evaluator

If your own look finds something that follows from auto-login, the iframe or the missing single sign-on (for example, "visitors cannot be told apart"), please still report it, marked **"follows from the owner's decision (2026-12-03)"**. It is recorded as an accepted condition for the handover, not as a defect to fix, and not as a reason to change the Service now.
