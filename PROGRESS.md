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
| Desktop browser verification | Done | GitHub Actions run #89 passed all 3 Playwright tests, including all 7 calculators at 360/390/768/1440px in Light and Bridge Dark (56 screen combinations), CPA rollover/rejection and ETA row-limit cases. |
| Real phone / iPhone Safari | Not started | No attached Android/ADB device or iPhone Safari session is available in this environment. |
| Independent review | Open | An @copilot review request was posted on PR #12; no independent review response has arrived. This assistant's review is not independent. |
| Additional CPA review finding | Fixed in PR #13 | Mixed-unit critical-target selection fixed; regression test added; static CI passed. |
| Phase PR reviews / merging | Not started | PRs #5–#13 remain open and unmerged. PRs #5–#11 target build/integration. PR #12 is stacked on phase 6; PR #13 is stacked on PR #12. |
| Final PR / production release | Not started | main and build/integration remain at baseline 45af9d4. No production deployment or production Worker change has occurred. |

## Verified test evidence

GitHub Actions run #89 on PR #12 head `284a3cb513c739f9cb12eff2f3ee7e5d37e75aab` completed successfully:

- Static repository checks: **48 passed, 0 failed**.
- Preview browser checks: **3 passed, 0 failed**.
- Browser test 1: all seven calculator screens at four viewport widths and two themes; no horizontal overflow, no visible button below 48px, and Starboard fully visible at 360px.
- Browser test 2: 2358→0004 accepted; 0836→0830 rejected with no CPA result.
- Browser test 3: ETA intervals producing more than 200 rows rejected with no partial rows; exactly 200 rows accepted.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51339348503

The CI workflow caches Playwright browser binaries and runs browser checks only on the Step A PR, avoiding duplicate push/PR browser runs. The phase-6 base workflow was updated in PR #11 to include phase/** pull-request targets. PR #13 run #96 passed all 49 regression tests (0 failed); its browser job was skipped because the browser suite is intentionally limited to the Step A PR. Run #97 passed the documentation/static checks on the latest documentation commit. The PR #13 app change is covered by a new CPA regression test.

## Cloudflare Git build trigger — confirmed blocker

Read-only inspection of the current `helm-tools` build configuration and the latest build log confirmed:
- The Worker build configuration has `previews_enabled: false`.
- Its `production_settings.deploy_command` is `npx wrangler preview`.
- The trigger is attached to `phase/7-step-a-corrective-fixes`.
- The repository has no Wrangler config with the required `previews` block.
- Cloudflare reports: `Your Wrangler configuration is missing a previews block`.

All PRs #5–#12 have a failed Cloudflare Workers Builds check while their GitHub static checks passed. No production Worker, route, domain, or settings were changed during this investigation. Fixing this requires a deliberate hosting/build configuration change; keep it blocked until the owner approves the exact configuration change.

## Production rollback baseline (read-only)

Current production Worker `helm-tools` was inspected without modifying it. The latest 100% deployment is `aee4573a-958a-4457-9ea5-133a40d5e156`, using version `91ff71af-e4e0-4b05-897e-10b337878058` (version number 4, created 2026-12-17). Preserve this deployment/version as the rollback reference before any eventual release.

## Baseline and tooling

- The application remains a single-file static app with seven calculators and no runtime dependencies.
- package.json contains only the pinned dev-only Playwright dependency (1.66.1).
- Node regression tests use the built-in test runner: node --test tests/*.test.mjs.
- Playwright browser tests use node --test browser-tests/*.test.mjs against the isolated preview Worker.
- No configured lint, TypeScript check or production build exists. These were not reported as passed.
- The initial repository had no package manifest; no production dependency was added.
- A local git clone and local dependency install could not be run because this execution environment could not resolve github.com. GitHub API and GitHub Actions supplied repository and test evidence.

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

## Cloudflare Git build trigger — open blocker

The existing Cloudflare Git build trigger for the phase-7 branch uses deploy command npx wrangler preview, has an empty build command and no Wrangler configuration in the repository. Cloudflare build logs report:

Your Wrangler configuration is missing a previews block to run this command.

Cloudflare reports Failed / Not deployed; no production deployment occurred. The separate temporary Worker and Playwright preview provide the verified preview path.

Fixing the Git build trigger requires a Wrangler static-assets/preview configuration or an account-level trigger change. That changes hosting/deployment configuration and is not applied without owner approval.

## Remaining release gates

1. Owner tests on a real phone: HHMM numeric keypad, signed/decimal timezone entry, Clear, Undo and Share; iPhone Safari if available.
2. Obtain an independent fresh-context code/security review.
3. Resolve the Cloudflare Git build trigger blocker with owner approval, or explicitly accept the separate temporary Worker as the release preview path.
4. Review PRs #5–#11 individually and merge sequentially into build/integration, preserving stacked ancestry with merge commits; retarget PR #12 after phase 6 is integrated.
5. Open and review the final integration-to-main PR.
6. Record the current production Worker version and deployment ID for rollback.
7. Merge the final PR, verify the existing production deployment/logs, and recheck CPA, ETA and Waypoint ETA live.
8. Remove the temporary preview Worker after verification.

**Release stop:** Do not merge or deploy while any incorrect or misleading navigation result is open. Do not change the Cloudflare Git trigger or add Wrangler deployment configuration without owner approval.

Documentation whitespace was rechecked after run #86: no trailing whitespace remains in PROGRESS.md, REVIEW_FINDINGS.md, README.md, PLAN.md or the CI workflow.
