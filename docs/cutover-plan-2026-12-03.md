# Bringing the incubation app to the front: plan

**Done 2026-12-03, evening (owner: "use /linkx and restrict the old one totally").** See §0.

Date: 2026-12-03. Owner's route (2026-12-03): deploy the incubation app to a new instance, then take the old production app out of reach. The CDR build is a copy of the main (BDR) one and is left out of this plan.

## 0. What was done

- The build takes its path from `VITE_BASE_PATH` (`.env.production`: `/linkx/`; default `/`). Three background paths that ignored it were fixed.
- `npm run check` passed (1,698 tests, build).
- The build was copied to `/var/www/linkx-frontend/linkx/` (owner `www-data`, a `RELEASE` file with the commit and time).
- Web server (`/etc/nginx/sites-available/linkx-frontend`; the earlier file kept as `/etc/nginx/linkx-frontend.before-linkx-20261203-204612.bak`):
  - `/linkx/` serves the app, asked again on each load (`Cache-Control: no-cache`);
  - `/` redirects to `/linkx/` (it went to `/linkxDS2026/`);
  - `/auth/callback` serves the new app;
  - `/linkxDS2026` and everything under it redirect to `/linkx/`, keeping the query; the old app is no longer served. Its folder stays on disk as the way back;
  - the Service paths and `/linkxCDR2026/` are unchanged.
- Checked from the host: the redirects, the app's files, and the Service answering (`/auth/auto-login` 200).
- **Going back:** copy the `.bak` file over the site file, `sudo nginx -t`, `sudo systemctl reload nginx`.
- **Do not run `deploy.sh` or `release_manager.sh`:** they rebuild the old app. Since v1.0.0 (2026-12-03) a release goes through `scripts/release.sh` (`docs/release-procedure.md`); `linkx` is now a link into `linkx-releases/`, and the plain folder above was kept there as `before-releases-20261203-210825`.

## 1. Where things stood

- **Production** is the old app in the repository root (`src/App.jsx`), built by `deploy.sh` and `release_manager.sh` into `linkxDS2026/` and served at `/linkxDS2026/`. Neither script knows about the repository root.
- **The incubation app** goes far beyond production (owner). It builds into `dist/` and assumes it is served at `/` (`vite.config.js`, `base`).

## 2. Steps

| # | Step | Who | Notes |
|---|---|---|---|
| 1 | Name the new instance and its path | Owner | Its address, and whether Linkx is served at `/` or under a path such as `/linkxDS2026/`. A path changes the build's `base` |
| 2 | Prepare the build | Frontend | `.env.production` with the new instance's Service address and the parent app as the allowed framing origin; `base` set to the path; `npm run check` |
| 3 | Deploy | Owner | Copy `dist/` to the new instance (`release-procedure.md` parts 2 and 3). The web server serves `index.html` for unknown paths, never caches it, and allows the parent to frame the page |
| 4 | Point the parent at it | Owner, parent team | The parent's link to Linkx changes to the new address |
| 5 | Use it for a few days | Owner, analysts | The checks of `release-procedure.md` part 4, then real work |
| 6 | Take production out of reach | Owner | Close its address or take it out of the parent. **Keep the old server or folder as it is for a few weeks**: going back is then one change |
| 7 | Clean up, a few weeks later | Frontend, owner | Below |

## 3. What users notice

- The workspace opens without a sign-in page, as before (auto-login).
- Window layouts and preferences start fresh: what the old app kept in the browser does not carry over.

## 4. Clean-up (step 7)

**Done early, 2026-12-04 (owner: a fresh start; the customer has not received a delivered version).** The app moved to the repository root and took the name `linkx`; the old app, its build archives, logs, Docker files, one-off scripts, the root `.env` files and `node_modules` were removed from git (tag `legacy-final` keeps them). The old build `linkxDS2026/` was archived to `/home/uadmin/linkx-legacy-20261204/` and removed. `linkxCDR2026/` stays served, now outside git. Release: `docs/release-procedure.md`.

- **Repository root:** take out of git the build archives (`*.tar.gz`), log files (`mylog*.txt`), the chat session export, `logo_base64.txt`, one-off scripts, and the root `.env` and `.env.cdr`.
- **Layout:** the old app moves to a `legacy/` folder or a tag; incubation becomes the root, and the name "incubation" goes from the package and documents.
- **Release scripts:** `deploy.sh` and `release_manager.sh` build the new app, or are retired in favour of `release-procedure.md`.

## 5. Risks

| Risk | Guard |
|---|---|
| The iframe is blank on the new host | The framing header allows the parent (F-010); checked in step 5 before production closes |
| Something analysts relied on in the old app is missing | The days of step 5; the old app kept for going back |
| The new instance's certificate is self-signed or expired, as the current host's is | A valid certificate on the new instance |
