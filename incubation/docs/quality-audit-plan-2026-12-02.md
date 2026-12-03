# Independent quality audit plan: workflow, integrity, security, optimization

**Subject:** the Linkx incubation frontend (`incubation/`), React 19 + Vite 6, about 370 source modules, 191 test files.
**Written:** 2026-12-02. **Status:** plan only; no check has been run yet.
**How to use this file:** run the checks **in order**, one at a time. Record each result in the tracker (§10) and each defect in the findings log (§11). Do not fix during a check (see §2.3).

---

## 1. Purpose and honest limits

This plan defines a repeatable, evidence-based evaluation of the incubation frontend against recognised international standards. It can serve as a self-assessment before the handover to the buyer, and as the buyer's own due-diligence checklist.

**What it is:** an evaluation **aligned with** the ISO/IEC standards in §3. Their quality model sets the criteria, their control catalogue sets the security checks, and their audit and evaluation principles set the method.

**What it is not:** certification. ISO/IEC 27001 certifies an organisation's management system, not a codebase, and only an accredited certification body can certify. No result of this plan may be described as "ISO certified" or "ISO compliant". The correct wording is "evaluated against ISO/IEC 25010 / 27002 controls, with the findings below".

**The frontend is half of the system.** Most security controls (who may do what, data retention, audit records) are enforced by the Service. Checks here verify that the frontend **does not weaken** them and does not **claim** what the Service has not proved. Where a check depends on the Service, it says **[Service]**, and its evidence is the Service's written answer or a read-only test.

---

## 2. Independence and objectivity (ISO 19011:2018 §4, ISO/IEC 17020 principles)

### 2.1 The conflict of interest, stated

Much of this code was written by the people who will run this audit: the owner and the AI assistant that worked with them. That is a real bias. Authors tend to read their own code as intended, not as written. This plan cannot remove that bias, but it can reduce it and make it visible.

### 2.2 Safeguards

| # | Safeguard | How |
|---|---|---|
| IN-1 | **Tools before opinions** | Every check whose criterion a tool can decide (lint, audit, tests, bundle size, contrast, headers) is decided by the tool's output, saved as evidence, not by reading. |
| IN-2 | **Fresh-context reviewers** | Judgement checks (code review, threat model) go to a reviewer with **no access to the conversation history**: an independent person, or a new AI agent session given only the code, the criterion and this plan. The reviewer is never told what the author expects to find. |
| IN-3 | **Criterion fixed before looking** | A pass condition is written in this plan *before* the check runs. It is not changed after the result is known. If it turns out to be wrong, the change is recorded with its reason, and the check is run again. |
| IN-4 | **Calibration (planted defects)** | Before the security code review (S-phase), a third party plants 3–5 known defects on a scratch branch (for example, a `dangerouslySetInnerHTML` with user data, a token in `localStorage`, or a missing permission check). The review's detection rate is recorded. A review that misses most of them is not trusted, and is redone with a different reviewer. |
| IN-5 | **Separate finding from fixing** | A check only records. Fixes happen afterwards, in their own commits, and each fixed finding is re-verified by someone other than the fixer, where possible. |
| IN-6 | **Fixed baseline** | The whole audit runs against one recorded commit (§4.1). Evidence names that commit. |
| IN-7 | **Report what was not checked** | Every check ends as Pass, Fail, Partial, Not applicable or **Not checked (with reason)**. Silence is not a pass. |
| IN-8 | **External confirmation** | For the buyer: recommend that an external, accredited party repeats at least phase S (penetration test plus code review). Our own results are input to that review, not a replacement for it. |

### 2.3 Rules of engagement (carried over from the project's standing rules)

- **Read-only** against the live Service. The only exception is throwaway sessions created for the test, which are signed out afterwards.
- **Screenshots and fixtures use demo data only** (`?demo=<role>`). Never real AML records.
- No `sudo` or system changes. New tools (scanners) are installed only with the owner's approval, into `devDependencies` or run with `npx` in a scratch directory.
- Tools that send data off the machine (for example, `npm audit` sends the dependency list to the npm registry) are listed as such and run only with the owner's approval.
- No personal data (names, emails) goes into reports or outside services.

---

## 3. Standards basis

