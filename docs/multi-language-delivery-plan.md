# Multi-language delivery plan (Linkx frontend)

Written 2026-11-27 as a handover for the session that will build the feature.
Read it whole before touching code. It records what is decided, what the
code looks like today, the target design, the security rules, and the order of
work with a definition of done for each phase.

---

## 0. Ground rules of this repository (must be kept)

- The app is the repository root, `/var/www/linkx-frontend` (React 19 + Vite;
  it was in `incubation/` until the fresh start of 2026-12-04; vitest runs in
  the **node** environment by default and 106 test files opt into jsdom with
  `// @vitest-environment jsdom`; there is no shared test setup file; module
  stores with `useSyncExternalStore`). The earlier app (`src/App.jsx` at the
  git tag `legacy-final`) had no translation layer and is **not** in scope.
- Updated 2026-12-04: the Service side, B-51, is live since 2026-12-02
  (`preferred_language` and `supported_languages` on `/auth/me`,
  `PATCH /api/v1/me`, a code on every refusal); see `backend-requests.md`.
- The person who owns the project commits; never commit or push unless asked.
- Anything that needs Service work gets a numbered entry in
  `docs/backend-requests.md` (this plan uses **B-51**, already written there).
- User-visible text says "Service", never "backend".
- Change only the component being worked on; other sessions edit files
  concurrently (check `git status` and file times before large edits; in shared
  files make small, atomic edits).
- Do not invent timers, grace periods or retries without asking.
- No headless-browser screenshots unless asked; live testing comes at the end.
- Keep the pre-existing lint at 0 errors (4 known warnings, 2026-12-04), keep
  `npm run theme:check` clean, keep the full test suite green.

---

## 1. Decisions already taken

| Topic | Decision |
|---|---|
| Languages, first release | English (source), **Amharic**, **Afaan Oromo**, **Tigrinya** |
| Foreign languages | Must be addable later without code changes (Chinese is the first candidate) |
| Whose choice | **Each user** picks their language |
| Right-to-left (Arabic and similar) | Not in the first release; new CSS must not make it harder (see §4.8) |

### Still open (ask the owner before the phase that needs it)

1. **Where the choice is kept:** browser only, per user (Phase A), and/or the
   user's profile on the Service (B-51, Phase B). Recommended: A now, B when
   the Service delivers.
