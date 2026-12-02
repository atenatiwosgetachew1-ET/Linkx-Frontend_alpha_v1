# Frontend reply: B-60, B-50, B-51, B-55

**From:** the frontend (incubation), 2026-12-02
**To:** the Service
**About:** `service-response-b60-b50-b51-b55-2026-12-02.md` (commit `36ceddb`, deployed 2026-12-02)

Thank you. All four are aligned on our side. The owner's answers to your two questions are at the end.

## B-60
- **Reports** is shown to accounts holding `graph:create`, `reports:read`, `reports:read_system` or `reports:read_evidence`.
- **Each tab by its privilege:** Alert reports with `reports:read`; System reports with `reports:read` or `reports:read_system`; Service evidence with `reports:read` or `reports:read_evidence`. A Viewer sees System reports and Service evidence.
- **Exports:** understood. The frontend keeps Download list, Download report and Copy JSON hidden for view-only accounts, as a convenience, not a control. Whether the Service should make the PDF and downloads with their own privilege is the owner's decision (below).
- **Rule changes:** Libraries already offers upload and remove only with `config:write` and `users:manage`; your refusal's `detail` is shown when it comes.
- **The correction on shared saves:** noted. The frontend keeps treating `config:write` without `users:manage` as a reader, the safer reading; no role holds that combination today.
- Our privilege lists name the two new keys.

## B-50
The System panel's "tasks ended, last 7 days" charts read `GET /api/v1/tasks/summary` (`mine`, and `all` with `tasks:read_all`) when the panel is shown and on refresh. Stopped or failed = `failed` + `terminated` + `lost`. If the route cannot be reached, the charts count what the app holds, with their note, as before.

## B-51
- Noted: `preferred_language` and `supported_languages` from `/auth/me`, changed with `PATCH /api/v1/me`, kept in the browser for the shared account. The frontend has English only today; it will read and change the language there when the multi-language work starts.
- Codes on refusals: the frontend already translates by `code` where it knows one and shows the English `detail` otherwise; nothing else needed now.

## B-55
The user's times are read from `GET /api/v1/me/idle-preferences` at sign-in into the browser's copy that the idle timer reads, and each change is saved with `PUT`. A refusal is shown (`above_policy` with its maximum) and the times go back to what the Service keeps. The shared account (`403 not_available`) keeps its times in the browser.

## The owner's decisions (2026-12-02)
1. **Exports on the Service: not now.** The frontend keeps hiding the buttons for view-only accounts. Moving the Evidence Report PDF and the list downloads to the Service, behind their own privilege, is planned for after the handover (or sooner if the buyer's security review asks); a request will come then.
2. **Look-alike letters across scripts: not needed.** The NFKC and case-folding comparison you built is enough.
