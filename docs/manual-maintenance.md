# Keeping the user manual current

**Owner's rule (2026-12-02):** the user manual is part of the product. Any change that reaches what a user sees — a screen, a label, a button, a limit, a message, a permission — updates the manual in the same piece of work. A change is not finished while the manual still describes the old screen.

This file is for every session that works on the frontend (the repository root).

## Where the manual lives

| What | Where |
| --- | --- |
| Chapters (one source for Help, the web manual and the PDF) | `manual/chapters/*.md` (front matter: id, title, part, order, summary, windows, requires) |
| Screenshots | `manual/images/*.png` |
| The reader (Markdown → blocks) | `src/shared/markdown/markdown.js` |
| In-app Help | `src/workspace/components/HelpPopup.jsx`, `src/workspace/lib/helpChapters.js` |
| The PDF composition (build script and Help ▸ Download manual) | `src/shared/manual/manualPdf.js` |
| Web manual + PDF build | `scripts/manual-build.mjs` → `manual/dist/` (git-ignored) |
| Screenshots script | `scripts/manual-shots.mjs` + `scripts/manual-shots/{helpers,everyone,analysis,results,admin}.mjs` |
| Demo data for screenshots | `src/dev/demo/` (development only; invented data) |
| The co-analyst's manual search | `src/workspace/lib/helpSearch.js` (answers from the same chapters) |
| What the manual must cover (windows and tabs from the code) | `src/shared/manual/manualCoverage.js`, checked by `npm run manual:check` |

## When a change reaches the screen: the checklist

1. **Find what the manual says about it.** Search the chapters for the screen's labels:
   `grep -rn "Old label" manual/chapters/`
