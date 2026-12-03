# Releasing Linkx

Updated 2026-12-03 (owner: versions, a release script with rollback, an automatic check, a `develop` branch). Linkx is served at `https://172.27.23.21/linkx/`.

## The flow

| Place | Address | What it is |
|---|---|---|
| Dev | `http://172.27.23.21:7153` (`npm run dev`) | Where work happens. Never shown to users. It talks to the same Service as live: real data and sessions |
| Live | `https://172.27.23.21/linkx/` | What users get. Changed only by a release |

1. **Work on `develop`** (or a branch from it). Commit with a one-line summary after the date.
2. **The automatic check** (GitHub Actions, `.github/workflows/linkx-check.yml`) runs lint, every test, the theme check and a build on every push that touches `incubation/`. A red mark means do not release.
3. **Release:** merge `develop` into `main`, raise the version, tag it, push, run the script:

```bash
git checkout main && git merge develop
cd incubation
npm version patch --no-git-tag-version   # or minor / major, see below
# add the release to CHANGELOG.md
git commit -am "v1.0.1: <what changed>"
git tag v1.0.1
git push && git push --tags
scripts/release.sh deploy
git checkout develop && git merge main && git push
```

4. **Check it** (part 4 below), from the parent app.
5. **Going back:** `scripts/release.sh rollback` makes the previous release live again in a second. Run again, it goes forward again.

`scripts/release.sh status` shows what is live and the releases kept.

## Versions

`MAJOR.MINOR.PATCH`, in `incubation/package.json`, tagged `vMAJOR.MINOR.PATCH`. A fix: PATCH (1.0.1). A new feature: MINOR (1.1.0). A large change, such as single sign-on: MAJOR (2.0.0). The version is shown in the workspace footer ("Linkx v1.0.0", the commit in its tooltip) and written to each release's `RELEASE` file.

## What the script does

- Refuses unless the repository is clean, HEAD carries the tag `v<version>` of `package.json`, and `.env.production` sets `VITE_BASE_PATH=/linkx/`.
- Runs `npm run check`; any failure stops it.
- Builds into `/var/www/linkx-frontend/linkx-releases/<tag>/` and switches the link `linkx` to it in one step. The web server needs no change.
- Keeps the newest five releases, never removing the live or the previous one.
- The first run turned the plain `linkx/` folder of 2026-12-03 into a release named `before-releases-…`.

**Never run the root `deploy.sh` or `release_manager.sh`:** they build the old app, and `deploy.sh` runs `git reset --hard`, which wipes uncommitted work.

## Before releasing

- Every Service route the release needs is live (its B-n entry in `docs/backend-requests.md`).
- Visible changes are in the manual, and their screenshots retaken (`docs/manual-maintenance.md`).
- What the app keeps in the browser still reads its old form, or starts fresh cleanly.

## Part 4. Check after release

1. Open Linkx from the parent app: the workspace appears without a sign-in page, and the footer shows the new version.
2. Open a Graph window and a Reports list; download one list PDF.
3. Lock and unlock.
4. The browser console shows no error.

---

# Earlier notes (2026-12-03, before the release script)

## The first draft

Written 2026-12-03 (quality audit F-024). **A draft for the owner to confirm:** the points marked *to confirm* are not known from the repository. The root scripts (`../deploy.sh`, `../release_manager.sh`) build the production app only and do not name `incubation`.

## 1. Before building

1. The work is committed, and the commit is noted (it names the release).
2. Neither `.env` nor `.env.production` is in git: on a fresh checkout copy `.env.example` to each and fill in the addresses. `.env.production` holds the release's addresses (see `.env.example`). Today: the Service, and the parent app as the only allowed framing origin.
3. Run `npm run check` in `incubation/`. It must end without an error: lint, all tests, the theme check and a production build.
4. If anything visible changed: `npm run manual:build`, and the screenshots named in `docs/manual-maintenance.md`.

## 2. Build

```bash
cd incubation
npm ci
npm run build        # reads .env.production; output: incubation/dist/
```

Note the commit and the date with the build (for example in a `RELEASE` text file beside `dist/`).

## 3. Release

**Since 2026-12-03:** served from `/var/www/linkx-frontend/linkx/` at `https://172.27.23.21/linkx/` (`.env.production` sets `VITE_BASE_PATH=/linkx/`). Release: rename `linkx/` to `linkx-prev-<date>/`, copy `incubation/dist/` to `linkx/`, `sudo chown -R www-data:www-data linkx`. The root scripts (`deploy.sh`, `release_manager.sh`) build the old app and must not be run. Web-server settings and how to go back: `cutover-plan-2026-12-03.md` §0.



*To confirm with the owner:* the host and folder the built files are served from, the address path (the build assumes `/`), and who copies them.

1. Keep the folder being replaced, renamed with its date (`dist-2026-12-03`). This is what going back uses.
2. Copy the new `dist/` into place.
3. The web server must:
   - serve `index.html` for unknown paths and never cache it; files under `assets/` have a hash in their name and may be cached for long;
   - allow the parent app's address to frame the page (`frame-ancestors`), or the iframe goes blank.

## 4. Check after release

1. Open Linkx from the parent app: the workspace appears without a sign-in page.
2. Open a Graph window and a Reports list; download one list PDF.
3. Lock and unlock.
4. The browser console shows no error.

## 5. Going back

1. Put the kept folder back in place of the new one.
2. Reload from the parent app and repeat the checks of part 4.
3. Record why, and the commit that was withdrawn.

The Service is released separately. A frontend that needs a newer Service says so in `docs/backend-requests.md`; going back to an older frontend against a newer Service has worked so far because the Service keeps its earlier answers, but check the entry of the request concerned.

## Not in place

- No automatic gate: `npm run check` is run by hand.
- No second person reviews a change before it is released.
- Commit messages carry the date only, so a release is traced by its commit id and the documents in `docs/`.
