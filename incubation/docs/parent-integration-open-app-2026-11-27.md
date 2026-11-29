# Opening LinkX from the parent: "Open app" for evidence

**For:** the parent platform's developers. **From:** the LinkX frontend.
**Date:** 2026-11-27. **Status:** working end to end on the test setup
(the `parent_mock` service account, the auto-login account on LinkX).

## 1. What it does

The parent shows a 25-node sample of an evidence graph. **Open app** opens
LinkX in a new browser tab, already on that evidence: Reports ▸ Service
evidence with the record selected, and its whole graph open in a Graph
window. From there the user works in LinkX with their own LinkX permissions.

The link carries a **launch ticket**. The ticket is a pointer to the
record. It is **not a sign-in**: the user signs in to LinkX the usual way, and
what they may see and do comes from their own account.

## 2. Addresses

| What | Address | Reached by |
|---|---|---|
| LinkX Service (API) | `http://172.27.23.95:8000` | the parent's **server** |
| LinkX page | `http://172.27.23.21:7153/` | the parent's **users' browsers** |
| Parent | `172.27.23.107` | — |

Please check from `172.27.23.107` that both answer. Also check from a user's
computer that `http://172.27.23.21:7153/` opens.

## 3. The flow

```
User clicks Open app
  │
  ├─ parent page ──► parent server  "a ticket for evidence <id>, for user <sub>"
  │                     │
  │                     ├─ POST /auth/service-token        (once, cached until expiry)
  │                     └─ POST /api/v1/launch-tickets     ──► { ticket, expires_at, url }
  │                     ◄─ the url
  │
  └─ new tab:  http://172.27.23.21:7153/#launch=<ticket>
                 LinkX signs the user in, redeems the ticket with the user's
                 own session, and opens the evidence and its graph.
```

### Step 1: a service token (parent server only)

```
POST http://172.27.23.95:8000/auth/service-token
Content-Type: application/json

{ "client_id": "<parent client id>", "client_secret": "<secret>" }
→ 200 { "token": "…", … }
```

- The client must be a **service account with the `launch:issue`
  permission**. Tests used `parent_mock`. The production client id and secret
  come from the LinkX Service owner.
- The secret stays on the parent's **server**. It must never reach a browser,
  a log or the page's source.

### Step 2: a launch ticket, at the moment of the click

```
POST http://172.27.23.95:8000/api/v1/launch-tickets
Authorization: Bearer <service token>
Content-Type: application/json

{ "subject": "<the user's single sign-on subject>",
  "target": { "kind": "evidence", "id": "<evidence id>" } }
→ 200 { "ticket": "…43 characters…", "expires_at": "…", "url": "…" }
```

| Field | Value |
|---|---|
| `subject` | The parent user's single sign-on subject (`sub`). The LinkX user `parent:<sub>` is the only parent user who may redeem it. |
| `target.kind` | `"evidence"` (the only kind for now). |
| `target.id` | The evidence's id in the LinkX Service, e.g. `ee57f9a1-0420-458f-a7d4-93bce56eb76b`. |

| Answer | Meaning |
|---|---|
| `200` | The ticket. Valid **5 minutes**, **single use**. |
| `401` | The service token is missing or expired: get a new one. |
| `403 launch_not_allowed` | The token is not a service account with `launch:issue`. A user's token is refused. |
| `400 invalid_field` | A field is wrong (unknown `kind`, for example). |
| `404 target_not_found` | There is no such evidence. |

- `url` is `http://172.27.23.21:7153/#launch=<ticket>`. Until the Service
  fills it in, build it yourselves exactly like that.
- **Ask for a new ticket on every click.** Don't make tickets in advance or
  keep them.
- **Never log the ticket**, and never put it anywhere but after `#`. Not in a
  query string (`?launch=` is refused), not in a path. After `#` it is never
  sent to any server, and LinkX removes it from the address at once.

### Step 3: open the tab

Open the tab **during the click** so that popup blockers allow it, then send
it to the link once the ticket has arrived:

