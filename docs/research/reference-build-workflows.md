# Reference build workflows (sanitized)

Source: read-only recon of the private trading platform repository (task AGP-8, scout profile, 2026-12-15). The orchestrator spot-checked the private pointers for the WIP rule, the shared promotion policy, the merged-base build check, the broker protocol test, the read-only QA agent set, the checkbox closeout audit and the paper-trading default; all held. Private file paths, issue and PR numbers, and counts are deliberately left out. Use only the wording below in public copy, and call the project "a private full-stack trading platform".

## 1. Test-first plans (red, then green)
Every feature plan pairs each change with a test written first and shown failing before the code exists. The plan records the red run and the green run as receipts, and a checkbox is ticked only when both are on record. The same pattern regression-tests the policy checkers themselves: run the checker against a scratch fixture and show it fails before the fix and passes after.
Why it matters: where a wrong fill or a stale quote costs real money, a test that was never seen failing proves nothing.

## 2. Spec, then plan, then implementation
Requirements are short design documents with binary acceptance criteria, translated into dated, checkbox-tracked implementation plans. A periodic closeout audit counts open checkboxes in every document and archives stale ones with a written reason, so no document implies work that was never verified. Agents resume unchecked steps instead of starting a competing plan.

## 3. Active-work dashboard with work-in-progress limits
One dashboard file governs active work: at most two feature efforts at a time; everything else is parked with an explicit written gate for resuming it, plus separate maintenance and research lanes. Session handoff notes and milestone and release-readiness trackers record what was proven at each step. New agents read the dashboard first.

## 4. Integration branch and a shared promotion policy
Work happens on short-lived, purpose-prefixed branches in isolated worktrees. Changes integrate on a staging branch that deploys to a staging environment; only reviewed pull requests promote staging to production, after a full regression gate. One policy script, pinned by its own tests, is called by git hooks, CI and agents alike, so all three enforce the same branch-protection, publishing and secret-scan rules.
Why: deployment is automated, so branch roles must be enforced by code, not convention.

## 5. Documentation-only versus code routing
A classifier script decides per pull request whether a change is documentation-only. CI and agents call the same script. It treats agent-instruction files and generated diagrams as code, so nothing slips past the test gates by passing as documentation.

## 6. Risk labels on every change
Every pull request must carry a risk level from low to critical, along with type and area labels. A workflow fills in only missing labels, never overrides a human's label, validates in the same run, and leaves one corrective comment until the metadata is right. Risk level drives review strictness.

## 7. Layered CI with drift and coverage checkers
A fast smoke gate runs on integration pull requests; a full offline regression suite is required for production promotion; and a separate build tests the actual merged staging base, because two individually green pull requests can still produce a broken merge. Custom checkers enforce invariants: every API endpoint is wired into the interface, every rendered component carries a test identifier against a shrinking baseline, the architecture model and generated diagrams match the code, and nothing builds locally that the container build would miss.
Why: each checker encodes a way the system once broke silently.

## 8. One agent definition, every coding tool
Agent and skill definitions live in one canonical place and a tested sync script projects them into each coding tool the team uses. Shared rules sit in one instructions file that each tool-specific file imports. A documentation-sync skill keeps docs and instruction files aligned with the code and stamps audit headers.

## 9. Trading-specific QA
The broker integration is tested against an in-memory peer that speaks the real streaming wire protocol, plus event-loop and fallback tests for reconnects. The default suite runs fully offline with external features switched off; anything that touches a real provider, even a simulated paper order, needs an explicit opt-in flag, and live trading is strictly opt-in. Several browser regression suites and a QA lead script that runs specialist analysts in parallel produce timestamped evidence reports.
Why: trading systems fail at the seams (reconnects, stale quotes, half-finished orders), so QA targets degraded paths and caps the blast radius of a bad run.

## 10. Stricter gates for higher-risk areas
Anything that can spend money or place orders ships behind an operator-enabled flag that is off by default. Order submission passes structural validation, duplicate detection and account-readiness checks before it is sent, and reconciliation reports an unknown state as unknown rather than guessing.

## 11. Personas with hard role boundaries
A read-only recon specialist returns exact code facts; a domain analyst writes testable requirements; an architect owns design tradeoffs; an engineer implements approved plans; an independent QA and security verifier must show evidence. The agents that test the code are declared read-only: they report findings and never fix the code themselves.

## Gaps (do not claim)
- No single "adversarial" test suite; degraded-state coverage is spread across specific tests.
- The paper-trading default is documented and enforced in test configuration, not by a dedicated runtime policy script.
