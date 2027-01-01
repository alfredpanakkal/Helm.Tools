# Helm.Tools UI/UX baseline

**Baseline ref:** `main` at `45caa784e21073d71a68a5e17fbfb422be47baec`  
**Inspection date:** 2027-01-02  
**Scope:** Mobile-first UI/UX review; no production or calculation changes.

## Current application structure

- Static single-page application in `index.html`, with four navigation calculation screens and engines in `navigation-calculators.js`.
- Eleven calculators: ETA, Waypoint ETA, Speed – Time – Distance, Interpolation, Anchorage, Wind, CPA/TCPA, Route Calculator, Course to Steer, Wheel-Over Point and Distance Off.
- Local-first/offline app shell; no runtime framework or calculation backend.
- Light, Bridge Dark and System appearance modes.
- Node regression tests and Playwright browser tests are present; Playwright requires the pinned development dependency and a browser installation.

## Homepage findings

- The homepage already has a compact, single-column mobile catalogue below 760px, with icon/name rows and hidden descriptions/counts.
- Desktop uses a two-column catalogue with richer calculator cards.
- Pinned tools, per-tool menus and the existing tool IDs are part of the current behaviour and must remain intact.
- The latest CSS includes multiple appended visual-system overrides. Any changes should be scoped and minimal rather than introducing another broad stylesheet or replacing the established catalogue.

**Conclusion:** Phase 1's main mobile catalogue direction is already implemented. Do not rebuild it. Only address reproducible defects found by responsive/browser checks.

## Calculator-screen findings

- ETA and Waypoint ETA already use native `details/summary` groups for related inputs and have screen-specific mobile result-table styling.
- Speed – Time – Distance uses a three-mode selector, a shared input card, three time fields and a separate result card. Its calculation mode, input IDs and value retention are covered by `tests/speed-modes-ui.test.mjs`.
- Other calculators have different information density and cannot safely be forced into one generic form layout. Each screen needs an individual required-versus-optional input review.
- CPA/TCPA includes operational risk information and a relative-motion plot; warnings and status must not be hidden as a visual simplification.
- Navigation calculator screens carry model assumptions and decision-support limitations; those notices must remain visible.

## Initial implementation target

The first code pilot is a narrowly scoped mobile layout refinement for the Speed – Time – Distance screen. It will retain the current three-mode control and all input/result elements, while making the three time-entry fields an explicit equal-width grid at phone widths and reducing only local card spacing. No calculation or state code is in scope.

## Verification limitations

- Repository files and existing tests were inspected through the current GitHub source.
- No real-device browser session or local Playwright execution was available during this baseline capture.
- Automated verification must run against the exact feature-branch/PR head before merge. Real-device checks must be reported separately rather than inferred from viewport emulation.
