# Claude Code Instructions

Before working in this repository, read `AGENTS.md`. It contains the repository-wide engineering, testing, Git, and deployment rules and applies to Claude Code as well.

Then read:
- `PLAN.md` — approved scope and phase requirements.
- `PROGRESS.md` — current phase status, evidence, and blockers.
- `README.md` — architecture and project commands.
- `REVIEW_FINDINGS.md` — known review findings.

## Claude-specific execution rules

- Do not start brainstorming or broaden the approved task. Execute the active plan.
- Do not edit application code until the baseline and current branch/PR state have been inspected.
- For behaviour-sensitive changes, follow strict RED → GREEN → REFACTOR: write a real failing regression test, observe the expected failure, then make the smallest fix.
- Do not claim that tests, builds, browser checks, previews, or reviews passed unless you ran them and inspected their results.
- If a tool or environment is unavailable, record the exact limitation in `PROGRESS.md` and continue with independent work that can be verified.
- Do not use production credentials or change production Cloudflare configuration for preview work.
- Do not make an unapproved scope change to calculation logic, storage, calculator limits, or other calculator screens.
- Keep implementation commits focused and update `PROGRESS.md` alongside phase completion.
- Before handoff, review the complete diff, check `git diff --check`, run the applicable full test suites, and report any unverified gates.

When these instructions appear to conflict with `AGENTS.md`, follow `AGENTS.md` and the approved scope in `PLAN.md`.