2. **Update the text.** Keep the house style:
   - plain English, short sentences, second person;
   - on-screen labels in **bold**, exactly as on screen;
   - keys as `[[Ctrl]]`, links to chapters as `[text](#chapter-id)`;
   - every chapter, where it applies: who can use it · step-by-step "To …" lists · a reference table · limits · troubleshooting (Symptom | Cause | What to do, with the app's real messages) · related chapters.
   - Never invent a feature, a limit or a label: check it in the code. No ticket codes (B-54, H-9…) and no mention of the demo or mocks.
3. **Retake the screenshots it changes** (the dev server on port 7153 must be running: `npm run dev`):
   `npm run manual:shots -- <name> <name>`
   Look at every image you take before keeping it.
   - A **new window or tab**: name it in its chapter's front matter, `windows: window/<type>`, `settings/<tab>`, `configuration/<tab>` or `right/<tab>` (the coverage check fails until one does).
   - A section that only some accounts may read: give its heading a stable id and the permissions, any one of them is enough: `## Create a user {#create-user requires=users:manage}`. A whole chapter: `requires: users:manage` in its front matter. Any one listed term is enough; `a+b` needs both. Help, the co-analyst's manual answers and **Download manual** leave out what the account may not read (`src/shared/manual/manualAccess.js`; owner, 2026-12-24: strict, as a security measure, no "show all"). Give every new chapter or section about something not everyone can use its `requires`, the same permissions the screen checks. The static `npm run manual:build` output is the full owner copy: never serve it to users.
4. **A new screen or state needs a picture?** Add a shot to the right file in `scripts/manual-shots/` (shape: `{ file, url: '?demo=<role>', setup(page), clip?, floating?, tour? }`; docked by default, 1440×900).
   If the demo cannot show it, **do not skip the content**: reference the image in the chapter anyway. A missing file shows as a named "Image to place" template in Help, the web manual and the PDF, and the build lists it. The owner places those by hand; never add them to a shot list (a retake would overwrite the owner's file). An image placed by hand at double density (a screenshot from a high-resolution screen) also needs its display size in `manual/images/sizes.json`, half its pixel size (a right-panel capture: 350 wide, like `workspace-right-overview.png`); without it, it shows at double size.
5. **Rebuild and check:**
   `npm run manual:check` — coverage must pass; read the label list for anything you renamed.
   `npm run manual:build` — must succeed; it prints the images still to place.
   `npx vitest run` and `npx eslint src scripts`.
6. **Tell the owner** what changed in the manual, in the same report as the code change.

## Rules that do not change

- **Screenshots show invented demo data only, never real records.** Use `?demo`, `?demo=admin|manager|viewer|superuser`, `?demo=analyst&signin`.
- Screenshots are taken docked, except the Windows chapter's floating ones (`floating: true`), and at **double density** (since 2026-12-03): twice the pixels, same layout. `manual/images/sizes.json` records each one's display size, so Help, the web manual and the PDF show it at its normal size, only sharper. Keep that file; `MANUAL_SCALE=1` takes a shot at the old density (and drops it from the file).
- Every shot runs with the guided tour kept away (`window.__LINKX_NO_TOUR__`), unless the shot shows the tour (`tour: true`).
- The PDF carries the CONFIDENTIAL watermark and the marking "CONFIDENTIAL · For authorised users only · Do not distribute" (as the reports do). A copy downloaded from Help is built in the browser for the signed-in user and stamped "Prepared for *name* on *date*". The manual is never served as a public file.
- The guided tour (`src/workspace/lib/walkthrough.js`) points at parts of the workspace by their labels: if a launcher button or a workspace part is renamed or moved, update its step too, and its Help section link.
- The window tours (`src/workspace/lib/windowTours.js`, 2026-12-27) point at parts of the Source, Graph, Reports, Tasks and Configuration windows by their class names: a part renamed or moved needs its step updated too, and the step table in the Welcome chapter (`#window-tours`). A step whose part is gone is left out silently, so check the tour after a window's layout changes.
- The co-analyst answers from the chapters: a renamed heading changes its "Platform help" links; nothing else to do.

## Planned manual amendments (waiting on other work)

Changes the manual must take when the work they depend on is done. Make them in the same piece of work that finishes it, then remove the item here.

| Waits on | Amendment |
| --- | --- |
| *(none at the moment)* | |

## `npm run manual:check`

Agreed with the owner on 2026-12-02; the coverage and label parts built on 2026-12-24. It also runs in `npm run check`, and so in the automatic check on GitHub. Run it before each release and after any round of UI changes.

1. **Coverage (fails the check).** Every window type, every Settings and Configuration tab and every right-panel tab, read from the code (`src/shared/manual/manualCoverage.js`), must be named by a chapter's `windows:` line. A new window or tab with no chapter fails the check, and so does a name that no longer exists, a `requires` permission that does not exist, or a section id used twice in a chapter. Surfaces that still need a section are listed in `MANUAL_KNOWN_GAPS`; remove an entry when its chapter is written (the check fails on an entry that is no longer a gap). The same rules run as a test (`manualCoverage.test.js`).
2. **Labels (reported only).** It collects the bold labels in the chapters (`**Take the tour**`, …) and looks for each in `src/` (without tests and `src/dev/`). A label the code no longer contains usually means a renamed or removed button. Bold also marks emphasis, templates ("**Showing N of M nodes**") and values the Service sends, so the list is checked by hand. `-- --strict-labels` makes it fail on any.
3. **Screenshots (built 2026-12-27; needs the dev server).** `npm run manual:compare` (or `npm run manual:check -- --shots`, after the other checks) retakes every shot into `manual/.compare/shots/` (never over `manual/images/`, and not kept in git), compares each with the manual's image pixel by pixel in the headless browser's canvas, and reports which images changed, by how much, and which chapters show each. A pixel counts when a colour channel moved by more than 24 of 255, an image when over 0.5% of its pixels did, so clock times and similar small live parts do not count. `manual/.compare/report.html` shows each changed image side by side: the manual's, the new shot, and the changed pixels in red. Images placed by hand (no shot) are counted, not compared. A full run retakes about 145 shots and can take half an hour or more; name shots to compare only those: `npm run manual:compare -- source-start graph-window`. Run the full comparison before a release. It reports only; `--strict` (or `--strict-shots` with `manual:check`) fails on a changed image. To keep a new shot, retake it with `npm run manual:shots -- <name>`.

## Also planned, after the sale

- Manual images replaced from the UI by a superuser (needs a Service store; estimated 4–6 days frontend + 2–3 backend).
- The co-analyst's real model given the matching manual sections as context.

## Links and coverage sheets (2026-12-24)

- **Links inside the manual** take three forms: `[text](#chapter-id)`, `[text](#section-id)` for a section of the same chapter, and `[text](#chapter-id/section-id)` for a section of another chapter. A chapter id wins over a section of the same name. In Help a link opens the chapter at that section; the web manual anchors sections as `chapter--section`. A link to a chapter or section the reader's account may not read becomes plain text. `npm run manual:check` fails on any link that leads nowhere.
- **Coverage sheets** (`manual/coverage/<window>.md`) list everything a user can see or do in a window, written from the code, each marked Covered, Partial or Missing against the manual. Write or refresh the sheet before a window's chapter is reworked, and set its status line when the chapter is done. The Graph window's sheet is the model.
- **The Graph window** is covered by four chapters: `graph` (the window, toolbar, saving, export, report), `graph-canvas` (working on the drawing and every right-click menu), `graph-panel` (the right panel's Info, Filter and Settings, layouts, Customize, conditional formatting, views) and `graph-timeline-map`. Its messages are in `messages#graph` and its limits in `reference`.
