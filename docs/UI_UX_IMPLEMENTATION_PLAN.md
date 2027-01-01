# Helm.Tools mobile-first UI/UX implementation plan

**Reference:** `ceorkm/mobile-app-ui-design` methodology, adapted to Helm.Tools' existing maritime workflow and visual language.

## Objective

Reduce mobile scrolling and visual clutter while keeping essential navigation, inputs, warnings and results immediately understandable. Preserve the established Helm.Tools identity and retain a more information-dense desktop layout.

## Non-negotiable constraints

- Keep the static HTML, CSS and vanilla JavaScript architecture; add no runtime dependencies.
- Do not change calculation formulas, rounding, units, validation rules, field IDs, storage keys, calculator IDs or event handlers for presentation-only work.
- Preserve all eleven calculators, pinning, navigation, Light / Bridge Dark / System themes and offline operation.
- Keep operational warnings visible and never hide required inputs behind an advanced toggle.
- Keep interactive targets at least 48px where practical; preserve keyboard focus and accessible labels.
- Use existing theme tokens and local Tabler SVG icons. No remote fonts, icon packages or analytics.

## Phases

| Phase | Scope | Exit criteria |
|---|---|---|
| 0. Baseline | Record current homepage, calculator-screen patterns, CSS architecture, tests and known constraints. | `UI_UX_BASELINE.md` records evidence and the initial scope. |
| 1. Homepage | Validate the existing compact mobile catalogue and richer desktop catalogue. Fix only demonstrated layout/accessibility defects. | Eleven tools remain discoverable; mobile rows are compact; desktop cards remain detailed; pinning and menus work. |
| 2. Pilot calculator | Refine Speed – Time – Distance as the first calculator-screen pilot. Keep mode selection and essential inputs prominent; reduce avoidable vertical space. | All three modes, retained values, result states and keyboard/touch behaviour remain unchanged. |
| 3. Apply screen patterns | Review ETA, Waypoint ETA, Interpolation, Anchorage, Wind, CPA/TCPA and four navigation calculators. Group genuinely optional settings; keep essential operational inputs and warnings visible. | Each screen has a consistent hierarchy and no calculator-specific behaviour regression. |
| 4. Desktop refinement | Preserve the mobile-first hierarchy while using available desktop width for useful side-by-side groups and result layouts. | No awkward stretching, excessive whitespace or horizontal overflow at desktop widths. |
| 5. Accessibility and resilience | Check keyboard operation, focus, labels, contrast, reduced motion, zoom, orientation and narrow layouts. | No critical accessibility or responsive regressions. |
| 6. Documentation and release review | Update design/agent guidance and progress/review records; run full automated suites and inspect the final diff. | CI passes on the exact PR head; limitations and unverified real-device checks are recorded. |

## Responsive verification matrix

- Phone: 360, 384, 393 and 412 CSS px.
- Tablet: 768 CSS px.
- Desktop: 1024 and 1440 CSS px.
- Themes: Light, Bridge Dark and System.
- Check horizontal overflow, touch target dimensions, text wrapping, bottom navigation/safe areas, focus visibility and calculator result readability.

The 393px viewport is the primary reference width; it is not a substitute for testing other phones or real-device browser behaviour.

## Implementation order

1. Complete and record the baseline.
2. Treat the current compact mobile homepage as existing work; do not rebuild it without a reproducible defect.
3. Make a small, presentation-only change to the Speed – Time – Distance screen and add focused regression coverage.
4. Verify the pilot before applying the pattern to other calculators.
5. Keep the work in one feature PR. Do not merge or deploy without a separate release decision and successful verification.

## Definition of done

- All eleven calculators remain available and recognisable.
- Mobile screens show essential inputs and outputs with less avoidable vertical space.
- Optional settings are clearly distinguished from required inputs.
- Desktop remains information-rich and usable.
- Calculation results, validation, state retention, themes, pinning, accessibility and offline behaviour are preserved.
- Node and Playwright suites pass; the exact PR head is reviewed; docs reflect the delivered implementation.


### Phase 3 progress — Interpolation pilot (2027-01-02)

The first Phase 3 screen is Linear Interpolation. Its mobile layout now uses two-column paired input groups and four-column time entry groups, with minimum-width safeguards. Existing control IDs and event handlers are unchanged. The new focused regression test is `tests/interpolation-mobile-layout.test.mjs`. Continue with one calculator per reviewable change; do not treat this pilot as completion of all Phase 3 screens.
