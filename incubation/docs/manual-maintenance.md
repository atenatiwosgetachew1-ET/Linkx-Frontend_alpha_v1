# Keeping the user manual current

**Owner's rule (2026-12-02):** the user manual is part of the product. Any change that reaches what a user sees — a screen, a label, a button, a limit, a message, a permission — updates the manual in the same piece of work. A change is not finished while the manual still describes the old screen.

This file is for every session that works on the frontend (`incubation/`).

## Where the manual lives

| What | Where |
| --- | --- |
| Chapters (one source for Help, the web manual and the PDF) | `manual/chapters/*.md` (front matter: id, title, part, order, summary) |
| Screenshots | `manual/images/*.png` |
| The reader (Markdown → blocks) | `src/shared/markdown/markdown.js` |
| In-app Help | `src/workspace/components/HelpPopup.jsx`, `src/workspace/lib/helpChapters.js` |
| The PDF composition (build script and Help ▸ Download manual) | `src/shared/manual/manualPdf.js` |
| Web manual + PDF build | `scripts/manual-build.mjs` → `manual/dist/` (git-ignored) |
| Screenshots script | `scripts/manual-shots.mjs` + `scripts/manual-shots/{helpers,everyone,analysis,results,admin}.mjs` |
| Demo data for screenshots | `src/dev/demo/` (development only; invented data) |
| The co-analyst's manual search | `src/workspace/lib/helpSearch.js` (answers from the same chapters) |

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
4. **A new screen or state needs a picture?** Add a shot to the right file in `scripts/manual-shots/` (shape: `{ file, url: '?demo=<role>', setup(page), clip?, floating?, tour? }`; docked by default, 1440×900).
   If the demo cannot show it, **do not skip the content**: reference the image in the chapter anyway. A missing file shows as a named "Image to place" template in Help, the web manual and the PDF, and the build lists it. The owner places those by hand; never add them to a shot list (a retake would overwrite the owner's file).
5. **Rebuild and check:**
   `npm run manual:build` — must succeed; it prints the images still to place.
   `npx vitest run` and `npx eslint src scripts`.
6. **Tell the owner** what changed in the manual, in the same report as the code change.

## Rules that do not change

- **Screenshots show invented demo data only, never real records.** Use `?demo`, `?demo=admin|manager|viewer|superuser`, `?demo=analyst&signin`.
- Screenshots are taken docked, except the Windows chapter's floating ones (`floating: true`).
- Every shot runs with the guided tour kept away (`window.__LINKX_NO_TOUR__`), unless the shot shows the tour (`tour: true`).
- The PDF carries the CONFIDENTIAL watermark and the marking "CONFIDENTIAL · For authorised users only · Do not distribute" (as the reports do). A copy downloaded from Help is built in the browser for the signed-in user and stamped "Prepared for *name* on *date*". The manual is never served as a public file.
- The guided tour (`src/workspace/lib/walkthrough.js`) points at parts of the workspace by their labels: if a launcher button or a workspace part is renamed or moved, update its step too, and its Help section link.
- The co-analyst answers from the chapters: a renamed heading changes its "Platform help" links; nothing else to do.

## Planned manual amendments (waiting on other work)

Changes the manual must take when the work they depend on is done. Make them in the same piece of work that finishes it, then remove the item here.

| Waits on | Amendment |
| --- | --- |
| **The Service's answer to B-61** (owner, 2026-12-03: images at double density) | Retake every shot at double density: `MANUAL_SCALE=2 npm run manual:shots`. `manual/images/sizes.json` records each image's display size, so they show at their normal size, only sharper. Raise the PDF's image limit in `scripts/manual-build.mjs` and `src/workspace/lib/manualDownload.js` (`JPEG_MAX_WIDTH` 1100 → about 1800, quality 0.8 → 0.85), rebuild, and check the PDF's size (about 6.4 MB today; expect 12–16 MB). Make double density the default in `scripts/manual-shots.mjs` once done. Trial image already at double density: `workspace-launcher`. |
| **B-61** (one switch for external access; the Service to enforce it) | `17-configuration.md` ▸ System ▸ **Services**: add **External access**, with what it refuses (service accounts and external parties; signed-in users go on working), who may change it (`config:write` and `users:manage`), the reason asked, the banner while it is off, and the refusal message external callers get. Add a troubleshooting row for "External access is turned off." Retake `configuration-system` (scroll to the Services block, or a clipped shot of it). Add the banner to the chapter if it shows outside Configuration. Add a line to the PDF's revision history (`src/shared/manual/manualPdf.js`, the `Revision history` table) if the manual's version changes for it. |

## Planned: `npm run manual:check` (not built yet)

Agreed with the owner on 2026-12-02 as the way to catch changes before they are forgotten. When built, run it before each release and after any round of UI changes.

1. **Screenshot comparison.** Retake every shot into a scratch folder (never over `manual/images/`), compare each with the manual's image pixel by pixel, ignoring tiny differences (clock times in the demo data), and report which images changed, by how much, and which chapter and section shows each. Write a side-by-side page: the manual's image, the new one, and the changed areas marked.
2. **Label check.** Collect the bold labels in the chapters (`**Take the tour**`, `**Restart**`, …) and look for each in `src/`. A label the code no longer contains usually means a renamed or removed button: report the chapter and line.
3. **Report:** nothing listed = the manual is current. Otherwise accept new screenshots with `npm run manual:shots -- <names>`, fix the text, rebuild.
4. Later, the same command can run in CI on every change to `src/`, so a reviewer sees which manual images and labels changed before merging.

About half a day of work, frontend only: the pieces exist (the shots script; image comparison in the headless browser's canvas, as used for the PDF's JPEG copies).

## Also planned, after the sale

- Window tours (a short tour the first time each window opens).
- Manual images replaced from the UI by a superuser (needs a Service store; estimated 4–6 days frontend + 2–3 backend).
- The co-analyst's real model given the matching manual sections as context.
