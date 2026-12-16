> **DRAFT copy for owner approval. Not published.**

# Your models, your hardware: building an agentic dev team that does not depend on one provider

An agentic dev team is a set of AI agents with defined jobs, and the jobs matter more than whichever models fill them. This guide explains how to run that team on hosted APIs, on your own hardware, or on a mix, and how to move from one to the other in safe steps. It is written for CTOs, engineering managers and small-business owners.

## Contents

1. The workflow does not belong to a provider
2. Three ways to source models
3. Building a fully self-hosted team
4. What you give up, and how to soften it
5. A staged path: start mixed, measure, move in-house
6. How I help

## 1. The workflow does not belong to a provider

The roles, the gates and the handoffs are the product; the models are replaceable parts.

In an agentic team, a *role* is a job such as scout, analyst, architect, coder, quality assurance (QA) reviewer or docs writer. A *gate* is a check that must pass before work moves on, for example independent review before a merge. A *handoff* is the short written package one role passes to the next. None of these depend on a vendor. A model is just the engine in the seat.

In my own setup, the orchestrator (the main agent that coordinates the work) ran on four different models in under a month (Gemini 4 Carbon, GPT-6.2 Sol, Gemini 4 Neon, then Claude Opus 5.5), while the specialist roles, gates and handoff format stayed in place. On a private full-stack trading platform, the same pattern applies. A read-only scout returns exact code facts, an analyst writes testable requirements, an architect owns design, an engineer implements approved plans and an independent verifier must show evidence. Each change carries a risk label, and acceptance criteria become failing tests before the code exists. None of that cares which model sits in a seat. The picks on my [model routing guide](/guides/model-routing/) are what I use today. They are examples, not requirements.

## 2. Three ways to source models

Choose by what your data, budget and staff allow, not by what is fashionable.

**Hosted application programming interfaces (APIs).** You call a vendor's service over the internet and pay per token. A *token* is the unit a model reads and bills by, roughly a short piece of a word. This is the fastest way to start and gives access to the strongest closed models. The cost is that prompts and code leave your network, and prices and model lineups change on the vendor's schedule.

