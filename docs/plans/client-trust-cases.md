# Client trust case study and offer funnel fixes

Status: In progress. Slice A lives on `fix/offers-funnel` and this plan is the
first commit of slice B on `feat/execution-risk-case`. The 2026-12-20
client-perspective audit (chat session) produced the gaps; this plan carries
the two slices the owner picked.

## Visitor problem

A prospective client believes the homepage concept but cannot find proof on
the site that independent checking catches real defects. Every published case
shows honest process records, but none shows a check catching a bad change
before money or trust was lost. Separately, the three offer CTAs open the
visitor's mail client (`mailto:`) instead of leading to the contact form, so
the promised contact path breaks exactly at the moment of decision.

## Slice A: offer funnel (branch `fix/offers-funnel`)

Spec: the three "Ask about [offer]" CTAs link to `#contact` and prefill the
contact form's message with the offer name instead of opening a mail client.
Keep the mailto option visible in the contact methods list (already present).
Add the deal-terms line "Contracts and NDAs are available where needed" to the
offers section; this wording is already public on the guide pages, so the
change is placement, not new promise. Prefill is progressive enhancement: with
no JavaScript the links still scroll to the contact section.

Acceptance:

- Each offer CTA has `href="#contact"` and clicking it scrolls to the contact
  form and fills the message textarea with the offer name.
- Prefill never overwrites text the visitor already typed.
- The regenerated no-JS fallback contains the new hrefs.
- `tests/work/work.spec.js` re-pointed from the mailto assertion; the
  services line spec is unchanged.

## Slice B: execution risk review case (this branch)

The story, sanitized for publication: a private full-stack trading platform's
paper-trading stack passed an independent review that found eight findings,
five of them high severity. The most striking: a pre-trade risk gate compared
its check against a value that was not a number, and such a comparison is
always false, so corrupt account data satisfied a gate meant to block unsafe
orders. Six paper-execution findings were then closed in four PRs, each
getting a regression test that failed before its fix (31 failing tests at the
first red run). The full backend suite ended at 2,082 passing with zero
failures. One finding later escaped to the integration branch because its
browser tests ran only by hand, so those tests now run in CI on every change.

Position in cases.js: second, after the agent-assisted SDLC workflow case.
The index opens with the workflow story, then shows checks catching real
defects. Owner may reorder at the copy gate.

### Sanitized evidence summary

| Public claim | Sanitized source (see docs/research/execution-risk-review-sources.md) |
| --- | --- |
| Independent review of the paper-execution stack found 8 findings, 5 high | Reference build review record, 2026-11-21 |
| A NaN comparison is always false, so the pre-trade gate passed on corrupt data | Remediation plan problem re-probe, 2026-12-07 |
| A debit was treated as proof of defined risk; a probe reported $50 max risk at a $0.50 debit with an uncovered short leg | Review finding 1, 2026-11-21 |
| A legacy route could close one leg of a spread | Remediation plan, 2026-12-07 |
| Six findings closed in four PRs, each with a failing regression test first | Remediation plan status + evidence, 2026-12-07 |
| 31 tests failed at the first red run; full suite 2,082 passing after the last fix | Remediation plan evidence receipts |
| Exit-path browser tests moved into CI after an escape | CI gate change, 2026-12-19 |
| Fixes merged to the integration branch; production promotion is separate | Integration branch check, 2026-12-20 |

Not published: repo, remote, branch, file, class or function names; PR or
issue numbers; provider or broker names; any account identifier. The
private claim ledger with exact refs lives outside this checkout.

### Draft copy

Case page `/work/execution-risk-review/` follows the contact-recovery
structure: hero band with context line "Reference build review, November
2026", a three-item risk path record strip, What failed, What changed, How I
verified it, a "What the checks prove" note, closing band. cases.js entry:

- title: "The risk checks passed. The numbers weren't real."
- before: a pre-trade risk gate compared its check against a value that was
  not a number; that comparison is always false, so corrupt account data
  satisfied a gate meant to block unsafe orders.
- change: six findings each got a regression test that failed first, then a
  fix; non-finite values are rejected, unknown risk blocks the order, closes
  are verified against real fills.
- evidence: review probes confirmed corrupt values passed pre-trade checks
  (fail); 31 new regression tests failed first, then passed with the fixes
  (pass); the full backend suite passed with zero failures after the last
  fix (pass).
- limits: fixes merged to the integration branch, production promotion is a
  separate gated step (unverified); the checks reject this class of bad
  input, they do not prove every defect was found.

All copy above is DRAFT for owner approval and is listed in the PR.

### Binary acceptance criteria

1. `/work/` shows five records in cases.js order; the new record has
   Before/Change/Evidence/Limits fields, valid statuses, and a "Read the
   execution risk review case study" link; record count specs re-pointed, not
   deleted.
2. `/work/execution-risk-review/` serves 200 with the hero band, context line
   "Reference build review, November 2026", prose in the 65 to 72ch measure,
   and a 1440px closing band with "Discuss your release" and "Back to the
   case files".
3. The case-text hash fixture gains the new route; the other four hashes are
   unchanged.
4. sitemap.xml gains the route; the container smoke script checks the route
   and its response marker; the markers test lists five case routes.
5. No horizontal overflow at 320 and 390; links keyboard reachable; no new
   data-testid on a static prose page.
6. Public safety: the hashed-name tripwire and a manual grep of the built
   output find none of the private identifiers listed above.
7. `npm run build`, `npm run check:public`, the focused work specs and the
   full Playwright suite pass on the branch head.

### Risks

- Merge order: both slices regenerate `public/work/index.html` and the
  no-JS fallback in `dist/`. Whichever merges second must regenerate from
  the combined tree or the build drift check fails on master. This branch
  stacks slice A so its head is consistent; merge A first, then this PR.
- The new record lengthens `/work/`; it takes the second position and adds
  one screen of scroll. Reversible by reordering cases.js.
- Attribution: the case describes an independent review pass without
  claiming who or what produced the original code or the review. A stronger
  agent-attribution line is parked for explicit owner confirmation only.
- The text-hash fixture pins all five case pages; an unexpected hash change
  on an existing page means copy drifted and must be investigated, not
  re-baselined silently.
- If the owner rejects the DRAFT copy at review, only the copy blocks the
  merge; the route, tests and regen mechanics stay.

## Test-first record

- Slice A red: re-pointed offer CTA spec fails against the mailto hrefs.
- Slice B red: new route 404s and record counts expect five before the page
  and cases.js entry exist. Red outputs recorded in the PRs.
