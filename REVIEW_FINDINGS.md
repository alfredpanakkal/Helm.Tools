# Helm.Tools — Review Findings

**Review date:** 2026-12-24
**Reviewed ref:** phase/8-cpa-priority-review-fix (`bf805628149cef00bb11488aa165be72aa5460a4`)
**Repository:** alfredpanakkal/Helm.Tools
**Review type:** Whole-codebase self-review. This is not the required independent fresh-context review.

## Findings

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-001 | Major | index.html:2363, 2491, 2584, 2863, 2876 | Waypoint/target names were interpolated into HTML sinks without escaping. | Added escapeHtml() and escaped names at each identified sink; security regression tests cover the sinks. | **Fixed** |
| R-002 | Minor | Temporary preview deployment | No branch preview was initially available. | Created isolated helm-tools-preview-step-a Worker with a version-pinned URL; browser checks pass. No production route or Worker changed. | **Fixed** |
| R-003 | Major | Review process | No independent fresh-context reviewer or /code-review /security-review tool is available here. | Posted an @copilot review request on PR #12; no independent response has arrived. | **Open — independent review required** |
| R-004 | Minor | Repository tooling | No app build, lint or TypeScript configuration exists. | Kept the static app build-free; added only dev-only pinned Playwright for preview browser checks. | **Documented; no app build command applicable** |
| R-005 | Major | index.html:2731 | A backwards same-day pair such as 0836→0830 could be interpreted as next-day rollover and produce a misleading result. | Apply midnight rollover, then reject gaps over the approved 60-minute maximum. Preserve 2358→0004. | **Fixed — run #89, regression and browser checks passed** |
| R-006 | Major | index.html:2012–2016 | Tiny positive ETA intervals could create an unbounded row loop and freeze the browser. | Preflight the same stepping rule and reject row 201 before rendering partial results. | **Fixed — run #89, over-limit rejected and exactly 200 accepted** |
| R-007 | Minor | index.html:1101–1111 | Buttons could measure fractionally below 48px in Chromium; Starboard was clipped at 360px. | Set 49px CSS minimum for all buttons and 112px selector width with a stacked row at <=380px. | **Fixed — run #89 browser matrix passed** |
| R-008 | Minor | index.html:2370, 2374, 2592–2615 | Optional waypoint/target row-construction values were inserted into HTML value attributes without escaping. Current UI does not pass user input to these optional parameters, but the sinks were unsafe for future callers. | Escape all optional waypoint and target values with escapeHtml(); expand tests/security.test.mjs. | **Fixed — run #89 static regression suite passed** |
| R-009 | Major | Cloudflare Workers Git build trigger / missing Wrangler config | The phase-7 build trigger ran npx wrangler preview without a Wrangler configuration containing the required previews block. | Added wrangler.jsonc with static assets and an empty previews block, .assetsignore with a public-file allowlist, and pinned Wrangler 4.177.0. Verified successful branch Preview builds for PRs #5–#13; no account-level or production settings changed. | **Fixed — PR #12 and PR #13 Cloudflare builds successful** |
| R-010 | Minor | README.md hosting instructions | README instructed deployment via Cloudflare Pages, while production is served by the helm-tools Worker with static assets. | Replaced Pages instructions with the current Worker hosting description. | **Fixed** |
| R-011 | Minor | Repository root | No PLAN.md was present. | Added PLAN.md from the owner-approved plan and amendment. | **Fixed** |
| R-012 | Minor | Temporary preview Worker response headers | The proxy forwarded raw.githubusercontent.com's restrictive CSP, preventing inline app scripts from running in browser tests. | Replaced upstream CSP with a preview-specific policy while retaining no-index and content-type protections. | **Fixed — Playwright tests execute app JavaScript** |
| R-013 | Major | index.html:2804–2808 | TCPA was measured from the first observation, so a CPA between the observations could be shown as future. | Compute signed TCPA from the second observation as (t - 1) × interval; clamp floating-point zero. | **Fixed in PR #13; regression tests added** |
| R-014 | Major | index.html:1742–1745, 2876–2895 | The card could show ACTION REQUIRED for a WARNING target and prescribe a starboard alteration/reduced speed without determining encounter responsibilities. | Rename the card to Critical Target Risk Summary; drive the label from DANGER/WARNING and remove prescriptive manoeuvre advice and unsupported Rule 16 attribution. | **Fixed in PR #13; browser coverage added** |
| R-015 | Major | index.html:2687–2745 | One incomplete target caused all target results to be cleared, hiding valid tracked contacts. | Validate rows independently, preserve calculations for valid targets, mark invalid rows and explain excluded targets in the notice. | **Fixed in PR #13; unit and browser coverage added** |
| R-016 | Minor | index.html:2849–2855 | Exact risk/CPA ties depended on target row order. | Tie-break by earlier positive TCPA, then stable numeric target ID. | **Fixed in PR #13; both tie cases tested** |
| R-017 | Minor | tests/cpa-validation.test.mjs | The prior critical-target test used CPA values already past at the second observation and did not assert the risk classes. | Replaced fixtures with genuinely future encounters and asserted status, selection, passed-CPA exclusion, incomplete-row behaviour and deterministic tie handling. | **Fixed in PR #13; browser test added** |
| R-018 | Major | index.html:2849 (before fix) | Critical-target selection compared TCPA minutes with the current minimum CPA in nautical miles, so a closer target with a longer TCPA could be omitted from the maneuver recommendation. | Rank future targets by risk status (DANGER > WARNING > SAFE), then select the smaller CPA within the same status; added a two-target regression case. Per-target CPA/TCPA formulas and thresholds are unchanged. | **Fixed in PR #13 — regression tests passed** |

