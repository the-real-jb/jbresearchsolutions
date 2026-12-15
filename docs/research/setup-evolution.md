# Example setup: how the owner's Hermes configuration changed (sanitized)

Source: the owner's Hermes `config.yaml` and its dated backups, read 2026-12-15 by the orchestrator. Only model, delegation, limit and compression fields were read. Dates are backup timestamps or file modification dates. Publishable as "an example configuration", with owner approval granted 2026-12-15. No keys, hosts, or account details.

| When | Orchestrator (default) | Delegation | Limits and compression | Housekeeping models |
| --- | --- | --- | --- | --- |
| Aug 2026 | — | — | Skill library cleanup: about 1,350 unused skills set aside; the skill index in the system prompt fell from about 81,000 to about 1,800 tokens | — |
| Nov 20, 2026 | Gemini 4 Carbon; fallbacks Claude Opus 5.5, Kimi K3.1 Pro, GLM-5.3, Gemini 2.5 Pro | None: one agent did everything | Turn cap 150; loop hard stop off; compression at 30% of the window | Gemini 2.5 Flash for summaries, Gemini 2.5 Pro for images, free-tier OpenCode Go models for approvals and titles |
| Dec 1, 2026 | GPT-6.2 Sol (OpenAI Codex) | Four specialist profiles (analyst, architect, coder, QA) | Compression at 50%, protect the last 16 messages, prune bulky tool output after about 24,000 tokens; turn cap still 150, hard stop still off | Gemini 4 Hydrogen and Neon, Claude Haiku 5.5 via Copilot |
| Dec 7, 2026 | Gemini 4 Neon | Four profiles | Turn cap cut to 60; loop hard stop on | Same |
| Dec 10, 2026 (trial) | GPT-6.2 Sol | Tried a model-map backend with a "fast" tier on GPT-6 Luna and a 250-iteration cap; not kept | — | — |
| Dec 15, 2026 (current) | Claude Opus 5.5 | Five profiles (scout added), routed by profile with isolated git worktrees; 80-iteration cap per subagent | Per-model compression thresholds (earlier for the most expensive models), 5-minute prompt cache, 50 tool calls per script run, bounded memory | Claude Haiku 5.5 for summaries, Claude Sonnet 5.5 for images, Haiku via Copilot for approvals, MiniMax M3 for titles |

Lessons visible in the history (owner experience):
- Started as one large agent with generous limits; moved to specialists with tighter caps within about four weeks. (The reasons are the owner's to state; do not invent them.)
- The orchestrator ran on four different models in under a month (Gemini 4 Carbon, GPT-6.2 Sol, Gemini 4 Neon, Claude Opus 5.5).
- Free-tier models were used for housekeeping at first, then replaced by paid small models.
- Loop hard stops went from off to on; turn cap went from 150 to 60; an experiment with a 250-iteration cap was dropped.
- Compression moved from one global threshold to per-model thresholds.
