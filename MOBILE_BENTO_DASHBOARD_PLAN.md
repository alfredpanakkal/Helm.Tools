# Mobile Bento Dashboard — Implementation Plan

## Status

**Planning only.** This document is the sole intended change in the planning PR. No application code, styles, assets, calculator logic, routes, configuration, or production files are to be changed until this plan is approved.

## Objective

Reorganise the seven-calculator Helm.Tools landing page into a compact, mobile-first two-column Bento Grid. Improve scanability and reduce unnecessary vertical scrolling while preserving the established Helm.Tools design language.

This is a presentation and responsive-layout change only. It must feel like a refinement of the current interface, not a new visual design.

## Design principles

Preserve and reuse the existing:

- Helm.Tools header, logo, branding, About control, and theme control.
- Typography, font scale, weights, and text hierarchy.
- Dark and light theme tokens, including system-theme detection.
- Charcoal dark-mode surfaces and subtle grid background.
- Existing card border treatment, corner radii, spacing language, and restrained depth.
- Icon library, icon stroke treatment, and existing icon meanings.
- Focus, hover, active, and keyboard interaction conventions.

Do not introduce a new design system, new fonts, decorative gradients, heavy shadows, or unrelated visual effects. Use existing design tokens and components wherever possible.

## Target landing-page structure

Keep the two existing calculator categories and their current tool membership.

### Passage — four calculators

Display a balanced 2 × 2 grid:

1. ETA
2. Waypoint ETA
3. Speed - Time - Distance
4. Interpolation

Each card should contain:
- Existing calculator icon in the existing icon-badge treatment.
- Calculator title.
- A short descriptor, preferably two or three words.

Suggested concise descriptors:
- ETA — Speed intervals
- Waypoint ETA — Leg timing
- Speed - Time - Distance — Conversions
- Interpolation — Between values

### Watch & Anchor — three calculators

Display CPA / TCPA as a full-width card, followed by Anchorage and Wind side-by-side:

1. CPA / TCPA — full-width priority card; descriptor: Closest approach
2. Anchorage — Chain & swing
3. Wind — True & apparent

Keep the existing calculator order within each category unless repository inspection identifies a current intentional order that must be preserved.

## Implementation phases

### Phase 0 — Repository inspection and baseline

Before editing application files:

- Inspect the current landing-page markup/components and related styles.
- Identify the existing category, calculator-card, icon, theme, and navigation implementations.
- Identify current responsive breakpoints and design tokens.
- Record existing routes and verify all seven calculator destinations.
- Identify existing tests and available browser-test workflows.
- Capture a baseline for the current page at representative mobile, tablet, and desktop widths.

Do not change code during this phase. Reuse the existing implementation patterns rather than replacing working components.

### Phase 1 — Landing-page layout restructuring

- Replace the current vertically stacked calculator presentation with the specified two-column Bento Grid.
- Keep the existing category headings and tool counts.
- Use a 2 × 2 grid for Passage.
- Use a full-width CPA / TCPA card above a two-column Anchorage/Wind row for Watch & Anchor.
- Make each complete card a single clear navigation target.
- Preserve existing destinations and navigation behaviour.

### Phase 2 — Card content and visual refinement

- Retain existing icon assets and icon meanings.
- Keep icon badges consistently sized and icons visually centred.
- Use concise descriptors without changing calculator names.
- Align card padding, internal gaps, title placement, and card heights with the existing visual language.
- Remove redundant chevrons and per-card three-dot controls from the landing-page cards where they do not provide an essential action.
- Do not introduce new card actions or menus as part of this change.

### Phase 3 — Category differentiation

- Apply a restrained cool cyan/teal accent to Passage icon badges.
- Apply a restrained amber accent to CPA / TCPA and a compatible cool blue/teal accent to Anchorage and Wind, consistent with the existing palette.
- Prefer existing theme-aware tokens. If a token is missing, add only the smallest necessary theme-aware token rather than hardcoding surface colours.
- Verify contrast and legibility in both light and dark themes.
- Keep category headings, borders, and backgrounds consistent with the existing interface.

### Phase 4 — Responsive behaviour

- Mobile: use the two-column card layout with the CPA / TCPA full-width exception.
- Tablet and desktop: adapt available width using existing breakpoints and spacing conventions; preserve the same category hierarchy.
- Keep card titles readable and prevent clipping or awkward wrapping, including the long Speed - Time - Distance title.
- Prevent horizontal overflow.
- Preserve comfortable touch targets and adequate separation between cards.
- Reduce unnecessary vertical space in the landing-page introduction and category sections.
- Aim to make all seven tools visible on common mobile viewports where practical, but do not force the layout or shrink tap targets merely to guarantee zero scrolling on every device.

### Phase 5 — Theme and interaction compatibility

- Preserve the existing light, dark, and system theme behaviour.
- Ensure accent colours, borders, card surfaces, text, and focus indicators work in both themes.
- Preserve keyboard navigation and visible focus states.
- Ensure each card has a clear accessible name and a sufficiently large interactive area.
- Confirm the About and theme controls remain unchanged and usable.

### Phase 6 — Quality assurance

Verify:

- All seven calculators appear under the correct category.
- All seven cards open their existing calculator routes.
- No route, navigation, or calculator behaviour has changed.
- No horizontal overflow at representative mobile, tablet, and desktop widths.
- Long titles and descriptors remain readable.
- Card spacing, alignment, and icon centring are consistent.
- Touch targets remain comfortable.
- Dark theme, light theme, and system-theme detection continue to work.
- Existing offline behaviour remains intact.
- Existing automated tests pass.
- TypeScript checks pass, where applicable.
- Production build succeeds.
- Browser checks cover representative narrow and wide viewports.

Fix only regressions introduced by this landing-page change. Do not expand scope into unrelated cleanup.

### Phase 7 — Documentation and delivery

- Update `PROGRESS.md` with the implementation status, verification results, and any remaining limitations.
- Update other repository documentation only if the completed implementation makes an existing instruction or description inaccurate.
- Keep the implementation in one feature PR.
- Report the changed files, test/build results, and any checks that could not be run.

## Technical constraints and exclusions

Mandatory constraints:

1. Do not modify calculator calculation engines or formulas.
2. Do not modify calculator input, output, persistence, or calculation behaviour.
3. Do not change calculator routes or navigation destinations.
4. Do not remove or rename calculator functionality.
5. Do not add dependencies.
6. Do not replace the existing design system or introduce a separate component framework.
7. Do not break offline functionality.
8. Do not add favourites, pinning, live calculation previews, category tabs, or dashboard state.
9. Do not alter About or theme-control behaviour.
10. Keep changes surgical and limited to the landing-page presentation and directly related responsive styles.

## Acceptance criteria

The implementation is complete when:

- The landing page uses the specified two-column Bento arrangement.
- All seven calculators remain discoverable and navigate correctly.
- The design is recognisably the existing Helm.Tools interface.
- The layout works across mobile, tablet, and desktop sizes without horizontal overflow.
- Light, dark, and system themes remain correct.
- Accessibility and touch-target quality are maintained.
- No calculator logic or offline functionality is affected.
- Required tests, type checks, and production build pass.
- Documentation accurately records the implementation and verification.

## Delivery sequence

1. Review and approve this plan.
2. Implement all approved phases in one feature branch and one implementation PR.
3. Run the verification checks and update documentation in that same implementation PR.
4. Keep the planning PR limited to this document; do not start implementation in it.
