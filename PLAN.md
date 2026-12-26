# Helm.Tools — Approved Implementation and Release Plan

**Plan source:** The owner-approved engineering instructions and Helm.Tools plan amendment 1 in the project conversation. This file records the approved plan; it does not change its scope.

## Scope and invariants

- Maintain the existing single-file static application and its seven calculators.
- Preserve calculation formulas and valid baseline outputs. Changes are validation, error handling, safety and usability changes only.
- Keep the app local-first with no backend, account, database or runtime dependency.
- Reuse the existing Helm visual language. Do not redesign the application.
- Do not change production Worker settings, domains, routes or secrets during verification.
- Do not merge or deploy while any incorrect or misleading navigation result remains open.

## Implementation phases

| Phase | Work | Verification |
|---|---|---|
| 0. Baseline and CI | Inspect repository, original calculator outputs, branches, PRs and available tooling; record baseline and CI behaviour. | Baseline record, repository history and CI evidence. |
| 1. CPA/TCPA validation | Strict HHMM parsing, required observation fields, invalid-result suppression and midnight rollover. | Valid baseline outputs, invalid HHMM, same-time and reversed-time cases. |
| 2. Time zones | Device-derived editable local offset, blank arrival offset, quarter-hour offsets and explicit UTC labelling. | Positive/negative offsets, quarter-hour cases and valid zero values. |
| 3. ETA and Waypoint validation | Date/input validation, incomplete-route suppression and duration rounding. | Valid ETA/waypoint outputs and invalid/incomplete inputs. |
| 4. Other calculator validation | Required-field and range validation for Speed, Interpolation, Anchorage and Wind. | Valid outputs, boundaries and legitimate zero values. |
| 5. Clear/Delete | Confirmation before clearing, empty initial calculator fields and Undo for removed waypoints/targets. | Clear confirmation, field reset, remove/undo restoration. |
| 6. Mobile usability | Minimum touch dimensions, input-border contrast, numeric HHMM keyboard and narrow input-row handling. | 360px and 390px layouts, theme checks and real-device input tests. |

## Amendment 1 — Step A corrective fixes

Owner-approved limits:

- Maximum CPA/TCPA observation gap: **60 minutes**, after midnight rollover.
- Maximum ETA generated rows: **200**.

Create one corrective PR stacked on phase/6-mobile-usability, with one implementation commit and one regression test per fix:

1. Reject CPA/TCPA observation gaps over 60 minutes and suppress the result. Preserve 2358 → 0004; reject 0836 → 0830.
2. Reject ETA intervals that would generate more than 200 rows before rendering. Do not render partial results.
3. Give every button a minimum touch height of at least 48px. A 49px CSS minimum is used to avoid fractional-pixel rounding below 48px.
4. Keep the Starboard option fully visible at 360px.

No formula changes.

## Release and verification sequence

1. Complete Step A and pass regression tests.
2. Create and use a separate temporary Cloudflare preview Worker. Do not touch the production Worker.
3. Test the preview at 360, 390, 768 and 1440px in Light and Bridge Dark themes.
4. Test on a real phone: HHMM keypad, signed/decimal timezone input, Clear, Undo and Share. Test iPhone Safari if available.
5. Obtain an independent fresh-context code and security review from a reviewer who did not author the changes.
6. Update REVIEW_FINDINGS.md and PROGRESS.md.
7. Review and merge PRs #5–#11 into build/integration in phase order. These branches are stacked; preserve their ancestry with merge commits rather than squash merges. After each merge, inspect the next PR's diff and confirm CI.
8. Open a final PR from build/integration to main. Do not merge it until the whole-codebase review passes.
9. Record the current production Worker version and deployment ID for rollback.
10. Merge the final PR and verify the existing production deployment and logs.
11. Recheck CPA, ETA and Waypoint ETA on the live site.
12. Remove the temporary preview Worker after verification.

PR #12 is the Step A branch stacked on phase 6. After PR #11 is merged into build/integration, retarget PR #12 to build/integration so its diff contains only the corrective changes.

