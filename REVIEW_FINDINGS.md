# Helm.Tools — Review Findings

**Review date:** 2026-12-23  
**Reviewed ref:** phase/7-step-a-corrective-fixes  
**Repository:** alfredpanakkal/Helm.Tools  
**Review type:** Whole-codebase self-review. This is not the required independent fresh-context review.

## Current findings

| ID | Severity | File / line | Problem | Fix | Status |
|---|---|---|---|---|---|
| R-001 | Major | index.html dynamic waypoint/target names and result markup | User-entered names were interpolated into HTML sinks without escaping. | Added escapeHtml() and escaped names at each identified sink; security regression tests added. | **Fixed** |
| R-002 | Minor | Preview deployment | No branch preview was initially available; production HTTP did not verify branch code. | Created isolated helm-tools-preview-step-a Worker with a version-pinned preview URL; no production route or Worker changed. | **Fixed — browser run pending on current version** |
| R-003 | Major | Review process | No independent fresh-context reviewer or /code-review /security-review tool is available in this environment. | Posted an @copilot review request on PR #12; no independent response received yet. | **Open — independent review required** |
| R-004 | Minor | Repository tooling | No app build, lint or TypeScript configuration exists. | Kept the static app build-free; added only a dev-only pinned Playwright dependency for browser tests. | **Documented; no app build command applicable** |
| R-005 | Major | index.html CPA/TCPA observation interval | A backwards same-day pair such as 0836→0830 could be treated as next-day rollover and yield a misleading result. | Apply midnight rollover, then reject gaps over the approved 60-minute maximum. Preserve 2358→0004. | **Fixed — regression passed in CI** |
| R-006 | Major | index.html ETA speed interval loop | Tiny positive intervals could create an unbounded row loop and freeze the browser. | Preflight the same stepping rule and reject row 201 before rendering partial results. | **Fixed — >200 rejected and exactly 200 accepted in CI** |
| R-007 | Minor | index.html mobile button and wind-side selector CSS | A button measured 47.99998px in Chromium; Starboard was clipped at 360px. | Use 49px CSS minimum for buttons and 112px selector width with stacked row at <=380px. | **Code fixed; latest Playwright run pending** |
| R-008 | Minor | index.html lines around 2370, 2374, 2592–2615 | Optional waypoint/target row-construction values were inserted into HTML value attributes without escaping. Current UI does not pass user input to these optional parameters, but the HTML sinks were unsafe for future callers. | Escape all optional waypoint and target values with escapeHtml(); expand tests/security.test.mjs. | **Fixed — regression passed in CI** |
| R-009 | Major | Cloudflare Workers Git build trigger / Wrangler configuration | Cloudflare's phase-7 build trigger runs npx wrangler preview but the repository has no Wrangler configuration with a required previews block. Builds fail and are not deployed. | Add an approved Wrangler static-assets/preview configuration or update the account build trigger. | **Open — requires owner approval because this changes hosting/deployment configuration** |
| R-010 | Minor | README.md hosting instructions | README instructed users to deploy via Cloudflare Pages, but production is served by the helm-tools Worker with static assets. | Replace Pages instructions with the current Worker hosting description. | **Fixed in this branch** |
| R-011 | Minor | Repository root | No PLAN.md was present, so the approved implementation/release plan was only in the conversation. | Add PLAN.md from the owner-approved plan and amendment. | **Fixed in this branch** |
| R-012 | Minor | Temporary preview Worker response headers | The preview proxy forwarded raw.githubusercontent.com's restrictive CSP, preventing inline app scripts from running in browser tests. | Replace the upstream CSP with a preview-specific policy while retaining no-index and content-type protections. | **Fixed; browser tests now execute app JavaScript** |

## Whole-codebase checks

- Reviewed the complete single-file application, all seven calculator flows, dynamic row creation/removal, input validation, result rendering and the full set of innerHTML sinks.
- Verified user-entered waypoint/target names and all optional row-construction values are escaped before HTML interpolation. Remaining HTML assignments use static markup, internal status strings or numeric/formatted calculation output.
- Reviewed CPA/TCPA HHMM parsing, rollover and 60-minute guard; ETA preflight and 200-row limit; time-zone offset parsing; date validation; clear/undo behaviour; and mobile breakpoints.
- Reviewed CI triggers, Node regression suite, Playwright preview suite, README, plan and operational records.
- No calculation formula changes were made.
- No secrets, authentication, database or remote calculation service were introduced.
- The app remains runtime-dependency-free. Playwright is a dev-only CI dependency.

## Verification evidence

- Static GitHub Actions run #79: 48 tests passed, 0 failed; static entry point, README and whitespace checks passed.
- The latest Playwright preview run (#80) is currently in progress against the current version-pinned temporary Worker. Do not mark the browser matrix complete until that run finishes successfully.
- CSS-only responsive inspection covered 7 calculator screens × 4 widths × 2 themes = 56 combinations; no horizontal overflow or undersized button was found in that pass. A subsequent real Chromium run exposed fractional button-height rounding, now addressed with a 49px CSS minimum.
- No real-phone or iPhone Safari test has been performed.
- No production deployment or production log check has been performed.
- Cloudflare Git build trigger logs show the missing previews block error described in R-009.

## Merge decision

**Not cleared for merge.** R-003 independent review and R-009 Cloudflare trigger remain open; real-device verification is also outstanding. The current Playwright run must pass before browser verification can be marked complete. Do not merge or deploy while any wrong or misleading navigation result is open.
