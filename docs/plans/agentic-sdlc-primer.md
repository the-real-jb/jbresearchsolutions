# Agentic SDLC primer page

- Issue: #37
- Branch: `feat/agentic-sdlc-primer` from `origin/master` `708af7e`
- Related: `feat/sdlc-pipeline-showcase` (homepage pivot, QA passed), `feat/model-delegation-guide` (model catalog page). Separate PR; cross-links added once all three merge.
- Status: In review; independent QA passed; merge last, after the guides series

## Spec

### Visitor problem and desired outcome

A prospective client hears "agentic SDLC" and doesn't know what an agent is, why model choice matters, or what they would actually be buying. The primer explains the concepts in plain language, then walks through the delivery flow they would get, using the conversation that produced this page as the worked example for intake and delegation, and a private full-stack trading platform (see `docs/research/reference-build-workflows.md`) for test-first and release examples: the owner describes a feature or uploads a spec; the orchestrating (default) profile parses it, classifies risk, and delegates to specialist profiles; each returns evidence; nothing ships without the owner.

### Owner request (2026-12-15)

Cover at least: what an agent is; what open-weight models are; how orchestration layers help in the SDLC; the intake-to-delegation flow ("I describe a feature or upload a spec, the default profile parses it and decides which profile to hand it to"); a hypothetical full agentic dev team and the profiles that would make it up; what a SOUL.md file is; what AGENTS.md does; improvements an agentic dev team can deliver; how token consumption and delegation are managed to maximize output and minimize cost (compression, model limits, the orchestration layer).

### Orchestrator decisions (reversible)

