# Releasing the incubation build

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
