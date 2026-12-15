# Model catalog summary (AGP-2)

Machine-readable data: `docs/research/model-catalog.json` (122 models, 5 providers). Hermes source: `Hermes Agent source (local install)` at commit `2e0157dd930`. Generated 2026-12-15.

Hermes supports many more providers than these five. See https://hermes-agent.nousresearch.com/docs

## Counts and sources

| Provider (Hermes slug) | Models | Where the list lives |
| --- | --- | --- |
| anthropic | 17 | `hermes_cli/models_catalog_static.py:241` |
| openai-codex | 11 (5 static, 6 account-discovered only) | `hermes_cli/codex_models.py:22` (DEFAULT_CODEX_MODELS), forward-compat `:32`, wiring `models_catalog_static.py:213`, account gate `codex_models.py:91` |
| copilot | 26 | No curated list. Live from models.dev id `github-copilot` (`hermes_cli/providers.py:236`), runtime cache `Hermes runtime model cache` |
| opencode-go | 49 | Static `models_catalog_static.py:280` (29 ids); live-first (`:685`), so the live list adds 20+ newer ids |
| gemini | 19 | No curated list. Live from models.dev id `google` (`agent/models_dev.py:124`); hidden slugs at `:1093`. Slug aliases: google, google-gemini, google-ai-studio (`hermes_cli/auth.py:1411`) |

Confidence: 76 verified-vendor, 35 hermes-source-only, 11 unverified. Tiers: frontier, balanced, fast/low-cost, code-specialized, legacy.

## Excluded (retired or not chat models)

- openai-codex: gpt-5.5 (retired 2026-10-14), gpt-5.4 and gpt-5.4-mini (2026-08-31), gpt-5.3-codex-spark (2026-09-14). Source `hermes_cli/model_retirement.py:44-47`.
- gemini-4-argon: Google deprecated it; from 2026-12-15 requests auto-route to gemini-4-carbon at Carbon rates.
- opencode-go: ox-alpha-free (delisted 2026-09-09); embedding, decision and deprecated ids.

## Account-discovered only (openai-codex)

gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-sol, gpt-6.1-terra, gpt-6-astra. They show up only when the ChatGPT/Codex account catalog lists them. Hermes also adds `-900k` large-context picker variants; they are not separate models and are not catalogued.

## Role recommendations (primary / different-provider fallback)

| Role | Primary | Fallback | Check against owner setup |
| --- | --- | --- | --- |
| orchestrator | claude-opus-5-5 (anthropic) | gpt-6.2-sol (openai-codex) | Agrees. Anthropic keeps Fable 5.2 for when Opus 5.5 at higher effort falls short. |
| scout | glm-5.3-flash (opencode-go) | claude-haiku-5-5 (anthropic) | Agrees. |
| analyst/BA | claude-sonnet-5-5 (anthropic) | gpt-6.1-terra (openai-codex) | Agrees. |
| architect | claude-opus-5-5 (anthropic) | gemini-4-carbon (gemini) | Agrees. Alternate fallback gpt-6.2-astra. |
| coder | gpt-6.2-sol (openai-codex) | claude-sonnet-5-5 (anthropic) | Agrees. gpt-6.2-astra is the vendor step up for long-horizon jobs. |
| qa | claude-sonnet-5-5 (anthropic) | gemini-4-neon (gemini) | Agrees. Independence from the coder's family is a judgment call, not a vendor claim. |
| docs | claude-sonnet-5-5 (anthropic) | gpt-6-luna (openai-codex) | Owner has no docs profile; this is a proposal. |

## Documentation delegation examples

| Task | Recommended | Alternative | Give up |
| --- | --- | --- | --- |
| Changelog from a diff | gpt-6-luna (openai-codex) | claude-haiku-5-5 | Weaker on the reason behind a change |
| API reference from ~200 files | gemini-4-hydrogen (gemini) | gpt-6.2-sol | Shallower reasoning on cross-module semantics |
| Architecture decision record | claude-opus-5-5 (anthropic) | gemini-4-carbon | Moderate latency, $4/$20 per MTok |
| Customer release notes | claude-sonnet-5-5 (anthropic) | gpt-6.1-terra | About 20x Haiku/Luna input price; human still approves |
| Docs-sync after every commit | glm-5.3-flash (opencode-go) | gpt-6-luna | Go 5-hour and weekly limits can run out |
| Accuracy review of docs vs code | gpt-6.2-sol (openai-codex) | gemini-4-neon | Extra cost and possible false positives |

Full rationale per row is in the JSON.

## Open questions (not verified)

1. Copilot and Gemini lists are not in the Hermes repo. They come from a machine-local models.dev cache, so another install may differ. The Copilot docs also list GPT-5.4 nano, Claude Opus 4.8, Sonnet 4.6, Fable 5, Gemini 3.8 Flash, Gemini 4 Argon and Grok 4.5/4.6, which the live Hermes cache did not return.
2. Copilot default context window per model is not stated by GitHub (only that 1M is offered in VS Code and Copilot CLI). Context omitted for copilot.
3. OpenAI context figures are API figures. ChatGPT-account (Codex) limits may differ; not verified.
4. gpt-5.6-terra: no vendor page read beyond a price comparison; strengths omitted.
5. OpenCode Go: serving context windows are not published on the docs page. Z.ai's 1M figures are for Z.ai's own API.
6. Unverified opencode-go ids with no capability source: qwen4-max (only a third-party Alibaba launch report), hy4, hy4-flash, step-5, longcat-2.5, and the muse-spark, beam, iceman, subq and muse-ember contributor/free ids. Contributor tiers may allow training on prompts; read OpenCode privacy terms.
7. minimax-m3.1-flash, qwen3.8-max and qwen3.8-flash lack a vendor page; legacy Gemini slugs (3.5, 3.6, 3.7, 3.1 lite, 2.5) have models.dev status only.
8. Anthropic lifecycle status was checked against the deprecations page on 2026-12-15: Opus 4.5 is deprecated; Opus 4, Sonnet 4 and Sonnet 4.5 are retired. Opus 4.7, Opus 4.6 and Sonnet 5 are still listed as Active, so they carry no `superseded` flag. The Sonnet 5 weakness text (superseded by Sonnet 5.5) was not re-confirmed.
9. The unreviewed draft `LlmModelGuide.untracked.jsx` was not used; no benchmark numbers appear in this catalog.
10. Prices are vendor list prices on 2026-12-15 and change; Gemini 4 pricing doubled on 2026-12-01 per the Hermes pricing table, and the Google page figures used here are the current ones.
11. deepseek-v4-pro keeps tier `legacy`, but DeepSeek's Change Log says V4 Pro API service continues after 2026-09-14, contradicting the earlier phase-out news. Its tier needs review.
12. Copilot rows: strengths were re-verified in a browser against GitHub's model-comparison page. Weaknesses GitHub does not state (superseded, older generation, tier comparisons) were cleared.
13. `superseded: true` is set only where a vendor marks the model (Anthropic deprecations or migration guidance, Google migration target, DeepSeek retirement).
14. OpenCode Go 0-day retention and the 5-hour (20%) and weekly (50%) limits are cited to https://opencode.ai/docs/go; OpenCode says limits may change.
