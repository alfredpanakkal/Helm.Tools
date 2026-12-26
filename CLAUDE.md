# Claude Code instructions

Read and follow [AGENTS.md](AGENTS.md) as the canonical repository-wide engineering guidance before inspecting or modifying code.

Also consult:
- [README.md](README.md) for project structure, local use and test commands.
- [DESIGN.md](DESIGN.md) for visual, responsive, theme and icon conventions.
- [PLAN.md](PLAN.md) and [PROGRESS.md](PROGRESS.md) for approved scope and current implementation status.

Do not duplicate or override the rules in `AGENTS.md`. If instructions conflict, follow the more restrictive safety and scope constraint and ask for clarification before a production-impacting change.

## Claude-specific execution rules

- Execute the active approved plan without broadening its scope.
- Do not edit application code until baseline, current branch, PR state, and CI evidence have been inspected.
- For behaviour-sensitive changes, follow strict RED → GREEN → REFACTOR and verify the expected failure before implementation.
- If a tool or environment is unavailable, record the exact limitation in `PROGRESS.md` and continue with independent work that can be verified.
- Do not use production credentials or change production Cloudflare configuration for preview work.
- Keep implementation commits focused and update `PROGRESS.md` alongside phase completion.
- Before handoff, review the complete diff, check whitespace, run applicable suites, and report every unverified gate.
