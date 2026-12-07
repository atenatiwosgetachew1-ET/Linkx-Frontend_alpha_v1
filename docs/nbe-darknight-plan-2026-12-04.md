# NBE Darknight as the night version of NBE Daylight: analysis and plan

Date: 2026-12-04. Status: **built 2026-12-04 with the recommendations in §7 (owner: "do your recommendation, I shall tell you to tune it later")**; tuning by the owner to follow.

Goal (owner, 2026-12-04): NBE Darknight becomes the dark version of NBE Daylight, with the same identity (NBE navy, gold, bronze-to-gold buttons, navy chrome) at night, instead of today's generic "midnight slate with sky blue".

No backend work is needed: themes live entirely in the frontend.

---

## 1. How NBE Daylight is built

File: `src/styles/themes/nbe-daylight.css` (787 lines, **556 colours**). It is made of layers, top to bottom:

| # | Layer | Selector | What it holds |
| --- | --- | --- | --- |
| A | Core palette | `:root, [data-theme="nbe-daylight"]` | 72 base colours: app, panel, window, input, launcher, tab, card, button, text. **Also the fallback for every theme**: any theme that does not set one of these gets Daylight's light value. |
| B | Brand overrides | `[data-theme="nbe-daylight"]` | White text on navy, NBE greys, gold selected states, System panel chart colours (gold, navy, grey, teal), and the official CTA gradient `250deg #7F5523 → #AE874F` on Analyze, Save as evidence, step numbers and timeline circles. |
| C | Quick panel choices | same | Selected source and cards: navy surface, gold border and radio, white text. |
| D | Right workspace | same | Navy tab strip, navy collapsed rail, white cards with ice borders, navy user chat bubble, gold toggles and send button. |
| E | Scoped rules | `.workspace_zone_left`, `.workspace_zone_right…`, `.workspace_context_tabs` | Navy left launcher rail with white icons and gold badges; navy collapsed right rail; gold underline on the active context tab. Uses `var(--studio-…)` so Theme Studio edits still reach them. |
| F | Sealed Theme Studio exports | `[data-theme]` and `html[data-theme]` | About 250 colours from the owner's exports (2026-11-11 to 2026-12-04): dock tabs, window close and maximize buttons, scrollbars, Source window tables and flow, Settings and Theme Studio, Configuration pills, quick status buttons, launcher call-to-action, sign-in page. |
| G | Settings tokens | `[data-theme]` | Golden gradient on selected privilege pills and access level cards; navy wizard steps and template tag. |
| H | Reports and Graph | `[data-theme]` | Navy current tab in record details; navy Result button; colour-wheel Customize button. |

