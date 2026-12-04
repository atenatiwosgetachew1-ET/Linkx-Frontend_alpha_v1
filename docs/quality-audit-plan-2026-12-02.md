# Independent quality audit plan: workflow, integrity, security, optimization

**Subject:** the Linkx incubation frontend (the repository root), React 19 + Vite 6, about 370 source modules, 191 test files.
**Written:** 2026-12-02. **Status:** a first static survey was done on 2026-12-03 (§10a, findings F-001 to F-028 in §11); the formal checks, with saved evidence, are still owed.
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
| P-2 | **Scope:** confirm what is in scope. In: `src`, `scripts`, `public`, `manual`, `vite.config.js`, the build output, and the deploy configuration that serves the build. Out: the Service, the production app in the repository root (`src/App.jsx`), the SDK folder. | Scope paragraph in the report |
| P-3 | **Inventory:** modules per feature, routes and API calls to the Service, browser storage keys, socket events, `postMessage` channels, environment variables (`VITE_*`), third-party packages. | `audit/inventory.md` |
| P-4 | **SBOM** (software bill of materials): every package and version, including transitive ones, from `package-lock.json` (CycloneDX or SPDX format). | `audit/sbom.json` |
| P-5 | **Data classification** (27002 5.12): list the data the frontend handles (AML findings, evidence, personal names, tokens, configuration) and give each a class, for example *Confidential*, *Internal* or *Public*. | Table in `audit/inventory.md` |
| P-6 | **Threat model** (27005; STRIDE per trust boundary). Boundaries: browser ↔ Service (HTTP and socket), parent app ↔ Linkx (launch ticket, `postMessage`), user ↔ shared workstation, build ↔ npm registry, deploy server ↔ browser. Record the top threats; they drive the S-phase priorities. | `audit/threat-model.md` |
| P-7 | **Target level** (27034 "level of trust"): the owner states the target, for example "ASVS L2, L3 for session; WCAG 2.2 AA; no High or Critical open at handover". | One line in the report |
| P-8 | **Tools list:** each tool, its version, whether it sends data off the machine, and the owner's approval. | Table in the report |

**Evidence folder:** `audit/<baseline-commit>/`, holding command outputs, screenshots (demo data only) and reviewer notes. It is git-ignored, unless the owner decides to keep it.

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

## 10a. First survey, 2026-12-03 (preliminary; the formal checks above are still owed)

A static survey at commit `8a480321` **plus uncommitted work** (P-1 is therefore not met: the tree was not clean). It does not close any check: no evidence folder was saved, IN-4 (calibration) was not done, and nothing ran in a browser or on the live Service. It tells which checks to expect to fail. Findings are in §11.

**Tools run:** `npx eslint src scripts` (0 errors, 5 warnings); `npx vitest run` once (191 files, 1,614 tests, all passed, 150 s); `grep` over `src` and the `dist/` of 2026-12-01. **Not run:** `npm audit` (sends data off the machine; needs approval), build, coverage, mutation tests, secret scan of the history, any browser measurement.

| Check | Preliminary | Findings / note |
|---|---|---|
| W-04, W-05, W-06 | ❌ | F-025 |
| W-07 | ◑ | `dist/` holds no demo Service, bench or source maps; the mock alert service is in the bundle (F-026); `?demo` on a production build not tried |
| W-08 | ❌ | F-001 |
| W-09 | ◑ | no `.map` files; logs print ids and status codes only |
| W-10 | ❌ | F-011; history not scanned |
| W-11 | ❌ | F-024 |
| I-01 | ◑ | one green run, not three |
| I-04 | ◑ | Tasks and STR verdict reading sound; F-007, F-016 |
| I-05 | ❌ | F-006, F-014, F-015 |
| I-06 | ❌ | F-012 |
| I-07 | ✅ (by reading and its test) | `tableExport.js:10-15` neutralises `= + - @`, tab and CR |
| I-09 | ◑ | workspace copy sound (allow-list, per user, 7 days); F-003 |
| I-10 | ❌ | F-005 |
| I-12 | ◑ | 20 privileged actions sampled, all hidden and disabled; not tried per role in the demo |
| S-04 | ◑ | PKCE, state, launch ticket sound; F-001 |
| S-05 | ❌ | F-008, F-003 |
| S-06 | ❌ | F-004 |
| S-08 | ❌ | F-002 (the only sink found; no `innerHTML`, `eval` or `dangerouslySetInnerHTML` in `src`) |
| S-09 | ✅ (by reading) | one message listener, origin-checked, replies to `event.origin` |
| S-10 | ⊘ | served headers not fetched; F-010 |
| S-11 | ❌ | F-009 (deferral recorded) |
| S-12 | ◑ | internal addresses in the bundle (from `.env`); no keys or tokens |
| S-13 | ✅ (by reading) | |
| S-14 | ❌ | F-003 |
| S-15 | ◑ | F-012, F-013, F-017 |
| S-16 | ◑ | extension, size and count limits; names rendered as text; Service side not verified |
| S-17 | ◑ | no redirect sink; F-026 (`?sso_code`) |
| P-01 | ❌ | F-018 |
| P-02 | ❌ | F-019, F-028 |
| P-04 | ◑ | F-020 |
| M-01 | ✅ | 0 errors, 5 warnings; rule gaps in F-028 |
| M-02, M-05 | ❌ | F-022, F-023 |
| M-07 | ❌ | F-024 |
| All others | ⊘ | not looked at in this survey |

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

