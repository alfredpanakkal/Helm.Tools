# Helm Tools baseline

**Date:** 2026-12-23  
**Baseline commit:** `45af9d4944fdae264bdec4b612bbf4f5d966c283`  
**Source:** `main/index.html` and live production page `https://tools.helmology.com/`  
**Method:** GitHub source inspection plus a live Firecrawl render (HTTP 200). Values below are the production page's current rendered output at baseline time; they are not recalculated or inferred.

## Repository and build baseline

| Check | Result | Evidence |
|---|---|---|
| Default branch | `main` | GitHub repository metadata |
| HEAD | `45af9d4` | GitHub commit history |
| App architecture | One static `index.html`; browser-side calculations | README and source |
| Dependencies | None declared | No `package.json` |
| Install step | Not applicable | README says open `index.html`; no dependencies |
| Tests | No test suite found/configured | No test files or test command declared |
| Lint | No lint command/configuration found | No package scripts or lint config |
| Type check | Not applicable | No TypeScript or type-check command |
| Production build | No build command; static root is deployed directly | README Cloudflare Pages instructions |
| CI on pull requests | Not configured at baseline | No `.github/workflows` directory |
| Working tree | Not inspectable in this environment | Git clone failed because this runtime cannot resolve github.com; GitHub API inspection used instead |

No dependency installation, test, lint, type-check or production-build command could be run: the repository has no dependency manifest or build pipeline. This is a property of the current static project, not a passing test result.

## Calculator baseline

The current source defaults and live rendered results are recorded separately. Time-dependent ETA values are a point-in-time baseline and will naturally change when the current date/time changes.

| Calculator | Current source defaults / state | Live rendered output |
|---|---|---|
| ETA by speed interval | Distance 1340 Nm; local zone -1; arrival zone +10; speed 10.50–12.00 kt; interval 0.50 kt; date/time set by runtime | 10.50 kt → 00:18, 29 Dec 2026 (5 d 7 h 37 m); 11.00 kt → 18:30, 28 Dec 2026 (5 d 1 h 49 m); 11.50 kt → 13:12, 28 Dec 2026 (4 d 20 h 31 m); 12.00 kt → 08:21, 28 Dec 2026 (4 d 15 h 40 m) |
| Waypoint ETA | Date/time set by runtime; local zone -1; arrival zone +10; waypoint list empty on the current live page | No route rows or ETA result rendered |
| Speed, distance and time | Distance 1340 Nm; 5 days; 12 hours; 0 minutes | Required speed: 10.15 knots |
| Linear interpolation | Numeric reference/value mode; reference 1→2; value 2→4; reference point 0.5; precision 6 | Interpolated value: 1.000000 |
| Anchorage swing radius | Ship length 234.8 m; shackles 0 | Swinging circle: 234.8 m; 1.27 cables |
| Wind calculation | Ship course 200°; ship speed 15 kt; apparent wind direction 45°; apparent wind speed 20 kt | True wind: 293.5° (WNW), 14.17 kt; Beaufort force 4 (moderate breeze) |
| CPA / TCPA | Own course 345°; own speed 15 kt; no target rows on the current live page | No CPA/TCPA result rendered |

### Source-level observations for later phases

- ETA and Waypoint timezone fields currently default to `-1` and `10`, with `step="0.5"`.
- Speed fields have visible prefilled examples.
- Anchorage, Wind and own-ship CPA fields have visible prefilled examples.
- Waypoint and target rows are created dynamically and currently carry generated sample values.
- The source includes a `parseTime` function and target observation inputs with HHMM placeholders; strict validation is not yet verified.
- Several static labels have no explicit `for` attribute; dynamic waypoint labels do.
- No test harness exists at baseline.

These are inspection notes, not a claim that every item is a defect. Each change must be tied to the plan and verified.

## Live availability

- Production page returned HTTP 200.
- The rendered page contained all seven calculator sections.
- Production page canonical URL resolved to `https://tools.helmology.com/`.
- This live fetch does not establish interactive behaviour, mobile keyboard behaviour, touch-target dimensions or visual correctness across devices.
