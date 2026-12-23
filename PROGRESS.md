# Helm Tools — Progress

**Plan:** `PLAN.md` (conversation-provided; checked against `index.html` at `45af9d4`)
**Repository:** `alfredpanakkal/Helm.Tools`
**Default branch:** `main`
**Integration branch:** `build/integration` (created from `main`)
**Current phase branch:** `phase/6-mobile-usability`
**Last updated:** 2026-12-23

## Execution rules

- Preserve the existing static, single-file architecture.
- Do not change formulas.
- Keep both existing themes; no redesign or new features.
- Make the smallest changes needed to satisfy the plan.
- Execute phases autonomously under the latest user instruction; record decisions and blockers here.
- Never claim a command, test, build, preview or deployment passed unless its output was observed.
- Stop before destructive actions, production database/security changes, spending, hosting/domain/environment changes, or use of unprovided credentials.

**Ruling — approval gate:** The supplied `PLAN.md` says to stop for approval after every step. The latest execution request explicitly authorises completing all remaining phases without asking for continuation. I will follow the latest request and continue autonomously, while retaining the plan's scope and verification requirements. Cost if wrong: the user may have expected the earlier per-step approval gate; no irreversible or production-side action is implied by this ruling.

## Phase status

| Plan step | Status | Evidence / remaining work |
|---|---|---|
| Step 0 — Baseline | Partial | `BASELINE.md`, this log and PR CI are committed on `phase/0-baseline`. CI run #3 passed the app entry, README and diff whitespace checks. The merge gate remains blocked because no Cloudflare Pages project or PR preview deployment is available; production HTTP 200 is not a substitute. |
| Step 1 — CPA/TCPA bad input | Done — PR #12 CI run #63 passed the 60-minute observation-gap regression; 2358→0004 remains valid and 0836→0830 is rejected with no result. | Added exact four-digit HHMM parsing; required own-ship course/speed and all target observation fields; bearing/range/time validation; invalid input clears results and shows the target/field error; midnight crossing remains valid. TDD evidence: PR #6 run 6 failed 6 tests (1 passed) against old code; run 7 exposed an over-escaped regex; run 8 passed all 7 tests and all static checks. Formula math unchanged. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/6 (open; stacked on PR #5). |
| Step 2 — ETA and Waypoint time zones | Done | Local UTC offset is populated from the device and remains editable; arrival offset starts blank; both inputs use 15-minute steps and validate quarter-hour increments; results include explicit UTC offsets, which are also included in table-based sharing. Verified +5:45, -3:30 and +00:00 formatting, ETA example 23 Dec 16:21 local UTC+06 to arrival UTC+10 at 1340 Nm / 10.5 kt = 03:58 29 Dec 2026 UTC+10:00, and waypoint ETA output. TDD RED run #16: 6 timezone tests failed because the timezone helpers were absent; final run #18 passed all 13 tests and static checks. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/7 (open; stacked on PRs #5 and #6). |
| Step 3 — ETA and Waypoint bad/old results | Done — PR #12 CI run #63 passed the >200-row rejection and exactly-200-row acceptance tests; no partial results are rendered for invalid intervals. | Both calculators now clear result tables before validation, reject empty/invalid dates, and show field-specific errors. ETA no longer substitutes a blank speed interval with 1. Waypoint validation checks every leg before calculating; any incomplete/invalid leg suppresses all route ETAs and totals to avoid time-shifting later legs. Shared duration formatting rounds total minutes first, carrying 60 minutes into hours and hours into days. TDD RED run #20: 6 failures, 13 passes against previous implementation; final run #22 passed all 19 tests and static checks. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/8 (open; stacked on PRs #7, #6 and #5). |
| Step 4 — Other calculator validation | Done | Speed validates required distance/time, nonnegative days, 0–23 hours and 0–59 minutes; all-zero time is rejected. Interpolation validates required numeric/time components, nonnegative values, angle bounds and distinct reference endpoints. Anchorage requires positive ship length and nonnegative whole shackles; zero shackles remains valid. Wind validates only active-mode inputs, course/direction bounds and required speeds; zero course and zero wind/ship speeds remain valid. Invalid wind clears output and stale vector plot. TDD RED run #26: 5 failures, 21 passes; final run #28 passed all 26 tests and static checks. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/9 (open; stacked on PRs #8, #7, #6 and #5). |
| Step 5 — Clear and Delete | Done | Clear now asks for confirmation and empties editable inputs instead of setting numeric fields to zero; readonly format and precision slider are preserved. Removed static sample values from all seven calculators and replaced them with placeholders; ETA/Waypoint current date and local timezone remain device-derived, arrival zone stays blank. Waypoint and target screens start without sample rows; added one-step Undo for removals and retained any validation warning alongside the undo action. TDD RED run #30 exposed missing confirmation/undo/default cleanup; run #31 exposed a test selector mismatch; final CI run #32 passed all 38 tests and static checks. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/10 (open; stacked on PRs #9, #8, #7, #6 and #5). |
| Step 6 — Mobile use | Partial | PR #12 CI run #63 passed static checks for a 48px minimum button height and 360px Starboard/Port selector layout. Actual browser viewport checks and real-device keyboard/touch checks remain outstanding. | Static checks confirm 48px minimum button/input height, 48px remove/wind controls, shrinkable input columns, device-width viewport metadata, existing 360/760/1024 CSS breakpoints, numeric HHMM keypad and signed quarter-hour timezone fields. Strengthened input-border contrast to 3.44:1 dark and 3.09:1 light; muted labels measure 4.92:1 dark and 5.95:1 light against card backgrounds. CI run #54 passed all 44 tests, full inline-script syntax parsing and static checks. **Not verified:** actual browser layout, horizontal overflow, touch hitboxes, keyboard rendering and full contrast at 360/390/768/1440 in both themes; no PR preview is available, and production still serves the pre-change deployment. No speculative layout changes made. PR: https://github.com/alfredpanakkal/Helm.Tools/pull/11 (open; stacked on PRs #10, #9, #8, #7, #6 and #5). |
| Final review | Partial | Reviewed the complete single-file app and all inline HTML sinks. Found and fixed user-controlled waypoint/target name injection with `escapeHtml`; added regression tests. Added full inline-script syntax parsing and valid-output baseline checks. `REVIEW_FINDINGS.md` records fixed and blocked items. A fresh-context reviewer and `/code-review`/`/security-review` commands are unavailable in this environment. Final PR to `main`, merge and production verification are blocked until a PR preview can be provided or explicitly authorised. |