| Standard | Used for |
|---|---|
| **ISO/IEC 25040:2024** (evaluation process) | The method: requirements → specification → design → execution → conclusion (§4–§9). |
| **ISO 19011:2018** (auditing guidelines) | Principles: integrity, fair presentation, due professional care, confidentiality, independence, an evidence-based approach and a risk-based approach (§2). |
| **ISO/IEC 25010:2023** (product quality model) | The quality characteristics checked: functional suitability, performance efficiency, compatibility, interaction capability, reliability, security, maintainability, flexibility and safety. |
| **ISO/IEC 25023** (product quality measures) and **ISO/IEC 25012** (data quality) | The measures behind the pass conditions; data accuracy, completeness and consistency in the I-phase. |
| **ISO/IEC 27002:2022** (information security controls) | The control catalogue for the W- and S-phases; control numbers are given per check. |
| **ISO/IEC 27034** (application security) | Application-security controls and the idea of an application's "target level of trust" (§5.3). |
| **ISO/IEC 27005:2022** and **ISO 31000:2018** (risk) | The threat model and the severity ratings (§9). |
| **ISO/IEC 27701** (privacy) | Handling of personal data in the browser, in logs and in exports. |
| **ISO/IEC 29119-2/-3/-4** (software testing) | Test process, test documentation and test techniques (boundary values, equivalence classes, state transitions, decision tables). |
| **ISO/IEC 20246:2017** (work product reviews) | How code reviews are run and recorded. |
| **ISO/IEC 5055:2021** (CWE-based code quality measures) | Weakness classes for security, reliability, performance efficiency and maintainability. |
| **ISO/IEC 5230:2020** (OpenChain licence compliance) and **ISO/IEC 18974:2023** (OpenChain security assurance) | Third-party components: licences, known vulnerabilities, an SBOM. |
| **ISO/IEC 12207:2017** (life-cycle processes) | Workflow: configuration management, change management, verification and release. |
| **ISO 9241-110:2020** (interaction principles) and **ISO/IEC 40500** (WCAG 2.0) | Usability and accessibility. Checks use WCAG 2.2 AA, a superset of WCAG 2.0. |
| **ISO/IEC/IEEE 26514** (user documentation) | The manual and Help match the product. |
| **ISO/IEC 29147 / 30111** (vulnerability disclosure and handling) | How findings and future reports are received and handled. |

**Detailed checklists mapped onto the ISO controls:** these are not ISO standards, but they are widely used with them.
- **OWASP ASVS 5.0**, level 2 (level 3 for authentication and session), for the S-phase checks.
- **OWASP Top 10** (current edition) and the **CWE Top 25**, as the minimum classes to cover.
- **CVSS 4.0** for scoring security findings.

---

## 4. Preparation (phase 0)

Run once, before any other phase.

| ID | Step | Output (evidence) |
|---|---|---|
| P-1 | Record the **baseline commit** (`git rev-parse HEAD`). Commit or stash all work in progress first, so the tree is clean. | Commit hash in §10's header |
| P-2 | **Scope:** confirm what is in scope. In: `incubation/src`, `scripts`, `public`, `manual`, `vite.config.js`, the build output, and the deploy configuration that serves the build. Out: the Service, the production app in the repository root (`src/App.jsx`), the SDK folder. | Scope paragraph in the report |
| P-3 | **Inventory:** modules per feature, routes and API calls to the Service, browser storage keys, socket events, `postMessage` channels, environment variables (`VITE_*`), third-party packages. | `audit/inventory.md` |
| P-4 | **SBOM** (software bill of materials): every package and version, including transitive ones, from `package-lock.json` (CycloneDX or SPDX format). | `audit/sbom.json` |
| P-5 | **Data classification** (27002 5.12): list the data the frontend handles (AML findings, evidence, personal names, tokens, configuration) and give each a class, for example *Confidential*, *Internal* or *Public*. | Table in `audit/inventory.md` |
| P-6 | **Threat model** (27005; STRIDE per trust boundary). Boundaries: browser ↔ Service (HTTP and socket), parent app ↔ Linkx (launch ticket, `postMessage`), user ↔ shared workstation, build ↔ npm registry, deploy server ↔ browser. Record the top threats; they drive the S-phase priorities. | `audit/threat-model.md` |
| P-7 | **Target level** (27034 "level of trust"): the owner states the target, for example "ASVS L2, L3 for session; WCAG 2.2 AA; no High or Critical open at handover". | One line in the report |
| P-8 | **Tools list:** each tool, its version, whether it sends data off the machine, and the owner's approval. | Table in the report |

**Evidence folder:** `incubation/audit/<baseline-commit>/`, holding command outputs, screenshots (demo data only) and reviewer notes. It is git-ignored, unless the owner decides to keep it.

---

## 5. The checks

