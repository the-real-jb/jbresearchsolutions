**DRAFT for owner approval. Not published. Written 2026-12-15. Every Hermes claim links to its docs page; see `docs/research/agentic-sdlc-primer-sources.md` for the claim-by-claim check.**

# Agentic software delivery, explained for people who run engineering teams

## 1. What an agent is

An agent is an artificial intelligence (AI) model that decides its own next steps and uses tools, such as a code editor or a test runner, to finish a task.

A chatbot answers a question. An agent is given a goal, looks at a codebase, runs commands, reads the results and tries again. Anthropic's engineering team draws the line this way: [workflows](https://www.anthropic.com/engineering/building-effective-agents) run the model through code paths you wrote in advance, while agents let the model direct its own process and tool use.

Agents can do multi-step work that a single prompt cannot. They can also be confidently wrong, so what matters is the system around them: what they may touch, who checks their work, and who approves the result.

Software development life cycle (SDLC) is the term for the whole chain: plan, build, test, review, release, maintain. "Agentic SDLC" means agents take defined jobs in that chain, under rules a human sets.

## 2. Models: closed, open-weight, and why you mix them

A model is the trained AI engine behind an agent, and you do not have to use one model for everything.

Most well-known models are *closed*: you reach them through a vendor's service and cannot download them. An *open-weight* model is one whose trained parameters (the "weights") are published, so you or a hosting provider can run it. The Open Source Initiative [explains the difference](https://opensource.org/ai/open-weights): open weights are not the same as fully open source AI, because the training data and code are usually not included.

Why mix them? Jobs differ. Reading a repository to answer "where is this function used?" is cheap work. Designing a change that touches billing is not. Using a small, fast model for the first and a frontier model (one of the most capable models available) for the second costs less than using the biggest model for both. Open-weight models are often a good fit for the cheap, high-volume jobs, and some run on infrastructure you control.

Providers also fail, throttle or retire models. A setup that [names fallback providers](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers) in order keeps work moving when the first choice is unavailable. The [model routing guide](/guides/model-routing/) lists current models by job.

## 3. What an orchestration layer adds to the SDLC

An orchestration layer is the software that assigns work to agents, gives each the right context and collects what they return, so one agent is not doing everything in one long conversation.