## Step 0 — repository inspection

- GitHub repository is public; default branch is `main`.
- Main HEAD at inspection: `45af9d4944fdae264bdec4b612bbf4f5d966c283`, matching the plan's stated baseline.
- Open PRs: none.
- Existing branches: `chore/project-foundation`, `design/taste-skill-helmology-ui`, `fix/cloudflare-headers-format`, `fix/html-head-newline-rendering`, `main`. No `build/integration` branch existed; created from `main`.
- Existing branches were left untouched; their histories were inspected. The design branch is already represented by merged PR #2 and later main commits; the two fix branches are ancestors of main.
- `README.md` read. It confirms one static `index.html`, no framework, no runtime dependencies, no install/build step, and direct Cloudflare Pages deployment from repository root.
- `AGENTS.md`, `CLAUDE.md`, `package.json`, and existing `PROGRESS.md` are absent on main.
- No `.github/workflows` directory exists on main, so no PR CI is configured.
- Git clone was attempted but failed because the execution runtime could not resolve `github.com`. Repository inspection continued through the GitHub connector. Local commands cannot currently be run against a checkout; this is an execution limitation, not a test pass.
- Production was fetched live with Firecrawl: HTTP 200; all seven calculators present. See `BASELINE.md` for observed outputs.

## CI baseline and limitation

PR CI is now configured for pull requests and pushes to `build/integration`. The initial CI run failed twice for diagnosed reasons (shallow checkout omitted the base SHA; then Markdown hard-break trailing spaces); run #3 passed all three static checks. No Cloudflare Pages projects are listed in the connected account. The account has a `helm-tools` Worker, whose latest deployment is dated 2026-12-17; no preview deployment for this PR exists. Production is reachable, but preview verification remains blocked. No hosting configuration was changed.

## Change log

