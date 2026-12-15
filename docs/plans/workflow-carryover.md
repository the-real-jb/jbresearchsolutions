# Workflow carryover from the reference trading platform

- Issue: #N (to be linked by the orchestrator)
- Status: Proposed. Draft for owner approval; nothing here is adopted yet.

## Spec

- Visitor problem and desired outcome: the portfolio site should show a disciplined, test-first QA practice, and agents working in the repo should follow a short test-first loop. Carry over only what a small public static site with a contact backend needs.
- Scope: assess the skills, rules and agent definitions of a larger private trading platform, decide what to carry over, and propose exact test-driven development (TDD) text for `CONTRIBUTING.md` and `docs/templates/spec-and-plan.md`.
- Non-goals: new CI, new dependencies, new agent orchestration (CONTRIBUTING.md already says not to add these without a delivery problem), changing the owner's test ID rule.
- Public and privacy constraints: the source is private. Nothing named, no domain specifics, no broker or provider names, no private paths in the main body.
- Acceptance criteria:
  - Every source skill, rule and agent has a verdict.
  - TDD proposal text is complete enough to paste.
  - The test ID section agrees with the owner rule (critical-path and hard-to-find only).
  - Adoption list has at most 6 items with effort.

## 1. Verdict table

Existing target assets: `frontend-design`, `portfolio-evidence`, `portfolio-ui-architecture` (repo skills); `playwright-cli`, `playwright-custom`, `playwright-tester` (under `.github/.agents/skills/`); `CONTRIBUTING.md`, `docs/AGENT_HANDOFF.md`, `docs/templates/spec-and-plan.md`; `npm run test:ci`, a public-artifact checker with its own unit tests, a container smoke script.

### Skills

| Source | Verdict | Why | What to carry | Target |
| --- | --- | --- | --- | --- |
| agentic-webdev | Adapt | Locator and timing advice overlaps `playwright-cli` and the Playwright skills. The form-annotation (WebMCP) and deployment sections are framework specific. | Only the "role locators over CSS, web-first assertions, no fixed waits" lines, if not already stated. Skip the agent-tooling and hosting sections. | One short "Locator and timing rules" list in `docs/AGENT_HANDOFF.md` under Verification commands, or the existing `playwright-custom` skill |
| documentation-fairy | Adapt | The idea (update docs from the diff, drop stale claims) fits. The bundled indexer, audit stamping and starter-README mode are heavy for a repo with five docs. | A 4-line "docs sync" checklist: list changed behavior, update README, AGENTS.md and runbook commands, delete claims the diff makes false, run link check. | `CONTRIBUTING.md` table row "Docs or templates only" (already close) and PR template checkbox |
| handoff | Adapt | Small and generic. Overlaps `docs/AGENT_HANDOFF.md`, but that file is a repo runbook, not a session handoff. | The rules: write to the OS temp dir, not the workspace; reference plans, issues and commits by link instead of copying; redact secrets and personal data; include suggested skills. | New `.agents/skills/session-handoff/SKILL.md`, about 15 lines, with an added "never commit the handoff" line |
| managing-python-dependencies | Skip | Python-only. The target's only Python is `scripts/vendor-fonts.py`. | Nothing. | none |
| modern-web-guidance | Skip | Depends on an external search tool that may not exist for contributors. Overlaps `frontend-design` and `portfolio-ui-architecture`. | Optionally one line in `frontend-design`: prefer native platform features (dialog, popover, container queries) over libraries. | `frontend-design` SKILL.md, one bullet |
| trading order-lifecycle skill | Skip | Entirely domain specific (order state, broker reconciliation). Irrelevant to a portfolio site, and naming it would expose the source. | Pattern only, not content: "write the state table first, then failing tests" is already covered by the TDD proposal. | none |
| trading portfolio-risk skill | Skip | Same as above: domain specific. | Pattern only: "unknown is not zero" can inform degraded-state wording in the contact form spec. Already implied by criteria. | none |
| playwright-core | Skip | Large reference set (dozens of guides) that duplicates the three existing Playwright skills and adds maintenance. | Golden rules list only (6 to 8 lines), if the owner wants it consolidated. | Merge into `playwright-custom`, not a new skill |
| playwright-python | Skip | Python API. The site tests are JavaScript. | Nothing. | none |
| playwright-skill | Skip | Third-party reference pack (CI, migration, page objects) far beyond a 10-spec suite. | Nothing beyond the golden rules above. | none |
| qa-api-alignment | Skip | Reviews a large API for UX risk. The contact backend is one endpoint, covered by `docs/CONTACT_RUNBOOK.md`. | The output headings (strengths, UX-affecting risks, missing safeguards) can be reused when reviewing contact error messages. Not worth a skill. | none |
| qa-nextjs-frontend | Skip | Next.js and trading-surface specific. The target is Vite and React with static pages. | Nothing. `portfolio-ui-architecture` covers journeys. | none |
| qa-release-readiness | Adapt | Tiny, and a GO / GO WITH RISKS / HOLD verdict with blockers fits the reviewer step in CONTRIBUTING.md. | The output contract: recommendation, blockers, non-blocking risks, confidence, evidence summary. | Reviewer checklist in `CONTRIBUTING.md` step 5, or the PR template "Independent review" block |
| qa-test-strategy | Adapt | The prompt asks for frameworks, gaps, top-N tests and sequencing. Useful once per quarter to decide what to test next, not as a per-change skill. | The return list (current strengths, major gaps, next tests, sequencing) and the rule "base recommendations only on repository evidence". | Optional prompt in `docs/AGENT_HANDOFF.md`, or fold into `playwright-tester` |
| qa-usability-trader | Skip | Written around trader and investor personas. | Method only: define two or three visitor personas (recruiter, small-business client, fellow QA) and rank findings by severity. This belongs in a visitor review of the site, not a carried skill. | Possibly a section in `portfolio-ui-architecture` |
| run-<project> | Skip | Documents a two-process local stack with a custom driver. The target has `npm run dev`, `test:ci`, and a container script already documented. | Structure only: Prerequisites, Build, Launch, Test, Stop, Gotchas. Compare with `docs/AGENT_HANDOFF.md`; add Gotchas if there are real ones. | none now |
| skill-repair | Skip | Tied to a skill manifest and installer that the target does not have. | Nothing. | none |
| system-readiness | Skip | Staging-promotion workflow with page inventories and visual baselines. | Idea only: after a deploy, compare expected SHA against the deployed revision. `docs/AGENT_HANDOFF.md` release boundary already says this. | none |

