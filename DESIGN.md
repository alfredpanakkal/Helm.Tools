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

On mobile (up to 759 px), use a deliberately minimal, single-column tool launcher. Each calculator is one compact horizontal row with its local outline icon and visible name; hide secondary descriptions and tool counts, and keep the section headings. Use a 34–36 px icon badge, at least 48 px interaction targets for card/menu actions, and compact 56–58 px rows. Preserve pinned-tool behaviour, calculator IDs, keyboard activation, focus indicators and the 11-tool order. The goal is a quiet, low-clutter launcher rather than a miniature desktop dashboard. On desktop, retain the richer two-column card layout, descriptions and larger card spacing.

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


## Responsive catalogue direction — 2027-01-01

- Desktop (760 px and wider): retain the detailed two-column catalogue cards, including short descriptions and larger visual spacing.
- Mobile (below 760 px): use a single-column list of compact horizontal calculator rows. Show only the icon and calculator name; hide secondary descriptions and per-section tool counts.
- Keep Passage, Watch and anchor, and Navigation section headings so tools remain grouped without adding filter controls.
- Keep card and menu hit targets at least 48 px, preserve the theme-aware Tabler icon badges, and avoid decorative shadows or hover movement on touch layouts.
- Calculator screens, calculation logic, IDs, pinning, menus, themes and offline behaviour remain unchanged.


## Mobile calculator-screen pilot — 2027-01-02

- Keep the current mobile homepage catalogue; it already uses compact single-column tool rows.
- For calculator screens, use scoped presentation changes and retain each screen's existing field IDs, state, event handlers and result semantics.
- The Speed – Time – Distance pilot keeps its three-mode selector and all inputs visible as before. At phone widths, its Days / Hours / Minutes fields use three equal columns, with 16px input text and locally reduced card spacing.
- Do not use a compact layout to conceal essential inputs, validation messages or operational warnings. Apply patterns to other calculators only after reviewing their required and optional fields individually.
- Keep the desktop layout unchanged unless a separate desktop-specific defect is demonstrated.


### Mobile UI/UX — Interpolation pilot

Linear Interpolation uses a scoped mobile layout: paired values and type selectors are arranged in two columns, while day/hour/minute/second inputs use four equal compact columns. Desktop styling and calculator behaviour remain unchanged. Keep the time fields individually labelled for assistive technology and retain the existing precision control and result presentation.
