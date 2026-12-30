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
---

## Follow-up amendment — Unified Speed / Time / Distance calculator (2026-12-26)

**Approval and authority:** Owner-approved scope extension. This amendment is part of the authoritative plan and takes precedence over earlier statements that restrict changes to validation/usability only, but only for the existing Speed calculator. All other calculators and their formulas remain out of scope.

### Objective

Upgrade the existing Speed calculator into one three-mode calculator so a user can calculate **Speed**, **Time**, or **Distance** without leaving the calculator screen.

### Scope and invariants

- Keep the existing homepage calculator catalogue and stable calculator/tool ID. Do not add three separate homepage tools.
- Display the existing tool as **Speed - Time - Distance** on the homepage and calculator screen, including matching accessible option labels; keep the internal `speed` tool ID unchanged.
- Use a compact, accessible segmented mode switcher: Speed / Time / Distance.
- Reuse the current single-file static HTML, CSS and vanilla JavaScript architecture.
- Keep nautical miles (NM), knots (kn) and elapsed time (days, hours, minutes) as the default units and input conventions.
- Preserve the existing Speed calculation formula, validation, rounding/formatting and valid baseline output exactly.
- Add the standard navigation relationships: Speed = Distance ÷ Time; Time = Distance ÷ Speed; Distance = Speed × Time.
- Convert elapsed time consistently to/from integer total minutes internally. In Time mode, round the calculated duration once to the nearest whole minute (positive half-minute values round up), then display it compactly as days, hours and minutes (for example, `1d 3h 30m`).
- Retain relevant input values when switching modes; do not clear shared values unnecessarily. Keep independent mode-specific values where needed to avoid surprising overwrites.
- Reject missing, non-finite, negative and mathematically undefined inputs. Treat zero distance as valid where mathematically meaningful; reject zero time when calculating speed and zero speed when calculating time.
- Keep the app local-first with no backend, account, database or runtime dependency.
- Reuse existing Helm design tokens, theme behaviour (Light, Bridge Dark, system), accessibility conventions and mobile layout. Do not redesign other screens.
- No production Worker settings, domains, routes, secrets, DNS or deployment changes as part of this work.

### Single-PR implementation phases

| Phase | Work | Verification |
|---|---|---|
| 0. Repository baseline | Inspect current main, integration branch, open PRs, Speed UI/function, existing tests, docs and CI. Record baseline and any tool limitations. | GitHub history/branch/PR evidence; baseline tests and workflow evidence; no unverified claims. |
| 1. Behaviour specification and regression tests | Add failing tests for the three calculation modes, unit/time conversions, zero/boundary cases, invalid inputs and preservation of the existing Speed baseline. | Tests fail for the missing modes before implementation and pass after the implementation. |
| 2. Three-mode interface | Add the segmented switcher and mode-aware input/result labels using existing design conventions. Keep calculator navigation and IDs stable. | DOM/interaction tests; accessible labels and keyboard operation; no unrelated UI changes. |
| 3. Calculation modes | Implement Time and Distance calculations and connect all three modes. Preserve legacy Speed behaviour. | Deterministic tests for all formulas, conversions, rounding and invalid/mathematically undefined values. |
| 4. State and validation | Preserve relevant inputs across mode changes; suppress stale results and provide clear validation feedback. | Mode-switching tests, input retention tests and invalid-to-valid recovery tests. |
| 5. Responsive and theme verification | Refine only the Speed calculator layout for narrow screens and existing themes. | Browser tests at 360, 390, 768 and 1440px in Light and Bridge Dark; keyboard/focus/touch checks. |
| 6. Whole-codebase review and documentation | Review all changed files and regression surfaces; update PROGRESS.md and REVIEW_FINDINGS.md; fix findings and add regression tests. | Full Node suite, Playwright browser suite, CI and preview checks; no open Critical/Major findings. |

### Required test cases

1. Existing Speed baseline: 1,340 NM over 5 days 12 hours remains **10.15 kn** with the current established formatting.
2. Speed mode rejects blank distance, negative distance/time, invalid hour/minute ranges and zero total time.
3. Time mode calculates elapsed time from distance and speed, including a result that spans multiple days and preserves minute precision.
4. Time mode rejects blank/negative distance and zero or invalid speed; legitimate zero distance returns zero duration.
5. Distance mode calculates NM from knots and elapsed time, including day/hour/minute combinations.
6. Distance mode rejects blank/negative speed or time; legitimate zero speed or zero duration returns zero distance.
7. Switching modes retains applicable values and does not display a result calculated from stale or incomplete inputs.
8. Existing calculators, theme behaviour, homepage navigation and persisted preferences remain unchanged.