Each check has:
- an **ID**;
- its **criterion**, the standard reference behind it;
- the **method**: [T] tool, [R] review, [D] dynamic test in a browser, [S] the Service's answer;
- the **pass condition**, fixed in advance.

Run the phases in order: W → I → S → P → M → U → C → D.

### 5.1 Phase W: Workflow and change management (ISO/IEC 12207; 27002 8.4, 8.9, 8.25, 8.31, 8.32)

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| W-01 | Reproducible install: `npm ci` from the lockfile alone on a clean checkout | 12207 config. mgmt; 18974 | [T] | Succeeds with no changes to `package-lock.json` |
| W-02 | Reproducible build: two `npm run build` runs from the same commit | 12207 | [T] | Same file list, and bundle sizes within 1% of each other; differences explained |
| W-03 | Version pinning: the dependency ranges (`^`) in `package.json` and how the lockfile is used | 8.9 | [R] | Lockfile committed and used by CI and deploy; a policy on ranges written down |
| W-04 | Automatic gate: lint, tests and build run on every change before merge (CI) | 8.25, 8.29, 8.32 | [R] | A CI pipeline exists and blocks on failure. *(No `.github/` folder today: expected Fail, finding to record)* |
| W-05 | Change records: commit messages describe the change; commits are traceable to a request (B-n, owner decision) | 8.32 | [R] sample of 20 commits | Each sampled commit can be traced to why it was made. *(Date-only messages such as "02-12-2026_Night" are expected to fail)* |
| W-06 | Branching and review: work reaches `main` through review, not direct pushes | 8.32, 20246 | [R] | A documented process exists, with at least one reviewer before release |
| W-07 | Environment separation: development-only code (`src/dev`, demo Service, graph bench, mock alerts) cannot run in a production build | 8.31 | [T] grep the built `dist/` for demo routes, `demoService`, `?demo`, `GraphBench`; [D] open the production build with `?demo` | None present; `?demo` does nothing in production |
| W-08 | Production configuration: the effect of every `VITE_*` variable, especially **`VITE_DISABLE_AUTH`** | 8.9, 8.31 | [R] `src/app/config.js`, deploy files | Documented; the release procedure ensures no production build has authentication turned off, and a production build warns or refuses if it does |
| W-09 | Source maps and debug output in production | 8.4, 8.12 | [T] look for `.map` files and `console.*` in `dist/` | No source maps served publicly (or a written decision to serve them); no debug logs of sensitive data |
| W-10 | Secrets in the repository and its history | 8.4, 8.24 | [T] secret scanner (for example gitleaks) over the history; grep for `.env` files | No credentials, tokens or private keys; `.env*` git-ignored |
| W-11 | Release and rollback procedure written down (build, deploy, verify, roll back) | 5.37, 8.32 | [R] deploy scripts and docs | A written procedure that a new person can follow |
| W-12 | Backend contract traceability: every Service dependency has a B-n entry with its status | 8.25 | [R] `docs/backend-requests.md` against the API calls in the P-3 inventory | Every API call maps to a documented, live Service route |

### 5.2 Phase I: Integrity (correctness and data integrity) (ISO/IEC 25010 functional suitability and reliability; 25012; 29119-4)

