# Changelog

What changed in each release of Linkx, in plain words. Newest first. Each release is tagged `v<version>` in git; how to release: `docs/release-procedure.md`.

## v1.1.3 (2026-12-04)

- Settings window ▸ Style customization sealing.

## v1.1.2 (2026-12-04)

- Source window ▸ Storage reads **ClickHouse** tables beside HDFS files: choose **ClickHouse** in the page's header, connect, search tables (with an optional date), tick them and continue. The Service reads them with its own read-only account (B-70).
- The quick panel's **Hadoop Cluster** card is greyed out while the session searches ClickHouse (quick runs read HDFS only).
- Quick analysis panel: hovering the Analyze button, while it can be pressed, slides the gradient's left colour across until it fills the button.
- Quick analysis panel: only while a run is Running does its status mark beat, with the mark and the word in red (as a live stream in the Source window); getting ready and Queued hold still.
- Quick analysis panel: the Analyze button is hidden while a run gets ready or goes; the status line, with Cancel or Stop, takes its place.
- Quick analysis panel: while a run is going, its status line shows a thin passing line along its top and a soft sheen across its background, in the theme's Running colour.
- Graph window: a text label added from the right-click menu can be clicked anywhere on its words, not only at its centre.
- Graph window: Ctrl+Z undoes and Ctrl+Shift+Z redoes (Cmd on a Mac) in the Graph window in front; a text field keeps its own undo.
- Graph window: the Graph Alerts card says, in its footer, that it scans only what is drawn.
- Graph window: the Graph Alerts, Pinned Evidence and Merged & Grouped cards have a **Show only these** funnel that draws only their entities and the entities directly linked to them; clicking it again, or Undo, brings the view back.
- Graph window: each Undo / Redo step also brings back the zoom and pan, so Bring to Front and the cards' filter are undone with the view as it was. Both are kept as light view steps, so they can be undone one after another on graphs of any size (edits still stop being undoable past 4,500 entities and links).
- Graph window: while the run behind a graph is still going, the words "Run going: reload" give way to a red live dot with ripples at the head of the toolbar and a streak along its lower edge; its note shows by itself every few seconds, and clicking the dot loads the graph again. Once the run has finished, the dot holds still instead of the words "Run finished: reload", and goes away once the latest graph is loaded.
- Windows open **docked** as tabs by default. Settings ▸ Preferences ▸ **Dock windows as tabs** chooses docked or floating, and the launcher's **Dock** / **Float** button does the same; the choice is kept per user in this browser.

## v1.1.1 (2026-12-04)

- Releasing is one command: `scripts/release.sh <version>` (no visible change in the app).
- Fix: with two tabs open, reloading one could sign both out (a personal sign-in). A new tab's first requests waited no longer for the open tab's sign-in, and their refusals were taken as the sign-in ending. Requests now wait for the sign-in, and a refusal of an older or missing token never ends the current one.
- Fix: the default account now gets the refresh cookie too (auto-login is sent as POST, so the browser includes its Origin).

## v1.1.0 (2026-12-04)

- Security: the sign-in token is kept in the page's memory only, never in browser storage; open tabs share it. A reload gets the sign-in back from the Service through a cookie the page cannot read (B-69), for up to 12 hours from signing in.
- The repository is a fresh start: the app is at its root; the earlier app is kept only at the git tag `legacy-final`.

## v1.0.0 (2026-12-03)

The first release of this app as the live Linkx, at `https://172.27.23.21/linkx/`, replacing the earlier app.

- The workspace: Source, Graph, Table, Chart, Tasks, Reports, Libraries, Configuration and Settings windows, the quick analysis panel, the analyst note and the co-analyst.
- Reports: STR alerts with analysis, extracted results and feedback to the parent service; system reports; Service evidence with versions; **My graphs**, the analyst's own saved graphs.
- STR feedback marks results the analyst modified, in the PDF and to the Service.
- The quality audit's findings decided (`docs/quality-audit-report-2026-12-03.md`).
- The user manual, with screenshots, in the app's Help and as a PDF.
- The version is shown in the workspace footer.
