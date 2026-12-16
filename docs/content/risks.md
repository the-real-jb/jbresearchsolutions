**Source notes: See `docs/research/risks-sources.md` for citations and evidence.**

# Risks of adopting agentic development, and how to manage them

See which risks you can anticipate and what to put in place before you scale.

## 1. What this page covers

When you adopt artificial intelligence (AI) coding agents, look for risks in the workflow around them, not just in the agents themselves. You can identify and manage these risks before you roll agents out.

An agent is an AI model that chooses its own next steps and uses tools, such as a code editor or a test runner, to finish a task. The 2025 report from DORA (DevOps Research and Assessment, a research program) found that AI ["amplifies what's already there"](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report): strong teams get better, and struggling teams see their problems intensify. For each risk, I explain how to spot it, why it happens, what you can do to reduce it, and where I can help. "In my own setup" and "in my experience" mark my own observations, not industry statistics. Where I show a safeguard in practice, the example comes from a private full-stack trading platform I built with this workflow. It is a complicated system in which a wrong fill or a stale quote costs real money.

## 2. Risks for enterprises

For enterprises, focus on control and governance: define how agents fit into existing roles, systems and rules.

### 2.1 Sensitive data can leave without review

- **The risk.** An agent can expose company data or credentials before anyone reviews what it shares.
- **How it shows up.** Developers paste code, customer records or keys into prompts, or an agent commits a secret.
- **Why it happens.** Agents read whatever is in their working folder and send it to a model provider. The OWASP (Open Worldwide Application Security Project) list for AI applications names [sensitive information disclosure](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/) as a risk class that includes security credentials and confidential business data.
- **How to reduce it.** Decide which data may go to which provider before rollout. Limit what the agent can read, and scan commits for secrets. OWASP recommends least privilege and restricting data sources.
- **How I help.** I map which provider each job may use, including self-hosted options, and set data rules first. On a private full-stack trading platform, one policy script applies the same secret-scan and publishing rules in git (version control) hooks, in CI (continuous integration, the automatic test run on every change) and in agents. Contracts and nondisclosure agreements (NDAs) are available where needed.

### 2.2 Excess permissions allow unintended actions

- **The risk.** An agent can take actions in production that nobody approved.
- **How it shows up.** An agent can deploy, delete data, change secrets or place orders because it runs under a developer's account.
- **Why it happens.** It is the fastest way to get a demo working. OWASP calls the result [Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) and traces it to excessive functionality, permissions or autonomy.
- **How to reduce it.** Give each agent only the tools and credentials its job needs. Keep merge, deploy and secrets changes with a named person. Put anything that spends money behind a switch that is off by default.
- **How I help.** On the trading platform, anything that can spend money or place orders ships behind an operator-enabled flag that is off by default. Even a simulated paper order needs an explicit opt-in, and live trading is strictly opt-in. The [guardrails guide](/guides/guardrails/) shows the pattern.

### 2.3 Self-review leaves changes unchecked