The project's own rule applies here: the screen states only what the Service proved. "Clean" must not appear without proof.

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| I-01 | The test suite passes, at the baseline, three times in a row | 29119-2 | [T] `npx vitest run` ×3 | All green, with no flaky test; flaky tests recorded |
| I-02 | Test coverage by risk: line and branch coverage of the high-risk modules (auth, permissions, verdict and flag reading, exports, run settings, restore) | 25023; 29119 | [T] `vitest --coverage` | High-risk modules ≥ 80% branch coverage, or each gap justified |
| I-03 | Test strength: mutation testing on the high-risk modules (for example Stryker) | 29119-4 | [T] | Mutation score ≥ 60% on those modules; surviving mutants reviewed |
| I-04 | Verdicts and flags: every Service response shape (verdict missing, empty, list or object flags, failed or terminated runs) gives "Not determined" unless the result is proved | 25010 functional correctness; 25012 accuracy | [R] + [T] equivalence classes and decision table | Re-run the 2026-11-24 audit's A-series cases; none regress |
| I-05 | Numbers, dates and time zones: Service times shown in the stated zone; counts not truncated without saying so (the 50-task cap, the summary route) | 25012 accuracy and completeness | [T] boundary values (midnight, DST-free zone, 0, 1, max) | Values match the Service's within the stated rounding; truncation always said on screen |
| I-06 | Exports keep their meaning: Evidence Report PDF, list downloads, Copy JSON and the manual PDF contain the same values as the screen, plus the CONFIDENTIAL marking and the run-settings remark | 25012 consistency; 27002 5.13 labelling | [D] demo data; compare the export with the screen field by field | No missing, altered or reordered values; marking present on every page |
| I-07 | Spreadsheet formula injection in CSV and list exports: a cell beginning `=`, `+`, `-` or `@` | CWE-1236; 5055 | [T] export a demo record holding such values | Values are neutralised (for example, a leading `'`) or the format cannot carry formulas |
| I-08 | Window state integrity: two Source windows, the domain switch, sent jobs keeping their configuration, cancelling during a run | 25010 reliability; 29119-4 state transition | [T] existing tests + [D] scripted demo scenario | No cross-window leakage; the screen always shows the Service's actual domain and configuration |
| I-09 | Restore workspace: only the allowed lists are stored; a restore under another user or after a privilege change shows nothing the user may not see | 27002 8.3; 25010 integrity | [R] + [T] | Matches the stored-field allow-list; privilege changes respected |
| I-10 | Failure behaviour: Service down, 401, 403, 409, 429, 5xx, socket drop, slow responses | 25010 fault tolerance and recoverability | [D] demo Service with injected errors | A clear message from the app's refusal texts; no blank screens, no endless spinners, no lost user input without warning |
| I-11 | Concurrency: double clicks, fast repeated actions, two tabs with the same user | 25010 reliability | [D] | No duplicate jobs or records; the second tab behaves as documented (B-54) |
| I-12 | Hidden and disabled stay consistent: everything hidden by permission is also disabled and cannot be triggered by keyboard, shortcut, URL or restore | Owner rule "hide what cannot be used"; 27002 8.3 | [T] per role (viewer, analyst, manager, admin, superuser) in the demo | No reachable action beyond the role's privileges |

### 5.3 Phase S: Security (ISO/IEC 27002 5.15, 5.17, 8.3, 8.5, 8.8, 8.12, 8.15, 8.24, 8.26, 8.28, 8.29; 27034; ASVS 5.0; 27701)

