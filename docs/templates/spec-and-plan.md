# <Change name>

- Issue: #N
- Status: Proposed | Ready | In progress | Blocked | Delivered

## Spec

- Visitor problem and desired outcome:
- Scope and affected pages or behavior:
- Non-goals and public/privacy constraints:
- Decisions and any blocking questions:
- Acceptance criteria: list observable outcomes, including an error or keyboard path where relevant.
  Each criterion maps to one check named in the Plan.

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

## Handoff

Base/head SHA, linked PR, changed scope, verification outcomes and skips, reviewer findings, and next action. Link evidence in the PR rather than duplicating it. Mark Delivered only after the delivering PR merges.
