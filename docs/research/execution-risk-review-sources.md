# Sources: execution risk review case (sanitized)

Public claims on `/work/execution-risk-review/` and its portfolio record map
to the reference build evidence below. Exact refs (repository, PR, commit and
file) live in a private evidence ledger outside this repository and are not
reproduced here.

| Public claim | Sanitized source | Status |
| --- | --- | --- |
| An independent review of the paper-trading stack confirmed 8 findings, 5 high severity | Reference build review record, 2026-11-21, verified by deterministic probes with mocked broker state | verified |
| A comparison against a value that is not a number is always false, so the pre-trade gate passed on corrupt account data | Remediation plan problem re-probe, 2026-12-07 | verified |
| A debit was treated as proof of defined risk; a probe spread with an uncovered short leg reported 50 dollars of maximum risk on a 50-cent debit | Review finding 1 with deterministic probe, 2026-11-21 | verified |
| A legacy route could close a single option leg, leaving the other side of a spread uncovered | Remediation plan problem section, 2026-12-07 | verified |
| Six paper-execution findings closed in four changes, each fix getting a failing regression test first | Remediation plan status and evidence receipts, 2026-12-07 | verified |
| 31 regression tests failed at the first red run, then passed with their fixes | Remediation plan evidence receipt, 2026-12-07 | verified |
| The full backend suite ended at 2,082 passing with no failures | Remediation plan evidence receipt, 2026-12-07 | verified |
| 18 of 18 mocked-broker probes behaved as expected on the refusal path | Remediation plan evidence receipt, 2026-12-07 | verified |
| One finding escaped because its exit-path browser tests ran only by hand; those tests moved into CI | CI gate change record, 2026-12-19 | verified |
| The fixes merged to the integration branch; production promotion is a separate gated step | Integration branch ancestry check, 2026-12-20 | verified |
| The account is a paper account; the platform has no live-trading path | Remediation plan invariant | verified |
| Who or what produced the original code or the review pass | Not attributed | unpublished (owner gate) |

## Local verification of this slice

- `npm run pretest:ci` passed end to end: model-guide check, public-artifact
  unit tests, container smoke and markers tests, build, public artifact scan
  (10 work files, including the new page).
- `npx playwright test --config playwright.preview.config.js` on the branch
  head: 382 passed, 0 failed.
- Manual sweep of built output and sources for repository, provider, branch,
  file, class, function, PR-number and commit-SHA identifiers: no matches.

Not run locally: the container route check against a real Docker container
(runs in CI) and Firefox/WebKit browsers (known follow-up).
