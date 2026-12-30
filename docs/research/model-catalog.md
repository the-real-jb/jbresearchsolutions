# Model catalog summary (AGP-2)

Machine-readable data: `docs/research/model-catalog.json` (126 models, 5 providers). Hermes source: `Hermes Agent source (local install)` at commit `2e0157dd930`, read 2026-12-15. Vendor pages checked 2026-12-27.

Hermes supports many more providers than these five. See https://hermes-agent.nousresearch.com/docs

## Counts and sources

| Provider (Hermes slug) | Models | Where the list lives |
| --- | --- | --- |
| anthropic | 19 (17 static, 2 vendor-listed) | `hermes_cli/models_catalog_static.py:241` |
| openai-codex | 11 (5 static, 6 account-discovered only) | `hermes_cli/codex_models.py:22` (DEFAULT_CODEX_MODELS), forward-compat `:32`, wiring `models_catalog_static.py:213`, account gate `codex_models.py:91` |
| copilot | 28 (4 vendor-listed) | No curated list. Live from models.dev id `github-copilot` (`hermes_cli/providers.py:236`), runtime cache `Hermes runtime model cache` |
| opencode-go | 50 (1 vendor-listed) | Static `models_catalog_static.py:280` (29 ids); live-first (`:685`), so the live list adds 20+ newer ids |
| gemini | 18 (1 vendor-listed) | No curated list. Live from models.dev id `google` (`agent/models_dev.py:124`); hidden slugs at `:1093`. Slug aliases: google, google-gemini, google-ai-studio (`hermes_cli/auth.py:1411`) |

Confidence: 83 verified-vendor, 32 hermes-source-only, 11 unverified. Tiers: frontier, balanced, fast/low-cost, code-specialized, legacy.

## Refresh of 2026-12-27

`vendor-listed` marks a row added from vendor pages after the Hermes list was read. The guide labels these rows "Not in the Hermes list checked".

