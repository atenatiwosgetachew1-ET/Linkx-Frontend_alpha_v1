# Post-sale backlog

Work agreed with the owner but left out of the release in hand. Each item says why it waits, what it takes, and what to do first. Keep this file current: move an item out when it is done, add one when something is deferred.

Since 2026-12-27 the list is in two parts (owner: the release keeps growing):
- **Can be done now:** frontend only, small, no Service request and no outside decision. Each one is a separate step, released on its own if wanted.
- **Future:** waits on the Service, the buyer, a real model, the owner, or is too large and risky for the release in hand.

The numbers stay as they were (other documents cite §1 and §8).

---

# Can be done now

*(none at the moment)*

Done 2026-12-27 and moved out: §2 Window tours (`src/workspace/lib/windowTours.js`, manual `welcome#window-tours`) and §4 the screenshot comparison (`npm run manual:compare`, `docs/manual-maintenance.md`).

---

# Future

## 1. Export control by the backend (decided 2026-12-02: after the sale)

**Today.** A report's **Download report** (Evidence Report PDF), the Reports **Download list** and **Copy JSON** are built in the browser from data the backend has already sent. For view-only accounts the app hides those buttons. That is a convenience, not a control: the data is already in the viewer's browser, so a technically skilled viewer could save it by other means. The backend confirmed it cannot refuse these exports, because it does not make them (`service-response-b60-b50-b51-b55-2026-12-02.md`, B-60).

**Why it waits.** Viewers only read reports they are already allowed to see; the hidden buttons stop casual exporting; downloaded reports and the manual carry a CONFIDENTIAL marking. Moving PDF generation to the backend is new code in a sensitive area, too close to the handover.

**When to do it.** If the buyer's security review asks for a hard block on exports, or after handover, whichever comes first.

**What it takes.**
- **Backend:** routes that produce the Evidence Report PDF and the list download (CSV or PDF), behind a privilege of their own (for example `reports:export`), held by analysts, managers and administrators, not by the Viewer role. Same layout and CONFIDENTIAL marking as today's PDFs (`src/features/graph/report/`).
- **Frontend:** **Download report** and **Download list** fetch the backend's file instead of building it; shown only with `reports:export` (hide what cannot be used). **Copy JSON** for view-only accounts stays hidden, or goes behind the same privilege.
- **First step:** write a backend request (next free number in `backend-requests.md`), then align to its answer.

## 3. Manual images replaced from the UI by a superuser

A **Manual images** system library: replace or revert any manual image, stored by the backend, so an administrator can keep screenshots current without a developer. Estimated 4–6 days frontend + 2–3 backend (2026-12-02). Needs a backend request first.

## 5. Co-analyst, stage 2

When the real model arrives: give it the manual sections that match a question (`src/workspace/lib/helpSearch.js`) as context, so it answers about Linkx from the manual. The chapter `manual/chapters/10b-co-analyst.md` and the panel's "Preview / Sample replies only" header change with it.

## 6. Multi-language

The backend is ready (B-51, live 2026-12-02: `preferred_language` on `/auth/me`, `PATCH /api/v1/me`, codes on every refusal). The frontend has English only; the plan and the owner's open decisions are in `multi-language-delivery-plan.md`. **On hold** (owner, 2026-12-27): it waits until the owner raises it.

## 7. Linkx instances working as peers (owner's idea, 2026-12-03)

**The idea, in the owner's words, summarised:** Linkx installations working alongside each other as a group, for resource management. One installation acts as the source and analysis side (with all three Source window paths in use), while others read and explore its findings as observers, so the load is shared among several Linkx installations, like a cluster of peers.

**What exists already** (within one installation): analyses run on the Service's workers, not the analyst's machine; roles decide who acts and who observes (analysts run, managers see everyone's tasks, viewers read reports and evidence and explore graphs read-only); findings are shared through the Service.

**What it would add:** separate installations trusting each other, discovering each other, following each other's runs and sharing findings and load. Mostly Service architecture (federation): trust between installations, data ownership and access across them, which installation answers for a finding.

**Today:** the Configuration ▸ System card **Automate across services** (`automation`), added for this idea, is hidden because nothing acts on it; its saved value is kept. **First step:** a design note with the Service on federation, then a backend request.

## 8. Internal restructuring from the quality audit (owner's decision, 2026-12-03)

Four findings of `quality-audit-plan-2026-12-02.md` §11, put off because none changes what an analyst sees and each is a large rewrite that could break windows that work today. Each needs a browser run-through of every window afterwards.

| Finding | What it is | What the work involves |
|---|---|---|
| F-020 | One 1 MB stylesheet loads up front | Give each lazily loaded window its own stylesheet; keep the shell's and the tokens in the first one |
| F-021 | Window bodies subscribe to the whole workspace state | Measure first; then subscribe each window to its own slice |
| F-022 | Very large components (the Graph window body is about 2,900 lines) | Split by concern into hooks and smaller components, one window at a time, tests kept green at each step |
| F-023 | Features import from each other; shared and services import from features in six places | Move what several features use into `shared`; add a lint rule for the boundary |

---

## Declined (not to be built)

- **Look-alike letters across scripts in domain names** (the Unicode confusables data). Declined by the owner 2026-12-02: only superusers create domains, and the backend already compares names after NFKC and case folding.
