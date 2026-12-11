# Releasing Linkx

Updated 2026-12-03 (owner: versions, a release script with rollback, an automatic check, a `develop` branch). Linkx is served at `https://172.27.23.21/linkx/`.

## The flow

| Place | Address | What it is |
|---|---|---|
| Dev | `http://172.27.23.21:7153` (`npm run dev`) | Where work happens. Never shown to users. It talks to the same Service as live: real data and sessions |
| Live | `https://172.27.23.21/linkx/` | What users get. Changed only by a release |

1. **Work on `develop`** (or a branch from it). Commit with a one-line summary after the date.
2. **The automatic check** (GitHub Actions, `.github/workflows/linkx-check.yml`) runs lint, every test, the theme check and a build on every push. A red mark means do not release.
3. **Release, one command,** in the VS Code terminal (**Terminal ▸ New Terminal**, it opens in `/var/www/linkx-frontend` on the server):

```bash
scripts/release.sh 1.2.0      # the new version: see "Versions" below
```

   Before that: you are on `develop`, everything is committed and pushed, and `CHANGELOG.md` has a `## Unreleased` section saying what changed. The script then:
   - checks everything (lint, tests, theme, build). If anything fails it stops, and nothing has been committed;
   - sets the version, turns `## Unreleased` into `## v1.2.0 (date)`, and commits;
   - moves `main` up to `develop`, tags `v1.2.0`, and pushes all three;
   - builds, switches `/linkx/` to the new release, and puts you back on `develop`.

4. **Check it** (part 4 below), from the parent app.
5. **Going back:** `scripts/release.sh rollback` makes the previous release live again in a second. Run again, it goes forward again.

`scripts/release.sh status` shows what is live and the releases kept.

## Versions

`MAJOR.MINOR.PATCH`, in `package.json`, tagged `vMAJOR.MINOR.PATCH`. A fix uses PATCH (1.0.1). A new feature uses MINOR (1.1.0). A large change, such as single sign-on, uses MAJOR (2.0.0). The workspace footer shows the version, and its tooltip shows the short release summary and build commit when available. Each release's `RELEASE` file records its version.

The in-app announcement uses the active version’s section in `CHANGELOG.md` when there is no custom announcement for that version. Keep the first bullet short enough to work as the footer summary. To provide a custom summary and sections, add the version to `src/workspace/lib/releaseNotes.js`. To review the custom preview in dev, open `/?demo=analyst&release-preview=1`. Preview acknowledgements use their own storage keys.

## What the script does

- Refuses unless the repository is clean, HEAD carries the tag `v<version>` of `package.json`, and `.env.production` sets `VITE_BASE_PATH=/linkx/`.
- Runs `npm run check`; any failure stops it.
- Builds into `/var/www/linkx-frontend/linkx-releases/<tag>/` and switches the link `linkx` to it in one step. The web server needs no change.
- Keeps the newest five releases, never removing the live or the previous one.
- The first run turned the plain `linkx/` folder of 2026-12-03 into a release named `before-releases-…`.

## Never check out old commits in this folder

This folder is also where the live site sits (`linkx`, `linkx-releases/`, `linkxCDR2026/`, all outside git). Checking out a commit from before 2026-12-04 (for example the tag `legacy-final` or `v1.0.0`) brings back files that git then deletes again on the way back, and it took `linkxCDR2026/` and `.env` with it once (2026-12-04, restored within minutes). To look at old code, use another folder: `git worktree add ../linkx-old legacy-final`, or `git show legacy-final:<path>`.

## Before releasing

- `.env.production` settings that follow the Service: `VITE_REFRESH_COOKIE=true` only once the Service with the refresh cookie (B-69) is live.

- Every Service route the release needs is live (its B-n entry in `docs/backend-requests.md`).
- Visible changes are in the manual, and their screenshots retaken (`docs/manual-maintenance.md`).
- What the app keeps in the browser still reads its old form, or starts fresh cleanly.

## Part 4. Check after release

1. Open Linkx from the parent app. Check that the workspace appears without a sign-in page and the footer shows the new version. For announced releases, check that the popup appears on the first visit and stays dismissed after a reload. Hover over the footer version to check the summary, then click it to reopen the notes.
2. Open a Graph window and a Reports list; download one list PDF.
3. Lock and unlock.
4. The browser console shows no error.


## History

- 2026-12-03: Linkx (then in the `incubation/` folder) replaced the old app at `/linkx/` (`cutover-plan-2026-12-03.md`); v1.0.0 was the first release through `scripts/release.sh`.
- 2026-12-04: fresh start. The app moved to the repository root; the old app was removed from the files (git tag `legacy-final` keeps it; its last build and `.env` files are archived in `/home/uadmin/linkx-legacy-20261204/`). `deploy.sh` and `release_manager.sh` are gone.