### Findings of the first survey (2026-12-03)

**Basis:** commit `8a480321` plus the uncommitted work in the tree; static reading and the tool runs named in §10a. Nothing was tried in a browser or on the live Service. The three judgement reviews (security, integrity, performance and maintainability) were done by fresh-context reviewers given only the code and the criteria (IN-2); the assistant that helped write the code confirmed F-001 to F-004 against the code. Evidence is the `file:line` in each entry; no evidence folder was saved yet. "Recorded" says whether the gap was already a written decision.

**The Service's answer (2026-12-03)** is saved as `service-response-b62-b65-audit-2026-12-03.md`: the evidence for the checks marked [Service] (S-04 ticket, S-06, S-07, S-16), with nineteen findings of its own (X-1 to X-19) that are the Service's to carry and the owner's to decide. What it changes here:
- **F-006 and F-015 are worse than recorded:** the Service does not read `start_date` and `end_date` at all, so the Reports date range only narrows the loaded page; and its `q` searches the whole set but only the stored payload, not the id or the external reference. B-63 is accepted, not built.
- **F-004:** while locked, the Service still answers requests that name no session, jobs, uploads, analyses and sockets. Accepted condition until single sign-on.
- **F-008:** decision changed 2026-12-04 (owner): not negotiable. The frontend half is fixed (memory only); the Service half is B-69.
- **F-009:** corrected: the deployed address answers over TLS 1.3, but with a self-signed certificate that expired on 2026-08-02 (Service X-6, High); the incubation `.env` names a plain-HTTP address.
- **F-010:** confirmed live for the served page: no CSP, no framing rule, no HSTS. Who administers that host is still to be named.
- **F-017:** B-64 accepted, not built.
- **F-007:** the Service confirms `200` answers that carry a failure, and HTML from the proxy: treating an unexpected shape as an error is right.

### F-001 — A build from this folder ships with sign-in bypassed, and nothing warns or refuses
- Check: W-08 (also S-04)   Severity: Critical
- Standard: ISO/IEC 27002 8.5, 8.9, 8.31
- Where: `.env:9` (`VITE_DISABLE_AUTH=true`, file tracked in git); `src/app/config.js:5`; `src/app/App.jsx:107`; `vite.config.js` (no guard); the `dist/` of 2026-12-01 holds `authDisabled:"true"…` and an `http://` Service address
- Expected: a production build warns or refuses with authentication off
- Observed: the flag is honoured in production builds; the visitor becomes the shared auto-login account (`GET /auth/auto-login`)
- Impact: no per-person accountability; the shared account holds `users:manage` and `config:write`. Depends on the Service keeping `/auth/auto-login` open (B-54 SEC2)
- Recorded: auto-login itself is the owner's decision (`service-response-b54-2026-11-29.md`, SEC2: "must not exist in production"). The missing build guard and the tracked default are **not recorded**
- Found by: fresh-context reviewer; confirmed by the assistant   Independent of author: yes (reviewer)
- Decision: **accepted for now (owner, 2026-12-03).** Auto-login is required today: Linkx is shown inside the parent app's iframe and people enter the workspace without a sign-in page; there is no single sign-on yet, so none may be enforced. The build must **not** refuse this setting. To review when single sign-on is paired. Still open, for the owner: whether to name the mode in writing in the release notes so it is a stated decision, not a default