```js
async function openInLinkX(evidenceId) {
  const tab = window.open('about:blank', '_blank');   // during the click
  try {
    const res = await fetch('/api/linkx/launch', {      // your own server route
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evidenceId }),
      credentials: 'same-origin',
    });
    if (!res.ok) throw new Error(await res.text());
    const { url } = await res.json();
    if (tab) { tab.opener = null; tab.location.replace(url); }
    else window.location.assign(url);                   // a blocker won anyway
  } catch (error) {
    tab?.close();
    alert('LinkX could not be opened. Try again.');
  }
}
```

A server route, as an example in Node:

```js
// POST /api/linkx/launch  { evidenceId }  — the signed-in parent user only.
app.post('/api/linkx/launch', requireParentUser, async (req, res) => {
  const token = await linkxServiceToken();               // cached until it expires
  const answer = await fetch('http://172.27.23.95:8000/api/v1/launch-tickets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject: req.user.sub,                             // from your sign-on, not from the browser
      target: { kind: 'evidence', id: String(req.body.evidenceId) },
    }),
  });
  if (!answer.ok) return res.status(502).json({ message: 'LinkX refused the launch.' });
  const { ticket, url } = await answer.json();
  res.json({ url: url || `http://172.27.23.21:7153/#launch=${ticket}` });
});
```

- `subject` comes from the parent's own session on the server, never from
  the browser's request.
- Opening the link in a tab that already shows LinkX also works: the page
  picks up the new ticket without a reload.

## 4. What the user sees in LinkX

| Case | LinkX shows |
|---|---|
| Ticket redeemed | Reports ▸ Service evidence, the record selected, and its whole graph in a Graph window. |
| The user may not see that evidence | "This evidence is not available to your account." |
| The ticket was used, expired (5 minutes) or unknown | "This link has expired. Open it again from where you came." |
| Signed in to LinkX as a different single sign-on user | "This link was made for another user…", with Sign out. After signing in as the right user, it opens. |
| LinkX locked, or too many attempts (20 a minute from one address) | Why, with **Try again**. The ticket is kept. |

A launch only opens. It never starts a run, sends feedback or changes
anything.

## 5. Edits to the evidence, and what the parent gets back

In LinkX, a user with `evidence:edit` (the analyst, manager, admin and
superuser roles; not viewer) may change the graph and **save it as a new
version**. The original is never overwritten. Every version is kept, and
"Back to the original" is itself saved as a new version.

The Service can tell the parent of each saved version
(`evidence_version_saved`). This is built and **switched off** until the
parent gives the address where it wants to receive it (see §7). Until then,
the parent's sample shows the original.

## 6. Single sign-on (later)

Today LinkX signs users in with its shared test account. When single sign-on
is switched on, the parent is the identity provider, and LinkX uses the
authorization code flow with **PKCE (S256)**:

1. When a user arrives without a LinkX session, LinkX sends the browser to the
   parent's authorize page with `response_type=code`, `client_id`,
   `redirect_uri`, `state`, `code_challenge` and
   `code_challenge_method=S256`.
2. The parent signs the user in and returns the browser to
   `redirect_uri?code=…&state=…`.
3. LinkX checks `state` itself and gives the code and its verifier to the
   LinkX Service (`POST /auth/exchange`). The Service checks the code with the
   parent and sets the user's roles from the parent's token at every sign-in
   (`LinkAnalysisManage` → analyst, `LinkAnalysisRead` → viewer).

The launch ticket survives this round trip: the user lands on the evidence
afterwards.

## 7. What we need from the parent

1. The **production client id and secret** for issuing tickets are arranged
   with the LinkX Service owner. Confirm only that the parent's server calls
   from `172.27.23.107`.
2. **The page origin** that LinkX users come from (scheme, host and port,
   e.g. `http://172.27.23.107:<port>`).
3. **For single sign-on:** the authorize page's address, the `client_id`
   LinkX should use and the `scope` (if any). Allow
   `http://172.27.23.21:7153/` as the redirect address.
4. **For version notices:** the address where the parent receives
   `evidence_version_saved`. The format and signing come from the LinkX
   Service.

## 8. Checklist to test

1. From `172.27.23.107`, get a service token and a ticket (§3, steps 1 and 2).
2. Open `http://172.27.23.21:7153/#launch=<ticket>` in a new tab. The evidence
   and its graph open.
3. Open the same link again: "This link has expired."
4. Wait over 5 minutes with a new ticket, then open it: "This link has
   expired."
5. Use a wrong `target.id`: `404 target_not_found` when issuing.
