# How we work on the Linkx frontend

**For every future session** (human or AI) that edits the repository root. It writes down the way of working the owner has approved over many sessions (November–December 2026), so that new work keeps the same approach.

Read this before your first edit. The other guides it points to:
- `manual-maintenance.md`: the manual checklist
- `backend-requests.md`: Service requests
- `post-sale-backlog.md`: deferred work
- `quality-audit-plan-2026-12-02.md`: the independent audit

---

## 1. The owner's standing rules

These are decisions, not suggestions. Each has a date in the project history.

| Rule | What it means in practice |
| --- | --- |
| **Change only what was named** | If the owner names one popup, change that popup. If a sibling would benefit from the same change, say so in one line and leave it alone. Unrequested "consistency" edits read as mistakes. |
| **Small steps, one at a time** | The owner judges each visual step. Make the change, report it briefly, and wait. "Undo it" means restore exactly the previous state, nothing more. |
| **Hide what cannot be used** | What an account cannot use is hidden, not shown locked. Hide it in layers: launcher, tabs, fields, footer buttons. What is hidden also stays `disabled` in code. Hiding is clarity, not protection: the Service enforces permissions. Personal settings (theme, idle times) need no permission. |
| **Privileges by weight** | A change that affects the whole system needs `config:write` **and** `users:manage`, like the shared configuration. |
| **Follow the Service** | The backend ("the Service") is the senior side. When its answer differs from our request, align the frontend to its answer, keep its names, and reply asking only what is still unclear. |
| **The screen says only what is proved** | Never show "Clean", a count or a verdict the Service has not given. If a value is truncated or unknown, say so on screen ("Not determined", "showing the last 50"). |
| **Keep the manual current** | Any change a user can see updates the manual in the same piece of work (§5). |
| **Prod parity** | When porting a feature from the old app (`../src/App.jsx`), list what it does first and drop nothing. Improve the design, not by removing features. |
| **Commit and push only when asked** | Work stays uncommitted until the owner says "commit" (on `main`, as usual) and, separately, "push". |

---

## 2. Before you edit

1. **Find the real thing.** Search for the class, label or component the owner named (`grep -rn "workspace_switcher_panel" src`). Read the surrounding code and its comments: many carry the owner's reason and date.
2. **Check what already exists.** There is almost always an existing token, helper, hook or pattern for what you need: theme tokens in `src/styles/themes/tokens.css`, permissions through `useCan`, notifications through `NotificationContext`, the refusal texts in `services/apiErrors.js`. Reuse them; do not make a parallel one.
3. **Does it need the Service?** If yes, see §6 before writing code.
4. **Ask only when the answer changes what you build.** If there is a sensible default, take it, say which one you took, and go on.

---

## 3. How we write code here

### Comments carry the reason
Say **why**, and whose decision it was, with the date, for example:
```js
// The sidebar window list takes the docked tabs' overview menu colours
// (owner, 2026-12-02): one look for both lists, in every theme.
```
Refer to Service requests by their number (`B-55`) in comments, never in user-facing text.

### Styling and themes
- Colours, borders, radii and opacities come from **CSS custom properties**, never literals in component rules. For a new component, define its own tokens, with a fallback to the existing one it replaces: `var(--login-button-bg, var(--launcher-active-bg))`. Existing themes keep working, and the picker can change the new part on its own.
- **Register every new token** in `src/shared/theme/themeCategories.js`, in the right category, so it appears in Theme Studio and the visual element picker. The owner customises through the picker; an unregistered token cannot be changed there.
- Owner customisations made in the picker are "sealed" into a theme on request, in its file (for example `src/styles/themes/nbe-daylight.css`), as one block with a dated comment.
- Run `npm run theme:check` after token work.

### Permissions and visibility
- Check with `useCan(permission)` / `can(...)` from the signed-in user's `/auth/me` privileges. Never trust a role name.
- Apply the check at every layer that shows the thing, and keep `disabled={!canX}` as well.

### Storage in the browser
- Only what is listed may be stored: preferences and small marks, per user. Never tokens beyond what auth already does, and never record contents or the analyst note.
- New keys get a version suffix (`linkx.walkthrough.seen.v1`) and a cap if they grow per user.

### Exports
- Anything a user can download carries the **CONFIDENTIAL** marking (and the watermark, for PDFs) and the run-settings remark where it applies.
- A new export module must be registered in the export guard test (`src/shared/runSettings.guard.test.jsx`).

### Security habits
- No `innerHTML` / `dangerouslySetInnerHTML` for Service or user text. Build React nodes, as `ReportDetail.jsx` does for JSON.
- `postMessage` listeners check `event.origin` against the allow-list.
- Development-only code lives in `src/dev/` and is loaded only in the dev server; check that it is absent from `npm run build`.

---

## 4. Demo data: the approach the owner liked most

The **demo Service** lets anyone see, test and photograph every screen **without real data and without the live Service**.

- **Where:** `src/dev/demo/`
  - `demoService.js` intercepts `/backend/*` calls and answers them, and runs a quiet socket.
  - `demoData.js` holds invented, seeded data.
  - `demoRules.json` holds the Service's role and permission tables.
- **How:** in the dev server only (`npm run dev`, port 7153):
  - `?demo` (analyst)
  - `?demo=admin|manager|viewer|superuser`
  - `?demo=analyst&signin` (shows the sign-in page)

  It is never in a production build.