### F-002 — Chart tooltips put record text into HTML unescaped
- Check: S-08   Severity: High
- Standard: ISO/IEC 27002 8.28; CWE-79; ASVS V1
- Where: `src/features/chart/lib/chartOption.js:318` and the same pattern at lines 92, 102, 166, 360, 388; names come from `ChartWindowBody.jsx:174-187`; no `renderMode` is set, so ECharts writes the formatter's string with `innerHTML`
- Observed: a node or edge label such as `<img src=x onerror=…>` would run when an analyst hovers a bar. Read from code; **not reproduced in a browser**
- Impact: script in the analyst's session; it can read the token (F-006); no CSP limits it (F-008)
- Recorded: no. Breaks `working-guide.md` §3 "Security habits"
- Decision: fix
- Fixed in: uncommitted, 2026-12-03 (`chartOption.js`: every name, series name and day or hour label passes through `esc` before it enters a tooltip; `chartOption.test.js`: a name that looks like markup, through every tooltip of nine metrics; the test fails without the fix). Chart tests 132 passed; lint clean.   Re-verified by: _owed_ (someone other than the fixer; not viewed in a browser)   Result: _fixed, not yet re-verified_

### F-003 — Record contents stay in `localStorage` for the whole device and survive sign-out
- Check: S-14 (also S-05, I-09)   Severity: High
- Standard: ISO/IEC 27002 8.3, 8.12; ISO/IEC 27701
- Where: `src/features/graph/lib/pinnedEvidence.js:14-15,52,123-129` (up to 300 items with full attributes); `graphClipboard.js:7,53`; `savedViews.js:18-20`; `analysisPrefs.js:7-8`; not cleared by `WorkspaceFrame.jsx:94-114` nor `AuthContext.jsx:50-57`
- Observed: the next person on the workstation sees the previous analyst's pinned evidence and can paste their clipboard
- Recorded: no. Breaks `working-guide.md` §3 "Storage in the browser"; the comments say only "ported from production"
- Decision: **owner 2026-12-03: not cleared at sign-out.** The Graph window is the analyst's working space, and under auto-login the idle sign-out would wipe pins and the clipboard after a long break. Instead, what an analyst makes travels with the graph: the JSON file now carries pins, hand-style marks, settings and the element filter (done); saved views travel in it too; evidence versions carry the same since the Service's B-66 answer (2026-12-03). The stores stay device-wide in `localStorage`: **accepted until single sign-on**, when they can be kept per person. Recorded for the handover as a known condition, not closed

### F-004 — The idle lock is a screen cover, and a Configuration switch claims it asks for the password
- Check: S-06   Severity: High
- Standard: ISO/IEC 27002 8.5; ASVS V7 (L3 re-authentication)
- Where: `src/auth/SlideToUnlock.jsx:32-39`; `src/app/SessionLifecycle.jsx:89-95,153-155` (workspace stays mounted, not `inert`); `src/main.css:10288-10296`; `ConfigurationPanels.jsx:155-156` ("Ask for the password again to unlock the session"); `manual/chapters/17-configuration.md:99`
- Observed: unlock is a slide with the existing token; no code asks for a password
- Recorded: the lock without a password is the Service's stated position (`service-response-b54-2026-11-29.md:248-249,264`). The switch text, the manual line and the non-inert workspace are **not recorded**
- Decision: **fixed in part 2026-12-03; the rest accepted by the owner until single sign-on**. The switch **Require re-auth after lock** and its manual row are hidden (the stored value is kept); the workspace is `inert` behind the lock screen (`SessionLifecycle.jsx`, `.workspace_lock_scope`); the manual says plainly that the lock asks for no password. A credential on unlock waits for single sign-on (B-62, withdrawn for now). Popups drawn outside the workspace root, if any, are covered by the overlay but not made inert. Checked by tests; not viewed in a browser

