# Sources: token-costs page (checked 2026-12-15)

| Claim | URL | Checked |
| --- | --- | --- |
| Context window is the model's working memory incl. its reply | https://platform.claude.com/docs/en/build-with-claude/context-windows | yes |
| SOUL.md is first item in system prompt | https://hermes-agent.nousresearch.com/docs/user-guide/features/personality | yes |
| AGENTS.md loaded as a merged chain from repo root to working directory | https://hermes-agent.nousresearch.com/docs/user-guide/features/context-files | yes |
| Memory limits 2,200 chars (MEMORY.md) and 1,375 (USER.md); does not auto-compact | https://hermes-agent.nousresearch.com/docs/user-guide/features/memory | yes |
| Skills progressive disclosure; Level 0 list about 3k tokens; fixed system prompt for cache | https://hermes-agent.nousresearch.com/docs/user-guide/features/skills | yes |
| Tool Search: three bridge tools; MCP/non-core plugin schemas can consume a substantial fraction of context | https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search | yes |
| Function definitions count against context and billed as input tokens | https://platform.openai.com/docs/guides/function-calling | yes |
| OpenAI: pair functions with tool search to defer rarely used tools | https://platform.openai.com/docs/guides/function-calling | yes |
| Anthropic input tokens include the tools parameter | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview | yes |
| Anthropic: ~55k tokens of definitions in a five-server setup; defer_loading | https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool | yes |
| Anthropic default cache 5 minutes, 1-hour option at extra cost | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | yes |
| OpenAI in-memory cache typically 5 to 10 minutes of inactivity | https://platform.openai.com/docs/guides/prompt-caching | yes |
| Mid-session model switch resets prompt cache; auxiliary slots | https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models | yes |
| Compression default threshold 0.50; per-model overrides | https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching | yes |
| Subagent: only final summary enters parent context | https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation | yes |
| Skill index about 81,000 to about 1,800 tokens; about 1,350 skills set aside; settings (caps, thresholds, models, timeline) | docs/research/setup-evolution.md | yes (owner source) |
| About 90 tools behind search tool; memory 3,200/1,375 chars; 5-minute cache; 50 calls per script; prune after about 24,000 tokens | task spec and setup-evolution.md (owner) | owner statement; 3,200 and 90 not in setup-evolution.md |
| Test-first flow; failing test as stop condition; red and green runs recorded; almost every plan | reference-build-workflows.md §1 (owner evidence); owner-config-verification.md | orchestrator spot-checked |
| Risk level on every change sets review strictness | reference-build-workflows.md §6 (owner evidence) | orchestrator spot-checked |
| Classifier treats agent-instruction files as code | reference-build-workflows.md §5 (owner evidence) | orchestrator spot-checked |
| Read-only scout returns exact code facts (§11); "file and line" detail and "expensive models read those lines instead of searching" are the owner's task wording, not in the sanitized file | reference-build-workflows.md §11 (owner evidence) | partly sourced |

## Open questions

- Owner's memory limit of 3,200 chars vs Hermes default 2,200: confirm figure.
- Pruning at about 24,000 tokens: confirm as pruning threshold.
- Hermes pruning-of-tool-output setting not found in public docs; described as owner setup only.
- Anthropic 30 to 50 tool accuracy claim removed (not verified).
- Hermes docs list skills index at about 3,000 tokens as an example; not a guaranteed figure.
- Revision: reference-build-workflows.md now used. "File and line" facts: confirmed by the scout persona file (orchestrator check, 2026-12-15).
- Revision after QA (2026-12-15): fast path skips the architect and high-risk work gets design plus full QA (my routing rules), and the scout runs on a small, fast model: verified in owner-config-verification.md. "Ran on four different models in under a month": setup-evolution.md. Skills index figure reworded to "the docs give about 3,000 tokens as an example".