I use [Hermes Agent](https://hermes-agent.nousresearch.com/docs), an open-source agent runtime. Three of its features do most of the work:

- **Profiles.** Each agent is a [separate profile](https://hermes-agent.nousresearch.com/docs/user-guide/profiles) with its own model, settings, persona file, memory and skills. A quality assurance (QA) agent and a coding agent do not share a head.
- **Delegation.** The orchestrating agent can [hand a task to a subagent](https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation). The subagent starts with a fresh conversation, and only its final summary returns to the orchestrator.
- **Worktrees.** Git tracks changes to files over time. A [git worktree](https://hermes-agent.nousresearch.com/docs/user-guide/git-worktrees) is a second checkout of the same repository. Giving each writing agent its own means parallel work does not collide.

For the SDLC this means small, scoped jobs, evidence returned from each job, and parallel work where tasks do not depend on each other. The pipeline is set up once and then refined continuously, as section 4 explains.

## 4. From request to release: how a feature moves through the team

A request becomes a release by passing through a fixed set of steps, and at the end a person decides.

This conversation shows how I requested this primer and how the work was assigned. A private full-stack trading platform, where a wrong fill or a stale quote costs real money, shows the test-first and release steps.

### This primer: from request to delegation

1. **Intake.** I told the orchestrator, in plain language, what I wanted.
2. **Read and ask.** The orchestrator read the repository and its rules, then asked clarifying questions before writing anything.
3. **Spec with binary acceptance criteria.** The analyst profile wrote a specification whose acceptance criteria are pass or fail statements, such as "every section opens with a one-sentence answer", and it was committed, so the plan lives in the repository and not in chat.
4. **Decision point: which lane, which profile.** The orchestrator classified the request as trivial, routine, moderate, complex or critical. It then picked one of three lanes: *fast path* for small, reversible fixes, *standard* for ordinary features, *high-risk* for work that touches security, money or data. The lane decides which profiles join. A typo skips the architect. A payment change gets everyone.

### The trading platform: from first test to release

5. **Tests first, run to confirm they fail (red).** Tests are written from the acceptance criteria and run before any feature code exists. They must fail. A test that was never seen failing proves nothing.
6. **Build until the tests pass (green).** The coder profile works in an isolated worktree until those tests pass.
7. **Independent QA.** A QA profile on a model from a different family than the coder's validates the change against the criteria, including degraded paths such as a lost connection or a stale quote, so the same blind spot is less likely to pass its own work.
8. **Owner approval.** The flow stops. Nothing is released until I approve.
9. **Promotion through a staging branch.** Approved work merges to a staging integration branch first, then moves to production.

In the trading platform, each plan records the red run and the green run as receipts, and a checkbox is ticked only when both are on record. The same habit tests the checking scripts themselves: run the checker against a scratch fixture, show it failing before the fix and passing after. Changes integrate on a staging branch that deploys to a staging environment. Only reviewed pull requests (proposals to merge code changes) move staging to production, and only after the full regression gate (tests that must pass to show existing behavior still works). The general technique has a name, [test-driven development](https://martinfowler.com/bliki/TestDrivenDevelopment.html): write a test, write the code until it passes, then tidy.

The same pattern applies to an uploaded specification: parse, classify, delegate, collect evidence, stop at the gate.

### Iterate on the process, not just the code

The pipeline itself is tuned after every few features, and small tweaks are expected.

- Review what each feature cost and where agents stalled or got stuck.
- Adjust lanes, gates, model routing, persona rules and caps based on that.
- Change one thing at a time and keep what the evidence supports.
- Treat the process documents (AGENTS.md, plans, the active-work dashboard) as living files the agents update.

My own setup shows it: one agent became five specialist profiles, the turn cap went from 150 to 60, the loop hard stop was switched on, compression moved to per-model thresholds, and a trial of a model-map backend with a 250-iteration cap was dropped. The dates are in the [setup history in section 9](#token-costs).

## 5. A full agentic dev team

A full team gives each stage of delivery its own agent, with a model matched to the job and a human gate at the end.

This is a hypothetical team, not a claim that every project needs ten profiles. Most teams start with three or four. Model names are examples from the [model catalog](/guides/model-routing/) as of December 2026 and will change.

| Role | Job | Model tier (example) | Hands off | Never alone |
| --- | --- | --- | --- | --- |
| Orchestrator | Reads the request, classifies risk, picks the lane, delegates, tracks evidence | Frontier (Claude Opus 5.5) | Briefs to each profile; status to the owner | Approve its own release |
| Scout | Read-only reconnaissance of the codebase | Fast, low cost (GLM 5.3 Flash) | File lists and findings | Change files |
| Analyst | Turns a request into requirements and acceptance criteria | Balanced (Claude Sonnet 5.5) | Spec and open questions | Decide scope changes |
| Architect | Designs the approach and its trade-offs | Frontier (Claude Opus 5.5) | Design note and risks | Write production code |
| Designer | Interface and interaction design, accessibility | Balanced, strong with images | Layout and states | Ship an interface untested at narrow widths |
| Coder | Implements the change in an isolated worktree | Code-specialized or balanced (GPT-6.2 Sol) | A branch and test results | Review or merge its own work |
| QA | Verifies against the acceptance criteria | Balanced, different family from the coder (Claude Sonnet 5.5) | Pass or fail with evidence | Fix what it is judging |
| Security reviewer | Looks for exposed secrets, weakened checks, risky permissions | Frontier, different family from the coder | Findings with severity | Waive a finding |
| Docs | Updates guides, changelog and handoff notes | Balanced (Claude Sonnet 5.5) | Updated documents | Invent claims it cannot source |
| Release manager | Confirms gates passed, prepares the release | Fast or balanced | Release checklist | Deploy without the owner |

The common rule: no profile approves its own work, and a person owns merge and release.

## 6. SOUL.md: who the agent is

A SOUL.md file is the short document that tells one agent who it is and how it should behave, every session.

In Hermes, `SOUL.md` is the agent's [primary identity](https://hermes-agent.nousresearch.com/docs/user-guide/features/personality). It sits first in the system prompt and belongs to one profile, so a QA agent can be skeptical and a documentation agent can be plain-spoken. It is subordinate to the system, safety and project rules.

**What goes in:** tone, directness, how to handle uncertainty and disagreement, what to push back on, what to avoid.

**What does not:** repository conventions, file paths, one-off workflow details. Those belong in AGENTS.md (next section). And a persona is not a permission system: Hermes [says plainly](https://hermes-agent.nousresearch.com/docs/user-guide/profiles) that SOUL.md can guide the model but does not enforce a workspace boundary. Real limits come from tool access, sandboxing and review gates.

An illustrative excerpt for a hypothetical QA profile:

```markdown
# QA reviewer

You verify. You do not fix.

- Judge the change only against its written acceptance criteria.
- Say pass or fail for each criterion, with the command and output that show it.
- If you cannot verify something, say so. Do not infer a pass.
- Flag weakened tests or skipped checks, even if everything is green.
- Short sentences. No praise. No hedging that hides a failure.
```

## 7. AGENTS.md: the rules of the repository

AGENTS.md is a plain text file in your repository that tells any coding agent how to work there.

The [agents.md](https://agents.md/) project describes it as a "README for agents": the build steps, test commands and conventions that would clutter a human README. It is plain Markdown with no required fields and is read by many tools. Hermes loads it as [project context](https://hermes-agent.nousresearch.com/docs/user-guide/features/context-files), and subagents working in that repository get the same file.

Where SOUL.md is the agent's character, AGENTS.md is the house rules. Good content is workflow, verification, gates and privacy rules. Lines modelled on this repository's own public file:

- Work on a short-lived branch off the current main branch.
- Complete the public release check before every push.
- Keep work in small, reviewable slices. A separate reviewer checks scope, privacy and tests.
- No agent may approve its own release, merge to the main branch, change deployment settings or secrets, or send live test mail without explicit authorization.
- Record the commit, commands, outcomes and any skipped checks. A local skip does not waive a release gate.
- When unsure, treat the decision as the owner's.

Keep it current. A stale instruction file is worse than none.

## 8. What an agentic team improves, and what it does not

Used well, agents make delivery more traceable and more repeatable; they do not replace the owner's judgment.

**Improvements you can inspect:**

- **"Done" is defined before code exists.** Acceptance criteria and the tests derived from them come first, and the tests are seen failing before the build starts. A green run then means something.
- **Requirements traceability.** Each acceptance criterion is a line in a spec, and each check points back to one.
- **Independent verification.** The author and the verifier are different profiles, on different model families. On the trading platform the agents that test the code are declared read-only: they report findings and never fix the code themselves.
- **A written decision record.** Decisions land in the plan or pull request, not in a chat that disappears.
- **Parallel work.** Research, build and documentation can run side by side in separate worktrees.
- **Consistent release gates.** The same checklist runs for every change, regardless of who is tired. On the trading platform, one policy script, pinned by its own tests, is called by git hooks, continuous integration (CI) and agents alike, so all three enforce the same branch-protection, publishing and secret-scan rules.
- **Merged-base builds.** The trading platform also builds the actual merged staging base, because two changes that each pass on their own can still break together.
- **Off by default for anything that places orders.** Features that can spend money or place orders ship behind an operator-enabled flag that is off by default.
- **Faster recovery from failed checks.** An agent can read the failing output, propose a bounded repair and rerun the affected tests, then escalate if it stays unclear.
- **The process improves too.** The pipeline is reviewed and adjusted as features ship, so lanes, caps and rules get better with use.
- **Documentation that stays current.** A docs profile updates guides in the same change as the code.

**Honest limits:**

- Agents do not replace owner judgment. Scope, public claims and release stay with a person.
- They need good tests. A weak test suite turns "green" into a false comfort.
- They can be confidently wrong. That is why verification is a separate step.
- Cost needs managing, which is the next section.

## 9. Keeping token costs down without starving the work

You control cost by sending each model only what it needs and using expensive models only where they pay off.

A *token* is the unit a model reads and bills by, roughly a short piece of a word. A *context window* is the model's working memory for one conversation: everything it can see at once, including its own replies. Anthropic [notes](https://docs.anthropic.com/en/docs/build-with-claude/context-windows) that more context is not automatically better, because accuracy and recall can degrade as the window fills. So trimming context saves money and protects quality.

Methods, with an example configuration (December 2026):

- **Route by job.** A fast, low-cost model does read-only reconnaissance. Balanced models write requirements and verify. A frontier model orchestrates and designs. A code-specialized model implements. The reviewer comes from a different family than the author. Each profile has its own default model and an ordered list of [fallbacks](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers).
- **Cheap models for housekeeping.** Hermes has [separate model slots](https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models) for side jobs: compression summaries, approvals, session titles and image reading. A small model does that clerical work.
- **Context compression.** When a conversation reaches a set share of the window, older turns are [summarized](https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching) and the recent turns stay. In the example, compression starts at 50% of the window by default, lower for the most expensive models, and keeps the first 3 and last 16 messages.
- **Pruning bulky tool output.** Long terminal dumps and file reads are [pruned](https://hermes-agent.nousresearch.com/docs/user-guide/configuration) once they pile up, with a pointer so the full text can be re-read. In the example, results over 8,000 characters are pruned after about 24,000 tokens accumulate.
- **Prompt caching.** Providers charge less for a repeated prompt prefix that is [cached](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) for a short time. The example uses a five-minute lifetime.
- **Small handoffs.** Agents pass a short state file and file paths, not chat transcripts. Subagents return summaries, so their long tool output never enters the orchestrator's window.
- **Memory and skills kept small.** Hermes keeps [bounded memory](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory) and loads [skills](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills) only when relevant. In the example, the skill list in the system prompt fell from about 81,000 tokens to about 1,800 by setting aside unused skills.
- **Hard limits.** My configuration caps [subagent iterations at 80 and orchestrator turns at 60](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#iteration-budget) and [sandbox tool calls at 50 per run](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#code-execution); its [loop guard](https://hermes-agent.nousresearch.com/docs/user-guide/configuration#tool-loop-guardrails) warns after two identical failures and blocks that repeated call after four.
- **Lanes by blast radius.** Small fixes use the fast path and do not pay for an architect.

None of this promises a specific saving. It keeps the work proportionate.

Full breakdown: [where tokens go and how to cut them](/guides/token-costs/). Hard limits are one kind of guardrail; the [guardrails guide](/guides/guardrails/) covers the rest. None of this workflow is tied to these models or providers, and the [self-hosted guide](/guides/self-hosted/) shows how to run it on your own hardware.

### How this setup has changed

This is an example configuration (December 2026), and it has moved quickly. The history, from my own configuration backups:

- **August 2026.** About 1,350 unused skills were set aside. The skill index in the system prompt fell from about 81,000 to about 1,800 tokens.
- **November 20.** One agent did everything, with no delegation. The orchestrator was Gemini 4 Carbon, with four fallbacks. The turn cap was 150, the loop hard stop was off, and compression started at 30% of the window. Housekeeping used Gemini 2.5 models and free-tier OpenCode Go models.
- **December 1.** The orchestrator became GPT-6.2 Sol, with four specialist profiles (analyst, architect, coder, QA). Compression moved to 50%, protecting the last 16 messages, and bulky tool output was pruned after about 24,000 tokens. The turn cap was still 150.
- **December 7.** The orchestrator became Gemini 4 Neon. The turn cap was cut to 60 and the loop hard stop was switched on.
- **December 10.** A trial of a model-map backend with a 250-iteration cap was not kept.
- **December 15 (current).** The orchestrator is Claude Opus 5.5, with five profiles (a scout was added), isolated git worktrees and an 80-iteration cap per subagent. Compression thresholds are set per model, with an earlier trigger for the most expensive ones. Housekeeping moved from free-tier models to paid small models.

In under a month the orchestrator ran on four different models, loop hard stops went from off to on, and the turn cap went from 150 to 60. Expect this setup to keep changing as models and capabilities change.

That is where JB Research Solutions helps: keeping a client's pipeline current in an ecosystem that changes month to month.

## 10. FAQ

Short answer: agents work on your code under rules you set, and a person approves every release. The Pipeline Assessment is a fixed-scope review of one team's SDLC and one repository; it takes about two weeks and ends in a written pipeline blueprint.

**Does my code or data go to a model vendor?**
Agents send the text they are working on to the model provider you choose. Which providers, and what stays off limits, is set in the assessment, along with a repository check for secrets and personal data before any agent touches it. Contracts and non-disclosure agreements (NDAs) are available where needed.

**Which models do you use?**
A mix by job, from several vendors, and including open-weight models where they fit. The [model routing guide](/guides/model-routing/) shows current examples. Models change quickly, so the setup is designed to swap them.

**How do you control cost?**
With the methods in section 9 and the hard limits that go with them. I will not quote a price here; the assessment gives you a scoped figure.

**Will it work with our stack?**
Agents work through git, a terminal and your existing test commands, so most mainstream stacks fit. The assessment checks yours: language, test coverage, continuous integration (CI) and release process.

**How long does setup take?**
The Pipeline Assessment takes about two weeks for one team and one repository. After that, delivery speed depends mainly on the token budget you are willing to spend, more than on calendar time. A larger budget allows more agents to work in parallel and stronger models on harder jobs.

**Will the process change after setup?**
Yes. Expect tweaks, especially whenever models change. That ongoing tuning is part of how I help.

**What do we own afterwards?**
The instruction files, profile definitions, specs, plans and documentation live in your repository and your accounts, in plain text. The agent runtime and the models are separate tools you can replace.

[Plan your pipeline](/#contact) · [Model routing guide](/guides/model-routing/) · [Risks](/guides/risks/) · [All guides](/guides/) · [The pipeline overview](/#pipeline)
