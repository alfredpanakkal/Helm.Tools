# Waypoint ETA — Mobile Compact Layout Plan

**Branch:** `phase/11-waypoint-eta-mobile-compact`
**Base:** `build/integration`
**Scope:** Waypoint ETA screen only, following the compact ETA layout conventions established in PR #15.

## Invariants

- Preserve existing waypoint input IDs, event listeners, add/remove/undo behaviour and 10-waypoint limit.
- Do not change distance/speed validation, timezone conversion, leg accumulation, duration rounding or ETA arithmetic.
- Keep the desktop layout usable and preserve Light and Bridge Dark themes.
- No horizontal scrolling; keep interactive controls at bridge-friendly touch sizes.
- Share the existing persisted 12H/24H preference with the ETA calculator.

## Implementation phases

| Phase | Status | Work |
|---|---|---|
| 0. Baseline | Done | Inspected current Waypoint ETA markup, generated leg markup, calculation function, global mobile table rules and PR #15 compact ETA styles. |
| 1. Voyage inputs | Done | Compact two-column layout, collapsible Voyage details, shared 12H/24H control, full-width date/time and paired timezone fields. |
| 2. Route legs | Done | Scoped compact leg spacing, paired distance/speed fields, reduced field height and compact waypoint name/header row. |
| 3. Results | Done | Compact mobile result cards with two-column metadata, full-width ETA and a distinct total row. |
| 4. Regression coverage | Done (written) | Added static layout/format tests and Playwright checks for input retention, shared format preference and responsive overflow. |
| 5. Verification | Pending CI | Run full static and browser CI matrix at 360, 390, 412, 430, 768 and 1440px in Light and Bridge Dark. Fix any failures before merge. |
| 6. Review and release | Pending | Review PR diff and CI. No production deployment is included. |

## Verification notes

- The Waypoint ETA calculation continues to derive each leg's timestamp from the existing UTC-adjusted timestamp and leg duration.
- The selected 12H/24H mode changes only displayed hour text; AM/PM is added for 12-hour output.
- CI results are not yet available for this branch. Do not treat the implementation as verified until the new workflow run passes.
