# Helm.Tools PWA and Android Delivery Plan

> **For agentic workers:** Execute this plan phase by phase in the existing PR #42 branch. Keep all PWA implementation and documentation changes in PR #42. Calculator findings F1–F4 are separately approved in PR #43. Do not merge or change production.

**Goal:** Make the existing Helm.Tools site reliably usable offline and installable on supported mobile devices, with optional Play Store packaging only after the PWA is proven.

**Architecture:** Retain the current static, single-page HTML/vanilla-JavaScript application. Use a service worker for the app shell and offline navigation, a Web App Manifest and local icons for installation, and the existing Cloudflare Worker preview for deployment-specific verification. Do not create a parallel Flutter/native implementation.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Service Worker API, Web App Manifest, Node built-in test runner, existing Playwright browser tests, Cloudflare Workers preview.

**Spec:** Owner-supplied “Helm.Tools Android app plan.md” (29 Dec 2026), refined here to include release gates and repository constraints.

## Global Constraints

- Preserve the existing seven calculators, formulas, units, rounding, zero-value handling, stable tool IDs and local browser preferences.
- Keep calculations local-first; no account, backend, database, remote calculation service or runtime dependency.
- Keep the current single-file app architecture; do not introduce React, Flutter, a bundler or native rewrite for this work.
- Preserve Light, Bridge Dark and system-following themes, mobile usability, keyboard access, focus visibility and touch targets.
- Do not change production Worker settings, routes, domains, secrets, DNS or deployment state.
- Use only the PR's isolated Cloudflare preview for online deployment checks.
- Do not commit signing keys, private credentials or generated secrets.
- Do not spend money, create a Play Console account, publish an app or select an irreversible Android package identifier without the owner's explicit approval.
- Keep PWA work in PR #42 (feat/offline-app-shell → main). The owner-approved F1–F4 calculator fixes are isolated in PR #43 from main; do not synchronize PR #42 with them until PR #43 is merged by the owner. Do not merge either PR.

## Initial Baseline (before Phase 0)

- PR #42 is open, draft and unmerged.
- The branch currently precaches /, /index.html, /favicon.svg and /share.svg.
- Its navigation handler waits for fetch(request) and only falls back after a network rejection; it has no timeout and falls back to /index.html.
- Current offline tests are source-pattern tests; deployed-preview and physical-device behaviour still need verification.
- Node regression tests and Playwright browser tests are the applicable automated suites; no production build, lint or TypeScript script is configured.
- The existing PR preview was reported deployed at https://351a6c83-helm-tools.alfredpanakkal.workers.dev for the previously inspected PR head. Reconfirm the preview against the latest commit before relying on it.

## Files and Responsibilities

- Modify service-worker.js: app-shell precache, navigation timeout/fallback, successful-response cache refresh and cache-version lifecycle.
- Modify tests/offline-app-shell.test.mjs: regression coverage for service-worker behaviour and cache rules.
- Add browser-tests/offline-pwa.test.mjs or extend the closest existing browser test: registration, manifest, install metadata and offline navigation.
- Modify index.html: manifest link, theme metadata, service-worker registration and iOS home-screen metadata where supported.
- Add manifest.webmanifest and icons/: 192px, 512px, maskable 512px and 180px Apple touch icons.
- Modify .assetsignore: explicitly allow every new public asset.
- Modify README.md: installation, offline, update and cache-reset instructions.
- Modify PLAN.md, PROGRESS.md and REVIEW_FINDINGS.md: keep the roadmap, phase evidence and review record aligned.

## Review Focus

- The current Cloudflare preview serves /index.html as HTTP 200 without redirecting it to /. Do not depend on a redirect: cache only / as the canonical shell, and verify that both / and /index.html load online while failed navigation falls back to the cached / shell.
- Slow but nonzero connectivity must trigger the cached page without leaving a hanging navigation.
- Failed, interrupted, redirected or non-200 responses must not overwrite a known-good cached app shell.
- A later successful online visit must refresh the cached HTML so users do not remain on obsolete calculator logic.
- A new worker version must not delete the currently usable cache before the replacement shell is safely available.
- The manifest and every declared icon must be served by the Worker asset allowlist and remain available offline.