## Stop conditions

- Stop release if any wrong or misleading navigation result is open.
- Ask before deleting data or user files, force-pushing or rewriting history, applying production database/security changes, spending money, or changing hosting, domain or environment settings.
- If a required external reviewer or real device is unavailable, record that limitation and do not claim the check passed.


## Follow-up — Tabler calculator icon refresh (2026-12-25)

**Status: Implemented, CI-verified and merged.**

- PR [#28 — Upgrade calculator badges to Tabler icons](https://github.com/alfredpanakkal/Helm.Tools/pull/28) merged to `main`.
- Merge commit: `82a4493acd516dbce197366c5fb7788e9e27443c`.
- Replaced the seven homepage calculator glyphs with the corresponding Tabler outline icons: ETA `clock-hour-4`, Waypoint ETA `route-2`, Speed `gauge`, Interpolation `chart-dots`, Anchorage `anchor`, Wind `wind`, and CPA/TCPA `radar-2`.
- Inline SVGs are intentional: the product is static HTML/Vanilla JavaScript, and no React or runtime icon package is required.
- Icon artwork is 22 × 22 px, stroke width 1.75, using `currentColor`; the existing 40 × 40 px badge and theme-aware badge colors are retained.
- Verification: GitHub Actions run [#51752083363](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51752083363) passed static repository checks and browser regression checks. Cloudflare Workers preview build also succeeded.
- Licensing: Tabler Icons are MIT-licensed. The applicable copyright and MIT permission notice are recorded in `THIRD_PARTY_NOTICES.md`.

This is a visual-only change. Calculator formulas, state, persistence, navigation and production configuration were not modified.


### Header action icon refinement

- The header About control is now an icon-only info-circle action; the theme control is an icon-only sun/moon toggle.
- Visible text labels were removed from these two header controls while accessible names and 44 × 44 px touch targets remain.
- The theme glyph indicates the destination theme (moon in light mode, sun in dark mode). Existing system preference and theme persistence logic is unchanged.
- Verification is recorded in the follow-up progress and review entries.

## Follow-up workstream — ETA calculator polish (2026-12-24)

The earlier calculator validation, safety, and compact-layout phases are complete or separately recorded in the progress history. The next approved workstream is limited to visual and usability refinement of **ETA by Speed Interval** and **Waypoint ETA**. Its detailed specification and task-by-task verification plan are:

- Design: `docs/superpowers/specs/2026-12-24-eta-calculators-polish-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-24-eta-calculators-polish.md`

The follow-up must preserve calculation behaviour, IDs, event handlers, timezone and time-format preferences, and existing limits. It must not modify CPA/TCPA or other calculators, add dependencies, or deploy production before all gates pass.


### ETA calculator polish status

- Phases 0–5 are complete on build/integration at 90feded3239559b3bbc2ed435cb9002da6329dc1.
- CI run [#51954043605](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954043605) verified exact baseline calculation equality, the six-viewport/two-theme responsive matrix, and the deployed Cloudflare preview for the exact release PR head 5dae9a0. See PROGRESS.md and REVIEW_FINDINGS.md for details.
- Final release PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) remains draft, open, mergeable and unmerged pending independent review, owner device checks, and the owner's release instruction.
- No production deployment or production configuration change is included.


## 2026-12-26 — ETA calculator polish release completion

**Status: implementation complete and merged to main.**

- Final PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) merged on 2026-12-26.
- Main merge commit: `7173784a6ce08ea268c46dc48d9607936417164e`.
- Post-merge CI [#51976899701](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51976899701) passed static repository checks and Node regression tests. Its separate browser regression job was skipped on the push event; the final PR CI [#51954487728](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954487728) passed the local and deployed-preview Playwright suites.
- The five ETA polish implementation phases are closed. No further merge is required for this workstream.
- Physical-device verification, independent review and production live/version/log checks remain separately tracked in `PROGRESS.md` and `REVIEW_FINDINGS.md`; do not infer completion from merge status.

