**DRAFT for owner approval. Not published. Written 2026-12-15. Every non-owner claim is recorded in `docs/research/guardrails-sources.md`.**

# Gates that stop runaway agents

## 1. What a runaway is and why gates matter

A runaway agent is one that keeps acting after it should have stopped, and a gate is a rule outside the model that forces the stop.

An agent is an AI model that picks its own next steps and uses tools to finish a task. Anthropic's engineering team warns that [the autonomous nature of agents means higher costs and the potential for compounding errors](https://www.anthropic.com/engineering/building-effective-agents), and notes it is common to include stopping conditions such as a maximum number of iterations. OWASP (Open Worldwide Application Security Project) names the underlying risk [Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/): damaging actions caused by excessive functionality, permissions or autonomy, whatever made the model misbehave.

The gates below limit all three. For each I give what it prevents, how it works, an example setting from my own setup, and how it is customized per client. The settings are examples. They are tuned to my work and I tune them to yours.

## 2. Cost and iteration caps

**Prevents:** an agent working in circles and spending tokens (the units of text a model reads and writes, which providers bill) until the budget is gone.

**How it works.** The agent runtime counts model turns and stops at a limit. In Hermes Agent, the open-source runtime I use, [`agent.max_turns` and `delegation.max_iterations`](https://hermes-agent.nousresearch.com/docs/user-guide/configuration) are unlimited by default, so a cap is a choice you make.

**My setting.** Turn cap 60 for the orchestrating agent and 80 iterations per subagent.

**Per client.** I size caps to the job type and your token budget. Delivery speed is bounded mainly by that budget, not by calendar time.

## 3. Loop guards

**Prevents:** an agent repeating the same failing action again and again.

**How it works.** The runtime watches tool calls. Hermes Agent [warns the model when it repeats an identical failing call, and stops running that call once a higher threshold is reached](https://hermes-agent.nousresearch.com/docs/user-guide/configuration).

**My setting.** Warn after 2 identical failures, hard stop after 4.

**Per client.** Thresholds are tuned to the tools in use. Polling tools legitimately repeat; build tools should not.

## 4. Tool-call limits

**Prevents:** a single script or turn making hundreds of calls to search, delegate or write.

**How it works.** Hermes Agent limits [tool calls per script run](https://hermes-agent.nousresearch.com/docs/user-guide/features/code-execution), with an error returned when the limit is hit. It also sets [per-turn ceilings on web searches and subagent spawns](https://hermes-agent.nousresearch.com/docs/user-guide/configuration).

**My setting.** 50 tool calls per script run.

**Per client.** I raise or lower the limit for batch jobs such as migrations, and keep it low for exploratory work.

## 5. Approval prompts and unattended-mode blocks

**Prevents:** a destructive command, or a merge or publish, running with nobody watching.

**How it works.** Hermes Agent checks commands against a list of dangerous patterns and asks a person to approve ([approval modes](https://hermes-agent.nousresearch.com/docs/user-guide/security)). For turns that Hermes starts by itself, such as scheduled jobs, it can refuse those commands outright. It also refuses remote repository writes in such turns, including `gh pr merge`, release creation and pushes to the main branch. A fixed hardline list of catastrophic commands is blocked in every mode.

**My setting.** Unattended turns block dangerous commands and GitHub writes.

**Per client.** I add your own deny patterns, for example force pushes or production database commands.

## 6. Isolated worktrees

**Prevents:** parallel agents overwriting each other's files, or half-finished work landing in the main branch.

**How it works.** A git worktree is a second checkout of the same repository. [Giving each agent its own](https://hermes-agent.nousresearch.com/docs/user-guide/git-worktrees) keeps changes separate, so each can be reviewed alone.

**My setting.** Each writing agent works in its own worktree and branch.

**Per client.** I match the branch naming and promotion rules to your repository and CI (the automatic test run on every change).

## 7. Least-privilege tools and credentials

**Prevents:** an agent with a wrong idea having the power to act on it everywhere.

**How it works.** OWASP's guidance is to [minimize extensions, their functionality and their permissions](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). In Hermes Agent each agent is a [separate profile](https://hermes-agent.nousresearch.com/docs/user-guide/profiles) with its own settings, memory and skills, so a reviewer profile need not hold what a coder profile holds.

**My setting.** Five profiles: analyst, architect, coder, QA and scout, each with its own model and tools.

**Per client.** I scope credentials to read-only where possible, and keep production secrets out of agent reach.

## 8. Tests before code (red, then green)

**Prevents:** an agent declaring "done" without evidence, and tests written to match whatever the code happens to do.

**How it works.** Test-driven development (TDD) means writing a test first, then the code that makes it pass. Martin Fowler's [summary](https://martinfowler.com/bliki/TestDrivenDevelopment.html) of the technique, developed by Kent Beck, is: write a test, write the code until it passes, then refactor. Here the acceptance criteria become tests first. Each test must fail before implementation starts (red), which proves it tests something. The coder agent then works until they pass (green). QA validates independently, and the owner releases.

**My setting.** In my private reference build, almost every implementation plan includes an explicit step to write the failing test and confirm that it fails. In my own setup this is a gate, not a preference.

**Per client.** I translate your acceptance criteria into tests first, and set which areas must follow red-then-green.

## 9. Independent QA on a different model family

**Prevents:** an agent grading its own work, and one model's blind spots passing unnoticed.

**How it works.** A separate QA agent checks the result against written acceptance criteria, ideally on a model from a different vendor than the one that wrote the code. Automated tests still run first. The Stack Overflow 2025 Developer Survey found [46% of developers actively distrust AI output accuracy](https://survey.stackoverflow.co/2025/ai), which is why I treat agent self-approval as no approval.

**My setting.** A dedicated QA profile, and no agent may approve its own release.

**Per client.** I choose the QA model to differ from the builder, within your provider and data rules.

## 10. Owner gates for merge, deploy, secrets and scope

**Prevents:** an agent shipping, changing credentials, or quietly widening the job.

**How it works.** A short list of actions that always stop for a named person. Agents decide small, reversible things inside the agreed scope and stop at the list.

**My setting.** In my own repository rules, no agent may approve its own release, merge to the main branch, change deployment secrets, or send live test mail without explicit authorization.

**Per client.** You name the owner and the list. A common list is merge, deploy, secrets, data deletion and any scope change.

## 11. Shared policy checks for CI and agents

**Prevents:** a rule that only works if every agent remembers it.

**How it works.** The same checks run locally, inside agents and in CI, so a safeguard does not depend on instructions being followed.

**My setting.** In my published case study, I found work that existed only on local branches, so CI never protected it. I added shared branch-promotion rules that hooks, agents and CI all use. See [the case study](/work/agentic-sdlc/).

**Per client.** I write the policy once from your standards, such as test requirements and secret scanning, and wire it into each place.

## 12. Escalation after three failed correction cycles

**Prevents:** an agent retrying a hard problem forever, or forcing a green result.

**How it works.** When a check fails, an agent inspects the evidence, proposes a bounded repair and reruns the affected tests. After three failed cycles, it stops and hands the evidence to a person.

**My setting.** Three correction cycles, then escalate.

**Per client.** The number and the recipient are set per team. Escalation never means bypassing a failing check.

## 13. Context compression and fallback providers

**Prevents:** a long session degrading or a provider outage halting work.

**How it works.** The runtime [compresses older conversation](https://hermes-agent.nousresearch.com/docs/user-guide/configuration) when it reaches a share of the model's context window, and can switch to [ordered fallback providers](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers) if the first fails.

**My setting.** Per-model compression thresholds, earlier for the most expensive models, and a fallback list per model.

**Per client.** Fallbacks follow your data rules, including self-hosted models.

## 14. Human-readable receipts

**Prevents:** work that cannot be audited because nobody can tell what ran.

**How it works.** Every change records the commit, the commands run, the outcomes and any skipped checks, in plain text next to the pull request.

**My setting.** The same record in every pull request, tied to the reviewed commit. A skipped local check does not waive a release gate.

**Per client.** I adapt the receipt to what your auditors or customers ask for.

## 15. How my limits changed

These are example settings, and they have moved. This is the factual history from my own configuration.

- **November 20, 2026.** Turn cap 150, loop hard stop off, one agent doing everything, compression at 30% of the window.
- **December 1.** Four specialist profiles. Turn cap still 150 and hard stop still off. Compression at 50%.
- **December 7.** Turn cap cut to 60. Loop hard stop turned on.
- **December 10.** I tried a 250-iteration cap on a faster model tier. I did not keep it.
- **December 15.** Five profiles in isolated worktrees, an 80-iteration cap per subagent, 50 tool calls per script run, and per-model compression thresholds.

I am not claiming a single cause for any of these changes. The pattern is that limits tightened as the setup moved from one agent to specialists.

## 16. How I help

- Choose which gates your work needs and set values for your token budget.
- Wire the same policy into agents, hooks and CI.
- Name the owner gates and write the receipts.
- Revisit the settings as models and runtime defaults change.

[Plan your pipeline](/#contact)