---

## Phase 0 — Baseline and branch safety

**Status: Done — repository baseline, branch safety and CI evidence recorded.**

- [x] Confirm PR #42 remains open, draft, based on main, and points to feat/offline-app-shell.
- [x] Read AGENTS.md, CLAUDE.md, README.md, PLAN.md, PROGRESS.md, REVIEW_FINDINGS.md, the service worker and relevant tests.
- [x] Record the current PR head SHA and latest CI/Cloudflare preview result.
- [x] Confirm the seven calculators, themes and persisted preference keys are unchanged from the PR base.
- [x] Record exact baseline Node and browser test results; do not infer browser coverage from a skipped job.
- [x] Fix the existing stale assertion in tests/cloudflare-preview-config.test.mjs: it expected the pre-PR asset allowlist and rejected the existing !service-worker.js entry. The expected list was updated narrowly; the public-asset allowlist remains restrictive.

**Exit gate:** Correct branch and PR confirmed; baseline and available CI evidence recorded; no production resource touched.

## Phase 1 — Reliable offline app shell

**Status: Done — implementation and automated browser verification passed on the exact PR preview.** The 3-second deadline now serves cache without aborting an active download; background refresh is retained for up to 30 seconds.

**Scope:** Fix PR #42's offline behaviour without changing calculator code or UI.

- [x] Remove /index.html from the precache list. Use / as the canonical cached navigation URL and offline fallback.
- [x] Return the last known-good cached / after a 3-second response deadline while allowing the background fetch/body download to continue under event.waitUntil; enforce a 30-second hard limit that aborts a stalled request.
- [x] Refresh the cached / only after the complete response body is available and the response is a direct, non-redirected HTTP 200 HTML response for /. Never replace the known-good cache with an error or partial response.
- [x] Keep interception restricted to same-origin GET requests. Do not intercept cross-origin or non-GET traffic.
- [x] Ensure a new cache is populated successfully before deleting older caches during activation. Keep cache versioning explicit and document when it must be incremented for a release.
- [x] Add Node tests for canonical root fallback, a slow response that serves cache first then refreshes in the background, stalled-body hard-timeout protection, complete-response cache refresh, failed/non-200 preservation, same-origin GET restrictions and old-cache cleanup ordering.
- [x] Add browser coverage for first online visit, controlled offline reload, slow-network timeout and reconnect/update behaviour where the harness permits.
- [x] Update README offline instructions, including first-visit and cleared-site-data limitations.