### Rules

| Source | Verdict | Why | What to carry | Target |
| --- | --- | --- | --- | --- |
| qa.md | Adapt | Best match. The 5-step test-first loop and the standards list are what the target lacks. | Testing workflow (steps 1 to 5), AAA structure, descriptive names, one behavior per test, table-driven cases, error and edge paths. Drop the checklist items tied to private sign-off directories. Replace the "locate by test ID" bullet with the owner rule. | `CONTRIBUTING.md` step 3 and a "Test standards" list in `docs/AGENT_HANDOFF.md` (see section 2) |
| general.md | Adapt | Most git rules already exist in AGENTS.md and CONTRIBUTING.md. A few lines are worth adding. | "Do not state something is fixed unless confirmed by a test or build output." "Fix failing tests before completing." "Edit only what is necessary." "No placeholder or mocked functionality unless asked." The "never estimate time" line is fine for agents. | One bullet in `AGENTS.md`; the rest already exists |
| communication.md | Adopt as-is | Short and portable. Fits a public site whose copy must not read as hype. Ban list matches the site's tone. | Whole rule: avoid hype words, no em dashes, no smart quotes, direct and concise, no filler summaries. | `AGENTS.md` bullet, or `.agents/rules/communication.md` if the owner wants rules as files |
| design.md | Skip | 4 generic lines; `frontend-design` is richer. | Possibly "design for testability" as one TDD bullet. | none |
| coding.md | Adapt | JS idioms are fine. The Python and bash sections do not apply. The test ID section conflicts with the owner rule. | JS bullets (const, async/await, optional chaining, no hard-coded styles). Bash strict mode for `scripts/*.sh`. Do not carry the "every component" test ID section. | Short "Coding conventions" list in `CONTRIBUTING.md`, or skip if ESLint config covers it |
| documentation.md | Adapt | The routing table is for a large docs tree. The standards section applies. | "Start docs with what the feature does", "explain why not what in comments", "no process comments", "keep README short", "update docs when behavior changes". Skip the architecture-map generator and CI sync, except the generator drift idea in section 2. | `CONTRIBUTING.md` and the README |
| tools.md | Skip | References tooling specific to the source environment. | Nothing. | none |