**Mixed.** Some roles run on hosted models and others run on models you control. A common split is to keep high-volume, low-risk jobs (reading a repository, drafting documentation, summarizing) on cheaper or self-hosted models, and to send the hardest design work to a frontier model. Hermes, the open-source agent framework I use, lets each role have its own model and an ordered list of fallbacks, as its [provider documentation](https://hermes-agent.nousresearch.com/docs/integrations/providers) describes.

**Fully self-hosted.** Every role runs on *open-weight* models on hardware you own or rent. Open weights means the trained parameters are published so anyone can run the model. The Open Source Initiative [points out](https://opensource.org/ai/open-weights) that this is not the same as fully open source AI, because training data and code are usually not included. Licenses also differ, so read each model's license before commercial use.

## 3. Building a fully self-hosted team

A self-hosted team needs three things: capable open-weight models, a server that exposes them in a standard way, and an orchestrator that can talk to that server.

### 3.1 Open-weight models by role

Match model size to the cost of a mistake in each role, and treat the lists below as candidates to test, not a ranking.

A GPU is a graphics processing unit, used here to run models. The table uses facts from each model's published card. "Active" parameters are the share used per token in a mixture-of-experts (MoE) design, where only part of the model runs at a time. A dense model uses all its parameters for each token.

| Tier | Candidates (source card) | Facts from the card | Fits these roles |
| --- | --- | --- | --- |
| Small | gpt-oss-20b ([card](https://huggingface.co/openai/gpt-oss-120b)) | runs within 16 GB of memory, Apache 2.0 license (same card) | Scout, housekeeping, first-pass docs |
| Mid, single machine | Qwen3.8-27B ([card](https://huggingface.co/Qwen/Qwen3.8-27B)); gpt-oss-120b ([gpt-oss card (covers both sizes)](https://huggingface.co/openai/gpt-oss-120b)) | 27B dense, 262,144-token native context; 117B total and 5.1B active, fits one 80 GB GPU | Analyst, docs, QA, simpler coding |
| Large, multi-GPU server | GLM-5.3-Flash ([card](https://huggingface.co/zai-org/GLM-5.3-Flash)); DeepSeek-V4-Flash ([card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash)); MiniMax-M3 ([card](https://huggingface.co/MiniMaxAI/MiniMax-M3)) | 320B total and 18B active; 284B and 13B, MIT license; about 428B and 23B, 1M-token context | Coder, QA, analyst |
| Frontier-class open weights | DeepSeek-V4-Pro ([card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro)); Kimi K3.1 Pro ([card](https://huggingface.co/moonshotai/Kimi-K3.1-Pro)) | 1.6T total and 49B active, MIT license; 2.8T total and 104B active | Architect, hardest coding |

Two cautions. The largest models need a multi-GPU server, which many small teams will not own. And benchmark scores come from the vendor's own test setup, so run your own tasks before you commit a role. Licenses differ: gpt-oss is Apache 2.0 and DeepSeek-V4 is MIT, while the MiniMax card lists its license as "other". Read each license before commercial use.

### 3.2 Inference servers

An inference server loads a model and answers requests over a network interface; four are widely used.

- **vLLM** is aimed at GPU servers and high throughput. Its [tool-calling documentation](https://docs.vllm.ai/en/latest/features/tool_calling/) covers the chat completion interface used by agents.
- **llama.cpp's `llama-server`** runs quantized models (which store their numbers at lower precision to use less memory) on a wide range of hardware, including modest machines. Its [function-calling guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md) covers the settings agents need, and its [server documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) describes the OpenAI-compatible interface.
- **SGLang** is a serving engine for GPU clusters. Its [documentation](https://docs.sglang.ai/basic_usage/openai_api_completions.html) lists OpenAI-compatible endpoints and a [tool parser](https://docs.sglang.ai/advanced_features/tool_parser.html).
- **Ollama** is the simplest way to start on one machine. Its [OpenAI compatibility page](https://docs.ollama.com/api/openai-compatibility) shows how to point standard clients at a local address.

"OpenAI-compatible" means the server accepts the same request format that many tools already speak. That is what lets one orchestrator swap between a hosted model and your own server by changing an address and a model name.

### 3.3 Connecting Hermes to your server

Hermes treats a self-hosted server as one more provider, defined by a base address and a model name.

The Hermes documentation has a section on [custom and self-hosted providers](https://hermes-agent.nousresearch.com/docs/integrations/providers) with notes for Ollama and vLLM. Its [model configuration page](https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models) shows that the main model setting holds a provider, a default model, a base address and an API mode. Its [local models page](https://hermes-agent.nousresearch.com/docs/user-guide/local-models) says a custom endpoint can also point at an OpenAI-compatible server for full manual control.

Each role (profile) can have its own model, so the scout can use a small local server while the architect uses a larger one. Auxiliary jobs have separate slots too (see [section 3.6](#36-keep-housekeeping-on-small-local-models)).

### 3.4 Tool-calling requirements

An agent that cannot call tools reliably is a chatbot, so check tool calling before you choose a model.

Agents work by having the model emit structured tool calls, such as "read this file". Servers do not do this automatically:

- vLLM [requires](https://docs.vllm.ai/en/latest/features/tool_calling/) two flags together for automatic tool choice, `--enable-auto-tool-choice` and `--tool-call-parser`, and the parser must match the model family.
- `llama-server` supports function calling [when started with `--jinja`](https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md).
- SGLang selects a [tool call parser](https://docs.sglang.ai/advanced_features/tool_parser.html) per model family.
- Ollama documents [tool calling](https://docs.ollama.com/capabilities/tool-calling) for models that support it.

Hermes also sets a floor on context: its provider documentation says agent use with tools needs at least [64,000 tokens of context](https://hermes-agent.nousresearch.com/docs/integrations/providers), and smaller windows are rejected at startup. Test one complete task (read, edit, run tests, report) on any new model before you rely on it.

### 3.5 Hardware sizing and quantization

Size hardware from the published model files and the cards, then measure on your own tasks; I will not give a rule of thumb that no vendor documents.

*Quantization* stores a model's numbers at lower precision so it takes less memory, usually at some cost in quality. Some models ship that way: the gpt-oss card says its MoE weights were post-trained with 4-bit-class MXFP4 quantization, which is why the 117B-parameter model fits one 80 GB GPU and the gpt-oss-20b model runs within 16 GB. DeepSeek-V4 publishes a mixed FP4 and FP8 format on its card. Memory for context is on top of the weights, and Hermes's local-models page says its managed runtime counts context state and runtime buffers in the memory fit.

For a single machine, Hermes's own managed local runtime picks the highest-quality model that [fits in GPU or unified memory at a predicted 20 tokens per second or more](https://hermes-agent.nousresearch.com/docs/user-guide/local-models). For multi-GPU models, use the vLLM or SGLang recipe linked from each model's card, and get a sizing review before buying hardware.

### 3.6 Keep housekeeping on small local models

Summaries, titles and approvals do not need a frontier model, so give them a small local one.

Hermes has [separate slots](https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models) for side jobs such as context compression, image reading, approval scoring and session titles. A small server like gpt-oss-20b is a natural fit. Check that memory writes actually land, since weak tool calling on small models can silently skip them.

## 4. What you give up, and how to soften it

Self-hosting trades some peak quality, throughput and convenience for control of data and cost structure.

- **Frontier quality on the hardest tasks.** The strongest results on complex design and long debugging often still come from closed models. I have not measured the gap on your codebase, and neither has anyone else until you test it.
- **Operations burden.** Someone must patch servers, watch GPUs, update models and restart failed jobs. Hosted APIs hide that work.
- **Throughput.** A shared hosted service scales for you. Your own machines serve a fixed number of requests at once, so several agents working in parallel can queue.
- **Moving target.** New models and server versions appear monthly, and parser flags change with them.

**Mitigations.** Where policy allows, route only the hardest tasks (architecture decisions, stubborn bugs) to a hosted frontier model and keep the rest in-house. Put an ordered fallback chain on every role. Keep roles, gates and handoffs identical across both paths. Cap agent iterations so a slow server cannot run away. If policy forbids any external model, I design the whole team around open-weight models and add extra human review for the hardest tasks.

## 5. A staged path: start mixed, measure, move in-house

Move one role at a time, and only when the measurements say it is safe.

1. **Start mixed.** Run the full team on hosted models, or on a mix, with the roles, gates and handoffs written down.
2. **Measure.** For each role, record cost per task, how often QA sends work back, and time to finish. Use your own repository and tickets.
3. **Pick the first role to move.** Choose the one with high volume and low risk, usually the scout, then docs. On a private full-stack trading platform the scout is read-only and returns exact code facts, so a wrong answer is cheap to catch and cannot change anything.
4. **Stand up a test server.** Set the tool-calling flags, and run the same tasks you ran on the hosted model.
5. **Compare.** Move the role only if quality holds. Keep the hosted model as the first fallback.
6. **Repeat.** Analyst and QA next, then coder. Keep the architect hosted longest, or permanently.
7. **Review monthly.** Models change; retest.

Delivery speed is bounded mainly by the token budget you are willing to spend, not by the calendar. Contracts and nondisclosure agreements (NDAs) are available where needed.

## 6. How I help

I help you choose models, size hardware, wire the servers into the orchestrator and prove each role works before you rely on it.

This ecosystem changes monthly. My own setup has changed repeatedly, and I rework it as models and capabilities change; that tracking is a large part of what clients hire me for. Concretely, I can:

- decide with you which roles can stay hosted under your policy;
- shortlist open-weight models per role and test them on your tasks;
- configure inference servers, tool calling and fallbacks;
- set iteration caps and review gates;
- move roles in-house one at a time and retest as the models change.

[Plan your pipeline](/#contact)