- **The risk.** An agent can report its own work as ready without an independent check.
- **How it shows up.** The same agent writes the change, reviews it and reports success.
- **Why it happens.** It is one conversation, so review looks free. But the Stack Overflow 2025 Developer Survey found [46% of developers actively distrust the accuracy of AI tools](https://survey.stackoverflow.co/2025/ai) and only 33% trust it, with experienced developers the most cautious.
- **How to reduce it.** Make review a separate job for a different agent, ideally a different model family, plus automated checks. A person approves release.
- **How I help.** On the trading platform, the agents that test the code are declared read-only. They report findings and never fix the code themselves, and a verifier must show evidence. I build the same split for you.

### 2.4 A successful pilot can stall

- **The risk.** A pilot can work technically and still fail to get approval to roll out.
- **How it shows up.** In my experience, a pilot succeeds and then stalls in security review or procurement.
- **Why it happens.** Nobody wrote down what agents may do before the pilot.
- **How to reduce it.** Start from a risk framework. The US National Institute of Standards and Technology (NIST) published its voluntary [AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) in early 2023 for exactly this. Write down roles and approval points from day one.
- **How I help.** I produce the plain-English rules and receipts a reviewer asks for. On the trading platform, every change carries a risk label from low to critical, and the label sets how strict review is.

### 2.5 Unused tools add cost to every turn

- **The risk.** Tools and skills attached by default can make sessions slower and use more tokens.
- **How it shows up.** Every session starts with dozens of tools and skills attached, so it runs slowly and uses more tokens (the units of text a model reads or writes and providers bill for).
- **Why it happens.** Each addition is cheap. Hermes Agent's documentation notes that tool definitions [can consume a substantial fraction of the context window on every turn](https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search), even when only a few are relevant.
- **How to reduce it.** Attach only what a role needs and load the rest on demand.
- **How I help.** In my own setup in August 2026, setting aside about 1,350 unused skills cut the skill index in the system prompt from about 81,000 to about 1,800 tokens. I audit your stack the same way.

### 2.6 Dependence on one provider can stop delivery

- **The risk.** A change or outage at your only provider can bring delivery to a halt.
- **How it shows up.** An outage, price change or model retirement stops delivery.
- **Why it happens.** The workflow depends on one provider's model with no fallback set up.
- **How to reduce it.** Keep the workflow separate from the model. Hermes Agent supports [ordered fallback providers](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers) (backup services the agent tries in order when its first choice fails).
- **How I help.** My workflow is not tied to my models or providers. On the trading platform, agent and skill definitions live in one canonical place, and a tested sync script projects them into each coding tool the team uses. See the [model routing guide](/guides/model-routing/).

## 3. Risks for small businesses

For small businesses without a platform team, focus on who approves work and how much it can cost.

### 3.1 Tool licences may not improve delivery

- **The risk.** You can pay for AI licences and see no improvement in delivery speed.
- **How it shows up.** Everyone gets an AI tool licence, and delivery speed does not change.
- **Why it happens.** Licences are easy to buy. DORA's 2025 finding is that the largest returns come [from the quality of internal platforms, the clarity of workflows and the alignment of teams](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), not from the tools alone.
- **How to reduce it.** Define the steps from request to release, then decide where an agent takes a job.
- **How I help.** I map your process and automate the steps that pay back first.

### 3.2 Unclear approval can delay or bypass review

- **The risk.** Work can go live unreviewed or wait for one person to review everything.
- **How it shows up.** Agent output goes live unreviewed, or the owner reviews everything and becomes the bottleneck.
- **Why it happens.** Small teams have no reviewer role.
- **How to reduce it.** Name one person who approves merge and release. Let automated checks and a second agent handle the rest.
- **How I help.** I set up owner gates for merge, deploy, secrets and scope, with a plain-language receipt for each. On the trading platform, only reviewed pull requests (proposed changes to the code) move changes from the staging branch, where changes are combined for testing, to production. That happens after a full regression run (a rerun of the full test suite to check that existing behavior still works).

### 3.3 Model costs can exceed the budget

- **The risk.** Running agents can cost more than you planned to spend.
- **How it shows up.** The monthly model bill is several times what you estimated.
- **Why it happens.** Anthropic's engineering team reported that in its data [agents use about 4 times more tokens than chat, and multi-agent systems about 15 times more](https://www.anthropic.com/engineering/multi-agent-research-system).
- **How to reduce it.** Set iteration caps, loop guards and a monthly budget before you scale. Use cheaper models for routine jobs.
- **How I help.** I set caps and routing so spend is predictable. Delivery speed is bounded mainly by the token budget you are willing to spend. See the [guardrails guide](/guides/guardrails/).

### 3.4 Untested changes can give false confidence

- **The risk.** An agent can report success without automated evidence that its change works.
- **How it shows up.** The agent says it works, but nothing automated confirms it.
- **Why it happens.** Small codebases often have few tests. DORA's 2025 report says that without control systems such as [strong automated testing, mature version control and fast feedback loops](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), more change means more instability.
- **How to reduce it.** Add tests around the areas agents will touch first. Anthropic notes that [code is verifiable through automated tests](https://www.anthropic.com/engineering/building-effective-agents).
- **How I help.** I write acceptance checks first, then agents work against them. On the trading platform, a plan step is ticked only when a failing run and a passing run are both on record.

## 4. Risks for both

Teams of any size can manage these risks by making success criteria, tests and limits explicit.

### 4.1 Vague requests make success hard to verify

- **The risk.** Without pass or fail criteria, no one can verify when the job is done.
- **How it shows up.** The request is a sentence, and no one can say when the agent is done.
- **Why it happens.** Agents sound confident, so a vague request feels enough.
- **How to reduce it.** Write pass or fail criteria first. Anthropic describes agents getting [ground truth from the environment at each step](https://www.anthropic.com/engineering/building-effective-agents) and using stopping conditions.
- **How I help.** Every job I run starts from written criteria that a separate checker can test. On the trading platform, requirements are short documents with binary acceptance criteria, turned into dated, checkbox-tracked plans.

### 4.2 One agent can end up checking its own work

- **The risk.** When one agent does every job, it also reviews the work it wrote.
- **How it shows up.** One long conversation plans, codes, tests and reviews.
- **Why it happens.** It is the simplest setup. In my own setup in November 2026, one agent did everything. By December I used specialist profiles, each a separate set of settings and tools for one role.
- **How to reduce it.** Give each role its own profile, model and limits.
- **How I help.** I set up the role split and route jobs to fitting models. On the trading platform the roles have hard boundaries: a read-only scout returns exact code facts, an analyst writes requirements, an architect owns design, an engineer implements approved plans and an independent verifier checks the result.

### 4.3 Untested model switches can change results

- **The risk.** Replacing a model without testing it can make your results less predictable.
- **How it shows up.** The team switches models at every announcement, and results move unpredictably.
- **Why it happens.** In my experience, teams switch before checking the new model against their own acceptance criteria.
- **How to reduce it.** Test a candidate against your own acceptance checks before switching.
- **How I help.** I run the evaluation so changes are measured.

### 4.4 Tests written after the code can miss the requirement

- **The risk.** Tests written after implementation can pass without checking what the change was supposed to do.
- **How it shows up.** The agent writes the change, then writes tests that pass, and "green" is reported as proof.
- **Why it happens.** In my experience, tests written after the code tend to describe what the code does, not what it should do. Test-driven development reverses the order: [write a test, then code until it passes](https://martinfowler.com/bliki/TestDrivenDevelopment.html), as Martin Fowler summarizes Kent Beck's technique.
- **How to reduce it.** Turn acceptance criteria into tests first, and confirm each fails before implementation starts. A test that was never seen failing proves nothing.
- **How I help.** On the trading platform, almost every implementation plan pairs each change with a test written first and shown failing before the code exists. The plan records the failing run and the passing run. The same pattern tests the policy checkers themselves: run the checker on a scratch fixture, watch it fail, then fix it. Where a wrong fill costs money, this is not optional. I build that step into your pipeline.

### 4.5 Instruction changes can bypass checks

- **The risk.** A change that steers agent behaviour can skip the checks applied to code.
- **How it shows up.** A change to a documentation file or an agent instruction file skips the test gates because it is "only text".
- **Why it happens.** For agents, instruction files steer behaviour, so they act like code.
- **How to reduce it.** Decide with a script, not by judgment, whether a change is documentation-only.
- **How I help.** On the trading platform, one classifier script makes that call for every pull request, in CI and in agents. It treats agent-instruction files and generated diagrams as code.

### 4.6 Changes that pass alone can fail together

- **The risk.** Two changes can pass their own checks and still break the release when combined.
- **How it shows up.** Two pull requests each pass their tests, and the combined result fails.
- **Why it happens.** Each change is tested against the base it started from, not against the other.
- **How to reduce it.** Add a build of the real merged base to the per-change checks.
- **How I help.** On the trading platform, a separate build tests the actual merged staging base, because two individually green pull requests can still break together.

### 4.7 Too much work can outpace review

- **The risk.** Starting more work than you can review can leave plans stale or competing.
- **How it shows up.** Many half-finished efforts, and agents resuming stale plans or starting competing ones.
- **Why it happens.** Agents make starting cheap, so work multiplies faster than review capacity.
- **How to reduce it.** Cap active work, park the rest with a written condition for resuming it, and audit plans for steps ticked without proof.
- **How I help.** On the trading platform, one dashboard allows at most two feature efforts at a time, and everything else is parked with an explicit gate. A periodic closeout audit archives stale plans with a written reason. New agents read the dashboard first.

## 5. The ecosystem changes month to month

Models, tools and defaults change faster than most teams can review them.

In my own setup, the orchestrator (the main agent that coordinates the work) ran on four different models in under a month: Gemini 4 Carbon, GPT-6.2 Sol, Gemini 4 Neon and Claude Opus 5.5. I lowered the turn cap (the maximum number of model turns per task) from 150 to 60 on December 7, and it has stayed there since. I also enabled a loop hard stop, which blocks a tool call after it fails the same way too many times. I expect to keep tuning these settings.

That is where JB Research Solutions helps. I follow the changes, test them against your acceptance checks, and report which matter. The workflow is customizable and not tied to my models or providers.

## 6. How I help

I review your process and build a tested workflow that can change with your tools.

- Review your process and data rules, and set limits and owner gates before agents run.
- Build the pipeline, tests first, and keep it current as models change.

[Plan your pipeline](/#contact) · [All guides](/guides/) · [Home](/)