## Whole-codebase review

- Reviewed the complete single-file application, all seven calculator flows, dynamic row creation/removal, validation paths, result rendering and all identified innerHTML sinks.
- Verified user-entered waypoint/target names and optional row-construction values are escaped before HTML interpolation. Remaining HTML assignments use static markup, internal status strings or numeric/formatted calculation output.
- Compared formula-bearing code across the phase branches. CPA relative-motion math, ETA distance/speed and timezone timestamp math, speed, interpolation, anchorage and wind calculations remain unchanged. The planned duration-rounding correction rounds total minutes before splitting into days/hours/minutes.
- Reviewed CPA/TCPA HHMM parsing, rollover and 60-minute guard; ETA preflight and 200-row cap; timezone offset parsing; date validation; clear/undo behaviour; mobile breakpoints; keyboard navigation; CI and browser tests.
- No secrets, authentication, database or remote calculation service were introduced.
- The application remains runtime-dependency-free. Playwright and Wrangler are pinned development-only dependencies.
- No known incorrect or misleading navigation result remains open based on the regression and browser evidence.

## Verification evidence

Latest PR #13 branch-push run 51368083347 completed successfully on head `bf805628149cef00bb11488aa165be72aa5460a4`:
- Static/regression tests: 63 passed, 0 failed.
- Browser regression tests: 5 passed, 0 failed against the checked-out revision served locally.
- Browser coverage includes all seven calculator screens across four viewport widths and two themes, CPA midnight/reversed-time and ETA row-limit cases, second-observation TCPA, independent target validation and non-prescriptive risk summaries.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51368083347

The PR-triggered run 51361703250 failed its browser job because the base-branch workflow supplied the stale phase-7 Preview URL. Three browser tests passed; the CPA test failed because it observed an outdated result (`90.0 min` instead of the expected `45.0 min`). This is a test-target mismatch, not a pass. The updated workflow on the PR branch uses a local server, and its branch-push run above passes.

Cloudflare Preview deployment for the reviewed head succeeded:
- Commit: `bf805628149cef00bb11488aa165be72aa5460a4`.
- URL: https://03371e1d-helm-tools.alfredpanakkal.workers.dev/.
- Deployment: https://dash.cloudflare.com/fd0be8947ecbec577ad018c41eba72fa/workers/services/view/helm-tools/production/previews/phase-8-cpa-priority-review-fix/deployments/03371e1d-776f-48cb-af36-5c8f41e4948e.

