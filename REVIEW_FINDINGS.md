# Helm Tools — Review Findings

**Review date:** 2026-12-23
**Reviewed ref:** `phase/6-mobile-usability`
**Repository:** `alfredpanakkal/Helm.Tools`
**Scope:** Entire static `index.html`, new regression tests, CI workflow and all seven calculator flows.

## Findings

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-001 | Major | `index.html` lines 2337, 2465, 2558, 2836, 2849 | User-entered waypoint and target names were interpolated into `innerHTML` for dynamic input attributes, result rows and maneuver recommendations. A crafted name could be interpreted as markup/script. | Added `escapeHtml()` and escaped names at every identified HTML sink. Added `tests/security.test.mjs` covering markup payloads and all name sinks. | **Fixed** |
| R-002 | Minor | Deployment / browser verification | No Cloudflare Pages project or PR preview deployment is exposed in the connected Cloudflare account. The account exposes a `helm-tools` Worker with a production deployment dated 2026-12-17. Production HTTP 200 does not verify this branch. | No hosting or environment settings changed. Need an existing preview URL or explicit approval to establish a preview deployment. | **Open — blocked** |
| R-003 | Minor | Review process | No fresh-context subagent, `/code-review`, or `/security-review` tool is available in this environment. This review is a self-review, not an independent review. | Request an independent reviewer before merge. | **Open — blocked** |
| R-004 | Minor | Repository tooling | The static repository has no package manifest, lint/type-check/build scripts, or existing build system. These checks cannot be reported as passing. | Added dependency-free Node regression tests and full inline-script syntax parsing in CI. No framework or build tooling added. | **Documented — not applicable** |

## Whole-codebase checks

- Reviewed all seven calculator functions and their input/result handling.
- Reviewed every `innerHTML` assignment. User-controlled names are escaped; remaining assignments contain static markup, numeric/formatted calculation output, or internally generated status text.
- Reviewed time-zone conversion, HHMM parsing, date rollover and rounded duration handling.
- Reviewed clear/undo flows and dynamic waypoint/target insertion/removal.
- Reviewed touch target sizing, input boundary contrast tokens and responsive CSS breakpoints.
- No formula changes were intentionally made.
- No secrets, authentication flows, database integrations or external dependencies are present in this static app.

## Verification evidence

- Latest PR CI run: **#54 — passed**.
- Node regression tests: **44 passed, 0 failed**.
- Full inline application JavaScript parsed with `vm.Script`.
- Static entry-point, README and `git diff --check` steps passed.
- No local clone, browser preview, Playwright run, production deployment or production log check was available/performed.

## Merge decision

**Not cleared for merge yet.** R-001 is fixed. R-002 and R-003 remain open. Browser verification at 360, 390, 768 and 1440px in both themes is still required, followed by an independent review. Do not treat the production page as a preview of this branch.

## Step A corrective findings

| ID | Severity | File / area | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-005 | Major | CPA/TCPA observation interval | A backwards same-day pair such as 0836→0830 was treated as a next-day rollover, producing a misleading 1434-minute interval and a result. | Apply midnight rollover, then reject intervals greater than the owner-approved 60-minute maximum. Preserve 2358→0004. | **Fixed — PR #12 CI run #63; regression passed** |
| R-006 | Major | ETA speed interval loop | Very small positive intervals could generate an effectively unbounded number of rows and freeze the browser. | Preflight the same speed-stepping rule and stop after detecting row 201; render no partial results. | **Fixed — PR #12 CI run #63; >200 rejected and exactly 200 accepted** |
| R-007 | Minor | Mobile controls and apparent-wind side selector | Some buttons were below 48px high; Starboard text was clipped at 360px. | Apply a 48px minimum height to all buttons; stack the apparent-wind row and allocate 112px to the side selector at widths up to 380px. | **Static regression checks passed in PR #12 CI run #63; real browser check pending** |

**Step A verification note:** PR #12 is open. No GitHub Actions run/status was returned for its current head. A local clone attempt failed because this runtime could not resolve github.com, so the new tests have not been executed here. Cloudflare's PR bot reported a failed build for the helm-tools production environment, with deployment state Not deployed and no preview URL. No production deployment was made.

**Run #63 evidence:** GitHub Actions PR run for commit `5ccd68359a3e8fd830d1ee1ba015d7da12ad82b2` completed successfully. `node --test tests/*.test.mjs`: 48 passed, 0 failed. Static app entry point, README and diff whitespace checks also passed. The 200-row boundary fixture was adjusted to represent exactly 200 rows under the existing loop's `maxSpeed + 0.001` condition.
