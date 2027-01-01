# Helm.Tools — Review Findings

**Review date:** 2026-12-26 (historical review evidence retained; post-merge status appended)
**Reviewed ref:** build/integration (code merge `f3d3b4002504def965a594a84a6484e7e172f275`; final PR code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`)
**Repository:** alfredpanakkal/Helm.Tools
**Review type:** Whole-codebase self-review. This is not the required independent fresh-context review.

## Findings

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-001 | Major | index.html:2363, 2491, 2584, 2863, 2876 | Waypoint/target names were interpolated into HTML sinks without escaping. | Added escapeHtml() and escaped names at each identified sink; security regression tests cover the sinks. | **Fixed** |
| R-002 | Minor | Temporary preview deployment | No branch preview was initially available. | Created isolated helm-tools-preview-step-a Worker with a version-pinned URL; browser checks pass. No production route or Worker changed. | **Fixed** |
| R-003 | Major | Review process | No independent fresh-context reviewer or /code-review /security-review tool is available here. | Posted an @copilot whole-codebase review request on final PR #14 (comment 8006052290); no independent response has arrived. Dedicated review commands are not available in this session. | **Open — independent review required** |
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
| R-018 | Major | index.html:2687 (before fix) | Critical-target selection compared TCPA minutes with the current minimum CPA in nautical miles, so a closer target with a longer TCPA could be omitted from the risk summary. | Rank future targets by risk status (DANGER > WARNING > SAFE), then select the smaller CPA within the same status; added a two-target regression case. Per-target CPA/TCPA formulas and thresholds are unchanged. | **Fixed in PR #13 — regression tests passed** |
| R-019 | Major | index.html:2800 | CPA target-range inputs declared `min="0"`, but validation required every range to be greater than zero. A legitimate zero-range observation could therefore be excluded instead of surfaced as an immediate close-contact danger. | Accept finite range values greater than or equal to zero; continue rejecting negative values. Added explicit zero-range and negative-range regression tests. The test failed before the fix and passes afterward. | **Fixed in PR #13 — 65 regression tests and 5 browser tests passed** |

## Whole-codebase review

- Reviewed the complete single-file application, all seven calculator flows, dynamic row creation/removal, validation paths, result rendering and all identified innerHTML sinks.
- Verified user-entered waypoint/target names and optional row-construction values are escaped before HTML interpolation. Remaining HTML assignments use static markup, internal status strings or numeric/formatted calculation output.
- Compared formula-bearing code across the phase branches. CPA relative-motion math, ETA distance/speed and timezone timestamp math, speed, interpolation, anchorage and wind calculations remain unchanged. The planned duration-rounding correction rounds total minutes before splitting into days/hours/minutes.
- Reviewed CPA/TCPA HHMM parsing, rollover and 60-minute guard; target range boundaries including zero; ETA preflight and 200-row cap; timezone offset parsing; date validation; clear/undo behaviour; mobile breakpoints; keyboard navigation; CI and browser tests.
- No secrets, authentication, database or remote calculation service were introduced.
- The application remains runtime-dependency-free. Playwright and Wrangler are pinned development-only dependencies.
- No known incorrect or misleading navigation result remains open based on the regression and browser evidence.

## Verification evidence

Final release PR **#14** run **#51419933577** completed successfully on integration code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`:
- Static/regression tests: **65 passed, 0 failed**.
- Browser regression tests: **5 passed, 0 failed** against the checked-out revision served locally.
- Browser coverage includes all seven calculator screens across four viewport widths and two themes, CPA second-observation TCPA, midnight/reversed-time cases, independent target validation, non-prescriptive risk summaries, zero-range acceptance and negative-range rejection.

Run: https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51419933577

The merged integration commit `f3d3b4002504def965a594a84a6484e7e172f275` also passed 65 regression tests and 5 browser tests:
https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51419348526

Cloudflare Preview deployed for PR #14 code head `577353806116a1b1448c4a5ccb31f99fcfecb9c7`:
- URL: https://49ac8116-helm-tools.alfredpanakkal.workers.dev/
- Deployment: `49ac8116-df6f-4aca-b732-0a47f51a5c50`.
- Status: Deployed.

No real-phone or iPhone Safari test has been performed. No production deployment or production log check has been performed. Independent fresh-context review remains open; the @copilot request on PR #14 has not received a review response.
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
| #13 | CPA critical-target selection and review fixes | Corrected second-observation TCPA, status-led non-prescriptive risk card, per-target validation, deterministic priority ties, zero-range handling and regression fixtures. Reconciled branch history with a two-parent merge commit; no force-push. | PR-triggered run #51419007451: 65 static + 5 browser tests passed. Cloudflare Preview succeeded for head `2b7bbed`. Merged into build/integration as `f3d3b40`; integration run #51419348526 passed 65 static + 5 browser tests. |

PRs #5–#13 are merged into build/integration using merge commits. No independent fresh-context code/security review has been recorded; real-device verification is also outstanding.

## Merge decision

**Integration status:** PRs #5–#13 are merged into `build/integration`. The final PR #13 merge commit is `f3d3b4002504def965a594a84a6484e7e172f275`. Integration CI run #51419348526 passed 65 regression tests and 5 browser tests. The integration branch is ahead of main with no commits behind.

**Final release PR:** PR #14 is open from `build/integration` to `main`. Its PR-triggered CI run #51419933577 passed 65 regression tests and 5 browser tests, and Cloudflare deployed a preview for the exact code head. An independent review request is pending.

**Main/production status:** Do not merge PR #14 or deploy until independent fresh-context review and real-device verification pass. The last observed production rollback baseline is deployment `aee4573a-958a-4457-9ea5-133a40d5e156`, Worker version `91ff71af-e4e0-4b05-897e-10b337878058` (2026-12-17 06:53:03 UTC); verify again before release.


## 2026-12-24 release-gate recheck

- PR #14 remains open and unmerged; latest API state was `mergeable=true`, `mergeable_state=clean`.
- PR-triggered run #51420388434 passed 65 regression tests and 5 browser tests on the docs-only current head.
- Cloudflare's PR bot reports `Deployed` while its deployment metadata says `Preview URL unavailable`. The direct workers.dev URL has not been manually verified. CI browser tests use a local server, not the deployed preview.
- Production deployment list was re-read from Cloudflare. The 100% deployment remains `aee4573a-958a-4457-9ea5-133a40d5e156`, version `91ff71af-e4e0-4b05-897e-10b337878058`, created `2026-12-17T06:53:03Z`. No production change occurred.
- The @copilot request comment has no response. A REST request for reviewer `copilot` did not register a requested reviewer; no independent review is complete.
- No attached mobile device/browser test session is available. Real-device verification is outstanding.
- **Release verdict: NOT READY.** Keep PR #14 open and unmerged until independent review and real-device verification are complete.


### CI confirmation for the 2026-12-24 documentation recheck

Documentation-only head `bf7479960149799f43002895620d8438ebba72eb` passed PR run #51421537559 and push run #51421523364: each completed with 65 regression tests and 5 browser tests passing. Application code remained unchanged from `577353806116a1b1448c4a5ccb31f99fcfecb9c7`. No independent review or owner real-device verification has been completed.


## 2026-12-24 post-merge release-gate and whole-codebase review

| ID | Severity | File / line | Problem | Fix / required action | Status |
|---|---|---|---|---|---|
| R-018 | Major | PR #14 merge / release process | PR #14 was merged even though its own release notes and prior progress records left independent fresh-context review outstanding. GitHub shows zero submitted reviews and zero review threads. No independent reviewer/subagent is available in this execution environment. | Obtain an independent whole-codebase code and security review, record its findings, and resolve Critical/Major items through a reviewed PR. The pre-merge gate cannot be retroactively satisfied. | **Open — independent review required** |
| R-019 | Major | Cloudflare Worker `helm-tools` production | The 100% production deployment exists, but direct live-site browser access failed in this environment and the deployment version metadata did not expose a source commit SHA. Cloudflare telemetry's last-24-hour key/value inventory includes `helm-ports` and `helm-navwarning`, but no `helm-tools` script entry. Error and 5xx queries filtered to `helm-tools` therefore returned no events because there is no corresponding telemetry dataset evidence, not because zero errors were proven. | Verify the deployed app against `main` in a connected browser, exercise ETA, Waypoint ETA and CPA/TCPA, and enable/confirm Worker observability if production logs are required. Confirm deployed source SHA/version alignment. | **Open — production verification and log visibility required** |
| R-020 | Major | Phase 6 real-device gate | No physical Android/iOS device or connected emulator is available in this environment. Playwright viewport emulation does not prove native HHMM keypad, signed/decimal timezone entry, touch feel, Clear, Undo or Share behaviour on a real phone. | Owner to test those flows on a real Android phone; test iPhone Safari if available. Record device/browser and results. | **Open — owner device verification required** |
| R-021 | Minor | `index.html:4145`; `tests/clear-delete.test.mjs:139-163` | `clearAll()` selected all non-readonly, non-range inputs, including the hidden `etaTimeFormat` state field. Clearing ETA therefore reset the 12H/24H preference while the visible toggle could still appear selected. | Exclude `[type="hidden"]` from the Clear selector and add a regression test that preserves the hidden 12H/24H preference while clearing editable inputs. | **Fixed and merged in PR #19 into build/integration** |

### Author-context whole-codebase review (not independent)

Reviewed the full 4,213-line `index.html`, `PLAN.md`, `README.md`, `package.json`, `wrangler.jsonc`, CI workflow, security/syntax tests and relevant calculator regression/browser tests.

**Strengths observed**
- The app remains local-first and static; no runtime dependencies, remote calculation APIs, authentication, database or server-side user data were introduced.
- Calculation functions were reviewed against the plan's formula-preservation invariant; the PR #19 change is limited to the Clear selector and its regression coverage.
- Dynamic waypoint and target names are passed through `escapeHtml()` before HTML interpolation. Other inspected HTML sinks use static markup, numeric/formatted outputs or fixed internal strings.
- CPA validation excludes invalid targets, suppresses invalid result rows and announces row-specific errors; the browser suite exercises rollover, same-time, target validation and non-prescriptive risk summaries.
- ETA has a pre-render 200-row guard; the tests cover the exact boundary and overflow rejection.
- CI is configured for pull requests targeting both `build/integration` and `main`, and the browser job uses pinned development-only tooling.

**Security/static checks**
- No `eval`, `new Function`, `fetch`, `XMLHttpRequest`, `postMessage` or remote runtime script was found in the application source.
- No secret, credential, authentication or database surface was found in the reviewed application files.
- The existing security tests cover HTML escaping and user-entered names in HTML sinks.
- No Critical or Major application-source finding was confirmed in this author-context pass. This is not equivalent to an independent security review.

**Review limitations**
- This was an author-context self-review, not a fresh-context independent review. No subagent/reviewer dispatch tool, `/code-review` command or `/security-review` command is available here. R-018 remains open.
- The environment cannot resolve `github.com` from the container, so dependency installation and local test commands could not be rerun.
- The connected browser extension is unavailable and the production site could not be opened directly. However, the final PR #19 CI run successfully executed the full Playwright suite against the deployed Cloudflare preview.
- No physical mobile device or Android emulator is attached. R-020 remains open.

### PR #19 verification and preview evidence

- Red reproduction against the pre-fix `clearAll()`: hidden value changed from `12h` to empty.
- Green execution against the fixed production function: hidden `12h` remains; editable input clears; calculator refresh runs.
- Final PR CI run #51619665532: **76 regression tests passed, 0 failed; 10 Playwright tests passed, 0 failed** against the checked-out source and **10 Playwright tests passed, 0 failed** against the deployed Cloudflare preview.
- Cloudflare branch preview build completed successfully. The final CI run dynamically resolved and tested `https://54db4d42-helm-tools.alfredpanakkal.workers.dev`.
- CI now resolves the unique deployment URL from Cloudflare's PR status comment, waits for the preview, verifies the deployed source contains the fix, and runs the full Playwright suite against that deployed preview. All steps passed in run #51619665532.
- PR #19 merged into `build/integration` as `cbf6f42949ea951e224d9a1f71015630b97b2497`. No production Worker, route, domain, secret or environment setting was changed.

R-003 remains open: the original author-context review is not an independent fresh-context review.


### Phase 5 follow-up merge status

- PR #19 merged into `build/integration` as `cbf6f42949ea951e224d9a1f71015630b97b2497`.
- Finding R-021 is fixed. The selector now excludes hidden UI-state fields; both the unit regression and the browser regression prove the selected 12H preference survives Clear.
- Final verification: GitHub Actions run #51619665532 passed 76 static/regression tests, 10 local Playwright tests and 10 Playwright tests against the deployed Cloudflare preview.
- The Cloudflare preview was isolated from production. The 100% production deployment remained deployment `a3ec6bd7-aa93-4a94-ae4a-46ee3ec07c69`, version `b25279eb-6962-4afa-b488-e18e0a9b5c13`.


### Final PR status

- Final integration PR [#20](https://github.com/alfredpanakkal/Helm.Tools/pull/20) is open from `build/integration` to `main`.
- PR #20 is intentionally unmerged. R-018 (independent review), R-020 (physical device checks) and R-019 (production live browser/log verification) remain release blockers.
- No merge to `main`, production deployment, route, domain, Worker setting or secret change was made in this session.


## 2026-12-24 Phase 0 CI finding — R-022

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-022 | Minor | `.github/workflows/ci.yml:82–85` — Browser regression checks / “Serve integration baseline for ETA screenshot comparison” | The browser job populated `BASE_SHA` only from `github.event.pull_request.base.sha`. On push events the field is empty, causing the baseline step to fail before Playwright runs. A manual `workflow_dispatch` run also has no PR base SHA. An initial push can supply an all-zero `github.event.before` SHA, which is not a valid Git object. | Resolve from PR base SHA, push `github.event.before`, or repository default branch; when the selected SHA is all zeroes, fall back to the default branch. Added test-first coverage in `tests/ci-workflow.test.mjs`. | **Fixed and merged in PR #21; PR and push CI passed.** |
| R-023 | Minor | .github/workflows/ci.yml — Cloudflare preview gate | Deployed-preview checks were restricted to one obsolete phase branch, so the final release PR could skip browser verification against its deployed Worker preview. | Run preview resolution, commit matching, readiness checks and deployed-browser tests for every pull request targeting main. | **Fixed in PR #32 — final PR #30 run #51954043605 passed both local and deployed-preview Playwright suites on exact head 5dae9a0.** |

### Root-cause and verification evidence

- Reproduced on integration push run [#51620545047](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51620545047): static tests passed; browser job failed exactly at the baseline step with `BASE_SHA:` empty and exit code 1.
- Added the regression test before the workflow fix. Test-only PR run [#51625363571](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51625363571) failed both new assertions because the workflow lacked the push-event source and all-zero SHA fallback.
- Fixed the workflow in commit `51666f01d557786836ca5f065fb07245424c29f4`.
- Green PR run [#51625484916](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51625484916): 78 static/regression tests passed and 10 Playwright browser tests passed; all jobs succeeded.
- Cloudflare Preview was reported Deployed for the same commit: `fea37169-9651-4ff1-b1ea-590fa223c2e5`, https://fea37169-helm-tools.alfredpanakkal.workers.dev/. The URL could not be manually opened in the available browser context.
- This is a CI workflow correction only. It does not change application code or production settings.


### R-022 post-merge verification

- PR #21 merged into `build/integration` as `ba83badf68b1891075996509a5f81bd79fcf838a`.
- Actual integration push run [#51626437416](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626437416) passed 78 regression tests and 10 Playwright tests. The formerly failing baseline step completed successfully on a push event.
- Final PR #20 run [#51626445640](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51626445640) also passed 78 regression tests and 10 Playwright tests.
- Cloudflare reported the final integration preview as Deployed: https://3da411fa-helm-tools.alfredpanakkal.workers.dev/. Direct manual browser access remains unavailable; no manual preview test is claimed.
- No application code or production configuration changed in this CI-only correction.


## 2026-12-25 — Tabler calculator icon review

No functional or calculation findings were identified in the icon-only change.

| Check | Result | Evidence |
|---|---|---|
| Seven requested calculator-to-icon mappings | Pass | PR #28 diff replaces each of the seven calculator badge SVGs with its requested Tabler icon. |
| Icon size and stroke | Pass | Explicit 22 × 22 px dimensions and 1.75 stroke width are present in SVG markup and shared CSS. |
| Light/Dark compatibility | Pass by implementation | SVG strokes use `currentColor`; badge color and background continue to come from existing theme-aware CSS variables/styles. |
| Runtime dependencies | Pass | Inline SVGs used; `package.json` unchanged and no React icon package introduced. |
| Scope isolation | Pass | PR #28 changed only `index.html`; calculator formulas and application state were not changed. |
| Automated verification | Pass | [GitHub Actions #51752083363](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51752083363): static checks, browser regression checks and Cloudflare Workers preview build succeeded. |

**Disposition:** PR [#28](https://github.com/alfredpanakkal/Helm.Tools/pull/28) merged as `82a4493acd516dbce197366c5fb7788e9e27443c`.

**Verification boundary:** CI confirms the automated browser suite passed. This record does not claim a separate manual visual inspection on a physical mobile device.


## Header action icon refinement

| Check | Result |
|---|---|
| About action | Inline info-circle icon replaces visible text; accessible label/title retained. |
| Theme action | Icon-only sun/moon toggle; visible text removed and icon communicates the available theme switch. |
| Touch target | Both header actions retain 44 × 44 px targets. |
| Theme behaviour | Existing system preference, saved preference and light/dark switching logic preserved. |
| Scope | No calculator formulas or calculation state changed. |

**Verification boundary:** Automated CI is required before merge; this entry records implementation intent, not a claim of manual device testing.


### Header icon centering

| Check | Result |
|---|---|
| Horizontal and vertical alignment | Explicit CSS grid centering on both icon buttons. |
| Icon box | Fixed 22 × 22 px SVG and theme wrapper, non-shrinking and zero margin. |
| Button geometry | Fixed 44 × 44 px square with consistent 8 px radius. |
| Behaviour | Hover/focus styling, accessible names and theme toggle logic retained. |

**Verification boundary:** Pending CI for this exact commit; no manual device verification claimed.


## ETA calculator polish — review and release gates

| Area | Review result | Evidence |
|---|---|---|
| ETA and Waypoint ETA presentation | Scoped to the two ETA screens; shared date/time, timezone, time-format and results styling. | Final PR diff and the 6-width × 2-theme browser matrix. |
| Calculation invariants | No formula, rounding, row-order, timestamp, timezone conversion or route-total change is intended. | Fixed-fixture comparison against the PR base requires exact visible result equality. |
| Existing interfaces | Existing input IDs, handlers, localStorage key, 12H/24H preference, 200-row ETA cap and 10-waypoint cap retained. | Node regression suite and Playwright flows. |
| Theme and accessibility | UTC tokens, selected time-format state, visible focus ring and active-state contrast verified in Light and Bridge Dark. | Phase 4 browser test and Phase 5 responsive matrix. |
| Cloudflare preview CI | The previous preview gate was tied to an obsolete phase branch. It now runs for PRs targeting main and verifies the preview commit matches the release PR head. | Phase 5 workflow regression test and final PR #30 CI. |
| Production | No production Worker, route, domain, secret or environment setting changed. | GitHub diff scope and deployment workflow. |

**Review boundary:** This is an author-context review, not an independent fresh-context code/security review. Existing release blockers R-018 (independent review), R-020 (physical-device checks), and R-019 (production live/log verification) remain open. Do not merge PR #30 or deploy production until the required owner/reviewer gates are resolved.


## Final ETA polish verification — 2026-12-26

- Implementation phases 0–5 are complete on build/integration at 90feded3239559b3bbc2ed435cb9002da6329dc1.
- Phase 5 CI [#51953094310](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51953094310) passed the Node and local Playwright suites, including exact baseline output comparisons and the six-viewport/two-theme matrix.
- Final release PR #30 CI [#51954043605](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954043605) passed the Node suite, local Playwright suite, Cloudflare preview resolution/readiness checks, and the full Playwright suite against the deployed branch preview.
- The final tested Cloudflare preview was tied to exact commit 5dae9a01ed450da01f375f05add1ed81aedb9d94 at https://e6922ff0-helm-tools.alfredpanakkal.workers.dev/. No production Worker deployment or configuration change occurred.
- No new application Critical/Major finding was identified in this author-context diff review. Calculation, timezone, state, persistence, IDs, handlers, result limits and unrelated calculators remain unchanged.
- R-023 is fixed. R-018 (independent fresh-context review), R-020 (physical-device checks), and R-019 (production live/version/log verification) remain open release gates. This review does not claim those gates passed.
- Final release PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) remains draft, open, mergeable and unmerged pending the owner's next instruction.


## 2026-12-26 — Post-merge status correction

The earlier “Final ETA polish verification” section correctly records the pre-merge review and CI evidence, but its final PR state is now superseded:

- PR [#30](https://github.com/alfredpanakkal/Helm.Tools/pull/30) is **merged**, not open or draft.
- Merge commit: `7173784a6ce08ea268c46dc48d9607936417164e`.
- Main push CI [#51976899701](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51976899701) succeeded. The Static repository checks job, including Node regression tests and documentation/whitespace checks, passed. The separate Browser regression checks job was skipped on this push event.
- Pre-merge PR CI [#51954487728](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/51954487728) passed the full checked-out-source and deployed-Cloudflare-preview Playwright suites.

### Remaining verification records

| Gate | Current status | Interpretation |
|---|---|---|
| R-018 — independent fresh-context code/security review | **Not completed / not evidenced** | The existing review is author-context. Merge does not convert it into an independent review. |
| R-020 — physical-device verification | **Not completed / not evidenced** | Playwright viewport emulation passed, but no physical Android/iPhone verification is recorded. Treat as post-merge device QA, not as a failed implementation phase. |
| R-019 — production live/version/log verification | **Pending** | Confirm the production Worker deployment/version, inspect logs and exercise live calculator flows. A merged PR and green GitHub CI are not proof of production deployment. |

No new application finding is introduced by this documentation update. Do not mark the remaining verification gates as passed without new evidence.


## 2026-12-27 — R-024: Unified calculator PR merged before implementation

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-024 | Minor | PR #34 / release process | PR #34 was merged while it contained only plan/progress documentation. The approved Speed/Time/Distance calculator implementation and its tests were not part of that merge, so the PR did not deliver the feature. | Preserve the merged history as instructed; record the deviation and continue implementation on the existing `build/integration` branch through one follow-up draft PR. Keep all implementation changes and verification in that PR. | **In progress — implementation follow-up tracked in PR #35; final delivery pending** |

The merge diff for `d05eff9eeab5f352b1a1548255c38d2663be1be6` contains only `PLAN.md` and `PROGRESS.md`. The merge did not change `index.html` or add tests. This is a delivery-process gap, not evidence of a regression in the existing calculator.


## 2026-12-27 — R-025: Cloudflare preview readiness / metadata reliability

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-025 | Minor | `.github/workflows/ci.yml` — preview resolution/readiness steps | Cloudflare's PR bot metadata lagged behind the stable branch preview. The initial resolver rejected the stale metadata; subsequent attempts exposed an escaped-marker parsing issue and unauthenticated GitHub API rate limiting. | Added a stable branch-preview fallback restricted to the single changed runtime file `index.html`, and only accepts it after byte-for-byte comparison with the checked-out source. Added the workflow's built-in token with minimal `issues: read` permission and regression tests for the fallback/auth configuration. | **Resolved by the distinct newline-escaping correction in commit `28279e9`; PR CI #52060112553 passed preview URL resolution, HTTP readiness and deployed-preview Playwright (21/21).** |

This is a preview verification pipeline issue, not evidence of a calculator runtime defect. Do not merge until the deployed-preview gate either passes or is explicitly reported as blocked.

Latest evidence on current PR head:
- Workflow #52002972004 passed static checks, the full Node suite, local Playwright and Cloudflare preview URL resolution.
- Cloudflare Build API reports successful preview build `4dbae158-4eb4-4e14-9632-a058ce1294f7` for commit `601939e0baf35bdde858a49d941a7846e5054bda`, with unique preview URL `https://54baf8d5-helm-tools.alfredpanakkal.workers.dev`.
- The workflow's HTTP readiness step remains in progress; deployed-preview Playwright has not run. The external web fetch tool also could not access the unique preview URL. No further preview resolver changes will be made under the three-fix limit.


## 2026-12-27 — Phase 4/5 review and manual security pass

### Changed-scope review

| Area | Review result | Evidence |
|---|---|---|
| Existing Speed baseline | Preserved | Regression fixture 1,340 NM / 5d 12h remains 10.15 knots. |
| Formula correctness | Pass | Pure helper tests cover Speed = Distance / Time, Time = Distance / Speed, Distance = Speed × Time. |
| Input validation | Pass | Blank, negative, non-finite, invalid hour/minute, unsafe duration and out-of-range results are rejected. |
| Zero-value rules | Pass | Time accepts zero distance; Distance accepts zero speed and zero elapsed time; Speed retains positive distance and positive duration requirements. |
| Minute precision | Pass | Integer total minutes; Time mode rounds once to the nearest whole minute and splits into days/hours/minutes. |
| State/result handling | Pass | Mode switches retain inputs; each calculation clears old output first; invalid-to-valid recovery is browser-tested. |
| Sharing | Pass | Uses the current result label/value and suppresses empty/invalid output. |
| Accessibility | Pass by implementation/tests | Native buttons, aria-pressed, labelled inputs, role=group, focus-visible style, hidden controls removed from interaction, aria-live result/notice. |
| Responsive/theme | Pass locally | Playwright checks all 6 supported widths and both themes, including each Speed mode; no physical-device claim. |
| Scope isolation | Pass | Only index.html contains app runtime changes; no other calculator formula or state changed. |
| Dependencies | Pass | No new runtime dependencies or package changes. |
| CI permissions | Pass by inspection | Workflow token is used only for GET PR comments and has issues:read plus contents:read; no write permission and no token logging. |

### Manual security review

- The new calculator logic is pure numeric calculation code. Inputs are converted with Number and validated with Number.isFinite / Number.isSafeInteger before use.
- Calculated Time is rendered with textContent. Speed and Distance use toFixed numeric strings plus fixed unit markup; no user-provided string reaches an HTML sink.
- Mode labels are fixed internal strings. Sharing uses text content and the platform share/clipboard APIs; no remote calculation endpoint or user data storage was added.
- No auth, database, external API, new runtime script, secret, credential or production setting was introduced.
- The preview resolver's stable branch fallback is restricted to index.html and accepts it only after byte-for-byte comparison with the checked-out file. Its GitHub token is scoped read-only.
- No new Critical or Major application-code finding was identified in this author-context pass.

### Review limitations and release gates

- No fresh-context subagent or independent reviewer tool is available. The existing @copilot request on earlier PR #14 has no independent review response; no /code-review or /security-review command is available. R-003 and R-018 remain open.
- No physical Android/iOS device or emulator is attached. Viewport emulation does not prove native keypad, touch or share-sheet behaviour. R-020 remains open.
- The PR workflow has passed static/Node and local Playwright tests, and the preview resolver passed exact-source verification. The subsequent HTTP readiness step did not produce a successful result; deployed-preview Playwright remains unverified. R-025 remains open.
- No production Worker deployment, live-site browser test or production-log inspection was performed. The existing R-019 production verification gate remains open.

**Review verdict:** no new Critical or Major application finding identified; release is **NOT READY** while independent review, deployed-preview verification and existing production/device gates remain open.


## 2026-12-27 — R-026: Cloudflare preview output newline escaping

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-026 | Minor | `.github/workflows/ci.yml:135,172` | The preview resolver split changed-file metadata on a literal backslash-n and wrote the preview URL to `GITHUB_OUTPUT` with a literal backslash-n. The following step received a malformed URL, so HTTP readiness never ran successfully. | Use actual newline escapes in `.split('\\n')` and the `GITHUB_OUTPUT` append; add a regression test in `tests/ci-workflow.test.mjs` that rejects double-escaped delimiters. | **Fixed in commit `28279e9`. RED: run #52060096915 failed the new regression. GREEN: PR run #52060112553 passed 125 Node tests, 21 local Playwright tests and 21 deployed-preview Playwright tests.** |

### R-026 review and release-gate update

- The full PR #35 author-context review found no new Critical or Major application-code issue.
- A fresh-context review was requested from Copilot on PR #35 (comment ID `8112462599`); no independent response has arrived yet. R-003/R-018 remain open until an actual independent review is received.
- R-020 remains a historical physical-device QA gap for earlier merged calculator phases. The current unified Speed follow-up's browser matrix, keyboard, focus and touch-target assertions passed; no physical device was available here.
- Production rollback baseline was recorded read-only: Worker `helm-tools`, deployment `a5e44b5b-58b8-47b9-8f78-faad621b6b7e`, version 15 `eb3f7da5-5b28-4624-ad6e-604963977fb6`. R-019 production live/log verification remains a post-merge task; production was not changed.


## 2026-12-27 — Subtle Precision slider review

### Changed-scope review

- The existing native input[type=range] remains the sole control; its precisionSlider ID, 0–10 range, initial value 6, associated label and existing oninput callback are preserved.
- The visual change is limited to the range control's track/thumb CSS and updatePrecision() progress presentation. The function continues to display the same bracketed precision value and now derives the CSS progress percentage from the control's current min/max/value.
- WebKit and Firefox receive explicit track/thumb styling. Keyboard focus remains visible; the interaction area is 44px high; reduced-motion preferences continue to be honoured by the existing global rule.
- Theme colors are derived from existing CSS variables. No hard-coded theme switch, dependency, external asset, storage, network call or HTML injection surface was added.
- Interpolation calculation and formatting functions were not modified.

### Verification status at PR preparation

- Static regression tests and Playwright browser coverage have been added, including Light/Dark and five viewport widths.
- GitHub Actions results are pending. No test pass, deployed-preview pass, physical-device check or independent review is claimed at this stage.
- No production Worker, route, domain, secret, DNS or deployment setting was changed.


## 2026-12-27 — R-027: Precision slider Playwright pseudo-track measurement

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-027 | Minor (test-only) | browser-tests/precision-slider.test.mjs | Chromium's getComputedStyle(slider, '::-webkit-slider-runnable-track').height returned the native range input's 44px host hit-area, not the authored 9px pseudo-track height. The test therefore failed despite the intended CSS rule being present. | Inspect the authored WebKit track/thumb CSSStyleRule declarations; keep runtime viewport, clipping, hit-area, keyboard and progress checks. | **Fix committed in follow-up branch; Playwright rerun pending.** |

### PR #37 merge verification

- PR #37 was merged into main at 258b4e110165de9ea619863086425562c3f1eac9.
- Merge-triggered static repository checks passed, including 129 Node tests and documentation/whitespace checks.
- The merge-triggered browser job was skipped. The earlier PR browser job failed at R-027; deployed-preview browser verification was skipped as a consequence.
- No production deployment or live-site verification is claimed. No production configuration was changed.


## 2026-12-28 — Mobile Bento dashboard review

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-028 | Minor (test-only) | `tests/pinned-tools.test.mjs:13` | The existing catalogue-order assertion encoded the previous Watch and Anchor order (Anchorage, Wind, CPA/TCPA) and failed after the plan-approved CPA-first order. | Updated the expected order to CPA/TCPA, Anchorage, Wind. Stable tool IDs and pinning behaviour are unchanged. | **Fixed — 135 Node tests passed in PR run #52170934989.** |
| R-029 | Minor (test-only) | `browser-tests/preview-browser.test.mjs:12,146,239,302` | Browser tests selected CPA/TCPA by its former positional card index, so after the approved reorder they clicked another calculator and timed out on CPA controls. | Updated the expected catalogue order and selected CPA by stable `data-tool-id="cpa"` rather than positional index. | **Fixed — 23 local and 23 deployed-preview browser tests passed in PR run #52170934989.** |
| R-030 | Minor (whitespace) | `index.html:1649` | The appended homepage styles retained one trailing-whitespace line, causing `git diff --check` to fail. | Removed the trailing whitespace without changing behaviour. | **Fixed — static CI and whitespace check passed in PR run #52170934989.** |

### Author-context review summary

- Reviewed the complete PR diff and relevant whole-repository guidance, UI conventions, security tests, package manifest, workflow, and source/test structure.
- The runtime change is limited to the static homepage markup and CSS in `index.html`. No calculator engine, formula, unit, route, input/output behaviour, persistence key, backend, database, network service, runtime dependency, secret, or production configuration was changed.
- Existing pin/unpin persistence and menu actions remain intact. The new browser assertion confirms the menu hit target is at least 44 × 44 px at all tested widths.
- The layout uses existing theme variables for surfaces/text and adds only the minimal theme-aware category icon tokens. No new theme mechanism or external asset was added.
- No new Critical or Major application-code finding was identified in the author-context review. R-028 to R-030 are fixed test/whitespace findings.

### Independent and operational release gates

- Independent fresh-context review requested from Copilot on PR #41 (comment 8130370798); response pending. Existing R-003/R-018 remain open until an independent review is received and any findings are resolved.
- Existing R-019 production live/version/log verification and R-020 physical Android/iOS verification remain open. The PR preview is verified, but production and physical devices were not tested.
- Keep PR #41 draft/open. Do not merge while these required review/release gates remain open.


---

## 2026-12-29 — Owner-approved calculator fault fixes (PR #43)

| Finding | Severity | Location | Root cause | Fix | Status |
|---|---|---|---|---|---|
| F1 | Critical | index.html — BEAUFORT_SCALE, getBeaufortData() | Fractional knot values in gaps missed every integer band and fell through to Force 12; the overlapping Force 0 upper bound also classified exactly 1 kt as Force 0. | Round only the lookup speed; set Force 0 to rounded 0 and Force 1 to rounded 1–3. Displayed wind speed remains unchanged. | Fixed in PR #43; fractional and boundary cases tested. |
| F2 | Critical | index.html — CPA aspect | Aspect side used CPA bearing and reversed the relative side instead of the latest observed bearing. | Use normalizeAngle(bearing2 + 180 - tgtTrueCourse); test Green, mirrored Red and rounding near 0°/180°. | Fixed in PR #43; regression tests pass. |
| F3 | Major | index.html — calculateInterpolation() | Linear interpolation did not unwrap reference/value angle intervals across north and did not identify the 180° ambiguity. | Unwrap both intervals on the shorter arc; show a validation message and no result when either pair of endpoints is exactly 180° apart. | Fixed in PR #43; shorter-arc, north-crossing and ambiguity tests pass. |
| F4 | Major | index.html — decimalToTime() | Absolute-value formatting discarded the sign of negative elapsed time. | Prefix a minus sign only when the displayed components are nonzero. | Fixed in PR #43; negative and negative-zero tests pass. |

**Verification:** Implementation workflow #52522272653 passed 143 Node tests, 23 local Playwright tests and 23 deployed-preview Playwright tests. The test-only commit #c61bb01 first reproduced six failures. PR #43 remains draft/open and unmerged. No production changes occurred.


---

## 2026-12-29 — PWA / offline app-shell review findings

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-031 | Minor (test maintenance) | `tests/cloudflare-preview-config.test.mjs:18` | The exact public asset allowlist assertion still expected the pre-PR file list and rejected the already-added `!service-worker.js` entry. | Updated the expected allowlist to include only the explicitly required service worker in addition to the existing public files. The allowlist remains restrictive. | **Fixed — 147 Node tests passed in run #52489715163.** |
| R-032 | Major (CI reliability) | `.github/workflows/ci.yml:108,135` | Cloudflare can deploy a preview commit newer than the PR event checkout. The resolver compared that commit with a SHA unavailable in the checkout and failed before running preview tests. | Fetch the current PR head branch before comparing commit trees. Added a regression assertion for the workflow contract. The resolver now detects newer runtime changes and refuses stale previews rather than failing on a missing Git object. | **Fixed — exact preview resolution and 25 deployed browser tests passed in run #52489715163.** |
| R-033 | Minor (offline cache safety) | `service-worker.js:51,59` | A successful HTTP 200 response could be cached as the app shell even if the response body was not HTML, replacing the usable offline page with unrelated content. | Require `text/html` in addition to HTTP 200, direct root path and non-redirected response before updating the cached shell. Added a non-HTML 200 regression test. | **Fixed — 147 Node tests and 25 local/deployed browser tests passed in run #52489715163.** |
| R-034 | Minor (preview test assumption) | `browser-tests/offline-pwa.test.mjs:21` | The first Cloudflare preview check assumed `/index.html` redirects to `/`. The live preview instead serves the document at `/index.html` with HTTP 200. | Changed the assertion to accept either valid entry path while continuing to verify that offline navigation falls back to the cached canonical root. Recorded the observed route behaviour in the implementation plan. | **Fixed — 25 deployed browser tests passed in run #52489715163.** |

### Phase 1 review summary

- Reviewed the service-worker install/activate/fetch lifecycle, cache versioning, same-origin GET boundary, timeout/abort handling, cache refresh guard and offline fallback.
- Runtime changes are isolated to `service-worker.js`; the application HTML, calculator formulas, input state, persisted preferences and UI are unchanged.
- Runtime behaviour is exercised by Node VM tests and Playwright tests against both the local server and the exact Cloudflare PR preview.
- No new application dependency, remote calculation service, account, backend, database or production configuration change was introduced.
- Whole-codebase independent review remains part of Phase 5; this section records focused Phase 0/1 findings only.


## 2026-12-29 — Phase 5 PWA whole-codebase author review

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-035 | Minor (offline resilience) | `service-worker.js:76-80`; `tests/offline-app-shell.test.mjs:197-210` | If Cache API `put()` failed (for example, storage quota), the outer navigation catch returned the old cached page even though the network had returned a complete successful app shell. | Isolated cache-write failure handling so the successful network response is still served while the known-good offline cache remains unchanged. Added a simulated cache-write failure regression test. | **Fixed — 156 Node tests passed in run #52514641348.** |
| R-036 | Minor (asset freshness) | `_headers:9-24`; `tests/pwa-installability.test.mjs:86-93`; `browser-tests/offline-pwa.test.mjs:180-216` | Favicon, share and PWA icon assets used a 24-hour HTTP cache lifetime. A new service-worker cache version could therefore receive stale branding/icon files from the browser HTTP cache. | Set app-shell branding and icon assets to `public, max-age=0, must-revalidate`; bumped the app-shell cache to v4; added static header and deployed-preview header assertions. | **Fixed — direct preview headers and 26 deployed-preview browser tests passed in run #52514641348.** |
| R-037 | Major (offline timeout correctness) | `service-worker.js:56-65`; `tests/offline-app-shell.test.mjs:165-186` | Fetch resolves when response headers arrive, not when the HTML body is fully downloaded. The original 3-second race could therefore return a response whose body stalled indefinitely instead of falling back to the cached app shell. | Consume a clone of the response body inside the same bounded race. The timeout now covers headers and body; abort returns the last known-good cached root. Added a stalled-body regression test that failed before the fix. | **Fixed — 156 Node tests and 26 local/deployed browser tests passed in run #52514641348.** |

### Whole-codebase author-context review summary

- Reviewed the full PR diff, the single-file application boundary, all seven calculator entry points, service-worker lifecycle, cache version/refresh/timeout logic, Cloudflare asset allowlist and response headers, manifest/icon metadata, browser tests, Node tests, README, repository guidance and CI workflow.
- Calculator formulas, stable tool IDs, calculation handlers, local preference keys, theme logic, backend/network dependencies and unrelated UI are unchanged.
- The worker remains limited to same-origin GET requests. Navigation cache updates require a direct canonical-root HTTP 200 HTML response. The previous cache is retained on failed network requests or cache-write errors.
- Manifest and icons are local assets; the app still has no account, backend, database, remote calculation service or new runtime dependency.
- No production Worker setting, route, domain, DNS record, secret or deployment was changed.
- No new Critical or Major application/security finding remains open from this author-context review. This is not an independent security review.

### Independent and owner-side gates

- Independent whole-codebase review requested from Copilot on PR #42 (comment 8184212886); no review response has arrived. Existing R-003/R-018 remain open.
- No Android/iOS device or emulator is connected. The Chrome install prompt and iOS Add to Home Screen flow remain unverified; R-020 remains open.
- Production live/version/log verification is post-merge and remains open under R-019. PR #42 has not been merged and production was not touched.
- Keep PR #42 draft/open. Do not merge until the independent review and owner-side installability decision are resolved.


---

## 2026-12-29 — Owner-supplied Service Worker faults F5–F7

| Finding | Severity | Location | Root cause | Fix | Status |
|---|---|---|---|---|---|
| F5 | Major | service-worker.js — navigation fetch handler | The 3-second timeout aborted a valid slow download, so a consistently slow connection could keep an old shell indefinitely. | Return cached / at the 3-second response deadline while the original fetch and complete-body read continue under synchronously registered event.waitUntil(); enforce a 30-second hard abort limit. Cache only a complete, direct, non-redirected HTTP 200 HTML response for /. | Fixed in PR #42 head 5565a97; slow-response refresh and stalled-body tests pass. |
| F6 | Minor | service-worker.js — unsuccessful navigation response | Any failed/non-HTML navigation could be replaced by the app shell, including unrelated paths and missing pages. | Restrict cached-app fallback to / and /index.html; return network responses unchanged for all other paths. | Fixed in PR #42 head 5565a97; missing-page and index-fallback tests pass. |
| F7 | Minor | service-worker.js — CACHE_NAME | Cache-first shell assets could remain stale after app-shell changes unless the cache version changed. | Bump cache version to v5 and document the release-time version bump; assert the version in tests. | Fixed in PR #42 head 5565a97. |

**Verification:** Workflow #52522985857 passed 161 Node tests, 26 local Playwright tests and 26 Cloudflare preview Playwright tests. Preview: https://0c22b065-helm-tools.alfredpanakkal.workers.dev. PR #42 remains draft/open; no production change occurred.

**Separate calculator scope:** F1–F4 are handled in PR #43 from main. After PR #43 is merged by the owner, update PR #42 from main and rerun all checks.


---

## 2026-12-30 — Owner approval and merge verification

- Owner approved the code review and confirmed physical Android and iOS testing was completed.
- PR #43 (F1–F4) merged at `047ce708c6df057b2a111f1e47692fcca86a3686`; PR #42 (PWA/F5–F7) merged at `519eebb511634c395497486f2b47572c07f52098`.
- Final main workflow #52719131264 passed 169/169 Node tests and all static repository checks. The browser job was skipped on the main push. Separate latest PR browser workflows passed 26/26 and 27/27 local and Cloudflare-preview tests respectively; there is no combined browser run on the final main commit.
- The owner-approved code review and device QA gates are satisfied. This records owner approval; it does not claim a separate third-party security review.
- Production release verification remains open: no deployment was initiated by this merge, no Cloudflare Workers Builds configuration is associated with `helm-tools`. The initial post-merge check showed Worker version 21, created at 2026-12-30 09:14:19 UTC, before PR #42 merged at 09:14:49 UTC. A subsequent Cloudflare check found Worker version 22 uploaded via Wrangler at 09:15:40 UTC, after the merge. Its metadata does not identify a source commit, so it cannot be attributed to the merged main revision. Production live state remains unverified. Verify the final main revision after the owner deploys it through the established production process.


---

## 2026-12-31 — PR #48 navigation calculator review findings

| Finding | Severity | Location | Root cause | Resolution | Status |
|---|---|---|---|---|---|
| R-048-01 | High | `navigation-calculators.js` — Distance Off | The initial implementation labelled perpendicular distance abeam as range at the second bearing and used an incorrect abeam expression. | Re-derived the geometry from Bowditch §503–504 and USCG ACN §6-26; separated range at second bearing, distance abeam and relative fix offsets; added independent worked-example and sign tests. | Fixed; focused numerical tests pass. |
| R-048-02 | High | `.assetsignore`, `service-worker.js`, `_headers` | The new navigation script was not publicly uploaded or precached, so the screens could fail in deployed/offline use. | Added the script to the asset allowlist, response headers and app shell; bumped cache to v6 and updated offline/browser tests. | Fixed; offline browser tests pass. |
| R-048-03 | High | `navigation-calculators.js` — ship-specific Wheel-Over | The initial mode treated supplied advance as the wheel-over distance, which is not the ATT geometry. | Implemented signed `Advance − Transfer / tan(|Δ|)` with TransNav fixtures, data-provenance warnings and small-angle/180-degree limitations. | Fixed; source matrix and tests recorded. |
| R-048-04 | Minor | `navigation-calculators.js` — trace rendering | Raw waypoint text could enter an HTML trace before numeric validation. | Render formatted numeric waypoint values instead of raw input strings; invalid input is rejected before result rendering. | Fixed; browser validation tests pass. |
| R-048-05 | Medium | `navigation-calculators.js` — required numeric inputs | Blank, null and non-numeric values could be coerced by `Number()` into zero or another unintended value. | Require numeric or non-blank numeric-string inputs in the shared validator and added regression coverage across all four engines. | Fixed; focused and complete Node suites pass. |
| R-048-06 | Medium | `navigation-calculators.js` — radius Wheel-Over | An exact 180° alteration reaches the tangent singularity, where JavaScript can return a large finite value instead of an error. | Reject the exact 180° radius geometry explicitly while retaining the tested near-180° finite case. | Fixed; focused and complete Node suites pass. |

**Remaining review boundaries:** Near-antipodal WGS-84 inverse is explicitly rejected rather than approximated. Optional geographic route intermediates, geographic running-fix coordinates and a turning diagram require owner scope confirmation. Independent fresh-context code/security review remains pending; exact-head CI and fresh Cloudflare preview evidence for implementation head `62dfb67` is recorded in `PROGRESS.md` and PR #48. No Critical or High finding is knowingly left open from this author-context review.


---

## 2027-01-01 — PR #48 independent review remediation and pending follow-up

The fresh-context review at PR head `7a84bdc06c312c0d012cbaa5f0bfb7f806cee701` reported findings F-01 through F-12. The remediation was implemented on PR #48 and verified at implementation head `3c424a40ff0218476e513781a494d64be7c2cf4f`; subsequent documentation-only heads also passed CI.

| Finding | Severity | Disposition |
|---|---|---|
| F-01 | High | Tightened doubling-angle validation with scale-aware tolerance; added tiny-angle and trace-consistency regression fixtures. |
| F-02 | High | Unified homepage/calculator visibility state across About → Back → reopen; added browser regression coverage. |
| F-03 | Medium | Corrected Course to Steer equality-boundary feasibility handling and added a boundary fixture. |
| F-04 | Medium | Preserved lexical negative-zero sign in DMS parsing and rejected conflicting sign/hemisphere input. |
| F-05 | Medium | Added strict whitelist validation for supported Distance Off modes. |
| F-06 | Medium | Added finite-result guards to prevent Infinity/NaN derived results from being returned. |
| F-07 | Medium | Exact 180° Rhumb longitude differences now report direction ambiguity instead of silently choosing a direction. |
| F-08 | Medium | Added focus transfer to calculator screens and focus restoration to the invoking catalogue card. |
| F-09 | Low | Coordinate parsing now rejects non-decimal numeric lexical forms. |
| F-10 | Low | Updated source matrix and progress evidence to current PR implementation and verification heads. |
| F-11 | Medium | Replaced the self-referential running-fix expectation with an independent fixed numerical fixture and added navigation/focus regressions. |
| F-12 | Medium | Added the Royal Navy BR 45(5) Supplement C30 independent Great Circle worked example and numerical fixture. |

**Automated evidence:** final previously verified PR head `78e1e79892bbf007555cd01a389f70f9dbf683ff` passed GitHub Actions run [#566](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/53049867141): 197/197 Node tests, 33/33 local browser tests and 33/33 Cloudflare-preview browser tests. Documentation alignment changes are being added in the same PR and require a fresh final-head CI run before merge.

### Pending independent review — post-merge follow-up

- A fresh independent Copilot review has been requested more than once, but no review submission or inline review threads have been returned.
- The owner has explicitly accepted this as a pending task and authorized merging after documentation and CI gates are satisfied.
- Do not mark independent review complete based on author-context testing, CI or this disposition table.
- After merge, obtain a separate fresh-context review of the merged PR/code, record its exact reviewed commit and findings here, and open a focused follow-up PR for any actionable issues.
