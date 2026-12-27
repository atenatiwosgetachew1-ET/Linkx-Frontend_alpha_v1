# Change log detail

The full, technical list of changes behind each release's short notes in `CHANGELOG.md` (owner, 2026-12-27: the What's new popup shows the short, grouped notes; the detail is kept here). Newest first. Request codes (B-n, S-n), permission names and demo notes belong here, not in `CHANGELOG.md`.

## Next release (detail, up to 2026-12-27)

- Help opens its popup at once with "Loading the manual…" while the manual's code loads the first time (FooterDocumentPopup HelpLoading); before, nothing showed for a few seconds.
- Help's topic list no longer jumps back to the current topic when another topic's sections are opened or closed with its arrow; it follows only a chosen topic or section, or a link.
- Dev only: `?release-preview=1` shows the CHANGELOG's Unreleased section as the next release will announce it (`__LINKX_NEXT_RELEASE_NOTES__`, never in a production build).
- CHANGELOG Unreleased rewritten as short grouped notes for users; this file keeps the detail.
- What's new popup: the title stays on one line; the pill beside × shows only the version and release date ("Version 1.2.3 · Released 27 December 2026", from the CHANGELOG heading), no longer the first note. The manual's picture is taken from the footer version (a released version), not the preview.

### New and changed

- Window tours: the first time you open the Source, Graph, Reports, Tasks or Configuration window, a short tour shows its parts. Take it again from the window's Help with Tour this window.
- After a reload, a Source window whose analysis is still running takes it up again: live log from now on, Terminate, and Download log for the whole log. Pressing Analyze while the window's run is still going follows that run instead of starting another (B-74).
- Aligned with the Service's answers of 2026-12-27 (S-1 to S-16, B-74 to B-77):
  - Source window: every path needs the right to make dataframes (`batch:upload`); Storage and Elasticsearch need `batch:query` too. Uploads take up to 25 files and 50 MB in all (no separate per-file size). A search with 100,000 matches or more says the dataframe is made with a Hive fetch.
  - **Terminate** waits for the Service to say the run has stopped, then marks it stopped; "Stop not confirmed" now means the Service could not be reached or did not stop it in time.
  - **Download log** saves the run's whole log from the Service, from its first line, not only the newest 5,000 lines kept on the page.
  - Connection refusals are worded from the Service's codes, including a malformed address.
  - Tasks: a status the Service does not list reads "Status unknown", not Completed.
  - Reports: the Status filter offers the statuses the Service keeps (New, Flagged, Investigating, Resolved).
  - Configuration: the export password needs 10 characters (was 12), and import refusals are worded by their codes. A cleanup preview is queued and its result appears in Cleanup activity; a reason can be typed.
  - Settings: Users and Profile no longer show a "Locked" account state (accounts have none). Linkx Vigilance is shown to accounts with `reports:read`, `reports:read_system` or `users:manage`.
  - Analyst note: when the Service keeps no note, its text stays in the page's memory only, never in browser storage; a reload loses it, and leaving says so.
