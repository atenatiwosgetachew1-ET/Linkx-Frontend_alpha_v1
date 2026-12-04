# Linkx frontend

The Linkx workspace, rebuilt in modules: Source, Graph, Table, Chart, Tasks, Reports and evidence, STR alerts, Libraries, Configuration, Settings and xVigilance. React 19 and Vite 6. It talks to the Linkx Service; it holds no data of its own.

Live at `https://172.27.23.21/linkx/`. Releases: `docs/release-procedure.md` (work on `develop`, `main` is live, `scripts/release.sh`). The app that came before it is kept only in git, at the tag `legacy-final`.

## Before you change anything

Read `docs/working-guide.md` (the owner's rules and the way of working) and `CLAUDE.md` (the short form).

## Requirements

- Node 22 (`.nvmrc`), npm 10.
- `npm install`.
- Build settings: copy `.env.example` to `.env` and fill it in. `.env` is not kept in git (since 2026-12-03): a fresh checkout has none until this is done, and `npm run dev` then has no Service address. `.env.production` is read by production builds only. These values end up in the built files: no secrets.

## Run

| Command | What it does |
| --- | --- |
| `npm run dev` | The app on port 7153, against the Service named in `.env` |
| `npm run dev`, then open `/?demo=analyst` | The app on invented data, with no Service (see `src/dev/demo/`). Also `demo=viewer`, `demo=manager`, `demo=admin`, `demo=superuser` |
| `npm run check` | Lint, all tests, the theme check and a production build: run it before a release |
| `npm test` | The tests only |
| `npm run build` | The production build, into `dist/` |
| `npm run manual:build` | The user manual (web and PDF) from `manual/chapters/` |

## Where things are

`Linkx_xGraph_SDK/` is a separate package: a read-only graph preview for the parent and sibling modules. The app does not use it. It is kept, and is to follow the Graph window's current way of drawing graphs (owner, 2026-12-04).

| Folder | Holds |
| --- | --- |
| `src/app`, `src/auth`, `src/workspace` | The shell: sign-in, session, lock, windows, launcher, panels |
| `src/features/<name>` | One window or area each: `components/` and `lib/` |
| `src/services` | Calls to the Service |
| `src/shared` | What several features use |
| `src/dev/demo` | The demo Service (invented data only) |
| `manual/` | The user manual's chapters and images; also the in-app Help |
| `docs/` | The working guide, plans, requests to the Service (`backend-requests.md`) and its answers |

## Documents to know

- `docs/working-guide.md`: how work is done here.
- `docs/backend-requests.md`: every request to the Service (B-n), with its state.
- `docs/quality-audit-plan-2026-12-02.md`: the quality audit, its findings (F-n) and what was decided for each.
- `docs/release-procedure.md`: building, releasing and going back.
- `docs/post-sale-backlog.md`: work put off on purpose.
- `docs/manual-maintenance.md`: keeping the manual current.

## Conditions that hold today

- Linkx is shown inside the parent app's iframe and enters through auto-login. There is no single sign-on yet, so nothing may require a sign-in.
- The Service enforces permissions; the app hides what an account cannot use.
- Only invented data in tests, the demo, screenshots and documents.
