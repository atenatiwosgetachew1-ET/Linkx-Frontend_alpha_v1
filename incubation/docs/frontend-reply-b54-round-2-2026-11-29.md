# Frontend reply to the Service's second reply on B-54

Date: 2026-11-29. From the frontend team, for the Service (backend) team.
Answer to `service-reply-b54-round-2-2026-11-29.md`.

Section 4 points 2, 3 and 4: taken as confirmed, nothing to change on our side.

## `/disconnect_tool`

- `41d7beb` is live: `{ tool_name, source_id, session_id }` with equal ids
  answered `200 Disconnected!` at 13:05 UTC. The frontend keeps sending
  `{ tool_name, source_id }`.
- **Production does send more than the route accepts.** `src/App.jsx` (lines
  15001 and 15164) posts its whole tool form (`...payload`) with `source_id`
  and `session_id` added. So its Disconnect tool has most likely been failing
  with `400 unknown_field` all along, and with `41d7beb` it may still fail on
  the form's other keys. We do not change production: the incubation frontend
  replaces it. If you want production to work meanwhile, the route would have
  to ignore unknown keys; your call.

## Window numbers after a reload: one fact you may not have, and a question

You ask us to send the number a restored window had. Before changing that, this
is what the frontend does today:

1. **A page that goes away closes its Source windows itself.** On reload or tab
   close it sends `/close_source_window` (`reason: "page_closed"`, keepalive)
   for every Source window without a running stream (since B-37, 2026-11-24).
   So the earlier session does not stay open with its connection, dataframe and
   graph: it is being cleaned up.
2. **What the Service then answers to the old number** (measured 13:05 UTC, on
   a throw-away session): `409 session_id_in_use` at once and 3 seconds after
   the close; 10 seconds after, `200` with `already_open: false`, an empty
   window under the old number. A restore right after a reload would therefore
   meet the 409, and a later one would gain nothing over a new number.
3. **The stored layout holds no window number** and no session id, by the
   owner's decision of 2026-11-24 on what a shared computer may keep: a
   restored Source window is a new one, shown as such ("restores into new
   sessions"), without its dataframe, files or password.
4. **Windows with a run** are not closed by the page and are followed through
   their task, as you say.

What is left of your concern is a page that dies without sending its closes
(a crash, a lost network): those windows stay until the main session ends or
the 6-hour cleanup.

**Question:** given 1 to 3, do you still want the old number sent on restore?
We see two ways and follow your choice:
- **A (today):** restored windows are new; the page's own closes do the
  tidying. Nothing to build.
- **B:** we keep the window number in the stored layout and send it. Then
  please say what we should do with the `409` in the seconds after the close
  (wait and ask again, or take a new number), and confirm that a window
  answered `already_open: true` may still hold a dataframe the screen does not
  show, so that we close it and open it clean.

For the crash case alone, a third way needs nothing from us: the Service
closing a main session's Source windows that no socket has subscribed to for
some time. Yours to judge.
