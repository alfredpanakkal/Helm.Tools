# Helm Tools

A lightweight collection of practical maritime calculators for bridge use.

Helm Tools is a static, local-first web application. Calculations run in the browser; the app does not require an account, backend, database, or external runtime dependency.

## Included calculators

- ETA
- Waypoint ETA
- Speed, distance and time
- Linear interpolation
- Anchorage swing radius
- Wind (OAT)
- CPA / TCPA

Compass error calculations are intentionally not included because they are available in [Helm Almanac](https://almanac.helmology.com/).

## Run locally

Open `index.html` in a modern browser. No install or build step is required.

For local HTTP testing, run any static file server from the repository root, for example:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy with Cloudflare Pages

1. Import this GitHub repository into Cloudflare Pages.
2. Set the production branch to `main`.
3. Leave the build command empty.
4. Set the build output directory to `/` (repository root).
5. Attach `tools.helmology.com` as the custom domain.

Every push to `main` will publish the static site.

## Project structure

```text
.
├── index.html       # Complete standalone application
├── README.md
├── .gitignore
└── _headers         # Static response headers for Cloudflare Pages
```

## Design principles

- Keep the interface compact and usable on mobile devices.
- Follow the shared Helmology visual language.
- Prefer clear labels and restrained visual styling over decorative UI.
- Keep the app local-first and dependency-light.
- Preserve existing calculator behaviour when making UI changes.

## Operational note

Helm Tools is an aid for routine calculations. Verify results against approved publications, vessel procedures, and bridge-team practice before using them for navigation or operational decisions.
