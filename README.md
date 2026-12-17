# Helm Tools

Seven practical maritime calculators for bridge work. The application is a single-page, static web app; calculations run in the browser and do not require an account, database, backend or remote calculation service.

## Calculators

- ETA by speed interval
- Waypoint ETA
- Speed, distance and time
- Linear interpolation
- Anchorage swing radius
- Wind calculation
- CPA / TCPA

Compass error is intentionally excluded because it is already available in [Helm Almanac](https://almanac.helmology.com/).

## Run locally

Open `index.html` in a modern browser. No install or build step is required.

For local HTTP testing:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy with Cloudflare Pages

1. Import this repository into Cloudflare Pages.
2. Set the production branch to `main`.
3. Leave the build command empty.
4. Set the build output directory to the repository root (`/`).
5. Attach `tools.helmology.com` as the custom domain.

## Project files

```text
.
├── index.html       # Application UI, styles and calculator logic
├── favicon.svg      # Helmology mark reused from Helm.Ports
├── share.png        # Screenshot of the actual application UI (Open Graph)
├── README.md
├── .gitignore
└── _headers         # Cloudflare Pages response headers
```

## Design and behaviour

- Uses the shared Helmology visual language and official Helm mark.
- Light and Bridge Dark themes; the selected theme is stored locally.
- Mobile-first calculator screens with keyboard-accessible tool selection.
- No framework, build pipeline, remote fonts or runtime dependencies.
- No user account, remote calculation service or cloud storage.

## Operational note

Helm Tools is an aid for routine calculations. Verify results against approved publications, vessel procedures and bridge-team practice before using them for navigation or operational decisions.
