# Agentic SDLC primer: sources and claim checks

Status: DRAFT, checked 2026-12-15. "Checked: yes" means the URL was fetched this session and the page text supports the claim. Hermes docs base: https://hermes-agent.nousresearch.com/docs

## Claims from public sources

| # | Claim in copy | Source URL | Checked |
| --- | --- | --- | --- |
| 1 | Workflows run LLMs through predefined code paths; agents let the LLM direct its own process and tool use | https://www.anthropic.com/engineering/building-effective-agents | yes (page carries a note that tooling has changed since Dec 2024; the definition still stands) |
| 2 | Open weights = published trained parameters; not the same as open-source AI because training data and code are usually not included | https://opensource.org/ai/open-weights | yes |
| 3 | Hermes profile = separate home with own config, SOUL.md, memory, skills, sessions | /docs/user-guide/profiles | yes |
| 4 | Subagent starts a fresh conversation; only final summary returns to parent | /docs/user-guide/features/delegation | yes |
| 5 | Subagents embed the workspace AGENTS.md as project context; SOUL.md excluded | /docs/user-guide/features/delegation and /docs/user-guide/features/context-files | yes |
| 6 | Worktrees give each agent its own checkout for parallel work | /docs/user-guide/git-worktrees | yes |
| 7 | Delegation can run children in isolated worktrees (config option exists) | /docs/user-guide/features/delegation (section "Worktree Isolation") | yes |
| 8 | Ordered fallback providers keep a session running when a provider fails | /docs/user-guide/features/fallback-providers | yes |
| 9 | SOUL.md is the primary identity, slot 1 of the system prompt; belongs to one instance; not for repo conventions or file paths | /docs/user-guide/features/personality | yes |
| 10 | SOUL.md guides the model but does not enforce a workspace boundary | /docs/user-guide/profiles | yes |
| 11 | "Subordinate to system, safety and project rules" | Owner brief and the Hermes system prompt; the docs say SOUL.md is the identity layer with tool guidance and context files built on top | partly (docs do not use the word "subordinate"; wording is the owner's framing) |
| 12 | AGENTS.md is a "README for agents", plain Markdown, no required fields, used across many agents | https://agents.md/ | yes |
| 13 | Hermes loads AGENTS.md as project context (git root to working directory chain) | /docs/user-guide/features/context-files | yes |
| 14 | Context window = model's working memory; more context is not automatically better; accuracy and recall can degrade as it fills | https://docs.anthropic.com/en/docs/build-with-claude/context-windows | yes |
| 15 | Prompt caching reduces cost and latency for repeated prefixes; 5-minute default lifetime, 1-hour option | https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching | yes |
| 16 | Hermes caches the prompt prefix (Anthropic strategy) and its TTL is configurable ("5m", "1h", auto) | /docs/developer-guide/context-compression-and-caching and /docs/user-guide/configuration | yes (public page lists the config key; the 5m figure is the owner's setting) |
| 17 | Hermes auxiliary model slots exist for compression, vision, approval, titles | /docs/user-guide/configuring-models | yes |
| 18 | Compression is on by default, triggers at a fraction of the window (default 0.50), per-model thresholds supported, summary model configurable under `auxiliary` | /docs/developer-guide/context-compression-and-caching | yes |
| 19 | Proactive prune of oversized old tool results, with size and reclaim thresholds, never calls a model | /docs/user-guide/configuration (compression section; fetched page text matched the `proactive_prune_*` keys) | yes |
| 20 | Memory is bounded and injected at session start; skills are loaded on demand (progressive disclosure) | /docs/user-guide/features/memory ; /docs/user-guide/features/skills | yes |
| 21 | Hermes is an open-source agent runtime | https://github.com/NousResearch/hermes-agent (MIT licence in the installed copy's README) | yes (checked against local install; no separate public docs sentence) |
| 22 | Delegation supports a different (cheaper) model for subagents | /docs/user-guide/features/delegation (section "Model Override") | yes |
| 23 | Test-driven development: write a test for the next bit of functionality, write the code until it passes, refactor (red, green, refactor); writing the test first gives self-testing code and forces thinking about the interface first | https://martinfowler.com/bliki/TestDrivenDevelopment.html (Martin Fowler, "Test Driven Development", 11 Dec 2023) | yes (fetched 2026-12-15) |

## Claims from the owner's private configuration (Evidence block in the plan)

These cannot be verified from public sources. They are published only as "an example configuration (December 2026)", per the plan.

| Claim in copy | Basis | Checked |
| --- | --- | --- |
| Compression starts at 50% by default, lower for expensive models; keeps first 3 and last 16 messages | Plan evidence block. Public docs show defaults of 0.50 and `protect_last_n: 20`; 16 and the per-model values are the owner's own settings | no (owner config) |
| Prune results over 8,000 chars once about 24k tokens accumulate | Plan evidence. Docs confirm 8000-char default for `proactive_prune_min_result_chars`; the 24k trigger is the owner's setting (docs default is off) | no (owner config) |
| Skill index cut from about 81k to about 1.8k tokens | Plan evidence | no (owner measurement) |
| Iteration cap 80, orchestrator turn cap 60, sandbox 50 tool calls | Plan evidence. Hermes Configuration documents `delegation.max_iterations` and `agent.max_turns` under [Iteration Budget](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#iteration-budget), and `code_execution.max_tool_calls` under [Code Execution](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#code-execution). The turn caps default to unlimited; 50 is also the documented sandbox default | yes (public keys checked; values from owner config) |
| Loop guard: warn after 2 identical failures, block the repeated call after 4 | Plan evidence and [Tool-Loop Guardrails](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#tool-loop-guardrails). The docs list `tool_loop_guardrails.warn_after.exact_failure` and `tool_loop_guardrails.hard_stop_after.exact_failure`. The latter blocks the call, not the whole turn, and defaults to 5 | yes (public keys checked; values verified in the owner's config 2026-12-15) |
| Bounded memory 3,200 chars notes / 1,375 chars profile (the copy cites only that memory is bounded) | Plan evidence | yes (owner config, verified 2026-12-15) |
| Cache lifetime 5 minutes | Plan evidence; matches the docs' 5m tier | partly |
| Model-tier examples (Opus 5.5, GLM 5.3 Flash, Sonnet 5.5, GPT-6.2 Sol) | `docs/research/model-catalog.json` `role_recommendations` in the sibling `model-guide` worktree (generated 2026-12-15). Names match its entries; that branch is not yet merged | yes (against the catalog) |
| Request-to-release steps, lanes and profiles (section 4) | Owner brief and plan; the repo's CONTRIBUTING.md and AGENTS.md back the gates (separate reviewer, no self-approval, owner merges) | yes (repo files) |
| Lines in the AGENTS.md section | Paraphrased from this repository's public AGENTS.md and CONTRIBUTING.md | yes |

## Revision 2026-12-15 (owner decisions)

| Claim in copy | Basis | Checked |
| --- | --- | --- |
| Section 9 "How this setup has changed" (dates, orchestrator models, profile counts, caps, compression, housekeeping models, trial not kept) | `docs/research/setup-evolution.md` (guides-series worktree, sanitized from the owner's config backups read 2026-12-15). Owner approved publishing it as "an example configuration" on 2026-12-15. No reasons for changes are stated, because the history does not give them | no (owner config) |
| Orchestrator ran on four models in under a month; loop hard stop went off to on; turn cap 150 to 60 | Same file, "Lessons visible in the history" | no (owner config) |
| The setup will keep changing; JB Research Solutions helps keep a client's pipeline current | Owner decision 1, `docs/plans/agentic-guides-series.md` | n/a (position statement) |
| Workflow not tied to these models or providers | Owner decision 2 and series plan ("fully customizable") | n/a |
| Contracts and NDAs available where needed | Owner decision 4 and series plan | n/a |
| Pipeline Assessment: fixed-scope review of one team's SDLC and one repository, about two weeks, written pipeline blueprint; afterwards a larger token budget allows parallel agents and stronger models | Owner brief and owner decision 4; the homepage offer describes the two-week assessment | n/a (service description and owner's delivery guidance) |
| Lane names fast path, standard, high-risk | Approved by owner 2026-12-15 (closes open question 2 below) | yes |
| First person voice | Approved by owner 2026-12-15 (closes open question 6 on voice) | yes |
| New links: /guides/token-costs/, /guides/self-hosted/, /guides/guardrails/, /guides/risks/ (renamed from pitfalls), /guides/ | Pages in the series plan; they will 404 until the series merges | n/a |

## Revision 2026-12-15 (iteration theme, AGP-11)

Owner decisions 2026-12-15: iteration on the process is a highlighted theme; the Pitfalls guide is renamed Risks (/guides/risks/); setup-history figures and the rest of the copy are owner-approved 2026-12-15.

| Claim in copy | Basis | Checked |
| --- | --- | --- |
| Section 4 "Iterate on the process, not just the code": one agent became five specialist profiles; turn cap 150 to 60; loop hard stop on; compression per-model thresholds; 250-iteration trial dropped | Section 9 "How this setup has changed" rows (Nov 20, Dec 1, Dec 7, Dec 10, Dec 15) and `docs/research/setup-evolution.md`. No reasons for changes are claimed | no (owner config; approved 2026-12-15) |
| The pipeline is tuned after every few features; small tweaks expected; review cost and stalls, change one thing at a time, process documents are living files | Owner decision (a) 2026-12-15; position statement, not a measurement | n/a |
| Section 3, section 8 and FAQ echoes (set up once then refined; "The process improves too"; "Will the process change after setup?") | Same owner decision and the setup-history rows above | n/a |
| Setup-history figures and copy | Owner-approved 2026-12-15 | yes |

## Revision 2026-12-15 (test-first workflow, AGP-4-TDD)

Reference-build claims cite `docs/research/reference-build-workflows.md` (sanitized recon of a private full-stack trading platform; orchestrator spot-checked the pointers; private paths, numbers and counts are left out on purpose). The copy calls the project "a private full-stack trading platform" and nothing more. The test-first sequence is not claimed for this website.

| Claim in copy | Basis | Checked |
| --- | --- | --- |
| Section 4 steps 1–4: intake, clarification, spec with binary acceptance criteria, and lane selection | This primer's intake and delegation (owner brief) | yes (owner evidence) |
| Section 4 steps 5–9: red/green, independent QA on degraded paths, owner approval and staging promotion | The private full-stack trading platform, `docs/research/reference-build-workflows.md` §1, §4, §9. Using a different model family for QA is a design choice (open question 2) | yes (owner evidence) |
| Plans record the red run and the green run as receipts; a checkbox is ticked only when both are on record; the same pattern tests the checker scripts against a scratch fixture; a wrong fill or stale quote costs real money | reference-build-workflows.md §1 (owner evidence) | yes (owner evidence) |
| Changes integrate on a staging branch that deploys to a staging environment; only reviewed pull requests promote staging to production after a full regression gate | reference-build-workflows.md §4 (owner evidence) | yes (owner evidence) |
| Improvement: one policy script, pinned by its own tests, called by hooks, CI and agents; same branch-protection, publishing and secret-scan rules | reference-build-workflows.md §4 (owner evidence) | yes (owner evidence) |
| Improvement: a build of the actual merged staging base catches two individually green changes that break together | reference-build-workflows.md §7 (owner evidence) | yes (owner evidence) |
| Improvement: agents that test the code are declared read-only and never fix the code | reference-build-workflows.md §11 (owner evidence) | yes (owner evidence) |
| Improvement: anything that can spend money or place orders ships behind an operator-enabled flag, off by default | reference-build-workflows.md §10 (owner evidence) | yes (owner evidence) |
| "Done" is defined before code exists | General principle drawn from reference-build-workflows.md §1 and §2 (owner evidence) and the Fowler page (claim 23) | yes |

Not claimed (Gaps in that file): a single adversarial test suite; a runtime policy script for the paper-trading default.

## Link checks (fetched 2026-12-15)

All returned content: personality, context-files, skills, memory, fallback-providers, git-worktrees, configuration, configuring-models, delegation, profiles, developer-guide/context-compression-and-caching, https://agents.md/, the Anthropic agents, context-windows and prompt-caching pages, and the OSI open-weights page.
Does not exist: /docs/user-guide/features/context-compression (404). The copy links the developer-guide page instead.
Note: the Anthropic caching and context-window docs now live under platform.claude.com; docs.anthropic.com URLs resolved at fetch time.

## Open questions

Closed 2026-12-15 (owner):
- Lane names (fast path, standard, high-risk) and the classification labels are approved for publishing.
- First-person voice in section 4 is approved.
- Loop guard 2 and 4 verified in the owner's config; memory limits 3,200 and 1,375 verified.

Still open:
1. Model names are tied to the unmerged model-guide catalog. Confirm names after that PR merges, and refresh at publish time.
2. Is the "different model family" claim for QA fine to publish as a design choice (the catalog notes it is a judgment call, not a vendor claim)?
3. "Subordinate to system, safety and project rules" is the owner's wording; Hermes docs do not state it in those words (claim 11).
4. FAQ answers on data privacy and ownership describe the intended engagement. They are not drawn from a contract or the homepage. Owner should confirm they match what is actually offered.
5. Sibling pages `/guides/model-routing/` and `/#pipeline` are link targets that may not exist until the other PRs merge.