Plus one rule outside the theme file: `src/styles/features/settings.css:4469` (opacity of the current access level's note).

### The NBE palette in use

| Role | Colour | Where |
| --- | --- | --- |
| Navy | `#131E2A` | Text, window headers, left rail, selected options, chat bubble, CTA buttons |
| Navy 2 | `#202F3F` | Inactive window header, hover of navy buttons |
| Raised navy | `#2B3D52`, `#30435a` | Drag header, close and maximize buttons |
| Gold | `#AE874F` | The only accent: borders, icons, selected, links, focus |
| Bronze | `#7F5523` | Start of the CTA gradient; hover of gold icons |
| Light gold | `#D5A35C`, `#ce9d58` | Sign-in page only today |
| Teal | `#1C6F8A` | System panel chart 5 |
| Ice / surfaces | `#F4F7FA`, `#E8EFF7`, `#DCE4EE`, `#EFEFEF`, `#FFFFFF` | Background, borders, cards, tables |
| Greys | `#54595F`, `#7A7A7A`, `#A2A2A2` | Secondary, muted and disabled text |
| Close red | `#7e2020`, `#8d2525` | Window and tab close, Drop analysis |

## 2. NBE Darknight today

File: `src/styles/themes/nbe-darknight.css` (98 lines, **85 colours**). It sets all 72 core colours (so nothing leaks from Daylight's fallback), with a **sky blue** accent (`#38bdf8`), slate base `#0f172a`, plus dark status colours, table tints and graph added-node borders. Everything else, about 2,800 colours, comes from the shared defaults in `tokens.css` and `*-tokens.css`.

Most shared defaults are written as `var(…)` of the core colours, so they turn dark by themselves. The rest are fixed light colours, or places where Daylight's look comes only from Daylight's own blocks. A script check (scratch, 2026-12-04) found **about 185 colours that would show light or off-brand on Darknight today**. Some are harmless (white text on a gold button), so each must be checked by eye.

### Coverage by Theme Studio category

"Daylight" and "Darknight" count the colours each theme sets itself. "Deep Space" is `dark.css`, the most complete dark theme. "At risk" counts the colours Darknight would show light or off-brand now.

| Category | Colours | Daylight | Darknight | Deep Space | At risk |
| --- | ---: | ---: | ---: | ---: | ---: |
| Background & central workspace (quick panel, System panel) | 306 | 79 | 1 | 173 | 54 |
| Right workspace (analyst panel, chat) | 269 | 108 | 0 | 35 | 33 |
| Floating windows (chrome, close, scrollbars) | 225 | 67 | 9 | 17 | 28 |
| Source window | 289 | 49 | 0 | 15 | 21 |
| Sign-in page | 50 | 12 | 0 | 0 | 12 |
| Left launcher | 34 | 18 | 2 | 18 | 8 |
| Settings ▸ popups, forms, Theme Studio | 172 | 38 | 0 | 5 | 10 |
| Graph window | 64 | 1 | 5 | 5 | 4 |
| Analyst note | 9 | 1 | 0 | 0 | 3 |
| Bottom dock | 46 | 32 | 1 | 3 | 3 |
| Configuration, Libraries, Source sub-pages, load screen, dialogs, tooltips | ~1,400 | ~60 | 1 | 12 | ~9 |
| **All** | **2,907** | **495** | **50** | **347** | **~185** |

## 3. Component by component: Daylight now, and the night version

The rule throughout: **navy chrome stays navy (a step darker), white surfaces become navy surfaces, ice borders become slate borders, gold stays the accent.** One exception needs a decision (§7, D3): Daylight marks a selected item with a navy surface, and navy on a navy page would not show.

| Component | Daylight | Night version |
| --- | --- | --- |
| **Workspace background** | `#F4F7FA`, white-to-ice gradient | Deepest navy `#0B121A` to navy `#131E2A`; the faint network pattern in a dim slate |
| **Left launcher rail** | Navy `#131E2A`, white icons, gold badge and focus ring, active `#0d141c` | Keep as is, one step darker (`#0B121A`); active `#060B10`; same gold |
| **Window chrome** | Navy headers `#131E2A` / `#202F3F`, white title, red close, navy maximize | Same navy headers; the body below gets darker so the header still reads as a bar |
| **Window body** | White 97%, slate borders | Panel navy `#1A2735`; borders `#2D3A49`; active border gold-tinted slate |
| **Bottom dock** | Already dark navy tabs (sealed) | Keep nearly unchanged; the menu (`#f4f7fa`) becomes raised navy |
| **Quick analysis panel** | White card, ice borders, gold dashed upload, navy selected options, bronze-to-gold Analyze | Panel navy card; dashed gold upload; selected per D3; same CTA gradient (white text holds 6.5:1 on bronze); status line on raised navy with the same tones |
| **System panel** | White cards, gold, navy, grey and teal charts | Navy cards; charts gold, light gold, slate, lightened teal `#3A9DB8` (official teal is 3:1 on navy, too dim) |
| **Right workspace** | Navy tab strip, white cards, navy user bubble, light-grey assistant bubble | Tab strip deepest navy; cards panel navy; user bubble gold-tinted navy; assistant bubble raised navy; send button gold icon |
| **Source window** | White flow, light-grey tables, gold selected rows, navy ticks | Panel navy flow; tables raised navy with slate lines; selected row gold-tinted; ticks gold; storage and broker cards as the quick panel |
| **Settings, Configuration, Libraries** | Mostly shared defaults; golden selected pills and level cards; light Theme Studio | Defaults follow the core; keep the golden gradient pills (white text on bronze); Theme Studio list on raised navy |
| **Tasks, Reports** | Navy current tab, gold CTA for Save as evidence | Current tab gold-underlined raised navy; same CTA |
| **Graph, Table, Chart** | White canvas, gold accent, colour-wheel Customize | Navy canvas (the dark icon set and annotation colours already follow the scheme), gold accent, same wheel |
| **Popups, dialogs, tooltips** | Light veil `#f4f7fa` 45%, light tooltips | Dark veil (black 50%), raised-navy dialogs, tooltip raised navy with light text |
| **Window load screen** | Warm off-white cancel strip `#FBF9F6` | Raised navy strip |
| **Analyst note** | Paper-like light note | Dark paper (`#1F2A36`) with light-gold ink, or keep a light "paper" on purpose (D5) |
| **Sign-in page** | Already dark: black shell, navy panel, light-gold logo ring | Reuse as is |
| **Status colours** | Light-theme red and green | Keep Darknight's existing dark-ready reds and greens |

### The night palette proposed

Contrast, as computed for WCAG AA (4.5:1 for normal text):

| Role | Colour | On navy `#131E2A` | On panel `#1A2735` | On raised `#202F3F` |
| --- | --- | ---: | ---: | ---: |
| Deepest | `#0B121A` | — | — | — |
| App / navy | `#131E2A` | — | — | — |
| Panel | `#1A2735` | — | — | — |
| Raised | `#202F3F` | — | — | — |
| Hover / selected | `#2B3D52` | — | — | — |
| Border | `#2D3A49`, strong `#3A4D64` | — | — | — |
| Text primary | `#E6ECF2` | 14.2 | 12.7 | 11.5 |
| Text secondary | `#A9B4C0` | 8.0 | 7.2 | 6.5 |
| Text muted | `#8A96A3` | 5.6 | 5.0 | 4.5 |
| Gold (fills, borders, large icons) | `#AE874F` | 5.1 | 4.6 | **4.1** |
| Light gold (small gold text and icons) | `#D5A35C` | 7.4 | 6.7 | 6.0 |
| Pale gold (highlights only) | `#FCC676` | 10.8 | 9.7 | 8.8 |
| Teal, lightened (charts) | `#3A9DB8` | 5.4 | 4.8 | 4.4 |

Two findings:
- Gold `#AE874F` is not enough for **small** text on raised surfaces (4.1:1). Gold words and small icons use light gold `#D5A35C`; plain gold stays for borders, fills and large marks.
- White on gold is 3.3:1. That is already true in Daylight, on the gold end of the CTA gradient. On the bronze start it is 6.5:1. Navy text on gold is 5.1:1, an option for gold buttons (D4).

## 4. How to build it

**Starting point (recommended):** take Deep Space's coverage (`dark.css`, 347 colours, same navy base), recolour it to the night palette, then add the Night versions of Daylight's layers B to H. Rebuilding from the 85-colour Darknight file alone would leave most of the 185 risky colours to be found one by one.

Steps:

1. **Core palette (layer A).** Replace the 72 core colours in `nbe-darknight.css` with the night palette: sky blue becomes gold, slate becomes NBE navy.
2. **Deep Space coverage, recoloured.** Bring over Deep Space's overrides, with teal accents changed to gold and its blues to NBE navy levels. Group them by component, as the Daylight file is.
3. **Brand layers (B, C, D, G, H) in night form.** The CTA gradient, step numbers, timeline, selected options (per D3), right workspace, golden pills, Reports tabs, the colour wheel.
4. **Scoped rules (E).** Darknight versions of the rail, collapsed rail and context-tab rules, with `var(--studio-…)` kept so Theme Studio still reaches them. Add the matching `[data-theme="nbe-darknight"]` rule in `settings.css`.
5. **Sealed exports (F).** Go through Daylight's ~250 sealed colours and give each a night value: same, darker or lighter.
6. **The ~185 at-risk colours.** Work through the script's list category by category, and mark each as fixed or harmless.
7. **Contrast check.** Extend the scratch audit into `scripts/` to report text and background pairs below 4.5:1 for a theme (run beside `npm run theme:check`).
8. **Screenshots for review.** Teach `scripts/manual-shots.mjs` a `theme` option, so the owner can review the main screens in Darknight from the demo: quick panel, Source steps, Graph with cards, Reports, Settings, right panel, dialogs. The manual's own pictures stay in NBE Daylight.
9. **Registry and manual.** New description and preview colour for NBE Darknight in `themeRegistry.js` (for example "NBE palette at night: navy and gold", preview `#AE874F`). Update the theme table in the manual's Preferences chapter, and the changelog.

Order of review, one component per step, so each can be judged and sealed:
workspace and launcher → windows and dock → quick panel and System panel → right workspace → Source window → Graph, Table, Chart → Settings, Configuration, Libraries → Tasks and Reports → popups, tooltips, load screen, note → sign-in.

Files touched: `src/styles/themes/nbe-darknight.css` (grows to roughly 600–700 lines), `src/shared/theme/themeRegistry.js`, `src/styles/features/settings.css` (one rule), `scripts/manual-shots.mjs` (theme option), a contrast script in `scripts/`, `manual/chapters/05-preferences.md`, `CHANGELOG.md`. No new colour tokens are expected. Any hard-coded colour found in a stylesheet becomes a token, as the rules ask.

## 5. Risks and checks

- **Specificity.** Daylight's last blocks use `html[data-theme="nbe-daylight"]` to win over earlier rules. Darknight must use the same pattern where it overrides values set by `html[…]` blocks in shared files.
- **Saved Theme Studio changes** are kept per theme, so users' Daylight changes do not move to Darknight. Anyone already on Darknight keeps their own changes on top of the new values.
- **Dark-aware code** already reads the theme's scheme (`colorScheme: 'dark'` in the registry): graph icons and annotation colours, for example. Check them on the new palette.
- **Exports** (PDF reports, graph images) should keep their light print look. Check that none reads the window's theme colours.
- **Deep Space stays** as its own theme; only NBE Darknight changes.

## 6. Effort

About 2 to 3 working sessions: one for the core, the Deep Space coverage and the brand layers; one for the at-risk list, scoped rules and contrast; one for review with the owner, fixes and sealing. Checks: `npm run theme:check`, the contrast script, the affected tests, `npm run build`, `npm run manual:build`.

## 7. Decisions for the owner

| # | Decision | Recommendation |
| --- | --- | --- |
| D1 | How dark: NBE navy `#131E2A` as the page, or a deeper `#0B121A` | Deeper page `#0B121A`, navy `#131E2A` for panels, so the navy window headers still stand out |
| D2 | Gold for small text and icons | Light gold `#D5A35C` for small gold words and icons; gold `#AE874F` for borders and fills |
| D3 | Selected items (quick panel options, cards, tabs): Daylight uses a navy surface | Gold-tinted navy (gold at 18%) with a gold border and white text |
| D4 | Text on gold buttons | Keep white, as in Daylight; navy text is an option where a button is plain gold |
| D5 | Analyst note | Dark paper with light-gold ink |
| D6 | Sign-in page | Keep exactly as it is (already dark) |
| D7 | Review | One component at a time with Darknight screenshots from the demo, sealing as we go |