Order inside the phase: calibration (IN-4) first, then S-01 to S-20.

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| S-01 | **Known vulnerable dependencies** | 8.8; 18974 | [T] `npm audit --omit=dev` and the full audit (sends the lockfile to npm: approval needed), or an offline scanner over the SBOM | No known High or Critical vulnerability reachable in the production bundle; others assessed and recorded |
| S-02 | **Licences** of all shipped packages | 5230 | [T] licence report from the SBOM | All compatible with the sale; attributions file present |
| S-03 | **Supply chain:** lockfile integrity hashes, install scripts (`postinstall`), typosquat-like names, unmaintained packages | 18974; 8.30 | [T] + [R] | Every install script known and justified; no package abandoned for more than 2 years without a decision |
| S-04 | **Authentication flow:** SSO with PKCE (`ssoPkce.js`), launch tickets (`launchTicket.js`), state and nonce, redirect targets | 8.5; ASVS V6–V10 | [R] fresh-context reviewer + [D] | Code verifier is random and single-use; state checked; redirects only to allow-listed origins; ticket single-use and short-lived [Service] |
| S-05 | **Token and session storage:** where access and refresh tokens live (memory, `sessionStorage`, `localStorage`, cookies); lifetime; sign-out clears all | 8.5; ASVS V7; 27701 | [T] list every storage key (34 modules use web storage) and its contents in a demo session; [R] | No long-lived credential in `localStorage`; sign-out and lock leave no token behind; storage-key allow-list documented |
| S-06 | **Idle lock and sign-out:** times enforced against the policy ceiling; the lock screen hides data; locking cannot be bypassed by DOM edits or devtools beyond what the Service enforces | 8.5; 5.17 | [D] + [R] | The lock covers all content; actions while locked are refused by the Service [Service] |
| S-07 | **Access control is enforced by the Service, not by the screen** | 5.15, 8.3; ASVS V8 | [D] with a viewer demo session: call hidden actions directly (devtools fetch) against the demo; [S] Service answers for each privileged route | Every privileged route refuses without the privilege [Service]; the frontend never sends a privilege claim the Service trusts |
| S-08 | **Cross-site scripting:** every place Service or user text is rendered (markdown reader, report details, graph labels, tooltips, chart labels, PDF text, notifications, the co-analyst panel) | 8.28; CWE-79; ASVS V1 | [T] grep `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`/`href={`; [D] payload set (`<img onerror>`, `javascript:` links, SVG) through demo data | No script execution; `javascript:`/`data:` URLs refused in links; markdown output escaped |
| S-09 | **Messaging between windows:** `postMessage` listeners check `event.origin` against the allow-list and validate the payload shape | 8.26; CWE-346 | [R] `AuthContext.jsx`, `graphLinkBus.js`, `useWorkspaceCopy.js`, workers | Every listener checks origin (or is same-origin only, such as workers); no wildcard `targetOrigin` with secrets |
| S-10 | **Framing and headers** for the served build: CSP, `frame-ancestors` (only the parent app if embedding is needed), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | 8.26; ASVS V3 | [T] fetch the deployed site's headers (read-only) | A strict CSP without `unsafe-eval`; framing allowed only from the parent's origin; the other headers present |
| S-11 | **Transport:** all API and socket calls over HTTPS/WSS in production; no mixed content | 8.24 | [T] built config + [D] | No `http://` or `ws://` endpoints in production |
| S-12 | **Secrets and internal details in the bundle:** API keys, internal hostnames, IP addresses, debug flags | 8.4, 8.12 | [T] grep `dist/` for IP patterns, `key`, `secret`, `token`, internal hostnames | Nothing beyond the public API base URL |
| S-13 | **Sensitive data in logs:** `console.*` and the logger (`shared/logger.js`) never print tokens, record contents or personal data | 8.15; 27701 | [T] grep + [D] read the console through a demo session | No tokens or records logged; logs off or minimal in production |
| S-14 | **Data left behind on a shared workstation:** caches, IndexedDB, web storage, downloaded files after sign-out; the analyst note never in browser storage | 8.12; 27701 | [D] sign out, then inspect storage | Only non-sensitive preferences remain (theme, seen-tour mark); documented list |
| S-15 | **Export controls and watermarking (known limitation):** the CONFIDENTIAL marking and the user stamp on PDFs; view-only accounts' hidden exports | 5.13; 8.12 | [D] | Present and correct. The known limitation (exports built in the browser) is recorded as accepted risk, with reference to `post-sale-backlog.md` §1 |
| S-16 | **File inputs:** uploads to Source windows (type, size, name handling), image and file previews | 8.28; CWE-434 | [R] + [D] demo | Limits shown and enforced by the Service [Service]; file names never rendered as HTML |
| S-17 | **Open redirects and URL parameters:** every URL parameter read (`?demo`, launch parameters, deep links) | CWE-601; ASVS V1 | [T] grep `location.search`/`URLSearchParams`; [D] | No parameter can redirect off-site, turn off security or show data without the Service |
| S-18 | **Denial of service from the client side:** huge graph or JSON responses, deep nesting, long strings, regular expressions on Service text (ReDoS) | 5055; CWE-1333, CWE-400 | [R] regex inventory + [T] large demo inputs | No freeze longer than the stated limits; regexes linear, or input length capped |
| S-19 | **Manual review of the security-critical modules** by a fresh-context reviewer: `src/auth/*`, `services/apiClient.js`, `services/apiErrors.js`, `shared/session`, `shared/socket`, the export modules | 20246; 8.28 | [R] reviewer gets only the code and ASVS chapters | All findings recorded; calibration result (IN-4) stated beside them |
| S-20 | **Vulnerability handling process:** how a future report is received, triaged and fixed after the sale | 29147, 30111 | [R] | A short written process exists (contact, triage time, fix and disclosure) |

### 5.4 Phase P: Performance and optimization (ISO/IEC 25010 performance efficiency: time behaviour, resource utilisation, capacity; 5055 performance)

Measure on a stated reference machine and browser (record CPU, RAM and Chrome version). Repeat each measurement 5 times and use the median.

