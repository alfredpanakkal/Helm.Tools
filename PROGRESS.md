# Helm.Tools — Progress

**Last updated:** 2026-12-24
**Working branch:** build/integration
**Integration head after PR #13:** f3d3b4002504def965a594a84a6484e7e172f275
**PR #13 merge commit:** f3d3b4002504def965a594a84a6484e7e172f275
**PR #13 verified code head:** efeba209011a4e26f582cc6a763f68928794fcf9
**Final release PR:** [#14 — Helm.Tools integration to main](https://github.com/alfredpanakkal/Helm.Tools/pull/14)
**PR #14 code head verified:** 577353806116a1b1448c4a5ccb31f99fcfecb9c7
**Step A PR:** [#12 — Corrective fixes](https://github.com/alfredpanakkal/Helm.Tools/pull/12)
**Review follow-up PR:** [#13 — CPA critical-target prioritization](https://github.com/alfredpanakkal/Helm.Tools/pull/13)

## Current status

| Phase / gate | Status | Evidence / remaining work |
|---|---|---|
| 0. Baseline | Done | Read PLAN.md, PROGRESS.md, README, git history, branches and open PRs; AGENTS.md and CLAUDE.md are absent. Integration baseline run #51360107064 passed 51 regression tests. Latest PR #13 run #51419007451 passed 65 regression tests and 5 browser tests. Cloudflare Preview build succeeded for the verified head. No app build, lint or type-check scripts are configured; the static app has no production build step. |
| 1. CPA/TCPA | Done | Strict HHMM and required-field validation; 60-minute maximum gap after midnight rollover. 2358→0004 remains valid; 0836→0830 is rejected with no result. |
| 2. Time zones | Done | Device-derived editable local offset, blank arrival offset, quarter-hour support and explicit UTC labels. |
| 3. ETA / Waypoint | Done | Date/input validation, incomplete-route suppression, duration rounding and 200-row ETA cap. |
| 4. Other calculators | Done | Speed, Interpolation, Anchorage and Wind required-field/range validation. |
| 5. Clear/Delete | Done | Confirmation before clearing, empty initial calculator fields and Undo for removed waypoints/targets. |
| 6. Mobile usability | Partial | All visible buttons pass the 48px browser threshold using a 49px CSS minimum; Starboard is fully visible at 360px. Real-phone keypad, minus/decimal, Clear, Undo and Share checks remain owner-device tests. |
| Step A corrective fixes | Done | Four fixes and four regression tests in PR #12. No calculation formulas changed. |
| Whole-codebase review follow-up | Done in code; PR #13 merged | Fixed mixed-unit critical-target prioritisation and zero-range validation. PR #13 merged into integration as f3d3b4002504def965a594a84a6484e7e172f275. Integration run #51419348526 passed 65 regression tests and 5 browser tests. |
| Separate preview Worker | Done | Isolated Worker helm-tools-preview-step-a, version eadbddf9-f103-4b10-836d-6760057a0a18. No custom domain or production route. |
| Desktop browser verification | Done (CI) | Integration run #51419348526 passed all 5 Playwright browser tests against the checked-out integration revision served locally. Responsive matrix covers seven calculators, four viewport widths and two themes. Cloudflare Preview for the merged PR head succeeded separately; preview UI was not manually inspected in a connected browser session. |
| Real phone / iPhone Safari | Not started | No attached Android/ADB device or iPhone Safari session is available in this environment. |
| Independent review | Open | An @copilot independent whole-codebase review request is posted on PR #14 (comment 8006052290); no independent review response has arrived. This assistant's review is not independent. |
| Additional CPA review findings | Fixed in PR #13 | Mixed-unit risk ranking corrected. Zero-range target observations are now accepted as valid close-contact data; negative ranges remain rejected. Test-first regression confirmed the old behaviour failed before the fix. |
| Phase PR reviews / merging | Done | PRs #5–#13 are merged into build/integration. PR #13 used a merge commit; no force-push or history rewrite. Integration CI run #51419348526 passed 65 regression tests and 5 browser tests. |
| Final PR / production release | In progress | Final PR #14 is open from build/integration to main. PR-triggered run #51419933577 passed 65 regression tests and 5 browser tests; Cloudflare Workers Builds reported the PR deployment as Deployed, but its metadata states `Preview URL unavailable`; the listed direct workers.dev URL has not been manually verified. Independent review and real-device gates remain open; do not merge. main remains at 45af9d4944fdae264bdec4b612bbf4f5d966c283. |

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


## 2026-12-24 ETA polish takeover baseline

**Current plan:** `docs/superpowers/plans/2026-12-24-eta-calculators-polish.md` (design: `docs/superpowers/specs/2026-12-24-eta-calculators-polish-design.md`). This is a follow-up visual/usability workstream; the historical validation/release phases above remain historical records.

| Phase / gate | Status | Evidence / remaining work |
|---|---|---|
| Previous validation phases 1–5 | Done | Existing `PLAN.md` and merged PR history document the calculator validation, timezone, other-calculator, and Clear/Undo work. |
| Existing compact ETA layout | Done | Existing `tests/eta-mobile-layout.test.mjs` and CI history cover the ETA compact grid, semantic result table, collapsible sections, and shared time-format toggle. |
| Existing compact Waypoint ETA layout | Done | Existing `tests/waypoint-eta-mobile-layout.test.mjs` covers compact voyage fields, dynamic leg classes, and result table structure. |
| Existing ETA calculation safety | Done | Existing `tests/eta-validation.test.mjs` covers date validation, incomplete routes, duration rounding, and the 200-row limit. |
| New ETA polish Phase 1 — ETA input craft | Not started | Planned test-first work for unit treatment, alignment, and focus-visible states. |
| New ETA polish Phase 2 — Waypoint input craft | Not started | Planned test-first work for dynamic leg grouping, unit treatment, and long-name behaviour. |
| New ETA polish Phase 3 — Results presentation | Not started | Primary focus: alignment, type hierarchy, empty states, and visible update feedback. |
| New ETA polish Phase 4 — Shared controls/theme | Not started | Verify time-format and timezone controls in Light and Bridge Dark. |
| New ETA polish Phase 5 — Responsive/regression | Not started | Full 360/390/412/430/768/1440px matrix in both themes; exact calculation-output equivalence. |
| Local checkout / install / test commands | Blocked | This execution environment has no repository checkout or git working tree (`/` is not a repository). The GitHub connector can inspect and write repository files, but cannot run local `npm install`, Node tests, lint, type-check, or build commands. Do not claim local checks passed. Use CI after changes; local checks remain unavailable unless a checkout/runtime is provided. |
| Lint / type-check / production build | Not applicable | The repository is a static single-file HTML/CSS/JS app; no lint, TypeScript, or production build scripts are configured. |
| Branch and PR state | Updated | `build/integration` was a direct ancestor of `main` and 4 commits behind. It was fast-forwarded safely to `main` at `16b2fe9202ba3b83125802773834642c43060dbf` using an expected-head check; no force-push or history rewrite. There were no open PRs at takeover. |
| Baseline CI | Done (remote evidence) | Main push run [#51629408143](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51629408143) completed successfully on `16b2fe9`. Static repository checks passed; the browser regression job was skipped on this main push. The previous integration push run [#51627213222](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51627213222) passed on the old integration head before fast-forward. |

### Step 0 decisions and limitations

- `README.md` confirms a single-page static app; `index.html` contains all calculator UI and calculation code.
- `package.json` pins only development tools: Playwright 1.66.1 and Wrangler 4.177.0. The application has no runtime dependencies.
- `AGENTS.md` and `CLAUDE.md` are absent on `main`.
- Existing relevant tests are `tests/eta-mobile-layout.test.mjs`, `tests/waypoint-eta-mobile-layout.test.mjs`, `tests/eta-validation.test.mjs`, `tests/timezone.test.mjs`, and `browser-tests/preview-browser.test.mjs`.
- `calculateETA()` begins near source offset 107758 and `calculateWaypointETA()` near 128184 in the 200,303-character `index.html` at baseline. Changes must remain presentation-only.
- No source code, dependencies, production Worker settings, routes, domains, secrets, or environment settings have been changed in this takeover.


## Repository agent instructions added — 2026-12-24

Created repository-level guidance because neither file existed at the baseline:
- `AGENTS.md` — shared instructions for all coding agents: project architecture, plan authority, test-first workflow, verification commands, Git/PR rules, security/deployment boundaries, and evidence-based handoff.
- `CLAUDE.md` — Claude Code entry point that requires reading `AGENTS.md` and adds concise execution-specific rules without duplicating or overriding repository-wide policy.

Both files are intentionally aligned with the existing static architecture and the current ETA-only follow-up plan. They explicitly state that lint, type-check, and app production build are not configured, distinguish local browser checks from deployed preview verification, and prohibit unapproved production configuration changes. Added to the existing documentation PR #23; no application code or deployment settings changed.


## 2026-12-25 autonomous takeover — Step 0 baseline

### Authority and scope check
- Authoritative plan: PLAN.md and its referenced ETA polish plan at docs/superpowers/plans/2026-12-24-eta-calculators-polish.md.
- The repository plan authorizes only the ETA by Speed Interval and Waypoint ETA polish phases. It explicitly excludes a broad application redesign and unrelated calculator changes.
- Open PR #25 (feat/ports-inspired-homepage) is a separate homepage/theme redesign. Its About icon and sun/moon icon requirements were discussed in chat but are not included in the authoritative plan files. Per the owner's plan-authority rule, those items are not treated as implementation scope in this takeover. The mismatch is recorded here; no PR #25 changes are merged or discarded.
- README.md identifies the static single-file app, seven calculators, Node built-in test suite, Playwright browser tests, and Cloudflare Worker hosting.
- AGENTS.md and CLAUDE.md are present on build/integration (they were absent from main at the initial check) and should be followed for integration work.

### Branch and PR baseline
- main latest inspected commit: 71a6411e1f8da0e6ca954f0e36294757c8932aba.
- build/integration exists and was reused. GitHub compare reports it is 9 commits ahead and 2 commits behind main (diverged). Do not force-update or rewrite the integration branch. Bring it up to date through a normal merge PR after checking the two incoming commits and mergeability.
- PR #25 is the only open PR returned by the repository open-PR search. It is not part of the authoritative ETA polish plan.
- No PR was merged and no production deployment/configuration was changed during this baseline inspection.

### Verification baseline and environment
- Repository README documents node --test tests/*.test.mjs and Playwright browser checks.
- The current execution container is not a Git checkout; local npm install, Node tests, Playwright, lint, type-check and production build cannot be run here. Do not report them as passed.
- The repository is a static HTML/CSS/JavaScript application. No lint, TypeScript/type-check, or application production-build scripts are configured; these checks are not applicable unless repository configuration changes.
- Latest documented integration verification in the existing progress history: CI run #51626810922 passed 78 regression tests and 10 browser tests on the earlier integration revision. This is historical evidence, not a fresh run for the current branch head.
- A fresh CI run for the exact current integration head still needs to be triggered/confirmed after branch synchronization.

### Phase status at takeover
| Plan item | Status | Evidence / remaining work |
|---|---|---|
| Phase 0 — Baseline and branch setup | Partial | Repository docs, plan, branch names, open PRs and README inspected. Integration diverges from main by 9 ahead / 2 behind; fresh exact-head CI not yet confirmed; local execution unavailable. |
| Phase 1 — ETA input craft | Not started | Add failing tests first; then scoped ETA input presentation changes. |
| Phase 2 — Waypoint ETA input and dynamic-leg craft | Not started | Add failing tests first; then scoped waypoint presentation changes. |
| Phase 3 — Results presentation | Not started | Test-first result hierarchy, empty states and update feedback. |
| Phase 4 — Shared controls and theme consistency | Not started | Test-first 12H/24H and shared-control theme states; preserve timezone and persistence. |
| Phase 5 — Responsive verification and handoff | Not started | Full six-width, two-theme matrix, exact calculation-output equivalence, full review and release gates. |
| Independent fresh-context review | Open | No independent review evidence is available in this session. |
| Physical-device verification | Open | Requires owner/device testing; do not claim completed. |
| Production release | Blocked | No production changes permitted until all plan gates pass. |

### Decisions
- Preserve the existing build/integration branch and its unmerged work; do not force-push, reset, or rebase.
- Before implementation, inspect the two commits present on main but absent from integration and synchronize through a normal PR/merge.
- Execute only the authoritative ETA polish workstream unless the owner updates the repository plan to include PR #25 homepage/theme changes.
- No source code or dependency changes were made as part of this baseline record.


### Step 0 follow-up — integration synchronization PR
- Opened [PR #26 — Sync integration with latest main](https://github.com/alfredpanakkal/Helm.Tools/pull/26), with main as head and build/integration as base, to preserve integration-only work while bringing in the two missing main commits.
- GitHub initially reports the PR as not mergeable. No PR review threads or review submissions are present, and no pull_request workflow run was returned for the main head SHA. Do not merge until GitHub reports a clean mergeable state and CI evidence is available.
- PR #26 contains 2 commits and 5 changed files (498 additions, 17 deletions). Its conflicts/diff must be inspected and resolved without rewriting or discarding integration-only work. The available connector session does not provide a local checkout or merge-conflict resolution runtime.
- Phase 0 remains Partial. The next safe action requires a repository checkout/CLI or a GitHub merge-conflict resolution path; do not proceed with implementation branches from the unsynchronized integration head.


## 2026-12-25 owner instruction — single implementation PR

- Owner clarified that separate PRs are not required for each phase. Execute the five ETA polish phases sequentially on one branch and keep all implementation, tests, and documentation in one PR targeting `build/integration`.
- Keep the PR open and unmerged. The owner will decide when to merge. Do not create phase PRs or a duplicate release PR for this workstream.
- Updated `AGENTS.md` and the authoritative ETA implementation plan to reflect this workflow.
- Created working branch `feat/eta-calculators-polish` from the current `build/integration` head. No merge, close, force-push, deployment, or production configuration change was performed.
- Existing PR #25 (Ports-inspired homepage/theme work) and PR #26 (integration/main synchronization) remain open and untouched.
- Current branch synchronization constraint: `build/integration` is 11 commits ahead and 2 commits behind `main`. PR #26 remains open; GitHub previously reported it as not mergeable. Do not rewrite history or merge it. The ETA implementation branch preserves the integration head and can be reviewed as one workstream, but final integration readiness remains dependent on resolving the existing branch divergence through an owner-approved merge path.
- Execution environment limitation: the connected GitHub tools can inspect and commit repository files, but there is no local repository checkout available for running Node or Playwright commands in this session. CI evidence must be obtained from GitHub Actions after pushing changes; no test is claimed passed without inspecting its run.
- Phase status remains unchanged until test-first implementation and exact verification evidence are available.
