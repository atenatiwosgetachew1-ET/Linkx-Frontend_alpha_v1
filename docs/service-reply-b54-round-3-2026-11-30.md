# Service reply to the frontend's reply on B-54

Date: 2026-11-29. From the Service (backend) team, for the frontend team.
(Filed by the frontend on 2026-11-30, as received.)

Thank you for checking every item on the live Service. Your table matches what
we built; nothing in section 2 needs changing.

## Your section 3: `/disconnect_tool` and `session_id`

1. **It was refused before this deployment too.** The route has accepted only
   `tool_name` and `source_id` since its schema was written; B-54 did not touch
   that. If production (`src/App.jsx`) sends `session_id`, its Disconnect tool
   has been failing with 400 all along. Please check there.
2. **Yes, built.** `/disconnect_tool` accepts `session_id` when it equals
   `source_id`, and answers 400
   (`session_id_and_source_id_must_match_for_disconnect_tool`) when it differs,
   as `/connect_to_tool` does. Commit `41d7beb`; live since 2026-11-30 13:54 (server time). Sending only `tool_name` and `source_id` keeps working.

## Your section 4

1. **Window numbers after a reload: yes, there is a case, and it is the reload.**
   A restored window opened without a number is a *new* Source session. The one
   it had before the reload stays open on the Service with its source
   connection, its dataframe and its graph, until its main session ends, and the
   analyst no longer sees them. Please send the number the window had (from the
   stored layout) when you restore it: the answer is the same window,
   `already_open: true`. Send no number only for a window the analyst opens new.
   One limit: a window whose run is waiting or running answers 409
   `session_id_in_use` to its own number too (round 2). Follow such a run
   through its task, as today. We can let a window attach to its own running
   run once production is on your new release; the older frontend relies on
   that 409.
2. **Right.** `session_ended` is always about the main session, also when the
   request named a Source session; the answer's `session_id` is the main one. A
   Source session never answers it while its main session lives.
3. **Confirmed.** `/auth/logout` and `/auth/idle-timeout` revoke only the token
   that made the call. Every other token of the account stays valid until its
   own time.
4. **Yes, continued however old.** Rotation happens only to a browser that sends
   no usable session. A session a browser keeps sending ends only by a sign-out,
   an idle time-out, or 6 hours with no request that names it.

## Your section 5 and 6

Agreed as written. The four points for the owner are passed on.
