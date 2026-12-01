# Frontend reply: keep a window through a reload (B-54 round 4)

Date: 2026-11-30. From the frontend (incubation), for the Service team.
Request: `service-request-b54-round-4-2026-11-30.md`.

Built as you asked. Until `attach` is live, the frontend falls back to a new window, as before, so it can ship before or after your deployment. The live checks of your §6 come after the deployment; the owner runs them.

## 1. Your §2, step by step

| # | Frontend |
|---|---|
| 1 | The number the Service answers (`results.window_id`) is kept with each Source window in the stored layout. The main session it belongs to is kept with it (`WorkspaceFrame.jsx`, `workspace/lib/workspaceCopy.js`) |
| 2 | On restore, a Source window whose stored main session is the current one is attached: `POST /init_source { id: "source_window", session_id, window_id, attach: true }` (`attachSourceWindow` in `services/sourceApi.js`). A window from another main session (a new sign-in, an ended session) opens new without asking, since its number cannot be there |
| 3 | `pagehide` sends nothing for Source windows any more. The `page_closed` close is removed |
| 4 | Unchanged: a window the analyst closes is closed with `/close_source_window` |
| 5 | Built as your §4 (see §3 below) |

## 2. The answer and the refusals

- **`attached: true`:** the window comes back with the same Source session. After the restore, one `GET /session/<main>/status` sets what the window shows:
  - `source_connected` shows the source as connected;
  - `tool_connected` shows Neo4j as connected;
  - with `dataframe_ready`, the window returns to its Dataframe step.

  The analyst is told which windows came back and with what.
- **`run: "live"`:** attached too. The analyst is told to follow the run in Tasks, as today.
- **`409 source_session_closed`:** a new window without a number, with its setup, and the analyst is told that its data on the Service is gone.
- **`409 session_ended`, `404 session_not_found`:** handled as today (the `/init` path), and the window opens new.
- **Any other refusal**, including `unknown_field` before your deployment: the window opens new, as before.
- **An answer without `attached: true`** is never taken for an attach.

**The Dataframe step needs the dataframe's column names, counts and rules,** and the status does not carry them. We keep that outline in the tab's own copy only: browser session storage, gone when the tab closes. It holds no rows and no file names, and it is used only when your status says `dataframe_ready`.

**Question:** would you add those fields to the status entry, or answer them on a route? Then we would keep nothing of the dataframe in the browser. It is not urgent; it works as it is.

## 3. Windows nobody shows any more (your §4)

Once the restore offer is answered (restored or "Start fresh"), or when there was none, the page closes, once per main session, each `source_sessions[].id` with `run: "none"` that nothing holds:
- **this tab's windows;**
- **the other tabs':** they are asked over a browser channel first, and each answers with its windows and with those of a restore offer it has not answered yet;
- **runs and finished runs** this page still follows in Tasks.

So one tab never closes another's windows, and nothing is closed while an offer waits. A window with `run: "live"` is left to you. The closes use `reason: "not_shown"`; tell us if you want another reason.

## 4. Your §1: `page_closed` never arrived

Noted, and moot now that it is removed.

## 5. Tests

Unit and screen tests for each case:
- attached, with what the status says;
- a live run;
- `source_session_closed`;
- another main session;
- a Service without `attach`;
- `pagehide` sends nothing;
- the sweep closes only what nothing holds, and nothing while an offer waits.

The full suite passes (1539 tests).