- **Rules:**
  - **Invented data only.** Never copy a real AML record, a real name or a real account into demo data, a screenshot, a test fixture or a document.
  - **Service shapes, not convenient shapes.** Demo answers use the field names and shapes the Service actually sends (check its response docs in `docs/service-response-*.md`), so the screens behave as they will in production.
  - **When you add a feature that calls a new route, teach the demo that route in the same work.** Answer it in `demoService.js` with plausible invented data, and update `demoRules.json` if privileges change. A screen the demo cannot show cannot be documented or checked.
  - Cover the states, not just the happy path: empty, loading, refused, failed, every status (the demo has STR alerts in all states, for example).
- **Live Service:** read-only probing only, or throwaway sessions that are signed out afterwards.

---

## 5. The user manual

The full checklist is `manual-maintenance.md`. In short:

1. One source: `manual/chapters/*.md` feeds in-app Help, the web manual and the PDF.
2. Every visible change updates its chapter in the same work:
   - plain English, short sentences, second person;
   - on-screen labels in **bold**, exactly as on screen;
   - "To …" step lists, reference tables, limits, and troubleshooting with the app's real messages.
3. Never invent a feature, a limit or a label: check it in the code. No ticket numbers and no mention of the demo in the manual.
4. Screenshots come from the demo, docked, at 1440×900 and double density (sizes kept in `manual/images/sizes.json`): `npm run manual:shots -- <name>`. **Look at every image before keeping it.** An image the demo cannot produce is still referenced: it appears as an "Image to place" template for the owner, and is never added to a shot list.
5. `npm run manual:build` must pass. Tell the owner what changed in the manual.
6. If a launcher button or workspace part is renamed, update its guided-tour step (`src/workspace/lib/walkthrough.js`).

Headless screenshots are for the **manual** (and when the owner asks to see something). For everyday UI tweaks, work from the code and say plainly that you have not viewed the result.

---

## 6. When the backend is involved

1. Add a numbered entry to `docs/backend-requests.md` (the next free number is written at its end). Give it these sections:
   - **Today:** what happens now.
   - **Request:** the exact routes, shapes and refusal codes.
   - **Verify:** how to check it.
   - **Frontend once done:** what the frontend will change.
2. For a handover, write a self-contained prompt file: `docs/backend-prompt-b<n>-<topic>-<date>.md`. Say *why*, *what we ask*, and *please answer*. Bundle independent requests when they go together.
3. Until it ships, the frontend keeps a **safe interim behaviour** and says on screen what it cannot know yet.
4. When the Service answers:
   - save its answer as `docs/service-response-…md`;
   - align the code to it (follow the Service);
   - write `docs/frontend-reply-…md` confirming, with questions only for what is unclear;
   - mark the entry **Live** with the date.
5. Tell the owner the B-number in your reply.

---

## 6b. Branches and releases (owner, 2026-12-03)

Linkx is live at `https://172.27.23.21/linkx/`. Work on `develop` (or a branch from it), never straight on `main`: `main` is what is live. The automatic check on GitHub runs on every push. Commit and push from VS Code as often as you like: nothing reaches users until a release. A release is one command, `scripts/release.sh <version>` (it checks, versions, tags, pushes and switches), run only when the owner says so; keep `## Unreleased` in `CHANGELOG.md` current as you work; `scripts/release.sh rollback` goes back. Details: `docs/release-procedure.md`.

## 7. Checking your work

Before you report:
- `npx eslint src scripts`: no errors.
- `npx vitest run`, or at least the tests of the area you touched. When a test fails because behaviour changed on purpose, update the test and say so. Never weaken a test to make it pass.
- Bugs get a regression test that fails before the fix and passes after it, where practical.
- `npm run build` for anything that touches the build, routes, dev-only code or assets.
- `npm run theme:check` after token work; `npm run manual:build` after manual work.
- The dev server is restarted with `setsid npm run dev` when needed (port 7153).

If something was not checked (for example, it was not viewed in a browser, or the live Service was not tried), **say so**.

---

## 8. Reporting to the owner

- Lead with what was done, then where (`file:line`), then anything that needs the owner (a decision, a reload, a check in their browser).
- Plain words; short. Tables when listing several changes.
- Say what you deliberately did **not** change, and why ("kept the green running dot: it shows status").
- Report failures and limits honestly, with the actual output.
- Mention leftover uncommitted work when it matters.

---

## 9. Writing documents

- Plain English, short sentences, a dated header, and "who it is for".
- Decisions are recorded with who made them and when.
- Deferred work goes to `post-sale-backlog.md`; declined ideas go there too, under **Declined**, with the reason.
- Never put personal data (emails, names of staff) in documents, screenshots or requests to outside services.

---

## 10. Things that went wrong before (do not repeat)

- Widening a sibling popup "for consistency": reverted. Change only what was named.
- A drawn replacement for a logo detail, added without being asked: reverted.
- An optional media source whose error made the whole sign-in video give up: optional parts must fail quietly.
- Screenshot crops saved into the project folder: scratch files belong in the scratchpad, outside the repo.
- A test environment without a signed-in user hid everything (`useCan` grants nothing): give tests a session, or a deliberate fallback.

Keep this guide current. When the owner sets a new rule or approves a new way of working, add it here, with the date.