| Change | Evidence |
| --- | --- |
| Added Claude Opus 5.6 and Sonnet 5.6 (released December 21) and moved the Opus 5.5 and Sonnet 5.5 pairings to them | [Models overview](https://platform.claude.com/docs/en/models/overview), [announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), [deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) |
| Added the Haiku 5.5 price step above 100K prompt tokens | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Marked GPT-5.6 Sol and Terra as retiring in Codex | [Codex models](https://learn.chatgpt.com/docs/models) |
| Added Gemini Helium, marked Hydrogen as superseded, and moved the API-reference example to Helium | [Helium guide](https://aistudio.google.com/docs/whats-new-gemini-helium), [choosing a model](https://aistudio.google.com/docs/choosing-a-model), [pricing](https://aistudio.google.com/docs/pricing) |
| Copilot: added Opus 5.6, Sonnet 5.6, Gemini Helium and Kimi K3.1 Pro; removed Kimi K3 and MAI-Code-1.1-Flash; marked Haiku 4.5 as retiring | [Model comparison](https://docs.github.com/en/copilot/reference/ai-models/model-comparison), [December deprecations](https://github.blog/changelog/2026-11-13-upcoming-deprecation-of-selected-github-copilot-models-in-december), [MAI notice](https://github.blog/changelog/2026-11-17-upcoming-deprecation-of-mai-code-1-1-flash-in-december) |
| OpenCode Go: added Kimi K3.2 Flash, the MiniMax M4 price and the DeepSeek V4.1 Flash December 14 update | [Go docs](https://opencode.ai/docs/go), [Kimi](https://www.kimi.com/en/blog/kimi-k3-2-flash), [MiniMax pricing](https://platform.minimax.io/docs/guides/pricing-paygo), [DeepSeek](https://api-docs.deepseek.com/news/news261214/) |

Listed OpenAI prices were rechecked on [OpenAI pricing](https://developers.openai.com/api/docs/pricing.md) and did not change.

## Excluded (retired or not chat models)

- openai-codex: gpt-5.5 (retired 2026-10-14), gpt-5.4 and gpt-5.4-mini (2026-08-31), gpt-5.3-codex-spark (2026-09-14). Source `hermes_cli/model_retirement.py:44-47`.
- gemini-4-argon: Google deprecated it; from 2026-12-15 requests auto-route to gemini-4-carbon at Carbon rates.
- copilot: kimi-k3 and mai-code-1.1-flash (deprecated by GitHub in December 2026).
- gemini-3-pro-preview and gemini-3.1-flash-lite-preview: Google lists both as shut down.
- opencode-go: ox-alpha-free (delisted 2026-09-09); embedding, decision and deprecated ids.

## Account-discovered only (openai-codex)

gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-sol, gpt-6.1-terra, gpt-6-astra. They show up only when the ChatGPT/Codex account catalog lists them. Hermes also adds `-900k` large-context picker variants; they are not separate models and are not catalogued.

## Role recommendations (primary / different-provider fallback)

| Role | Primary | Fallback | Notes |
| --- | --- | --- | --- |
| orchestrator | claude-opus-5-6 (anthropic) | gpt-6.2-sol (openai-codex) | Anthropic keeps Fable 5.2 for when Opus 5.6 at higher effort falls short. |
| scout | glm-5.3-flash (opencode-go) | claude-haiku-5-5 (anthropic) | |
| analyst/BA | claude-sonnet-5-6 (anthropic) | gpt-6.1-terra (openai-codex) | |
| architect | claude-opus-5-6 (anthropic) | gemini-4-carbon (gemini) | Alternate fallback gpt-6.2-astra. |
| coder | gpt-6.2-sol (openai-codex) | claude-sonnet-5-6 (anthropic) | gpt-6.2-astra is the vendor step up for long-horizon jobs. |
| qa | claude-sonnet-5-6 (anthropic) | gemini-4-neon (gemini) | Independence from the coder's family is a judgment call, not a vendor claim. |
| docs | claude-sonnet-5-6 (anthropic) | gpt-6-luna (openai-codex) | |

## Documentation delegation examples

| Task | Recommended | Alternative | Give up |
| --- | --- | --- | --- |
| Changelog from a diff | gpt-6-luna (openai-codex) | claude-haiku-5-5 | Weaker on the reason behind a change |
| API reference from ~200 files | gemini-helium (gemini) | gpt-6.2-sol | Shallower reasoning on cross-module semantics |
| Architecture decision record | claude-opus-5-6 (anthropic) | gemini-4-carbon | Moderate latency, $4/$20 per MTok, 30-day retention by default |
| Customer release notes | claude-sonnet-5-6 (anthropic) | gpt-6.1-terra | About 20x Haiku/Luna input price; human still approves |
| Docs-sync after every commit | glm-5.3-flash (opencode-go) | gpt-6-luna | Go 5-hour and weekly limits can run out |
| Accuracy review of docs vs code | gpt-6.2-sol (openai-codex) | gemini-4-neon | Extra cost and possible false positives |

Full rationale per row is in the JSON.

## Arena agent rankings

`docs/research/arena-rankings.json` holds one dated snapshot of Arena's agent leaderboard. The guide shows it in its own column. It does not change any tier, pairing or source in the catalog.

- **Source:** the `agent` config, `latest` split, of the [Arena leaderboard dataset](https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The guide gives credit, the license link and a note of the changes.
- **Do not scrape arena.ai.** The [Arena terms](https://help.arena.ai) restrict automated access and copying of the site. Use the dataset.
- **Snapshot:** published 2026-12-18, 78 rows, read from a copy stored on 2026-12-20. Arena published a newer table on 2026-12-23 that could not be read when this was written.
- **Score:** the dataset's `score`, an estimate of how much a model improves agent sessions against Arena's baseline ([method](https://arena.ai/blog/agent-arena-methodology/)). It is not the four-digit Index on arena.ai, which is a separate dataset config.
- **Matching rule:** drop the setting in brackets, ignore case, treat dots, spaces and dashes as the same, then require the whole name to be equal. So DeepSeek V4.1 Flash (Arena ranks two dated builds), Step 5 (Arena ranks a preview) and OpenCode Go's contributor and free ids have no ranking.
- **To refresh:** replace the rows, `published` and `retrieved_copy`, then run `node scripts/render-model-guide.mjs`.

## Open questions (not verified)

1. Copilot and Gemini lists are not in the Hermes repo. They come from a machine-local models.dev cache, so another install may differ. The Copilot docs also list GPT-5.4 nano, Claude Opus 4.8, Sonnet 4.6, Fable 5, Gemini 3.8 Flash, Gemini 4 Argon and Grok 4.5/4.6, which the live Hermes cache did not return.
2. Copilot default context window per model is not stated by GitHub (only that 1M is offered in VS Code and Copilot CLI). Context omitted for copilot.
3. OpenAI context figures are API figures. ChatGPT-account (Codex) limits may differ; not verified.
4. gpt-5.6-terra: no vendor page read beyond a price comparison; strengths omitted.
5. OpenCode Go: serving context windows are not published on the docs page. Z.ai's 1M figures are for Z.ai's own API.
6. Unverified opencode-go ids with no capability source: qwen4-max (only a third-party Alibaba launch report), hy4, hy4-flash, step-5, longcat-2.5, and the muse-spark, beam, iceman, subq and muse-ember contributor/free ids. Contributor tiers may allow training on prompts; read OpenCode privacy terms.
7. minimax-m3.1-flash, qwen3.8-max and qwen3.8-flash lack a vendor page; legacy Gemini slugs (3.5, 3.6, 3.7, 3.1 lite, 2.5) have models.dev status only.
8. Anthropic lifecycle status was checked against the deprecations page on 2026-12-27: Opus 4.5 is deprecated; Opus 4, Sonnet 4 and Sonnet 4.5 are retired. Opus 5.5, Opus 4.7, Opus 4.6, Sonnet 5.5 and Sonnet 5 are still listed as Active, so they carry no `superseded` flag.
9. The unreviewed draft `LlmModelGuide.untracked.jsx` was not used; no benchmark numbers appear in `model-catalog.json`. Arena's rankings are kept apart in `arena-rankings.json` (see below).
10. Prices are vendor list prices on 2026-12-27 and change; Gemini 4 pricing doubled on 2026-12-01 per the Hermes pricing table, and the Google page figures used here are the current ones.
11. deepseek-v4-pro keeps tier `legacy`, but DeepSeek's Change Log says V4 Pro API service continues after 2026-09-14, contradicting the earlier phase-out news. Its tier needs review.
12. Copilot rows: strengths were re-verified in a browser against GitHub's model-comparison page. Weaknesses GitHub does not state (superseded, older generation, tier comparisons) were cleared.
13. `superseded: true` is set only where a vendor marks the model (Anthropic deprecations or migration guidance, Google migration target, DeepSeek retirement, OpenAI Codex picker removal, GitHub deprecation).
14. OpenCode Go 0-day retention and the 5-hour (20%) and weekly (50%) limits are cited to https://opencode.ai/docs/go; OpenCode says limits may change.
15. The Hermes lists were not re-read on 2026-12-27. `Hermes catalog only` rows still reflect 2026-12-15, and a newer Hermes version may already offer the vendor-listed rows.
16. Some vendor pages were read as stored copies. Z.ai's pricing page was an October 27 copy; the GLM-5.3 price matched the OpenCode Console on 2026-12-27, but the GLM-5.3-Flash price has no newer confirmation. GitHub's supported-models page was a November 9 copy, so the Copilot changes rest on the December 25 copy of model comparison and the changelog notices.
17. Kimi K3.2 Flash: OpenCode Go lists it by name and Moonshot publishes the id `kimi-k3.2-flash`. The id Go uses was not confirmed.
18. OpenCode Go also lists Hy4.1 flash and SubQ Savant 1.5. They are not catalogued because no Go model id was found.
19. Google lists Gemini 4 Hydrogen as Stable and gives no shutdown date. `superseded` follows Google's statement that Helium is its successor.
