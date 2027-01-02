# Helm.Tools — Progress

**Last updated:** 2026-12-27
**Working branch:** build/integration
**Historical integration head after PR #13:** f3d3b4002504def965a594a84a6484e7e172f275
**PR #13 merge commit:** f3d3b4002504def965a594a84a6484e7e172f275
**Current feature-code head for PR #35:** 841ab57ac87e735fa02d3a78a97d9d2c24f0525d
**Documentation-only PR head verified:** cad49238c0eb5f52a90dc5186809cf6ccb04175e
**Current follow-up PR:** [#35 — Unified Speed / Time / Distance calculator](https://github.com/alfredpanakkal/Helm.Tools/pull/35) — open, unmerged
**PR #13 verified code head:** efeba209011a4e26f582cc6a763f68928794fcf9
**Final release PR:** [#30 — Helm.Tools ETA calculator polish and integration release](https://github.com/alfredpanakkal/Helm.Tools/pull/30) — merged 2026-12-26
**PR #30 merge commit:** 7173784a6ce08ea268c46dc48d9607936417164e
**Step A PR:** [#12 — Corrective fixes](https://github.com/alfredpanakkal/Helm.Tools/pull/12)
**Review follow-up PR:** [#13 — CPA critical-target prioritization](https://github.com/alfredpanakkal/Helm.Tools/pull/13)

## 2026-12-27 — Display-name amendment

Owner requested the existing Speed calculator be renamed **Speed - Time - Distance**. The authoritative plan amendment records this display-name requirement; the internal `data-tool-id="speed"`, `showCalculator('speed')`, calculation functions, stored/pinned identity and calculator state remain unchanged.

- Updated homepage card title.
- Updated homepage overflow-menu accessible labels.
- Updated calculator screen heading.
- Added a regression test in `tests/speed-modes-ui.test.mjs` asserting the visible and accessible labels.
- Commits: `514ab8f` (UI label), `958555c` (regression test), `841ab57` (PLAN amendment).
- Push CI run [#52061570500](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52061570500): static repository checks passed, including regression tests. Browser job is still running; no browser pass is claimed yet.
- PR CI run [#52061574112](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52061574112): static repository checks passed; browser job has not yet been reported.
- Current branch head: `841ab57ac87e735fa02d3a78a97d9d2c24f0525d`. PR #35 remains open and unmerged.

## Current status — Unified Speed / Time / Distance follow-up

| Phase | Status | Current evidence / remaining gate |
|---|---|---|
| 0. Repository baseline | Done | `main` at `d05eff9`; `build/integration` remains based on main (0 commits behind); implementation head `28279e9`; PR #35 reused. |
| 1. Behaviour specification and regression tests | Done | Test-first behaviour coverage exists; full Node regression suite passes. |
| 2. Three-mode interface | Done | Local and deployed-preview Playwright suites both pass on exact PR head. |
| 3. Calculation modes | Done | Speed, Time and Distance formulas, zero rules, minute rounding and legacy 10.15-knot baseline pass. |
| 4. State and validation | Done | Input retention, stale-result clearing, valid recovery, zero cases and mode-aware sharing tested. |
| 5. Responsive and theme verification | Done | Six widths and two themes tested locally and against the deployed preview; keyboard/focus/touch-size assertions pass. |
| 6. Whole-codebase review and documentation | Partial | Author-context whole-codebase/security review and documentation are complete; independent fresh-context review is requested but has not yet responded. |

**Implementation-head verification:** GitHub Actions PR run [#52060112553](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52060112553) passed all jobs:
- Static repository checks and Node regression suite: **125 passed, 0 failed**.
- Local Playwright browser suite: **21 passed, 0 failed**.
- Deployed Cloudflare preview Playwright suite: **21 passed, 0 failed**.
- Preview URL resolution, HTTP readiness and screenshot artifact upload: passed.
- Push run [#52060106829](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52060106829) also passed 125 Node tests and 21 local browser tests.

**Latest documentation-head verification:** PR run [#52060615944](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52060615944) passed all jobs on head `cad4923`: 125 Node tests, 21 local Playwright tests and 21 deployed-preview Playwright tests; preview resolution/readiness and screenshot artifact upload passed. The commits after the feature-code head changed documentation only.

**TDD evidence for R-026:** regression test failed against the old workflow in run [#52060096915](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52060096915); after correcting the newline handling, the 125-test suite and browser checks passed.

**Current PR:** [#35](https://github.com/alfredpanakkal/Helm.Tools/pull/35) is open, not draft, and unmerged. Current head: `28279e916d3fdfd83ec8b9ad366c6e024a09809b`. No production settings or deployment were changed.

**Remaining gate:** independent fresh-context review (R-003/R-018). A `@copilot review` request was posted on PR #35 (comment ID `8112462599`); no response is recorded yet. No subagent or separate-session reviewer is available in this execution environment. The PR must remain open until this review gate is satisfied.

**Historical QA gap:** R-020 records missing physical-device verification for earlier merged calculator phases. The current unified Speed follow-up plan's Phase 5 is covered by the six-width/two-theme Playwright matrix and keyboard/focus/touch-size tests; no physical phone is attached here. Do not claim physical-device testing. Owner manual device QA remains advisable.

**Production verification:** R-019 is a post-merge check and has not been run. Rollback baseline captured read-only from Cloudflare for production Worker `helm-tools`: 100% deployment ID `a5e44b5b-58b8-47b9-8f78-faad621b6b7e`, version 15 ID `eb3f7da5-5b28-4624-ad6e-604963977fb6` (created 2026-12-26T19:39:36Z). Production logs/live flows remain unverified; no production change was made.

**Tooling limitations:** this execution environment has no mounted repository checkout, so local dependency installation and direct local CLI execution were unavailable. CI installed its pinned browser dependency and ran the suites. The static HTML repository has no configured lint, TypeScript-check or production-build scripts; CI's static repository checks passed.

## Historical baseline — prior Helm.Tools release

The following status table records the earlier ETA calculator release work before the unified Speed / Time / Distance follow-up. It is retained as history and is superseded by the current status table above.

| Phase | Status |
|---|---|
| 0. Baseline and plan reconciliation | Done |
| 1. ETA baseline capture and regression tests | Done |
| 2. Input validation and state handling | Done |
| 3. Mobile compact layout | Done |
| 4. Results presentation and accessibility | Done |
| 5. Cross-viewport and theme verification | Done |
| 6. Release readiness and documentation | Partial |

## Verified test evidence

Final release PR **#14** run **#51419933577** completed successfully on integration code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`:
- Static/regression tests: **65 passed, 0 failed**.
- Browser regression tests: **5 passed, 0 failed**.
- Browser tests served the checked-out revision locally; they did not navigate to the Cloudflare Preview URL.
- Responsive coverage: seven calculator screens × four viewport widths (360/390/768/1440px) × two themes.
- CPA coverage includes second-observation TCPA, midnight rollover, reversed-time rejection, independent target validation, DANGER-over-WARNING prioritisation, deterministic ties, zero-range acceptance and negative-range rejection.
- ETA coverage includes the 200-row boundary and suppression of partial output.

Final PR run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51419933577

The merged integration commit `f3d3b4002504def965a594a84a6484e7e172f275` also passed 65 regression tests and 5 browser tests:
https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51419348526

The test-first zero-range regression failed as expected before the fix (63 passed, 1 failed):
https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51418413633

Cloudflare Workers Builds deployment record for PR #14's integration code head:
- Commit: `577353806116a1b1448c4a5ccb31f99fcfecb9c7`.
- Preview URL: https://49ac8116-helm-tools.alfredpanakkal.workers.dev/
- Deployment: `49ac8116-df6f-4aca-b732-0a47f51a5c50`.
- Cloudflare bot reported deployment status: `Deployed`; deployment metadata simultaneously reported `Preview URL unavailable`. Direct URL has not been manually verified in a browser.

The PR #13 phase preview also succeeded; its URLs and build are recorded in the earlier evidence. No production deployment has been performed.
## Cloudflare Worker Preview configuration — fixed

The build failure was caused by the absence of a Wrangler configuration containing the required previews block. Fixed in the PR branches and merged into build/integration:
- Added wrangler.jsonc with name helm-tools, static assets from the repository root, and an empty previews block.
- Added .assetsignore to allowlist only index.html, favicon.svg, share.svg and _headers.
- Pinned Wrangler 4.177.0 as a development-only dependency; Playwright remains pinned at 1.66.1.
- Verified Cloudflare builds now deploy branch-specific Worker Previews successfully. Preview deployments are isolated from production traffic.
- No Cloudflare account build settings, production Worker, route, custom domain, DNS or secrets were changed.

## Step A implementation

Owner-approved thresholds:
- CPA/TCPA maximum observation gap: 60 minutes after midnight rollover.
- ETA maximum generated rows: 200.

Four corrective commits:
1. CPA/TCPA rejects a post-rollover gap over 60 minutes.
2. ETA preflights the existing speed-stepping rule and rejects row 201 before rendering.
3. Buttons use a 49px CSS minimum to keep the rendered box at or above 48px despite fractional-pixel rounding.
4. The apparent-wind row stacks at <=380px and the Starboard/Port selector receives 112px.

No calculation formulas were changed. The exactly-200 ETA fixture was corrected after CI showed the earlier fixture generated 201 rows under the existing maxSpeed + 0.001 loop tolerance; the calculation loop itself was not changed.

## Preview Worker

- Name: helm-tools-preview-step-a
- Version: eadbddf9-f103-4b10-836d-6760057a0a18
- URL: https://eadbddf9-helm-tools-preview-step-a.alfredpanakkal.workers.dev/
- Pinned application source: 653a87295a3c58863859ca7db191aeb1b10d26fb
- No custom domain, DNS record, production route or production Worker setting was changed.
- The temporary proxy overrides the restrictive raw.githubusercontent.com CSP with a preview-specific policy and sets X-Robots-Tag: noindex, nofollow.
- Remove this Worker after owner device checks and release verification.

## Cloudflare Preview deployment

Cloudflare Workers Builds reported the final PR #14 integration code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7` as `Deployed`. Its deployment metadata reported `Preview URL unavailable`; a direct workers.dev URL was listed but not manually verified:
https://49ac8116-helm-tools.alfredpanakkal.workers.dev/

Deployment ID: `49ac8116-df6f-4aca-b732-0a47f51a5c50`. Cloudflare reported `Deployed`. The CI browser suite separately tested the exact checked-out revision through a local HTTP server. No Cloudflare account build settings, production Worker, route, custom domain, DNS or secrets were changed.

## Remaining release gates

1. Keep final PR #14 open; do not merge it yet.
2. Obtain an independent fresh-context code/security review from a reviewer who did not author the changes. The @copilot request on PR #14 (comment 8006052290) has not received a response; this assistant's review is not independent. No dedicated `/code-review` or `/security-review` tool is available in this session.
3. Owner tests on a real phone: HHMM numeric keypad, signed/decimal timezone entry, Clear, Undo and Share; iPhone Safari if available.
4. Review the complete PR #14, fix all Critical/Major findings and add regression tests; repeat verification.
5. Confirm the production rollback baseline before release: deployment `aee4573a-958a-4457-9ea5-133a40d5e156`, Worker version `91ff71af-e4e0-4b05-897e-10b337878058` (last observed 2026-12-17 06:53:03 UTC). Recheck immediately before any release.
6. Only after independent review and device gates pass, merge PR #14, verify production deployment/logs and exercise the main live user flows.
7. Remove the temporary preview Worker after verification.

**Release stop:** Do not merge PR #14 to main or deploy while independent review and real-device gates remain open. Production has not been changed.

Documentation whitespace is checked by the PR CI workflow.


## 2026-12-24 release-gate recheck

- PR #14 remains open and unmerged; latest GitHub API state: mergeable, clean. Current head at recheck: `047a66c44ce11c2da5cedb78edaba4406da41dbd`.
- PR-triggered run #51420388434 completed successfully: 65 regression tests and 5 browser tests passed. This was a docs-only head update relative to the previously verified application code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`.
- Cloudflare's PR bot reported the preview deployment as Deployed but also reported `Preview URL unavailable`. A direct workers.dev URL was listed; it has not been manually validated in a browser. Do not describe this as a manually verified preview.
- Re-read the production Worker deployment list through the Cloudflare API. The current 100% production deployment remains `aee4573a-958a-4457-9ea5-133a40d5e156`, Worker version `91ff71af-e4e0-4b05-897e-10b337878058`, created `2026-12-17T06:53:03Z`. Production is unchanged at this recheck.
- The @copilot issue comment (8006052290) still has no review response. A GitHub API reviewer request using the `copilot` login did not add a requested reviewer; `requested_reviewers` remains empty. No independent review has been completed.
- No browser extension context or attached Android/ADB device is available. Real-device verification remains unperformed.
- **Decision:** keep PR #14 open. Do not merge or deploy. Remaining stop conditions are independent fresh-context review and owner real-device testing.


### CI confirmation for the 2026-12-24 documentation recheck

The documentation-only follow-up commit `bf7479960149799f43002895620d8438ebba72eb` passed both triggers:
- PR run #51421537559: 65 regression tests passed; 5 browser tests passed.
- Push run #51421523364: 65 regression tests passed; 5 browser tests passed.
- Both runs used the current integration application source, unchanged from verified code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`.
- The PR remains unmerged. Independent review and owner real-device verification remain outstanding.


## Helm ETA mobile compact view — 2026-12-24

**Implementation branch:** `phase/9-eta-mobile-compact`
**Base:** `build/integration` at `28f452621caa7a425d32e9ae47e4374cffe9d8ca`
**Plan:** `ETA_MOBILE_COMPACT_PLAN.md`

| Phase | Status | Notes |
|---|---|---|
| 0. Baseline inspection | Done | Read README, PLAN.md, PROGRESS.md and the current ETA markup, CSS and calculation function. No AGENTS.md or CLAUDE.md exists. Existing app is static `index.html`; no application build, lint or TypeScript scripts are configured. Integration baseline: 65 regression tests and 5 Playwright tests passed on the recorded PR #14 head. |
| 1. Compact input layout | Done | Reordered voyage fields into a two-column grid, current date/time full-width, timezone pair and speed min/max pair; interval full-width. Existing input IDs and handlers retained. |
| 2. Compact results | Done | Scoped ETA table restores a visible shared header and compact three-column rows on mobile. Existing row generation and formatting retained. |
| 3. Collapsible sections | Done | Native Voyage details and Speed settings sections; both expanded by default. No state is moved or recreated. |
| 4. Header/navigation | Done | Minor mobile header and bottom-navigation vertical padding reduction; existing fixed positioning and safe-area handling retained. |
| 5. Responsive QA | Done (CI) | Playwright checked all seven calculator screens at 360, 390, 412, 430, 768 and 1440px in Light and Bridge Dark. ETA-specific checks confirmed the table header/row layout, no horizontal overflow and collapse/reopen input retention. |
| 6. Regression | Done (CI) | 69 regression tests and 7 Playwright tests passed. `calculateETA()` was compared with the base source and is byte-for-byte identical (4,419 characters). Existing ETA date, timezone and 200-row tests remain passing. |
| 7. Documentation | Done | Added `ETA_MOBILE_COMPACT_PLAN.md`; updated this progress record. Before/after screenshots at 412×915 in Light and Bridge Dark were captured and uploaded as the `eta-mobile-before-after` CI artifact. |

### Baseline and constraints

- Source baseline: `index.html` at `28f452621caa7a425d32e9ae47e4374cffe9d8ca`.
- Calculation function `calculateETA()`, timezone helpers, input event listeners, current-time initialisation and shared state/persistence were not targeted for modification.
- Existing ETA result rows continue to use the same date string, UTC offset, rounded duration and 200-row preflight cap.
- The success percentages in the supplied plan are targets only; no measured before/after height claim is made.
- Existing PR #14 remains open and unmerged pending its independent review and owner real-device gates. This UI work is isolated on a new phase branch and must not be deployed to production.


### Final verification — 2026-12-24

- Final tested head: `8223dcbbca14bcee85f66c93e711e1dba6ce2ef9`.
- CI run: [#51532368182](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51532368182) — **69 regression tests passed; 7 Playwright tests passed**.
- Viewport matrix: 360×800, 390×844, 412×915, 430×932, 768×1024 and 1440×900, in Light and Bridge Dark. Existing all-calculator browser test covers the six widths; ETA-specific test exercises the six widths and both themes.
- Screenshot artifact: `eta-mobile-before-after`, containing before/after 412×915 screenshots for Light and Bridge Dark. Available from the CI run's Artifacts section.
- Direct source comparison: `calculateETA()` is byte-for-byte unchanged from the base commit (4,419 characters). Calculation, timezone, date formatting and state/persistence code were not changed.
- Browser tests caught a 46px ETA refresh button on the first run. The button was corrected to 48px and the final full run passed.
- No application build, lint or TypeScript commands exist in this static single-file project; no such checks are claimed.
- No actual Samsung S23 Ultra hardware session was available. CI viewport emulation passed; touch feel and native date/time picker behaviour still require owner device confirmation.
- The 35–45% input and 40–50% result height reductions remain design targets, not measured claims.
- PR [#15 — Compact ETA calculator mobile layout](https://github.com/alfredpanakkal/Helm.Tools/pull/15) remains open against `build/integration`. No merge or production deployment has occurred.
- Existing release PR #14 remains open and unmerged pending its separate independent review and owner real-device release gates.


## Waypoint ETA mobile compact layout — 2026-12-24

**Implementation branch:** `phase/11-waypoint-eta-mobile-compact`
**Plan:** [WAYPOINT_ETA_MOBILE_COMPACT_PLAN.md](WAYPOINT_ETA_MOBILE_COMPACT_PLAN.md)

| Phase | Status | Notes |
|---|---|---|
| 0. Baseline inspection | Done | Reused the compact ETA conventions from PR #15; inspected Waypoint ETA markup, generated route legs, result rendering and existing calculations. |
| 1. Voyage inputs | Done | Added collapsible Voyage details, compact two-column layout, full-width date/time and paired timezone inputs. Added the shared 24H/12H preference control. |
| 2. Route legs | Done | Compact scoped leg cards, paired distance/speed fields, reduced input spacing and compact name/header row. |
| 3. Results | Done | Compact mobile result cards with two-column fields, full-width ETA and a distinct total row. |
| 4. Regression coverage | Done (written) | Added static layout tests and a Playwright test for responsive width, collapse/restore, time-format synchronisation and output formatting. |
| 5. CI verification | Pending | Latest branch changes require a fresh CI run. |
| 6. Review / merge | Pending | No merge or production deployment performed. |

**Calculation invariant:** No intended changes to waypoint distance/speed validation, UTC offset conversion, leg accumulation, steaming-duration rounding or total-distance calculations. The only calculation-function change is the displayed hour string and AM/PM suffix.


## 2026-12-24 takeover baseline recheck

- **Working branch:** `build/integration`
- **Baseline commit after sync:** `9587be207231afd9d5258285947fda5c6109fb7e`
- **Sync:** Fast-forwarded `build/integration` from `fec4ded400f82740343e12b0839187152a0a4168` to the existing `main` head. GitHub compare then reported identical refs (0 ahead / 0 behind). No force push or history rewrite.

### Step 0 repository inspection

- Read `PLAN.md`, `README.md`, `BASELINE.md`, `PROGRESS.md`, and `REVIEW_FINDINGS.md`.
- `AGENTS.md` and `CLAUDE.md` are absent at the repository root (GitHub Contents API returned 404 for both).
- The app remains a single static `index.html` with seven browser-side calculators. No backend, account, database or runtime dependency.
- `package.json` contains development-only Playwright 1.66.1 and Wrangler 4.177.0. The app has no package scripts, application build, lint or TypeScript configuration.
- All discovered phase branches remain in GitHub history. `build/integration` already existed and was reused.
- GitHub PR search returned PRs #1–#18; all are closed and merged. There are no open PRs.
- The approved `PLAN.md` phases 1–5 and Step A are recorded complete in prior PR/CI evidence. Phase 6 remains partial because real-device input and native picker checks have not been performed.
- The separate compact ETA / Waypoint ETA work in PRs #15–#18 is also merged into the current main commit. PR #15 recorded 69 regression tests and 7 Playwright tests passing; PR #14 recorded 65 regression tests and 5 browser tests passing.

### Fresh baseline execution

- Attempted a full public Git clone to run the project commands locally. It failed before checkout because this execution environment could not resolve `github.com` (DNS/network unavailable).
- Therefore dependency installation and fresh local test/lint/type-check/build commands were **not run** in this session.
- Current-main GitHub Actions push run #51579356968 completed successfully for Static repository checks. Its Browser regression checks job was skipped on the push event by the current workflow condition.
- The latest recorded browser evidence remains the PR-triggered CI evidence above; this session did not rerun Playwright locally or in a browser.
- No app build, lint or type-check command is configured for this static app. Do not report these as passing.

### Release state discovered during takeover

- PR #14 was merged into `main` at 2026-12-24T11:52:49Z as merge commit `9587be207231afd9d5258285947fda5c6109fb7e`, despite its body and the earlier progress records stating that independent review and owner real-device checks were still required.
- PR #14 has no submitted reviews and no review threads. The independent fresh-context review is still **not evidenced**.
- Cloudflare now reports a 100% production deployment created at 2026-12-24T11:54:22Z: deployment `a3ec6bd7-aa93-4a94-ae4a-46ee3ec07c69`, Worker version `b25279eb-6962-4afa-b488-e18e0a9b5c13`. This is newer than the previously recorded rollback baseline. The deployment appeared after the PR merge; no deployment action was issued in this session.
- Cloudflare version metadata did not expose a source commit SHA. The live site could not be opened through the available browser/web context, so deployed UI flows and runtime logs remain unverified.
- No production settings, routes, domains, secrets or Worker configuration were changed in this session.

### Phase status at takeover

| Phase / gate | Status | Evidence / limitation |
|---|---|---|
| 0. Baseline and CI | Partial | Repository/docs/branches/PRs inspected and CI history checked. Fresh local clone and command execution blocked by DNS. |
| 1. CPA/TCPA validation | Done | Merged PR #6 and follow-up PR #13; regression and browser evidence recorded in this file and REVIEW_FINDINGS.md. |
| 2. Time zones | Done | Merged PR #7; quarter-hour and zero-offset tests recorded. |
| 3. ETA / Waypoint validation | Done | Merged PR #8; validation, stale-result suppression and row cap covered by regression evidence. |
| 4. Other calculator validation | Done | Merged PR #9; tests recorded. |
| 5. Clear/Delete | Done | Merged PR #10; confirmation, reset, Undo and regression coverage recorded. |
| 6. Mobile usability | Partial | Merged PR #11 and follow-up PRs #15–#18; CI viewport tests passed. Physical Android/iOS keypad, touch feel and native picker checks remain unperformed. |
| Step A corrective fixes | Done | Merged PR #12; 60-minute CPA observation gap, 200-row ETA cap and narrow-screen/touch fixes covered by regression/browser CI. |
| Whole-codebase independent review | Open | No independent reviewer response or submitted PR review exists. |
| Final integration PR | Merged | PR #14 merged at 11:52:49Z; do not create a duplicate no-diff release PR. |
| Production verification | Partial | Cloudflare deployment exists at 100%; no live browser flow or runtime-log verification available in this session. |

### Plan authority ruling — 2026-12-24

- The owner has explicitly made repository `PLAN.md` the sole source of truth. It is internally consistent and therefore does not trigger the plan-contradiction stop condition.
- Earlier conversation-only Taste Skill / visual redesign requests are outside `PLAN.md` and are not part of this execution. No redesign is to be performed.
- `README.md`'s instruction to use the shared Helmology visual language is consistent with the plan.
- The earlier takeover note saying implementation was paused pending a choice of plan authority is superseded and should not be treated as a current blocker.
- Continue the approved plan: the implementation phases are already merged; complete the remaining review, real-device, preview and production verification gates, fixing any findings found.


## Phase 5 follow-up — preserve ETA display preference on Clear (2026-12-24)

- **PR:** [#19 — Preserve ETA time-format preference when clearing](https://github.com/alfredpanakkal/Helm.Tools/pull/19)
- **Branch:** `phase/12-clear-preserve-time-format`
- **Base:** `build/integration`

### Steps and verification

1. Reproduce the bug in the existing `clearAll()` implementation. The old selector included the hidden `etaTimeFormat` field, so clearing the ETA screen reset the stored 12H/24H UI selection while the visible toggle remained selected.
2. Add a regression test first in `tests/clear-delete.test.mjs`.
3. Change only the Clear selector in `index.html` to exclude `[type="hidden"]`; editable fields still clear and the active calculator still recalculates.
4. Extend CI to run the existing Playwright suite against the actual Cloudflare branch preview, in addition to the local checked-out source. This uses the existing pinned Playwright dependency; no dependency was added.

### Evidence

- Red reproduction against the pre-fix production function: hidden value changed from `12h` to empty; editable input cleared and recalculation ran.
- Green reproduction against the updated production function: hidden value remains `12h`; editable input clears; recalculation runs.
- PR CI run #51619665532: static regression **76 passed, 0 failed**; local Playwright **10 passed, 0 failed**; deployed Cloudflare-preview Playwright **10 passed, 0 failed**. All workflow jobs succeeded.
- Cloudflare preview build completed successfully. The final CI run resolved and tested the unique preview URL `https://54db4d42-helm-tools.alfredpanakkal.workers.dev`.
- CI resolves the latest unique Cloudflare preview URL from the Cloudflare bot's PR status comment, waits for the deployed HTML and expected fix, then runs the 10-test Playwright suite against the live preview. The initial branch-alias URL attempt and an initial regex assertion both failed; the workflow now uses the unique deployment URL and a fixed-string source assertion.
- The direct preview could not be opened from this execution environment: browser extension context unavailable, web open returned inaccessible, and direct container request failed with DNS resolution error. The CI runner is being used to perform the live-preview browser checks instead.
- PR #19 had no review submissions or review threads. It was merged into `build/integration` as merge commit `cbf6f42949ea951e224d9a1f71015630b97b2497`. Cloudflare Preview build and deployed-preview browser checks passed; no production Worker was modified.
- This follow-up does not alter any calculation formula, date/time conversion, local-storage key or saved calculator data.

### Current plan completion matrix

| Plan item | Status | Current evidence / remaining gate |
|---|---|---|
| Phase 0 — Baseline and CI | Done | Repository/docs/history/branches/PRs inspected; CI runs and baseline evidence recorded. Local clone/install was blocked by DNS, but GitHub Actions installed pinned tooling and ran the full regression/browser suites. No app build/lint/type-check scripts are configured. |
| Phase 1 — CPA/TCPA validation | Done | PR #6 and #13 merged; regression and browser CI recorded. |
| Phase 2 — Time zones | Done | PR #7 merged; quarter-hour and zero-offset tests recorded. |
| Phase 3 — ETA and Waypoint validation | Done | PR #8 merged; date, route, rounding and row-cap tests recorded. |
| Phase 4 — Other calculator validation | Done | PR #9 merged; regression tests recorded. |
| Phase 5 — Clear/Delete | Done | PR #10 and corrective PR #19 merged into `build/integration`; 76 regression, 10 local browser and 10 deployed-preview browser tests passed. |
| Phase 6 — Mobile usability | Partial | PR #11 and #15–#18 merged; viewport CI passes. Physical Android/iOS keypad and native picker checks still require a real device. |
| Amendment 1 — Step A | Done | PR #12 merged; 60-minute CPA interval and 200-row ETA cap covered by tests. |
| Independent whole-codebase review | Partial | Author-context read-only review completed; no independent reviewer/subagent or `/code-review` / `/security-review` command available. |
| Production deployment and browser verification | Partial | Production deployment ID/version recorded and unchanged. No `helm-tools` telemetry dataset is available in the last 24h; direct live production browser access remains unavailable. |


### Phase 5 follow-up merge — 2026-12-24

- PR [#19](https://github.com/alfredpanakkal/Helm.Tools/pull/19) merged into `build/integration` using a merge commit.
- Merge commit: `cbf6f42949ea951e224d9a1f71015630b97b2497`.
- PR head: `ff04007c4da87b5beb78fe7dc41aacd3eb29ce25`.
- Final CI: [run #51619665532](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51619665532) — 76 static/regression tests passed; 10 Playwright tests passed against the checked-out revision; 10 Playwright tests passed against the deployed Cloudflare preview. Static and browser jobs succeeded.
- Cloudflare preview URL resolved by CI: `https://54db4d42-helm-tools.alfredpanakkal.workers.dev`. The remote browser suite exercised all seven calculators at the six configured widths (360, 390, 412, 430, 768, 1440) in Light and Bridge Dark, plus the Clear/12H regression.
- The production deployment remained unchanged: deployment `a3ec6bd7-aa93-4a94-ae4a-46ee3ec07c69`, version `b25279eb-6962-4afa-b488-e18e0a9b5c13`.
- Integration contains all merged phase changes and is ahead of main with no commits behind; the final PR comparison is the authoritative ahead count. Final PR [#20](https://github.com/alfredpanakkal/Helm.Tools/pull/20) is open from `build/integration` to `main`; do not merge it until independent review and owner device checks are complete.

### Remaining release gates

1. Independent fresh-context whole-codebase code/security review. The available tools in this session do not include a separate reviewer, subagent, `/code-review` or `/security-review` command. Author-context review is documented in REVIEW_FINDINGS.md and is not a substitute.
2. Owner real-device verification on Android: HHMM numeric keypad, signed/decimal timezone entry, Clear, Undo and Share. iPhone Safari if available.
3. Production browser verification for ETA, Waypoint ETA and CPA/TCPA. The current production Worker version and deployment ID are recorded above; Cloudflare telemetry has no `helm-tools` dataset entries in the last 24 hours, so no zero-error claim is made.
4. After all release verification, remove the temporary Cloudflare preview deployment as specified by PLAN.md. It is intentionally retained until verification is complete.


### Final integration PR — 2026-12-24

- Opened [PR #20 — Final Helm.Tools integration review](https://github.com/alfredpanakkal/Helm.Tools/pull/20).
- Base: `main` at `9587be207231afd9d5258285947fda5c6109fb7e`.
- Head: `build/integration` at `124a1084df17df338a7fbc6af2c72dfaaf2d8f86` at PR creation.
- The PR includes all approved plan work and the PR #19 Clear-state correction. It remains open and unmerged.
- Merge is blocked by R-018 independent review, R-020 real-device checks and R-019 production browser/log verification. Do not bypass these gates.


## 2026-12-24 autonomous takeover — Step 0 and Phase 0 CI correction

**Authority:** `PLAN.md` remains the single source of truth. It is internally consistent. `CLAUDE.md` and `AGENTS.md` are absent at the repository root.

### Repository and branch baseline

- Repository: `alfredpanakkal/Helm.Tools`.
- Default branch: `main`.
- `main`: `9587be207231afd9d5258285947fda5c6109fb7e`.
- `build/integration`: `38f7be3cbacc404ebee5fb4d4fd94422a4b15e94`; GitHub compare reports 22 commits ahead, 0 behind.
- PR #14 was merged into `main` at `9587be2` before its independent-review and physical-device gates were completed. It is not reopened or reverted; see R-018.
- PR #20 remains open from `build/integration` to `main`; it is the current final integration PR, not a duplicate of already-merged PR #14.
- PR #21 is the current Phase 0 CI corrective PR, targeting `build/integration`.
- The existing integration branch was reused. No force push, history rewrite, production merge or production deployment was performed.
- The app remains a single static `index.html` with seven calculators. `package.json` pins development-only Playwright 1.66.1 and Wrangler 4.177.0. No runtime dependencies.
- No application lint, TypeScript/type-check or production-build scripts are configured.

### Fresh environment baseline

- The current execution container is not a repository checkout (`pwd` returned `/`; `git status` returned “not a git repository”). A fresh local dependency install and local test run therefore could not be performed from this container.
- The existing GitHub Actions runner installed pinned Playwright tooling and ran the full repository checks remotely.
- Latest pre-fix integration push run [#51620545047](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51620545047): static tests passed; browser job failed at “Serve integration baseline for ETA screenshot comparison” because `BASE_SHA` was empty.
- Exact root cause: the workflow populated `BASE_SHA` only from `github.event.pull_request.base.sha`, which is absent on push and manual workflow-dispatch events.
- PR #20 run [#51620552305](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51620552305) passed 76 regression tests and 10 browser tests. This was a PR event; the deployed-preview-specific steps are scoped to the Phase 12 branch and were skipped for PR #20.

### Phase 0 corrective PR #21 — CI baseline resolution

- PR: [#21 — Resolve browser baseline for push CI runs](https://github.com/alfredpanakkal/Helm.Tools/pull/21).
- Branch: `phase/13-ci-push-baseline-fix`.
- Base: `build/integration` at `38f7be3cbacc404ebee5fb4d4fd94422a4b15e94`.
- Test-first commit: `90ef213ab094558bc5cfedbc676b04df2a33a449`.
- Red run [#51625363571](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51625363571): both new workflow regression tests failed for the expected reasons — missing `github.event.before` and missing all-zero SHA fallback.
- Fix commit: `51666f01d557786836ca5f065fb07245424c29f4`.
- Workflow now resolves the baseline from PR base SHA, push `github.event.before`, or repository default branch for manual runs; an all-zero initial-push SHA falls back to the default branch.
- Green PR CI run [#51625484916](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51625484916): **78 regression tests passed, 0 failed; 10 Playwright tests passed, 0 failed; static checks and patch whitespace check passed.**
- Cloudflare branch Preview for commit `51666f0` was reported **Deployed**: deployment `fea37169-9651-4ff1-b1ea-590fa223c2e5`, URL https://fea37169-helm-tools.alfredpanakkal.workers.dev/.
- The available browser/web context could not open the Preview URL; deployment status is confirmed, but direct manual browser verification is not claimed.
- No app source, calculator formula, persisted data format, Wrangler production setting, route, domain, secret or production deployment was changed.
- PR #21 remains open pending merge into integration and a push-triggered CI run to prove the repaired push-event path end-to-end.

### Current plan completion matrix at this takeover

| Plan item | Status | Evidence / remaining work |
|---|---|---|
| Phase 0 — Baseline and CI | Done | Repository/docs/branches/PRs inspected. GitHub Actions installed pinned dependencies and passed 78 regression + 10 Playwright tests on PR and push events after PR #21. No lint/type-check/production-build scripts are configured; this runtime is not a local checkout. |
| Phase 1 — CPA/TCPA | Done | Merged PRs #6 and #13; regression evidence recorded. |
| Phase 2 — Time zones | Done | Merged PR #7; quarter-hour and zero-offset tests. |
| Phase 3 — ETA and Waypoint validation | Done | Merged PR #8; date, route, rounding and row-cap tests. |
| Phase 4 — Other calculators | Done | Merged PR #9; range and boundary tests. |
| Phase 5 — Clear/Delete | Done | Merged PR #10 and corrective PR #19 into integration; hidden 12H/24H preference regression covered. |
| Phase 6 — Mobile usability | Partial | CI viewport matrix passes; physical Android/iOS input and native picker checks remain outstanding. |
| Amendment 1 — Step A | Done | Merged PR #12; 60-minute CPA observation interval and 200-row ETA cap covered. |
| Independent whole-codebase review | Open | Author-context self-review exists; independent fresh-context review has not yet arrived. Request posted on PR #20. |
| Production browser and log verification | Partial | Current 100% deployment recorded below; direct browser access unavailable and telemetry has no `helm-tools` script values in the last 24 hours. |
| Final release PR | Open | PR #20 open and unmerged; do not merge until review, device and production gates are satisfied. |

### Production read-only recheck

- Cloudflare reports 100% production traffic on deployment `a3ec6bd7-aa93-4a94-ae4a-46ee3ec07c69`, Worker version `b25279eb-6962-4afa-b488-e18e0a9b5c13`, created `2026-12-24T11:54:22.704838Z`.
- The previous deployment is `aee4573a-958a-4457-9ea5-133a40d5e156`, version `91ff71af-e4e0-4b05-897e-10b337878058`.
- The Worker version metadata does not expose a source commit SHA.
- Cloudflare telemetry key discovery works, but the last-24-hour `$workers.scriptName` values include `helm-ports` and `helm-navwarning`, not `helm-tools`. Filtered `helm-tools` outcome/error queries returned no matching rows. This is missing service telemetry evidence, not proof of zero errors.
- The production page and Preview URL both failed to open through the available web/browser context. No live interactive production flows have been verified.
- No production settings, routes, domains, secrets, observability configuration or Worker deployments were changed.


## 2026-12-24 Phase 0 CI correction merged and verified

- PR [#21](https://github.com/alfredpanakkal/Helm.Tools/pull/21) merged into `build/integration` using a merge commit: `ba83badf68b1891075996509a5f81bd79fcf838a`.
- PR #21's implementation commit: `51666f01d557786836ca5f065fb07245424c29f4`; docs/finding updates are included in the merge.
- The original failing push event is fixed and now verified on the actual integration push:
  - Push CI [#51626437416](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626437416): 78 regression tests passed, 10 Playwright tests passed; all jobs succeeded.
  - The push browser job completed “Serve integration baseline for ETA screenshot comparison”, confirming `github.event.before` was used successfully.
  - Final PR #20 CI [#51626445640](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626445640): 78 regression tests passed, 10 Playwright tests passed; all jobs succeeded.
- Cloudflare preview for current integration head `ba83bad` was reported **Deployed**: https://3da411fa-helm-tools.alfredpanakkal.workers.dev/.
- PR #20 remains the only open PR, from `build/integration` to `main`. It remains unmerged pending R-018, R-019 and R-020.
- At PR #21 merge, `build/integration` was 28 commits ahead of `main`, 0 behind. After the two subsequent progress/review documentation commits, the latest checked compare is 30 ahead, 0 behind. `main` remains `9587be207231afd9d5258285947fda5c6109fb7e`.
- R-022 is fixed and verified on both PR and push events. Phase 0 is now Done.
- Phase 6 remains Partial because physical Android/iOS checks are unavailable. Production browser/log verification and independent review remain open.
- No production Worker, route, domain, secret, hosting or environment setting was changed. Production remains deployment `a3ec6bd7-aa93-4a94-ae4a-46ee3ec07c69`, version `b25279eb-6962-4afa-b488-e18e0a9b5c13`.


### Latest documentation-head CI verification

- Latest checked integration head before this note: `78bb0b071b9aae00891a425f3679478d2ed74cfb`.
- Push run [#51626801577](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626801577): 78 regression tests and 10 Playwright tests passed.
- Final PR #20 run [#51626810922](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626810922): 78 regression tests and 10 Playwright tests passed.
- These follow-up commits changed only `PROGRESS.md` and `REVIEW_FINDINGS.md`; application source remained unchanged.
- The integration preview for application-equivalent commit `e505849` was reported Deployed at https://f7ad7221-helm-tools.alfredpanakkal.workers.dev/. Direct browser access remains unavailable.


## 2026-12-24 — Pinned tools homepage refinement

**Implementation branch:** `feat/pinned-tools-homepage`
**Pull request:** [#24 — Pinned tools and compact homepage catalogue](https://github.com/alfredpanakkal/Helm.Tools/pull/24)
**Base:** `main` at `16b2fe9202ba3b83125802773834642c43060dbf`

| Work item | Status | Evidence / remaining work |
|---|---|---|
| Baseline inspection | Done | Confirmed static single-file `index.html`, seven existing calculators, existing Helm Almanac logo sizing and system-aware Light / Bridge Dark theme. |
| Compact category catalogue | Implemented | Passage: ETA, Waypoint ETA, Speed, Interpolation. Watch and anchor: Anchorage, Wind, CPA / TCPA. |
| Pinned tools section | Implemented | Hidden when empty; pinned entries are copies, while all seven original category entries remain in place. |
| Three-dot options | Implemented | Pin to top / Unpin from top on every original and pinned entry. |
| Persistence | Implemented | Stable tool IDs in `helm-tools-pinned`; malformed/unknown IDs filtered, duplicates removed, insertion order retained, storage events synchronise tabs. |
| Accessibility | Implemented | Native menu buttons, labels, expanded state, keyboard activation, Escape dismissal and focus restoration. |
| Static regression tests | Added | `tests/pinned-tools.test.mjs`. |
| Browser regression tests | Added | `browser-tests/pinned-tools.test.mjs`; covers pin/unpin, reload persistence, source catalogue retention, pinned navigation and keyboard dismissal. |
| Existing calculations and theme | Preserved | No calculation functions or theme/logo implementation intentionally changed. |
| Production configuration | Untouched | No Worker, domain, route, secret, hosting or production setting changed. |
| CI / browser verification | Done | GitHub Actions run [#237](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51638146576): 85 Node tests passed, 12 Playwright tests passed, static app/docs checks passed, and `git diff --check` passed. |
| Final diff review | Done | Five changed files only: homepage, two regression tests, plan and progress log. All seven calculator function blocks are unchanged from `main`; no package, backend, Worker or production configuration changes. |

**Cloudflare preview:** [Open preview](https://ab85fb80-helm-tools.alfredpanakkal.workers.dev) — deployed for the homepage implementation commit.\n\n**Release:** PR [#24](https://github.com/alfredpanakkal/Helm.Tools/pull/24) was squash-merged into `main` as `a821771ef4cf94b3fcf5c7027532c6aa1d84bd21` after both CI jobs passed. The preview is isolated; production Worker configuration was not changed by this PR.


## 2026-12-25 — Tabler calculator icon refresh

- **PR:** [#28 — Upgrade calculator badges to Tabler icons](https://github.com/alfredpanakkal/Helm.Tools/pull/28).
- **Status:** Merged to `main`.
- **Merge commit:** `82a4493acd516dbce197366c5fb7788e9e27443c`.
- **Implementation commit:** `cab4011c1e1f966827caf3232c9eae2c16149680`.
- **Files changed by implementation:** `index.html` only.
- **Icon mapping:** ETA `clock-hour-4`; Waypoint ETA `route-2`; Speed `gauge`; Interpolation `chart-dots`; Anchorage `anchor`; Wind `wind`; CPA/TCPA `radar-2`.
- **Visual contract:** 22 × 22 px icon, 1.75 stroke, currentColor; existing 40 × 40 px badge preserved. Theme-aware colors inherit from the existing badge CSS.
- **Implementation choice:** inline SVG, not `@tabler/icons-react`; this repository remains a static HTML/Vanilla JavaScript application with no runtime package installation.
- **CI:** [run #51752083363](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51752083363) completed successfully. Static repository checks, browser regression checks and the Cloudflare Workers preview build all passed.
- **Production impact:** application source change is limited to homepage icon markup and icon CSS. No formulas, calculator behaviour, storage, Worker configuration, domains, routes or secrets were changed by the feature PR.
- **License:** Tabler Icons MIT notice is included in `THIRD_PARTY_NOTICES.md`.
- **Documentation follow-up:** `AGENTS.md`, `CLAUDE.md` and `DESIGN.md` added to document repository-specific engineering and visual conventions.


## Header action icon refinement

- **Status:** Implemented on the documentation follow-up branch for verification.
- **About:** Replaced the visible header text with an inline info-circle icon; retained an accessible name and title.
- **Theme:** Removed the visible theme text and changed the control to a sun/moon icon-only toggle. Moon indicates switching to dark; sun indicates switching to light.
- **Interaction/accessibility:** Preserved the existing system-theme detection, saved preference, theme switching, 44 × 44 px touch targets and accessible labels.
- **Scope:** Header markup, related icon sizing and theme icon rendering only; calculator logic and About screen theme choices remain unchanged.


### Header icon alignment refinement

- **Status:** Applied on the documentation follow-up branch for CI verification.
- Both About and theme controls now use explicit two-axis grid centering inside fixed 44 × 44 px square buttons.
- SVGs are fixed 22 × 22 px non-shrinking blocks; the theme icon wrapper is also explicitly centered. Button line-height and padding are normalized to prevent baseline or inherited-style offsets.
- Standardized the button corner radius to 8 px. No interaction, theme state or calculator logic changed.

## 2026-12-26 — GitHub API branch synchronization

- **Synchronization method:** GitHub Git database API; no local checkout was required.
- **Pre-sync refs:** `main` at `545d2aca60b0110197fee1d9eaf2621ba3f88503`; `build/integration` at `ea2a0d3aa0570a5e1922bda8025c9f6cd1feb22d`.
- **Divergence:** 11 integration-only commits and 35 main-only commits; common ancestor `16b2fe9202ba3b83125802773834642c43060dbf`.
- **PR #26:** closed without merging; it attempted the reverse direction (main into integration) and GitHub marked it unmergeable. No open PR existed at the start of this synchronization.
- **Merge policy:** preserve both histories using a two-parent merge commit, with latest main as the base tree. Retain the integration-only ETA polish specification and implementation plan; combine the integration agent/Claude guidance and ETA workstream into the latest main documentation. Main application source, including the merged icon/header refinements, remains intact.
- **Verification baseline:** main push CI run [#51754572087](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51754572087) passed; integration push CI run [#51662969080](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51662969080) passed on their respective earlier heads. A new CI run is required for the synchronization merge commit.
- **Execution limitation:** no local checkout is used. Dependency installation and local Node/Playwright commands have not been run in this environment; CI will provide the fresh executable verification. No lint, type-check, or production-build scripts are configured for this static app.
- **Production boundary:** no Worker settings, routes, domains, secrets, or production deployment were changed.


### Phase 0 — synchronization verification completed

- Two-parent merge commit `bbf78df5d68186a868aff5f1406eea02d8611df4` preserves the previous `build/integration` and latest `main` histories.
- Draft PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) is open from `build/integration` to `main`; GitHub reports it mergeable.
- Fresh push CI [#51950451644](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51950451644) completed successfully: static repository checks and the full Playwright browser regression job both passed.
- Cloudflare Workers Builds reported the branch preview as deployed for the synchronization commit. Preview URL reported by Cloudflare: https://55923ff7-helm-tools.alfredpanakkal.workers.dev/. The workflow does not automatically execute its Playwright suite against this preview for the current branch name; deployed-preview browser verification remains outstanding.
- Phase 0 is complete. No local checkout, local dependency installation, or local test command was used or claimed.


### Phase 1 — ETA by Speed Interval input craft

- **RED evidence:** Test-first commit `27228f93bce29a8278809452752bc860f0e70e8f` added `tests/eta-polish.test.mjs`. CI run [#51950695206](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51950695206) failed at the regression-test step as expected; the browser job was skipped because the static suite failed. The intended missing refinements were compact unit tokens, consistent top-aligned field grids, and explicit input keyboard-focus styling.
- **Implementation:** Updated only ETA screen labels and ETA-scoped CSS in `index.html`. Existing IDs, event handlers, values, formulas, state, persistence, and non-ETA screens are unchanged.
- **Current status:** Implementation pushed; focused/full CI and preview verification pending.


### Phase 1 — ETA by Speed Interval input craft completed

- Implementation commit: 9522eca0efb2d918bb627ce313eb83e071869f46.
- Push CI [#51950787693](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51950787693) passed the full Node regression suite and Playwright browser regression suite. PR CI [#51950792121](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51950792121) also passed.
- Phase 1 is complete. Calculation output, existing input IDs, event handlers, state, and preferences remain unchanged.

### Phase 2 — Waypoint ETA dynamic-leg craft

- RED test commit adds source assertions for compact NM/KTS tokens, a fixed-control/flexible-name grid, and narrow viewport behaviour.
- Verification: focused source assertions and the browser flow at 360px and 390px will run in CI; the test-only push is expected to fail before implementation.
- Current status: test-first commit pending implementation.


### Phase 2 — Waypoint ETA dynamic-leg craft

- **RED evidence:** Test-first commit a5e3fa1f8fd6d5d19c2314c82c142e44b0b5db99 added source-level assertions and a Playwright long-name viewport test. Push CI [#51951079382](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951079382) failed at the regression-test step as expected; the browser job was skipped.
- **Implementation:** Updated only the dynamic waypoint row template and Waypoint ETA-scoped CSS. Existing IDs, input handlers, waypoint ordering, remove/undo behaviour, calculation function, and ten-waypoint limit remain unchanged.
- **Current status:** Implementation pushed; focused/full CI and preview verification pending.


### Phase 2 — Waypoint ETA dynamic-leg craft completed

- Implementation commit: a8c0577f53da75464581f369bc9b9568284a6090.
- Push CI [#51951149821](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951149821) and PR CI [#51951156151](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951156151) passed the full Node and Playwright suites, including the new 360px/390px long-name test.
- Phase 2 is complete. Dynamic row inputs retain their existing IDs and handlers; waypoint calculation and remove/undo logic are unchanged.

### Phase 3 — Results presentation quality

- RED test commit adds source and browser assertions for meaningful empty states, accessible live update feedback, ETA-first visual hierarchy, and result refresh after input changes.
- The browser test covers both ETA calculators and verifies invalid input clears stale results.
- Current status: test-first commit pending implementation.


### Phase 3 — Results presentation quality

- **RED evidence:** Test-first commit 94e32dbbd0b540bd7c110a263adc4a793c87450a added source and browser assertions for empty states, accessible update status, primary ETA hierarchy, and live refresh. Push CI [#51951448453](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951448453) failed at the regression-test step as expected; the browser job was skipped.
- **Implementation:** Adds concise result headings, calm empty states, live update status, and clearer primary ETA emphasis to both ETA calculators. Calculation functions only toggle presentation state and update status text; formulas, rounding, row order, timestamps, and timezone calculations are unchanged.
- **Current status:** Implementation pushed; focused/full CI and preview verification pending.


### Phase 3 — test assertion correction

- Implementation CI [#51951598788](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951598788) failed in the Node regression step. Static inspection reproduced the two failing assertions: both required CSS declarations to appear in a particular property order, although CSS declaration order is semantically irrelevant.
- Corrected the ETA and Waypoint ETA style assertions to check both declarations independently of order. No production code or test coverage was weakened.
- Re-running CI on the corrected assertions before continuing.


### Phase 3 — browser navigation test correction

- Browser CI [#51951700837](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51951700837) passed all 15 preceding browser tests and failed the new combined results-flow test at its attempt to click the Waypoint ETA home-card while still inside the ETA screen.
- The application correctly hides the home catalogue while a calculator is open. Updated the test to use the existing `#backBtn` navigation before opening Waypoint ETA. No application behaviour or test assertion was weakened.


### Phase 4 — shared controls and theme consistency completed

- Phase implementation PR [#31](https://github.com/alfredpanakkal/Helm.Tools/pull/31) merged into build/integration as 598876ca2c531faaf4ecce37c074cd53831b0b62.
- Final Phase 4 CI [#51952663470](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51952663470) passed the full Node regression suite and Playwright browser suite.
- Waypoint ETA local and arrival timezone labels now show the same compact UTC unit tokens as ETA by Speed Interval. Label alignment and focus styling are shared across the two ETA screens.
- The 12H/24H control continues to use the existing setEtaTimeFormat() function and helmEtaTimeFormat localStorage key. Browser checks cover selected state, focus visibility and WCAG AA text contrast in Light and Bridge Dark.
- Calculation functions, timezone conversion, quarter-hour offsets, IDs, event handlers, and result limits were not changed in Phase 4.

### Phase 5 — responsive verification and handoff

- Added a fixed-fixture browser comparison that requires ETA and Waypoint ETA result rows and route totals to exactly match the PR base revision.
- Added an ETA-specific responsive/theme matrix for 360, 390, 412, 430, 768 and 1440px in Light and Bridge Dark, checking overflow, clipped result cells, remove-control visibility, keyboard focus and browser errors.
- Corrected the Cloudflare preview CI gate to run on release PRs targeting main instead of one historical phase branch. The workflow now verifies the preview commit matches the PR head and checks the deployed ETA/Waypoint empty-state, timezone-unit and focus-style markers before running Playwright against the deployed preview.
- Phase 5 CI and final PR #30 Cloudflare preview verification are pending.


### Phase 5 — final verification completed

- Phase implementation PR [#32](https://github.com/alfredpanakkal/Helm.Tools/pull/32) merged into build/integration as 90feded3239559b3bbc2ed435cb9002da6329dc1.
- Phase 5 CI [#51953094310](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51953094310) passed static repository checks, the full Node suite, and the Playwright suite. Fixed ETA and Waypoint ETA fixtures produced exactly equal visible result rows and totals against the integration base. The 360/390/412/430/768/1440px × Light/Bridge Dark matrix passed.
- Final release PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) CI [#51953355289](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51953355289) passed static checks, the full Node suite, the complete Playwright suite against the checked-out source, and the complete Playwright suite against the deployed Cloudflare branch preview.
- Cloudflare preview resolution verified the deployed commit exactly matched PR #30 head 90feded3239559b3bbc2ed435cb9002da6329dc1. Preview URL: https://c6daf915-helm-tools.alfredpanakkal.workers.dev/. Preview deployment ID: c6daf915-245c-4870-8b43-7980c230249b. The ETA before/after screenshot artifact was uploaded by CI.
- The preview CI gate now applies to release PRs targeting main, rather than a single historical branch. It waits for the matching preview and verifies the ETA/Waypoint empty-state, UTC-unit and focus-style markers before browser testing.
- Final diff review found changes limited to ETA/Waypoint presentation, tests, CI verification and project documentation. No calculation formula, timezone conversion, preference key, existing input ID, non-ETA calculator, dependency, or production configuration was changed.
- Phase 5 is complete. PR #30 remains a draft, open and unmerged. No production deployment was performed.
- Release gates still open: R-018 independent fresh-context code/security review; R-020 owner verification on a physical Android device (iPhone Safari if available); R-019 production live-site/version/log verification, which must wait until an explicitly authorized release. Playwright emulation and branch preview are not represented as substitutes for these checks.
- All repository changes were made through the GitHub API. No local checkout, local dependency installation or local test execution was used or claimed; executable verification came from GitHub Actions.


### Documentation-only verification follow-up

- The final PR #30 run [#51953355289](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51953355289) passed against exact application commit 90feded3239559b3bbc2ed435cb9002da6329dc1.
- The subsequent documentation-only handoff commit 893a74d004f5893b1e5da597cfc9dfc82dd36291 changes only Markdown plans/review/progress records. It does not change the application source deployed in the successful preview.
- The Cloudflare preview gate now permits reuse of the prior deployed preview only when the Git diff between its commit and the PR head contains documentation, tests or CI files exclusively. Any runtime/source/config file difference still fails the guard. The updated workflow has its own regression test.
- Final CI run [#51954043605](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954043605) passed on head 5dae9a01ed450da01f375f05add1ed81aedb9d94, including the source-equivalence guard and deployed-preview browser suite.


### Final CI confirmation — handoff head 5dae9a0

- Final release PR #30 run [#51954043605](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954043605) completed successfully on the current integration head.
- Static repository checks, all Node regression tests, the full Playwright suite against the checked-out source, Cloudflare preview resolution/readiness, and the full Playwright suite against the deployed preview all passed.
- Cloudflare deployed the exact PR head 5dae9a0. Preview: https://e6922ff0-helm-tools.alfredpanakkal.workers.dev/. No source-equivalence fallback was needed because the preview commit matched exactly.
- The before/after ETA screenshot artifact was uploaded. No production Worker or configuration was changed.
- Current release PR #30 is draft, open, mergeable and unmerged. Await owner instruction; R-018, R-020 and R-019 remain open release gates.


## 2026-12-26 — ETA polish release merged

**Authoritative current state (supersedes earlier open/draft PR #30 entries above):**

- Final release PR [#30 — Helm.Tools ETA calculator polish and integration release](https://github.com/alfredpanakkal/Helm.Tools/pull/30) was merged into `main`.
- Merge commit: `7173784a6ce08ea268c46dc48d9607936417164e`; main now points to this commit.
- Merge preserved both parent histories: prior `main` `545d2aca60b0110197fee1d9eaf2621ba3f88503` and integration head `5ea99d5fbf2a41be8e01177f3860109a5cf5a474`.
- Post-merge push CI [#51976899701](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51976899701) completed successfully on the exact merge commit. Static repository checks, Node regression tests, static app entry-point validation, documentation validation and whitespace checks passed. The separate browser regression job was skipped for this push event; the pre-merge PR CI had already passed the local and deployed-preview Playwright suites in [#51954487728](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954487728).
- Implementation phases 0–5 are complete and merged. No further implementation PR is pending for this ETA polish workstream.
- **Physical-device QA (R-020):** still not recorded as completed; automated viewport tests are not a substitute for an actual Android/iOS device check.
- **Independent review (R-018):** the author-context review remains distinct from an independent fresh-context review. No independent review completion is claimed.
- **Production verification (R-019):** the merge and successful CI run do not, by themselves, prove that the production Worker deployment completed or that live production flows/logs were checked. Verify the Cloudflare production deployment and live site separately before marking this gate complete.
- No production Worker configuration change is recorded in the merge evidence. Do not infer a production deployment solely from the GitHub merge.

**Current branch:** `main`
**Current main commit:** `7173784a6ce08ea268c46dc48d9607936417164e`
**Post-merge CI:** [#51976899701](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51976899701) — success.
---

## 2026-12-26 — Unified Speed / Time / Distance workstream: Step 0 baseline

**Authoritative plan:** PLAN.md, follow-up amendment “Unified Speed / Time / Distance calculator”.
**Working branch:** build/integration
**Base:** main at b5b5306833db31c64e0c2cd2da255dd8d217711b
**Plan commit:** e29fd518d2ab9b0eda1d2d74a6c53536165b7ba8
**Single draft PR:** [#34 — Unified Speed, Time & Distance calculator](https://github.com/alfredpanakkal/Helm.Tools/pull/34)

### Repository inspection

- Read PLAN.md, this progress log, README.md, AGENTS.md, CLAUDE.md, package.json, .github/workflows/ci.yml, REVIEW_FINDINGS.md, the Speed calculator markup/function and tests/other-calculators.test.mjs.
- AGENTS.md and CLAUDE.md are present; AGENTS.md is the canonical engineering guide and CLAUDE.md points back to it.
- Main was at b5b5306833db31c64e0c2cd2da255dd8d217711b. Existing build/integration was a direct ancestor at 5ea99d5fbf2a41be8e01177f3860109a5cf5a474, four commits behind and zero ahead. It was safely fast-forwarded (no force push/rewrite) to main before the plan commit.
- There were no open PRs before this workstream. Draft PR #34 was opened immediately after the first branch commit; it is the only PR for this workstream.
- Current Speed UI uses speedDistance, speedDays, speedHours and speedMinutes; calculateSpeed() writes speedResult and speedNotice. Existing tests cover blank distance, negative/out-of-range time, and the 1,340 NM / 5 day 12 hour baseline of 10.15 knots.
- README describes the app as seven calculators; the existing tool is already presented as Speed, distance and time. The plan amendment keeps the existing single homepage entry and makes the three calculation modes available inside it.

### Baseline status

| Check | Baseline result | Evidence / limitation |
|---|---|---|
| Dependency installation | Not run locally | No local repository checkout is used in this workflow. CI installs pinned Playwright only for browser tests; no runtime dependencies exist. |
| Node regression suite | Pass on latest main application commit | Post-merge CI run #51976899701 passed static repository checks and Node regression tests on merge commit 7173784a6ce08ea268c46dc48d9607936417164e. The subsequent main commit b5b5306 is documentation-only. |
| Current branch static/Node checks | Pass | CI run #51984658204: Static repository checks job completed successfully on plan commit e29fd518d2ab9b0eda1d2d74a6c53536165b7ba8. |
| Current branch browser suite | Pending | CI run #51984658204 browser job was queued at baseline capture; PR run #51984679991 was in progress. Do not mark browser checks passed until completed. |
| Lint | Not configured | package.json has no lint script or lint dependency. |
| Type check | Not configured | The app is vanilla HTML/CSS/JavaScript; no TypeScript configuration or type-check script exists. |
| Production build | Not configured / not applicable | README documents opening index.html directly; no bundler or production build step exists. |
| Whitespace check | Included in CI | Workflow runs git diff --check for the checked-out change range. |
| Preview deployment | Pending CI | PR #34 targets main, which is configured to run the Cloudflare preview verification gate. No preview success is claimed yet. |

### Phase status — latest verified state

| Phase | Status | Reason |
|---|---|---|
| 0. Repository baseline | Partial | Repository, history, docs, implementation and CI inspected. Static/Node checks pass; browser and preview CI are still pending. |
| 1. Behaviour specification and regression tests | Not started | No tests or application changes yet. |
| 2. Three-mode interface | Not started | No application changes yet. |
| 3. Calculation modes | Not started | No application changes yet. |
| 4. State and validation | Not started | No application changes yet. |
| 5. Responsive and theme verification | Not started | No application changes yet. |
| 6. Whole-codebase review and documentation | Not started | Final review occurs after implementation. |

### Decisions and constraints

- The new modes will be implemented inside the existing Speed calculator; no new homepage tiles or tool IDs.
- Existing Speed output precision, validation and baseline result are regression invariants.
- Elapsed time is represented internally as total minutes (or an equivalent exact minute-safe representation) and rendered as days/hours/minutes; implementation will be selected after inspecting the existing function in detail.
- No local checkout was created, and no local install/test/lint/typecheck/build command is claimed. GitHub Actions is the executable verification environment.
- No production Worker, route, domain, secret, DNS or deployment setting has been changed.
- No code changes beyond PLAN.md have been made at this baseline checkpoint.

**Next:** complete the pending branch/PR CI baseline, then start Phase 1 with failing regression tests before changing application code.

## 2026-12-27 — Unified Speed / Time / Distance: baseline reconciliation after PR #34 merge

**Supersedes the pending baseline entries above.** PR [#34](https://github.com/alfredpanakkal/Helm.Tools/pull/34) was merged as `d05eff9eeab5f352b1a1548255c38d2663be1be6` on 2026-12-26. Its merge diff contains only `PLAN.md` and `PROGRESS.md`; it contains no application or regression-test changes. Per the execution instruction not to reopen or revert already-merged work, PR #34 remains merged. A separate implementation PR is required to deliver the actual calculator work; this is a documented deviation from the original one-PR handoff caused by the prior merge.

### Current repository state

- `main`: merge commit `d05eff9eeab5f352b1a1548255c38d2663be1be6`.
- `build/integration`: safely fast-forwarded from `25f6d568625212dd8ffeb99c493cccb9c4e757bf` to `d05eff9eeab5f352b1a1548255c38d2663be1be6`; no force push or history rewrite.
- PR #34 is closed and merged. No open PR exists for this implementation.
- Speed calculator remains unchanged: `speedDistance`, `speedDays`, `speedHours`, `speedMinutes`; `calculateSpeed()` still calculates only speed.
- No implementation changes have been made yet.

### Verified baseline checks

| Check | Result | Evidence / limitation |
|---|---|---|
| Node regression suite / static repository checks | Pass | PR workflow [#51984918886](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51984918886), Static repository checks job succeeded on plan head `25f6d568`. |
| Checked-out-source Playwright suite | Pass | Same workflow, Browser regression checks job succeeded, including “Run browser regression tests”. |
| Deployed Cloudflare preview Playwright suite | Pass | Same workflow, browser job completed “Resolve the deployed Cloudflare preview”, “Wait for the deployed Cloudflare preview” and “Run browser regression tests against deployed Cloudflare preview”. Preview URL: https://03415366-helm-tools.alfredpanakkal.workers.dev/ ; deployed commit `25f6d56`. |
| Post-merge static / Node checks | Pass | Push workflow [#51998437564](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51998437564), Static repository checks succeeded on merge commit `d05eff9`. |
| Post-merge browser job | Skipped | Workflow #51998437564 skips browser checks on push events; PR workflow #51984918886 already passed both local and deployed-preview browser suites on the exact pre-merge PR head. |
| Dependency installation | Not run locally | No local checkout is used. CI installs the pinned Playwright development dependency; no runtime dependencies exist. |
| Lint / type-check / production build | Not configured | No lint or type-check scripts/configuration; static HTML application has no bundler or production build step. |
| Whitespace / documentation checks | Pass | Included in static repository checks in workflow #51984918886 and post-merge workflow #51998437564. |
| Production deployment / live checks | Not run | Outside baseline; do not infer production status from a preview deployment or merge. |

### Phase status after baseline reconciliation

| Phase | Status | Evidence / remaining work |
|---|---|---|
| 0. Repository baseline | Done | Repository docs, implementation, branch/PR state, baseline CI and preview evidence inspected. Current branch is aligned to main. |
| 1. Behaviour specification and regression tests | Not started | Add tests first and verify they fail for missing modes. |
| 2. Three-mode interface | Not started | No app markup or interaction changes. |
| 3. Calculation modes | Not started | No Time or Distance calculation implementation. |
| 4. State and validation | Not started | No mode state or input-retention implementation. |
| 5. Responsive and theme verification | Not started | No new Speed UI to verify. |
| 6. Whole-codebase review and documentation | Not started | Must follow implementation and include whole-codebase independent review attempt. |

### Execution decisions

- Preserve the merged PR #34; do not reopen, revert or rewrite it.
- Use the existing `build/integration` branch. After the first implementation commit, open one draft implementation PR to `main` and keep all subsequent work on that branch.
- Do not claim independent review, physical-device checks or production verification; none has been evidenced for this workstream.
- No production Worker, route, domain, secret, DNS or deployment setting has been changed.
- No local checkout or local test command is claimed; GitHub Actions remains the executable verification environment.

**Next:** Phase 1 — add focused failing tests for all three modes, conversions, edge cases and the legacy 10.15-knot baseline before changing `index.html`.


### Phase 1–3 implementation checkpoint — 2026-12-27

- Phase 1 RED evidence: workflow [#51998845609](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51998845609) failed the new 11 calculation tests because `calculateSpeedMode()` was absent; the pre-existing tests passed.
- Phase 2 interface: added the accessible three-mode switcher, preserved existing Speed input IDs, added a separate speed-rate input, and added a Playwright keyboard/mode-retention test.
- Phase 3 calculation: implemented pure `calculateSpeedMode()` for Speed, Time and Distance. Elapsed time uses integer total minutes; Time mode rounds to the nearest minute and formats as days/hours/minutes. Legacy Speed remains 2-decimal knots.
- Existing Speed unit tests were adapted to load the new pure helper with the UI function; no assertions were removed or weakened.
- CI [#51999289305](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51999289305): static repository checks and the full Node suite passed; local Playwright browser regression tests passed.
- The same run failed only at Cloudflare preview resolution: the PR metadata reported a preview build for older commit `73adddfa`, while the current head was `a111e9de`. CI rejected it because `index.html` had changed since that deployment (`Cloudflare preview is stale for runtime files: index.html`). The deployed-preview browser test was therefore skipped; no preview pass is claimed for this head.
- Root cause is a stale Cloudflare branch preview, not a failing calculation or local browser test. A new source commit will trigger a current preview; CI will then verify exact commit matching and run the deployed-preview suite.
- Phase 1 and Phase 3 implementation checks are green. Phase 2 remains Partial pending deployed-preview browser verification. Phase 4 has not started.


### Phase 3 closeout and preview verification blocker — 2026-12-27

**Plan decision:** `PLAN.md` now explicitly defines Time-mode rounding: convert to integer total minutes, round once to the nearest whole minute (positive half-minute values round up), and display as `Dd Hh Mm`.

**Current verification evidence:**
- The new pure calculation helper passes the full Node regression suite, including the legacy 10.15-knot case, all three formulas, zero-value rules, validation, safe-range checks, multi-day time and minute rounding.
- Local Playwright passes the mode-switch keyboard/input-retention test and the existing calculator browser suite.
- Workflow [#52000722394](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52000722394): Static repository checks passed; local browser regression tests passed; Cloudflare preview resolution passed, including the byte-for-byte `index.html` comparison against the stable branch preview. The following “Wait for the deployed Cloudflare preview” step remained in progress when this entry was written; deployed-preview Playwright has not yet run.
- Cloudflare Build API read-only evidence: preview build `08fc3eda-f426-4caf-86e5-ecd79c9b1005` for source commit `b00f9785` completed successfully and reported the branch preview URL `https://build-integration-helm-tools.alfredpanakkal.workers.dev`. Later commits changed only documentation, tests and CI, not `index.html`.
- The preview resolver now uses the workflow's built-in token with `issues: read`; its tests verify the permission, token and exact-source fallback. The first unauthenticated request hit HTTP 403; this is corrected in the current workflow.
- A workflow syntax indentation error and an overly escaped metadata regex were found and corrected; the authenticated resolver now passes its static regression tests.
- No local checkout, local test command, lint, type-check or production-build command is claimed. CI runs the configured Node and Playwright suites; lint/type-check/build scripts remain unconfigured.

**Phase status:**

| Phase | Status | Evidence / remaining work |
|---|---|---|
| 0. Repository baseline | Done | Baseline CI, local browser and preview evidence from the pre-implementation baseline recorded above. |
| 1. Behaviour specification and regression tests | Done | RED verified in #51998845609; full Node suite is green in #52000722394. |
| 2. Three-mode interface | Partial | Accessible mode control and local Playwright keyboard/input-retention test pass; deployed-preview browser verification remains pending. |
| 3. Calculation modes | Done | Pure helper, formulas, validation, zero rules, integer-minute conversion and regression tests pass. |
| 4. State and validation | Not started | Complete value-retention, stale-result, recovery and share-summary handling. |
| 5. Responsive and theme verification | Not started | Exercise Speed modes across the plan's viewport/theme matrix. |
| 6. Whole-codebase review and documentation | Not started | Complete fresh-context review attempt, security review, findings and fixes. |

**Preview pipeline handling:** three distinct corrections were applied: (1) byte-verified stable branch-preview fallback for stale Cloudflare bot metadata; (2) correct metadata-marker parsing; (3) authenticated PR-comment lookup with minimal read-only permission. The resolver now passes, but the HTTP readiness step has not returned a result. No fourth preview-pipeline fix will be attempted unless new evidence identifies a distinct cause; finish independent implementation/review work and leave PR #35 unmerged if preview verification remains blocked.

**PR:** #35 remains the single open draft implementation PR. PR #34 remains merged and untouched. No production Worker settings, secrets, DNS, domain or deployment configuration were changed.


### Phase 4 checkpoint — 2026-12-27

- Added browser regression coverage for invalid-result clearing, recovery after valid input, zero speed/zero time in Distance mode, and zero distance in Time mode.
- Added a static regression test requiring the Speed share summary to use the active result label and suppress an invalid `—` result.
- RED evidence: workflow #52001493290 failed the new share-summary assertion against the previous hard-coded “Required speed” summary.
- Implemented mode-aware sharing: the summary now uses `speedResultLabel` and the current result, and does not offer a blank/invalid result for sharing.
- Workflow #52001557606: static repository checks and the full Node suite passed. Local Playwright job was still running when this checkpoint was recorded; no browser pass is claimed for the new Phase 4 invalid/recovery test yet.
- The previous deployed-preview gate remains blocked as recorded under R-025. Continue Phase 4 and Phase 5 independently; do not make another preview-pipeline change without new distinct evidence.


### Phase 4–6 checkpoint — 2026-12-27

**Phase 4 complete (local verification):**
- Mode changes retain their relevant input values; every calculation clears the previous result before validating, preventing stale output.
- Invalid Time/Distance input clears the result and announces the reason; restoring valid input recalculates immediately.
- Mode-specific zero rules are exercised in the browser: zero distance is valid in Time mode; zero speed and zero duration are valid in Distance mode.
- Sharing now uses the active speedResultLabel and current result; invalid/empty results are omitted.
- Added runtime unit tests for Speed/Time/Distance share labels and invalid-result suppression.
- Browser RED evidence for the previous hard-coded share label is recorded in #52001217626; the updated static share contract and Node tests pass in #52002508482.

**Phase 5 complete (local verification):**
- Extended the existing 6-width / 2-theme browser matrix to exercise Speed, Time and Distance modes at every viewport/theme combination.
- The matrix checks document/screen overflow, visible input clipping, selector clipping and 48px minimum button height.
- Workflow #52002508482 passed the full local Playwright browser suite, including the Phase 4 recovery/zero tests and Phase 5 responsive mode matrix.
- This is Playwright viewport emulation, not physical-device verification.

**Phase 6 in progress:**
- Updated README.md with the three-mode calculator, unit/rounding behaviour and exact Node/Playwright test commands.
- Completed an author-context review of the complete changed-file set and rechecked the unchanged application architecture and prior whole-codebase review evidence.
- No new Critical or Major application-code finding identified. The calculation helper is pure, finite/range-validated, dependency-free and does not alter other calculators.
- The installed catalog has no fresh-context subagent, /code-review command or /security-review command. No independent reviewer response is available; R-003/R-018 remain open. Manual security review is recorded in REVIEW_FINDINGS.md.
- The PR workflow's resolver succeeded in #52002508482; the HTTP readiness step was still running at this checkpoint. Deployed-preview Playwright has not run. R-025 remains a release blocker and no additional preview-pipeline fix is planned without new distinct evidence.

**Updated phase status:** Phase 0 Done; Phase 1 Done; Phase 2 Partial (deployed-preview check outstanding); Phase 3 Done; Phase 4 Done; Phase 5 Done; Phase 6 Partial (final review record and independent-review limitation remain).


## 2026-12-27 — Subtle 3D Precision slider workstream

- Approved scope: visual-only refinement of the existing Interpolation Precision range input, following the subtle-depth mockup. Preserve all interpolation calculations, range semantics, keyboard/touch operation and the displayed precision value.
- Baseline: build/integration was fast-forwarded from main (e7e2772 → 2ed9096). Existing open documentation PR #36 was left unchanged.
- Implemented in index.html: 44px native range interaction area; softly recessed 9px track; understated emerald progress fill; raised theme-aware thumb with a green centre and restrained shadow; focus-visible styling. Progress is updated from the actual min/max/value range.
- No calculation, result formatting, navigation, state persistence, runtime dependency or production configuration changes.
- Added tests/precision-slider.test.mjs for native range semantics, theme-aware depth styling and progress updates at 0/6/10.
- Added browser-tests/precision-slider.test.mjs for Light/Dark at 320, 360, 390, 768 and 1440px, clipping, track/thumb depth and keyboard-driven progress updates.
- Implementation and test commits: 8e355975, ee6805b0, 85a5bb49, 173223c9.
- **Verification pending:** GitHub Actions has not yet completed for this workstream. Do not claim Node, Playwright or Cloudflare preview checks passed until the PR workflow reports results.
- **PR pending:** create one PR from build/integration to main after the documentation/review update. Keep open and unmerged. No production deployment performed.


## 2026-12-27 — Precision slider merge and browser-test follow-up

- **PR #37 merged** into main by the repository owner at 2026-12-27 05:36 UTC.
- Merge commit: 258b4e110165de9ea619863086425562c3f1eac9.
- Merge-triggered static repository checks passed: 129 Node tests, static app entry-point check, documentation check and git diff whitespace check.
- The merge-triggered browser job was skipped by the push workflow. The earlier PR browser run failed only at the new Precision slider test assertion: Chromium returned the native input's 44px host height from getComputedStyle(slider, '::-webkit-slider-runnable-track'), rather than the authored 9px pseudo-track declaration. This is a test-measurement issue, not evidence of a visual or calculation regression.
- Follow-up branch fix/precision-slider-browser-assertion updates the Playwright test to inspect the authored WebKit track/thumb CSS rules while retaining viewport, overflow, hit-area, keyboard and progress checks.
- Follow-up PR #38 is intended to verify the corrected browser assertion. Until its Playwright result is green, browser verification for the new slider remains incomplete. No physical-device test is claimed.
- No production configuration, route, domain, secret or DNS change was made. The merge workflow reported a successful Cloudflare Workers build check; this record does not claim a production deployment or live-site verification.


## 2026-12-28 — Mobile Bento Dashboard implementation

**Authoritative plan:** [MOBILE_BENTO_DASHBOARD_PLAN.md](https://github.com/alfredpanakkal/Helm.Tools/blob/feat/mobile-bento-dashboard-plan/MOBILE_BENTO_DASHBOARD_PLAN.md) (approved for execution by the owner; planning PR #40 remains separate).
**Implementation branch:** `build/integration`
**Implementation PR:** to be created from `build/integration` to `main` after the first commit.
**Baseline main:** `fe910d49bb48afdf45510bfdc5824cda38de4b67`
**Branch reconciliation:** `build/integration` was 7 commits behind `main`, 0 commits ahead. It was fast-forwarded to the exact main head with an expected-SHA guard; no unique integration commits were discarded.

### Phase status at baseline

| Phase | Status | Evidence / next action |
|---|---|---|
| 0. Repository inspection and baseline | Done | Read the approved plan, AGENTS.md, CLAUDE.md, README.md, DESIGN.md, PROGRESS.md, REVIEW_FINDINGS.md, CI workflow, homepage markup/styles, and relevant catalogue/theme/pinning tests. Confirmed all seven stable tool IDs and current destinations. |
| 1. Landing-page layout restructuring | Done | Two-column Passage/Watch grids, CPA/TCPA full-width priority placement, correct order, category counts and removed redundant intro; Node and browser verification passed. |
| 2. Card content and visual refinement | Done | Concise descriptors, consistent card styling, centred icon badges, redundant chevrons removed, and existing pin/unpin menu actions preserved. |
| 3. Category differentiation | Done | Added theme-aware Passage teal, Watch blue/teal and CPA amber icon badge tokens, readable in Light and Bridge Dark. |
| 4. Responsive behaviour | Done | Browser-tested 360, 390, 412, 430, 768 and 1440 px widths in both themes; two-column cards, CPA span, title wrapping and no horizontal overflow passed. |
| 5. Theme and interaction compatibility | Done | Preserved Light, Bridge Dark, system preference, About, keyboard focus and pinning. Added a 44 × 44 px minimum pin-menu hit-target assertion; existing CSS min-size already satisfies it. |
| 6. Quality assurance | Partial | CI passed 135/135 Node tests and 23/23 local plus 23/23 deployed-preview Playwright tests. Manual author-context review found no new Critical/Major issue. Independent fresh-context review and physical-device QA remain open. |
| 7. Documentation and delivery | Partial | Updated PROGRESS.md and REVIEW_FINDINGS.md and PR checklist. PR remains draft pending independent review; no production merge/deployment performed. |

### Baseline verification

- Latest main push workflow: [run #52113329786](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52113329786) — completed successfully. Static repository checks passed, including the dependency-free Node regression suite and whitespace check.
- Browser regression job in that push run was **skipped** by the workflow's event condition; no browser pass is inferred from this run.
- The repository's latest configured CI workflow has a pull-request trigger for `main`; its browser job is enabled for pull requests targeting `main`.
- The repository is a static HTML/vanilla JavaScript app. No lint, TypeScript or production-build scripts are configured. Applicable automated checks are the Node regression suite and Playwright browser suite described in README.md.
- Local dependency installation and local command execution are unavailable because this execution environment has no mounted Git checkout. CI is the executable verification path; this limitation remains in force unless a repository checkout becomes available.
- No application code, test code, production configuration or deployment was changed in Phase 0.

### Repository findings and rulings

- Homepage catalogue currently contains seven cards in stable IDs: `eta`, `waypoint`, `speed`, `interpolation`, `anchorage`, `wind`, `cpa`. Existing section order is Passage then Watch and anchor; Watch currently lists Anchorage, Wind, CPA/TCPA.
- The current catalogue is one column on mobile despite a two-column rule in earlier CSS; later mobile overrides collapse it. The current watch order must be changed to CPA/TCPA, Anchorage, Wind to satisfy the approved plan.
- Existing per-card overflow menus implement local pin/unpin persistence and are covered by Node and browser regression tests.
- **Ruling:** Keep the existing pin/unpin menu controls and their behaviour. The plan only removes per-card menus where they have no essential action; pinning is an existing, tested feature. Removing it would violate the repository UX contract and the plan's instruction not to remove functionality. The card itself remains the primary navigation target, and the menu remains a separate accessible action. No new pinning feature or state will be added.
- The plan requires category tool counts, but the current markup has descriptive subcopy and no counts. Implement the plan's explicit counts (4 tools and 3 tools) in the existing category header pattern and remove the redundant category subcopy and long home subtitle to reduce vertical height.
- **Ruling:** Retain the existing category labels verbatim (`Passage`, `Watch and anchor`) because the plan says to keep existing headings; do not rename the section to “Watch & Anchor”.


### Phase 1 implementation commit

- Commit: `[Phase 1: Implement responsive Bento calculator catalogue](https://github.com/alfredpanakkal/Helm.Tools/commit/8a4df83703b30c7580f970ab9cdce32ada4c55a9)` (commit SHA recorded after push).
- Changed application file: `index.html`.
- Implemented the two-column category grids, full-width CPA/TCPA priority card, required watch order, 4/3 category counts, removed the repeated subtitle, shortened descriptions, preserved the existing pin/unpin controls, and added theme-aware category badge tokens.
- Verification: final PR CI passed 135/135 Node tests and 23/23 local plus 23/23 deployed-preview browser tests (runs #52170929714 and #52170934989).


### Phase 1 verification finding

- CI run [#52169825615](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52169825615) reached the Node regression suite. The new Bento tests passed, but one existing assertion in `tests/pinned-tools.test.mjs` failed because it still expected the former Watch & Anchor order (Anchorage, Wind, CPA).
- The observed actual order matches the approved plan (CPA, Anchorage, Wind). Updated the stale test expectation only; no application behaviour or pinning logic is changed.
- This is an intentional plan-driven ordering change, not a calculation or persistence regression. Re-run the full suite and browser checks after this test alignment.


### Phase 1 whitespace correction

- PR CI run [#52169890564](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52169890564) passed all 135 Node regression tests, then `git diff --check` reported one trailing-whitespace line at `index.html:1649`.
- Removed only that whitespace. No application behaviour changed. Re-run CI before treating Phase 1 as verified.


### Phase 1 browser regression alignment

- Local Playwright run [#52169885202](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52169885202) found existing browser tests with positional assumptions for the former Watch and Anchor order.
- Updated the full-catalogue expected order to CPA/TCPA, Anchorage, Wind and changed three CPA test entry points to select the stable `data-tool-id="cpa"` card rather than relying on its old index.
- The existing CPA test timeouts were a consequence of clicking Anchorage/Wind after the approved reorder, not a CPA application defect. No calculator logic changed.
- Final verification subsequently passed the full 23-test browser suite locally and against the deployed Cloudflare PR preview.


### Phase 5 accessibility refinement — test-first

- Manual review against `DESIGN.md` added a Playwright assertion that the existing pin/unpin menu control remains at least 44 × 44 px at all supported widths.
- The new assertion passed without a CSS change: existing `min-width`/`min-height` rules already provide the required hit area. The 23-test local and deployed-preview browser runs both passed.


### Final automated verification — PR #41

- [Static CI + Node regression suite](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52170929714): passed; **135 tests passed, 0 failed**.
- [Browser regression suite and deployed Cloudflare preview](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52170934989): passed; **23 local browser tests passed and 23 deployed-preview browser tests passed**.
- The browser matrix covered 360, 390, 412, 430, 768 and 1440 px in Light and Dark themes. It verified card layout/order, full-width CPA/TCPA, category accents, title fit, no horizontal overflow, page errors and minimum pin-menu hit area.
- No lint, TypeScript or production-build command is configured for this static application. The configured Node and Playwright suites are the applicable CI checks.
- Cloudflare deployed the PR preview for the latest tested head. Production Worker, domains, routes, secrets and settings were not changed.

### Whole-codebase review and remaining gates

- Manually reviewed the full PR diff and relevant repository guidance, design conventions, test suites, security tests, workflow configuration, package manifest, and repository file inventory.
- No new Critical or Major application-code finding was identified. The only implementation issues found were test expectations/positional selectors tied to the old calculator order and one trailing whitespace line; all were corrected and CI passed.
- Requested an independent fresh-context whole-codebase review from Copilot in PR #41 comment [8130370798](https://github.com/alfredpanakkal/Helm.Tools/pull/41#issuecomment-8130370798). No independent response is evidenced yet.
- Existing release gates R-003/R-018 (independent review), R-019 (production verification/log visibility) and R-020 (physical-device QA) remain open. They predate this UI-only change; this PR does not alter production or claim device verification.
- Keep PR #41 in draft and do not merge until the independent review and any required owner/device gates are resolved. No production deployment is claimed.


---

## 2026-12-29 — Owner-approved calculator faults F1–F4

**PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/43 — draft, open, unmerged
**Branch:** fix/calculator-regressions-f1-f4 → main
**Base:** 9f627b4adc11ee4efe082b1593a2622aae7261f1

- Test-first commit c61bb01c25c60d844005ce0efd4fa5b491256fa6 added focused tests and reproduced six failures in workflow #52522020736.
- Implementation commit 01969d5c53ae37ad2ef7750bf8aaedb41931d9c5 applies only F1–F4.
- Final implementation workflow #52522272653 passed: 143/143 Node tests, 23/23 local Playwright tests and 23/23 deployed-preview Playwright tests. Static entry-point, docs and whitespace checks passed.
- F1 rounds only the Beaufort lookup speed; rounded 0 is Force 0 and 1–3 is Force 1. Displayed speed is unchanged.
- F2 derives aspect from the latest observed bearing bearing2; Green, mirrored Red and 0-degree/180-degree rounding boundaries are covered.
- F3 unwraps both reference and value angles on the shorter arc; exactly 180-degree endpoints show an ambiguity message instead of a result.
- F4 preserves negative formatted time and suppresses negative zero.
- No other formulas or rounding, IDs, storage keys, themes, or production configuration changed.
- PR #43 remains draft/open. No merge or deployment occurred.

**Sequencing gate:** The owner requested that PR #42 remain separate until PR #43 is merged. After the owner merges PR #43, update feat/offline-app-shell from main and rerun the complete Node, local browser, Cloudflare-preview, static-entry, documentation and whitespace checks. Do not merge PR #43 or synchronize PR #42 without the owner's instruction.


### PR #43 verification follow-up — exact UI regression coverage

- Added `browser-tests/calculator-faults.test.mjs` to exercise F1–F4 through the calculator UI, including 3.50 kt displayed with Beaufort Force 2, Green and Red CPA aspect, shorter-arc interpolation and 180° ambiguity, and negative-time interpolation without negative zero.
- The first browser run exposed a test-fixture issue: the time-value controls are nested in the time-reference row. Corrected the F4 fixture to use time for both reference and value inputs, then reran the suite.
- Latest head: `15d1b1347b27ec89a5dd7350103991e3390526d0`.
- Workflow #52530842273 passed: 143/143 Node tests, 27/27 local Playwright tests, 27/27 deployed Cloudflare-preview Playwright tests, and all static repository checks.
- Cloudflare preview was resolved to the exact deployed commit `15d1b1347b27ec89a5dd7350103991e3390526d0`; F1–F4 browser tests passed against that preview.
- PR #43 remains draft/open. No merge or production deployment was performed. Physical-device verification and independent review remain outstanding.


## 2026-12-29 — PWA / mobile installation plan committed

- Added [PWA_ANDROID_IMPLEMENTATION_PLAN.md](PWA_ANDROID_IMPLEMENTATION_PLAN.md) as the phase-by-phase implementation and verification roadmap for PR #42.
- PR #42 remains open, draft and unmerged on feat/offline-app-shell. Planning changes are being added to this same PR.
- The roadmap covers offline app-shell reliability, installability metadata/icons, Cloudflare preview verification, Android/iOS device QA, final review and optional Play Store TWA packaging.
- The source PR implementation has not yet been changed by this planning update. The three identified service-worker issues remain open: /index.html cache/fallback, missing 3-second timeout, and lack of safe successful-response cache refresh.
- Automated CI and preview verification for the newly committed plan have not yet been reported. Physical-device QA remains an owner-side gate. No production Worker settings or deployment were changed.
- Plan commit: 51b5c3167c9be75b202464839f6ecbc47d615dbe.


### CI baseline finding — PR #42 plan update

- PR workflow run [#52485447054](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52485447054) failed in the Node regression suite: **139 passed, 1 failed**.
- The failing test is “Worker asset upload is restricted to the public app files” in tests/cloudflare-preview-config.test.mjs. Its expected .assetsignore array omits the existing !service-worker.js entry added by PR #42. This is a stale test expectation, not evidence that the Worker uploaded an unintended file.
- The browser regression job was skipped because the static-check job failed.
- Added this as a Phase 0 prerequisite in PWA_ANDROID_IMPLEMENTATION_PLAN.md: update the expected allowlist narrowly, retaining the restrictive allowlist, then rerun CI.
- No test or application code was changed in this plan-only update.


---

## 2026-12-29 — PWA / Android plan execution

**Active plan:** [PWA_ANDROID_IMPLEMENTATION_PLAN.md](PWA_ANDROID_IMPLEMENTATION_PLAN.md)
**PR:** [#42](https://github.com/alfredpanakkal/Helm.Tools/pull/42) — draft, open, unmerged
**Branch:** feat/offline-app-shell
**Base:** main at 9f627b4adc11ee4efe082b1593a2622aae7261f1
**Current recorded head at this update:** 60b085338f62d5dd02538669705b052eac07b3de
**Branch relationship:** 17 commits ahead of main, 0 behind. Other open PRs #40 and #36 were inspected and left untouched.

### Phase status

| Phase | Status | Evidence / remaining gate |
|---|---|---|
| 0. Baseline and branch safety | **Done** | Read the active plan, README, AGENTS.md, CLAUDE.md, PLAN.md, PROGRESS.md, REVIEW_FINDINGS.md, CI workflow, service worker and relevant tests. Inspected recent commit history, branches and open PRs. PR CI run [#52486038491](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52486038491) passed: 140 Node tests, 23 local browser tests and 23 deployed Cloudflare preview browser tests. Static entry-point, docs and whitespace checks passed. |
| 1. Reliable offline app shell | **Partial — implementation committed; final browser run pending** | Added runtime service-worker regression tests; fixed canonical root fallback, 3-second timeout, safe HTTP 200 refresh, v2 cache lifecycle and browser offline reload test. README updated. Node suite passed 145/145 in run [#52486601069](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52486601069); local and deployed browser tests for the final head are still running in newer workflow runs. |
| 2. Installable PWA assets and metadata | Not started | Manifest, icons, iOS metadata and asset allowlist remain to be implemented. |
| 3. Release candidate and real-device QA | Not started | Exact-head preview and owner-side Android/iOS device checks remain. |
| 4. Optional Google Play TWA | Not started — approval gate | No Play Console spending, package ID selection or signing work without explicit owner approval. |
| 5. Final review and handoff | Not started | Whole-codebase and independent review, final evidence and PR handoff remain. |

### Phase 0 findings and decisions

- Repository is a static vanilla-JavaScript app with no application build, lint or TypeScript scripts configured. The applicable automated checks are the Node regression suite and Playwright browser suite.
- Local checkout/dependency installation/CLI execution are unavailable in this execution environment; CI is the execution path. CI installs the pinned development dependencies and runs the configured suites.
- Open PRs at baseline: #42 (this work), #40 (Bento dashboard documentation) and #36 (Speed/Time/Distance follow-up documentation). No unrelated PR or branch was merged or modified.
- Fixed a stale test expectation in tests/cloudflare-preview-config.test.mjs: it did not include the existing !service-worker.js allowlist entry. The allowlist remains restrictive. CI run #52486038491 then passed 140/140 Node tests and both 23-test browser suites.
- No production Worker, DNS, route, secret or deployment configuration was changed.

### Phase 1 implementation

- Test-first regression commit: [07cdbeb](https://github.com/alfredpanakkal/Helm.Tools/commit/07cdbeb1c3e6b7fa03c3f723d1d999a1e74d41e8). The expected red run [#52486442249](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52486442249) showed 138 passed and 7 failed specifically on missing root fallback, timeout, successful refresh, non-200 preservation, redirect handling and cache version lifecycle.
- Implementation commit: [245c3cb](https://github.com/alfredpanakkal/Helm.Tools/commit/245c3cb4ad83f4b551cd8b9675f31ffb796ebcd7).
- Browser offline reload test: [30a5fa0](https://github.com/alfredpanakkal/Helm.Tools/commit/30a5fa0cad873e550f118913cf9c444ae70ed71e).
- README behaviour documentation: [60b0853](https://github.com/alfredpanakkal/Helm.Tools/commit/60b085338f62d5dd02538669705b052eac07b3de).
- Changed files: service-worker.js, tests/offline-app-shell.test.mjs, browser-tests/offline-pwa.test.mjs and README.md.
- Service worker now precaches / rather than /index.html, uses a 3-second bounded network attempt, serves the known-good cached root on failure/non-success, refreshes only direct successful root navigations, restricts interception to same-origin GET, and activates a new versioned cache before removing old versions.
- No calculator formulas, calculator UI, stored preference keys, production settings or runtime dependencies changed.
- Current risks/gates: deployed browser verification for the new offline test is pending; Cloudflare redirect behaviour for /index.html must still be verified against the current preview; real-device QA remains owner-side.

### Tooling and verification limitations

- No local Git checkout is mounted, so commands could not be run directly in a local shell. GitHub Actions CI is used for Node and Playwright execution.
- No lint, type-check or production-build scripts exist in this static repository; these are not represented as passed checks.
- Physical Android/iOS devices are not accessible to this execution environment.


## 2026-12-29 — Phase 1 complete: reliable offline app shell

**Status: Done.** Phase 0 and Phase 1 exit gates are satisfied.

- Latest verification commit: [2cff93f](https://github.com/alfredpanakkal/Helm.Tools/commit/2cff93fdfd25bcbcbc2919ebc0fee898c9502a6d).
- Full PR workflow run [#52489715163](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52489715163) passed:
  - Node regression suite: **147 passed, 0 failed**.
  - Local Playwright browser suite: **25 passed, 0 failed**.
  - Cloudflare PR preview Playwright suite: **25 passed, 0 failed**.
  - Static app entry-point, documentation and `git diff --check`: passed.
- Exact deployed preview used by that run: https://3603fd49-helm-tools.alfredpanakkal.workers.dev (deployed commit 2cff93f).
- Browser coverage includes initial online visit, service-worker control, offline reload, all seven calculators opening offline, and a successful reconnect refreshing cached HTML for the next offline visit.
- Cloudflare route observation: the preview serves `/index.html` with HTTP 200 and retains that path; it does **not** redirect to `/`. The test was corrected to accept either valid app path. The service worker still caches only canonical `/` and uses that cached root for offline navigation fallback. This is a correction to the plan's earlier redirect assumption, based on the live preview.
- The service worker now caches only successful HTTP 200 HTML root responses. Non-HTML 200 responses, redirects, errors and failed requests do not replace the known-good shell.
- The preview resolver workflow now fetches the current PR branch before comparing a newer Cloudflare preview commit with an older workflow checkout. This prevents false failures when concurrent documentation/test commits advance the preview.
- A test-only assertion that had omitted the existing `!service-worker.js` asset allowlist entry was corrected; the allowlist remains explicit and restrictive.
- No production Worker, domain, route, DNS, secret or deployment settings changed. No calculator formulas, state keys or calculator UI changed.

### Updated phase status

| Phase | Status | Remaining gate |
|---|---|---|
| 0. Baseline and branch safety | **Done** | None |
| 1. Reliable offline app shell | **Done** | None |
| 2. Installable PWA assets and metadata | Not started | Manifest, icons, metadata, caching and installability tests |
| 3. Release candidate and real-device QA | Not started | Exact-head preview plus owner-side Android/iOS checks |
| 4. Optional Google Play TWA | Approval-gated | Do not spend or choose irreversible app identity without explicit approval |
| 5. Final review and handoff | Not started | Whole-codebase review and final evidence |

### Phase 1 decisions

- Keep `/` as the sole canonical cached app-shell key; do not precache `/index.html`.
- Do not depend on Cloudflare redirect behaviour. Both `/` and `/index.html` are accepted as valid online entry paths; offline fallback always serves the cached root response.
- Cache refresh requires HTTP 200 plus `text/html`, a direct root request and a non-redirected response.
- The 3-second timeout aborts the network request and falls back to the last known-good root.
- Cache version is now v2; future app-shell changes must increment it. New shell precache must complete before old cache deletion.


## 2026-12-29 — Phase 2 implementation complete; physical install QA outstanding

**Phase status: Partial.** PWA implementation and automated verification are complete. Android Chrome and iOS Safari install-flow confirmation remains part of Phase 3 because no Android/iOS device or Android emulator is attached to this execution environment.

- Exact implementation/verification head: `3320f17f771316df51f4df57810f52f2a70b8145`.
- Full PR workflow [#52495891350](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52495891350) passed on that exact head:
  - Node regression tests: **153 passed, 0 failed**.
  - Local Playwright browser tests: **26 passed, 0 failed**.
  - Cloudflare PR preview Playwright tests: **26 passed, 0 failed**.
  - Static app entry-point, documentation and `git diff --check`: passed.
- Exact deployed preview: https://b92411ac-helm-tools.alfredpanakkal.workers.dev (Cloudflare reported deployed commit `3320f17`).
- Added `manifest.webmanifest` with stable app identity, standalone display and Helm theme/background colors.
- Added local PNG icons: 192×192, 512×512, maskable 512×512 and 180×180 Apple touch icon. Inspected the maskable icon: solid background, centered mark and safe-area margin.
- Added manifest/theme/iOS home-screen metadata to `index.html`.
- Added manifest and all icons to the service-worker app shell and the explicit Cloudflare asset allowlist.
- Added `tests/pwa-installability.test.mjs` for manifest, metadata, icon dimensions, cache entries and allowlisting.
- Extended `browser-tests/offline-pwa.test.mjs` to verify manifest MIME type, all icon HTTP 200/image/png responses, service-worker control and offline availability.
- Updated README with Android Chrome and iOS Safari installation steps.
- No runtime dependencies, calculator logic, formulas, preference keys, production Worker settings, routes, domains, secrets or DNS were changed.
- Android emulator QA skill was consulted, but `adb` is not installed and no emulator/device is attached. Therefore Android install prompt and iOS Add to Home Screen behaviour are not claimed as tested.

### Phase status after Phase 2

| Phase | Status | Evidence / remaining gate |
|---|---|---|
| 0. Baseline and branch safety | **Done** | CI baseline recorded; stale allowlist assertion fixed. |
| 1. Reliable offline app shell | **Done** | 147 Node tests, 25 local and 25 preview browser tests passed in run #52489715163. |
| 2. Installable PWA assets and metadata | **Partial** | Manifest, icons, metadata, caching and automated install/offline tests pass in run #52495891350; physical Android/iOS install-flow checks remain. |
| 3. Release candidate and real-device QA | **Partial / in progress** | Exact preview and browser checks pass; physical-device QA is not available to this execution environment. |
| 4. Optional Google Play TWA | **Deferred — approval-gated** | No Play Store approval requested; no package ID, signing key or spend initiated. |
| 5. Final review and handoff | **Not started** | Whole-codebase review and review-finding reconciliation remain. |

### Phase 3 — agent-side verification

- [x] Exact current PR head passed Node/static checks.
- [x] Exact Cloudflare preview was resolved and deployed at the matching commit.
- [x] Preview browser suite passed all 26 tests, including offline app-shell, seven calculator navigation, cache refresh and PWA manifest/icon availability.
- [ ] Physical Android test: install from preview, restart in airplane mode, run all seven calculators, test keyboard/Back/rotation/themes and pinned-tool persistence.
- [ ] Physical iOS Safari test if an iPhone/iPad is available.
- [ ] Record physical-device model, OS/browser and evidence after owner-side testing.

**Tooling limitation:** `adb` is absent in the current execution environment; no physical mobile device is connected. The Android emulator QA plugin therefore cannot execute its device-driven workflow here. No physical-device result is inferred from desktop Chromium tests.


## 2026-12-29 — Phase 3 agent-side release-candidate verification complete

**Status: Done for agent-side work.** The Phase 3 exit gate allows owner device checks to remain outstanding when they are explicitly recorded; they are not represented as passed.

- Exact PR head `aec06ea1ad21b3d41d618fd6c5616adfb0aa25d4` passed workflow [#52512565080](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52512565080):
  - Node regression tests: **153 passed, 0 failed**.
  - Local Playwright browser tests: **26 passed, 0 failed**.
  - Cloudflare preview Playwright tests: **26 passed, 0 failed**.
  - Static app entry-point, documentation and `git diff --check`: passed.
- Cloudflare preview: https://66835d37-helm-tools.alfredpanakkal.workers.dev, deployed for the exact PR head `aec06ea`.
- Read-only HTTP verification on the preview confirmed:
  - `/` and `/index.html`: HTTP 200, `text/html`, `public, max-age=0, must-revalidate`.
  - `/service-worker.js`: HTTP 200, JavaScript, `no-cache, must-revalidate`, `Service-Worker-Allowed: /`.
  - `/manifest.webmanifest`: HTTP 200, `application/manifest+json`, `no-cache, must-revalidate`.
  - All four PNG icon assets: HTTP 200, `image/png`, expected dimensions already verified by Node tests.
- Browser preview tests cover the seven calculators opening offline, reconnect/cache refresh, manifest delivery, icon response types/statuses, service-worker control and offline availability of the install assets.
- Owner-side physical Android/iOS tests remain outstanding. The Android emulator QA skill was consulted, but `adb` is unavailable and no mobile device/emulator is attached. Do not mark install prompt, iOS Add to Home Screen, airplane-mode restart, keyboard, Android Back, rotation or physical persistence checks as passed.
- No production deployment, Worker settings, routes, domains, secrets or DNS were changed.

### Plan/documentation authority reconciliation

- `AGENTS.md` contains an older instruction to use `build/integration` as the staging branch. The active authoritative plan explicitly directs all work into PR #42 on `feat/offline-app-shell`; that plan instruction was followed.
- The earlier appended PWA note in `PLAN.md` said implementation had not started. It was stale relative to the subsequent Phase 1/2 commits and has been corrected to the current phase state.
- The heading “Current Baseline” in the active plan described the pre-Phase-0 state. It has been renamed “Initial Baseline (before Phase 0)” so it is not mistaken for the current implementation.

### Phase status

| Phase | Status | Evidence / remaining gate |
|---|---|---|
| 0. Baseline and branch safety | **Done** | Baseline and CI recorded; stale asset allowlist assertion fixed. |
| 1. Reliable offline app shell | **Done** | 147 Node, 25 local and 25 preview browser tests passed in #52489715163. |
| 2. Installable PWA assets and metadata | **Partial** | Implementation and automated tests pass; physical Android/iOS install-flow confirmation remains. |
| 3. Release candidate and real-device QA | **Done — agent-side** | Exact-head CI and preview passed in #52512565080; physical device checks explicitly outstanding. |
| 4. Optional Google Play TWA | **Deferred — approval-gated** | No spending, package ID selection, signing or publishing. |
| 5. Final review and handoff | **In progress** | Whole-codebase review, resilience fixes, findings and independent review response remain. |


## 2026-12-29 — Phase 5 author review and resilience fixes verified

**Phase 5 status: Partial.** The author-context whole-codebase review is complete and all three new findings are fixed. Independent fresh-context review and physical Android/iOS install-flow verification remain open.

### Final implementation verification

- Latest implementation commit: `8ec138622740dd7ad4af63eaa18b18b56e0fb100`.
- Exact PR workflow [#52514641348](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52514641348) completed successfully:
  - Node regression suite: **156 passed, 0 failed**.
  - Local Playwright browser suite: **26 passed, 0 failed**.
  - Cloudflare PR preview Playwright suite: **26 passed, 0 failed**.
  - Static app entry-point, project documentation and `git diff --check`: passed.
- Exact Cloudflare preview: https://f2f91e3b-helm-tools.alfredpanakkal.workers.dev, deployed for commit `8ec1386`.
- Read-only preview inspection confirmed service-worker cache `helm-tools-shell-v4`, 3,000 ms timeout, full response-body wait, and cache-write failure handling.
- Interactive browser verification on the exact preview confirmed service-worker control, offline reload, and navigation into all seven calculator screens while offline.
- Preview HTTP checks (same asset/header configuration on the final preview) confirmed root revalidation, worker/manifest no-cache, manifest MIME type and HTTP 200 PNG icon responses. The deployed-preview Playwright suite also asserts the app-shell asset revalidation headers.

### Phase 5 findings fixed (TDD red/green)

- **R-035 — Cache API write failure:** test first failed in run #52513440239 (153 passed, 1 failed). Fixed the navigation handler so a cache-write error does not replace a successful online response with stale cached HTML. Regression test passes in the final 156-test suite.
- **R-036 — Stale icon/branding HTTP cache:** the first header regression test exposed the old 24-hour policy. Changed favicon/share/manifest-icon asset policy to revalidate, bumped the service-worker cache to v4, and added a deployed-preview header assertion. Final local and deployed browser suites pass.
- **R-037 — Timeout only covered response headers:** regression test first failed in run #52514537941 (155 passed, 1 failed) when a 200 HTML response body stalled after headers. The worker now consumes a clone within the same 3-second race so the timeout covers the full body; the last-known-good cached root is returned on timeout. Final 156-test suite passes.
- Updated `REVIEW_FINDINGS.md` with R-035, R-036 and R-037, all marked Fixed.
- Run #52513328598 failed its preview resolver because the branch advanced to a runtime commit while Cloudflare was still deploying the prior preview. The exact-head run #52514641348 subsequently passed all preview checks; this stale run is superseded, not a current failure.
- Run #52513883248 exposed a test expectation mismatch (the test expected `no-cache`, while the chosen correct policy is `public, max-age=0, must-revalidate`). The assertion was corrected to match the revalidation policy; final run #52514641348 passed.

### Whole-codebase review boundary

- Reviewed all changed modules and their interactions with the static single-page application, all seven calculator entry points, app-shell cache lifecycle, Cloudflare Worker asset rules/headers, manifest/icons, test suites, documentation and CI workflow.
- No calculator formula, stable ID, calculation handler, local preference key, theme behaviour, backend, database, remote calculation service, runtime dependency, secret or production configuration was changed.
- No Critical or Major application/security issue remains open from the author-context review.
- Independent review remains pending; the owner has chosen Claude to conduct the review and will provide the report. Existing R-003/R-018 remain open.
- Physical Android/iOS install-flow checks remain outstanding; `adb` is unavailable and no device/emulator is attached. R-020 remains open.
- Production live/version/log verification is post-merge and remains open under R-019. No production change or deployment occurred.

### Current phase status

| Phase | Status | Evidence / remaining gate |
|---|---|---|
| 0. Baseline and branch safety | **Done** | Baseline recorded; stale asset allowlist assertion fixed. |
| 1. Reliable offline app shell | **Done** | Cached response at 3 seconds; background fetch continues up to 30 seconds, complete-body validation, safe refresh, scoped fallback and cache v5 verified. |
| 2. Installable PWA assets and metadata | **Partial** | Manifest, icons, metadata, cache and automated preview tests pass; physical Android/iOS install-flow checks remain. |
| 3. Release candidate and real-device QA | **Done — agent-side** | Exact-head CI and preview pass; physical device checks explicitly recorded outstanding as allowed by the plan exit gate. |
| 4. Optional Google Play TWA | **Deferred — approval-gated** | No Play Console spend, package ID, signing or publication. |
| 5. Final review and handoff | **Partial** | Author review and R-035–R-037 / F5–F7 fixes complete; owner Claude review and device QA remain. |

**Release decision:** Keep PR #42 draft/open. Do not merge until the independent review and owner-side installability decision are resolved.


---

## 2026-12-29 — Owner-supplied Service Worker faults F5–F7 fixed

**PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/42
**Branch:** feat/offline-app-shell
**Verified head:** 5565a97cf50fce84f9dec3126ad33297f069af52

- **F5:** navigation now returns cached / after the 3-second response deadline without aborting the active fetch. The fetch/body download remains alive through a synchronously registered event.waitUntil() and has a 30-second hard abort limit. Only a complete direct HTTP 200 HTML response for / refreshes the shell.
- **F6:** failed/non-HTML navigation falls back to the app shell only for / and /index.html. Other paths return their network response, including 404s.
- **F7:** cache version bumped to v5; README documents the required version bump for app-shell changes.
- Test-first commit d238772bd85b0012bf08c5176eb2a872469f8a4b added regression coverage before implementation. The first red run also exposed stale v4 cache assertions and the old abort-at-3s test assumption; both test issues were corrected to match the new contract.
- Latest workflow #52522985857 passed 161/161 Node tests, 26/26 local Playwright tests and 26/26 Cloudflare preview Playwright tests. Static entry-point, docs and whitespace checks passed.
- Cloudflare preview for the verified head: https://0c22b065-helm-tools.alfredpanakkal.workers.dev.
- No production Worker settings, routes, domains, secrets, DNS or deployment changed. PR #42 remains draft/open.

**Sequencing:** F1–F4 are isolated in PR #43. After the owner merges PR #43, update PR #42 from main and rerun all tests. Do not synchronize before that merge or merge/deploy either PR without owner authorization.


---

## 2026-12-30 — Final merge and verification

**Repository:** `alfredpanakkal/Helm.Tools`

- PR #43 — calculator corrections F1–F4 — merged first. Merge commit: `047ce708c6df057b2a111f1e47692fcca86a3686`.
- PR #42 — offline app shell and installable PWA, including F5–F7 — synchronized with the updated main branch and merged second. Merge commit: `519eebb511634c395497486f2b47572c07f52098`.
- Owner confirmed physical Android and iOS testing was completed and approved the code review.
- Final main workflow [#52719131264](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52719131264) passed **169/169 Node tests**. Static entry-point, documentation and whitespace checks passed. Browser job was skipped on main push by the current CI condition.
- PR #42's latest pre-merge browser workflow #52524290666 passed 26 local and 26 Cloudflare-preview Playwright tests. PR #43's latest pre-merge browser workflow #52531621940 passed 27 local and 27 Cloudflare-preview Playwright tests. No combined browser run was performed on the final merge commit.
- Both PRs are closed and merged. No calculator or PWA code work remains in these PRs.
- The merge operation did not call a production deployment. Cloudflare has no Workers Builds configuration associated with `helm-tools`; the GitHub CI workflow has no deployment step. The initial post-merge check showed Worker version 21, created at 2026-12-30 09:14:19 UTC, before PR #42 merged at 09:14:49 UTC. A subsequent Cloudflare check found Worker version 22 uploaded via Wrangler at 09:15:40 UTC, after the merge. Its metadata does not identify a source commit, so it cannot be attributed to the merged main revision. Production live state remains unverified.
- **Remaining owner action:** deploy final `main` to the production Worker through the established release process and verify the live site, offline behaviour, PWA install assets and calculator outputs.
- Google Play TWA remains deferred and is not required for PWA completion.


---

## 2026-12-30 — Android TWA preparation merged; remaining owner tasks recorded

- PR [#44](https://github.com/alfredpanakkal/Helm.Tools/pull/44) merged to `main` with squash commit `ee6ce6593854825a6e9f6db2fd642beae1830bb4`.
- Added `ANDROID_TWA_SETUP.md`, covering the approved package ID `com.helmology.tools`, Google Play App Signing, private upload-key handling, Bubblewrap setup, Digital Asset Links and verification gates.
- PR workflow [#52794925635](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52794925635) passed static repository checks and browser regression checks.
- The PR changed documentation only. The Cloudflare preview deployed; no post-merge production deployment was observed in the deployment history check.
- Owner has approved package identity and signing approach. This is not approval to spend, upload or publish.
- No Android wrapper/project, upload keystore, AAB, Play Console account, payment, Digital Asset Links file or Play listing exists yet.

### Current remaining work

| Item | Status | Who must act |
|---|---|---|
| Confirm current Play Developer fee, account verification and testing requirements | Pending | Owner |
| Create/verify Play Developer account | Pending | Owner |
| Generate and securely back up upload keystore | Pending | Owner on trusted computer |
| Generate TWA project from production PWA manifest | Pending | Owner provides build environment; agent can assist |
| Build and inspect release AAB | Pending | Agent can assist once toolchain/key are available |
| Upload internal/closed test build and enable Play App Signing | Pending | Owner |
| Add Digital Asset Links using the Play App Signing certificate fingerprint | Blocked on Play Console certificate | Agent can implement after owner supplies exact fingerprint |
| Verify installed TWA full-screen and offline behaviour, all seven calculators, themes and Android Back | Pending | Owner/device QA with agent guidance |
| Finish Play policy declarations, store listing and required testing | Pending | Owner |
| Publish app | Not authorized | Separate explicit owner approval required |

**Not part of the remaining work:** The seven web calculators, PWA/offline implementation and Android/iOS browser-PWA install work are not reopened by this optional Play Store workstream. Production deployment of the website is a separate release operation and is not implied by PR #44.



---

## 2026-12-31 — Five-calculator plan: Phase 0 resumed

**Active PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/48
**Branch:** `feature/five-navigation-calculators` (kept separate from the preserved `build/integration` branch)
**Baseline head:** `5b032bbec69e887788e810d0f8193a18e8b9af51`

### Repository and CI baseline

- Revalidated PR #48: open, draft, mergeable; base `main`; head `5b032bbec69e887788e810d0f8193a18e8b9af51`.
- The exact-head GitHub Actions run for this PR is now **completed / success** (workflow: “Helm Tools checks”). The initial observation that it was in progress is superseded.
- This plan-only baseline run does not constitute a baseline numerical/browser regression run: the feature implementation has not started.
- The local execution environment has no checked-out repository, so local Node/Playwright commands cannot be run here. Use GitHub Actions and the exact Cloudflare PR preview for verification; never report local tests as run.
- No code, production configuration, production deployment, or `build/integration` changes have been made.

### Source verification — preliminary evidence, not approval to implement

The mandatory two-independent-source gate remains open. The following primary-source material has been inspected:

| Area | Inspected source | What it supports | Status |
|---|---|---|---|
| Route / Great Circle | NGA, *The American Practical Navigator*, Pub. No. 9, Vol. II, 2024 edition; sections around Great Circle Sailing (PDF lines 25592–25606; exact printed page/section still to be indexed) | Great-circle versus rhumb-line characteristics, route waypoints, composite sailing context | One source only; WGS-84 inverse and rhumb-line calculation formulas still require exact sections and a second independent authoritative source |
| Course to Steer | U.S. Coast Guard Auxiliary, *Advanced Coastal Navigation*, 4th ed. (2002), Chapter 7, “Current Sailing,” especially “Determination of a Course to Steer (Current Given)” and “Current Compensation When the SOA Is Prespecified” (PDF lines 4408–4593) | Vector construction, known-current course-to-steer, SOA, and worked examples | One inspected source; second independent authoritative source and convention cross-check still required |
| Distance Off | U.S. Coast Guard Auxiliary, *Advanced Coastal Navigation*, 4th ed. (2002), Chapter 6, “Piloting,” “Angle on the Bow” (PDF lines 3628–3639); includes equations for distance at second bearing and abeam and a numerical example | Doubling-angle and general two-bearing geometry | One inspected source; second independent authoritative source required; other grouped methods need separate verification |
| Draft Survey | North of England P&I Association, *Draught Surveys: A Guide to Good Practice*, Chapter 4, pages 23–26 in inspected extract (PDF lines 36–240) | Hog/sag, first trim correction, sign convention, worked example; a separate inspected search extract also contained density correction | One industry source; independent authoritative source for the selected complete sequence still required |
| Wheel-Over | No qualifying pair inspected yet | None established | Blocked pending source research |

**Important source-quality boundary:** The USCG Auxiliary text is an endorsed training publication for coastal navigation; it is not treated as an official statutory rule or a substitute for ship-specific procedures. The North of England P&I guide is a recognised industry publication, but a second independent source is still required. Informal websites and a second page that merely repeats the same source do not satisfy the independence gate.

### Current Phase 0 status

| Phase | Status | Exit evidence / remaining work |
|---|---|---|
| 0. Baseline and source verification | **Partial** | Repository baseline and exact-head CI recorded. Source matrix started; exact references, second independent sources, method-by-method worked examples, discrepancies and expected-value tests remain. No implementation may start for a method until its gate is complete. |
| 1. Shared explanation architecture | Not started | Wait for Phase 0 source gate and baseline design/test inspection. |
| 2. Route Calculator | Not started | Source gate incomplete. |
| 3. Course to Steer | Not started | Source gate incomplete. |
| 4. Wheel-Over Point | Blocked | No qualifying source pair established. |
| 5. Distance Off | Not started | Source gate incomplete for all selected modes. |
| 6. Draft Survey | Not started | Source gate incomplete for complete correction sequence. |
| 7. Integration and release review | Not started | Dependent on implementation phases. |

### Next Phase 0 actions

- Inspect exact NGA Bowditch sections and printed page numbers for route, rhumb-line, current and distance-off methods.
- Find independent authoritative sources for each calculation mode; record edition, exact page/section, conventions and worked examples.
- Investigate wheel-over methods separately, distinguishing geometric estimate from ship-specific manoeuvring data.
- Define the draft-survey calculation sequence only where two independent sources agree or differences can be explicitly resolved; require user-provided vessel hydrostatic data.
- Add expected-value cases and record source discrepancies before coding.


---

## 2026-12-31 — Owner scope decision: four calculators

- Owner approved proceeding with Route Calculator, Course to Steer, Wheel-Over Point and Distance Off.
- Draft Survey is removed from this PR because of its complexity and dependence on vessel-specific hydrostatic data. Do not implement it in this workstream.
- Wheel-Over Point may include a generic geometric approximation as a handy planning aid. It must be prominently labelled **Approximate estimate — not vessel-specific**, explain idealised constant-radius geometry and limitations, and never imply it replaces approved manoeuvring data or passage-planning/bridge checks.
- Retain a separate vessel-data mode only where the user supplies relevant approved manoeuvring particulars; do not infer or invent vessel data.
- Continue with source verification, test-first implementation, one PR and full regression/preview/review gates. No merge or production deployment is authorized by this decision.

### Revised phase status

| Phase | Status | Notes |
|---|---|---|
| 0. Baseline and source verification | Partial | Baseline CI and initial sources recorded; remaining method-by-method source checks and worked examples are required. |
| 1. Shared explanation architecture | Not started | Build once and reuse across the four calculators. |
| 2. Route Calculator | Not started | Direct/WGS-84, Rhumb Line, Great Circle. |
| 3. Course to Steer | Not started | Both vector modes and explicit current-towards convention. |
| 4. Wheel-Over Point | Not started | Approximate geometric mode approved; vessel-data mode must remain ship-specific. |
| 5. Distance Off | Not started | Implement only independently verified methods. |
| 6. Integration and release review | Not started | Preserve all seven existing calculators, mobile themes and offline PWA. |


---

## 2026-12-31 — Phase 0 continuation: CI whitespace repair and source evidence

**Active PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/48
**Branch:** `feature/five-navigation-calculators`
**Commit:** `5a0e06cc520445ddd2d5e6ae33dd913aee168a81`

### CI repair
- Removed the two trailing spaces from the active PR #48 status lines in this log.
- Exact-head GitHub Actions run #52841231630: static repository checks **passed**, including 169/169 Node tests, static entry point, documentation and `git diff --check`.
- Browser regression job has started; its local Playwright setup and Chromium installation passed. Browser test execution and Cloudflare preview checks are not yet complete.
- No local commands were run because this session has no repository checkout.

### Source evidence inspected
- Route / Great Circle: NGA, *The American Practical Navigator*, Pub. No. 9, Vol. II, 2024, §§902–903 and 913; printed pp. 284–299. Supports rhumb-line characteristics, great-circle definitions, formulae and worked examples. Exact lines around 25569–25583 and 25585–25603; computed example at 26649–26666. GeographicLib / Karney, “Algorithms for geodesics,” *Journal of Geodesy* 87 (2013), DOI 10.1007/s00190-012-0578-z, independently documents ellipsoidal inverse/direct geodesic algorithms and convergence behaviour. Bowditch's spherical great-circle formula is not the WGS-84 ellipsoidal inverse; keep these as distinct calculation methods and label their models.
- Course to Steer: NGA, *The American Practical Navigator*, Pub. No. 9, Vol. I, 2019, §908, printed pp. 161–162; examples for course made good and course to steer (lines 12245–12338). Independent educational source: U.S. Coast Guard Auxiliary, *Advanced Coastal Navigation*, 4th ed. (2002), Chapter 7, “Determination of a Course to Steer (Current Given)” and current-problem categories (lines 4408–4593). Both use set/drift vector construction. Bowditch Example 2: track 095°, current set 170°/2.5 kn, STW 12 kn gives CTS 083.5° and SMG 12.4 kn. Reverse mode still needs a separately transcribed and independently calculated expected-value test.
- Distance Off: U.S. Coast Guard Auxiliary, *Advanced Coastal Navigation*, 4th ed. (2002), Chapter 6, “Piloting,” §6-26, two-bearing running fix and equations for distance off at second bearing and abeam (lines 3629–3637), with a numerical example continuing below. An independent historic U.S. Naval Institute navigation article (1907) confirms doubling-angle and bow-and-beam geometry. Bowditch Vol. II includes vertical-angle distance-off methods and limitations (§502), but does not yet establish a second independent source for every planned bearing method. Do not claim all Distance Off modes source-verified.
- Wheel-Over: D.J. House, *Ship Handling: Theory and Practice*, 1st ed. (2007), section “Wheel over points,” printed pp. 56–57 (PDF lines 1806–1813), states wheel-over point is ahead of waypoint and uses advance/transfer from ship sea-trial/performance data. U.S. Navy NAVEDTRA 14220, *Quartermaster 1 & C* (April 1995), Chapter 11, printed pp. 11-7 onward (lines 9310–9350), defines advance/transfer and explains ship-specific tactical characteristics. These support the vessel-data mode. The generic constant-radius estimate remains explicitly approximate under the owner-approved scope.

### Updated phase status
| Phase | Status | Evidence / remaining work |
|---|---|---|
| 0. Baseline and source verification | Partial | Baseline CI repaired and static checks pass. Source candidates inspected; exact worked-example transcriptions, per-mode independent expected values, distance-off method coverage and discrepancy register remain. |
| 1. Shared explanation architecture | Not started | Await Phase 0 source gates and browser baseline completion. |
| 2. Route Calculator | Not started | WGS-84 ellipsoidal inverse must be distinct from spherical great-circle method; rhumb-line formula and direct/inverse cases need independent expected values. |
| 3. Course to Steer | Not started | Bowditch and USCG Auxiliary sources inspected; both vector modes need independently checked numerical fixtures. |
| 4. Wheel-Over Point | Not started | Ship-data source pair inspected; approximate constant-radius geometry must be separately described/tested and must not be conflated with advance/transfer. |
| 5. Distance Off | Not started | Two-bearing and doubling-angle source inspected; verify each chosen mode independently and narrow modes if source gate is not met. |
| 6. Integration and release review | Not started | Preserve existing seven calculators, theme, mobile and offline behaviour. |

### Scope and branch handling
- Continue PR #48 on `feature/five-navigation-calculators`; do not create a duplicate branch or PR.
- Preserve `build/integration` and its unmerged homepage/Bento work. Its current ancestry is diverged from main (8 commits ahead, 17 behind); do not merge or overwrite it as part of this calculator PR without a separately verified, non-destructive integration plan.
- The approved calculator plan does not authorize a homepage redesign. Add the four calculator entries using the existing catalogue conventions; keep the Bento redesign as preserved separate work.
- Draft Survey remains excluded.


---

## 2026-12-31 — Four navigation calculators: first implementation pushed

**PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/48
**Branch:** `feature/five-navigation-calculators`
**Implementation commits:** `ded3e294ae19b85118fda9120e46eef8cf8cb678`, `a7750e421a4de4351fe8e727e05d653376f1e2bb`, `bbd7a1d53ddcc63225557fc55b90c35d9a701cc2`

### Implemented in the preview branch
- Added a separate local JavaScript module and loaded it from the existing static app shell.
- Added four Navigation catalogue entries without changing the original seven calculator entries.
- Route Calculator: WGS-84 Vincenty inverse, spherical rhumb line and spherical great-circle modes; longitude difference is normalized across the antimeridian; pole and near-antipodal limitations are surfaced.
- Course to Steer: desired-track/current vector solution and forward course-made-good/speed-over-ground vector solution. Current set is labelled as direction towards which water flows; infeasible cross-current is rejected.
- Wheel-Over Point: explicitly approximate constant-radius estimate plus a separate mode using user-entered approved ship-specific advance/transfer data. The generic result is labelled not vessel-specific.
- Distance Off: two-bearing running geometry with input checks for run and relative bearings.
- Each calculator renders a collapsed-by-default Detailed Calculation disclosure with given, find, formula, steps, result, assumptions and source notes.
- Existing theme variables, calculator card styles and local/offline execution are reused. No remote runtime data dependency was added.

### Verification and limitations
- This is an initial implementation, not a release-ready sign-off.
- The source-verification gate is **not complete** for every mode. The in-app references are provisional source notes; they must not be treated as proof that all methods have passed the required two-independent-source and worked-example checks.
- Independent numerical fixtures, automated tests for the new methods, browser interaction tests, mobile/theme/offline preview checks and independent review remain outstanding.
- No local test commands were run in this session. Await the exact-head GitHub Actions run and Cloudflare PR preview before describing this implementation as verified.
- No changes were made to `build/integration`, production configuration or production deployment.


---

## 2026-12-31 — Navigation calculator verification and correction pass

**PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/48
**Branch:** `feature/five-navigation-calculators`
**Starting head revalidated:** `057be9c72693acf86a713eada407e7154d3d5709`
**Target:** `main` (unchanged)

### Baseline and source matrix
- Re-fetched PR #48 and confirmed its existing branch, `main` target and open state. No duplicate PR or branch was created; `build/integration` was not touched.
- Baseline before this pass: 169/169 Node tests passed. The earlier exact-head static check and Workers build passed; the earlier static failure was two trailing spaces in this log and was fixed in commit `057be9c`.
- Added `docs/SOURCE_VERIFICATION_FIVE_CALCULATORS.md` with a method-by-method matrix, exact citations, worked examples, model differences, test fixtures and explicit limitations.

### Implementation corrections
- Replaced the UI-only module with a testable calculation engine that returns both numerical values and a structured calculation trace. The UI renders the engine trace and does not independently recalculate results.
- Route Calculator now provides WGS-84 Vincenty inverse, WGS-84 ellipsoidal Rhumb Line and spherical Great Circle modes. Rhumb Line uses isometric-latitude course geometry and numerical meridian integration, with an exact east-west parallel formula. Decimal degrees, degrees/minutes/seconds and explicit hemisphere selection are supported.
- Corrected Distance Off geometry: range at the second bearing and perpendicular distance abeam are now separate outputs. Added two-bearing, doubling-angle, bow-and-beam, distance-abeam and relative running-fix modes with validation and sign handling.
- Corrected ship-specific Wheel-Over geometry to use signed advance/transfer ATT geometry, including the TransNav worked examples and small-angle/180-degree limitations. The radius mode remains prominently labelled **Approximate estimate — not vessel-specific**.
- Added optional waypoint coordinates for geographic wheel-over positions. Hardened trace rendering so raw waypoint text is not interpolated into HTML.
- Added `navigation-calculators.js` to the Cloudflare asset allowlist, response headers and offline app shell; bumped the shell cache to v6 so the new screens work offline.

### Verification completed in this pass
- `node --test tests/navigation-calculators.test.mjs`: 23/23 passed, including independent Bowditch, USCG, USNO, Karney and TransNav fixtures, blank-input validation and mathematical edge cases.
- `node --test tests/*.test.mjs`: **192/192 passed** on the final local working tree.
- `node --test browser-tests/navigation-calculators.test.mjs`: 2/2 passed for all four screens, disclosures, mode switching, validation, mobile layouts and Light/Bridge Dark themes.
- `node --test browser-tests/offline-pwa.test.mjs`: 3/3 passed, including offline navigation to all eleven calculators and reconnect cache refresh.
- Complete local browser run: **32/32 passed**, including the existing ETA baseline comparisons, responsive/theme checks, pinning and offline/reconnect coverage.
- `npx wrangler deploy --dry-run --outdir /tmp/helm-tools-wrangler-dry-run`: passed; this was a local dry run only and did not deploy or change production.

### Review findings and remaining gates
- Fixed the previous Distance Off output-labelling defect and the missing offline asset deployment rule.
- Near-antipodal WGS-84 inverse remains an explicit rejected case, not a fabricated result. Geographic route intermediates, geographic running-fix coordinates and a turning diagram remain optional scope decisions requiring owner confirmation.
- Final local Node/browser runs and the Wrangler dry run are complete. Exact-head CI, fresh Cloudflare preview verification and independent code/security review remain open after this commit is pushed. No merge or production deployment has been authorized or performed.


---

## 2026-12-31 — PR #48 exact-head CI and preview evidence

- Implementation head `62dfb67c9ddda95b59b28d57f02c52d02f1c989a`: GitHub Actions run [#52948149406](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52948149406) passed Static repository checks, Browser regression checks and Workers Builds: `helm-tools`.
- Fresh Cloudflare preview [051654a3-helm-tools.alfredpanakkal.workers.dev](https://051654a3-helm-tools.alfredpanakkal.workers.dev) identified commit `62dfb67` in the Cloudflare bot metadata. Served `index.html` and `navigation-calculators.js` were byte-compared with the checked-out files successfully.
- The complete browser suite passed **32/32** against that fresh preview, including mobile, Light/Bridge Dark themes, existing calculator regressions and offline/PWA behavior.
- Independent code/security review remains a separate gate. The final PR description records the latest documentation-only head and its corresponding exact-head checks. No merge or production deployment has been authorized or performed.

---

## 2027-01-01 — PR #48 independent-review remediation

**PR:** https://github.com/alfredpanakkal/Helm.Tools/pull/48
**Branch:** `feature/five-navigation-calculators`
**Starting reviewed head:** `7a84bdc06c312c0d012cbaa5f0bfb7f806cee701`

### Changes made

- Tightened Distance Off doubling-angle validation from a broad fixed tolerance to a scale-aware 10^-9-degree tolerance; added the reported small-angle adversarial case and an exact small-angle identity fixture.
- Corrected Course to Steer feasibility handling at the cross-current equality boundary, with a scale-aware floating-point tolerance and a non-negative square-root argument.
- Added a final-result finite-number guard to public calculation methods so extreme finite inputs cannot return Infinity or NaN as navigation results.
- Added a strict Distance Off method whitelist.
- Rhumb-line routes with an exact 180° longitude difference now return an explicit direction-ambiguity error instead of silently selecting west.
- Coordinate parsing now requires decimal lexical tokens, detects the lexical minus sign for negative-zero DMS, and rejects conflicting hemisphere/sign input.
- Unified the new calculator's `hidden` and inline `display` state with the existing global navigation; returning Home clears both states.
- Calculator screens now receive keyboard focus on open and restore focus to the invoking catalogue card on Back.
- Replaced the self-referential running-fix expected value with an independently calculated fixed numerical fixture.
- Added a second independent numerical Great Circle source and fixture: Royal Navy *Admiralty Manual of Navigation*, BR 45(5) Supplement, Annex C, C30 (Dakar–Georgetown). The spherical calculation independently reproduces 2,444.268995 NM and 263.319666°T against the published 2,444.3 NM and 263.3°T.

### Review finding disposition

- F-01, F-02, F-03, F-04, F-05, F-06, F-07, F-08, F-09, F-11 and F-12: code, test or source-evidence remediation committed to this PR branch.
- F-10: source matrix evidence date and Great Circle source row updated; exact final head, CI run and preview evidence will be recorded after the remediation checks complete.
- Browser regression now includes the About → Back → reopen sequence, screen visibility, focus entering the calculator and focus restoration to the catalogue card.

### Verification gate

- All changes are confined to the existing PR branch. `main`, `build/integration` and production configuration have not been changed.
- Exact-head Node, browser, Cloudflare preview and Wrangler dry-run verification are pending CI after the final documentation update.
- No merge, production deployment or production data change has been performed.

### Remediation verification completed — code head `3c424a40ff0218476e513781a494d64be7c2cf4f`

- GitHub Actions [run #563](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53048677843) completed successfully.
- Static repository checks: **197/197 Node tests passed**, static app entry point passed, documentation validation passed, and `git diff --check` passed.
- Browser regression suite: **33/33 passed** against the checked-out revision and **33/33 passed** against the exact-head Cloudflare preview.
- Cloudflare preview for `3c424a4`: https://d603d3bc-helm-tools.alfredpanakkal.workers.dev/ . The workflow resolved the deployed commit and completed the preview browser suite.
- Source matrix now records the second independent Great Circle numerical worked example and this exact-head verification evidence.
- A fresh Copilot review was requested in PR #48 at `3c424a40ff0218476e513781a494d64be7c2cf4f`; no independent review submission has arrived yet.
- The source-matrix and progress-log evidence updates are documentation-only commits after the tested code head. The final documentation head `6384fedbaa807cdeb9b169358941f6f3abf3ee94` passed [GitHub Actions run #565](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53049324097): 197/197 Node tests, 33/33 browser tests on the checkout and 33/33 against its Cloudflare preview. This progress-log correction is documentation-only.
- No merge, production deployment, production configuration change, or `main`/`build/integration` modification was made.


---

## 2027-01-01 — PR #48 documentation alignment and merge preparation

- Updated `README.md` with navigation method models, operational limitations, source-verification and implementation-plan links, and corrected project-file descriptions.
- Updated `AGENTS.md` (the repository's canonical agent instructions; no `agents.mf` file exists) with the two-module architecture, seven core plus four navigation calculator structure, stable-identifier rules, independent numerical fixture requirements and source-verification workflow.
- Updated `PLAN.md` with PR #48 delivered scope, verification evidence, the owner's merge authorization and the explicit no-production-deployment boundary.
- Updated `REVIEW_FINDINGS.md` with the disposition of independent-review findings F-01–F-12 and the independent fresh-context review as a pending post-merge task.
- The prior verified implementation head `78e1e79892bbf007555cd01a389f70f9dbf683ff` passed [run #566](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53049867141): 197 Node tests, 33 local browser tests and 33 Cloudflare-preview browser tests.
- Documentation changes are on PR #48's existing feature branch. Final-head CI must pass before merge.
- Owner has authorized merge into `main` after documentation and CI gates. Independent review remains pending and must not be reported as complete; obtain a separate fresh-context review after merge and record/triage findings in `REVIEW_FINDINGS.md`.
- This is a merge authorization only. No production deployment, Worker configuration, route, domain, secret or DNS change is authorized.


## 2027-01-01 — Homepage icon consistency and compact mobile catalogue

- Audited the four dynamically added Navigation calculator icons against the seven established homepage Tabler badges.
- Standardised the Navigation SVG helper with the shared `tabler-icon` class while retaining the 24 × 24 viewBox, 22 × 22 artwork, 1.75 px currentColor stroke, round caps/joins and decorative accessibility treatment.
- Added a semantic Navigation section heading and applied the existing Passage icon color/background tokens to its four badges; no new icon palette or runtime dependency.
- Reduced mobile catalogue card height and changed all tool cards, including CPA/TCPA, to a compact horizontal icon-and-label layout. The existing two-column sections and desktop layout remain unchanged.
- Preserved calculator IDs, formulas, pinning, menus, theme behavior and navigation.
- Verification pending: Node regression suite, local and Cloudflare-preview browser suite, narrow viewport/theme checks, and exact-head CI.
- No production Worker, route, domain, DNS, secret or deployment changed.


---

## 2027-01-01 — Minimal mobile catalogue implementation

- Owner approved the responsive direction: richer two-column calculator catalogue on desktop and a minimal single-column launcher on mobile.
- Created branch `design/mobile-minimal-catalogue` from main at `649a4cf42c5d9109a301130919563f9f0d3ad0a1`.
- Scoped changes to the existing homepage catalogue CSS, the homepage Playwright layout test, and design/repository documentation. No calculator logic, screen markup, stable IDs, theme mechanism, pinning or offline code is changed.
- Mobile acceptance: one calculator per row, icon plus name only, hidden secondary descriptions and tool counts, compact 56–58 px rows, 48 px menu hit targets, all eleven tools retained, and no horizontal overflow.
- Desktop acceptance: existing two-column cards and descriptions remain visible.
- Verification and PR creation are pending. No production Worker, route, domain, DNS, secret or deployment is changed.


## 2027-01-02 — PR #52 post-merge browser verification correction

- PR #52 merged to `main` as `45caa784e21073d71a68a5e17fbfb422be47baec`.
- Its exact-head PR workflow passed static checks but failed one of 35 browser tests: the skip-link test attempted a pointer click on a link intentionally positioned off-screen until keyboard focus. The other 34 browser tests passed.
- The post-merge `main` workflow passed static checks and the Cloudflare Workers build, but its browser job was skipped by the workflow event condition. This is not browser-suite pass evidence.
- Follow-up branch `fix/post-merge-accessibility-test` corrects the test to Tab to the skip link, assert that keyboard focus reveals it, activate it with Enter, and verify focus reaches the main content target.
- Corrected stale About-screen copy from seven to eleven calculators and added a browser assertion for the displayed count.
- No calculator formulas, inputs, calculation state, stable IDs, theme logic, or production configuration are changed.
- Exact-head verification is recorded below; the final PR head was subsequently rechecked by GitHub Actions run #594.


### PR #53 verification completed — code head `03539be6ae3cb2f690650ebec6489504e6809d31`

- GitHub Actions [run #586](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53203682148) completed successfully on the exact PR head.
- Static/regression checks: **197/197 Node tests passed**, static app entry point and documentation validation passed, and `git diff --check` passed.
- Browser regression suite: **35/35 passed** against the checked-out revision and **35/35 passed** against the deployed Cloudflare preview.
- Cloudflare preview resolved to https://0e301492-helm-tools.alfredpanakkal.workers.dev and was available for the browser run. The preview deployment is isolated; no production deployment was performed.
- The skip-link test now verifies Tab focus reveals the link, Enter activates it, and focus reaches the main content target. The About-screen copy and browser assertion consistently report eleven calculators.
- Focused diff review: only `index.html`, `browser-tests/navigation-calculators.test.mjs`, and this progress log changed; no calculator formulas, field IDs, application state, themes, or production configuration changed.
- No GitHub review submission from a separate reviewer is recorded. This small follow-up has been self-reviewed; it must not be represented as an independent fresh-context review.
- PR #53 remains open and unmerged pending owner merge authorization. No production deployment is authorized.


### PR #53 verification — code head `6e954bc26a7a0252973be4b82d3bd0ac4bf7b9ce`

- GitHub Actions [run #594](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53243962482) completed successfully on this code head.
- Static repository checks passed, including **197/197 Node tests**, app-entry validation, documentation validation and `git diff --check`.
- Browser regression checks passed locally and against the deployed Cloudflare preview. Both browser runs completed **35/35 tests**; keyboard skip-link activation, focus return, mobile/theme layout, offline/PWA and calculator regression coverage passed.
- Cloudflare deployed an isolated PR preview. No production deployment or production configuration change was made.
- The application/test changes remain limited to `index.html` and `browser-tests/navigation-calculators.test.mjs`; no calculator formula, input ID, calculation state, theme logic, persistence or production configuration changed.
- Review limitation: no separate GitHub reviewer submission exists. The changes received a focused self-review; this is not represented as an independent review or assistive-technology certification.
- A later documentation-only commit updates this verification record; its CI status is tracked on PR #53. PR #53 remains open and unmerged.
