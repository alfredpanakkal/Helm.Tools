# ETA Calculators Polish — Design

**Date:** 2026-12-24  
**Repository:** `alfredpanakkal/Helm.Tools`

## Intent

Improve the daily-use ETA by Speed Interval and Waypoint ETA screens so they feel compact, precise, and instrument-like on mobile and desktop, without changing any navigation-time calculations or established user behaviour.

## Goals

- Refine input density, grouping, focus states, unit treatment, and column alignment in both ETA calculators.
- Make Waypoint ETA dynamic-leg inputs clear and compact while preserving leg editing and removal behaviour.
- Treat result presentation as a primary design goal: improve alignment, hierarchy, type weight, empty states, and the perceived immediacy of live updates.
- Keep shared date, time, timezone, and 12H/24H controls visually consistent.
- Verify Light and Bridge Dark themes, including result tables and shared controls, at 360, 390, 412, 430, 768, and 1440px widths.

## Non-goals

- No CPA/TCPA work or changes to any other calculator.
- No new visual system or broad application redesign.
- No new runtime or development dependencies.
- No production deployment until all implementation, regression, and release checks pass.

## Approaches considered

1. **Global calculator redesign:** rejected because it expands the surface area and risks unrelated tools.
2. **ETA-only refinement with shared visual language and calculator-specific layouts:** selected because it concentrates effort on the two priority calculators while reusing existing Helm patterns.
3. **Rewrite the ETA screens:** rejected because the current compact ETA work and calculation paths are established and should be preserved.

## Design direction

Retain and refine the existing compact ETA-by-Speed-Interval layout. Bring Waypoint ETA into the same visual language, but keep its layout tailored to dynamic waypoint legs. Use consistent spacing, labels, units, focus treatment, borders, and typography without forcing identical field arrangements.

Present outputs as a clear instrument readout: stable column alignment, distinct primary ETA/duration values, restrained secondary metadata, useful empty states, and clear visual feedback when results update. Ensure both themes maintain sufficient contrast and legibility.

## Constraints and safeguards

- Preserve `calculateETA()` and `calculateWaypointETA()` calculation behaviour and formulas.
- Preserve existing input IDs, event handlers, persistence, and 12H/24H preference behaviour wherever possible.
- Preserve timezone handling, including quarter-hour UTC offsets.
- Preserve the ETA result cap of 200 rows and Waypoint ETA cap of 10 waypoints.
- Do not add dependencies or modify unrelated calculators.
- Add or update tests before implementation changes; verify calculation equivalence and existing regression coverage.
- Do not deploy to production before implementation, responsive, theme, and regression verification is complete.

## Definition of done

Both ETA calculators feel tighter, more precise, and more instrument-like while remaining calculation-identical.
