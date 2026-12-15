**DRAFT for owner approval. Not published. Written 2026-12-15, revised to use the reference build as evidence. Every non-owner claim is recorded in `docs/research/pitfalls-sources.md`.**

# Common pitfalls when adopting agentic development

## 1. What this page covers

Most failed adoptions of AI coding agents fail because of the system around the agents, not the agents themselves.

An agent is an AI model that chooses its own next steps and uses tools, such as a code editor or a test runner, to finish a task. The 2025 report from DORA (DevOps Research and Assessment, a research program) found that AI ["amplifies what's already there"](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report): strong teams get better, and struggling teams see their problems intensify. Each pitfall below has four parts: what it looks like, why it happens, how to avoid it, and how I help. "In my own setup" and "in my experience" mark my own observations, not industry statistics. Where I show a safeguard in practice, the example comes from a private full-stack trading platform I built with this workflow. It is a complicated system in which a wrong fill or a stale quote costs real money.

## 2. Pitfalls for enterprises

Enterprises usually fail on control and governance, because there are many people, systems and rules for an agent to collide with.

### 2.1 Company data leaves without review

- **What it looks like.** Developers paste code, customer records or keys into prompts, or an agent commits a secret.
- **Why it happens.** Agents read whatever is in their working folder and send it to a model provider. The OWASP (Open Worldwide Application Security Project) list for AI applications names [sensitive information disclosure](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/) as a risk class that includes security credentials and confidential business data.
- **How to avoid it.** Decide which data may go to which provider before rollout. Limit what the agent can read, and scan commits for secrets. OWASP recommends least privilege and restricting data sources.
- **How I help.** I map which provider each job may use, including self-hosted options, and set data rules first. On a private full-stack trading platform, one policy script applies the same secret-scan and publishing rules in git hooks, in CI (continuous integration, the automatic test run on every change) and in agents. Contracts and NDAs are available where needed.

### 2.2 Agents hold broad permissions or production credentials

- **What it looks like.** An agent can deploy, delete data, change secrets or place orders because it runs under a developer's account.
- **Why it happens.** It is the fastest way to get a demo working. OWASP calls the result [Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) and traces it to excessive functionality, permissions or autonomy.
- **How to avoid it.** Give each agent only the tools and credentials its job needs. Keep merge, deploy and secrets changes with a named person. Put anything that spends money behind a switch that is off by default.
- **How I help.** On the trading platform, anything that can spend money or place orders ships behind an operator-enabled flag that is off by default. Even a simulated paper order needs an explicit opt-in, and live trading is strictly opt-in. The [guardrails guide](/guides/guardrails/) shows the pattern.

### 2.3 The author agent approves its own work