**Verification:**
- [x] Run node --test tests/*.test.mjs.
- [x] Run node --test browser-tests/*.test.mjs with the pinned Playwright setup.
- [x] Run git diff --check.
- [x] Verify on the actual Cloudflare PR preview that / returns the app shell and /index.html is served successfully (the preview currently keeps the /index.html path rather than redirecting it).
- [x] Visit the preview online once, switch the browser context offline, reload and confirm all seven calculators open.
- [x] Reconnect and confirm a changed preview HTML response refreshes the cached shell; then repeat offline.

**Exit gate:** A previously visited preview opens offline; the cached shell appears at the 3-second response deadline while a complete network response can still refresh the cache within 30 seconds; stalled/invalid responses never replace the last good shell; non-app navigation paths are not rewritten to the app.

## Phase 2 — Installable PWA assets and metadata

**Status: Partial — implementation and automated preview verification are complete; physical Android/iOS install-flow confirmation is tracked in Phase 3.**

**Scope:** Make the same site installable; no new application runtime or build pipeline.

- [x] Add manifest.webmanifest with name, short_name “Helm Tools”, stable id “/”, start_url “/”, scope “/”, display “standalone”, and theme/background colors #161c1a.
- [x] Generate local PNG icons from the existing Helm mark: 192×192, 512×512, 512×512 maskable with a solid background and safe-area padding, and 180×180 Apple touch icon.
- [x] Add the manifest link and theme-color metadata to index.html; add Apple touch icon and supported standalone metadata for iOS home-screen use.
- [x] Declare regular and maskable icon purposes accurately. The maskable mark is centered on a solid background with safe-area margin.
- [x] Add the manifest and every icon to the service-worker app-shell assets and to .assetsignore.
- [x] Add regression tests for manifest fields, icon paths/dimensions, HTML metadata, cache inclusion and asset allowlisting.
- [x] Update README with Android Chrome installation and iOS Safari Add to Home Screen instructions.

**Verification:**
- [x] Run the Node and browser suites and git diff --check. PR run #52495891350 passed 153 Node tests, 26 local Playwright tests and 26 deployed-preview Playwright tests.
- [x] On the Cloudflare preview, confirm the manifest is served with the expected content type and every icon URL returns HTTP 200.
- [x] Confirm the service worker controls the page and all install assets are cached and available offline.
- [ ] Confirm Chrome on Android offers installation and displays the correct app name/icon on a physical device.
- [ ] Confirm iOS Safari can add the site to the Home Screen and opens the platform-supported standalone experience on a physical device.

**Exit gate:** Automated install metadata, asset delivery and offline availability are verified. The platform install-flow checks remain open until physical-device QA in Phase 3.

## Phase 3 — Release candidate and real-device QA

**Status: Done for agent-side verification — exact-head CI and Cloudflare preview checks pass; physical device QA is explicitly recorded as outstanding.**

**Scope:** Validate the exact PR head before the owner merges it.

- [x] Ensure all PR CI jobs pass on the exact latest head, including Node, local Playwright and Cloudflare preview browser checks.
- [x] Run preview checks for manifest validity, icon responses, service-worker control, offline navigation and cache refresh. Local Python HTTP serving alone is insufficient to verify Cloudflare redirect behaviour.
- [x] Confirm no calculator formulas, stable IDs, theme preferences, pinned tools or time-format preferences changed in the PR diff.
- [ ] Install the preview on the owner's Android phone after one online visit.
- [ ] Restart the phone in airplane mode and open the installed app.
- [ ] Exercise all seven calculators and compare outputs with known baseline answers.
- [ ] Test weak/slow connectivity, keyboard opening and dismissal, Android Back, screen rotation, Light and Bridge Dark themes, and close/reopen persistence for pinned tools and theme.
- [ ] If an iPhone/iPad is available, install from Safari and check launch, offline reopen, layout and theme.
- [x] Record device QA as outstanding in PROGRESS.md because no physical device or Android emulator is connected; do not infer device results from desktop Chromium.
- [ ] Fix any issue found within this same PR, rerun affected tests and repeat the relevant device check.

**Agent-side verification (latest F5–F7 head):** PR head `5565a97cf50fce84f9dec3126ad33297f069af52` passed workflow run #52522985857: 161 Node tests, 26 local Playwright tests and 26 Cloudflare preview Playwright tests. Exact preview: https://0c22b065-helm-tools.alfredpanakkal.workers.dev. Static entry-point, docs and whitespace checks passed.

**Exit gate:** Exact PR head passes CI and preview checks; owner device checks are explicitly recorded as outstanding. PR remains draft/open until owner review and merge instruction.

## Phase 4 — Optional Google Play Store wrapper (only if approved)

**Status: Preparation complete; Android wrapper implementation not yet started. This phase is optional and is not required for PWA completion.**

**Decision gate:** Owner has approved Play Store distribution intent, the permanent package identifier `com.helmology.tools`, and Google Play App Signing with a separate private upload key. Account registration/payment, key generation, Play Console upload and publication remain separate owner-controlled gates.

- [ ] Confirm the PWA is stable and meets the Phase 3 exit gate before packaging.
- [ ] Choose a permanent Android application ID (example only: com.helmology.tools). Confirm it before generating the wrapper; changing it later requires a different app identity.
- [ ] Use Trusted Web Activity packaging through PWABuilder or Bubblewrap; keep the website as the single source of truth for calculator logic.
- [ ] Select Android target/API requirements against current Play Console policy at implementation time; do not rely on a stale API-level assumption.
- [ ] Generate and privately back up signing material. Never commit keystores, passwords or service-account credentials.
- [ ] Configure /.well-known/assetlinks.json using the Google Play App Signing certificate fingerprint. Allow the file/folder through .assetsignore.
- [ ] Prepare privacy policy, Data Safety declarations, screenshots, app description and the operational note that navigation calculations must be verified against approved publications and vessel procedures.
- [ ] Complete required closed testing and account-specific Play Console gates before requesting public release.
- [ ] Verify the installed Play build opens the approved site full-screen and works offline after its first online launch.

**Exit gate:** Owner-approved Play listing and closed-test requirements are complete; TWA association is verified; installed app launches full-screen and retains PWA offline behaviour. Publication requires a separate explicit owner instruction.

## Phase 5 — Final review and handoff

**Status: Complete for the merged PWA workstream.** The owner approved the review and confirmed physical Android/iOS testing; PRs #42 and #43 are merged. Production deployment verification remains a separate release action.

- [x] Review the complete PR diff and whole-codebase impact against AGENTS.md, including the service-worker lifecycle, Cloudflare configuration, PWA assets, test coverage, repository scripts and security boundaries.
- [x] Confirm no calculator formulas, stable IDs, calculation code, local preference keys, unrelated UI, production configuration or secrets changed.
- [x] Fix author-review findings R-035 (cache-write failure), R-036 (stale HTTP cache), R-037 (body timeout), and owner-supplied F5–F7 (background refresh, scoped navigation fallback, cache-version release check); add regression tests.
- [x] Update PLAN.md, PROGRESS.md, README.md and REVIEW_FINDINGS.md with phase status and evidence.
- [x] Record automated checks, preview URL/commit, device checks, known limitations and review gaps.
- [x] Owner approved the code review and confirmed physical Android/iOS PWA testing.
- [x] Merge PR #42 and PR #43 after owner approval; both are merged and their latest PR-head CI checks passed.
- [ ] Deploy the final `main` revision to the production Worker through the established release process and verify production separately. The GitHub merge did not itself establish production deployment.

## Owner-side checks

The agent can update code, tests, documentation, the PR and isolated previews. The owner must perform or explicitly arrange physical Android/iOS device checks, approve Play Console spending and irreversible package/signing decisions, and authorize merge or production release.

## Completion definition

The PWA work is complete when Phases 0–3 pass and the exact PR head is ready for owner review. Phase 4 is optional and is not required to deliver an installable offline Helm Tools app. No phase is complete solely because its code was committed; its exit gate and evidence must be recorded.


## 2026-12-29 — Separate calculator-fault PR sequencing

- Owner-approved calculator findings F1–F4 are implemented separately in draft PR #43 from main. PR #42 remains limited to PWA work and F5–F7.
- Do not update feat/offline-app-shell from main until the owner merges PR #43. After that merge, synchronize PR #42 from main and rerun the full Node, local browser, Cloudflare-preview browser, static-entry, docs and whitespace checks.
- PR #42 remains draft/open. No merge, production deployment or production configuration change is authorized.


---

## 2026-12-30 — Owner QA and merge completion

**Status: PWA implementation merged; production deployment remains separate.**

- Owner confirmed physical Android and iOS testing was completed and approved the code review.
- PR #43 (F1–F4 calculator corrections) was merged first. Main merge commit: `047ce708c6df057b2a111f1e47692fcca86a3686`.
- PR #42 (offline/PWA) was synchronized with the updated main branch, then merged. Final main merge commit: `519eebb511634c395497486f2b47572c07f52098`.
- Main workflow #52719131264 passed on the final merge commit: **169/169 Node tests**, static entry-point, documentation and whitespace checks all passed. The browser job was skipped on a main-branch push by the current workflow condition.
- The PR-specific browser suites had already passed on their respective latest heads: PR #42 workflow #52524290666 (26 local and 26 Cloudflare-preview browser tests); PR #43 workflow #52531621940 (27 local and 27 Cloudflare-preview browser tests). These are separate pre-merge head runs, not a combined browser run on the final merge commit.
- Phase 0, Phase 1, Phase 2 and Phase 3 are complete, including owner-confirmed physical-device QA. Phase 5 is owner-approved and merged. Phase 4 (Google Play TWA) remains optional and deferred; it is not required for PWA completion.
- No production deployment was initiated by the merge operation. Cloudflare has no Workers Builds configuration associated with the `helm-tools` Worker, and the repository CI workflow contains no deployment step. The initial post-merge check showed Worker version 21, created at 2026-12-30 09:14:19 UTC, before PR #42 merged at 09:14:49 UTC. A subsequent Cloudflare check found Worker version 22 uploaded via Wrangler at 09:15:40 UTC, after the merge. Its metadata does not identify a source commit, so it cannot be attributed to the merged main revision. Production live state remains unverified.
- **Owner-side remaining action:** deploy the final `main` revision to the production Worker using the established release process, then verify the production URL, offline reopen, PWA install assets and calculator behaviour. Do not treat the GitHub merge as a production release.


---

## 2026-12-30 — Phase 4 TWA preparation approved; execution gates remain

**Current status: Preparation complete; Android wrapper implementation not yet started.**

- Owner approved the permanent Android application ID `com.helmology.tools`.
- Owner approved Google Play App Signing with a separate private upload key.
- Preparation guide [ANDROID_TWA_SETUP.md](ANDROID_TWA_SETUP.md) was merged through [PR #44](https://github.com/alfredpanakkal/Helm.Tools/pull/44), merge commit `ee6ce6593854825a6e9f6db2fd642beae1830bb4`.
- PR #44 changed documentation only. Its CI workflow [#52794925635](https://github.com/alfredpanakkal/Helm.Tools/actions/runs/52794925635) passed static repository checks and browser regression checks.
- No Android project, upload keystore, AAB, Play Console account, payment, Digital Asset Links file or Play listing has been created.
- The PWA remains complete independently of Play Store distribution. Phase 4 is optional.

### Remaining work and ownership

| Step | Owner | Status / gate |
|---|---|---|
| Confirm current Play Developer account fees, identity requirements and testing rules | Owner | Before registration/payment |
| Create/verify Play Developer account | Owner | Not started; payment requires owner action |
| Generate and securely back up upload keystore | Owner | Not started; trusted computer only; never send key/password in chat or commit to Git |
| Generate Bubblewrap TWA project from production manifest | Owner + agent | Not started; Android SDK/Java/Bubblewrap toolchain required |
| Review generated project and build release AAB | Agent can assist; owner controls signing | Not started |
| Upload internal/closed test build and enable Play App Signing | Owner | Not started |
| Retrieve Play App Signing SHA-256 and implement production Digital Asset Links | Agent can implement after exact fingerprint is supplied | Blocked on Play Console certificate |
| Verify installed TWA full-screen, offline, calculators, themes and Back behaviour | Owner/device QA, agent can guide | Not started |
| Complete store listing, policy declarations and required testing | Owner | Not started |
| Publish to production | Owner approval required | Not authorized |

**Security and release boundary:** Do not create placeholder Digital Asset Links, commit signing material, pay/register, upload an app, or publish without the relevant owner action and approval. Merging this documentation does not authorize a Play release.

