# Portfolio exposure review and agent-assisted work showcase

Status: Proposed. No issue yet; open one before implementation work (Task 2).
Supersedes an earlier, uncommitted repository-visibility draft. Builds on
[selected-work.md](selected-work.md); it does not replace it.

## Goal

1. Keep private projects private in substance, not only in repository
   settings. The site may describe what was built and how it was verified. It
   must not publish a private project's architecture or operational detail in a
   form that maps its attack surface.
2. Add a portfolio section showing outcomes delivered with AI agents, with
   the human decisions, agent contributions, and independent checks stated
   precisely.

## Non-goals

- Changing repository visibility or splitting repositories. Revisit
  separately; it is a hygiene question, not a blocker for this plan.
- Publishing trading, broker, or data-validation tooling.

## Public-safety rules for site content

The [public release check](../../CONTRIBUTING.md#public-release-check) applies.
For private-project case studies, the following are not publishable on the
site, in built assets, in downloads, or in page source:

- Hostnames, IP addresses, ports, internal URLs, or deployment-platform
  identifiers.
- Repository names or paths, file paths, branch names, commit IDs, issue or
  PR numbers from private repositories.
- Service topology at a level that identifies concrete components, versions,
  network boundaries, authentication flows, or data stores and how to reach
  them.
- Environment-variable names, secret names, firewall or access-control
  details, and runbook steps.
- Raw logs, exports, screenshots of internal tools, or diagrams derived from
  real architecture exports.

Allowed: generalized, labelled reconstructions; synthetic data; outcome
statements backed by private evidence; descriptions of practice (test
design, review gates, release discipline) without the operational specifics.

## Tasks

### Task 1: Exposure review (read-only)

Review published material that references private projects:
`src/components/` (Hero, About, WorkSample, DetanglingProgress, ExplorerDemo)
and `public/work/` (agentic-sdlc, architecture-reference, explorer,
market-mood), plus the built output of `npm run build`.

- [ ] Classify each finding as Remove, Generalize, or Keep, with a reason
      tied to the rules above.
- [ ] Do not quote sensitive values. Record findings in a private ledger
      outside this checkout; the public summary carries only file, category,
      and action.
- [ ] Owner reviews and approves the classification.

### Task 2: Remediation slice

- [ ] Open an issue. Apply approved Remove/Generalize actions on a short
      branch.
- [ ] Verify with the site tier: Node 22 build, `npm run check:public`,
      built-preview Playwright, desktop and narrow viewport.
- [ ] Independent review of the diff against the Task 1 ledger.

### Task 3: Agent-assisted work showcase

Follow selected-work.md and the portfolio-evidence skill.

- [ ] Requirements: audience, section placement, and per-case fields (user
      problem, decision James owned, agent contribution, independent check,
      outcome, limit).
- [ ] Private claim ledger. Any claim without evidence is dropped.
- [ ] Build with a stable `data-testid` boundary and a behavioral test per
      the locator contract. Keyboard and narrow-screen checks.
- [ ] Independent review and owner approval of public copy.

## Acceptance

- Task 1 ledger covers every listed file and the built output.
- After Task 2, no published page or asset contains material in the
  not-publishable list; checked against the ledger, not only by tripwire.
- Each showcase claim has private evidence, an observable outcome, and a
  stated limit.

First unmet step: Task 1.
