# Sources: runnable defects and checks on /work/ (sanitized)

Exact refs (repository, PR, commit, file) stay in the private evidence ledger.
All wording on the page is DRAFT until the owner approves it. The code shown is
a JavaScript rebuild of the logic, not the platform's source. Strikes, prices
and file names in the examples are illustrative.

| Public claim | Sanitized source | Status |
| --- | --- | --- |
| Corrupt (NaN) buying power passed the pre-trade check; non-finite prices and quantities are now rejected | Reference build fix record, 2026-12-07, and the code before and after it | verified |
| 31 tests failed before that fix and passed after it | Same fix record (308 of 308 focused tests passed after) | verified |
| A 1x2 call ratio at a $0.50 debit was reported as $50 of maximum risk | Risk review probe, 2026-11-21 | verified |
| 25 tests failed before the payoff fix (18 payoff, 7 adapter) and none after; full backend suite 2,082 passed, 0 failed | Payoff fix record, 2026-12-07 | verified |
| Two changes that each passed left the shared branch unable to build for more than three hours | Merge commit 13:25 and repair commit 17:01, 2026-11-11 | verified |
| It was the second broken build; the first was in the backend | Post-merge build change record, 2026-11-12 | verified from the record only |
| 2,555 backend (53 skipped, 11 expected failures), 753 frontend and 153 browser tests (117, 32 and 4) passed | Regression run logs on the integration branch, 2026-12-30 | verified |
| Release image check followed a failed staging deploy with every check green | Build fix record, 2026-11-08 | verified |
| Position-closing browser tests moved into CI after a regression reached staging | CI change record, 2026-12-19 | verified |
| CI regenerates agent instructions and fails on a difference | Agent sync job in the CI definition, 2026-12-30 | verified |
| The first two fixes are not in production | Branch ancestry check, 2026-12-31 | verified, will go stale at the next release |
| The platform trades on a paper account only | Existing claim on the risk review page and repository rules | verified |
| The owner approves every production release | Existing site claim and repository rules | owner to confirm |
| Agentic SDLC means agents take defined jobs in the chain, under rules a human sets | Published definition in the agentic SDLC guide | verified |
| Each agent task starts in its own worktree, merges through a tested pull request, and is built again after the merge; a full test run and the owner's approval come before production | Shared agent rules and CI definitions, 2026-12-30. The three lanes in the diagram are an example | verified |