### Agents

| Source | Verdict | Why | What to carry | Target |
| --- | --- | --- | --- | --- |
| ai-team-dev | Skip | Named multi-persona implementation team. CONTRIBUTING.md already has coordinator, implementer, reviewer roles and says not to add orchestration. | Nothing. | none |
| ai-team-qa | Adapt | A QA persona that reports and does not fix, and files bugs in a fixed format, matches "separate reviewer". | Responsibilities (run tests, file bugs, verify fixes, edge cases), boundary (QA edits tests and docs only), and the bug report format (component, severity, steps, expected, actual, evidence). Remove directories and branch flow specific to the source. | Issue template under `.github/ISSUE_TEMPLATE/` (bug form), and one paragraph in CONTRIBUTING.md Roles |
| api-architect | Skip | Third-party API design. The site has one backend route. | "Wait for the word generate before writing code" is already the owner-gate pattern. | none |
| critical-thinking | Adapt | A read-only devil's advocate fits as a pre-implementation review of a spec. | Prompt questions: why this approach, what could go wrong, what is the simplest alternative. Keep it read-only. | One line in CONTRIBUTING.md step 2 ("ask a read-only reviewer to challenge the spec") |
| devtools-regression-investigator | Adapt | "Reproduce with console and network evidence before naming a root cause" is a good bug rule. | The evidence rule and capture list (console errors, failed requests, screenshot, exact URL and viewport). | `playwright-cli` skill, "Investigating a regression" section |
| documentation-fairy (agent) | Skip | Same as the skill; one is enough. | Nothing beyond the skill row. | none |
| doublechecker | Adapt | Useful for case-study copy: extract claims, find a source, flag unverifiable ones. Complements `portfolio-evidence`. | Claim extraction and "do not declare truth, flag risk" rules. | `portfolio-evidence` SKILL.md, "Verify claims" section |
| plan-agent | Skip | Overlaps `docs/templates/spec-and-plan.md`. | Nothing. | none |
| qa-frontend-analyst, qa-release-manager, qa-test-coverage-analyst, qa-trading-services-analyst | Skip | Four-analyst QA team with a lead, built for a large product. Parallel read-only reviewers already allowed by CONTRIBUTING.md step 3. | The pattern only: specialists return findings, one lead ranks them. | none |
| system-readiness (agent) | Skip | Staging promotion. | Nothing. | none |

### Plan pattern

| Source | Verdict | Why | What to carry | Target |
| --- | --- | --- | --- | --- |
| Plans with RED/GREEN steps | Adapt | The plans tie each task to a failing test, a passing test, and the exact command. Large plans are too long for this site, but the per-task shape fits. | Per task: write the test, record RED with the failing assertion, make the change, record GREEN, run the wider suite. "A collection or import error is not a RED." | `docs/templates/spec-and-plan.md` (section 2) |

## 2. Test-driven development proposal

### Principles, sized for this site

- Every behavior change starts from a failing check that fails for the right reason (RED), then the smallest change makes it pass (GREEN).
- Three kinds of check cover this repo; choose the lightest that proves the change:
  1. Playwright behavior test: visitor-visible behavior, keyboard path, narrow viewport, contact form states with intercepted submissions.
  2. Public-artifact checker test (`npm run test:public-check`): a new disclosure rule gets a fixture that must be flagged before the rule exists.
  3. Generator drift check: where a generator produces a committed file (for example the static work pages from `scripts/render-static-work.mjs`), the check regenerates and diffs. A content change that bypasses the generator should fail.
- Docs-only and copy-only changes do not need RED. Say so in the plan.
- Receipts are short and sanitized: command, RED failure line, GREEN pass line, SHA. No logs, no URLs beyond localhost.

