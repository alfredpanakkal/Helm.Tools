# Helm.Tools — Pinned Tools Homepage Refinement

## Objective
Adapt the supplied homepage mockup into the existing static Helm.Tools application without replacing its visual identity or changing calculator behaviour.

## Approved scope
- Keep the Helm Almanac-aligned brand mark and existing system-aware Light / Bridge Dark theme controls.
- Replace the undifferentiated calculator-card gallery with compact, grouped catalogue rows.
- Group ETA, Waypoint ETA, Speed and Interpolation under Passage.
- Group Anchorage, Wind and CPA / TCPA under Watch and anchor.
- Add a Pinned tools section that appears only when at least one tool is pinned.
- Add a three-dot options menu to each catalogue and pinned entry.
- Support Pin to top / Unpin from top.
- Store stable calculator IDs in localStorage under `helm-tools-pinned`.
- Preserve pin order, reject unknown IDs and duplicates, and keep every tool in its original category.
- Keep pinned copies linked to the same existing calculator entry points.

## Behaviour and accessibility
- Menus use native buttons, menu/menuitem roles, accessible labels and expanded state.
- Escape closes an open menu and restores focus to its trigger.
- Calculator cards retain keyboard activation.
- Pinned state is synchronised across tabs through the storage event.
- No backend, account, database, framework or runtime dependency is introduced.

## Explicit exclusions
- No calculation formula, validation, calculator screen, route or persistence behaviour changes.
- No changes to the existing Helm mark, About view or system theme implementation.
- No hosting, Worker, domain, route, secret or production configuration changes.

## Verification
- Static tests cover the seven stable tool IDs, category grouping, menu presence, local persistence and keyboard handling.
- Playwright tests cover pin, unpin, reload persistence, duplicate-free catalogue retention, pinned-card navigation and Escape handling.
- Run the existing complete Node and Playwright suites through GitHub Actions.
- Review the PR diff to confirm changes are limited to the homepage, tests and this progress/plan documentation.