### F-005 — No error boundary anywhere
- Check: I-10   Severity: High
- Standard: ISO/IEC 25010 fault tolerance, recoverability
- Where: no `componentDidCatch` / `getDerivedStateFromError` in `src`; `src/main.jsx:31-38`; ten `lazy()` imports
- Observed: one render error or a lazy chunk that fails to load blanks the whole app; drafts are lost and nothing is said
- Recorded: no
- Decision: fix (owner agreed the wording, 2026-12-03)
- Fixed in: uncommitted, 2026-12-03 (`shared/components/ErrorBoundary.jsx`; each window body wrapped in `WorkspaceWindowBody.jsx`; the app wrapped in `main.jsx`; the log carries the error's name only; `ErrorBoundary.test.jsx`; manual chapters `02-windows.md` and `02-workspace.md`, Troubleshooting). Not viewed in a browser.   Re-verified by: _owed_   Result: _fixed, not yet re-verified_

### F-006 — Reports sort and search work on the loaded 50 only, and the screen does not say so
- Check: I-05   Severity: High (could change an analyst's conclusion, §9)
- Where: `src/features/reports/lib/reportModel.js:300,312,323-336`; `ReportsWindowBody.jsx:713-714` ("No reports found")
- Observed: **Highest fraud score** ranks the loaded page; a search for a record on page 2 reads "No reports found"; an unknown score sorts as 0
- Recorded: partly (`manual/chapters/12-reports-and-evidence.md:35` says search narrows the loaded page); the sort scope is not
- Decision: fix, with the Service (B-63, live 2026-12-03)
- Fixed in: uncommitted, 2026-12-03 (`reportModel.js` sends `sort`, `order` and `q`; `ReportsWindowBody.jsx` no longer filters or sorts a report list itself; tests; manual chapter 12). The alert service's list (Alert reports with alerts on) is still narrowed in the browser: it is held whole, up to the 50 of F-014. Not run on the live Service.   Re-verified by: _owed_   Result: _fixed, not yet re-verified_

### F-007 — A malformed HTTP 200 answer reads as "nothing there" or "saved"
- Check: I-04   Severity: High (a zero the Service did not prove)
- Where: `src/services/apiClient.js:33-41`; `ReportsWindowBody.jsx:340-341`; `tasksApi.js:17,58`; `alertService.js:45`; `VigilancePanel.jsx:200`
- Observed: a proxy's HTML page or a changed shape gives an empty list, "No flagged reports", or "Saved as evidence" without an evidence record
- Recorded: no (the 2026-11-24 audit's B4 fix does not cover these reads)
- Decision: **fixed 2026-12-03** (the Service agreed in its answer to C-10). `src/services/listAnswer.js` (`readListAnswer`) refuses a 200 whose `data` is not a list or whose `count` is not a whole number; used by the Reports list, the task list, the STR alert list and the xVigilance window check. Save as evidence says "saved" only for an evidence record with an id. The screens show their existing "could not load" states. Checked by tests; not provoked against the live proxy

### F-008 — The bearer token is in `localStorage`; signing out in one tab leaves the others signed in
- Check: S-05   Severity: Medium
- Where: `src/auth/AuthContext.jsx:19,148,313-317`
- Recorded: mentioned in `working-guide.md` §3, never decided
- Decision: **in two halves (owner, 2026-12-03).** Tabs: closed as observed. On the owner's live run-through, signing out or in on one tab brought the other tabs of the same browser with it; another browser stayed separate. The owner chose this aligned behaviour as the one to keep. It was observed, not traced in the code: the tabs share the stored token and the Service session, so the Service ending the session is the likely cause. No sign-out signal was built. Token in `localStorage`: **not negotiable (owner, 2026-12-04), done on both sides.** Frontend fixed 2026-12-04: the token is kept in memory only and handed between tabs, and what was stored is erased. The Service's part, a refresh cookie the page cannot read, was asked as B-69 and went live 2026-12-04. Released in v1.1.0, with the two-tab fault fixed in v1.1.1. **Closed 2026-12-04:** the owner confirmed in the parent app that the sign-in survives reloads, tabs follow each other's sign-in and sign-out, and nothing signs out unexpectedly.

### F-009 — Plain HTTP for the Service, the socket and the allowed origins
- Check: S-11   Severity: Medium
- Where: `.env:5-8`; `src/shared/socket/createSocket.js:11-19`
- Recorded: **yes**, deferred to deployment (`service-response-b54-2026-11-29.md`, SEC7)
- Decision: fix (owner, 2026-12-03: the handed-over build uses the HTTPS address)
- Fixed in: uncommitted, 2026-12-03 (`.env.production` sets `VITE_API_URL` to the HTTPS address for production builds only; the dev server still reads `.env`). A scratch build was checked: it carries the HTTPS address, and auto-login stays on. **Still open, not the frontend's:** that host's certificate is self-signed and expired on 2026-08-02 (Service X-6); the allowed parent origins in `.env` are plain-HTTP addresses and may not match the parent's HTTPS address (owner to confirm)   Result: _fixed in part_

### F-010 — No Content-Security-Policy or framing policy; no server configuration in the folder
- Check: S-10   Severity: Medium
- Where: `index.html`; no nginx or header files under the repository root
- Recorded: known, not decided (`multi-language-delivery-plan.md:81,633`; `service-response-b53-2026-11-27.md:45`)
- Decision: **accepted by the owner 2026-12-03** as the parent and serving host's to set, not the frontend's. Condition kept: the parent app must stay allowed to frame Linkx.

### F-011 — `.env` is tracked in git with internal addresses and the auth-off default
- Check: W-10   Severity: Medium
- Where: `.env` (no passwords, keys or tokens in it); `.gitignore` has no `.env` entry. The history was not scanned for secrets
- Recorded: no
- Decision: **fixed 2026-12-03** (owner's word): `.env` removed from git's index (the file stays on disk), `.env` and `.env.*` ignored except `.env.example`; README and release procedure say a fresh checkout copies the example. The addresses remain in git history; no secret was ever in it.

### F-012 — Reports "Download list" PDF has no CONFIDENTIAL marking and misstates the rows
- Check: I-06 (also S-15)   Severity: Medium
- Where: `src/features/reports/lib/reportsPdf.js:10,50-115` (`:67` prints "1 to 50 of N" for a filtered list; scores printed differently from the screen; no Score band column)
- Recorded: no; `post-sale-backlog.md` §1 says downloads carry the marking
- Decision: **fixed 2026-12-03** (owner: "look professional and use the dedicated popup window and document template"). **Download list** opens the Table window's print popup (`TablePrintDialog.jsx`, reused) and the PDF is made by the NBE table frame (`tablePdf.js`): logo header, CONFIDENTIAL footer and watermark, page numbers, export record. The header prints the window's own `pageSummary` line and the filters in use; rows print `scoreLabel`, the score band, and the screen's date; the leading-entities summary is kept as a section. Checked by tests and by reading a sample PDF made from invented records; not viewed in a browser

### F-013 — Other exports carry no marking, and no data export carries a user stamp
- Check: S-15   Severity: Medium
- Where: table CSV/TSV (`TableWindowBody.jsx:239-242`); graph JSON (`graphFile.js:41-63`); task and stream logs (`TasksWindowBody.jsx:459`, `StreamStep.jsx:33`); Copy JSON (`ReportsWindowBody.jsx:586-597`); xVigilance PDF (`VigilancePanel.jsx:28-76`). The only "Prepared for" stamp is on the manual
- Recorded: partly (a CSV banner line was declined for the run remark, `tableExport.js:22-24`; B-25 is Later)
- Decision: **fixed in part 2026-12-03** — the xVigilance summary PDF now uses the print popup and the NBE table frame (marking, watermark, page numbers; `settings/lib/vigilanceSummary.js`), as the Reports list does (owner's word). It is not sent to the export record (B-64 has no kind for it; owner agreed earlier). Table CSV, the graph file and the task and stream logs now carry `_CONFIDENTIAL` in their file name (`shared/exportMarking.js`; owner 2026-12-03: no banner line inside a CSV). Not marked: text copied to the clipboard (Copy JSON, copied rows), which has no name or page. No export carries a user stamp: under auto-login every visitor is the same account, so a stamp would name no one; the Service's export record (B-64) is the trace

### F-014 — Tasks and STR alerts are cut at 50 without saying so; dashboard counts use the cut lists
- Check: I-05   Severity: Medium
- Where: `src/services/tasksApi.js:11,17`; `TasksWindowBody.jsx:864-865`; `alertService.js:44`; `SystemDashboard.jsx:342,359`
- Recorded: only the chart's cap is (B-50)
- Decision: **fixed 2026-12-03**. The Service's `count` is kept for the task list and the STR alert list (`services/cutList.js`). When it is more than the rows loaded: the Tasks window says "Showing the latest 50 of N tasks.", the Alert reports footer says the same for alerts, and the dashboard's task and alert cards say "Counted from the latest 50 of N". The lists still load 50 (paging them is not part of this fix). Checked by tests; not viewed in a browser

### F-015 — Report dates are read two ways, and filters are sent without a zone
- Check: I-05   Severity: Medium
- Where: `reportModel.js:226,304-305,333-334,338-343,364-368`; `VigilancePanel.jsx:22-26,196-198`
- Observed: if the Service reads zoneless dates as UTC, a filter set in Addis Ababa is 3 hours off. Needs the Service's word (B-63)
- Recorded: no (same in production)
- Decision: fix in part, with the Service (B-63)
- Fixed in: uncommitted, 2026-12-03: report filters, and the xVigilance check of a run's window (`VigilancePanel.jsx`), are sent as UTC with `Z`, and the Service now applies them and answers every time with `+00:00`. **Still open:** `reportModel.js:226` reads a `created_at` without a zone as local time (the Service now always sends an offset, so this no longer bites); no date on screen names its zone   Result: _fixed in part_

### F-016 — The dashboard's "Suspicious results" disagrees with the Tasks window
- Check: I-04   Severity: Medium
- Where: `src/workspace/lib/dashboardModel.js:33` against `src/features/tasks/lib/taskFlags.js:240`
- Decision: **fixed 2026-12-03**. `countTasks` counts with `taskFlagVerdict` (the Service's verdict and flags), as the Tasks window does. Not covered: a verdict the Tasks window reads only from a run's log lines (quick runs), which the dashboard does not hold. Checked by tests

### F-017 — Exports built in the browser leave no audit record
- Check: S-15   Severity: Medium
- Recorded: **yes** as a known limitation (`post-sale-backlog.md` §1, B-60); the missing audit event is not named there
- Decision: fix in part, with the Service (B-64, live 2026-12-03; owner's word the same day)
- Fixed in: uncommitted, 2026-12-03 (`services/exportAudit.js` and its calls at every agreed export; the record's id printed on report, list and table PDFs; `exportAudit.test.js`; manual chapter 21). **Still as before:** the exports are built in the browser, so the record is a trail of honest use, not a control (`post-sale-backlog.md` §1); under auto-login every record names the shared account. Not run on the live Service.   Result: _fixed in part, not yet re-verified_

### F-018 — The entry chunk is 641 kB gzip (limit proposed: 500 kB); Cytoscape, the manual text and the theme categories load before first paint
- Check: P-01   Severity: Medium
- Where: `dist/assets/index-DYwY0rVg.js` (build of 2026-12-01, two days older than the source); chain `alertRuntime.js:26` → `offscreenSnapshot.js` → `cytoscapeInstance.js:1`; `workspace/lib/helpChapters.js:6` (eager glob); `themeCategories.js`
- Decision: **fixed in part 2026-12-03**: the entry chunk is **409 kB gzip** (was 663 kB at this build; under the 500 kB proposed). Cytoscape (144 kB) loads with the first graph or snapshot (`graph/lib/snapshotOptions.js` holds the option names; the alert runtime imports the drawing on demand); the manual (93 kB) loads when Help is first opened or the co-analyst is first asked (`FooterDocumentPopup.jsx`, `WorkspaceAssistantTab.jsx`). Not done: the theme categories. Measured from `npm run build`; first paint not timed in a browser

### F-019 — The sign-in video is 29.9 MB, not faststart, `preload="auto"`, and the WebM it names does not exist
- Check: P-02   Severity: Medium   Recorded: **yes** (§12)
- Where: `public/site_videos/background.mp4`; `src/auth/LoginPage.jsx:15,152`. Shown only with background animations on (off by default)
- Decision: **left 2026-12-03**. Shown only with background animations on (off by default). A smaller, faststart file needs re-encoding the owner's video; no tool for it on this machine. The missing WebM is deliberate (`LoginPage.jsx:13-14`: offered when there is one)

### F-020 — One 1.0 MB stylesheet loads up front; lazy windows carry no CSS of their own
- Check: P-04   Severity: Medium   Recorded: partly (P-04; hardening plan 6.7)
- Where: `src/app/App.jsx:3-24`; `src/main.css` 13,242 lines; up to 9.5% of class names unreferenced (text match, an upper bound)
- Decision: **deferred by the owner 2026-12-03** to `post-sale-backlog.md` §8: internal restructuring, no change an analyst sees, high risk of breaking what works

### F-021 — Window bodies subscribe to the whole workspace state
- Check: P-08   Severity: Medium (not measured)
- Where: `src/workspace/state/WorkspaceContext.jsx:136-139`; thirteen consumers, among them `GraphWindowBody.jsx:208`
- Decision: **deferred by the owner 2026-12-03** to `post-sale-backlog.md` §8: internal restructuring, no change an analyst sees, high risk of breaking what works

### F-022 — Very large components
- Check: M-02   Severity: Medium
- Where: `GraphWindowBody.jsx` 2,910 lines (one function of about 2,700); `SourceWindowBody.jsx` 2,005; `UsersPanel.jsx` 1,422; `WorkspaceFrame.jsx` 1,094; ten more over 800
- Recorded: the Source split only (`frontend-hardening-plan.md:105`)
- Decision: **deferred by the owner 2026-12-03** to `post-sale-backlog.md` §8: internal restructuring, no change an analyst sees, high risk of breaking what works

### F-023 — Feature boundaries are porous; shared and services import from features in six places
- Check: M-05   Severity: Medium
- Where: 180 imports into another feature's `lib/` or `components/`; `shared/runSettings.js:10`, `shared/domains/domainRegistry.js:9`, `shared/session/SessionProvider.jsx:10`, `shared/brand/partners.js:6`, `services/configurationApi.js:9`, `services/sourceApi.js:5`; about 30 `apiFetch(` calls outside `src/services`
- Decision: **deferred by the owner 2026-12-03** to `post-sale-backlog.md` §8: internal restructuring, no change an analyst sees, high risk of breaking what works

### F-024 — No release, rollback or deploy procedure for incubation; README and BASELINE are stale
- Check: W-11, M-07   Severity: Medium
- Where: `README.md` ("Phase 1 … structural placeholders"); `BASELINE.md`; no `.env.example`, `engines` or `.nvmrc`; the root deploy scripts never name the repository root
- Decision: **fixed in part 2026-12-03**: `README.md` rewritten for the app as it is; `BASELINE.md` marked historical (removed 2026-12-04 in the fresh start; in git history); `.env.example`, `.nvmrc` and `engines` (Node 22) added; `docs/release-procedure.md` written as a draft (build, release, check, going back). **Closed 2026-12-04:** Linkx is served at `/linkx/`, releases go through `scripts/release.sh <version>` (check, version, tag, push, build, switch, rollback), and v1.0.0, v1.1.0 and v1.1.1 were released that way

### F-025 — No automatic gate, no review step, date-only commit messages
- Check: W-04, W-05, W-06   Severity: Medium   Recorded: **yes** (§12) for W-04 and W-05
- Decision: **fixed in part 2026-12-03**: `npm run check` runs lint, all tests, the theme check and a build in one command, named in the release procedure as the gate. **Mostly closed 2026-12-04:** a GitHub Actions check runs on every push, green since its first run; releases are versioned, tagged and carry a changelog. Still open: no second reviewer (the owner works alone), and some commits are date-only

### F-026 — Minor security hardening (Low, one entry)
- A crafted `?sso_code` link signs the user out (`AuthContext.jsx:88-92,206-211,250-251`)
- Images and previews load URLs taken from record data, which tells the URL's owner the record is being viewed (`GraphNodeProfile.jsx:80`; `graphAnnotations.js:209-212`)
- Theme import applies any property and value (`ThemeContext.jsx:79-92,113-118`; `index.html:23-26`)
- A Service-supplied pattern runs as a regex on typed input (`configuration/lib/domainProfile.js:72-78`)
- The API client would send the token to an absolute URL (`apiClient.js:17-20,76`; no caller does today)
- Dev and preview servers listen on all interfaces, and the proxy drops `Origin` (`package.json`; `vite.config.js:47,60-64`)
- The mock alert service is in the production bundle, reachable only by a build flag (`useParentAlerts.js:6`)
- Decision: **left as recorded by the owner 2026-12-03**: the `?sso_code` link, pictures loaded from record data and the open theme import stay as they are, because each fix could break what works today (no single sign-on yet; pictures and theme files in use). The other points are development-only or have no caller

### F-027 — Minor integrity items (Low, one entry)
- A JSON string payload and imported graph files lose digits in ids of 16 or more digits (`reportModel.js:85`; `graphFile.js:94,116`)
- One failed poll fails the job; an unknown status is polled to the time-out (`services/jobs.js:95-116`)
- xVigilance prints a missing figure as 0 or INACTIVE (`VigilancePanel.jsx:46-47,279`)
- The export guard test checks the run-settings remark only, by regex, and holds a stale entry (`shared/runSettings.guard.test.jsx:82`)
- `handleSave` checks `config:write` only where the screen needs both privileges (`ConfigurationWindowBody.jsx:306`; the Service enforces); the Table **Export** menu is disabled, not hidden, for viewers (`TableWindowBody.jsx:466`)
- Decision: **fixed in part 2026-12-03**. Fixed: long ids keep their digits in a JSON payload and an imported graph file (`shared/parseJsonExact.js`; needs a browser that gives the reviver its source text, otherwise as before); a poll that does not get through is asked again up to 3 times in a row before the job fails (`services/jobs.js`); xVigilance prints a missing total as "not reported" (summary) or – (panel); the Table **Export** menu is hidden for a view-only account. Left as recorded: an unknown job status is polled to the time-out (it may be a new waiting state); a missing engine status still shows as inactive; the export guard test; `handleSave`'s single check (the Service enforces)

### F-028 — Minor performance and maintainability items (Low, one entry)
- A 4.2 MB unused PNG and a 2.5 MB logo in `public/site_images`; fonts as TTF only
- Abort listeners pile up in poll loops (`graphApi.js:135`; `sourceApi.js:640`); one blob URL never revoked (`TableWindowBody.jsx:286`)
- Two timers ignore tab visibility (`useServerTasks.js:30`; `TasksWindowBody.jsx:898`); socket backoff left to defaults (`createSocket.js:11-14`)
- Repeated download and PDF-loader code (7 and 6 places); 19 unused exports; `@vitejs/plugin-basic-ssl` unused; a dev-only package in `dependencies`; no `engines`
- ESLint has no security, accessibility or boundary rules; 54 `exhaustive-deps` disables
- Decision: **fixed in part 2026-12-03**. Fixed: abort listeners removed when a poll wait ends (`graphApi.js`, `sourceApi.js`); the two task timers rest while the tab is hidden; `@vitejs/plugin-basic-ssl` removed; `graphology-layout-forceatlas2` (benchmark page only) moved to development packages; `engines` added (F-024). The unused 4.2 MB `Linkx square (1024x1024).png` removed with the owner's word (nothing referred to it). Left as recorded: the 2.5 MB INSA logo (in use on the sign-in page and the manual's cover; a smaller file would need the owner), TTF-only fonts, the print tab's blob URL (revoking it would break the open PDF), socket backoff defaults, repeated download code, unused exports, lint rule sets

---

### Checks run with the owner's approval, 2026-12-03 (S-01, W-10)

**S-01. Dependency audit** (`npm audit`; sends the package list to the npm registry).

| | Critical | High | Moderate | Total |
|---|---|---|---|---|
| Before | 3 | 11 | 2 | 16 |
| After `npm audit fix` (no breaking change) | 2 | 3 | 1 | 6 |

- Updated within the declared ranges: vite 6.4.6, vitest 3.2.7, playwright 1.65.2, socket.io-client 4.8.4 and the packages under them. `npm run check` passes afterwards (201 files, 1,659 tests; build).
- **The 6 that remain:**
  - `vitest`, `@vitest/mocker`, `tinypool` (2 critical, 1 moderate): the test runner. They concern a machine running the tests with the test server reachable, not the built app. The fix is vitest 5, a major version: not done.
  - `ws` under `engine.io-client` under `socket.io-client` (3 high): `ws` is the Node side of the socket library. Checked: it is not in the built files (the browser's own WebSocket is used). The registry's proposed fix is a downgrade to 4.2.0, which is not a fix: not done.
- Result: **no known vulnerability in what is shipped**, as far as this audit shows. The test tools carry known ones until vitest is moved to version 5.

**W-10. Secrets** (local only: pattern search over the tracked files and over the folder's git history; no dedicated scanner was available).

- No token, private key or password found in the tracked files or the history (JWT, cloud key, private key, GitHub token and bearer patterns: 0 matches).
- `.env` **is tracked in git**. It holds addresses only (the Service, the parent app) and the auto-login switch; no credential. `.env.production` is not tracked. The addresses are internal ones, so the repository shows the network's layout to whoever can read it.
- Not covered: a dedicated scanner's wider rule set; anything outside the repository root.

## 12. Expected findings, known before starting

Recorded so they are neither forgotten nor counted as "discovered":
- W-04: no CI pipeline in the repository.
- W-05: commit messages are dates only.
- P-02: the sign-in video is ~30 MB, has no WebM and is not faststart.
- S-15: exports are built in the browser (accepted risk, `post-sale-backlog.md` §1).
- Uncommitted work at the time of writing: the sign-in theming, the video fixes, the switcher colours. P-1 resolves this.

### F-029 — The CDR copy shares Linkx's origin (found 2026-12-04)
- Check: S-10   Severity: Low
- Where: `https://172.27.23.21/linkxCDR2026/` (the earlier app's CDR build) is served from the same origin as `/linkx/`
- Recorded: no
- Impact: a script running in a CDR page, through a fault in that older code, is "same origin" for the browser. It could ask the Linkx tabs' sign-in channel for the in-memory token (`src/auth/tokenShare.js`). The refresh cookie is `HttpOnly` and stays out of reach.
- Decision: open, the owner's. Serving the CDR copy from another port or host name closes it; so does retiring it.

