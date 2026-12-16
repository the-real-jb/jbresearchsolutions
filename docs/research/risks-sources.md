# Sources: /guides/risks/ (AGP-6)

Checked 2026-12-15 by fetching each URL and reading the passage. "Owner" means the owner's own experience, labelled in copy as "in my own setup" or "in my experience".

| Claim in copy | Source | URL | Checked |
| --- | --- | --- | --- |
| AI "amplifies what's already there"; strong teams improve, struggling teams see problems intensify (DORA 2025, Sep 23, 2025) | Google Cloud blog, Announcing the 2025 DORA Report | https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report | yes |
| Greatest return comes from quality of internal platforms, clarity of workflows, alignment of teams | same | same | yes |
| Without strong automated testing, mature version control and fast feedback loops, more change means instability | same | same | yes |
| OWASP LLM02:2025 Sensitive Information Disclosure covers credentials and confidential business data; mitigations include least privilege and restricting data sources | OWASP GenAI Security Project | https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/ | yes |
| OWASP LLM06:2025 Excessive Agency; causes: excessive functionality, permissions, autonomy | OWASP GenAI Security Project | https://genai.owasp.org/llmrisk/llm062025-excessive-agency/ | yes |
| 46% of developers actively distrust AI accuracy, 33% trust it; experienced developers most cautious (Stack Overflow Developer Survey 2025) | Stack Overflow | https://survey.stackoverflow.co/2025/ai | yes |
| NIST published the voluntary AI Risk Management Framework 1.0 in early 2023 | NIST | https://www.nist.gov/itl/ai-risk-management-framework | yes (overview confirms voluntary use and January 26, 2023 release) |
| Tool schemas can consume a substantial fraction of the context window every turn | Hermes docs, Tool Search | https://hermes-agent.nousresearch.com/docs/user-guide/features/tool-search | yes |
| Ordered fallback providers keep work moving | Hermes docs, Fallback Providers | https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers | yes |
| Agents use about 4x more tokens than chat, multi-agent about 15x (Anthropic data, Jun 13, 2025) | Anthropic Engineering, multi-agent research system | https://www.anthropic.com/engineering/multi-agent-research-system | yes |
| Code is verifiable through automated tests; ground truth from the environment; stopping conditions (Dec 19, 2024) | Anthropic Engineering, Building effective agents | https://www.anthropic.com/engineering/building-effective-agents | yes |
| TDD: write a test, write code until it passes, refactor; developed by Kent Beck late 1990s (page dated Dec 11, 2023) | Martin Fowler bliki, Test Driven Development | https://martinfowler.com/bliki/TestDrivenDevelopment.html | yes |
| "Tests written after the code tend to describe what the code does" | General observation, not directly stated by Fowler | n/a | no (see Evidence notes) |
| Almost every implementation plan in the reference build has a failing-test step (9 of 10 recent plans; count not published) | owner-config-verification.md | docs/research/owner-config-verification.md | orchestrator verified |
| Skill index fell from about 81,000 to about 1,800 tokens after setting aside about 1,350 skills (Aug 2026) | Owner | docs/research/setup-evolution.md | owner experience |
| Orchestrator ran on four models Nov 20 to Dec 15, 2026; turn cap 150 to 60; loop hard stop on | Owner | docs/research/setup-evolution.md | owner experience |
| Nov 2026 single agent; Dec 2026 four specialist profiles | Owner | docs/research/setup-evolution.md | owner experience |
| Policy script shared by hooks, CI, agents (secret-scan, publishing, branch rules) | reference-build-workflows.md §4 (owner evidence) | docs/research/reference-build-workflows.md | orchestrator spot-checked |
| Off-by-default flag for order placement; paper orders need explicit flag; live trading opt-in | reference-build-workflows.md §9, §10 (owner evidence) | same | orchestrator spot-checked |
| QA agents read-only, report and never fix; verifier shows evidence; role boundaries | reference-build-workflows.md §11 (owner evidence) | same | orchestrator spot-checked |
| Risk label low to critical on every change; risk drives review strictness | reference-build-workflows.md §6 (owner evidence) | same | orchestrator spot-checked |
| Single canonical agent definitions, tested sync script into each tool | reference-build-workflows.md §8 (owner evidence) | same | orchestrator spot-checked |
| Only reviewed PRs promote staging to production after full regression | reference-build-workflows.md §4 (owner evidence) | same | orchestrator spot-checked |
| Test written first and shown failing; red and green runs recorded; checkbox ticked only with both; policy checkers tested the same way | reference-build-workflows.md §1 (owner evidence) | same | orchestrator spot-checked |
| Binary acceptance criteria turned into dated checkbox plans | reference-build-workflows.md §2 (owner evidence) | same | orchestrator spot-checked |
| Classifier decides docs-only vs code; treats agent-instruction files and generated diagrams as code; CI and agents call same script | reference-build-workflows.md §5 (owner evidence) | same | orchestrator spot-checked |
| Separate merged-base build; smoke gate; full offline regression for production | reference-build-workflows.md §7 (owner evidence) | same | orchestrator spot-checked |
| WIP limit of two, parked gates, dashboard first, closeout audit archives stale plans, resume unchecked steps | reference-build-workflows.md §2, §3 (owner evidence) | same | orchestrator spot-checked |
| Risk 2.4: pilots stall in security review or procurement | Owner, phrased "in my experience" | n/a | owner experience, unsourced |
| No agent approves its own release | Owner | AGENTS.md, CONTRIBUTING.md | yes (read in repo) |
| Speed bounded by token budget; contracts/NDAs available; workflow not tied to models | Owner decisions | docs/plans/agentic-guides-series.md | yes |

## Evidence notes

- Risk 2.4 (governance after pilot): no source found for pilots stalling in security review or procurement. The owner approved keeping it as a personal observation, with no number and introduced by "In my experience".
- Risks 4.1 to 4.3 "How it shows up" and "Why it happens" lines are general observations, not sourced.
- Risk 4.4: the claim that after-the-fact tests mirror the code is the owner's reasoning, not a Fowler quote. Fowler is cited only for the red/green order.
- Risks 3.1 and 3.2 are observational; DORA supports only the workflow-over-tools point.
- No small-business adoption survey figure found; none quoted.
- No named source for vendor lock-in prevalence or cost-surprise frequency.
- Risks reframe QA (2026-12-15): 2.6 "Why it happens" states the condition (no fallback set up) rather than asserting it about the reader; 4.3 "Why it happens" is an owner view, phrased "in my experience".
- Revision after QA (2026-12-15): risk 2.4 (pilot stalls) and 4.4 (after-the-fact tests mirror the code) are phrased "in my experience" as owner views. The failing-test step is verified (owner-config-verification.md) and published only as "almost every implementation plan". "Ran on four different models in under a month": setup-evolution.md.
