# Sources: self-hosted page (checked 2026-12-15)

| Claim | URL | Checked |
| --- | --- | --- |
| Hermes supports custom and self-hosted providers (Ollama, vLLM) | https://hermes-agent.nousresearch.com/docs/integrations/providers | yes |
| Hermes requires at least 64,000 tokens of context for agent use with tools | https://hermes-agent.nousresearch.com/docs/integrations/providers | yes |
| Main model config holds provider, model, base address; auxiliary slots for compression, vision, approvals, titles | https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models | yes (base_url and auxiliary slots seen) |
| Custom endpoint can point at an OpenAI-compatible server | https://hermes-agent.nousresearch.com/docs/user-guide/local-models | yes (phrase 'OpenAI-compatible server for full manual control') |
| Managed local runtime picks the best model fitting memory at a predicted 20 tokens/s or more; counts context state and runtime buffers | https://hermes-agent.nousresearch.com/docs/user-guide/local-models | yes |
| gpt-oss-120b fits one 80 GB GPU; gpt-oss-20b runs within 16 GB; MXFP4; Apache 2.0; 117B/5.1B active | https://huggingface.co/openai/gpt-oss-120b | yes |
| Qwen3.8-27B dense, 262,144 native context | https://huggingface.co/Qwen/Qwen3.8-27B | yes (27B dense via news item https://the-decoder.com/alibabas-qwen-team-releases-qwen-3-8-models-with-open-weights-under-the-apache-2-0-license/) |
| GLM-5.3-Flash 320B total, 18B active | https://huggingface.co/zai-org/GLM-5.3-Flash | yes |
| DeepSeek-V4-Flash 284B/13B, FP4+FP8 mixed, MIT; V4-Pro 1.6T/49B, MIT | https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash and https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro | yes |
| MiniMax-M3 about 428B total, 23B active, 1M context; license 'other' | https://huggingface.co/MiniMaxAI/MiniMax-M3 | yes |
| Kimi K3.1 Pro 2.8T total, 104B active | https://huggingface.co/moonshotai/Kimi-K3.1-Pro | yes (license not found on fetched page) |
| Open weights is not the same as fully open source AI | https://opensource.org/ai/open-weights | partly (page discusses transparency limits; wording paraphrased) |
| vLLM needs --enable-auto-tool-choice and a tool-call parser | https://docs.vllm.ai/en/latest/features/tool_calling/ | yes (flag seen; parser flag implied, not separately confirmed) |
| llama-server function calling with --jinja | https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md | yes |
| llama-server OpenAI-compatible API | https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md | yes |
| SGLang tool parser, --tool-call-parser | https://docs.sglang.ai/advanced_features/tool_parser.html | yes |
| SGLang OpenAI-compatible APIs | https://docs.sglang.ai/basic_usage/openai_api_completions.html | yes |
| Ollama OpenAI compatibility | https://docs.ollama.com/api/openai-compatibility | partly (page fetched, specific line not extracted) |
| Ollama tool calling | https://docs.ollama.com/capabilities/tool-calling | yes |
| Hermes per-profile models, ordered fallbacks (own setup) | setup-evolution.md (owner) | yes (owner source) |
| Orchestrator changed four times in under a month; example setup facts | docs/research/setup-evolution.md | yes |
| Role boundaries: read-only scout, analyst, architect, engineer, independent verifier with evidence | reference-build-workflows.md §11 (owner evidence) | orchestrator spot-checked |
| Risk label on each change; acceptance criteria become failing tests first | reference-build-workflows.md §6, §1 (owner evidence) | orchestrator spot-checked |
| Scout is the natural first role to move in-house (low risk, high volume) | Author recommendation, supported by reference-build-workflows.md §11 (read-only role) | judgment, not a sourced fact |

## Open questions

- Gap in frontier quality versus open-weight models on the owner's tasks is unmeasured; page says so.
- Revision: reference-build examples now cite reference-build-workflows.md. "Scout is first role to move" is judgment; the claim that the scout cannot change anything rests on §11 (read-only recon).
- Kimi K3.1 Pro license text not verified.
- GLM-5.3-Flash license not verified.
- vLLM tool-call-parser requirement not separately confirmed from fetched text.
- Ollama compatibility page: specific tool-calling statement not extracted.
- Hardware sizing for large MoE models (multi-GPU) not given; defers to vendor recipes.
- docs/research/reference-build-workflows.md was missing; platform examples limited to owner's message.