### Proposed text for `CONTRIBUTING.md`, replacing step 3

> 3. The coordinator gives each agent the exact base/head, goal, allowed files, exclusions, and checks. Delegate read-only research and QA in parallel where useful; one writer owns each file. Work test-first for behavior changes (see [Test-first changes](#test-first-changes)). Update the issue or plan when scope changes, not just the chat transcript.

### Proposed new section for `CONTRIBUTING.md`, after "Choose the smallest check that proves the change"

> ## Test-first changes
>
> Use this loop for any change to visitor-visible behavior, the contact flow, the public-artifact checker, or a generated file. Copy-only and docs-only changes are exempt; the plan or PR says so.
>
> 1. **Write the check.** One test per acceptance criterion. Name it for the behavior and the reason, for example `contact form keeps the draft when submission fails`. Keep it to one behavior, with arrange, act, assert in that order. Use a table of cases when only the input changes.
> 2. **Record RED.** Run only that test against the current base. It must fail on the assertion you expect. A syntax error, import error, missing file, timeout on the wrong element, or "no tests found" is not RED; fix the test first. Note the command and the failing assertion line.
> 3. **Make the smallest change** that satisfies the test. Do not edit the test to match the code.
> 4. **Record GREEN.** Run the same test, then the wider suite (`npm run test:ci`). Note the command, the result and the commit SHA.
> 5. **Keep the check.** A regression test stays in the PR. If a bug was found by hand, the PR includes a test that would have caught it, or says why one is not practical (for example, real inbox delivery).
>
> Test standards:
>
> - Prefer role, label and accessible-name locators. Use a `data-testid` only where the [locator contract](.github/.agents/skills/playwright-cli/references/element-attributes.md#locator-contract) allows it.
> - Never wait with fixed delays. Use web-first assertions that retry.
> - Cover the error path and the keyboard path where the feature has them, and one narrow viewport for layout changes.
> - Checker rules: add a fixture that must be flagged and one that must pass. A checker that never fails proves nothing.
> - Generated files: change the generator and its input, regenerate, and commit both. The drift check fails if the committed output differs from a fresh run. Never hand-edit generated output.
> - Do not say a change is fixed, or that tests pass, without command output from the reviewed head. If a test cannot be written, say why in the PR.
> - Fix failing tests before marking work complete. Do not skip, delete or loosen a test to get green; that is a weakened check and follows the review-findings rule above.

### Proposed text for `docs/templates/spec-and-plan.md`

Replace the Plan section with the following. Keep Spec and Handoff as they are.

```markdown
## Plan

Mark each task `[ ]` until its GREEN receipt is filled in. Docs-only or copy-only tasks write "No RED needed: <reason>".

- [ ] Confirm the base SHA and run the current suite once to know the baseline: `<command>` -> `<result>`.
- [ ] **T1: <criterion in one line>**
  - Check: `<file or test name>`; command: `<exact command>`
  - RED: `<failing assertion, one line>` (not an import, syntax or timeout error)
  - Change: `<paths>`, owner `<who>`
  - GREEN: `<command>` -> `<pass line>`; wider run `npm run test:ci` -> `<result>`; SHA `<sha>`
- [ ] **T2: ...** (repeat per acceptance criterion)
- [ ] Public release check done on outgoing commits and generated output.
- [ ] Record independent review, unresolved risks, and first unmet criterion.

Receipts are sanitized: commands and one-line outcomes only.
```

And add one line to the Spec section under Acceptance criteria: "Each criterion maps to one check named in the Plan."

### Why it is sized right

- No new tooling or dependencies. It uses `npm run test:ci`, `test:public-check`, and focused `-- tests/<path>` runs that already exist in the handoff runbook.
- Receipts live in the plan, which is already the artifact for cross-page work. Small changes still need only an issue and checklist.
- The source's full RED/GREEN plans are per-service and long; this keeps the per-task shape and drops the rest.

### Optional later: generator drift check

If `render-static-work.mjs` output is committed, add `npm run check:generated` that runs the generator to a temp directory and diffs. Effort S to M. Only worth it if a drift has occurred or is likely; otherwise leave it in the backlog.

## 3. Test IDs

- The source requires `data-testid` on every component, enforced by a script and a baseline list. That is the opposite of the owner's rule for this site (commit 3406450, now in the locator contract): add an ID only when the component is on a critical path and hard to find by role, name, label or heading.
- Recommendation: do not port the "every component" checker. A per-file presence check would force exactly the decoration the owner rejected.
- A small checker could still be useful, and agrees with the owner rule, if it only guards the contract that exists. Option, not a requirement:
  - An allowlist in a test, not a scanner: `tests/` asserts that each ID in the locator contract table exists exactly once on its page (built preview), so renaming one breaks a test in the same PR. Most existing specs already do this indirectly through `getByTestId`.
  - A uniqueness and format check: IDs in `src/` and `public/` match `^[a-z0-9]+(-[a-z0-9]+)*$`, contain no index or user data, and are unique per page. This can be a short Node test, effort S.
  - No "missing ID" check. Absence is allowed by design.
- Proposed wording, only if the owner wants the format check:

> Test IDs are public HTML. A format test checks that each `data-testid` in built pages is lowercase kebab-case and unique within its page. The check does not require an ID on any component; whether one is needed follows the locator contract.

- Consistency note: `AGENTS.md` still says new feature-level UI components that Playwright needs should get a `data-testid`, and the PR template asks to identify new boundaries. Both can stay, since they are conditional on Playwright need. Consider adding "and are hard to find by role or name, per the locator contract" to the AGENTS.md bullet for clarity.

## 4. Privacy and sanitization

- Do not name the source project, its domain, its brokers or data providers, its branch names, its staging flow, or its paths in anything committed.
- Too domain or infra specific to carry, even sanitized: the two trading-domain skills, the project run skill (custom driver, two-process stack, version pins), the staging readiness skill and agent (deploy platform, environment variables, page inventory), the API design agent, the trading-services analyst, the trader usability skill.
- Carry only the method from these, restated in generic terms.
- Strip from anything carried: ticket and PR numbers, author tags, the source's directory conventions (a 10-tier docs tree, sign-off folders), CI step names, and any named persona team.
- Third-party packs (Playwright reference skills) have their own licenses and publishers; do not copy them. Link to upstream docs instead.
- Run the [public release check](../../CONTRIBUTING.md#public-release-check) on the final diff.

## 5. Prioritized adoption list

1. **Test-first changes section and step 3 rewrite in CONTRIBUTING.md** (section 2). Effort S. Highest value; no dependencies.
2. **RED/GREEN task shape in `docs/templates/spec-and-plan.md`** (section 2). Effort S.
3. **Verification and honesty rules from general and qa rules** (no "fixed" without output; fix failing tests; no weakened checks). Effort S. Add to AGENTS.md as one bullet and to the Test standards list.
4. **Communication rule** (adopt as-is) as one AGENTS.md bullet or a rules file. Effort S.
5. **Bug report format and read-only QA boundary** into a GitHub bug issue form and the Roles paragraph. Effort S to M.
6. **Test ID format and uniqueness test** (section 3, optional) and, if drift ever occurs, a generator drift check. Effort S for the format test, M for drift.

Deferred, not rejected: a generic session-handoff skill (S), a claim-verification section in `portfolio-evidence` (S), a regression-investigation section in `playwright-cli` (S).

## Handoff

Base `708af7e`. Commits: `3406450` (owner test-ID rule in the locator contract), `331367a` (this assessment), `38e82ba` (CONTRIBUTING test-first section and step 3), `e786eb2` (RED/GREEN plan template), `a1c98d4` (AGENTS.md: test-first, plain language, targeted test IDs; owner-authorized 2026-12-15). No RED needed: docs-only. Verification: `git diff --check` passed; the two new anchors (`#test-first-changes`, `#when-to-add-a-test-id-owner-rule-2026-12-15`) resolve to their headings. Owner approved the TDD text and the AGENTS.md edit on 2026-12-15. Deferred: bug issue form, read-only QA line, optional test-ID format test, generator drift check, rules as files under `.agents/rules/`, and shrinking the homepage's inherited section-wrapper test IDs (follow-up after #34 merges).

---

