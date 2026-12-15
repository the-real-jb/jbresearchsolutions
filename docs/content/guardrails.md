**DRAFT for owner approval. Not published. Written 2026-12-15, revised to use the reference build as evidence. Every non-owner claim is recorded in `docs/research/guardrails-sources.md`.**

# Gates that stop runaway agents

## 1. What a runaway is and why gates matter

A runaway agent is one that keeps acting after it should have stopped, and a gate is a rule outside the model that forces the stop.

An agent is an AI model that picks its own next steps and uses tools to finish a task. Anthropic's engineering team warns that [the autonomous nature of agents means higher costs and the potential for compounding errors](https://www.anthropic.com/engineering/building-effective-agents), and notes it is common to include stopping conditions such as a maximum number of iterations. OWASP (Open Worldwide Application Security Project) names the underlying risk [Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/): damaging actions caused by excessive functionality, permissions or autonomy, whatever made the model misbehave.

The gates below limit all three. For each I give what it prevents, how it works, an example setting from my own setup, and how it is customized per client. The settings are examples. They are tuned to my work and I tune them to yours. Where I show a gate in action, the example comes from a private full-stack trading platform, a complicated system in which a wrong fill or a stale quote costs real money.

## 2. Cost and iteration caps

Set a maximum number of turns so the agent cannot keep working indefinitely.

**Prevents:** an agent working in circles and spending tokens (the units of text a model reads and writes, which providers bill) until the budget is gone.

