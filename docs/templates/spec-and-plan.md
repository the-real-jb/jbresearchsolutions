# <Change name>

- Issue: #N
- Status: Proposed | Ready | In progress | Blocked | Delivered

## Spec

- Visitor problem and desired outcome:
- Scope and affected pages or behavior:
- Non-goals and public/privacy constraints:
- Decisions and any blocking questions:
- Risks (see [Consider the risks of every decision](../../CONTRIBUTING.md#consider-the-risks-of-every-decision)):
  - If we do this: <risk> -> <impact> -> <how it is reduced or detected>
  - What else this change touches: <pages, links, tests, generated files, build, contact flow, docs>
  - If it breaks: <what fails, who notices, which check catches it, how to roll back>
  - In combination: <other PRs, merge order, model or provider changes, content changes landing together>
- Acceptance criteria: list observable outcomes, including an error or keyboard path where relevant.
  Each criterion maps to one check named in the Plan.

## Plan

Mark each task `[ ]` until its GREEN receipt is filled in. For docs-only or copy-only tasks, write "No RED needed: <reason>". For a docs-only GREEN receipt, record `git diff --check` and the check that changed relative links and anchors resolve. For site copy, use the site-content checks in [Choose the smallest check that proves the change](../../CONTRIBUTING.md#choose-the-smallest-check-that-proves-the-change).

- [ ] Confirm the base SHA. If code, build or generated files change, run the baseline suite: `npm run test:ci` -> `<result>`.
- [ ] **T1: <criterion in one line>**
  - Check: `<file or test name>`; command: `<exact command>`
  - RED: `<failing assertion, one line>` (not an import, syntax or timeout error), or the exemption above
  - Change: `<paths>`, owner `<who>`
  - GREEN: `<command or local check>` -> `<result>`; SHA `<sha>`
- [ ] **T2: ...** (repeat per acceptance criterion)
- [ ] If code, build or generated files changed, record the wider GREEN run: `npm run test:ci` -> `<result>`. Existing PR CI requirements still apply.
- [ ] Public release check done on outgoing commits and any changed generated output.
- [ ] Record independent review, unresolved risks, and first unmet criterion.

Receipts are sanitized: commands and one-line outcomes only.

## Handoff

Base/head SHA, linked PR, changed scope, verification outcomes and skips, reviewer findings, and next action. Link evidence in the PR rather than duplicating it. Mark Delivered only after the delivering PR merges.