2. **Language of PDF exports and official records:** the user's language,
   always English, or both (English plus the user's language). Decides whether
   PDF fonts are embedded per language (§4.10).
3. **Ethiopian calendar:** offered as a per-user option for Amharic and
   Tigrinya, or Gregorian everywhere. Exports and audit values stay Gregorian
   ISO 8601 in every case.
4. **Who translates and reviews:** named native speakers with banking and
   fraud-domain knowledge for am, om, ti; who signs off security-critical text
   (§5.3).
5. **Theme Studio and other administrator tools:** translate the chrome
   (buttons, headings) but keep CSS token names in English (recommended), or
   leave administrator tools English-only.

---

## 2. What exists today (measured 2026-11-27)

| Item | State |
|---|---|
| Translation layer | `src/shared/i18n/index.js`: `t(key, vars)`, plural-aware `tn(key, count, vars)` using `Intl.PluralRules`, `setLocale`, `registerCatalog`; a missing key falls back to the key |
| English catalog | `src/shared/i18n/en.js`, 57 keys (Source search page, a few Settings and Tasks lines) |
| Files using it | 6 of 339 source files |
| Source size | 339 non-test JS/JSX files, about 69,000 lines |
| Hard-coded text (rough) | about 750 JSX text nodes, about 4,700 string literals that read as labels or sentences, about 470 template sentences (`` `Used by ${x}` ``), about 760 `aria-label` / `title` / `placeholder` / `data-tooltip` literals. Expect 4,000 to 6,000 unique messages |
| Module-level text | Labels built when a module loads, so they cannot follow a language switch: e.g. `PROFILE_FIELDS` (`features/configuration/lib/domainProfile.js`), `launcherItems` labels (`workspace/components/launcherItems.js`), `CODE_MESSAGES` (`services/apiErrors.js`), `SEARCH_KINDS` (`features/source/components/SourceWindowBody.jsx`) |
| Service refusals | `services/apiErrors.js` maps about 67 refusal codes to English text (translatable). About 77 places show Service `message` / `detail` text as it arrives (cannot be translated without B-51) |
| Dates and numbers | 54 calls force `'en-GB'`, 2 force `'en-US'`, about 145 bare `toLocaleString()`, a few `toLocaleTimeString`, 4 `Intl.*Format` / `Intl.Collator` instances |
| Fonts | Manrope is self-hosted as six **TTF** files in `public/fonts/`, declared in `src/index.css`. `JetBrains Mono` is only named in `main.css` (4 rules); it has no `@font-face` and no file, so it falls back to the system monospace. No Ethiopic or CJK glyphs |
| PDFs | jsPDF with built-in Helvetica: `features/reports/lib/reportsPdf.js`, `features/table/lib/tablePdf.js`, `features/graph/report/graphReportPdf.js`, `features/chart/lib/chartSnaps.js`. Helvetica cannot draw Ge'ez or Chinese |
| Canvas text | Cytoscape (`features/graph/lib/graphElements.js`), ECharts (`features/chart/lib/chartOption.js`) and graph snapshots (`features/graph/lib/graphSnap.js`) set font families in code |
| HTML injection | No `dangerouslySetInnerHTML` / `innerHTML` in the app (keep it that way) |
| Input cleaning | `utils/inputSecurity.js`: `sanitizeText` keeps Unicode letters and strips C0 controls and `<>`; it does **not** strip bidi overrides or invisible characters; `sanitizeIdentifier` is ASCII-only (correct: ids are never translated) |
| Page language | `index.html` has `<html lang="en">`, never changed |
| User locale from the Service | `features/settings/components/panels/ProfilePanel.jsx` already reads `actor.locale`, `actor.language` or `actor.preferred_language` for display |
| Word counting | The Analyst note (`workspace/lib/analystNote.js`) counts words with `/\S+/g`, which is wrong for Chinese (no spaces) and for Ethiopic text separated by `፡` (U+1361) |
| CSP | No Content-Security-Policy in `index.html` or in `deploy/nginx/*.conf` (only `nosniff` and `Referrer-Policy`). `index.html` has an **inline** pre-paint theme script, which a `script-src 'self'` policy would block (§11.1) |

---

## 3. Target: what "done" looks like

- A user picks a language in **Settings ▸ Preferences**; every screen, tooltip,
  screen-reader label, notification, confirmation, error and export follows it
  at once, without a reload, and it is remembered for that user.
- The sign-in page and the lock screen follow the last language used in this
  browser (or the browser's own language) before anyone signs in. They have
  **no picker of their own**: the only place to choose is Settings ▸
  Preferences (§4.5).
- Dates, times, numbers, sizes, lists and relative times are formatted for the
  language; values sent to the Service, written to files or kept for audit are
  locale-neutral.
- Adding a language is: add its catalog folder and one registry entry, then run
  the checks. No component changes.
- Every catalog passes the security checks in §5 at build time; a failing
  catalog fails the build.
- A pseudo-locale exposes any text still hard-coded and any layout that breaks
  when text grows.

---

## 4. Architecture

### 4.1 Locale registry (single source of truth)

`src/shared/i18n/locales.js`: the only list of supported languages. Anything
not listed is refused (allowlist).

```js
export const LOCALES = [
  { tag: 'en',      name: 'English',       english: 'English',     script: 'Latn', dir: 'ltr', status: 'released' },
  { tag: 'am-ET',   name: 'አማርኛ',          english: 'Amharic',     script: 'Ethi', dir: 'ltr', status: 'draft' },
  { tag: 'om-ET',   name: 'Afaan Oromoo',  english: 'Afaan Oromo', script: 'Latn', dir: 'ltr', status: 'draft' },
  { tag: 'ti-ET',   name: 'ትግርኛ',          english: 'Tigrinya',    script: 'Ethi', dir: 'ltr', status: 'draft' },
  // Later: { tag: 'zh-Hans-CN', name: '简体中文', english: 'Chinese (Simplified)', script: 'Hans', dir: 'ltr', status: 'draft' },
];
```

- Tags are BCP 47. `status`: `draft` (machine or unreviewed; shown only behind
  a developer flag), `reviewed`, `released` (shown to users).
- Each entry may carry `fontStack`, `lineHeight` adjustments and
  `intlFallback` (the tag to use for `Intl` when the browser lacks data, §4.6).
- The picker shows the native name (`name`) with the English name beside it.

### 4.2 Message format

- Messages use **ICU MessageFormat** (plural, select, number/date arguments).
  It is the industry standard, supported by every professional translation
  tool, and lines up with the TC39 `Intl.MessageFormat` work.
- Keep the app's own small API (`t`, `tn`, plus a `useT()` hook) so components
  do not depend on a library. Back it with **`intl-messageformat`** (FormatJS),
  pinned to an exact version. Messages are **compiled at build time** (no
  runtime parsing of catalog text, no `eval`, smaller runtime).
- Alternative if the owner refuses a new dependency: extend the in-house
  layer with a small ICU subset (plural, select, `{name}`) and a build-time
  validator. Decide in Phase 0 and record the decision in this file.
- Rules for message authors:
  - Whole sentences only; never join translated fragments
    (`t('a') + name + t('b')` is forbidden). Word order differs per language.
  - Every variable is named (`{domain}`, `{count}`), never positional.
  - Plurals through ICU `plural` (Amharic, Oromo, Tigrinya and Chinese have
    different plural rules from English).
  - No HTML in messages. Where emphasis is truly needed, use ICU tags mapped
    to an allowlist of React components (`<b>`, `<code>`) and nothing else.
  - Keys are stable and semantic: `<area>.<screen>.<meaning>`
    (`source.search.storage.idle`). English wording may change; the key may not.
  - Every key has a description for translators (where it appears, the
    maximum length if space is tight, what each variable holds).

### 4.3 Catalog files and loading

```
src/shared/i18n/
  index.js            t, tn, useT, setLocale, getLocale (hardened, §5.4)
  locales.js          registry (§4.1)
  format.js           all date/number/list formatting (§4.6)
  segment.js          word and grapheme helpers (§4.7)
  messages/
    en/<namespace>.json        source of truth, with descriptions
    am-ET/<namespace>.json
    om-ET/<namespace>.json
    ti-ET/<namespace>.json
  pseudo.js           en-XA pseudo-locale generator (§6.1)
```

- One namespace per area: `common`, `auth`, `shell`, `source`, `graph`,
  `table`, `chart`, `reports`, `tasks`, `alerts`, `configuration`, `settings`,
  `libraries`, `theme`, `errors`, `exports`.
- Catalogs are **JSON data, never JS**.
- English is bundled. Other languages load with dynamic `import()`, so Vite
  emits hashed, same-origin chunks and a user downloads only their language.
  Nothing is fetched at run time from a translation service or a CDN.
- Fallback per key: `am-ET` → `am` → `en`. A key missing in English is a
  build error. A key missing in a translation shows English; in development it
  is also reported (key only, never values).
- Switching language: load the chunk first, then switch in one step (no
  half-translated screen). While loading, keep the current language.

### 4.4 React integration

- `LocaleProvider` near the root (wrapping `App`) holds the locale in a module
  store; components read it through `useSyncExternalStore` (`useT()`,
  `useLocale()`), so everything re-renders on a switch.
- Set `document.documentElement.lang` and `dir` from the registry on every
  switch (screen readers, hyphenation, font selection by `:lang()`).
- **Module-level text must become lazy.** Constants that hold display text
  (see §2) are rewritten to hold keys and resolve them at render, e.g.
  `PROFILE_FIELDS` keeps `[key, labelKey, helpKey]` and the component calls
  `t(labelKey)`. This is the main structural change of the migration.
- Strings created outside React (notifications, `notify({ title })`, socket
  handlers, stores) are translated at the moment they are created, in the
  current language. A notification already shown stays in the language it was
  made in; this is acceptable and must be documented.
- Values that are data are never translated: domain ids, rule codes,
  permission names, column names, node labels, file names, Service ids, CSS
  token names.

### 4.5 The user's choice (per user)

**Where the picker lives (owner's decision, 2026-11-27): only in Settings ▸
Preferences** (`features/settings/components/panels/PreferencesPanel.jsx`).
No language picker on the sign-in page, the lock screen, the launcher or any
window.

- A **Language** section on the Preferences page, placed directly under the
  masthead and above the existing option toggles (it changes every screen,
  so it comes first). It uses the page's existing building blocks and styles
  (the settings page components and `settings_*` classes); no new visual
  language.
- Control: a select listing each `released` language by its native name with
  the English name beside it (`አማርኛ · Amharic`). `draft` and `reviewed`
  languages appear only behind the developer flag, marked as drafts.
- Applies **at once** when chosen (no Save button), like the other
  preferences on the page; the page itself re-renders in the new language.
  While the language file loads, the control shows it is busy and the old
  language stays.
- A short line under the control says where the choice is kept: "Kept for
  you in this browser" (Phase A), "Kept with your account" once B-51 is
  delivered (Phase B).
- The masthead's figures show the current language (a "Language" stat beside
  Theme), and the page's `meta` line, which today says the preferences are
  kept in this browser, stays true for the language too.
- Keyboard and screen-reader: a labelled native `<select>` (or the app's
  existing accessible select), its label and help translated.

Order used to pick the language:

1. **Phase B:** the user's profile on the Service (`preferred_language`,
   B-51), once delivered.
2. The choice saved in this browser for this user
   (`localStorage['linkx_locale:<owner>']`, owner from `workspaceOwnerKey()` in
   `workspace/lib/workspaceCopy.js`).
3. Before sign-in: the last language used in this browser
   (`localStorage['linkx_locale:last']`).
4. The browser's `navigator.languages`, matched against the registry
   (`Intl.LocaleMatcher`-style best fit, only to listed tags).
5. English.

- The value read from any of these is validated against the registry; an
  unknown value is ignored, never used to build a path or an import.
- The shared auto-login account keeps the language per browser, not per
  account (several people use the account).
- Changing the language is not a security event and needs no audit entry; it
  stores nothing but the tag.

### 4.6 Formatting (`src/shared/i18n/format.js`)

One module, used everywhere; direct `toLocale*` calls and hard-coded
`'en-GB'` / `'en-US'` are banned by lint once migrated.

| Helper | Built on |
|---|---|
| `formatDate`, `formatTime`, `formatDateTime` | `Intl.DateTimeFormat` |
| `formatNumber`, `formatPercent`, `formatCompact` | `Intl.NumberFormat` |
| `formatBytes` | `Intl.NumberFormat` with `unit` |
| `formatRelative` ("3 minutes ago") | `Intl.RelativeTimeFormat` |
| `formatList` ("a, b and c") | `Intl.ListFormat` |
| `formatDuration` | `Intl.DurationFormat` where available, fallback otherwise |
| `compareText` (sorting) | `Intl.Collator` for the user's locale |

- Formatters are cached per locale (creating them is costly).
- **Browser data gaps:** browsers have good data for `am` but thin or no data
  for `om` and `ti`. At start-up, check
  `Intl.DateTimeFormat.supportedLocalesOf(tag)`; where missing, use the
  registry's `intlFallback` for numbers and the app's own month and day names
  for dates (kept in the catalog, reviewed like any message).
- **Calendar:** Gregorian by default. If the owner approves the Ethiopian
  calendar (§1, open 3), it is a per-user option applied through
  `-u-ca-ethiopic`, on screen only.
- **Digits:** Western digits everywhere (Ge'ez numerals are not used for
  data).
- **Time zone:** display in the user's time zone as today; show the zone
  where a time matters for evidence (alerts, audit, exports).
- **Never format machine values.** Dates sent to the Service, query
  parameters, file names, CSV cells and audit fields stay ISO 8601 / raw
  numbers. Format only at the moment of display.

### 4.7 Text segmentation (`src/shared/i18n/segment.js`)

- Word counts and word limits use `Intl.Segmenter(locale, { granularity:
  'word' })` (`isWordLike`). This fixes the Analyst note for Chinese and for
  Ethiopic text separated by `፡`.
- Cutting text to a maximum length cuts on grapheme boundaries
  (`granularity: 'grapheme'`), never in the middle of a character. Apply this
  to `sanitizeText`'s `slice(0, maxLength)` and to the note's limit.
- Case-insensitive matching of user text uses `Intl.Collator` with
  `sensitivity: 'base'`; identifiers keep exact ASCII comparison.

### 4.8 Layout and CSS

- Allow for text that is 30–50% longer than English (Oromo, German) or much
  shorter (Chinese). No fixed widths on buttons, tabs, chips or badges;
  ellipsis plus a tooltip where space is truly fixed (dock, launcher,
  segmented controls).
- Ethiopic glyphs need more line height: set it per script with
  `:lang(am), :lang(ti) { line-height: … }` tokens, not per component.
- New and touched CSS uses logical properties (`margin-inline-start`,
  `padding-inline`, `inset-inline-end`, `text-align: start`) so a right-to-left
  language can be added later. Do not convert the existing 444 physical rules
  now; that is the RTL project.
- Theme tokens stay as they are; add font-stack and line-height tokens per
  script and register them in the Theme Studio (keep `theme:check` green and
  the token guard tests passing).

### 4.9 Fonts

- **Ethiopic (Amharic, Tigrinya):** Noto Sans Ethiopic (SIL Open Font
  Licence), self-hosted as WOFF2 under `public/fonts/`, declared with
  `unicode-range: U+1200-139F, U+2D80-2DDF, U+AB00-AB2F` so the file is
  downloaded only when Ethiopic text appears.
- **Chinese (later):** use system fonts on screen (`"PingFang SC",
  "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`); self-host a subset only
  for PDFs.
- The canvas renderers (Cytoscape, ECharts, graph snapshots) must receive the
  same font stack, including the Ethiopic face, or labels render as boxes.
- Font files are pinned by SHA-256 in the repo (§5.2).

### 4.10 PDF and file exports

- jsPDF's built-in fonts cover Latin-1 only. For Ethiopic (and later Chinese),
  embed a TTF with `addFileToVFS` / `addFont`, loaded lazily only when a PDF in
  that script is made. Subset the font to keep exports small.
- All four PDF builders take a `locale` and use `format.js`; every label in
  them moves to the `exports` namespace.
- Owner decision §1 (open 2) decides the language of official exports. Every
  PDF states the language it was made in, the generation time in ISO 8601 with
  the time zone, and the existing run-settings remark.
- File names stay ASCII and locale-neutral (`LinkxGraph_<title>_<yyyymmdd-hhmm>.pdf`
  already does; non-Latin titles are transliterated or replaced by the id).
- CSV and JSON exports keep raw values and English column keys (machine
  readable); a translated header row is optional.

### 4.11 Service messages

- Coded refusals (`apiErrors.js`) move to the `errors` namespace; the code
  stays the key (`errors.refusal.not_assignee`), parameters come from the
  Service payload.
- Free-text `message` / `detail` from the Service cannot be translated
  reliably. B-51 asks the Service for a code and parameters on every
  user-facing message. Until then, show the translated generic text for the
  situation and keep the Service text in a "Details" line, as plain text.
- Service text is always rendered as text, never as HTML, in every language.

### 4.12 Accessibility

- `lang` on `<html>`; `lang="en"` (or the data's language) on elements that
  show untranslated data inside a translated screen.
- Every `aria-label`, `title`, `placeholder` and tooltip is translated.
- Keyboard shortcuts (`` ` ``, Ctrl+`` ` ``) are physical keys; their
  descriptions are translated and must name the key as printed on Amharic
  and other keyboards where it differs.

---

## 5. Security (national system: mandatory)

### 5.1 Threats

| Threat | Example |
|---|---|
| Malicious or careless translation | A confirmation saying the opposite of what the button does ("Keep" on the delete button); a refusal text that adds "call 09… for help" (social engineering) |
| Injection through catalogs | HTML or script in a message, ICU arguments that render data as markup |
| Supply chain | A compromised i18n library, translation tool export, or font file |
| Data leakage | Strings, screenshots or user data sent to public machine-translation or AI services, or to an outside translation vendor |
| Locale value abuse | A crafted locale string used to build an import path or object key (`__proto__`) |
| Spoofing with Unicode | Bidi override characters (Trojan Source), zero-width characters or look-alike letters in catalogs or in user-entered names, comments and notes |
| Denial of service | A huge catalog or a pathological ICU message slowing every render |
| Meaning drift in critical text | Sign-in, lock, sign-out, delete, terminate, deactivate, permission and seat messages translated loosely |

### 5.2 Build and delivery controls

- Catalogs are compiled and **validated at build time**. The build fails when
  a translation:
  - is not a string, or exceeds a maximum length (e.g. 3× the English length,
    hard cap 2,000 characters);
  - has ICU arguments that differ from the English message (missing, extra or
    renamed `{variables}`, different plural or select keys);
  - contains `<` or `>` outside allowlisted ICU tags, or any URL, e-mail
    address or phone number not present in the English source;
  - contains bidi controls (U+202A–U+202E, U+2066–U+2069, U+200E/U+200F),
    zero-width characters (U+200B–U+200D, U+FEFF), or C0/C1 control characters;
  - is not Unicode NFC normalized.
- Translations ship **inside the build** (hashed, same-origin chunks). No
  run-time loading from a translation service, CDN or Service endpoint.
- Dependencies: exact versions, lockfile committed, `npm audit` and licence
  check (MIT/BSD/Apache/OFL only) in the release checklist.
- Font files: from the official Noto release, SHA-256 recorded in
  `public/fonts/CHECKSUMS`, verified by a test.
- Recommend to the deployment owner (not a Service change) a
  Content-Security-Policy with `script-src 'self'`, `font-src 'self'`,
  `style-src 'self' 'unsafe-inline'` (inline styles are used today),
  `connect-src` limited to the Service origins. Record the answer here.

### 5.3 Translation workflow controls

- **No public machine translation or AI service receives anything from this
  product** (strings, screenshots or data) unless the owner approves that
  service in writing. Drafts made with an approved tool are marked
  `status: draft` until a named reviewer signs them off.
- Translators work from the catalog, the glossary (§8) and screenshots made
  with **synthetic data only**, never real customer, account or alert data.
- Prefer a self-hosted translation tool (for example Weblate on the
  intranet) or plain files in the repository; no outside SaaS holding the
  catalog unless approved.
- `CODEOWNERS` (or the team's review rule) requires review for
  `src/shared/i18n/messages/**`.
- **Security-critical messages** are tagged `"critical": true` in the English
  catalog: sign-in, lock, sign-out, idle timeout, every delete / terminate /
  deactivate / overwrite confirmation, permission refusals, seat and
  run-stopping messages, export warnings. A change to one of them in any
  language needs a second reviewer and a back-translation check; CI lists
  changed critical keys in the merge request.

### 5.4 Run-time controls

- Catalog lookups use `Map` or `Object.create(null)`; keys `__proto__`,
  `prototype`, `constructor` are refused.
- The locale comes only from the registry; any stored or Service-provided
  value is matched against it, never interpolated into a path or import.
- Messages render as React text. `dangerouslySetInnerHTML` stays banned
  (add an ESLint rule). Interpolated values are always plain text.
- Program logic never depends on displayed text: compare codes, statuses,
  permission names and ids, never labels. Tests that query by English text run
  with the English locale.
- Logs, telemetry and missing-key reports contain keys and codes only, never
  translated text or user content.

### 5.5 User-entered text in every script

- `sanitizeText` keeps letters of every script (it does), and should also
  strip bidi overrides and zero-width characters from free text (names,
  comments, notes, search terms). Where right-to-left user text must be shown
  later, wrap it in `<bdi>` / `unicode-bidi: isolate` instead.
- Identifiers stay ASCII (`sanitizeIdentifier`); they are never translated or
  transliterated.
- Uniqueness of display names (Domain profiles, users) must compare a
  normalized form (NFKC, case-folded, look-alike skeleton) so `Bank` and a
  Cyrillic look-alike cannot both exist; this is Service-side (B-51) with the
  same check in the form before sending.

### 5.6 Records and evidence

- Audit trails, exports and anything kept as evidence carry locale-neutral
  values (ISO 8601 with time zone, codes, raw numbers) and state the language
  the human-readable part was made in.
- A record made in one language must read the same when opened in another:
  store codes and parameters, render on display.

---

## 6. Quality engineering

### 6.1 Pseudo-locale

`en-XA`, generated from English at build time: accented letters
(`Ŝéàŕçĥ`), 40% padding, and brackets (`[Search ~~~~]`). Available behind a
developer flag. Any plain-English text on screen is hard-coded; any clipped
bracket is a layout that will break in Oromo or German.

### 6.2 Lint

- A rule against literal strings in JSX text and in the attributes and props
  `aria-label`, `title`, `placeholder`, `data-tooltip`, `label`, `alt`
  (e.g. `eslint-plugin-i18next` `no-literal-string`, or a small local rule).
- During migration it runs as a **ratchet**: the count per file may only go
  down; when a namespace is finished, the folder is set to error.
- Ban `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`,
  `new Intl.*` outside `src/shared/i18n/`, and the literals `'en-GB'` /
  `'en-US'`.

### 6.3 Checks in the test suite (fail the build)

- Every key used in code exists in English; no unused English keys.
- Translation keys match English keys (extra keys are errors; missing keys
  are reported with per-language coverage).
- ICU argument parity, schema and security checks from §5.2.
- Critical-key change report.
- Bundle budget per language chunk; font checksum test.

### 6.4 Tests

- `format.js` and `segment.js`: unit tests for en, am-ET, om-ET, ti-ET,
  zh-Hans-CN (Node ships full ICU, so these run in vitest).
- A render test per window in `en-XA` asserting no untranslated text in its
  main view.
- Existing tests keep running in English and must stay green; migrations move
  English wording **unchanged**.
- Live tests in each language come last (owner's rule), using
  `docs/live-tests-*.md` style checklists.

---

## 7. Delivery phases

Each phase ends with: full test suite green, lint 0 errors, `npm run build`
OK, `npm run theme:check` clean, and a short note appended to this file.

### Phase 0: foundations
- Decide the message library (§4.2) and record it.
- `locales.js`, hardened `index.js` with `useT()`, `LocaleProvider`, `lang`
  and `dir` on `<html>`, lazy catalog loading, fallback chain.
- Language section in Settings ▸ Preferences, the only picker in the app
  (§4.5); per-user storage (§4.5, Phase A); sign-in page and lock screen use
  the last language automatically, without a picker.
- `format.js`, `segment.js` (fix the Analyst note word count with
  `Intl.Segmenter`).
- Catalog validator and security checks (§5.2), pseudo-locale, lint rules in
  ratchet mode, CI checks (§6.3).
- Ethiopic font, script line-height and font-stack tokens (registered in the
  Theme Studio).
- **Done when:** switching between `en` and `en-XA` re-renders the already
  migrated Source search page live; all checks run.

### Phase 1: what everyone sees first
- Sign-in page, lock screen, launcher, window chrome (title bar, dock,
  switcher), notifications, message and confirm dialogs, Analyst note,
  `common` and `errors` namespaces (all coded refusals).
- **Done when:** no hard-coded text in these in `en-XA`; draft am-ET for them
  ready for review.

### Phase 2: windows, one at a time
Order: Source → Graph → Table and Chart (twins) → Reports → Tasks and Alerts
→ Configuration → Settings → Libraries → Theme Studio chrome.
- Module-level text made lazy (§4.4) in each.
- All dates and numbers through `format.js` in each.
- **Done when:** the window's folder is at lint error level, `en-XA` render
  test passes, English tests unchanged.

### Phase 3: Service messages
- Send B-51; when answered, translate coded messages and switch the free-text
  fallbacks; add `preferred_language` (Phase B of §4.5).

### Phase 4: exports
- PDFs (four builders), CSV/JSON headers per §4.10, embedded fonts, owner
  decision on the language of official records.

### Phase 5: translation, review, release
- Glossary agreed (§8); drafts reviewed by named native speakers;
  critical-key second review; each language moves `draft` → `reviewed` →
  `released`; live tests per language.

### Phase 6: foreign languages
- `zh-Hans-CN` as the pilot (system fonts on screen, subset font for PDFs,
  `Intl.Segmenter` for word limits). Others follow the same steps.
- Right-to-left languages are a separate project (logical CSS conversion,
  mirrored icons, `<bdi>` for data).

---

## 8. Glossary seed (to be filled by the reviewers)

Translate these once, then use the agreed term everywhere. Terms marked
**keep** stay in English or as a product name.

| English | Note | am-ET | om-ET | ti-ET |
|---|---|---|---|---|
| Linkx | **keep** (product name) | | | |
| Service | the server side of Linkx | | | |
| alert | a suspected fraud case | | | |
| domain | a business area (banking, telecom…) | | | |
| run / analysis | one detection run over data | | | |
| seat | a Service-granted place for an unattended run | | | |
| column mapping | always in full | | | |
| profile mapping | always in full | | | |
| rule set / rule | detection rules | | | |
| source | where data comes from | | | |
| storage | the data store (HDFS) | | | |
| Elasticsearch | **keep** | | | |
| dataframe | loaded table of data | | | |
| graph, node, link | network view | | | |
| table, chart (twins) | linked views of a graph | | | |
| report | saved evidence and findings | | | |
| task | a run tracked in Tasks | | | |
| superuser, built in | badges in Configuration | | | |
| sign in, sign out, lock | | | | |
| workspace, window, dock, launcher | | | | |
| Theme Studio | **keep** or translate (owner's choice) | | | |

---

## 9. Risks and how they are handled

| Risk | Handling |
|---|---|
| Migration touches every file while other sessions edit them | One window per step; small commits by the owner; check `git status` first |
| Tests break because English text moved | Move wording unchanged; tests stay in English |
| Thin browser data for om / ti | Own month and day names in the catalog; `intlFallback` |
| Ethiopic text unreadable in canvas and PDFs | Font stack passed to Cytoscape, ECharts, snapshots; embedded PDF fonts |
| Translation quality in critical text | §5.3 second review and back-translation |
| Bundle growth | Lazy chunks per language; `unicode-range` fonts; size budget check |
| Service text stays English | B-51; generic translated text with a Details line until then |

---

## 10. Files to read first

- `src/shared/i18n/index.js`, `src/shared/i18n/en.js`
- `src/features/source/components/SearchResultTable.jsx` and
  `steps/StorageStep.jsx`, `steps/ElasticSearchStep.jsx` (already use `t()`)
- `src/services/apiErrors.js` (coded refusals)
- `src/utils/inputSecurity.js` (input cleaning)
- `src/features/settings/components/panels/PreferencesPanel.jsx` and
  `ProfilePanel.jsx`
- `src/workspace/lib/workspaceCopy.js` (`workspaceOwnerKey`)
- `src/workspace/lib/analystNote.js` (word count to fix)
- `src/index.css` (self-hosted fonts), `src/styles/README.md`,
  `src/shared/theme/themeCategories.js` (token registration)
- `docs/backend-requests.md` (B-51)

---

## 11. Review of 2026-11-27 (second session): corrections, gaps, build order

Checked against the code on 2026-11-27. Where this section and an earlier one
disagree, this section wins. Nothing here changes an owner decision of §1.

### 11.1 Corrections to earlier sections

| Where | Was | Is |
|---|---|---|
| §2 size | 339 files | 336 non-test files, 163 test files |
| §2 dates | 54 `'en-GB'`, about 145 bare `toLocaleString()` | 58 `'en-GB'`, 2 `'en-US'`, 141 bare `toLocaleString()`, about 220 `toLocale*String(` calls in all, 7 `new Intl.*`, 23 `localeCompare(` (not counted before; they sort by the browser's language) |
| §4.2 "compiled at build time" | Implied by choosing `intl-messageformat` | Not automatic. That library parses message text at run time unless the catalogs are parsed to AST beforehand and the parser is aliased out of the bundle. The build step has to be written (§11.3) and must also run under vitest |
| §4.6 browser data | "check `supportedLocalesOf`" for dates and numbers | The same gap hits **plurals, collation, lists and relative time**. `Intl.PluralRules('ti')` in a browser without Tigrinya data silently uses the browser's default language: 0 is "one" in am and ti but "other" in en and om. Each registry entry needs a plural fallback (`ti → am`, `om → en`) and it must be used whenever `supportedLocalesOf` is empty |
| §6.4 "Node ships full ICU" | Used as a reason the tests are enough | It is the reason they are **not** enough: Node 22 here supports am, om and ti fully, the users' browsers may not. The fallback path needs its own tests with `supportedLocalesOf` stubbed to return nothing. The real support in the bank's browser builds must be measured once and written here |
| §4.6 `formatDuration` | `Intl.DurationFormat` where available | Not available in Node 22 (so never in tests) and only in recent browsers. Write the fallback as the only implementation; do not branch |
| §4.9 fonts | "self-hosted as WOFF2" | The existing fonts are TTF. The Ethiopic screen font can be WOFF2, but **jsPDF needs TTF**, so two files per script are kept and both are checksummed |
| §4.9 canvas | "must receive the same font stack" | Also needed: a `unicode-range` font is fetched only when the DOM shows such text. Canvas drawing (Cytoscape, ECharts, `graphSnap.js`) does not trigger the fetch and does not redraw when it lands. Call `document.fonts.load()` for the script's face before the first draw and before every snapshot, then redraw. `chartOption.js` sets no `fontFamily` at all today (ECharts default) |
| §5.2 CSP | `script-src 'self'` | Would block the inline theme boot script in `index.html`. Either move that script to a same-origin file loaded without `defer`, or add its SHA-256 hash to the policy. The same script should set `<html lang>` from `linkx_locale:last` before paint |
| §5.2 length rule | "3× the English length" | Fails honest translations of short words ("No" → "አይደለም"). Use `max(3 × English, English + 40)` |
| §5.2 / §5.5 zero-width | Strip U+200C and U+200D everywhere | Right for the four first languages and Chinese. Make the banned set a property of the script in the registry, because Persian, Indic scripts and emoji need those two characters |
| §5.4 "logic never depends on displayed text" | Stated as a rule | Already broken in `services/apiErrors.js`: `getSharedApiErrorMessage` compares `message === 'unauthorized'`, and `sanitizeBackendUserMessage` matches English Service text with regular expressions. These stay as they are (they read Service text, which stays English) but must never be pointed at translated text |
| §4.5 lock screen | Follows "the last language used in this browser" | `WorkspaceLockOverlay.jsx` receives `user`, so the lock screen uses that user's own language. Only the sign-in page uses `linkx_locale:last` |
| §4.4 `LocaleProvider` | A provider wrapping `App` | Not needed and not how this app works: `main.jsx` renders `<App />` bare and stores are modules. A module store plus `useT()` is enough |
| B-51 item 1 | "The Service accepts only tags from a list it holds" | Contradicts "addable without code changes": every new language would need a Service release. Ask instead for a syntactic check (BCP 47 shape, at most 35 characters); the frontend already ignores a tag that is not in its registry |

### 11.2 Things the plan did not cover

**Re-rendering and caches**
- 124 `useMemo` and 10 `memo(` exist. A label computed inside one will not
  change on a switch. `useT()` returns a `t` whose identity changes with the
  language, so it goes in dependency arrays and `react-hooks/exhaustive-deps`
  (already on) enforces it. The six files that import `t` directly keep
  working but do not re-render; they are converted in Phase 0.
- Chart options, Cytoscape styles and table column definitions are built
  outside React rendering. Each needs the language as an input so it is
  rebuilt on a switch.
- A second tab: listen to the `storage` event for the user's key, as
  `tableDefaults.js`, `chartDefaults.js` and `pinnedEvidence.js` already do.

**Text that is assembled, not written**
- 41 places build a sentence from a passed-in label
  (`` `${label} is required.` `` in `utils/inputSecurity.js` and others).
  These are the fragment joins §4.2 forbids. Validators return a key and
  parameters; the label becomes an ICU argument that is itself a translated
  message.
- Codes shown as text: `titleCase` (`UsersPanel.jsx`), `humanizeCode`
  (`apiErrors.js`) and 16 `replace(/_/g, ' ')` calls turn a status or code
  into a label. Each known value needs a key (`status.<code>`); the
  humanized code stays only as the fallback for values nobody listed.
- 58 `toUpperCase()` calls and 68 `text-transform: uppercase` rules with 110
  `letter-spacing` rules. Ethiopic and Chinese have no case; wide
  letter-spacing harms them. Add `:lang()` resets with the line-height
  tokens.
- `PreferencesPanel.jsx` uses the option title as the React key; use a
  stable id.

**Typing in other scripts**
- Nothing in the app handles input-method composition (`isComposing`: 0
  uses), and 7 inputs clean their value in `onChange`. Cutting or rewriting
  the value while an input method is composing breaks Chinese input and some
  Amharic keyboards. Rule: do not clean or cut during composition; do it on
  `compositionend` and on blur. Enter-to-submit handlers ignore Enter while
  composing.
- `sanitizeText` cuts with `slice(0, maxLength)` (UTF-16 units). §4.7 covers
  this; note that it has 40 callers, some of which send the value to the
  Service as a search term, so stripping more characters changes what can be
  searched. Stripping applies to names, comments and notes; search terms are
  only normalized to NFC.
- Limits counted in characters (120, 300) are checked against what the
  Service counts (bytes or characters): an Ethiopic letter is 3 bytes in
  UTF-8. Ask in B-51.

**The browser's own language**
- 10 native date inputs (`SearchResultBrowser`, `SearchResultTable`,
  `ReportsWindowBody`, `GraphAdjustBox`, `VigilancePanel`) are drawn by the
  browser in the browser's language and calendar; the app cannot change
  that. Accept and document it, or replace them (a separate piece of work,
  and needed anyway if the Ethiopian calendar is approved).
- Browser page translation: once `<html lang>` is correct, Chrome and Edge
  offer to translate the page, which sends screen text to an outside
  service. Add `<meta name="google" content="notranslate">` and
  `translate="no"` on `<html>`. This belongs in §5.1 as a leak path.
- If the Ethiopian calendar is approved, decide the clock too: Ethiopian
  time counts hours from 6:00. Recommended: international clock everywhere,
  stated in the decision.

**Storage**
- The remembered-workspace rule (explicit lists of what may be stored)
  applies: `linkx_locale:<owner>` and `linkx_locale:last` hold a tag and
  nothing else, and are added to that list. Sign-out does not clear them.
- Phase B: the shared auto-login account never writes
  `preferred_language` to the Service and ignores the one it returns.
- Phase B conflict rule: the Service value wins at sign-in; a change in
  Settings is written to the browser first, then sent; if the Service
  refuses, the browser value stays and the line under the control says so.
- `ProfilePanel.jsx` already shows `actor.locale` as "Locale". Until Phase B
  it may show a value the app does not follow; label it as the Service's
  value or hide it until then.

**Service-made text**
- Besides refusals, the Service produces text that is shown as data:
  finding summaries, alert reasons, rule and domain descriptions, report
  titles (23 such reads in the alerts and reports models alone). Under §4.4
  this stays as written by the Service. Say so in §4.11 and ask in B-51
  whether findings and alert reasons can carry a code and parameters.
- CSV exports already start with a byte-order mark (`tableExport.js`), so
  Ethiopic opens correctly in Excel. Keep it.

**Checks that need a mechanism**
- "Every key used in code exists in English" needs keys to be findable.
  Rules: `t()` takes a string literal; a constant that holds a key marks it
  with `msg('key')` (an identity function the checker can see); a family
  built from data (`errors.refusal.<code>`) is declared once as an allowed
  prefix and every member of the family counts as used.
- The lint ratchet: ESLint 9.39 is installed and has bulk suppressions
  (`eslint --suppress-all`, then `--prune-suppressions`). The suppression
  file is the baseline; no custom counting script.
- The pseudo-locale is generated from the parsed message, not from the
  text, or it corrupts `{variables}` and plural branches.
- The 2,260 text queries in 54 test files keep passing only if every test
  starts in English. Since there is no setup file, add one
  (`test.setupFiles`) that resets the language before each test.
- English descriptions and `critical` flags are stripped from the shipped
  bundle; only the build checks read them.
- English is not one bundle: each namespace is imported by the window that
  uses it (nine window bodies are already `lazy()`), and `common`, `auth`,
  `shell`, `errors` load with the app.

**Translation work itself**
- §5.3 forbids giving product strings to an AI service without the owner's
  written approval. The sessions that build this feature are such a
  service and already read every string. The owner should state whether
  that approval covers (a) building the feature and (b) writing draft
  am/om/ti translations. If (b) is refused, "draft am-ET ready for review"
  in Phase 1 needs a human translator from the start.
- AI drafts in Tigrinya and Afaan Oromo are of uneven quality; treat them
  as a starting point for a native reviewer, never as `reviewed`.
- Size: 4,000 to 6,000 messages is roughly 30,000 to 45,000 English words,
  times three languages. Translator time is the longest item in the
  project. Start the glossary (§8) and name the reviewers during Phase 0,
  not in Phase 5.

### 11.3 Recommended choice for §4.2 (owner decides)

Keep ICU syntax. Parse it at build time with
`@formatjs/icu-messageformat-parser` as a **development-only** dependency,
and interpret the parsed form with a small in-house function (literal,
argument, plural, select, tag; about 100 lines) that uses
`Intl.PluralRules` with the registry's fallback. Reasons: no new run-time
dependency in a national system, no parser shipped to the browser, the
plural fallback of §11.1 is in our own code, and the existing `t` / `tn`
signatures stay. `intl-messageformat` at run time remains the alternative.

Build step: a small Vite plugin (`scripts/i18n/vite-plugin-catalog.mjs`)
that turns `messages/<locale>/<namespace>.json` into a module of parsed
messages and runs the §5.2 checks while doing so. Because vitest uses the
same Vite configuration, tests get the same output. English entries are
`{ "message", "description", "critical"? }`; translations are plain
strings.

### 11.4 Phase 0 in buildable steps

Each step is one sitting, ends green (tests, lint, build, `theme:check`),
and touches only its own files unless marked **shared**.

| Step | Work | Files |
|---|---|---|
| 0.1 | Registry, allowlist matching, plural and `Intl` fallbacks, tests including the "no browser data" path | new `i18n/locales.js` |
| 0.2 | Catalog plugin, validator and security checks; move the 57 keys of `en.js` to `messages/en/*.json` in ICU form. `en.js` is being edited by another session (modified in the working tree): agree the hand-over moment first, and keep `registerCatalog` working until then | new `scripts/i18n/*`, `vite.config.js` (**shared**), `i18n/en.js` |
| 0.3 | Store, `useT()`, `useLocale()`, lazy language chunks, one-step switch, `<html lang dir translate>`, `storage` listener, test setup file | `i18n/index.js`, new `src/test.setup.js`, `index.html` (**shared**) |
| 0.4 | Convert the six files that already use `t` to `useT()` | Source step files, `ServiceAccountsPanel.jsx` |
| 0.5 | `format.js` and `segment.js` with tests; Analyst note word count (untracked file of another session: ask first) | new files, `workspace/lib/analystNote.js` |
| 0.6 | Pseudo-locale and the developer flag (`import.meta.env.DEV` or a `VITE_I18N_DRAFTS` build flag, as `VITE_GRAPH_BENCH` does) | new `i18n/pseudo.js` |
| 0.7 | Language section in Settings ▸ Preferences, per-user key, `linkx_locale:last`, sign-in page and lock screen follow it | `PreferencesPanel.jsx`, `LoginPage.jsx`, `WorkspaceLockOverlay.jsx` |
| 0.8 | Lint rule for literal text with bulk suppressions as the ratchet; bans of §6.2 | `eslint.config.js` (**shared**), new suppressions file |
| 0.9 | Ethiopic font (WOFF2 for screen, TTF kept for Phase 4), checksums, `:lang()` line-height, letter-spacing and font-stack tokens in every theme file and `themeCategories.js` | `public/fonts/`, `index.css`, `styles/themes/*` (**shared**, being edited now) |

Phase 0 is done when `en` ↔ `en-XA` switches the Source search page live
and all checks run. Steps 0.1 to 0.6 need no owner decision. Step 0.7 needs
§1 open 1 only for the wording of the "kept in" line. Step 0.9 needs the
font files brought onto this machine by the owner (no downloads from here
without being asked).

### 11.5 Decisions to ask the owner, in the order they block work

1. Before 0.2: the message engine (§11.3).
2. Before any draft translation: whether AI-written drafts are approved
   (§11.2), and who the native reviewers are (§1 open 4).
3. Before 0.7: §1 open 1 (browser only now, Service later: recommended).
4. Before Phase 1: §1 open 5 (administrator tools).
5. Before Phase 2 Source and Reports: native date inputs, accept or replace
   (§11.2); §1 open 3 (calendar, and the clock).
6. Before Phase 4: §1 open 2 (language of PDFs and records).
7. With the next Service round: B-51, amended as in §11.1 and §11.2
   (syntactic tag check, byte or character limits, codes for findings).

