# Prompt for the Service team: B-54, sessions and credentials that get lost

Give the block below to the Service (backend) agent as it is. Its answer
should come back as `service-response-b54-2026-11-29.md` in this folder.

Everything under "Measured" was run against the live Service
(`http://172.27.23.95:8000`, auto-login account `admin`) on 2026-11-29 between
10:54 and 11:36 UTC (M1 to M5 repeated at 11:36 with the same results), with read-only calls plus throw-away sessions (main
sessions `585532`, `135757`, `256226` and a few made without a token; all their
Source windows were closed again). Nothing was saved, locked or signed out.
No token, password or password reference is quoted here.

---

```text
You are working on the Linkx Service (the backend). The frontend team
investigated a problem its owner reports often: an analyst's session loses its
configuration and, above all, its credentials (the Neo4j login) in the middle
of work, mostly with several browsers, tabs, windows or analyses at once. The
owner knows the Service may replace a session id, and expected the session's
content to stay whole when it does.

Below: what was MEASURED on the live Service, what the frontend EXPECTS, what
we only SUSPECT (please confirm or rule out), the SECURITY concerns found on
the way, and what the frontend already changed. Please answer every numbered
item with: confirmed / not so (and what is true) / fixed (commit, live when).
Where you prefer another shape than the one proposed, name yours: the frontend
follows the Service.

====================================================================
PART 1. MEASURED ON THE LIVE SERVICE (2026-11-29)
====================================================================

M1. A request without a valid token is not refused. It is answered as a
    default actor.
    - No Authorization header, or `Authorization: Bearer x.y.z` (garbage):
        GET  /auth/me      -> 200 { actor: { id: 1, username: "admin",
                                    roles: [], permissions: [] } }
        POST /auth/verify  -> 200, same actor
        POST /init         -> 200, a NEW session and its whole configuration
        GET  /api/v1/tasks -> 200, 28 tasks of real runs
        GET  /auth/session-policy?session_id=<any id> -> 200
      Routes with a permission answer 403 { message: "forbidden",
      permission: "<name>" }. The socket does it right: "Connection rejected
      by server" for no token and for a garbage token.
    - A token past its `exp` (waited the full 1800 s on a real token):
        GET  /auth/me      -> 200, the same default actor (no 401, no 403)
        POST /auth/verify  -> 200, the same default actor
        POST /init { existing_session: <its own session> }
                           -> 200, a NEW session, reused_existing_session:
                              false (measured 11:36 UTC, after the unlock)
    Why this loses sessions: the browser never learns that its token died.
    It gets 200 or 403, never 401. A page that asks /init during such a gap
    (after an unlock, a reconnect, a reload, a token renewal that came late)
    is handed a new session of the default actor, and stores that id in place
    of the real one. From then on it works in an empty session.

M2. /init never says "that session is gone". With an `existing_session` it
    does not go on with (unknown id, or the caller is the default actor) it
    answers 200 "success" with a new session:
        results: { session_id: "<new>", reused_existing_session: false,
                   session_rotated: false, configuration: {...} }
    No reason, no pointer to the old one, and `session_rotated` was false in
    every case we could produce. The old session's Source windows
    (`<n>_<old id>`), their connections and logins are simply no longer
    reachable from the new one.

M3. One main session per ACCOUNT, not per browser. With a valid token,
    /init { existing_session: null } answered the same session (961376) for
    three different tokens of the account, `reused_existing_session: true`.
    So every browser and tab of an account works in one main session, and
    with the shared auto-login account every visitor does:
    - a domain switch, a configuration save or a rule upload by one is the
      others' too, without their knowing;
    - /auth/logout and /auth/idle-timeout by one end it for all (your round 4
      answer says so; a person signed in on two computers is hit the same way).

M4. Two browsers get the same Source session. Source ids are
    `<window number>_<main session>`, and each browser counts its own window
    numbers. /init_source for a number that is already open and idle in that
    main session answers 200 { code: "ok" }, not 409 `session_id_in_use`
    (measured twice in a row on window 1 of 585532). Both browsers then hold
    "1_585532". Whatever one does there (/disconnect_tool,
    /close_source_window on closing its window or its tab) removes the
    other's connection and Neo4j login. You told us in round 2 that
    credentials are removed by exactly those calls.
    We think this is the main cause of "lost with multiple instances".

M5. The configuration announces a saved Neo4j password that cannot be used.
    Every configuration answer (/init and /configuration load, main and
    source session, old and new session) carries
        active_tool_password: "***", active_tool_password_ref: "<36 chars>"
    for `active_tool_url: "neo4j://172.27.23.85"`, user `neo4j`. But
        POST /connect_to_tool { ..., password: "***", password_ref: <that ref> }
          -> 400 { message: "validation_error",
                   detail: "password_required_for_new_host",
                   error: "Enter the password for this graph database host." }
        the same with password: "" and no ref
          -> 400 { detail: "password_required" }
    Same answer in the account's long-lived session (961376) and in a new one,
    and for the URL written as neo4j://host, neo4j://host:7687,
    bolt://host:7687 and the bare host. So right now no browser can connect
    Neo4j without typing the password, although the Service says one is
    saved. The frontend prefilled the mask and connected on its own, which
    failed: to the analyst, "the credential is lost again".

M6. `active_tool_password_ref` is a different value in every session
    (four sessions, four refs), and stays the same when /init is repeated for
    the same session. A ref of another session is answered
    `password_required_for_new_host` as well, so "wrong host", "ref of
    another session" and "nothing saved" cannot be told apart by the caller.

M7. Token and policy as served: auto-login token 1800 s; an older token stays
    valid after a newer one is issued; session policy lock 15 min, sign-out
    60 min, `lock_requires_reauth: true`. /init_source accepts any whole
    number as window number (tried up to 9007199254740991).

M8. A lock is on the ACCOUNT. At 11:17:49 UTC one browser of the account
    went idle and sent POST /auth/lock (`reason: "idle_lock"`). From then on
    every caller of the account was answered
        423 { message: "session_locked", lock: { reason: "idle_lock", ... } }
    on /init and /configuration: a token issued AFTER the lock by
    /auth/auto-login, and even the expired token (the default actor). So
    with the shared auto-login account one visitor who is idle for 15
    minutes locks every other visitor in the middle of their work; each of
    them sees a lock screen, and an unlock that is refused signed them out,
    which ends their sessions and their Neo4j logins. The same holds for a
    person signed in on two computers. Together with M3 and M4 this explains
    most of what the owner sees.

====================================================================
PART 2. WHAT THE FRONTEND EXPECTS (requests)
====================================================================

E1. (P0) A missing, unreadable, revoked or expired token is 401 on every
    route but the public ones, with a code:
        401 { code: "token_missing" | "token_invalid" | "token_expired" }
    Never the default actor. The frontend already signs out on 401 from
    /auth/me, /auth/verify and /init, and now also guards against a dead
    token by its own clock, but only the Service can make this certain.

E2. (P0) /init tells the truth about the session it was asked for. When
    `existing_session` is not continued:
        results: { session_id, reused_existing_session: false,
                   previous_session: { id, ended_reason, ended_at } }
    with `ended_reason` from your own list (signed_out, idle_timeout,
    idle_cleanup, account_deactivated, not_owned, unknown, restart, ...).
    Please also say what `session_rotated: true` means and when it happens.

E3. (P0) When the Service itself replaces a session id (the rotation the
    owner was told about), everything that belongs to the session moves with
    it, or the old Source sessions keep working under their old ids until
    closed: the session's configuration copy (domain, own columns), uploaded
    rules, open Source sessions, their source and tool connections, the
    Neo4j login stored by /connect_to_tool, dataframes, running runs and
    their graphs. If something cannot move, list it in the /init answer
    (`dropped: [...]`) so the screen can say it. Please state exactly what
    happens today.

E4. (P0) A saved-secret marker that is true. `active_tool_password: "***"`
    with a ref only when the Service can resolve a password for the host in
    `active_tool_url` in THIS session. Otherwise `""` (or
    `active_tool_password_set: false`), so the form asks for it. And tell us
    the life of a ref: bound to which user, session and host; does it expire;
    is it replaced by a save.

E5. (P0) One Source session cannot be opened twice. /init_source for an id
    that is open (not only "being cleaned up or with a run") answers
    409 `session_id_in_use`, as round 2 says; the frontend already takes the
    next number. Better still: let the Service choose the id and return it
    (`results.source_id`), the frontend already reads it from the answer.
    Until then, may the frontend send large random window numbers? They are
    accepted today (M7), but they would show in task and log names.

E6. (P1) Where a typed Neo4j password goes. Round 2: "/connect_to_tool
    stores the Neo4j login for the window's session". H-10: "without a ref
    the Service uses the one saved to the account for that host". Which one
    is true today, and when does a typed password become the account's for
    that host, so that the next window, tab, session or sign-in connects
    without typing? Expected: once typed and accepted, it is kept (encrypted)
    for user + host, survives a new session, and is removed only by an
    explicit clear, a host change (B-46, said with `credentials_cleared`) or
    an administrator.

E7. (P1) A session's end is announced. A socket event to the session's
    browsers, for example `session_ended { session_id, reason }` and
    `source_session_closed { session_id, reason, by: "self" | "other_browser"
    | "cleanup" }`, and a coded refusal on the next request
    (`409 { code: "session_ended", reason }`) instead of a new session or a
    generic failure such as "Neo4j tool_credentials missing for session ...".

E8. (P1) A way to ask instead of assuming:
        GET /session/<main id>/status ->
          { exists, owner_is_caller, source_sessions: [ { id, source_connected,
            tool_connected, tool_credentials: true|false, run: "<state>" } ] }
    The frontend would check it after a reconnect, an unlock and a reload,
    and show connections as they are.

E9. (P1) Password and single sign-on tokens last 60 minutes with no renewal
    (round 4). At minute 60 the work ends whatever the analyst is doing, and
    with M1 it ends silently. Please offer a renewal (`POST /auth/refresh`
    while the session is active), or say the intended behaviour.

E10. (P2) Per-browser main sessions for the shared auto-login account, or a
    clear statement that the account is one workspace for everyone (M3). The
    frontend can send a browser id with /init if that helps.

E11. (P0) A lock belongs to the browser that went idle (its token or its
    socket), not to the account. Other browsers of the account, and other
    visitors of the shared account, are not answered 423 because of it.

====================================================================
PART 3. SUSPECTED, NOT MEASURED (please confirm or rule out)
====================================================================

S1. Session state held in one process. The losses are intermittent
    ("often", not "always"), the API runs under gunicorn, and jobs run on
    queues ("graph", workers). If a source session's connection or
    `tool_credentials` live in the memory of one API worker, or are written
    by the API and read by a worker from another store, the next request
    lands elsewhere and finds nothing: "neo4j_not_connected_for_session",
    "Neo4j tool_credentials missing for session 1_111378" (reported
    2026-11-24). Where do session configuration, connections and
    `tool_credentials` live, with what expiry, and do all API workers and job
    workers read the same store?

S2. (Measured meanwhile, see M8: /auth/lock is on the account.) What does
    /auth/unlock from another browser of the account do: does it release the
    lock for all of them, and can it be refused (`lock_requires_reauth`)?
    Please make a lock belong to one browser's session (E11).

S3. The socket is replaced every half hour (a new token, a new socket). Does
    a socket disconnect start any cleanup of the main session or its Source
    sessions (you stop a run without a seat 2 minutes after the owner's last
    browser is gone)? With two tabs, does the last /init { socket_id } win,
    and does the other tab stop receiving events? Does /init with
    `socket_id: null` remove an existing binding? (The frontend sent such a
    call by mistake about 2.5 s after each renewal until today.)

S4. What exactly ends a main session, besides /auth/logout, /auth/idle-timeout
    and the 6-hour idle cleanup: a limit of sessions per account (50?), and
    then which one goes; a deployment or restart; a worker lost? Is "idle"
    counted per session or per account, and does a running run, an open
    socket or a poll count as activity?

S5. When did the saved Neo4j password of M5 stop resolving, and why: a host
    change (then `credentials_cleared` should have said so), a save that left
    the masked value out (B-37 item 5 asked that a save merges), or a copy
    kept per session and not per account?

S6. Does a configuration save, a domain switch or an encrypted import in the
    main session touch the Neo4j login already stored for an open Source
    session?

====================================================================
PART 4. SECURITY CONCERNS (Service side)
====================================================================

SEC1. (Critical if it can be on outside a development machine) M1: with no
     token at all the Service acts as user 1 "admin". Unauthenticated callers
     read tasks (inputs, verdicts, flags of real runs), create sessions and
     receive the full configuration: internal hosts and ports (Kafka,
     storage, Elastic, Neo4j), user names, table names and a password
     reference. Please make sure this fallback cannot exist in a production
     configuration, and that it is 401 everywhere when off.
SEC2. GET /auth/auto-login gives anyone who can reach the port a token with
     22 permissions, among them `users:manage` and `config:write`. Fine for
     a development Service; in production the route must not exist, and the
     default account should not be an administrator.
SEC3. GET /api/v1/tasks answers the default actor with data (M1) while the
     neighbouring routes ask for a permission. It looks like a missing check.
SEC4. Session ids are six decimal digits (961376, 585532, 111378): a million
     values, guessable. Every route that takes a session id must check that
     the caller owns it (`session_not_owned`), source ids included.
     GET /auth/session-policy?session_id=<id> answered 200 without a token.
     Please use long random ids, or confirm the ownership check on every
     route and socket event (`notification_subscribe`, `log_stream_plug`,
     `str_report_register_receiver`: a subscription to an unknown session got
     no refusal on the socket).
SEC5. /init without a valid token creates a session each time. If sessions
     are limited per account, an anonymous caller can fill the limit, or push
     out a real one. Please say what the limit does.
SEC6. M4 lets one caller attach to another's open Source session by sending
     its number: its source connection, its Neo4j login and its rows. Within
     one account today; with the shared account that is between people.
SEC7. The API is plain HTTP on the network we use it on: bearer tokens, the
     Neo4j password typed at /connect_to_tool and the sign-in password travel
     readable. Production needs TLS in front of it.
SEC8. Please confirm a `password_ref` is useless outside its user, session
     and host, cannot be listed, and that `password_required_for_new_host`
     is also the answer for a ref the caller does not own (it is for another
     session's ref, M6: good).

====================================================================
PART 5. WHAT THE FRONTEND CHANGED (2026-11-29, for your information)
====================================================================

F1. A token past its time is never sent to /auth/me or /init. Its length
    (`exp - iat`) is counted on the browser's clock from the moment it
    arrived, so a wrong PC clock neither ends a sign-in early nor renews it
    late.
F2. A failure to reach /auth/me (no answer, 5xx, 429) no longer ends the
    sign-in and no longer removes the stored session id. Only 401 and 403 do.
F3. An auto-login token that lapsed is renewed in the same main session (the
    stored session id is kept).
F4. /init sends the session this page already works in, not whatever another
    tab left in the browser's storage.
F5. When /init answers with another session than the one in use, the analyst
    is told at once, with both ids (it was silent).
F6. A token renewal no longer marks the session "not ready" for the length of
    /init, and a failed /init during a renewal no longer leaves it so.
F7. The stale /init with `socket_id: null` after each token renewal is gone
    (S3).
F8. A 403 that comes from a dead token is treated as an ended sign-in
    (auto-login: renewed; password and single sign-on: signed out with a
    notice), not shown as "Not allowed".
F9. `password_required` and `password_required_for_new_host` empty the
    password field of that Source window, so it asks for the password instead
    of showing a saved one and failing again.

F10. The shared auto-login account no longer sends /auth/lock when a visitor
    goes idle (M8): only that visitor's screen locks. Its unlock still calls
    /auth/unlock, to release a lock another page left, and a refusal no
    longer signs the visitor out.

Not changed, waiting for your answer: window numbers per browser (E5),
anything that depends on E2, E7, E8, E11.

====================================================================
HOW TO REPEAT THE MEASUREMENTS
====================================================================

  curl -s $API/auth/me                                   # M1: 200 as admin
  curl -s -XPOST $API/init -H 'Content-Type: application/json' \
       -d '{"id":"init","existing_session":null,"socket_id":null}'   # M1
  T=$(curl -s $API/auth/auto-login | jq -r .token)
  curl -s -XPOST $API/init -H "Authorization: Bearer $T" \
       -H 'Content-Type: application/json' \
       -d '{"id":"init","existing_session":"12345","socket_id":null}' # M2
  # M3: the same call with existing_session null, for two tokens
  # M4: POST /init_source {"id":"source_window","session_id":S,"window_id":1}
  #     twice
  # M5: POST /connect_to_tool with password "***" and the ref of that
  #     session's own configuration

Please answer in `service-response-b54-2026-11-29.md`, item by item
(M1-M8, E1-E11, S1-S6, SEC1-SEC8).
```
