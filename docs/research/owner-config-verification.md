# Orchestrator verification of owner-config claims (2026-12-15)

Private evidence checked by the orchestrator, for the open questions raised by the copy drafts. Public copy uses only the sanitized wording.

| Claim in copy | Verified | Evidence (private, not published) |
| --- | --- | --- |
| Test-first steps in the reference build's plans | Yes: 9 of 10 dated implementation plans contain explicit RED / tests-first steps | Plans directory in the private repo; one plan (the earliest) has none. Publish as "nine of my ten most recent implementation plans" only if the owner approves the count; otherwise "almost every implementation plan". |
| Loop guard: warn after 2 identical failures, hard stop after 4 | Yes | Owner Hermes config: `tool_loop_guardrails.warn_after.exact_failure: 2`, `hard_stop_after.exact_failure: 4`, `hard_stop_enabled: true`. These override Hermes defaults. |
| Memory limits 3,200 and 1,375 characters | Yes | Owner config `memory.memory_char_limit: 3200`, `user_char_limit: 1375` (Hermes default differs). |
| About 90 tools loaded on demand behind a search tool | Yes | The orchestrator's own tool catalog in this session lists 90 deferred tools behind `tool_search`. |
| Prune bulky output after about 24,000 tokens (outputs of 8,000+ characters) | Yes | Owner config `compression.proactive_prune_tokens: 24000`, `proactive_prune_min_result_chars: 8000`. |
| Five specialist profiles today; four on Dec 1 | Yes | Current config lists scout, ba, architect, coder, qa; the Dec 1 backup lists four of those names. |
| Orchestrator turn cap is 60 today (since Dec 7) | Yes | Current config `agent.max_turns: 60`. |
| Scout runs on a small, fast model | Yes | Scout profile default is a "Flash" open-weight model (18B active parameters per its model card). |
| Scout returns exact file and line facts so other agents don't spend turns searching | Yes | Scout persona file: its job is to give the other profiles exact file:line facts "instead of burning turns grepping". |
| Escalate after three failed correction cycles | Yes | The orchestrator's persona file (SOUL.md) sets a limit of three unsuccessful autonomous correction cycles for the same defect before escalation. |
| Routing lanes: fast path skips the architect; high-risk work (order execution, broker streaming, schema, auth) gets architect design and full QA | Yes | Orchestrator persona file defines the three lanes; the fast path is scout (optional), coder, targeted QA. |
| Hard-denied commands: force pushes, branch deletion, direct pushes to the protected branches, merging a pull request, hard reset, forced clean | Yes | Owner config `approvals.deny` list. |
| Unattended turns (started by a background agent's result) block dangerous commands and GitHub writes | Yes | Observed in this session: a heredoc script was refused in an unattended turn; owner memory records that GitHub writes, container removal and scripted execution are blocked there. |
| No agent approves its own release; agents decide small, reversible things within scope | Yes | This website's public AGENTS.md ("No agent may approve its own release, merge to master..." and "make trivial, reversible decisions within the agreed scope yourself"). |
| Receipts: record commit, commands, outcomes and skipped checks; a local skip does not waive a release gate | Yes, for this website's repo only | This website's public AGENTS.md. Not found in the trading platform's repo; there, receipts are the red/green runs in plans (reference-build §1) and timestamped QA reports (§9). Attribute accordingly. |
| "Tests written after the code tend to describe what the code does" | Owner view | Phrase as "in my experience". |
| Pilots stalling in security review or procurement | Owner view, pending confirmation | Keep only as "in my experience"; owner to confirm or cut. |
