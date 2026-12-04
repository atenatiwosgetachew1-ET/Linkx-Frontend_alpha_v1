# B-61. One switch for external access, for emergencies (P2)

**From:** the frontend (incubation), 2026-12-03
**To:** the Service

## Why

If an exposed endpoint or a service account is suspected of leaking, today the only response is to revoke service accounts one by one, while data may still be flowing. The owner wants **one control** that cuts every outside party off at once, and turns them back on when the incident is over. This is an emergency measure, in the spirit of ISO/IEC 27002 controls 5.24–5.26 (incident response) and 8.20–8.22 (network security).

Holding a service account or a privilege must not be enough to reach an external endpoint while this switch is off.

The shared configuration already carries a key for it, `remote` (true/false), shown until now as "Remote requests". Nothing acts on it, so the frontend has hidden the card until the Service enforces it.

## What we ask

1. **The switch.** Use `remote` in the shared configuration, or a dedicated route if you prefer, for example:
   ```
   GET  /api/v1/system/external-access → { "enabled": true, "changed_at": "…", "changed_by": "…", "reason": "…" }
   PUT  /api/v1/system/external-access   { "enabled": false, "reason": "Suspected leak on endpoint X" }
   ```
   If you keep `remote`, please say so and give the same fields with the configuration.
2. **Enforcement.** While it is off, every request made with service-account credentials, and every route meant for external parties (the parent app's calls, external integrations), is refused with `403 { "code": "external_access_off", "detail": "External access is turned off." }`. Requests from users signed in to the app go on working, so administrators can investigate and turn it back on.
   Please list which routes and credentials count as "external".
3. **Weight.** Changing it needs `config:write` **and** `users:manage` (the owner's rule: system-wide changes weigh as much as the shared configuration, as in B-60). Without both: `403` as today.
4. **A reason and an audit record.** A `reason` is required to change it. Each change is written to the activity log: who, when, on or off, and the reason.
5. **Reported state.** The current state comes with the configuration (or from the GET above), so the app can show a banner to administrators while external access is off.
6. **Running work.** Say what happens to an external job or stream already running when the switch goes off: stopped, or allowed to finish.

## Please answer

1. The route or key, and its exact shape.
2. Which routes and credentials are treated as external.
3. Point 6.
4. Whether it can ship before the handover. If not, we keep the card hidden, and the item moves to the post-sale backlog.

**Frontend once live:** the card returns in Configuration ▸ System as **External access** ("Turn off to refuse every request from service accounts and external parties at once. For emergencies."). It is shown only with both privileges, asks for the reason before changing, and shows a banner to administrators while external access is off. The manual is updated with it.
