> **DRAFT copy for owner approval. Not published.**

# Where tokens go and how to cut them

Most of what an AI agent costs is not the work you asked for, but the standing context it re-reads on every turn. This guide shows what fills that context, how skills, plugins and other add-ons add to it, and what I do about it in my own setup. It is written for CTOs, engineering managers and small-business owners.

## Contents

1. Tokens and context, in plain terms
2. What fills the context on every turn
3. Why add-ons cost tokens even when unused
4. How I keep the standing cost down
5. How my setup changed over time
6. An audit checklist you can run
7. How I help

## 1. Tokens and context, in plain terms

A token is the unit a model reads and bills by, and the context window is everything the model can see on one turn.

A *token* is roughly a short piece of a word. The *context window* is the model's working memory for a conversation, including its own replies; Anthropic [describes it](https://platform.claude.com/docs/en/build-with-claude/context-windows) in those terms. Each turn, the agent sends the whole current context to the model, and you pay for those input tokens again. So a task that takes thirty steps sends the fixed part of the context thirty times. A thousand extra tokens of standing context is a thousand tokens multiplied by every turn in every session.

## 2. What fills the context on every turn

Ten things share the window, and some of them are there before you type a word.

1. **System prompt.** The framework's own instructions about how to behave and use tools.
2. **Persona (SOUL.md).** The file that says who the agent is and how it speaks. In Hermes, the open-source agent framework I use, it is the [first item in the system prompt](https://hermes-agent.nousresearch.com/docs/user-guide/features/personality).
3. **Repo rules (AGENTS.md).** Project conventions, loaded when a session starts. Hermes loads a [chain of these files](https://hermes-agent.nousresearch.com/docs/user-guide/features/context-files) from the repository root down to your working directory, so a long or duplicated file costs on every turn.
4. **Memory.** Short notes that persist between sessions. In Hermes the default limits are [2,200 characters for agent notes (MEMORY.md) and 1,375 for the user profile (USER.md)](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory), injected into the system prompt at session start.
5. **The skills index.** A *skill* is a reusable instruction document for a task. The list of every skill's name and description sits in the prompt.
6. **Tool schemas.** Each tool the agent may call comes with a written definition of its name, purpose and parameters.
7. **Add-ons.** *MCP* (Model Context Protocol) servers, plugins and extensions that bring more tools, each with its own definitions.
8. **Conversation history.** Everything said and done so far in the session.
9. **Tool output.** File contents, command results and search results the agent has pulled in.
10. **Subagent results.** What subagents, the helpers the main agent delegates tasks to, send back.

Items 1 to 7 are the *standing cost*: they are present on every turn whether or not the current task uses them. Items 8 to 10 grow as work proceeds.

## 3. Why add-ons cost tokens even when unused

An unused tool still costs you, because the model can only choose from tools it can see.

The vendors say this plainly. OpenAI's function-calling guide [states](https://platform.openai.com/docs/guides/function-calling) that function definitions are injected into the system message, so they "count against the model's context limit and are billed as input tokens", and suggests limiting how many are loaded up front. Anthropic's [tool use documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) likewise counts input tokens "including in the `tools` parameter", and its [tool search documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool) gives an example: a typical multi-server setup (GitHub, Slack, Sentry, Grafana and Splunk) can consume about 55,000 tokens in definitions before the model does any work.

Each kind of add-on adds in its own way:

- **Skills.** Hermes uses [progressive disclosure](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills): the model first sees only names and descriptions (the docs give about 3,000 tokens as an example), and loads a skill's full text only when needed. The index is the standing cost; the body is paid once, on use. A large library makes the index itself large.
- **MCP servers.** Each server adds a set of tool definitions. The Hermes [Tool Search page](https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search) says that with many MCP servers or non-core plugin tools attached, their schemas "can consume a substantial fraction of the context window on every turn", even when few are relevant.
- **Plugins.** A plugin that registers tools adds those tools to the same list. Hermes treats non-core plugin tools like MCP tools for deferral.
- **Other add-ons.** Anything that injects text into the prompt adds to the standing cost by its length.

A prompt cache stores the start of a prompt so the provider can reuse it on later turns. Switching models mid-session [resets the prompt cache](https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models), so the next message re-reads everything at the full input price.

## 4. How I keep the standing cost down

I cut cost by making the standing part small and sending each model only what its job needs. Each item below is the setting in my own configuration, labelled as such. None of this promises a particular saving, because the size of the benefit depends on your workload.

**Quarantine unused skills.** In my own setup, I set aside about 1,350 unused skills in August 2026. The skill index in the system prompt fell from about 81,000 tokens to about 1,800. Nothing was deleted; the skills are out of the index until I need one.

**Defer tool schemas behind a search tool.** In my setup, about 90 additional tools sit behind a search tool and load on demand. Hermes calls this [Tool Search](https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search): MCP and non-core plugin tools are replaced by three bridge tools, and the model loads a tool's schema only when it wants it. Core tools stay loaded. The vendors offer the same idea: Anthropic's [tool search tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool) uses a `defer_loading` flag, and OpenAI's [function-calling guide](https://platform.openai.com/docs/guides/function-calling) describes pairing functions with tool search to defer rarely used tools.

**Bounded memory.** In my setup, memory is capped at 3,200 characters for agent notes and 1,375 for the user profile. A cap means memory cannot grow into a second system prompt. The Hermes docs say memory does not auto-compact: when a write would exceed the limit, the agent must consolidate entries first.

**Compression with per-model thresholds.** When the conversation reaches a set share of the window, older turns are summarized and recent turns stay. Hermes defaults to a [50% threshold and supports per-model overrides](https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching). In my setup, the threshold is earlier for the most expensive models, and the last 16 messages are protected.

**Prune bulky tool output.** Long command dumps and file reads are pruned once they pile up, with a pointer so the full text can be read again. In my setup, pruning begins after about 24,000 tokens of tool output.

**Prompt caching.** Providers charge less for a repeated prompt prefix. Anthropic's [default cache lifetime](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) is 5 minutes, with a 1-hour option at extra cost; OpenAI's [in-memory retention](https://platform.openai.com/docs/guides/prompt-caching) typically lasts about 5 to 10 minutes of inactivity. My setup assumes a 5-minute cache, so I keep the standing prefix identical from turn to turn and avoid mid-session model switches.

**Cheap auxiliary models.** Summaries, approvals, session titles and image reading go to small models through Hermes's [separate slots](https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models). In my setup, that is Claude Haiku 5.5 for summaries, Claude Sonnet 5.5 for images, Haiku via Copilot for approvals and MiniMax M3 for titles.

**Summaries only from subagents.** A delegated helper works in its own context, and per the [delegation documentation](https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation) only its final summary enters the parent's context. Its long file reads and logs never reach the orchestrator, the main agent that coordinates the work.

**Route by job.** A fast, low-cost model does read-only reconnaissance. Balanced models write requirements and verify. A frontier model orchestrates and designs. See my [model routing guide](/guides/model-routing/).

**Risk labels by blast radius.** In my routing rules, a small fix takes the fast lane and skips the architect. High-risk changes, such as changes to order placement, get an architect’s design and a full independent quality assurance (QA) review. On a private full-stack trading platform, every change carries a risk level from low to critical, and the level sets review strictness. A classifier script routes documentation-only changes separately from code, and it counts agent-instruction files as code, so they never pass as documentation.

**Scout facts instead of searching.** In my setup, a read-only scout on a small, fast model returns exact code facts. That lets more expensive models start with those findings rather than searching from scratch.

**Tests first.** The workflow is test-driven: acceptance criteria become failing tests (red), the coder works until they pass (green), QA validates, and the owner releases. On the trading platform, almost every implementation plan records the failing run and the passing run. A failing test is a cheap, unambiguous stop condition, which avoids wasted loops of an agent deciding whether it is done.

**Hard limits.** In my setup, each subagent has an iteration cap of 80, the orchestrator has had a turn cap of 60 since December 7, and a script run is limited to 50 tool calls. The turn cap is the maximum number of model turns per task. A loop hard stop blocks a tool call after it fails the same way too many times.

## 5. How my setup changed over time

My configuration is an example, not a recommendation, and it keeps changing. These are the facts from its history, in my own setup, from dated configuration backups.

| When | What changed |
| --- | --- |
| Aug 2026 | Skill cleanup: about 1,350 unused skills set aside; skill index fell from about 81,000 to about 1,800 tokens |
| Nov 20, 2026 | One agent did everything; orchestrator Gemini 4 Carbon with four fallbacks (backup models tried in order if the first choice fails); turn cap 150; compression at 30% of the window; free-tier models for approvals and titles |
| Dec 1, 2026 | Orchestrator GPT-6.2 Sol; four specialist profiles (analyst, architect, coder, QA); compression at 50%; prune bulky output after about 24,000 tokens; small paid models for housekeeping |
| Dec 7, 2026 | Orchestrator Gemini 4 Neon; turn cap cut from 150 to 60; loop hard stop turned on |
| Dec 10, 2026 | Trial of a model-map backend with a 250-iteration cap; not kept |
| Dec 15, 2026 | Orchestrator Claude Opus 5.5; five profiles (scout added) with isolated git worktrees; 80-iteration cap per subagent; per-model compression thresholds; 5-minute prompt cache; bounded memory |

In short: one large agent became specialists with tighter caps in about four weeks, the orchestrator ran on four different models in under a month, free-tier housekeeping models gave way to paid small ones, and compression moved to per-model thresholds. I am not claiming each change saved a set amount.

The point for you: the right settings today will not be the right settings in three months. Models, prices and framework features move monthly, and tuning is ongoing work. That is where JB Research Solutions helps.

## 6. An audit checklist you can run

Measure the standing cost first; you cannot trim what you have not counted.

- [ ] Start a fresh session, send one short message, and record the input tokens billed. That is your standing cost.
- [ ] Count how many skills, MCP servers and plugins are installed. How many were used in the last month?
- [ ] List every tool the model can see. Are dozens loaded up front? Can the rest be deferred behind a search tool?
- [ ] Check the size of your persona file and repo rules. Is anything duplicated or outdated?
- [ ] Check memory limits. Is memory capped, and does it hold only facts the agent needs every session?
- [ ] Check whether compression is on, and at what share of the window.
- [ ] Confirm your prompt cache is hit: is the prefix identical turn to turn, and do you switch models mid-session?
- [ ] Check which model does summaries, titles and approvals, and whether subagents return summaries rather than transcripts.
- [ ] Check that you have an iteration cap and a loop stop, and that each task has a clear stop condition such as a failing test that must pass.
- [ ] Record the cost per finished task for a month. Repeat the audit whenever you add a plugin or change models.

## 7. How I help

I run this audit on your setup, trim the standing cost, and keep it trimmed as the tools change.

Concretely, I can:

- measure your standing token cost and show where it goes;
- clean up skills, tools and add-ons, and set up deferred loading where your framework supports it;
- set memory limits, compression thresholds, pruning and caching sensibly for your models;
- route each role to the right model tier, including cheap auxiliary models;
- add iteration caps and loop stops, and re-check when models, prices or features change.

Delivery speed in an agentic setup is bounded mainly by the token budget you choose to spend, not by the calendar. Contracts and NDAs are available where needed.

[Plan your pipeline](/#contact)
