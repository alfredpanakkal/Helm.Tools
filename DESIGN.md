# Helm.Tools design conventions

## Product and layout

- Helm.Tools is a mobile-first, single-page static application for seven bridge calculators.
- Preserve the established Helmology visual language; improve individual components without redesigning the product unless the task explicitly calls for it.
- Keep the home catalogue compact and readable. Calculator navigation, tool IDs and pinning behaviour are part of the existing UX contract.
- Prefer existing CSS variables, spacing and component patterns over one-off overrides.

## Themes and color

- Supported appearance modes: Light, Bridge Dark and system preference.
- Text and icon colors must remain legible in both Light and Bridge Dark.
- Use existing semantic variables such as `--text-main`, `--text-muted`, `--text-bright`, `--accent-light`, `--bg-card`, `--table-header-bg` and `--border-color` where applicable.
- Avoid introducing a second, competing theme mechanism or hard-coding dark-only icon colors into shared components.

## Calculator badge icons

The seven homepage calculator badges use Tabler outline icon artwork:

| Calculator | Tabler icon |
|---|---|
| ETA | `clock-hour-4` |
| Waypoint ETA | `route-2` |
| Speed | `gauge` |
| Interpolation | `chart-dots` |
| Anchorage | `anchor` |
| Wind | `wind` |
| CPA / TCPA | `radar-2` |

Icon presentation rules:

- Draw at 22 × 22 CSS pixels inside the existing approximately 40 × 40 px badge.
- Use a 24 × 24 SVG viewBox, no fill, `currentColor` stroke, stroke width `1.75`, round caps and round joins.
- Keep badge color/background theme-aware through the existing CSS.
- Mark decorative icons `aria-hidden="true"`; calculator names remain the accessible text labels.
- Keep icon artwork inline and local. Do not add a runtime icon package or remote icon font to this static app.
- Add only icons that are actually used.

## Navigation calculator badges

The four Navigation calculators use the same local Tabler outline SVG system and badge treatment as the core calculators:

| Calculator | Icon concept |
|---|---|
| Route Calculator | Route with waypoints |
| Course to Steer | Compass / current vector |
| Wheel-Over Point | Turning arrow |
| Distance Off | Bearing compass |

Keep their SVGs at 22 × 22 px in a 24 × 24 viewBox, with 1.75 px currentColor strokes, round caps and joins, and aria-hidden="true". Use the existing Passage badge color/background tokens so the Navigation section does not introduce a separate icon style.

On mobile, use compact horizontal icon-and-label cards in the two-column catalogue. Keep tool names and short descriptions readable, preserve the 40 px icon badge where space permits, and retain the existing card and menu interaction targets. The compact layout should fit the complete 11-tool catalogue on a typical 360–412 px wide, 780–900 px tall phone viewport where practical.

## Accessibility and responsive behaviour

- Preserve keyboard activation and visible focus indicators.
- Keep touch targets at least 48 px where the existing interaction contract requires it.
- Test narrow mobile layouts as well as tablet and desktop widths when changing shared components.
- Do not use icon shape or color as the only means of identifying a calculator; retain its visible name.


## Header action icons

- The header About action uses an inline Tabler `info-circle` icon; the theme action uses a Tabler-style sun/moon icon that indicates the available switch.
- Keep both actions icon-only, in 44 × 44 px targets. Do not add visible text labels or descriptions; retain accessible `aria-label` and tooltip text.
- Theme icon artwork uses a 24 × 24 viewBox, 22 × 22 CSS pixels, 1.75 stroke and `currentColor`. The moon appears in light mode (switch to dark); the sun appears in dark mode (switch to light).
- Preserve the existing system-preference initialization and explicit theme toggle behaviour.


### Header icon alignment

- Center header action glyphs on both axes with a 44 × 44 px fixed square button, grid centering and a 22 × 22 px icon box.
- Keep the SVG as a non-shrinking block with zero margins; center the theme icon wrapper independently so inherited button styles cannot shift either glyph.
- Use consistent 8 px corner radius and preserve the existing hover, focus, accessible-name and theme behavior.