### Delivery and release rules

- Work only on build/integration; fast-forward it from the latest main before the first plan/implementation commit. Do not create phase branches.
- Deliver all implementation and documentation through one PR from build/integration to main. Reuse an open PR if one exists; otherwise create one draft PR after the first pushed commit.
- Commit in small logical steps with messages beginning Phase X:; push after each commit and monitor CI/preview.
- Run node --test tests/*.test.mjs, node --test browser-tests/*.test.mjs where the required Playwright environment is available, and the repository's full configured CI workflow. Record unavailable checks exactly; do not claim they passed.
- Review the entire codebase, not only the diff. Obtain an independent fresh-context review if an independent reviewer is available. Record review gaps honestly.
- Merge the final PR with a merge commit only when every final-review gate in the owner's autonomous execution instructions is satisfied; otherwise leave the PR open and record the unmet gates. After an authorized merge, verify the existing production deployment, logs and live flows. Do not change production Worker configuration, routes, domains, secrets or DNS.


## Follow-up — Subtle 3D Precision slider (2026-12-27)

**Approval:** Owner-approved visual refinement based on the approved subtle-depth slider mockup.

### Objective and scope

Refine only the existing Interpolation Precision range control to feel like a restrained premium instrument control. Use a softly recessed track, muted emerald progress, a lightly elevated thumb with a small green centre, and a diffuse shadow. Keep the effect understated: no metallic finish, heavy gloss, exaggerated neumorphism or gaming-style effects.

### Invariants

- Preserve the native HTML range input, precisionSlider ID, min/max/value, label, keyboard operation, touch interaction and existing oninput calculation call.
- Preserve updatePrecision()'s displayed [n] value and all interpolation calculations, rounding and output formatting.
- No new dependency, runtime script, external asset, framework or remote request.
- Use existing theme variables so the control remains legible in Light and Bridge Dark/system themes.
- Keep a 44px interaction area and visible keyboard focus; do not alter surrounding calculator layout or other sliders/inputs.

### Single-PR phases

| Phase | Work | Verification |
|---|---|---|
| 0. Baseline | Inspect current main/integration, open PRs, slider CSS/markup, theme tokens and test workflow. | Integration fast-forwarded from main; unrelated PR #36 left untouched. |
| 1. Visual implementation | Replace flat range styling with subtle recessed track, green progress and raised thumb; update progress from the current native range value. | Preserve markup semantics, default 6/10 state, range endpoints and calculation callback. |
| 2. Regression coverage | Add static and Playwright tests for native semantics, dynamic progress, keyboard changes, track/thumb depth and theme/viewport rendering. | Node and browser suites; 320, 360, 390, 768 and 1440px in Light and Dark. |
| 3. Review and delivery | Review the full changed diff and neighbouring calculator styles, update progress/review evidence, and deliver one PR from build/integration to main. | CI checks recorded accurately; no merge or production deployment as part of this task. |

### Delivery constraints

- Work only on build/integration, fast-forwarded from the latest main; do not create phase branches.
- Deliver all changes in one PR to main; leave it open and unmerged for owner review.
- Do not modify production Worker settings, routes, domains, secrets, DNS or deployment state.


### Completion addendum — 2026-12-27

- The implementation was merged in PR #37 at merge commit 258b4e110165de9ea619863086425562c3f1eac9.
- The merge-triggered static repository checks passed, including 129 Node tests, documentation validation and patch-whitespace checks.
- The earlier PR browser job exposed a test-harness issue: Chromium reports the range input's 44px host hit-area as the pseudo-element computed height. The intended 9px track is defined in the stylesheet rule. A follow-up corrects the test to inspect the authored WebKit track/thumb rules instead of the host computed style.
- Follow-up PR #38 carries only this browser-test correction and the corresponding verification record. No application styling or calculator logic is changed by the follow-up.


## 2026-12-29 — Approved calculator fault corrections

- Owner-approved findings F1–F4 are isolated in PR #43 from main; they are not part of PWA PR #42.
- Scope is limited to Beaufort lookup rounding/band boundary, CPA aspect bearing/side, shorter-arc angle interpolation with an explicit 180-degree ambiguity message, and negative time sign formatting.
- No other formulas or rounding, calculator IDs, local-storage keys, themes or Cloudflare production settings may change.
- After the owner merges PR #43, update PR #42 from main and rerun all applicable tests. Do not synchronize PR #42 before that merge, and do not merge or deploy without explicit owner authorization.


---

## 2026-12-29 — PWA and mobile installation workstream

**Authoritative implementation plan:** [PWA_ANDROID_IMPLEMENTATION_PLAN.md](PWA_ANDROID_IMPLEMENTATION_PLAN.md).

- The owner selected a PWA-first approach: retain the static single-page application and local JavaScript calculations; do not create a Flutter/native rewrite for this work.
- PWA implementation remains in the existing draft PR #42, branch feat/offline-app-shell, targeting main. Owner-approved calculator corrections F1–F4 are isolated in PR #43 from main; do not fold them into PR #42 until PR #43 is merged and the owner asks for the branch update. No merge or production changes are authorized.
- Phase 1 hardens offline navigation: canonical / route, 3-second cached-response deadline with background fetch retained through event.waitUntil, a 30-second hard limit, complete-body cache validation, scoped fallback, cache lifecycle and regression tests.
- Phase 2 adds the Web App Manifest, Android icons, iOS home-screen metadata, service-worker caching and installability tests.
- Phase 3 verifies the exact Cloudflare PR preview and requires owner-side physical-device QA on Android; iOS QA is included when a device is available.
- Phase 4 Trusted Web Activity / Google Play packaging is optional and gated on explicit owner approval for cost, package ID and signing. It is not required for PWA completion.
- Phase 5 records review, verification evidence and handoff. PR #42 remains draft/open until the owner authorizes merge.
- Current status (2026-12-29): Phase 0 and Phase 1 are Done; Phase 2 implementation and automated verification are complete, but physical Android/iOS install-flow checks remain open. Phase 3 agent-side CI and preview verification are Done; physical-device checks are explicitly outstanding. Phase 4 is deferred and approval-gated. Phase 5 author-context review and findings R-035–R-037 are complete/fixed; independent review remains pending. Latest implementation head 8ec1386 passed 156 Node tests, 26 local Playwright tests and 26 Cloudflare preview Playwright tests in run #52514641348. No production configuration or deployment has been changed.

- Baseline CI finding (2026-12-29): PR #42's Node suite currently fails at tests/cloudflare-preview-config.test.mjs because its exact .assetsignore expectation omits the existing !service-worker.js entry. Phase 0 must update that assertion narrowly before treating the baseline as green; the browser job was skipped in this failed run.


## 2026-12-29 — Approved calculator fault corrections

- Owner-approved findings F1–F4 are isolated in PR #43 from main; they are not part of PWA PR #42.
- No other formulas or rounding, calculator IDs, local-storage keys, themes or Cloudflare production settings may change.
- After the owner merges PR #43, update PR #42 from main and rerun all applicable tests. Do not synchronize PR #42 before that merge, and do not merge or deploy without explicit owner authorization.


---

## 2026-12-30 — Helm.Tools calculator and PWA merge completion

- PR #43 (F1–F4 calculator corrections) merged first at `047ce708c6df057b2a111f1e47692fcca86a3686`.
- PR #42 (offline/PWA implementation, including F5–F7) was synchronized with the updated main branch and merged second at `519eebb511634c395497486f2b47572c07f52098`.
- Owner confirmed Android and iOS physical testing and approved the code review.
- Final main workflow #52719131264 passed **169/169 Node tests** plus static app entry-point, documentation and whitespace checks. Its browser job was skipped by the main-push workflow condition. PR-specific browser runs had passed separately on their latest pre-merge heads.
- No production deployment was initiated by this merge. Production release and live verification remain separate owner-side work.


---

## 2026-12-31 — Approved five-calculator expansion

**Status: Owner-approved; implementation is the current planned workstream.** The older workstreams and any incomplete release, verification or follow-up items above remain recorded and are not silently marked complete or removed. Their pending items stay pending unless explicitly closed by their own evidence.

**Detailed specification:** [docs/IMPLEMENTATION_PLAN_FIVE_CALCULATORS.md](docs/IMPLEMENTATION_PLAN_FIVE_CALCULATORS.md).

### Current objective

Add five new grouped maritime calculators to the existing Helm.Tools application while preserving the seven existing calculators:

1. **Route Calculator** — Direct/WGS-84, Rhumb Line and Great Circle.
2. **Course to Steer** — course to steer from desired track/current, and resulting course made good/speed over ground.
3. **Wheel-Over Point** — clearly labelled radius estimate and vessel-data-based method.
4. **Distance Off** — two bearings and run, doubling angle on bow, bow-and-beam/distance abeam, and supported running-fix methods.
5. **Draft Survey** — initial/final survey and cargo quantity, with advanced corrections only when verified and supported by vessel-specific data.

Each calculator groups its methods internally; do not create separate homepage entries for submethods.

### Shared calculation explanation

All five calculators use a reusable **Detailed Calculation** disclosure, collapsed by default. It must show the exact calculation path used by the engine: Given, Find, formula and symbol definitions, substitution, intermediate steps, result, assumptions/limitations, and verified references. The UI must render a structured trace returned by the calculation engine and must not independently recalculate or fabricate explanations.

### Mandatory source gate

Before implementing each method, verify it against two independent authoritative sources and worked examples where available. Record exact publication, issuing body, edition/revision, section/page, conventions, limitations and expected values. Candidate references in the detailed specification are not yet verified sources. If two suitable sources cannot be established or disagree materially, mark that method blocked and obtain owner direction before coding it.

### Phases and exit gates

| Phase | Work | Exit gate |
|---|---|---|
| 0. Baseline and source verification | Inspect current app, tests and design; build a method-by-method source matrix; verify two sources and worked examples for each method. | Reviewable specifications, exact references, conventions and expected values exist before coding. |
| 1. Shared explanation architecture | Add the structured trace model and accessible collapsed/expanded disclosure. | Trace/result consistency, keyboard, mobile, theme and offline tests pass. |
| 2. Route Calculator | Implement and test Direct/WGS-84, Rhumb Line and Great Circle. | Each mode passes source-backed examples and edge-case tests. |
| 3. Course to Steer | Implement both vector modes and explicit current-set convention. | Forward/reverse vector tests and source-backed examples pass. |
| 4. Wheel-Over Point | Implement estimate and vessel-data methods with clear provenance. | No generic particulars presented as vessel data; geometry and manoeuvring tests pass. |
| 5. Distance Off | Implement each verified bearing method as an isolated mode. | Adequate-input validation and independent worked-example tests pass. |
| 6. Draft Survey | Implement core initial/final survey; add only verified advanced corrections supported by vessel data. | Worked examples, correction audit and missing-data tests pass. |
| 7. Integration and release review | Add five homepage entries; test existing tools, themes, accessibility, mobile and offline; update documentation and review findings. | Full regression/preview suites pass and review findings are resolved. |

### Scope and invariants

- Preserve the current static, single-file/vanilla-JavaScript architecture unless a necessary change is explicitly approved.
- Keep calculations local-first, offline-capable and free of runtime network dependencies.
- Preserve all seven existing calculators, their formulas, stable IDs, saved preferences and themes.
- Use existing Helm visual language and mobile-first patterns; do not redesign unrelated screens.
- Do not invent hydrostatic tables, vessel manoeuvring particulars, corrections or operational assumptions.
- Do not add chart, tide, weather, current or other external data services.
- Do not change production Worker settings, routes, domains, secrets, DNS or deployment state as part of implementation.
- Use test-first development for numerical methods, independent reference-derived expected values, browser tests and full regression checks.

### Delivery and release

- Execute the approved detailed plan through one implementation PR from `build/integration` to `main`, with phased commits; reuse an existing integration PR if one is already open.
- Record phase evidence, source verification, test results and limitations in `PROGRESS.md`; record review findings and fixes in `REVIEW_FINDINGS.md`.
- Perform whole-codebase review and independent review where available. Do not claim unavailable checks passed.
- Merge only after all required gates pass and the owner authorizes merge. Production deployment remains a separate owner-authorized action.
- Keep any earlier pending work above visible and pending; this expansion does not close or replace it.