- A finished quick analysis gives one notice, **Quick analysis finished** (or **failed**), instead of a second "Quick analysis completed" beside it.
- **Notifications** (the bell at the foot of the launcher): the last 50 notices and messages shown in this tab, newest first, with their kind, source and time. A dot shows what is new since you last looked; entries can be removed one by one or all at once. Kept in the tab's memory only, never in browser storage, and emptied on sign-out. Its colours can be set in the Theme studio (Launcher, "Notifications List").
- Floating windows show their kind's icon at the start of the header, as the docked tabs do, and the header title is a little smaller (13 px, was 14 px). Its colours can be set in the Theme studio (Window Header, "Header Window Icon").
- NBE Daylight: a softer hover edge and a lighter current row in the window lists, a darker line at the launcher's foot, and a gold tint on new entries in the notification list. NBE Darknight takes the same, with its own current row.
- The two window lists (docked tabs' **Show all windows** and the sidebar's **Windows**) now use the same text size, weight, icon size and colours. In the sidebar list, no row is highlighted when it opens, nor after the pointer leaves it; **Enter** still goes back to the previous window. The bell keeps the pressed look while its list is open, as **Windows** does.
- The launcher fits short screens: the space under the logo, then the gaps, then the button heights give way, so **Sign out** and the other buttons at its foot stay in view (also with the **Windows** button of floating windows). A quiet line now separates the buttons that open windows from the ones at its foot; its colour and width can be set in the Theme studio.
- Docked windows hidden with Ctrl+`: **Show windows** is now a pill at the top right of the central workspace, with the number of open windows. Its colours, shadow and corners can be set in the Theme studio ("Show Windows Button").
- Window layout (docked or floating) is forgotten for an account that has not used this browser for 90 days; using it renews the 90 days.
- Settings ▸ Users: long names are no longer cut on busy cards. The marks after the name move to a second line, and the full name shows on hover.
- Help shows only the chapters and sections for what your account can use. **Download manual** prints only those, and the co-analyst answers only from them.
- Help: each topic opens its sections in the list from the arrow at its right end, and topics can be pinned to the top. Pins are kept in this browser.
- Every window has a **Help** (?) button that opens its own chapter over the windows, at the tab you are on in Settings and Configuration.
- Conditional formatting holds at most 50 rules a graph. At 50, **+ Node rule**, **+ Link rule**, **Colour by a property…** and duplicating are greyed with the reason, instead of later rules being dropped without a word.
- Links inside the manual can lead to a section, in Help and in the web manual. A link to a section your account cannot read shows as plain text, and the manual check fails on any link that leads nowhere.
- Graph pictures added to the manual: the Info and Settings tabs, Customize, Conditional formatting and Take a snap.
- Source window: every greyed button and choice now says why, including the main footer button (Continue, Analyze, Map network, Store data, Restart) and the filter's 20-condition limit.
- Source window: a run is blocked, with the reason, when the column mapping has changed since the dataframe was made. Before, the Service refused it.
- Source window: a window that holds a dataframe no longer reconnects when the domain is changed elsewhere; its footer shows **Window domain** (the dataframe's domain and the session's). It takes the new domain when you go back to the input step.
- Source window and Tasks: **Terminate** asks first ("Terminate this run?"). A stop the Service did not confirm reads "Stop not confirmed" and keeps Terminate, instead of claiming the run ended.
- Source window: if **Make it again** in Map columns fails or is cancelled, the dataframe you had is kept.
- Source window: Filter marks as **In use**, and will not strip, the columns of your own column mapping and the fields the domain's rules read, as well as the Source / Target columns.
- Source window: the graph tool shown is the one the connection uses. The empty **Broker messages** table is gone. A window the Service would not reattach after a reload now says so.
- Closing a window, or all of them with Ctrl+Shift+`: an account that cannot save evidence is warned before a run's graph that the Service has not kept is lost.
- Tasks: the log says when its oldest lines were dropped; **Terminate** says why when it is greyed.
- Manual: the Timeline and geo location pictures are retaken.
- Source window: the search box, dates and **×** of the storage and Elasticsearch pages say why they are greyed. A new test fails if any greyed control in the Source window has no reason.
- Source window: after a domain switch, a connected window behind others reconnects only when it comes on top, in docked and floating mode alike.
- Source window: the notes under the Dataframe information (fields the data lacks, own column mapping) are smaller, with space above them.
- Graph window: more room for the graph. The window's inner margin is 2 px, the Timeline bar has only a top line, and the toolbar folds away with a small tab under its right end (the tab keeps the counts in view). It shows a three-line menu icon; its background, border, shadow, icon and counts, and their look when pointed at, can be set in the theme picker ("Toolbar Fold Tab").
- Tasks: **Release session** and **Clear finished tasks** ask first. Clear finished tasks says it clears every filter, and that tasks the Service keeps come back.
- Tasks: **Show graph**, **Terminate** (on another analyst's run, or without analysis:run), **Open in Reports** and **Keep running while I'm away** (on live and quick runs) are hidden where they cannot be used; every greyed control says why.
- Tasks: a stop that fails or is not confirmed, also from the background, reads "Stop not confirmed" instead of Stopped. A failed refresh says the list may be out of date; Scope and Archived go back when their load is refused.
- Tasks: a running Suspicious verdict shows "Provisional"; a rule count the Service did not give reads "count not given", not 0; missing start or end times no longer show odd durations or dashes. Reconfirm says whether it worked.
- Tasks: the evidence popup shows character counters and a hint for an empty title, keeps the keyboard inside, and Escape closes only it. The Kept notice opens once per page and only offers what the account can do. A refused seat message clears when seats change.
- Demo: the task list pages and filters like the Service, has tasks that expire soon, have expired or are archived, answers reconfirm and the summary, and a demo run ends.
- Reports: Alert reports filter by the alerts' own statuses, page by 50 in the window, and search titles, accounts and assignees too. A link to a record that is not on the loaded page says so.
- Reports: opening Reports from a link (Tasks, STR notices, Vigilance) no longer brings back an earlier link's dates, selection or requester; the Vigilance title is kept when Reports is already open. The quick panel's and System panel's Reports entries are hidden for accounts without a reports right.
- Reports: every greyed control says why; the list's empty text fits the tab and the filters; a refused Assigned choice goes back; Enter in Download list downloads; a PDF error gives its reason; Copy JSON says when it cannot copy; Open graph can be tried again after a failed fetch.
- Reports: **Which version?** can be cancelled (Escape, ✕, Cancel) and asks only once; the evidence report no longer claims nothing changed when the version history could not be read.
- Evidence versions: a save someone else got in first is reported under **Evidence not saved** with who saved it; **Back to the original evidence** is hidden without evidence:edit; the save tooltip says when a version went back to the original.
- My graphs: refusals name the action and permission; one message for a too-large save; a graph opened from or saved to My graphs counts as saved when closing or signing out; My graphs memory is cleared at sign-out; the tab keeps its search, sort and page per Reports window; version counts come from the Service; greyed controls say why; a save from a window not tied to a saved graph says it makes a new graph.
- Session: a refusal a window handles itself still lets an ended sign-in be noticed (no extra notice).
- Demo: report lists honour their filters and permissions, System reports have a second page, Service evidence has an analyst-requested, a graph-less and an archived record, evidence versions are kept per record, and My graphs answers its refusals (`&mygraphs=full` for the graph limit).
- Table: every greyed control says why (Export with no rows, Open as table/chart with no data, the last shown column); the unlinked tip shows only when it can be used, and the window limit otherwise; view-only accounts get no context menu.
- Table: Copy rows starts with the CONFIDENTIAL marking; the PDF always carries the run-settings remark; with Selected, counts and the Print popup count only the rows shown; a Table saved with My graphs keeps its filter and title.
- Chart: Reset and unticking a level in New chart ask first; export failures and charts left out of a snap are reported; every page is framed and marked; greyed controls say why; view-only accounts see colour controls greyed with the reason and no Generation choice.
- Chart: plain texts for a failed chart ("The chart could not be computed."), the 5,000-entity advice and the Generation hint (Libraries ▸ Chart defaults); no developer notes or third-party names in hints; Selected with nothing selected says so; the New chart menu works with the keyboard.
- Evidence and My graphs versions: a version saved without a layout keeps its run settings.
- Table and Chart: the counts leave out text notes and theme lines in every scope; the Chart window's unlinked tip and context menu follow the Table window's rule; the Temporal Metrics legend no longer covers the axis names.
- Demo: the saved graph "Hub accounts, first pass" opens with run settings, a table sorted by amount and two charts.
- Configuration: unsaved changes (including Domains) are no longer lost silently: Reload and closing the window ask first, and leaving the page or signing out lists them; the typed password goes when the window closes.
- Configuration: Import, Reset and a domain switch keep the current configuration when the Service sends none back; classified-entity rows without a Key are named before Save; the active rule picker offers "Choose a rule"; every greyed control says why; Service codes are worded; importing shows "Checking the file…".
- Configuration ▸ Domains: score lineage values are checked, built-in values are marked, a save never replaces a newer version (theirs is shown, yours kept for Apply again), fields wait while a save runs, and Discard changes asks first.
- Configuration ▸ Domain profiles and Activity log: unsaved profile and New domain drafts ask before they are lost, history failures are said, filters are checked and paging keeps them, Preview cleanup lists what it would remove when the Service says.
- Demo: Configuration answers like the Service: domain profiles, new domains, thresholds, score lineage, sections and their histories, encrypted export and import, the activity log and cleanup, with versions and permissions.
- Help: a window's ? and a section chosen in the list scroll the section's heading to the top, also when pictures above it load late; the topic list brings the topic and section being read into view, and a topic opened at a section starts with its sections shown.
- Settings: the theme, Theme studio changes and the workspace switches are kept per account; imports keep only real theme settings and ask first; typed theme values (also in Pick on screen) are checked; resets, "Use the organisation's" times and turning off "Remember window layout" ask first (it forgets only your account's workspace); inactivity saving shows its state and worded refusals; Profile and the Session chip no longer show another tab's or a guessed value; Integration has its own Help chapter.
- Settings ▸ Users: switching an account off, and closing a form with unsaved changes, ask first; failed reads say so with Retry; one username rule (letters, digits, . _ @ : -); greyed controls say why; your own Active switch is hidden. Creating an account always says so, and opens Existing users at the new account, marked New.
- Settings ▸ Service accounts and Linkx Vigilance: switching an account off and pausing the engine ask first; only permissions your account may give are offered; secrets and typed tokens are dropped when no longer needed; "Copied" only when it worked; worded refusals; Refresh reloads Vigilance; the summary PDF shows a paused engine; the demo keeps users, service accounts, the engine state and inactivity times. The new-secret notice names its account and goes when that account is switched off or deleted; a system account shows "Always on" instead of a switch.
- Workspace: activity in any of your tabs keeps all of them awake; while locked nothing else can be seen or used, Sign out on the lock screen asks first and every sign-out warning lists what would be lost; failed auto-login, refused renewal, a Service lock and single sign-on errors are said in plain words; Enter in a question presses the focused button.
- Workspace: the Quick analysis panel is hidden from accounts that cannot run; Stop asks first and says when it is not confirmed; System panel buttons and cards follow the launcher's rules and say refused apart from unreachable; greyed controls say why; the external-access banner says when it could not check.
- Windows: closing a changed Graph asks first; the restore offer lists windows that will not open and why; maximised windows come back maximised; "Show windows (n)" after hiding docked windows; window keys rest during Presentation; the saved workspace keeps no typed dates and only ids for evidence.
- Presentation has its own Help chapter; replacing a saved board asks first; boards are capped at 20 per browser. The analyst note says when it is kept in this tab only. The guided tour starts again on a first visit (it could be lost by a re-render).
- Libraries: Graph, Table and Chart defaults and icon sets are kept per account in this browser (shown as Personal); the next account on the same browser no longer inherits them. Graph rendering stays per device.
- Libraries: Reset to built-in and Remove icon ask first; Remove (rules) and Delete (icon sets) show their 6-second countdown; every greyed control says why; a failed save or list reload is said.
- Libraries: built-in rules have no Remove; the template download shows its progress; Graph rendering shows why GPU drawing may be slow; layout names are readable; Copy details no longer carries an empty line.
- Libraries: view-only accounts no longer see Print table defaults or Icon sets; the window's Help opens at the section shown, and the title follows the section.
- Icon sets: imported icons are checked like uploads (100 KB, SVG cleaned) and the import says what was left out.
- Source: the Rules library link is hidden without config:read and says what Libraries does.
- Demo: rule upload, removal (built-in refused) and the rule template answer like the Service.
- STR alerts: **Send feedback** asks first and lists what goes (verdict, findings, tables, charts, graph picture) and what is left out; the Extracted results popup lists the cuts with numbers.
- STR alerts: a feedback error the Service did not name no longer marks the alert Feedback failed: it stays sendable, with "STR feedback not confirmed" and the reason. A refused start reads "STR analysis not started".
- STR alerts: "Analysing…" clears when the run ends, and the list is read again when the connection comes back; the "need your analysis" notice counts only alerts awaiting your analysis.
- STR alerts: a supervisor who is not the assignee gets a read-only view; Download PDF makes one PDF at a time and says why it failed; every greyed control says why; the verdict choice works with arrow keys; pictures and tables are dropped from the page once the feedback is acknowledged.
- Leaving or signing out: extracted STR results not yet sent are listed among what would be lost; alert notices no longer end in a double full stop.
- Tasks: Show graph on an STR alert's run opens the alert's graph also after a reload.
- Demo: STR alert failure paths on request (`&alerts=fail`, `lost`, `too_large`), an alert assigned after the start (`&alerts=assign`), progress lines, and 404 for an unknown alert.
- Demo: answers a domain's presentation (actor profile and formatting rules, empty until a demo admin saves them), sensitivity, columns and their history, so the Graph and Configuration windows have no unanswered requests.
- Demo: domain switches are kept, so a connected Source window can be seen reconnecting; the analyst is offered only their granted domains.
- Source window: the live path needs **batch:query** like the batch paths, so an account without it is no longer led to a step it cannot pass.
- Source window: **Open configuration** and **Save in Configuration** show only to accounts that can use them. **Terminate** shows only with **analysis:run**. **Keep running while I'm away** no longer shows on live runs, where it cannot be used.
- Source window: refused uploads name each file and why. The limit reads "50 MB each, 50 MB in all", and a new selection says it replaced the files staged before.
- Source window: the log says when older lines were dropped. A session the Service did not close, or a connection it did not disconnect, is now reported instead of passing silently.
- Manual: the Source window is described in four chapters (the window, getting the data in, preparing the dataframe, the run), with all its messages, limits and keys.
- Help's topic list marks the section you are reading, and Help's scrollbars take the theme's panel scrollbar colours wherever it opens.
- Graph: every greyed right-click item now says why in its tooltip, and the greyed **Layout** button tells a view-only account why it is off.
- Graph: a view-only account no longer sees **Unpin** on Pinned Evidence rows or **Ungroup** on Merged & Grouped rows (they could not be used).
- Graph: the actor profile card and the snap popup now point to the right place for profile details; the undo-limit notice now says it counts entities and links together.
- Manual: the Graph window is now covered in four chapters (The Graph window, Working on the graph, The Graph side panel and styling, Timeline and map), with every Graph message in Messages and every Graph limit in the Reference; the co-analyst chapter says its replies are samples (Preview).

### Improvements

- The manual's screenshots can be checked against the app: `npm run manual:compare` retakes them into a scratch folder, compares each with the manual's picture and lists what changed and where it is shown, with a side-by-side page. The manual's own images are not touched.
- The user manual is now checked against the app: `npm run manual:check` (also part of the automatic check) fails when a window or tab has no chapter, and lists button labels the manual names but the app no longer shows.

