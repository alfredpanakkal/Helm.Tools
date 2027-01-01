# AGENTS.md — Helm.Tools engineering instructions

## Project shape

- This is a static, single-page HTML application. `index.html` contains the shared UI, styles and seven core bridge calculators; `navigation-calculators.js` contains the four navigation calculation engines, structured traces and calculator screens.
- Use vanilla browser APIs and JavaScript. Do not introduce React, a bundler, a backend, a database, or a runtime dependency without explicit approval.
- `package.json` contains development-only tools (currently Playwright and Wrangler); it is not the application's runtime dependency manifest.
- Production is served by the Cloudflare Worker `helm-tools` at `tools.helmology.com`. Treat production Worker configuration, routes, domains, secrets and DNS as protected.

## Non-negotiable change constraints

1. Preserve existing calculator formulas, units, rounding, valid baseline outputs and established zero-value handling unless the task explicitly requests a calculation change.
2. Make the smallest change that solves the request. Keep unrelated markup, styles, state, storage keys and event handlers untouched.
3. Keep the application local-first and usable without an account, remote calculation service or runtime network dependency.
4. Preserve mobile usability, keyboard access, accessible labels, focus visibility and adequate touch targets.
5. Preserve Light, Bridge Dark and system-following theme behaviour. Use existing CSS variables and theme-aware colors rather than hard-coded theme-specific text colors.
6. Do not expose secrets or put private configuration in source control.
7. Never change production Worker settings, domains, routes, secrets or DNS as part of ordinary feature work. Use isolated Cloudflare previews.
8. Do not delete user data or rewrite Git history. Ask before destructive or production-impacting operations.

## Required workflow

- Read `README.md`, `PLAN.md`, `PROGRESS.md` and relevant tests before editing.
- Inspect the current implementation and baseline before changing a calculator.
- Add or update a focused regression test for behaviour changes. For visual-only changes, verify markup, responsive styling and theme inheritance. For navigation-engine changes, add independent numerical fixtures and update `docs/SOURCE_VERIFICATION_FIVE_CALCULATORS.md` when method evidence, assumptions or limitations change.
- Run the dependency-free suite:
  `node --test tests/*.test.mjs`
- Run browser regression tests when the change affects UI, navigation, responsive behaviour, themes or interaction:
  `node --test browser-tests/*.test.mjs`
  The browser suite requires the pinned Playwright development dependency and a served local app, as described by the CI workflow.
- Run `git diff --check` and inspect the final diff for accidental scope expansion.
- Update `PLAN.md` when approved scope or implementation steps change; update `PROGRESS.md` with commit/PR and verification evidence; update `REVIEW_FINDINGS.md` when review findings are raised or closed.
- Keep `BASELINE.md` historical; do not rewrite it to describe later application state.
- Do not claim manual device, production or independent review verification unless it was actually performed.

## UI and icon conventions

- Follow `DESIGN.md` for layout, theme, icon and accessibility conventions.
- The homepage contains seven core bridge calculators and four navigation calculators. Keep all existing tool IDs and navigation screen identifiers stable because navigation and persisted preferences may depend on them. The navigation engines and screens belong in `navigation-calculators.js`; do not duplicate their formulas in `index.html`.
- Calculator badge icons are inline Tabler outline SVGs, 22 × 22 px with 1.75 stroke width, inside the existing badge. Use `currentColor` and import/copy only icons actually needed.
- Do not add a React icon package to this static application.

## Documentation

- Keep README setup and test commands accurate.
- Preserve the upstream license and attribution notices for third-party assets in `THIRD_PARTY_NOTICES.md`.
- `CLAUDE.md` points back to this file; keep one canonical set of engineering instructions.

## Additional execution guardrails retained from integration guidance

- For each active workstream, read its linked specification and implementation plan, and read `REVIEW_FINDINGS.md` before overlapping changes.
- Do not introduce remote fonts, analytics, frameworks, build pipelines, or network dependencies without an explicit plan requirement.
- For behaviour-sensitive changes, use RED → GREEN: add a focused regression test, observe the expected failure, implement the smallest change, then run focused and full suites.
- Preserve the operational warning: navigation calculations are decision-support only and do not replace approved publications, vessel procedures, vessel-specific manoeuvring data, or bridge-team verification. Keep each route model clearly labelled (WGS-84 Vincenty, WGS-84 ellipsoidal Rhumb Line, spherical Great Circle); do not silently substitute models or invent results for unsupported geometry. The radius Wheel-Over mode must remain labelled approximate and not vessel-specific.
- Use the existing integration branch as the staging target; preserve ancestry with merge commits where required. Never discard unmerged work or rewrite shared history.


## Navigation calculator verification

- Read `docs/IMPLEMENTATION_PLAN_FIVE_CALCULATORS.md` and `docs/SOURCE_VERIFICATION_FIVE_CALCULATORS.md` before changing a navigation method.
- Preserve true-bearing, current-set, sign, distance and unit conventions. Do not change a formula based only on an intuitive interpretation; verify it against cited authoritative sources and independent fixtures.
- Test boundary and degenerate geometry, including antimeridian and high-latitude routes, rhumb pole/180-degree ambiguity, current feasibility boundaries, wheel-over turn limits, and Distance Off sign/mode validation.
- A green test suite is not proof of nautical correctness. Keep independent worked-example fixtures separate from implementation expressions; do not derive an expected value by copying the implementation formula.
- Record review findings and their disposition in `REVIEW_FINDINGS.md`. An author-context review is not an independent review; do not mark an independent review complete until a separate reviewer has actually submitted it.