**How it works.** The agent runtime counts model turns and stops at a limit. In Hermes Agent, the open-source runtime I use, [`agent.max_turns` and `delegation.max_iterations`](https://hermes-agent.nousresearch.com/docs/user-guide/configuration) are unlimited by default, so a cap is a choice you make.

**My setting.** The orchestrating agent (the main agent that coordinates the work) has had a 60-turn cap since December 7. Each delegated agent has an 80-iteration cap.

**Per client.** I size caps to the job type and your token budget. Delivery speed is bounded mainly by that budget, not by calendar time.

## 3. Loop guards

Block a tool call when it keeps failing the same way.

**Prevents:** an agent repeating the same failing action again and again.

**How it works.** The runtime watches tool calls. Hermes Agent [warns the model when it repeats an identical failing call, and stops running that call once a higher threshold is reached](https://hermes-agent.nousresearch.com/docs/user-guide/configuration).

**My setting.** Warn after 2 identical failures, hard stop after 4.

**Per client.** Thresholds are tuned to the tools in use. Polling tools legitimately repeat; build tools should not.

## 4. Tool-call limits

Limit how many times a script or model turn can call tools.

**Prevents:** a single script or turn making hundreds of calls to search, delegate or write.

**How it works.** Hermes Agent limits [tool calls per script run](https://hermes-agent.nousresearch.com/docs/user-guide/features/code-execution), with an error returned when the limit is hit. It also sets [per-turn ceilings on web searches and subagent spawns](https://hermes-agent.nousresearch.com/docs/user-guide/configuration).

**My setting.** 50 tool calls per script run.

**Per client.** I raise or lower the limit for batch jobs such as migrations, and keep it low for exploratory work.

## 5. Approval prompts and unattended-mode blocks

Ask a person to approve dangerous commands, and block those commands outright when nobody is watching.

**Prevents:** a destructive command, or a merge or publish, running with nobody watching.

**How it works.** Hermes Agent checks commands against a list of dangerous patterns and asks a person to approve ([approval modes](https://hermes-agent.nousresearch.com/docs/user-guide/security)). For turns that Hermes starts by itself, such as scheduled jobs, it can refuse those commands outright. It also refuses remote repository writes in such turns, including `gh pr merge`, release creation and pushes to the main branch. A fixed hardline list of catastrophic commands is blocked in every mode.

**My setting.** Unattended turns block dangerous commands and GitHub writes. I always block force pushes, branch deletion, direct pushes to protected branches, pull request merges, hard resets and forced cleans.

**Per client.** I add your own deny patterns, for example force pushes or production database commands.

## 6. Isolated worktrees

Give each agent its own working copy of the code.

**Prevents:** parallel agents overwriting each other's files, or half-finished work landing in the main branch.

**How it works.** A git worktree is a second checkout of the same repository. [Giving each agent its own](https://hermes-agent.nousresearch.com/docs/user-guide/git-worktrees) keeps changes separate, so each can be reviewed alone.

**My setting.** On a private full-stack trading platform, work happens on short-lived, purpose-prefixed branches in isolated worktrees, and each writing agent has its own.

**Per client.** I match the branch naming and promotion rules to your repository and CI (continuous integration, the automatic test run on every change).

## 7. Least-privilege tools and credentials

Give each agent only the tools and access it needs for its job.

**Prevents:** an agent with a wrong idea having the power to act on it everywhere.

**How it works.** OWASP's guidance is to [minimize extensions, their functionality and their permissions](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). In Hermes Agent each agent is a [separate profile](https://hermes-agent.nousresearch.com/docs/user-guide/profiles) with its own settings, memory and skills, so a reviewer profile need not hold what a coder profile holds.

**My setting.** Five profiles: scout, analyst, architect, coder and QA, each with its own model and tools. On the trading platform the roles have hard boundaries: the scout only reads, the analyst writes requirements, the architect owns design, the engineer implements approved plans.

**Per client.** I scope credentials to read-only where possible, and keep production secrets out of agent reach.

## 8. Read-only verifiers

Let testers inspect the code and run checks, but not edit what they are testing.

**Prevents:** a tester quietly fixing what it was meant to report, so the failure never shows.

**How it works.** The agents that test and review are given no permission to change the code under test. They report findings and evidence. A different agent fixes.

**My setting.** On the trading platform, the agents that test the code are declared read-only. They report findings and never fix the code themselves.

**Per client.** I decide which roles are read-only and enforce it in their tool list, not only in their instructions.

## 9. Tests before code (red, then green)

Write a test, see it fail, then write the code that makes it pass.

**Prevents:** an agent declaring "done" without evidence, and tests written to match whatever the code happens to do.

**How it works.** Test-driven development (TDD) means writing a test first, then the code that makes it pass. Martin Fowler's [summary](https://martinfowler.com/bliki/TestDrivenDevelopment.html) of the technique, developed by Kent Beck, is: write a test, write the code until it passes, then refactor. Here the acceptance criteria become tests first. Each test must fail before implementation starts (red), which proves it tests something. The coder agent then works until they pass (green). QA validates independently, and the owner releases.

**My setting.** On the trading platform, almost every implementation plan pairs each change with a test written first and shown failing before the code exists. The plan records the red run and the green run, and a checkbox is ticked only when both are on record. The same pattern tests the policy checkers themselves. In my own setup this is a gate, not a preference.

**Per client.** I translate your acceptance criteria into tests first, and set which areas must follow red-then-green.

## 10. Independent QA on a different model family

Have a separate agent check the work, ideally using a model from a different vendor.

**Prevents:** an agent grading its own work, and one model's blind spots passing unnoticed.

**How it works.** A separate QA agent checks the result against written acceptance criteria, ideally on a model from a different vendor than the one that wrote the code. Automated tests still run first. The Stack Overflow 2025 Developer Survey found [46% of developers actively distrust AI output accuracy](https://survey.stackoverflow.co/2025/ai), which is why I treat agent self-approval as no approval.

**My setting.** A dedicated QA profile, and no agent may approve its own release. On the trading platform the verifier must show evidence.

**Per client.** I choose the QA model to differ from the builder, within your provider and data rules.

## 11. Risk labels drive review strictness

Require more checks for changes that can do more harm.

**Prevents:** treating a typo fix and an order-placement change with the same level of review.

**How it works.** Every change carries a risk level, and the level decides how strict review and testing are.

**My setting.** On the trading platform, every pull request must carry a risk level from low to critical, plus type and area labels. A workflow fills in only missing labels, never overrides a human's label, and leaves one corrective comment until the metadata is right. Stricter gates apply to anything that can place orders.

**Per client.** I define the levels from your own blast radius, such as payments or customer data, and what each level requires.

## 12. Off-by-default flags for anything that spends money or places orders

Keep costly actions and order placement disabled until a person turns them on.

**Prevents:** an agent or a test run spending money or placing a real order by accident.

**How it works.** Capabilities with real-world cost sit behind a flag that is off unless an operator turns it on.

**My setting.** On the trading platform, order placement ships behind an operator-enabled flag that is off by default. The default test suite runs fully offline. Anything that touches a real provider, even a simulated paper order, needs an explicit opt-in flag, and live trading is strictly opt-in. Submissions pass structural validation, duplicate detection and account-readiness checks first.

**Per client.** I list what spends money in your system, such as paid APIs, messages or purchases, and put each behind a flag.

## 13. Owner gates for merge, deploy, secrets and scope

Require a named person to approve releases, changes to secrets and changes to the scope of work.

**Prevents:** an agent shipping, changing credentials, or quietly widening the job.

**How it works.** A short list of actions always requires approval from a named person. Under this website’s rules, agents decide small, reversible things inside the agreed scope and stop at the list.

**My setting.** On the trading platform, changes come together on a staging branch that deploys to a test environment before release. Only reviewed pull requests move changes from staging to production, after a full regression run (a rerun of the full test suite to check that existing behavior still works). Under this website’s rules, no agent approves its own release.

**Per client.** You name the owner and the list. A common list is merge, deploy, secrets, data deletion and any scope change.

## 14. One policy, three enforcers (hooks, CI, agents)

Run the same checks on developers’ machines, in automated builds and inside agents.

**Prevents:** a rule that only works if every agent remembers it, or that differs between a laptop and the pipeline.

**How it works.** One policy script runs in git hooks, in CI and inside agents, so all three apply the same rules and a safeguard does not depend on instructions being followed.

**My setting.** On the trading platform, one policy script, pinned by its own tests, is called by hooks, CI and agents. It enforces branch protection, publishing and secret-scan rules, because deployment is automated and branch roles must be enforced by code, not convention. A classifier script, run the same way, decides whether a pull request is documentation-only, and it treats agent-instruction files as code.

**Per client.** I write the policy once from your standards, such as test requirements and secret scanning, and wire it into each place.

## 15. Work-in-progress limits

Limit how many projects can be active at once.

**Prevents:** too many efforts in flight, with agents resuming stale plans or starting competing ones.

**How it works.** A cap on active efforts, with everything else parked behind a written gate for resuming.

**My setting.** On the trading platform, one dashboard allows at most two feature efforts at a time, plus separate maintenance and research lanes. Everything else is parked with an explicit gate. New agents read the dashboard first. A periodic closeout audit counts open checkboxes and archives stale ones with a written reason.

**Per client.** I set the limit to your review capacity.

## 16. Escalation after three failed correction cycles

Stop after three failed attempts to fix the same problem and show a person what happened.

**Prevents:** an agent retrying a hard problem forever, or forcing a green result.

**How it works.** When a check fails, an agent inspects the evidence, proposes a bounded repair and reruns the affected tests. After three failed cycles, it stops and hands the evidence to a person.

**My setting.** Three correction cycles, then escalate.

**Per client.** The number and the recipient are set per team. Escalation never means bypassing a failing check.

## 17. Context compression and fallback providers

Summarize old messages in long sessions and switch to a backup service if the first one fails.

**Prevents:** a long session degrading or a provider outage halting work.

**How it works.** The runtime [compresses older conversation](https://hermes-agent.nousresearch.com/docs/user-guide/configuration) when it reaches a share of the model's context window, and can switch to [ordered fallback providers](https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers) if the first fails.

**My setting.** Per-model compression thresholds, earlier for the most expensive models, and a fallback list per model.

**Per client.** Fallbacks follow your data rules, including self-hosted models.

## 18. Human-readable receipts

Write down what ran and what happened so someone else can check the work.

**Prevents:** work that cannot be audited because nobody can tell what ran.

**How it works.** A receipt is a written record of the checks that ran and what they showed.

**My setting.** In my own repositories, as required by this website’s public rules, every change records the commit, the commands run, the outcomes and any skipped checks. A skipped local check does not waive a release gate. On the private trading platform, the receipts are the red and green runs recorded in implementation plans (see gate 9) and the timestamped QA reports.

**Per client.** I adapt the receipt to what your auditors or customers ask for.

## 19. How my limits changed

These settings have moved. This is the factual history from my own configuration.

- **November 20, 2026.** Turn cap 150, loop hard stop off, one agent, compression at 30%.
- **December 1.** Four specialist profiles. Compression at 50%.
- **December 7.** Turn cap cut to 60. Loop hard stop on.
- **December 10.** A 250-iteration cap on a faster tier, not kept.
- **December 15.** Five profiles in isolated worktrees, 80 iterations per subagent, 50 tool calls per script run, per-model compression.

I claim no single cause. Limits tightened as the setup moved from one agent to specialists.

## 20. How I help

- Choose which gates your work needs and set values for your token budget.
- Wire the same policy into agents, hooks and CI, and write tests first.
- Set risk labels, off-by-default flags and read-only verifiers.
- Name the owner gates and write the receipts.
- Revisit the settings as models and runtime defaults change.

[Plan your pipeline](/#contact)