- Separate page at `/guides/agentic-sdlc/`, static HTML like `public/work/*`, not folded into the homepage (keeps the homepage short) or the model guide (which is a reference table).
- Model and provider names are allowed on this page (owner cleared them for the guides). No personal name ("JB" if needed), no private project name, paths, account details or private repository metrics.
- Configuration numbers below may be published as "an example configuration" with the date; they are the owner's own Hermes settings, not infrastructure. Flagged as DRAFT for owner approval.
- Every factual claim about Hermes features cites Hermes docs (https://hermes-agent.nousresearch.com/docs/...) or the agents.md site; general definitions cite a reputable primary source. No benchmark numbers.

### Evidence: how this setup manages tokens and delegation (private config, read 2026-12-15)

- Routing: an orchestrator profile on a frontier model delegates to named profiles (scout, ba, architect, coder, qa), each with its own default model and ordered fallback providers. Delegation runs in isolated git worktrees; per-child iteration cap 80; orchestrator turn cap 60; code-execution sandbox capped at 50 tool calls per run.
- Cheap models for housekeeping: separate auxiliary models handle compression summaries (a small fast model), approvals, titles and vision, so the expensive model doesn't do clerical work.
- Context compression: on at 50% of the context window by default, with per-model thresholds (e.g. 0.25–0.45, lower for the most expensive models), compressing to about 20% of the window, protecting the first 3 and last 16 messages. Large tool outputs (≥8,000 chars) are proactively pruned to disk once about 24k tokens accumulate, keeping a pointer so the full text can be re-read.
- Prompt caching with a 5-minute TTL.
- Loop guardrails: warn after 2 identical failures, hard stop after 4; stop no-progress loops.
- Bounded memory (3,200 chars notes, 1,375 chars profile) injected each turn; procedures live in skills that load only when relevant. The skill index in the system prompt was cut from about 81k to about 1.8k tokens by quarantining unused skills.
- Model routing by job: fast low-cost model for read-only recon, balanced models for requirements and QA, frontier for architecture and orchestration, code-specialized model for implementation, reviewer from a different model family than the author.
- Handoffs pass a short state file and file paths, not chat transcripts; subagents return summaries, so their tool output never enters the orchestrator's context.
- Three lanes by blast radius so small fixes don't pay for an architect.

### Sections (headings draft; copy from AGP-4)

1. What an agent is
2. Models: closed, open-weight, and why you mix them
3. What an orchestration layer adds to the SDLC
4. From request to release: how a feature moves through the team (worked examples: this conversation for intake and delegation; the trading platform for red/green receipts and staging promotion; render as an ordered flow with the decision point "which lane, which profile")
5. A full agentic dev team (hypothetical: orchestrator, scout, analyst, architect, designer, coder, QA, security reviewer, docs, release manager; job, model tier, hands off, owner gate)
6. SOUL.md: who the agent is
7. AGENTS.md: the rules of the repository
8. What an agentic team improves (and what it doesn't)
9. Keeping token costs down without starving the work
10. FAQ (short) + CTA "Plan your pipeline" → `/#contact`; links to `/guides/model-routing/` and `/#pipeline`.

### Acceptance criteria

- AC1: `/guides/agentic-sdlc/` returns 200 in preview and the container smoke check; in sitemap; one h1; sections 1–10 present in order with stable anchor IDs. Under the owner rule (2026-12-15), tests locate static prose by anchor ID or heading; the primer does not use `data-testid`.
- AC2: Every Hermes-specific claim links to a Hermes docs page (or agents.md) and the link target was checked to exist (record in the research file).
- AC3: Copy reads at a general business level: no undefined acronym on first use; each section opens with a one-sentence plain answer.
- AC4: No "James"/"Bolding", private project name, local paths, or private repository metrics in built output; `npm run check:public` passes.
- AC5: Keyboard and 390px: no page-level horizontal overflow; in-page table of contents with working anchors; contrast test passes.
- AC6: Full `npm run test:ci` passes on Node 22 with a new spec `tests/guides/agentic-sdlc.spec.js`.

## Plan

- [x] BA (AGP-4): draft copy `docs/content/agentic-sdlc-primer.md` with sources and link checks (77388d8; revisions afa4359, 4a22197, 1dd01b9).
- [x] Orchestrator: review copy against evidence and privacy rules.
- [x] Coder: build static page, tests, sitemap/smoke entries (f84339b, 892b594; QA fixes dfe8847, 06aa71d, 69ad83d).
- [x] QA (different model family from coder): AC1–AC6 plus fact spot-check. First pass @ f5764c0: AC1–AC6 pass with notes; 8 sources supported; minors fixed in dfe8847–69ad83d. Second pass @ 8ad3cba: pass with notes; iteration claims match the section 9 history; the public-artifact check extension weakens no rule and its new test fails on the old script and passes on the new one; 49 Playwright and 9 public-check tests passed. Minors fixed in b4522f9 (FAQ timing claim dropped; trial described precisely; setup-evolution.md added). Orchestrator re-run `npm run test:ci`: 49 passed.
- [ ] Owner: approve DRAFT copy, merge. Owner approved the setup-history figures and copy on 2026-12-15. Merge last, after the homepage, model guide and guides series. Deferred: the artifact checker skips symlinked directories under guides/ (low risk).

## Test IDs (owner rule 2026-12-15)

- The owner's “When to add a test ID” rule in `.github/.agents/skills/playwright-cli/references/element-attributes.md` reserves `data-testid` for critical automated test paths whose components lack a reliable semantic locator. Removed 11 attributes from the primer; the tests use stable anchor IDs and headings while still checking section order, keyboard focus from the table of contents, and the iteration subsection's placement in section 4.
- RED (test commit `d0a878d`): built-preview Chromium on port 4184 reported 5 passed, 1 failed. At `tests/guides/agentic-sdlc.spec.js:37`, `locator('[data-testid]')` expected 0 and received 11.
- GREEN: `npm run test:ci` on Node 22.23.5 with the temporary port 4184 preview config passed all 50 Playwright tests (including all 6 primer cases) and all 9 public-check unit tests. The build and public artifact scan also passed (8 work files and 1 guide HTML file).

## FIX-40: Container smoke marker receipt

- RED (`baed2de`): `npm run test:container:script` passed all 3 mock smoke tests, but the new served-source check reported 5 passed, 1 failed: `not ok 4 - /guides/agentic-sdlc/ has its container smoke marker in the served source`. At `scripts/test-container-markers.mjs:25`, `public/guides/agentic-sdlc/index.html` was missing `data-testid="primer-what-is-an-agent"`.
- GREEN (`325db1c`): The smoke script and mock now use the existing `id="what-is-an-agent"` anchor. `npm run pretest:ci` on Node 22.23.5 passed all 18 Node tests (9 public-check, 3 smoke, 6 markers), the build, and `check:public` (8 work files and 1 guide HTML file). The full built-preview Chromium suite passed all 50 tests on port 4187; the temporary config was removed.
- Docker: Built the release image and ran `npm run test:container:routes` against real Nginx on an ephemeral localhost port. All six expected routes returned 200, including `/guides/agentic-sdlc/`; `/jbr-intentionally-missing-route` returned 404. The deferred symlink-directory note is unchanged.

## FIX-40b: Merge master after #35 and #39 (2026-12-15)

- Merge `99fd868`: conflicts in `package.json`, `public/sitemap.xml`, `scripts/check-frontend-container.sh` and `scripts/test-frontend-container-smoke.mjs`. Resolved as a union: master's `pretest:ci` (adds `check:model-guide`) plus this branch's marker scripts; all guide routes kept in the sitemap and both smoke lists.
- Found after the merge: the guide scan added in this PR failed `check:public` on the merged guides. `model-routing` and `self-hosted` cite vendor docs under `/api/` paths (developers.openai.com, docs.ollama.com) and the public llama.cpp repository on github.com. The earlier "all current guide pages pass" note was checked before those guides were on this branch.
- Owner decision (2026-12-15): guides only. The API-route and backend/frontend-route rule ignores absolute links to other hosts. The GitHub rule flags only the owner's account. Local-path, credential and explorer-model rules are unchanged, and work pages keep every original rule.
- RED (test commit): `node --test scripts/test-check-public-artifacts.mjs` reported 11 passed, 1 failed: `not ok 9 - allows guide citations that link to external vendor and project docs`, exit code `actual: 1`. Guard tests 10 (relative and own-site `/api/`, `backend/routes/`, owner GitHub repo, `/Users/` inside an external link) and 11 (work pages keep strict rules) passed before and after the change.
- GREEN: 12/12 public-check tests. `npm run test:ci` on Node 22.23.5: 12 public-check, 4 smoke and 13 marker tests passed; `check:public` passed (8 work files, 7 guide HTML files); 79 Playwright passed, 0 failed, 0 skipped.
- Docker: release image on real Nginx; all 13 expected routes returned 200 (homepage, work, all seven guide pages, robots, sitemap), and the missing route returned 404.
- Integrated links: 230 internal links in built HTML, 0 missing pages or anchors; homepage anchors `#contact`, `#pipeline` and `#work` exist.
