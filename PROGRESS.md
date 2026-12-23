# Helm.Tools — Progress

**Last updated:** 2026-12-24
**Working branch:** phase/8-cpa-priority-review-fix
**Integration base:** 937a138bdfe558ec25a041c877287774b31ae1a2
**PR #13 verified head:** efeba209011a4e26f582cc6a763f68928794fcf9
**Step A PR:** [#12 — Corrective fixes](https://github.com/alfredpanakkal/Helm.Tools/pull/12)
**Review follow-up PR:** [#13 — CPA critical-target prioritization](https://github.com/alfredpanakkal/Helm.Tools/pull/13)

## Current status

| Phase / gate | Status | Evidence / remaining work |
|---|---|---|
| 0. Baseline | Done | Read PLAN.md, PROGRESS.md, README, git history, branches and open PRs; AGENTS.md and CLAUDE.md are absent. Integration baseline run #51360107064 passed 51 regression tests. Latest PR #13 run #51418545797 passed 65 regression tests and 5 browser tests. Cloudflare Preview build succeeded for the verified head. No app build, lint or type-check scripts are configured; the static app has no production build step. |
| 1. CPA/TCPA | Done | Strict HHMM and required-field validation; 60-minute maximum gap after midnight rollover. 2358→0004 remains valid; 0836→0830 is rejected with no result. |
| 2. Time zones | Done | Device-derived editable local offset, blank arrival offset, quarter-hour support and explicit UTC labels. |
| 3. ETA / Waypoint | Done | Date/input validation, incomplete-route suppression, duration rounding and 200-row ETA cap. |
| 4. Other calculators | Done | Speed, Interpolation, Anchorage and Wind required-field/range validation. |
| 5. Clear/Delete | Done | Confirmation before clearing, empty initial calculator fields and Undo for removed waypoints/targets. |
| 6. Mobile usability | Partial | All visible buttons pass the 48px browser threshold using a 49px CSS minimum; Starboard is fully visible at 360px. Real-phone keypad, minus/decimal, Clear, Undo and Share checks remain owner-device tests. |
| Step A corrective fixes | Done | Four fixes and four regression tests in PR #12. No calculation formulas changed. |
| Whole-codebase review follow-up | Done in code; PR open | Fixed mixed-unit critical-target prioritisation and a zero-range validation mismatch. Latest PR-triggered CI run #51418545797 passed 65 static/regression tests and 5 browser tests; Cloudflare Preview build succeeded for the exact head. |
| Separate preview Worker | Done | Isolated Worker helm-tools-preview-step-a, version eadbddf9-f103-4b10-836d-6760057a0a18. No custom domain or production route. |
| Desktop browser verification | Done (CI) | PR-triggered run #51418545797 passed all 5 Playwright browser tests against the checked-out revision served locally. Responsive matrix covers seven calculators, four viewport widths and two themes. Cloudflare Preview deployed separately for the exact head; preview UI was not manually inspected in a connected browser session. |
| Real phone / iPhone Safari | Not started | No attached Android/ADB device or iPhone Safari session is available in this environment. |
| Independent review | Open | An @copilot independent review request is posted on PR #13; no independent review response has arrived. This assistant's review is not independent. |
| Additional CPA review findings | Fixed in PR #13 | Mixed-unit risk ranking corrected. Zero-range target observations are now accepted as valid close-contact data; negative ranges remain rejected. Test-first regression confirmed the old behaviour failed before the fix. |
| Phase PR reviews / merging | In progress | PRs #5–#12 are merged into build/integration. PR #13 includes integration as a merge parent and is 54 commits ahead / 0 behind. The latest code revision passed PR-triggered CI and Cloudflare Preview; a docs-only commit has since updated PROGRESS.md and REVIEW_FINDINGS.md, so its checks and mergeability are being revalidated. No review threads are open. |
| Final PR / production release | Not started | build/integration is at 937a138bdfe558ec25a041c877287774b31ae1a2. main remains at baseline 45af9d4. No production deployment or production Worker change has occurred. |

## Verified test evidence

Latest PR-triggered GitHub Actions run **#51418545797** completed successfully on head `efeba209011a4e26f582cc6a763f68928794fcf9`:
- Static/regression tests: **65 passed, 0 failed**.
- Browser regression tests: **5 passed, 0 failed**.
- Browser tests served the exact checked-out revision locally; they did not navigate to the Cloudflare Preview URL.
- Responsive coverage: seven calculator screens × four viewport widths (360/390/768/1440px) × two themes.
- CPA coverage includes second-observation TCPA, midnight rollover, reversed-time rejection, independent target validation, DANGER-over-WARNING prioritisation, deterministic ties, zero-range acceptance and negative-range rejection.
- ETA coverage includes the 200-row boundary and suppression of partial output.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51418545797

The test-first zero-range regression was committed separately and failed as expected before the fix (63 passed, 1 failed): https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51418413633

Cloudflare Workers Preview build **succeeded** for the exact same head:
- Commit: `efeba209011a4e26f582cc6a763f68928794fcf9`.
- Stable branch preview: https://phase-8-cpa-priority-review-fix-helm-tools.alfredpanakkal.workers.dev/
- Unique deployment URL: https://9480faca-helm-tools.alfredpanakkal.workers.dev/
- Build: `19347f42-4529-4768-be52-470164adaf0e`.

Integration baseline run #51360107064 passed 51 regression tests; its browser job was skipped by the older integration workflow. PR #13's current PR-triggered run is the authoritative green check for this revision.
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

The existing Cloudflare Workers build trigger successfully ran `npx wrangler preview` for the reconciled PR branch and the latest code fix. The current deployment is tied to commit `efeba209011a4e26f582cc6a763f68928794fcf9` and is isolated from production. No Cloudflare account build settings, production Worker, route, custom domain, DNS or secrets were changed.

## Remaining release gates

1. Re-run and pass PR-triggered CI and the Cloudflare Preview build on the latest docs-only PR head.
2. Confirm PR #13 remains mergeable with `build/integration` as an ancestor and that no review threads are open.
3. Merge PR #13 into build/integration using the existing merge history; do not squash or force-push.
4. Re-run integration-wide tests after the merge and record the resulting integration SHA.
5. Open the final PR from build/integration to main. Obtain an independent fresh-context code/security review; the @copilot request on PR #13 has not received a response, and this assistant's review is not independent.
6. Owner tests on a real phone: HHMM numeric keypad, signed/decimal timezone entry, Clear, Undo and Share; iPhone Safari if available.
7. Record the current production Worker version and deployment ID for rollback before release.
8. Only after independent review and device gates pass, merge the final PR, verify production deployment/logs and exercise the main live user flows.
9. Remove the temporary preview Worker after verification.

**Release stop:** Do not merge to main or deploy while independent review and real-device gates remain open. Production has not been changed.

Documentation whitespace is checked by the PR CI workflow.
