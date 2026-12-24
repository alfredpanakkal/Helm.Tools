# Repository Agent Instructions

These instructions apply to all automated agents and coding assistants working in this repository.

## 1. Read before changing code

1. Read `PLAN.md` and follow its active, approved scope. For an active workstream, also read the linked design/specification and implementation plan.
2. Read `PROGRESS.md` before resuming work. Treat it as the execution ledger for phase status, baseline evidence, decisions, PRs, risks, and blockers.
3. Read `README.md` for repository architecture and commands.
4. Read `REVIEW_FINDINGS.md` before making changes that may overlap known findings.
5. Inspect the current branch, recent commits, open PRs, and CI status. Reuse existing branches and PRs; do not create duplicates.
6. Do not rely on chat history or external notes to override the repository's approved plan.

If repository documents conflict, `PLAN.md` is the authority for scope. Record contradictions in `PROGRESS.md`; stop only for an internal contradiction in `PLAN.md` that makes safe execution impossible.

## 2. Project architecture

- Helm.Tools is a single-page static web application.
- `index.html` contains the UI, CSS, and calculator logic.
- Calculations run locally in the browser. There is no application backend, database, account system, or remote calculation service.
- Do not introduce a framework, build pipeline, runtime dependency, remote font, analytics service, or network dependency without an explicit approved plan requirement.
- `tests/*.test.mjs` uses Node's built-in test runner.
- `browser-tests/*.test.mjs` contains Playwright browser regression tests.
- `package.json` contains development-only tooling. Playwright and Wrangler are not application runtime dependencies.
- `wrangler.jsonc` configures isolated Cloudflare Worker previews. Production is the existing Cloudflare Worker `helm-tools` serving `tools.helmology.com`; it is not a Cloudflare Pages project.

## 3. Engineering constraints

- Preserve existing calculator formulas and valid baseline outputs unless the approved plan explicitly requires a calculation change.
- Prefer small, scoped changes. Reuse existing markup patterns, CSS variables, and design tokens.
- Preserve existing element IDs, event handlers, storage keys, and user preferences unless the plan explicitly authorises a change.
- Do not alter unrelated calculators while working on a scoped calculator task.
- Keep the app local-first and usable without an account or network connection after the static page is loaded.
- Maintain keyboard accessibility, visible focus states, readable contrast in Light and Bridge Dark themes, and usable touch targets.
- Validate user input and suppress stale or misleading results when input is invalid or incomplete.
- Do not weaken, delete, skip, or rewrite tests merely to make CI pass.
- Do not add dependencies unless essential to the approved task; explain and record the reason.

## 4. Test-first workflow

For every bug fix, calculation change, validation change, state/persistence change, or other behaviour-sensitive change:

1. Add a focused regression test first.
2. Run it and confirm it fails for the expected reason.
3. Implement the smallest production change.
4. Run the focused test and confirm it passes.
5. Run the full Node regression suite: `node --test tests/*.test.mjs`.
6. Run browser tests when UI, responsive behaviour, accessibility, or interaction is affected: `node --test browser-tests/*.test.mjs`.
7. Inspect test output and browser console/page errors; report actual results only.

For presentation-only changes, add or update structural and browser assertions before implementation where practical. Verify the affected screens at narrow mobile widths and in both themes.

## 5. Verification commands

- Regression suite: `node --test tests/*.test.mjs`
- Browser suite: `node --test browser-tests/*.test.mjs`
- Local static server: `python3 -m http.server 8080`
- Whitespace check: `git diff --check`

There is no configured lint, TypeScript type-check, or application production-build command unless `package.json` or CI is deliberately updated by an approved plan. Do not report unconfigured checks as passed; state that they are not configured.

## 6. Git and pull requests

- Work on a feature/phase branch, never directly on `main`.
- The integration target is `build/integration`; the final release PR targets `main`.
- Use one implementation branch and one PR for the complete approved workstream, even when the plan contains multiple phases. Execute and verify phases sequentially, but keep all phase changes in that single PR.
- Keep commits small and descriptive. Update `PROGRESS.md` with phase status, decisions, files changed, the single PR link, test evidence, and risks.
- Keep the implementation PR open. Do not merge or close it; the repository owner will merge it individually after reviewing the completed work.
- Do not create separate phase PRs or a duplicate final PR for the same workstream unless the owner explicitly requests them.
- Never force-push, rewrite shared history, or discard unmerged work without explicit owner approval.
- Do not merge the final release PR while required review or real-device gates remain open.

## 7. Security and deployment boundaries

- Never commit secrets, credentials, tokens, private keys, or sensitive logs.
- Do not change production Worker settings, routes, domains, DNS, secrets, or environment variables during routine implementation or verification.
- Use isolated preview deployments for browser testing. Do not treat a successful local browser test as proof that a deployed preview was tested.
- Do not deploy production until the approved release gates pass.
- Ask the owner before deleting user data/files or unmerged work, force-pushing, applying production database/security changes, spending money, or changing hosting/domain/environment settings.
- Treat navigation calculations as decision-support only; preserve the README operational warning and do not imply that software output replaces approved publications, vessel procedures, or bridge-team verification.

## 8. Documentation and handoff

- Keep `PLAN.md` as the approved scope and phase source.
- Keep `PROGRESS.md` current and evidence-based. Mark a phase Done only when the required implementation and verification evidence exist.
- Record review findings in `REVIEW_FINDINGS.md` with an ID, severity, location, issue, fix, and status.
- Update `README.md` when user-facing commands, architecture, hosting, or project structure change.
- In the final report, list changed files, PRs, tests actually run, checks not run, open findings, risks, and any manual owner checks still required.
