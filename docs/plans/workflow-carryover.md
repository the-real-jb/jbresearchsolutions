# Workflow carryover from a private reference project

- Issue: #38
- Status: Adopted items documented in PR #41 (owner-approved 2026-12-15).

## Adopted in this PR

| Practice | Why it fits this portfolio site |
| --- | --- |
| [Test-first changes](../../CONTRIBUTING.md#test-first-changes) | A focused failing check can show what is broken in a visitor flow before the fix, without adding a new test framework. |
| [RED/GREEN plan template](../templates/spec-and-plan.md#plan) | One short receipt per acceptance criterion gives reviewers evidence they can reproduce. Docs-only changes use a lighter receipt. |
| Honesty rule in `AGENTS.md` | Only claim a fix or a passing check when output from the reviewed commit supports it. A portfolio site should model the same evidence standards it describes. |
| Plain-language rule in `AGENTS.md` | Direct wording helps visitors understand the work and contributors follow the docs. |
| [Risk-weighing rule](../../CONTRIBUTING.md#consider-the-risks-of-every-decision) | Even small changes can affect links, the build or the contact flow. Record risks at a level that matches the change. |
| [Narrowed test-ID rule](../../.github/.agents/skills/playwright-cli/references/element-attributes.md#when-to-add-a-test-id-owner-rule-2026-12-15) | Prefer role, accessible name, label or heading. Reserve IDs for critical paths automated UI tests must exercise when those locators are not reliable. |

## Not adopted

No blanket test-ID requirement. It would conflict with the owner's rule: a component must be on a critical path covered by automated UI tests and hard to locate by role, accessible name, label or heading. IDs on otherwise easy-to-find components add maintenance without improving coverage.

## Deferred

- Bug issue form and a read-only QA role line.
- Optional test-ID format test that checks existing IDs without requiring new ones.
- Generator drift check if committed output starts drifting.
- Moving rules into separate files.
- Trimming inherited homepage section test IDs in a follow-up.

## Handoff

- Base: `708af7e`. Review: PR #41. Owner approved the test-first and agent guidance on 2026-12-15.
- Original changes: locator contract, scope assessment and handoff, contributor guidance, plan template, agent guidance, issue reference, and risk guidance.
- Review-fix commits (by subject):
  - `docs(plans): Generalize the public workflow assessment`
  - `docs(testing): Apply both conditions of the test-ID rule`
  - `docs(contributing): Link verification to the owner test-ID rule`
  - `docs(templates): Define the docs-only GREEN receipt`
- Docs-only verification: no RED; GREEN is `git diff --check` and a relative link and anchor check. No wider local suite because code, build and generated files did not change.
