# Helm.Tools Android TWA — Phase 4 Preparation

**Status (2026-12-30):** TWA preparation documentation is merged in PR #44. The owner has approved package ID `com.helmology.tools` and Google Play App Signing with a private upload key. The Android wrapper, upload key, Play Console account, AAB and Play listing have **not** been created.

## Current status and remaining work

The PWA itself is implemented and merged. Its existing website remains the source of truth; Play Store packaging is an optional distribution step.

**Completed**
- [x] Owner approved the permanent package ID: `com.helmology.tools`.
- [x] Owner approved Google Play App Signing and a separate private upload key.
- [x] TWA preparation and security instructions merged in [PR #44](https://github.com/alfredpanakkal/Helm.Tools/pull/44).
- [x] Automated PWA/offline implementation and owner-reported Android/iOS PWA checks completed in the preceding workstream.

**Still outstanding**
- [ ] Owner creates or verifies a Google Play Developer account and reviews current registration/testing requirements and fees before paying.
- [ ] Owner generates and securely backs up the upload keystore on a trusted computer.
- [ ] Generate the Bubblewrap TWA project and verify package ID, production host, start URL and scope.
- [ ] Build and inspect a release Android App Bundle (AAB).
- [ ] Upload to an internal/closed testing track and enable Play App Signing.
- [ ] Obtain the Play App Signing certificate SHA-256 fingerprint and add the production Digital Asset Links file.
- [ ] Verify trusted full-screen launch, offline behaviour, all seven calculators, theme persistence and Android Back behaviour on the installed TWA.
- [ ] Complete Play Console policy, testing and store-listing requirements.
- [ ] Obtain separate owner approval before production publication.

**Owner-only gates:** Account registration/payment, creation and custody of the private signing key, Play Console actions, and final publication remain owner-controlled. No keystore, password, account, AAB or app listing has been created by this documentation update.

## Confirmed decisions

- Website: https://tools.helmology.com/
- Web App Manifest: https://tools.helmology.com/manifest.webmanifest
- Android application ID: `com.helmology.tools`
- Distribution target: Google Play Store
- Packaging: Trusted Web Activity (TWA), keeping the website as the single source of truth
- Signing: Google Play App Signing, with a separate private upload key

## Existing PWA prerequisites

The repository already contains:

- `manifest.webmanifest` with standalone display, stable root scope and app icons.
- Service-worker app-shell caching for offline use after the first successful online visit.
- Android/iOS PWA metadata and install icons.
- A static Cloudflare Worker deployment; the Android wrapper does not require a new backend.

The TWA must use the same production origin, `https://tools.helmology.com/`. Do not point the Play build at a preview Worker.

## Signing-key security

The upload keystore is a long-lived credential. Generate it on the owner's trusted computer, not in a shared agent, CI log, GitHub repository or public cloud workspace. Store at least two secure backups and keep its passwords in a password manager. Never send the keystore or passwords through chat.

Example local generation command (run only on the owner's trusted computer, from a private directory):

```bash
keytool -genkeypair -v \
  -keystore helm-tools-upload.keystore \
  -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

Use a strong unique keystore password and key password. Record the alias `upload`. Do not put passwords on the command line or in shell history.

Add the keystore and any local password/config files to the local global Git ignore before generating them. Never commit them, even to a private repository.

Google Play App Signing will manage the app-signing key used for Play distribution. The owner's upload key is used to authenticate uploaded bundles. The Digital Asset Links file must use the **Play App Signing certificate SHA-256 fingerprint**, not the upload certificate fingerprint.

## Wrapper generation

Prerequisites on the build computer:

- Current supported Node.js LTS and npm.
- Android Studio / Android SDK with the current Play-required Android platform and build tools.
- Java version required by the generated Gradle project.
- Bubblewrap CLI.

Install Bubblewrap and initialise from the production manifest:

```bash
npm install --global @bubblewrap/cli
bubblewrap init --manifest=https://tools.helmology.com/manifest.webmanifest
```

During initialisation, confirm the application ID is exactly `com.helmology.tools`, the host is `tools.helmology.com`, and the start URL/scope remain at the site root. Select the owner's privately stored upload keystore and its `upload` alias when prompted. Do not accept a generated/default package identifier.

Build the Android App Bundle:

```bash
bubblewrap build
```

The generated `.aab` is the Play upload artifact. Keep the keystore outside the project directory and verify the generated Gradle configuration references the correct keystore location without embedding passwords in tracked files.

## Digital Asset Links — blocked until Play certificate is available

After the first signed bundle is uploaded to Play Console and Play App Signing is enabled:

1. Open the app's App integrity page in Play Console.
2. Copy the **App signing key certificate SHA-256** fingerprint.
3. Create `/.well-known/assetlinks.json` on the production site with this structure, replacing the placeholder with the exact fingerprint from Play Console:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.helmology.tools",
      "sha256_cert_fingerprints": [
        "PLAY_APP_SIGNING_CERTIFICATE_SHA256"
      ]
    }
  }
]
```

4. Ensure the Cloudflare Worker serves the file publicly over HTTPS with HTTP 200 and JSON content type. Update `.assetsignore` only if the deployment allowlist requires it.
5. Verify the Digital Asset Links association before treating the TWA as trusted/full-screen.

Do not publish a placeholder `assetlinks.json`. The fingerprint is not known until Play App Signing provides it.

## Verification gates

- [ ] Generate and securely back up the owner's upload keystore.
- [ ] Generate the TWA Android project from the production manifest.
- [ ] Build a release AAB successfully.
- [ ] Upload the first AAB to an internal/closed Play testing track with Play App Signing enabled.
- [ ] Add the Play App Signing certificate fingerprint to production Digital Asset Links.
- [ ] Verify full-screen TWA launch and origin association.
- [ ] Verify first-run online setup, offline relaunch, all seven calculators, theme persistence and Android Back behaviour.
- [ ] Complete current Play Console account, testing, policy and store-listing requirements.
- [ ] Obtain separate owner approval before production publication.

## Cost and owner actions

- Bubblewrap, TWA packaging and Play App Signing do not have a separate fee.
- Google Play Developer registration has a one-time fee; confirm the current amount and account requirements on the official signup page before paying.
- The owner must create/verify the Play Developer account and complete any identity or testing requirements.
- No account has been created, no payment has been made, no app has been uploaded, and nothing has been published as part of this preparation.

## Current execution limitation

This preparation was committed as documentation only. The available execution environment did not have the Android SDK/Gradle toolchain or Bubblewrap installed, and it could not retrieve packages from the network. Therefore no Android project, APK or AAB has been generated or tested here. The next implementation step is to generate the wrapper on a trusted computer with the prerequisites above, then review and commit the generated non-secret project files.