| ID | Check | Ref | Method | Pass condition (proposed; owner confirms in P-7) |
|---|---|---|---|---|
| P-01 | Bundle size: total JS and CSS, size of the largest chunk, gzip and brotli sizes | 25023 resource utilisation | [T] build output + a bundle visualiser | Initial JS ≤ 500 kB gzip; heavy libraries (ECharts, Cytoscape, jsPDF, ELK) loaded only when their window opens |
| P-02 | Static assets: the sign-in video (~30 MB), images, fonts; caching headers and compression | resource utilisation | [T] `du`, headers | Video ≤ 8 MB, faststart, WebM offered; long-cache headers on hashed assets; still image shown first |
| P-03 | First load and sign-in: LCP, INP, CLS (Lighthouse or Chrome DevTools, cold cache) | time behaviour | [T] | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on the reference machine with the network that will be used |
| P-04 | CSS weight and dead rules: `main.css` is ~13,000 lines | resource utilisation; 5055 maintainability | [T] coverage tab or PurgeCSS dry run | Unused rules measured; target ≤ 30% unused, or a plan to split |
| P-05 | Graph capacity: render and layout time and memory at 1k, 5k, 10k and 50k entities (graph bench) | capacity | [T] `VITE_GRAPH_BENCH` | Within the limits the manual states; the UI stays responsive (layout in the worker) |
| P-06 | Memory leaks: open and close every window type 20 times; sign out and in; leave a stream running for 30 minutes | resource utilisation; CWE-401 | [D] heap snapshots | Heap returns to within 10% of the baseline; no growing listener, socket or timer counts |
| P-07 | Network efficiency: duplicate requests, polling intervals, requests after a window closes, socket reconnect storms | resource utilisation | [D] DevTools network log of a 10-minute scripted session | No duplicate identical requests within 1 s; polling stops when hidden or closed; reconnect with backoff |
| P-08 | Rendering: needless re-renders in the workspace, windows and right panel (React Profiler) | time behaviour | [D] | No interaction over 100 ms of scripting on the reference machine; hot paths memoised |
| P-09 | Large tables and lists: Reports, Tasks, Table window with 10k rows | capacity | [D] demo data | Scrolling stays fluid (virtualised, or paged with the limit said) |
| P-10 | Help, manual and PDF generation time; manual images' weight | time behaviour | [T] | Help opens ≤ 300 ms; manual PDF download ≤ 10 s; images optimised |

### 5.5 Phase M: Maintainability (ISO/IEC 25010 maintainability: modularity, reusability, analysability, modifiability, testability; 5055)

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| M-01 | Lint clean with the project's rules; rules reviewed for gaps (security and hooks rules on) | 5055 | [T] `npx eslint src scripts` | 0 errors; warnings counted |
| M-02 | Complexity: cyclomatic complexity and file length per module | 25023 analysability | [T] complexity report | Modules over 1,000 lines or functions over complexity 20 listed, each with a reason or a split plan |
| M-03 | Duplication | 5055 | [T] a copy-paste detector (for example jscpd) | Duplication ≤ 5%, or listed |
| M-04 | Dead code and unused exports, files and dependencies | 5055 | [T] for example knip | Each item removed or justified |
| M-05 | Module boundaries: features do not reach into each other's internals; services the only place that calls the Service | modularity | [R] + import graph | Violations listed |
| M-06 | Theme tokens: every colour comes from a token; the theme check passes | modifiability | [T] `npm run theme:check` | Pass |
| M-07 | Developer documentation: READMEs per area are current; the onboarding path works for a new developer in ≤ 1 day | analysability | [R] fresh reviewer follows `README.md` | Gets the app running and tests green without help |

### 5.6 Phase U: Interaction capability and accessibility (ISO 9241-110; ISO/IEC 40500 / WCAG 2.2 AA)

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| U-01 | Automated accessibility scan of each main screen in every theme | 40500 | [T] axe-core through Playwright, demo data | 0 serious or critical violations |
| U-02 | Contrast in every theme, including the picker-customised NBE Daylight | WCAG 1.4.3, 1.4.11 | [T] | Text ≥ 4.5:1, large text and UI parts ≥ 3:1 |
| U-03 | Keyboard only: sign-in, launcher, every window, popups, the tour, the window switcher and the ` and Ctrl+` shortcuts | WCAG 2.1.1, 2.4.3, 2.4.7 | [D] | Everything reachable; visible focus; no keyboard traps; Esc closes popups |
| U-04 | Screen reader: names and roles of controls, live regions for notifications and run status | WCAG 4.1.2, 4.1.3 | [D] NVDA or Orca, sample of screens | Controls announced correctly; status changes announced |
| U-05 | Reduced motion and animations: the video, Help scrolling, pulses | WCAG 2.3.3; 9241-110 | [D] with `prefers-reduced-motion` | Motion stops or is reduced |
| U-06 | Error messages: say what happened and what to do, in the app's words | 9241-110 error tolerance | [R] refusal texts | Every refusal code has an actionable message |

