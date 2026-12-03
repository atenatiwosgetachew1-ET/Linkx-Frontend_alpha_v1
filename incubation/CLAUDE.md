# Linkx incubation frontend

Before editing anything here, read `docs/working-guide.md`: the owner's rules and the approved way of working (demo data, the manual, themes, Service requests, reporting).

The essentials:
- Change only what the owner named; small steps; "undo" restores exactly.
- Hide what an account cannot use (and keep it disabled); the Service enforces permissions.
- Follow the Service's answers; new backend needs get a B-n entry in `docs/backend-requests.md`.
- Every visible change updates the user manual in the same work (`docs/manual-maintenance.md`); screenshots come from the demo (`?demo=<role>`), invented data only, never real AML records.
- New features that call new routes teach the demo Service (`src/dev/demo/`) those routes too.
- New style values become `--tokens` registered in `src/shared/theme/themeCategories.js`.
- Check: `npx eslint src scripts`, `npx vitest run`, and as relevant `npm run build`, `npm run theme:check`, `npm run manual:build`. Say what was not checked.
- Commit and push only when asked.
