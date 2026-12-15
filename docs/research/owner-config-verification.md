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