### 5.7 Phase C: Compatibility and flexibility (ISO/IEC 25010 compatibility and flexibility)

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| C-01 | Supported browsers stated and tested: current Chrome, Edge, Firefox; Safari if required | co-existence, adaptability | [D] | Main flows work in each; media codecs covered (the sign-in video case) |
| C-02 | Screen sizes: 1366×768, 1440×900, 1920×1080, 2560×1440; browser zoom at 200% | adaptability; WCAG 1.4.4 | [D] | No clipped controls; text readable |
| C-03 | Embedding in the parent app (launch flow) and running standalone | interoperability | [D] [Service] | Both work as documented |
| C-04 | Deployment configuration portability: the build runs behind the documented server configuration with a different base URL | installability | [T] | Works with only environment changes |

### 5.8 Phase D: Documentation conformity (ISO/IEC/IEEE 26514; the project's "keep the manual current" rule)

| ID | Check | Ref | Method | Pass condition |
|---|---|---|---|---|
| D-01 | Manual labels exist in the product: every **bold** label in `manual/chapters` is found in `src/` | 26514 | [T] script (the planned `manual:check` label part) | No orphan labels |
| D-02 | Manual screenshots match the current screens | 26514 | [T] retake into a scratch folder and compare | Differences listed; changed images retaken |
| D-03 | Limits and numbers in the manual (session limits, the 50-task cap, inactivity ceilings, upload sizes) match the code and the Service | 26514; 25012 | [R] | No mismatch |
| D-04 | The manual builds and carries the confidentiality marking | 5.13 | [T] `npm run manual:build` | Builds; marking on every page |
| D-05 | Handover documents: backend requests, the post-sale backlog, the maintenance guide and this audit's report are current | 12207 | [R] | Current at the baseline commit |

---

## 6. Order of execution (one after the other)

1. **Phase 0**, P-1 to P-8: baseline, scope, inventory, SBOM, threat model, target level.
2. **W-01 to W-12**: a stable, reproducible base comes first, because every later result depends on it.
3. **I-01 to I-12**: correctness, before measuring speed or attacking.
4. **IN-4 calibration**, then **S-01 to S-20**: tool checks first (S-01 to S-03, S-10 to S-13), then reviews and dynamic tests.
5. **P-01 to P-10.**
6. **M-01 to M-07.**
7. **U-01 to U-06.**
8. **C-01 to C-04.**
9. **D-01 to D-05.**
10. **Report** (§8). Then fixes in priority order (§9), then **re-verification** of each fixed finding (IN-5).

A phase may start before the previous one is fully closed only if the open items cannot affect it. For example, an open M-finding never blocks the U-phase; an open W-01 blocks everything.

---

## 7. Evidence rules (ISO 19011 evidence-based approach)

- Each result points to evidence in `audit/<commit>/<check-id>/`: a command with its full output, a screenshot (demo data only), or reviewer notes with file and line references.
- A judgement result says who judged and what they were given (IN-2).
- Commands are written so anyone can re-run them at the baseline commit and get the same result.
- Measurements state the machine, browser, network and number of runs.

---

## 8. Report

One file, `docs/quality-audit-report-<date>.md`, with:

1. Scope, baseline commit, target level, tools, the reviewers and their independence.
2. Summary: counts by phase and severity; a statement against the target level, met or not met.
3. The tracker (§10) with final statuses.
4. The findings log (§11), sorted by severity.
5. Accepted risks, each with an owner's decision and reason (for example, browser-built exports).
6. Not checked, with reasons.
7. Recommendations for the buyer's external review (IN-8).

---

## 9. Severity and priority (ISO/IEC 27005; CVSS 4.0 for security)

| Severity | Meaning | Examples | Fix by |
|---|---|---|---|
| **Critical** | Breaks confidentiality, integrity or availability for many users, or misstates an AML result; exploitable now | Token readable by other sites; "Clean" shown without proof; auth off in a production build | Before handover; stop and tell the owner at once |
| **High** | Serious, but needs a condition, or affects one feature | XSS needing a crafted Service value; a privileged action reachable by a viewer in the UI (Service still refuses) | Before handover |
| **Medium** | A real weakness or defect with limited impact | Missing security header; memory leak over hours; export loses a field | Planned, with date |
| **Low** | Minor; hardening or quality | Duplication; a lint warning; slow but working | Backlog |
| **Info** | An observation, no defect | A good practice to note | — |

Security findings carry a CVSS 4.0 vector as well. Integrity findings that could change an analyst's conclusion are never below High.

---

## 10. Tracker

**Baseline commit:** _(fill at P-1)_ **Started:** _ **Reviewers:** _

