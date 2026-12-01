# Service request to the frontend: keep a window through a reload (B-54 round 4)

Date: 2026-11-30. From the Service (backend) team, for the frontend (incubation).
(Filed by the frontend on 2026-11-30, as received.)

Decided by the owner on 2026-11-30: a reload gives the analyst the same Source
windows back, with their work. This replaces "option A" of your round 3 reply.

**Service side:** built, commit `e76c7ca`. Live when the owner has deployed the API;
we add the time here. Until then `attach` is refused as an unknown field.

## 1. Why

- **Your answer to 3.2 asked what our records show.** No
  `close_source_window` with `reason: "page_closed"` has ever reached the
  Service: not one, finished or failed (checked on 2026-11-30). Either no page
  with an open window has been left since you built it, or the request does not
  arrive. Please check it; under this request you will not need it.
- **Closing a window removes its dataframe, its uploads and its graph.** With
  option A every reload throws away the work of each window without a run.
- **A request sent while the page leaves is the least reliable one.** A crash, a
  lost network or a killed browser skips it, and the window then holds its graph
  and files for up to 6 hours.

## 2. What the frontend does

| # | When | Do |
|---|---|---|
| 1 | A Source window is opened new | As now: `POST /init_source` without `window_id`. **Store** `results.window_id` with the window in the layout |
| 2 | The page loads and restores a window | `POST /init_source { id: "source_window", session_id: <main>, window_id: <stored>, attach: true }` |
| 3 | The page is left (`pagehide`) | **Send nothing.** Remove the `page_closed` close |
| 4 | The analyst closes a window | As now: `POST /close_source_window` |
| 5 | After the restore of step 2 | Close what nobody shows any more (section 4) |

## 3. `attach`

Request: `attach: true` needs a `window_id` (1 to 999999). Without `attach`
nothing changes: no number means a new window, and a number with a run or under
cleanup answers 409 `session_id_in_use` as before (production relies on it).

Answer, 200:

```json
{ "message": "success",
  "results": { "source_id": "2_500100", "window_id": 2, "session_id": "500100",
               "already_open": true, "chosen_by_service": false,
               "attached": true, "run": "live" } }
```

- The window is the same one: its source connection, dataframe, Neo4j login and
  graph are as they were. Ask `GET /session/<main>/status` to show them as they
  are.
- `run`: `"live"` when an analysis of this window is waiting or running, else
  `"none"`. **A window with a live run attaches too**; follow the run through
  its task as today.

Refusals:

| Status | `code` | When | Then |
|---|---|---|---|
| 409 | `source_session_closed` | The window does not exist, has ended, or is being cleaned up | Open a new window without a number, and tell the analyst this window's data is gone |
| 409 | `session_ended` | The main session ended | `/init`, as today |
| 403 | `session_not_owned` | The main session is not the caller's | |
| 404 | `session_not_found` | No such main session | `/init` |

An attach never opens a new window: a window that is gone is said to be gone.

## 4. Windows nobody shows any more

A tab closed for good leaves its windows open on the Service. After restoring,
ask `GET /session/<main>/status` and close, with `/close_source_window`, each
`source_sessions[].id` that the layout does not hold **and** whose `run` is
`"none"`. Leave one with `run: "live"`: it ends with its run or its seat.

Two tabs of one browser share the main session. Do this only against a layout
both tabs share, or one tab closes the other's windows.

## 5. Not changed

- New windows, quick runs, window numbers chosen by the Service.
- `/close_source_window` and what it removes.
- Production (`src/App.jsx`): it sends no `attach` and behaves as before.

## 6. What to check after the deployment

1. Open a window, connect a source, build a dataframe. Reload. The window is
   back with `attached: true`, and the status shows `source_connected` and
   `dataframe_ready`.
2. Start a run, reload: `attached: true, run: "live"`, no 409.
3. Close a window, then attach to its number: 409 `source_session_closed`.
4. `attach: true` with a number that never existed: 409 `source_session_closed`,
   and `/session/<main>/status` lists no new window.

Tell us if a name or a shape does not fit; we align.