GitHub compare currently reports `build/integration` and `phase/8-cpa-priority-review-fix` as diverged (47 commits ahead, 22 behind), and the PR API reports `mergeable=false`. No merge was performed.

Earlier baseline evidence: GitHub Actions run #89 completed successfully on PR #12 head `284a3cb513c739f9cb12eff2f3ee7e5d37e75aab`:
- Static repository checks: 48 passed, 0 failed.
- Preview browser checks: 3 passed, 0 failed.
- Responsive test covers seven calculator screens × four viewport widths × two themes.
- CPA test confirms 2358→0004 is accepted and 0836→0830 is rejected without a result.
- ETA test confirms over 200 rows are rejected without partial output and exactly 200 rows are accepted.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51339348503

PR #13 includes the CPA maneuver-risk ordering correction and additional review fixes. The application changes also correct second-observation TCPA, preserve valid targets when another target is incomplete, and remove prescriptive manoeuvre advice. The CPA/TCPA equations and risk thresholds are unchanged except for the documented reference-time correction.

No real-phone or iPhone Safari test has been performed. No production deployment or production log check has been performed. Cloudflare branch Preview builds now succeed; production remains untouched. Parallel's independent review identified R-013–R-017; fixes are in PR #13 and require fresh re-review.

## Phase PR review inventory

| PR | Phase | Self-review status | CI |
|---|---|---|---|
| #5 | Baseline and CI | Reviewed scope and branch setup; no calculator formula changes. | Static + Cloudflare Preview checks passed; merged into integration |
| #6 | CPA/TCPA | Reviewed validation and relative-motion formula preservation. | Static + Cloudflare Preview checks passed; merged into integration |
| #7 | Time zones | Reviewed offset validation and UTC conversion. | Static + Cloudflare Preview checks passed; merged into integration |
| #8 | ETA / Waypoint | Reviewed distance/speed and timestamp formulas; duration rounding correction is intentional. | Static + Cloudflare Preview checks passed; merged into integration |
| #9 | Other calculators | Reviewed validation additions; core calculation equations preserved. | Static + Cloudflare Preview checks passed; merged into integration |
| #10 | Clear/Delete | Reviewed confirmation, reset and Undo paths. | Static + Cloudflare Preview checks passed; merged into integration |
| #11 | Mobile usability | Reviewed responsive CSS, button sizing, keyboard navigation and security escaping. | Static + Cloudflare Preview checks passed; merged into integration |
| #12 | Step A | Reviewed 60-minute CPA guard, 200-row ETA cap, mobile fixes, escaping, and preview config. | 51 static + 3 browser tests passed; Cloudflare Preview passed; merged into integration |
| #13 | CPA critical-target selection and review fixes | Corrected second-observation TCPA, status-led non-prescriptive risk card, per-target validation, deterministic priority ties and regression fixtures. | Branch-push run 51368083347: 63 static + 5 browser tests passed against local server. PR-triggered run 51361703250: 3/4 browser tests passed; remaining test used stale phase-7 Preview URL. Cloudflare Preview deployed for head `bf80562`. PR currently reports mergeable=false. |

PRs #5–#12 are merged into build/integration using merge commits. PR #13 remains open and targets build/integration. No independent fresh-context code/security review has been recorded; real-device verification is also outstanding.

## Merge decision

**Integration status:** PRs #5–#12 are merged. PR #13 is held: branch history diverges from `build/integration` (47 ahead / 22 behind), GitHub reports `mergeable=false`, and the PR-triggered browser job used a stale Preview URL and failed. Branch-push static and browser tests pass. Resolve mergeability and obtain a valid green PR check before merging into integration. **Main/production status:** Not cleared. Independent review and real-device verification remain outstanding. Do not merge to main or deploy until these gates pass and no incorrect or misleading navigation result is open.