Statuses: ☐ Not started · ◐ In progress · ✅ Pass · ❌ Fail · ◑ Partial · — N/A · ⊘ Not checked (reason)

| ID | Status | Evidence | Findings | Date |
|---|---|---|---|---|
| P-1 … P-8 | ☐ | | | |
| W-01 | ☐ | | | |
| W-02 | ☐ | | | |
| W-03 | ☐ | | | |
| W-04 | ☐ | | | |
| W-05 | ☐ | | | |
| W-06 | ☐ | | | |
| W-07 | ☐ | | | |
| W-08 | ☐ | | | |
| W-09 | ☐ | | | |
| W-10 | ☐ | | | |
| W-11 | ☐ | | | |
| W-12 | ☐ | | | |
| I-01 | ☐ | | | |
| I-02 | ☐ | | | |
| I-03 | ☐ | | | |
| I-04 | ☐ | | | |
| I-05 | ☐ | | | |
| I-06 | ☐ | | | |
| I-07 | ☐ | | | |
| I-08 | ☐ | | | |
| I-09 | ☐ | | | |
| I-10 | ☐ | | | |
| I-11 | ☐ | | | |
| I-12 | ☐ | | | |
| IN-4 (calibration) | ☐ | | | |
| S-01 | ☐ | | | |
| S-02 | ☐ | | | |
| S-03 | ☐ | | | |
| S-04 | ☐ | | | |
| S-05 | ☐ | | | |
| S-06 | ☐ | | | |
| S-07 | ☐ | | | |
| S-08 | ☐ | | | |
| S-09 | ☐ | | | |
| S-10 | ☐ | | | |
| S-11 | ☐ | | | |
| S-12 | ☐ | | | |
| S-13 | ☐ | | | |
| S-14 | ☐ | | | |
| S-15 | ☐ | | | |
| S-16 | ☐ | | | |
| S-17 | ☐ | | | |
| S-18 | ☐ | | | |
| S-19 | ☐ | | | |
| S-20 | ☐ | | | |
| P-01 | ☐ | | | |
| P-02 | ☐ | | | |
| P-03 | ☐ | | | |
| P-04 | ☐ | | | |
| P-05 | ☐ | | | |
| P-06 | ☐ | | | |
| P-07 | ☐ | | | |
| P-08 | ☐ | | | |
| P-09 | ☐ | | | |
| P-10 | ☐ | | | |
| M-01 | ☐ | | | |
| M-02 | ☐ | | | |
| M-03 | ☐ | | | |
| M-04 | ☐ | | | |
| M-05 | ☐ | | | |
| M-06 | ☐ | | | |
| M-07 | ☐ | | | |
| U-01 | ☐ | | | |
| U-02 | ☐ | | | |
| U-03 | ☐ | | | |
| U-04 | ☐ | | | |
| U-05 | ☐ | | | |
| U-06 | ☐ | | | |
| C-01 | ☐ | | | |
| C-02 | ☐ | | | |
| C-03 | ☐ | | | |
| C-04 | ☐ | | | |
| D-01 | ☐ | | | |
| D-02 | ☐ | | | |
| D-03 | ☐ | | | |
| D-04 | ☐ | | | |
| D-05 | ☐ | | | |

---

## 11. Findings log

One entry per defect. IDs run `F-001`, `F-002`, … in the order found.

```
### F-000 — <one-line statement of the defect>
- Check: <ID>          Severity: <Critical|High|Medium|Low|Info>   CVSS 4.0: <vector, security only>
- Standard: <e.g. ISO/IEC 27002 8.28; CWE-79; ASVS 5.0 V1.x>
- Where: <file:line, screen, or route>
- Evidence: audit/<commit>/<check-id>/<file>
- Reproduce: <steps, demo data only>
- Expected (criterion): <the pass condition>
- Observed: <what happened>
- Impact: <who is affected and how>
- Found by: <reviewer>   Independent of author: <yes/no>
- Decision: <fix | accept risk (owner, reason) | not a defect (reason)>
- Fixed in: <commit>   Re-verified by: <reviewer, date>   Result: <closed | reopened>
```

---

## 12. Expected findings, known before starting

Recorded so they are neither forgotten nor counted as "discovered":
- W-04: no CI pipeline in the repository.
- W-05: commit messages are dates only.
- P-02: the sign-in video is ~30 MB, has no WebM and is not faststart.
- S-15: exports are built in the browser (accepted risk, `post-sale-backlog.md` §1).
- Uncommitted work at the time of writing: the sign-in theming, the video fixes, the switcher colours. P-1 resolves this.