- **What it looks like.** The same agent writes the change, reviews it and reports success.
- **Why it happens.** It is one conversation, so review looks free. But the Stack Overflow 2025 Developer Survey found [46% of developers actively distrust the accuracy of AI tools](https://survey.stackoverflow.co/2025/ai) and only 33% trust it, with experienced developers the most cautious.
- **How to avoid it.** Make review a separate job for a different agent, ideally a different model family, plus automated checks. A person approves release.
- **How I help.** On the trading platform, the agents that test the code are declared read-only. They report findings and never fix the code themselves, and a verifier must show evidence. I build the same split for you.

### 2.4 Governance arrives after the pilot

- **What it looks like.** In my experience, a pilot succeeds and then stalls in security review or procurement because nobody wrote down what agents may do.
- **How to avoid it.** Start from a risk framework. The US National Institute of Standards and Technology (NIST) published its voluntary [AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) in early 2023 for exactly this. Write down roles and approval points from day one.
- **How I help.** I produce the plain-English rules and receipts a reviewer asks for. On the trading platform, every change carries a risk label from low to critical, and the label sets how strict review is.

### 2.5 Standing tool and plugin sprawl

- **What it looks like.** Every session starts with dozens of tools and skills attached, so it runs slowly and uses more tokens (the units of text a model reads or writes and providers bill for).
- **Why it happens.** Each addition is cheap. Hermes Agent's documentation notes that tool definitions [can consume a substantial fraction of the context window on every turn](https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search), even when only a few are relevant.
- **How to avoid it.** Attach only what a role needs and load the rest on demand.
- **How I help.** In my own setup in August 2026, setting aside about 1,350 unused skills cut the skill index in the system prompt from about 81,000 to about 1,800 tokens. I audit your stack the same way.

### 2.6 Locked to one model or vendor

- **What it looks like.** Your workflow depends on one provider's model, and an outage, price change or retirement stops delivery.
- **How to avoid it.** Keep the workflow separate from the model. Hermes Agent supports [ordered fallback providers](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers) (backup services the agent tries in order when its first choice fails).
- **How I help.** My workflow is not tied to my models or providers. On the trading platform, agent and skill definitions live in one canonical place, and a tested sync script projects them into each coding tool the team uses. See the [model routing guide](/guides/model-routing/).

## 3. Pitfalls for small businesses

Small businesses usually fail on ownership and cost, because there is no platform team to catch problems.

### 3.1 Buying seats instead of a workflow

- **What it looks like.** Everyone gets an AI tool licence, and delivery speed does not change.
- **Why it happens.** Licences are easy to buy. DORA's 2025 finding is that the largest returns come [from the quality of internal platforms, the clarity of workflows and the alignment of teams](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), not from the tools alone.
- **How to avoid it.** Define the steps from request to release, then decide where an agent takes a job.
- **How I help.** I map your process and automate the steps that pay back first.

### 3.2 Nobody owns the gate

- **What it looks like.** Agent output goes live unreviewed, or the owner reviews everything and becomes the bottleneck.
- **Why it happens.** Small teams have no reviewer role.
- **How to avoid it.** Name one person who approves merge and release. Let automated checks and a second agent handle the rest.
- **How I help.** I set up owner gates for merge, deploy, secrets and scope, with a plain-language receipt for each. On the trading platform, only reviewed pull requests move changes from the staging branch, where changes are combined for testing, to production. That happens after a full regression run (a rerun of the full test suite to check that existing behavior still works).

### 3.3 Cost surprises

- **What it looks like.** The monthly model bill is several times what you estimated.
- **Why it happens.** Anthropic's engineering team reported that in its data [agents use about 4 times more tokens than chat, and multi-agent systems about 15 times more](https://www.anthropic.com/engineering/multi-agent-research-system).
- **How to avoid it.** Set iteration caps, loop guards and a monthly budget before you scale. Use cheaper models for routine jobs.
- **How I help.** I set caps and routing so spend is predictable. Delivery speed is bounded mainly by the token budget you are willing to spend. See the [guardrails guide](/guides/guardrails/).

### 3.4 No tests, so "green" means nothing

- **What it looks like.** The agent says it works, but nothing automated confirms it.
- **Why it happens.** Small codebases often have few tests. DORA's 2025 report says that without control systems such as [strong automated testing, mature version control and fast feedback loops](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), more change means more instability.
- **How to avoid it.** Add tests around the areas agents will touch first. Anthropic notes that [code is verifiable through automated tests](https://www.anthropic.com/engineering/building-effective-agents).
- **How I help.** I write acceptance checks first, then agents work against them. On the trading platform, a plan step is ticked only when a failing run and a passing run are both on record.

## 4. Pitfalls for both

### 4.1 No acceptance criteria

- **What it looks like.** The request is a sentence, and no one can say when the agent is done.
- **Why it happens.** Agents sound confident, so a vague request feels enough.
- **How to avoid it.** Write pass or fail criteria first. Anthropic describes agents getting [ground truth from the environment at each step](https://www.anthropic.com/engineering/building-effective-agents) and using stopping conditions.
- **How I help.** Every job I run starts from written criteria that a separate checker can test. On the trading platform, requirements are short documents with binary acceptance criteria, turned into dated, checkbox-tracked plans.

### 4.2 One giant agent doing everything

- **What it looks like.** One long conversation plans, codes, tests and reviews.
- **Why it happens.** It is the simplest setup. In my own setup in November 2026, one agent did everything. By December I used specialist profiles, each a separate set of settings and tools for one role.
- **How to avoid it.** Give each role its own profile, model and limits.
- **How I help.** I set up the role split and route jobs to fitting models. On the trading platform the roles have hard boundaries: a read-only scout returns exact code facts, an analyst writes requirements, an architect owns design, an engineer implements approved plans and an independent verifier checks the result.

### 4.3 Chasing every new model

- **What it looks like.** The team switches models at every announcement, and results move unpredictably.
- **How to avoid it.** Test a candidate against your own acceptance checks before switching.
- **How I help.** I run the evaluation so changes are measured.

### 4.4 Letting the agent write the tests after the code

- **What it looks like.** The agent writes the change, then writes tests that pass, and "green" is reported as proof.
- **Why it happens.** In my experience, tests written after the code tend to describe what the code does, not what it should do. Test-driven development reverses the order: [write a test, then code until it passes](https://martinfowler.com/bliki/TestDrivenDevelopment.html), as Martin Fowler summarizes Kent Beck's technique.
- **How to avoid it.** Turn acceptance criteria into tests first, and confirm each fails before implementation starts. A test that was never seen failing proves nothing.
- **How I help.** On the trading platform, almost every implementation plan pairs each change with a test written first and shown failing before the code exists. The plan records the failing run and the passing run. The same pattern tests the policy checkers themselves: run the checker on a scratch fixture, watch it fail, then fix it. Where a wrong fill costs money, this is not optional. I build that step into your pipeline.

### 4.5 Docs and instructions treated as harmless

- **What it looks like.** A change to a documentation file or an agent instruction file skips the test gates because it is "only text".
- **Why it happens.** For agents, instruction files steer behaviour, so they act like code.
- **How to avoid it.** Decide with a script, not by judgment, whether a change is documentation-only.
- **How I help.** On the trading platform, one classifier script makes that call for every pull request, in CI and in agents. It treats agent-instruction files and generated diagrams as code.

### 4.6 Two green changes, one broken release

- **What it looks like.** Two pull requests each pass their tests, and the combined result fails.
- **Why it happens.** Each change is tested against the base it started from, not against the other.
- **How to avoid it.** Add a build of the real merged base to the per-change checks.
- **How I help.** On the trading platform, a separate build tests the actual merged staging base, because two individually green pull requests can still break together.

### 4.7 Too much in flight

- **What it looks like.** Many half-finished efforts, and agents resuming stale plans or starting competing ones.
- **Why it happens.** Agents make starting cheap, so work multiplies faster than review capacity.
- **How to avoid it.** Cap active work, park the rest with a written condition for resuming it, and audit plans for steps ticked without proof.
- **How I help.** On the trading platform, one dashboard allows at most two feature efforts at a time, and everything else is parked with an explicit gate. A periodic closeout audit archives stale plans with a written reason. New agents read the dashboard first.

## 5. The ecosystem changes month to month

Models, tools and defaults change faster than most teams can review them.

In my own setup, the orchestrator (the main agent that coordinates the work) ran on four different models in under a month: Gemini 4 Carbon, GPT-6.2 Sol, Gemini 4 Neon and Claude Opus 5.5. I lowered the turn cap (the maximum number of model turns per task) from 150 to 60 on December 7, and it has stayed there since. I also enabled a loop hard stop, which blocks a tool call after it fails the same way too many times. I expect to keep tuning these settings.

That is where JB Research Solutions helps. I follow the changes, test them against your acceptance checks, and report which matter. The workflow is customizable and not tied to my models or providers.

## 6. How I help

- Review your process and data rules, and set limits and owner gates before agents run.
- Build the pipeline, tests first, and keep it current as models change.

[Plan your pipeline](/#contact)
