# Helm.Tools — Progress

**Last updated:** 2026-12-23
**Current branch:** phase/7-step-a-corrective-fixes
**Current PR:** [#12 — Step A corrective fixes](https://github.com/alfredpanakkal/Helm.Tools/pull/12)

## Current authoritative status

| Phase / gate | Status | Evidence / remaining work |
|---|---|---|
| 0. Baseline | Partial | README, history, branches, open PRs and project records inspected through GitHub. PLAN.md has now been created from the approved conversation plan. No AGENTS.md or CLAUDE.md exists on the branch. Local clone failed because this runtime could not resolve github.com; no local dependency install/build was possible. |
| 1. CPA/TCPA | Done | 60-minute post-rollover gap guard. 2358→0004 remains valid; 0836→0830 is rejected with no result. |
| 2. Time zones | Done | Device-derived editable local offset, blank arrival offset, quarter-hour support and explicit UTC labels. |
| 3. ETA / Waypoint | Done | ETA row preflight rejects over 200 rows before rendering; waypoint/date/input validation remains covered. |
| 4. Other calculators | Done | Speed, Interpolation, Anchorage and Wind validation. |
| 5. Clear/Delete | Done | Confirmation, empty initial calculator fields and Undo for removed waypoints/targets. |
| 6. Mobile usability | Partial | Button CSS minimum raised to 49px for a 48px physical-layout margin; Starboard selector receives 112px at <=380px. Automated desktop browser matrix is running against the current pinned preview. Real-phone input/keyboard checks remain outstanding. |
| Step A corrective PR | Implemented; CI verification in progress | Four isolated fixes and tests are in PR #12. Static CI for current head passed; latest Playwright preview run is still in progress. |
| Separate preview Worker | Done | Temporary Worker helm-tools-preview-step-a, version eadbddf9-f103-4b10-836d-6760057a0a18, preview URL below. It has no custom domain and is separate from production. |
| Desktop browser matrix | Partial | CSS-only matrix: 56/56 calculator/viewport/theme combinations showed no horizontal overflow or undersized rounded button dimensions. Current Playwright run checks actual app navigation, button bounds, CPA and ETA. |
| Real phone / iPhone Safari | Not started | No connected Android device/ADB target or iPhone Safari session is available in this environment. Owner device check is still required. |
| Independent review | Not started | An @copilot independent-review request was posted on PR #12; no review response has arrived. This assistant's source review is not an independent review. |
| PR review / merge | Not started | PRs #5–#12 remain open and unmerged. #5–#11 target build/integration and are stacked in phase order. PR #12 is stacked on phase 6. |
| Final PR / production | Not started | main and build/integration remain at baseline 45af9d4. No production deployment or production Worker change has occurred. |

## Baseline and tooling

- Original repository is a static single-file app with seven calculators.
- At initial inspection there was no package manifest, lint/type-check command or production-build command.
- package.json now contains only the pinned dev-only Playwright dependency (1.66.1) for preview browser tests. The application still has no runtime dependencies.
- Node regression tests run in GitHub Actions using node --test tests/*.test.mjs.
- Current static GitHub Actions run #79 passed all 48 regression tests and the static entry-point, README and whitespace checks.
- No configured lint, TypeScript check or production build exists; do not report these as passed or invent a build command.
- git clone could not run in this execution environment because DNS resolution for github.com failed. GitHub API and Actions were used for repository inspection and test evidence.

## Step A implementation

Owner-approved limits:
- CPA/TCPA maximum observation gap: 60 minutes after midnight rollover.
- ETA maximum generated rows: 200.

Four corrective commits are in PR #12:
1. CPA/TCPA rejects a post-rollover gap over 60 minutes.
2. ETA preflights the same speed-stepping rule and rejects row 201 before rendering.
3. Every button has a 49px CSS minimum to ensure the rendered height remains >=48px despite fractional rounding.
4. Apparent-wind row stacks at <=380px and the Starboard/Port selector is 112px wide.

No calculation formulas were changed. The first exactly-200 ETA test fixture was corrected after CI showed that its original values actually generated 201 rows under the existing maxSpeed + 0.001 loop tolerance. The renderer's formula/stepping rule was not changed.

## Preview deployment

- Temporary Worker: helm-tools-preview-step-a
- Current version ID: eadbddf9-f103-4b10-836d-6760057a0a18
- Preview URL: https://eadbddf9-helm-tools-preview-step-a.alfredpanakkal.workers.dev/
- Pinned app source commit: 653a87295a3c58863859ca7db191aeb1b10d26fb
- No custom domain, DNS record or production Worker configuration was changed.
- The proxy overrides the restrictive CSP sent by raw.githubusercontent.com with a preview-specific policy and sets X-Robots-Tag: noindex, nofollow.

## Cloudflare Git build trigger — open blocker

Cloudflare's existing Git build trigger for the phase-7 branch uses npx wrangler preview, has an empty build command and has no Wrangler config in the repository. Its logs fail with:

Your Wrangler configuration is missing a previews block to run this command.

Cloudflare reports the build as Failed / Not deployed; no production deployment occurred. The separate temporary Worker and Playwright preview are being used for verification. Fixing the Git build trigger requires a Wrangler static-assets/preview configuration or an account-level trigger change; that is a hosting/deployment configuration change and requires owner approval before applying.

## Remaining release gates

1. Finish the current Playwright run against the latest preview version and fix any real browser failures.
2. Owner tests on a real phone: numeric HHMM keypad, minus/decimal timezone entry, Clear, Undo and Share; iPhone Safari if available.
3. Obtain independent fresh-context code/security review.
4. Review PRs #5–#11 individually and merge sequentially into build/integration, preserving stacked ancestry; retarget PR #12 after phase 6 is integrated.
5. Open and review the final integration-to-main PR.
6. Record the current production Worker version for rollback, then perform the approved release and live CPA/ETA/Waypoint checks.
7. Remove the temporary preview Worker after verification.

**Release stop:** Do not merge or deploy while any incorrect or misleading navigation result is open. Do not change the Cloudflare Git trigger or add Wrangler deployment configuration without owner approval.

---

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

## CI runner note — 2026-12-23

The initial Playwright setup step using `npx playwright install --with-deps chromium` remained in progress on run #80 without returning logs. The workflow was adjusted to cache browser binaries, install Chromium without repeating OS package installation, and enforce a 10-minute browser-job timeout. Runs #81 and #82 stopped earlier at `git diff --check` because this progress/review documentation contained trailing Markdown spaces; those spaces have been removed. The phase-6 base branch workflow was also updated in PR #11 to include phase/** pull-request targets. A fresh PR run is pending.
