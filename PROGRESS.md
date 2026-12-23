# Helm.Tools — Progress

**Last updated:** 2026-12-23
**Working branch:** phase/8-cpa-priority-review-fix
**Step A PR:** [#12 — Corrective fixes](https://github.com/alfredpanakkal/Helm.Tools/pull/12)
**Review follow-up PR:** [#13 — CPA critical-target prioritization](https://github.com/alfredpanakkal/Helm.Tools/pull/13)

## Current status

| Phase / gate | Status | Evidence / remaining work |
|---|---|---|
| 0. Baseline | Partial | Repository history, branches, open PRs, README and project records inspected. PLAN.md created from the owner-approved conversation plan. No AGENTS.md or CLAUDE.md exists. Local clone could not run because this runtime could not resolve github.com. No app build, lint or type-check command is configured. |
| 1. CPA/TCPA | Done | Strict HHMM and required-field validation; 60-minute maximum gap after midnight rollover. 2358→0004 remains valid; 0836→0830 is rejected with no result. |
| 2. Time zones | Done | Device-derived editable local offset, blank arrival offset, quarter-hour support and explicit UTC labels. |
| 3. ETA / Waypoint | Done | Date/input validation, incomplete-route suppression, duration rounding and 200-row ETA cap. |
| 4. Other calculators | Done | Speed, Interpolation, Anchorage and Wind required-field/range validation. |
| 5. Clear/Delete | Done | Confirmation before clearing, empty initial calculator fields and Undo for removed waypoints/targets. |
| 6. Mobile usability | Partial | All visible buttons pass the 48px browser threshold using a 49px CSS minimum; Starboard is fully visible at 360px. Real-phone keypad, minus/decimal, Clear, Undo and Share checks remain owner-device tests. |
| Step A corrective fixes | Done | Four fixes and four regression tests in PR #12. No calculation formulas changed. |
| Whole-codebase review follow-up | Done in code; PR open | Found and fixed mixed-unit critical-target selection (`TCPA minutes` compared with `CPA nautical miles`). PR #13 prioritizes DANGER over WARNING over SAFE, then smaller CPA within a status; CPA/TCPA calculation formulas and thresholds are unchanged. Static CI run #96 passed. |
| Separate preview Worker | Done | Isolated Worker helm-tools-preview-step-a, version eadbddf9-f103-4b10-836d-6760057a0a18. No custom domain or production route. |
| Desktop browser verification | Done | PR #12 run 51358943955 and PR #13 run 51360219732 each passed all 3 Playwright tests against their actual Cloudflare branch Preview; seven calculators at 360/390/768/1440px in Light and Bridge Dark (56 combinations), CPA rollover/rejection and ETA row-limit cases. |
| Real phone / iPhone Safari | Not started | No attached Android/ADB device or iPhone Safari session is available in this environment. |
| Independent review | Open | An @copilot review request was posted on PR #12; no independent review response has arrived. This assistant's review is not independent. |
| Additional CPA review finding | Fixed in PR #13 | Mixed-unit critical-target selection fixed; regression test added; static CI passed. |
| Phase PR reviews / merging | In progress | PRs #5–#12 are merged into build/integration in order using merge commits. PR #13 is the remaining integration PR; its static, browser and Cloudflare Preview checks are green. |
| Final PR / production release | Not started | build/integration is at 937a138bdfe558ec25a041c877287774b31ae1a2. main remains at baseline 45af9d4. No production deployment or production Worker change has occurred. |

## Verified test evidence

Latest PR #13 GitHub Actions run 51360219732 completed successfully:
- Static/regression tests: **52 passed, 0 failed**.
- Preview browser tests: **3 passed, 0 failed**.
- Browser suite ran against the phase-8 Cloudflare Preview.
- Responsive coverage: seven calculator screens × four viewport widths (360/390/768/1440px) × two themes.
- CPA midnight rollover/reversed-time cases and ETA 200-row boundary cases passed.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51360219732

Cloudflare Worker Preview build: **success**.
- Preview URL: https://phase-8-cpa-priority-review-fix-helm-tools.alfredpanakkal.workers.dev/
- Build: https://dash.cloudflare.com/fd0be8947ecbec577ad018c41eba72fa/workers/services/view/helm-tools/production/previews/phase-8-cpa-priority-review-fix/builds/1af34b8f-3080-4de4-b8fa-69b969bd5667

PR #12's latest run 51358943955 also passed 51 static/regression tests and all 3 browser tests against its phase-7 Cloudflare Preview: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51358943955

All phase PRs #5–#13 now have successful static checks and successful Cloudflare Worker Preview builds. PRs #12 and #13 also have successful browser suites. No production deployment occurred.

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

The existing Git build trigger's npx wrangler preview command now succeeds with the repository Wrangler configuration. It creates isolated branch Previews and does not deploy production. The configuration is committed to build/integration; no account-level trigger, production Worker or route settings were modified.

## Remaining release gates

1. Merge PR #13 into build/integration after its final checks remain green.
2. Obtain an independent fresh-context code/security review; this assistant's self-review is not independent.
3. Owner tests on a real phone: HHMM numeric keypad, signed/decimal timezone entry, Clear, Undo and Share; iPhone Safari if available.
4. Open the final integration-to-main PR and complete the independent review before merging.
5. Record the current production Worker version and deployment ID for rollback.
6. Merge the final PR only after review and device gates pass; verify production logs and recheck CPA, ETA and Waypoint ETA live.
7. Remove temporary preview resources after release verification.

**Release stop:** Do not merge or deploy while any incorrect or misleading navigation result is open. Do not change the Cloudflare Git trigger or add Wrangler deployment configuration without owner approval.

Documentation whitespace was rechecked after run #86: no trailing whitespace remains in PROGRESS.md, REVIEW_FINDINGS.md, README.md, PLAN.md or the CI workflow.
