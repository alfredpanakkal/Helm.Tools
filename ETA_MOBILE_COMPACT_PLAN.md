# Helm ETA — Mobile Compact View

**Repository:** `alfredpanakkal/Helm.Tools`
**Scope:** ETA calculator frontend only. Calculation logic, state, persistence, validation, date formatting and timezone conversion must remain unchanged.

## Phases

| Phase | Work | Verification |
|---|---|---|
| 0. Baseline | Inspect the single-file app, ETA markup, CSS, calculation function, tests and release branches. | Record the baseline commit and existing CI coverage. |
| 1. Compact inputs | Arrange voyage fields in a two-column grid; keep current date/time full-width with refresh; use a two-column speed grid and full-width interval. | Existing input IDs and event listeners remain unchanged. |
| 2. Compact results | Restore one visible table header and compact three-column rows on mobile, retaining full ETA date/year and UTC offset. | Existing result generation and date/time formatting remain unchanged. |
| 3. Section organisation | Use two native disclosure sections, Voyage details and Speed settings, both expanded initially. | Collapse/expand does not clear or recreate inputs. |
| 4. Header/navigation | Make small responsive spacing reductions while preserving fixed navigation and safe-area padding. | Header controls remain visible; navigation does not cover content. |
| 5. Responsive verification | Test 360, 390, 412, 430, 768 and 1440px in both themes. | No horizontal overflow, clipping or overlap; date/time controls remain usable. |
| 6. Regression | Run existing tests plus layout tests and browser checks. Compare ETA calculation outputs before/after. | No changes to calculation code or output semantics. |
| 7. Documentation | Update progress and verification notes. | Record files, tests, screenshots, open issues and PR state. |

## Design targets

- Input controls: 44–48px high; labels 12–13px; card padding 12–14px; compact 9–12px gaps.
- Voyage details: time format and distance half-width; current date/time full-width; timezone fields half-width.
- Speed settings: minimum and maximum half-width; interval full-width.
- Results: one visible header, aligned Speed / ETA / Steaming time columns, compact rows, full arrival date/year and timezone.
- Both Light and Bridge Dark themes remain supported.

## Guardrails

- Do not edit `calculateETA`, timezone helpers, shared input initialisation, event listeners or persistence.
- Do not change the ETA stepping rule, 200-row cap, date output, rounding or timezone math.
- Do not add dependencies or change the other six calculator screens.
- Do not merge the release PR or deploy production as part of this UI change.
- Treat the 35–45% form and 40–50% results height reductions as targets, not measured claims.
