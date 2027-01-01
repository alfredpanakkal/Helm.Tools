# Helm Tools

Seven core bridge calculators and four navigation calculators for bridge work. The application is a single-page, static web app; calculations run in the browser and do not require an account, database, backend or remote calculation service.

## Calculators

- ETA by speed interval
- Waypoint ETA
- Speed / Time / Distance (unified three-mode calculator)
- Linear interpolation
- Anchorage swing radius
- Wind calculation
- CPA / TCPA

## Navigation calculators

- Route Calculator — WGS-84 inverse, WGS-84 Rhumb Line and spherical Great Circle
- Course to Steer — course to steer from desired track and resulting course made good/speed over ground
- Wheel-Over Point — clearly labelled approximate radius estimate and ship-specific advance/transfer mode
- Distance Off — two bearings and run, doubling the angle on the bow, bow-and-beam, distance abeam and relative running-fix geometry

Compass error is intentionally excluded because it is already available in [Helm Almanac](https://almanac.helmology.com/). Draft Survey is excluded from this release.

### Navigation method notes

- **WGS-84 inverse** uses Vincenty's inverse solution and rejects near-antipodal cases where it does not converge; it does not silently substitute another model.
- **Rhumb Line** uses an ellipsoidal WGS-84 model and rejects pole and exact-180° longitude-direction ambiguities.
- **Great Circle** uses the explicitly labelled spherical model; it is not an ellipsoidal WGS-84 geodesic.
- **Wheel-Over radius** is an approximate planning aid, not a vessel-specific manoeuvring prediction. Use approved vessel manoeuvring data and bridge procedures for operational planning.
- **Running fix** reports relative geometry only; it does not create a geographic fix or chart-quality position.

The methods, source citations, worked examples, numerical fixtures and limitations are recorded in [the navigation source-verification matrix](docs/SOURCE_VERIFICATION_FIVE_CALCULATORS.md). The approved feature scope is in [the four-calculator implementation plan](docs/IMPLEMENTATION_PLAN_FIVE_CALCULATORS.md).

Navigation outputs are decision-support only. Verify them against approved publications, vessel-specific information and bridge-team practice before operational use.

## Run locally

Open index.html in a modern browser. No install or build step is required.

For local HTTP testing:

    python3 -m http.server 8080

Then open http://localhost:8080.

## Tests

Run the dependency-free regression suite with:

    node --test tests/*.test.mjs

Run the browser regression suite after installing the pinned development dependencies and Chromium:

    npm ci
    npx playwright install chromium

Start the current source on port 4173:

    python3 -m http.server 4173 --directory .

In a second terminal, serve the base revision on port 4174:

    mkdir -p /tmp/helm-tools-baseline
    git archive main | tar -x -C /tmp/helm-tools-baseline
    python3 -m http.server 4174 --directory /tmp/helm-tools-baseline

Then run the browser tests with both URLs set:

    PREVIEW_URL=http://127.0.0.1:4173 BASELINE_URL=http://127.0.0.1:4174 node --test browser-tests/*.test.mjs

Playwright and Wrangler are pinned development-only dependencies. Playwright runs browser checks; Wrangler creates Cloudflare Worker Previews from the repository's `wrangler.jsonc`. Neither is required by the application at runtime. No production build, lint or TypeScript check is configured for this static app.

## Offline use

Helm Tools caches its canonical app shell at `/` with a service worker. Open the site once while online and allow the page to finish loading; after the worker has installed and controlled a page load, all eleven calculators can be reopened and used offline. Calculator computations run locally in the browser. Theme, pinned-tool and time-format preferences remain in browser storage. The first-ever visit still requires a network connection, and clearing site data or using a different browser/device requires another online visit to populate its cache.

For navigation to `/` or `/index.html`, the worker gives the network three seconds to return a complete response. If no complete response arrives, it serves the last known-good cached `/` immediately while the background fetch continues, kept alive with `event.waitUntil()`, up to a 30-second hard limit. A stalled or aborted body never replaces the cache. Only a complete, direct HTTP 200 HTML response from the canonical `/` path refreshes the cached shell. Unsuccessful or non-HTML responses on `/` and `/index.html` use the cached shell; other paths retain their network response, including 404s. Cache-storage write failure does not prevent a successful online response from being shown. App-shell branding and icon assets revalidate before they are added to a new worker cache. When releasing a new app-shell asset or changing the cache contents, increment `CACHE_NAME` in `service-worker.js`; the new shell is populated during installation before older versions are removed during activation.

## Install on mobile

On Android, open [tools.helmology.com](https://tools.helmology.com/) in Chrome, open the browser menu and choose **Install app** (or **Add to Home screen**, depending on the Chrome version). On iPhone or iPad, open the site in Safari, tap **Share**, then choose **Add to Home Screen**. Launch Helm Tools from the installed icon for the standalone experience supported by the device.

The first visit and initial app-shell installation require an internet connection. After that visit completes, the service worker keeps the app shell, manifest and install icons available offline. Clearing browser/site data or using another browser/device requires opening the site online again. Helm Tools remains a static website; no Play Store package, account or remote calculation service is required.

Google Play distribution is optional and has not yet been published. The approved Android TWA preparation, signing precautions and remaining owner-side steps are tracked in [ANDROID_TWA_SETUP.md](ANDROID_TWA_SETUP.md).

## Hosting

Production is served by the Cloudflare Worker helm-tools on tools.helmology.com using static assets. This repository is not deployed as a Cloudflare Pages project; do not follow Pages project-import instructions for production.

## Project files

    .
    ├── index.html                 # Core calculator UI, styles and shared navigation
    ├── navigation-calculators.js  # Four navigation engines, traces and screens
    ├── favicon.svg                # Helmology mark
    ├── share.svg                  # Open Graph preview
    ├── manifest.webmanifest       # PWA identity and install metadata
    ├── icons/                     # Android and iOS home-screen PNG icons
    ├── _headers                   # Static-asset response headers
    ├── .assetsignore              # Allowlist of public static files
    ├── wrangler.jsonc             # Cloudflare Worker Preview configuration
    ├── package.json               # Pinned dev-only Playwright and Wrangler dependencies
    ├── browser-tests/             # Preview browser regression tests
    ├── tests/                     # Node built-in regression tests
    ├── AGENTS.md                  # Repository-wide coding and review instructions
    ├── CLAUDE.md                  # Claude Code entry point to AGENTS.md
    ├── DESIGN.md                  # UI, theme and icon conventions
    ├── THIRD_PARTY_NOTICES.md     # Third-party license notices
    ├── PLAN.md                    # Approved implementation/release plan
    ├── BASELINE.md                # Original repository baseline
    ├── PROGRESS.md                # Phase status and evidence
    ├── docs/IMPLEMENTATION_PLAN_FIVE_CALCULATORS.md # Four navigation calculator scope and acceptance criteria\n    ├── docs/SOURCE_VERIFICATION_FIVE_CALCULATORS.md # Navigation method source matrix
    ├── REVIEW_FINDINGS.md         # Review findings and fixes
    └── .github/workflows/ci.yml   # Regression and preview browser checks

## Icons and licensing

The seven homepage calculator badges use inline Tabler outline SVGs. Icon names and sizing conventions are documented in [DESIGN.md](DESIGN.md); the upstream MIT notice is preserved in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). No icon package is required at runtime.

## Design and behaviour

- Uses the shared Helmology visual language and official Helm mark.
- Light and Bridge Dark themes; the selected theme is stored locally.
- Minimal single-column mobile calculator launcher; richer two-column catalogue on desktop.
- Mobile calculator screens with keyboard-accessible tool selection.
- Speed / Time / Distance modes use nautical miles, knots and elapsed days/hours/minutes; calculated durations round once to the nearest whole minute.
- No framework, build pipeline, remote fonts or runtime dependencies.
- No user account, remote calculation service or cloud storage.

## Operational note

Helm Tools is an aid for routine calculations. Verify results against approved publications, vessel procedures and bridge-team practice before using them for navigation or operational decisions.
