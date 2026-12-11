# Linkx v1.2.0 release review

The live deployment was v1.1.3 on 2026-12-10. The matching tag and `main` both pointed to `996916ef`. The review covers the seven commits through `e5786940` on `develop`, plus the release preparation in the working tree. The baseline diff covers 164 files, including the exported handoff conversation and manual changes. Presentation and the new Graph tools warrant a minor release, so the announcement is prepared for v1.2.0.

| Area | Changes since v1.1.3 | Release verification |
| --- | --- | --- |
| Presentation and companion windows | Resizable and focusable fullscreen boards, shared-source refresh with backoff, saved boards, display lock, alerts and finding navigation, graph camera preservation, Chart and Table previews | Chromium ran nine panes with one graph. Resizing kept the live canvas instance, zoom and centre. The graph appeared once in the alert list and refreshed once. An injected failure left the existing view in place. |
| Graph layout and editing | Timeline, fewer crossing links, entity spacing, routing, selection-only layout, group frames, grid and ruler, snapping, alignment, keyboard editing, link labels, shapes, images and event frames | Tests cover layouts, placement, drawing and editing. A GPU-enabled workstation run with dense graphs is still needed to measure redraw time and check the geographic overlay. |
| Graph detail and persistence | Overview neighbours, editable properties on manually added entities, CSV and Excel property import, My graphs snapshot warning and popup, exported graph changes | Tests cover Graph panels and saved copies. The next smoke test with the live Service should cover a Source analysis in progress and reopening that saved snapshot. |
| Themes and interface | NBE Daylight and Darknight, Theme Studio, timeline player, right-panel styles | Theme token validation is clean. The Chart and Table presentation styles are scoped to previews. The right-panel Geo slider now uses the panel’s own range styling. |
| Source and host assets | Source cleanup reports the Service’s refusal. The Geo halo uses a bundled world map and requests local detail around the active view. | The detailed map directory exists on the release host and stays out of Git. Check that tiles are served under `/linkx/graph_maps/detail/` after deployment. |
| Release announcement and Help | A Privacy Policy-style popup, a summary on hover, and the clickable footer version. Chapter and screenshots updated. | Chromium verified first visit, dismissal, reload, hover summary, reopening and focus return with the upcoming version. It also verified that the popup waits for workspace restore and opens over restored windows. |

## Commits reviewed

| Commit | Main work |
| --- | --- |
| `3b615a22` | Grid, shapes and images, Geo halo, Timeline chart and event frames |
| `02b776cd` | Timeline dates, event colors and attachments, pointer picking |
| `cb636c44` | Dense-link drawing and the large Timeline demo |
| `b76f7e83` | Entity Overview and editable properties, link text and graph drawing refinements |
| `cfa5578f` | Graph shortcuts, paste placement, group frames, layout and routing controls, and live toolbar notices |
| `b7592727` | Presentation monitoring and workspace refinements from the December 10 session |
| `e5786940` | Presentation, saved graph and Timeline player refinements from the December 10 session |

## Performance and release checks

- All 1,885 tests passed across 228 files after the fixes. ESLint reported zero errors and four existing warnings. Theme validation passed without warnings, and the 27-chapter manual built as HTML and PDF.
- Pane interaction now reuses monitoring summaries while the sources and assignments stay the same. Graph selection reports through one stable callback. Shared graphs continue to use one refresh request per board.
- The dense-link renderer already defers settled line widths and temporarily simplifies drawing while moving the canvas. Compare Standard and GPU on a workstation using **A year of transfers (timeline)**, and repeat with Geo halos active. The nine-pane demo smoke test verifies behavior on resize and refresh, with workstation timing and memory measurements still open.
- Dev preview is available at `/?demo=analyst&release-preview=1`. Use the version in the footer to reopen it. The version and package bump are performed by the normal [release procedure](release-procedure.md).