- 2026-12-23: Created `build/integration` from `main`.
- 2026-12-23: Created `phase/0-baseline` from `build/integration`.
- 2026-12-23: Recorded repository, source and live baseline. No application code changed.
- 2026-12-23: PR #5 CI run 1 failed because the default shallow checkout omitted the PR base SHA; job logs confirmed `fatal: bad object`. Added `fetch-depth: 0`.
- 2026-12-23: PR #5 CI run 2 reached `git diff --check` and failed on Markdown hard-break trailing spaces in `BASELINE.md` and `PROGRESS.md`. Removed the trailing spaces.
- 2026-12-23: PR #5 CI run 3 passed: app entry point, README and diff whitespace checks.
- 2026-12-23: Read-only Cloudflare inspection found no Pages projects and a `helm-tools` Worker whose last deployment was 2026-12-17. No PR preview deployment is available to verify; production HTTP 200 is not a substitute. Phase 0 PR remains open pending the preview gate.
- 2026-12-23: Opened stacked PR #6 for Step 1. Regression tests were observed failing against the original implementation (run #6: 6 failures, 1 pass). First implementation CI run (#7) caught an over-escaped HHMM regex; corrected it. Final CI run #8 passed all 7 tests plus static repository checks. Step 1 implementation complete; PR not merged because the preview gate remains unavailable.
- 2026-12-23: Opened stacked PR #7 for Step 2. Timezone tests were run RED against the original code (run #16: 6 failures, 7 passes); after implementing device-derived local offsets, blank arrival zone, quarter-hour validation and UTC-labelled ETAs, run #18 passed all 13 tests and static checks. Step 2 implementation complete; PR not merged because the preview gate remains unavailable.
- 2026-12-23: Opened stacked PR #8 for Step 3. RED run #20 produced 6 failures and 13 passes against the previous ETA/Waypoint code. Added stale-result clearing, strict date and numeric validation, incomplete-leg suppression, and rounded-duration carry. Final CI run #22 passed all 19 tests and static checks. Step 3 implementation complete; PR not merged because the preview gate remains unavailable.
- 2026-12-23: Opened stacked PR #9 for Step 4. RED run #26 had 5 failures and 21 passes against the previous implementation. Added required-field/range validation and result clearing to Speed, Interpolation, Anchorage and Wind while preserving meaningful zero values. Fixed test-harness status element omissions and ensured the wind diagram clears on invalid input. Final CI run #28 passed all 26 tests and static checks. Step 4 implementation complete; PR not merged because the preview gate remains unavailable.
- 2026-12-23: Opened stacked PR #10 for Step 5. RED run #30 showed missing confirmation, sample initialiser rows and undo handlers; run #31 identified a test stub mismatch. Implemented confirmed clearing, empty operational inputs, no sample waypoint/target rows, and one-step undo. Final CI run #32 passed all 38 tests and static checks. Step 5 implementation complete; PR not merged because the preview gate remains unavailable.
- 2026-12-23: Opened stacked PR #11 for Step 6. Static tests initially failed for 44px touch controls and missing input-row shrink rules. Added 48px minimum hit areas, strengthened input borders to 3:1 or better in both themes, and requested numeric keypad for HHMM. Final CI run #54 passed all 44 tests and static checks. Actual viewport/browser checks remain blocked by missing preview deployment; this phase is Partial, not Done.
- 2026-12-23: Whole-codebase self-review identified unsafe HTML interpolation of user-entered waypoint/target names in dynamic rows and maneuver recommendations. Added `escapeHtml` at all name sinks and regression tests. Added an inline-script syntax test and valid-output baseline checks for Speed, Interpolation and Anchorage. Latest PR #11 CI run #49 passed all 44 tests plus static checks. No production deploy or `main` change was made.


## Step A — approved corrective fixes

**Owner-approved limits (2026-12-23):**
- CPA/TCPA observation gap: maximum 60 minutes after midnight rollover is applied.
- ETA result table: maximum 200 generated rows.

**Implementation branch:** `phase/7-step-a-corrective-fixes`, based on `phase/6-mobile-usability`.

| Fix | Commit | Regression coverage | Status |
|---|---|---|---|
| Reject CPA/TCPA gaps over 60 minutes | `540613b196cf8a82667c2f8938812941300f21e2` | 0836→0830 rejected; existing 2358→0004 midnight test retained | Implemented; PR #12 CI run #63 passed (48/48 tests) |
| Reject ETA intervals producing over 200 rows | `2b31710980c1788de027d1ae3538fe553080008a` | Tiny interval rejected; exactly 200 rows accepted | Implemented; CI pending |
| Enforce 48px minimum button height | `ac2bd2c28770c1212fdfea9485680b7ae520ef66` | Static CSS regression check | Implemented; CI pending |
| Keep Starboard/Port visible at 360px | `8cbb0a1f12c93d7ac9442a0891ef97dc0389fefd` | Static narrow-screen selector/layout check | Implemented; CI pending |

No calculator formulas were changed. Step A implementation and regression checks are complete: GitHub Actions PR run #63 passed all 48 tests, the static app entry-point check, README check and diff whitespace check. The exactly-200-row test input was corrected after run #61 exposed that the original input actually generated 201 rows because the existing renderer includes a +0.001 upper-bound tolerance; no production calculation code or formulas were changed for that test correction. Browser and real-device verification remain separate later gates.
- 2026-12-23: Owner approved Step A limits of 60 minutes for CPA/TCPA observation gaps and 200 ETA rows. Created `phase/7-step-a-corrective-fixes` stacked on `phase/6-mobile-usability`; implemented four isolated commits with corresponding regression tests. CI and browser verification pending.
- 2026-12-23: PR #12 opened against `phase/6-mobile-usability`. GitHub reports it open and mergeable. Actions run/status queries for the latest head returned no run/check. Cloudflare bot reported its helm-tools production-environment build failed and was not deployed; preview URL empty. Production was not changed. Step A remains unverified pending executable test evidence.
- 2026-12-23: Step A verification completed. Run #61 exposed an incorrectly specified exactly-200-row boundary fixture (the current inclusive loop produced 201 rows); corrected the fixture to use an exact 200-row range without changing production calculation logic. PR run #63 passed 48/48 tests and all static checks. Step A fixes are now CI-verified; PR #12 remains open pending preview and independent review.
- 2026-12-23: Step 0 refreshed. `PLAN.md`, `AGENTS.md` and `CLAUDE.md` are absent on the current branch; the approved plan is the conversation-provided plan plus the amendment. README confirms a static single-file app with no dependency install/build step. Git clone from this runtime failed DNS resolution for github.com; GitHub Actions provides the executable Node test evidence. Branches include `build/integration` still at baseline `45af9d4` and phase branches 0–7. PRs #5–#12 are open, unmerged and have no submitted reviews. CI workflow is configured for PR/push to `build/integration` and `phase/**`.
