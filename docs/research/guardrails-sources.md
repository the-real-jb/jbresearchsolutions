# Sources: /guides/guardrails/ (AGP-6)

Checked 2026-12-15. Hermes pages fetched on hermes-agent.nousresearch.com. The long configuration page was read in full from the cached full-text copy, because the inline fetch truncates the middle.

| Claim in copy | Source | URL | Checked |
| --- | --- | --- | --- |
| Agents mean higher costs and compounding errors; stopping conditions such as max iterations are common | Anthropic, Building effective agents (Dec 19, 2024) | https://www.anthropic.com/engineering/building-effective-agents | yes |
| Excessive Agency: causes and mitigations (minimize extensions, functionality, permissions; require approval) | OWASP LLM06:2025 | https://genai.owasp.org/llmrisk/llm062025-excessive-agency/ | yes |
| `agent.max_turns` and `delegation.max_iterations` are unlimited by default | Hermes docs, Configuration | https://hermes-agent.nousresearch.com/docs/user-guide/configuration | yes |
| Loop guard: warning on repeated identical failing calls; identical call past hard-stop threshold not run again; same-tool failure halt governed by `hard_stop_enabled`; unattended sessions enable by default | same (tool loop guardrails section) | same | yes |
| Per-turn ceilings on web searches and subagent spawns (default 50 each) | same (`loop_caps`) | same | yes |
| 50 tool calls per `execute_code` run, error at limit, configurable | Hermes docs, Code Execution | https://hermes-agent.nousresearch.com/docs/user-guide/features/code-execution | yes |
| Dangerous-command approval modes; cron/unattended `deny`; hardline blocklist; unattended turns refuse PR merges, release changes, API writes and pushes to the main branch | Hermes docs, Security | https://hermes-agent.nousresearch.com/docs/user-guide/security | yes |
| User-defined deny patterns | same | same | yes |
| Worktrees give each agent its own checkout | Hermes docs, Git Worktrees | https://hermes-agent.nousresearch.com/docs/user-guide/git-worktrees | yes |
| Profiles: separate config, memory, skills per agent | Hermes docs, Profiles | https://hermes-agent.nousresearch.com/docs/user-guide/profiles | yes |
| Compression at a share of the context window (configurable) | Hermes docs, Configuration | https://hermes-agent.nousresearch.com/docs/user-guide/configuration | yes |
| Ordered fallback providers | Hermes docs, Fallback Providers | https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers | yes |
| 46% of developers distrust AI accuracy (Stack Overflow 2025) | Stack Overflow | https://survey.stackoverflow.co/2025/ai | yes |
| TDD: write test, write code until it passes, refactor (Red-Green-Refactor); developed by Kent Beck late 1990s | Martin Fowler bliki (Dec 11, 2023) | https://martinfowler.com/bliki/TestDrivenDevelopment.html | yes |
| Tests-first gate: tests must fail before implementation; coder works to green; QA independent; owner releases | Owner decision 2026-12-15 | docs/plans/agentic-guides-series.md | owner decision |
| Almost every implementation plan has a failing-test step (9 of 10 recent plans; count not published) | owner-config-verification.md | docs/research/owner-config-verification.md | orchestrator verified |
| Plans record red and green runs; checkbox ticked only with both; policy checkers regression-tested the same way | reference-build-workflows.md §1 (owner evidence) | docs/research/reference-build-workflows.md | orchestrator spot-checked |
| One policy script, pinned by its own tests, called by hooks, CI and agents; branch-protection, publishing, secret-scan; branch roles enforced by code | reference-build-workflows.md §4 (owner evidence) | same | orchestrator spot-checked |
| Classifier script treats agent-instruction files as code; CI and agents call it | reference-build-workflows.md §5 (owner evidence) | same | orchestrator spot-checked |
| Risk level low to critical; workflow fills only missing labels, never overrides a human, one corrective comment | reference-build-workflows.md §6 (owner evidence) | same | orchestrator spot-checked |
| Order-placement flag off by default; offline default suite; paper orders need explicit opt-in; live trading strictly opt-in | reference-build-workflows.md §9, §10 (owner evidence) | same | orchestrator spot-checked |
| Submission validation, duplicate detection, account-readiness checks | reference-build-workflows.md §10 (owner evidence) | same | orchestrator spot-checked |
| QA agents read-only; verifier must show evidence; role boundaries | reference-build-workflows.md §11 (owner evidence) | same | orchestrator spot-checked |
| Short-lived purpose-prefixed branches in worktrees; staging deploys to staging; reviewed PRs promote to production after full regression | reference-build-workflows.md §4 (owner evidence) | same | orchestrator spot-checked |
| WIP limit two efforts, maintenance and research lanes, parked gates, dashboard first, closeout audit | reference-build-workflows.md §2, §3 (owner evidence) | same | orchestrator spot-checked |
| Timestamped QA evidence reports | reference-build-workflows.md §9 (owner evidence) | same | orchestrator spot-checked |
| Turn cap 60, subagent cap 80, 50 calls per script, warn at 2 / hard stop at 4, unattended blocks, five profiles, per-model compression and fallbacks | Owner setup | docs/research/setup-evolution.md, docs/plans/agentic-guides-series.md | owner experience |
| History: Nov 20 cap 150, hard stop off, compression 30%; Dec 1 four profiles, compression 50%; Dec 7 cap 60, hard stop on; Dec 10 250-iteration trial dropped | Owner | docs/research/setup-evolution.md | owner experience |
| Separate reviewer; no agent approves own release; receipts record commit, commands, outcomes, skips | Owner repo rules | AGENTS.md, CONTRIBUTING.md | yes (read in repo) |
| Escalate after three failed correction cycles; QA on a different model family | Owner decisions / plan | docs/plans/agentic-guides-series.md | owner decision, not independently sourced |

## Open questions

- Loop guard wording: docs defaults are 2 (warn) and 5 (identical-call steer), and the halting hard stop applies to the same tool failing with different arguments. Copy uses the owner's "warn after 2, hard stop after 4". Owner to confirm which key maps to 4 and the phrasing.
- Gate 9 (independent QA, different model family) and gate 12 (three failed cycles) come from the spec, not a doc. Confirm as practice.
- "Five profiles": setup-evolution names four plus "scout added". Confirm.
- History section gives no reasons, per instruction.
- Compression: docs default threshold 0.50; per-model thresholds are stated without numbers.
- Hermes docs are mirrored at hermesagent.com; copy links only to hermes-agent.nousresearch.com. Re-check before publishing.
- Gate 9: plan count verified by orchestrator (owner-config-verification.md); count itself not published.
- Revision after QA (2026-12-15), all verified in owner-config-verification.md: turn cap 60 since December 7; escalation after three failed correction cycles; hard-denied commands (force pushes, branch deletion, direct pushes to protected branches, pull request merges, hard resets, forced cleans); unattended turns block dangerous commands and GitHub writes; no agent approves its own release and agents decide small reversible things (this website's public AGENTS.md); receipts of commit, commands, outcomes and skipped checks apply to this website's repositories. Trading-platform receipts are the red and green runs in plans and timestamped QA reports (reference-build-workflows.md §1, §9).
