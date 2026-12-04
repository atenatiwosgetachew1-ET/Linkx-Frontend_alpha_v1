# Changelog

What changed in each release of Linkx, in plain words. Newest first. Each release is tagged `v<version>` in git; how to release: `docs/release-procedure.md`.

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
