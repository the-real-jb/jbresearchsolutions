# Agentic guides series: risks, self-hosting, guardrails, token costs

- Issue: #36
- Branch: `feat/agentic-guides-series` from `origin/master` `708af7e`
- Related, unmerged: `feat/sdlc-pipeline-showcase` (homepage), `feat/model-delegation-guide` (`/guides/model-routing/`), `feat/agentic-sdlc-primer` (`/guides/agentic-sdlc/`). Cross-links between pages are expected to 404 until all merge; a follow-up PR adds homepage links.
- Status: In review; independent QA passed; merge after the homepage (#34) and model guide (#35)

## Owner decisions (2026-12-15)

- Brand voice: "I" is fine because JB offers the services; "we at JB Research Solutions" is also acceptable. Use "I" consistently within a page.
- The owner's current Hermes setup may be published as an example, including how it has changed over time and that it will keep changing as models and capabilities change. Position this as where JB Research Solutions helps: navigating an ecosystem that changes monthly.
- Contracts and NDAs are available where needed.
- Delivery speed is bounded mainly by the token budget a client is willing to spend, not calendar time. Say so; do not promise timelines beyond the homepage offers.
- The workflow is fully customizable and not tied to the owner's models or providers.
- Primary evidence is the private trading platform's workflows (a complicated system), not this website. Sanitized descriptions come from recon task AGP-8 into `docs/research/reference-build-workflows.md`; the orchestrator verifies each pointer before use. Copy already drafted from website examples gets a revision pass against that file.
- The workflow is test-driven: acceptance criteria become tests first; they must fail (red) before implementation; the coder agent works until they pass (green); QA validates independently; the owner releases. Evidence: in the private reference build, most dated implementation plans include an explicit "write the failing test, confirm it fails" step. Do not claim this website's own redesign was done test-first. Applies to the guardrails page (as a gate), the risks page ("tests written after the code"), and the primer (section 4 flow and section 8) — primer change queued as AGP-4-TDD after AGP-4-REV returns.
- Rename the adoption guide to Risks and describe risks teams can anticipate and manage. Keep risk 2.4 as owner experience, introduced with "In my experience".
- No personal full name; "JB" if needed. No private project name, paths, account details, or repository metrics. Model and provider names allowed. No API keys, hostnames or infrastructure details.
- Every factual claim about tools, hardware or industry data needs a cited source (Hermes docs, vendor docs, model cards, standards bodies, or a named survey/report with year). The owner's own experience is evidence when labelled as such ("in my own setup..."). No invented statistics.

## Pages (static HTML, same pattern as `public/work/*` and `public/guides/agentic-sdlc/`)

1. `/guides/` — hub listing all guides (model routing, primer, and the four below) with one-line descriptions.
2. `/guides/risks/` — Risks of adopting agentic development, and how to manage them, with risks for enterprises, small businesses, and both. Each item has: The risk (one plain sentence), How it shows up, Why it happens, How to reduce it, and How I help. Close with the ecosystem-change point and contact CTA.
3. `/guides/self-hosted/` — "Your models, your hardware": the workflow is not tied to any provider; mixing hosted and self-hosted; how to build a fully self-hosted agentic dev team (inference servers, open-weight model choice per role, hardware sizing ranges from model cards/vendor docs, connecting them to an orchestrator via an OpenAI-compatible endpoint, what you give up), and a staged path to get there.
4. `/guides/guardrails/` — Gates that stop runaway agents: cost/iteration caps, loop guards, tool-call limits, approval prompts and unattended-mode blocks, worktree isolation, least-privilege tools, independent QA, owner gates for merge/deploy/secrets, policy checks shared by CI and agents, escalation after three failed correction cycles. For each: what runaway it prevents and an example setting.
5. `/guides/token-costs/` — Where tokens go: system prompt, persona and repo rules, memory, skill index, tool and MCP schemas, plugins, conversation history, tool output, subagents. How skills, plugins, MCP servers and add-ons each add standing token cost to every turn, and how my approach reduces it (load skills on demand, quarantine unused skills, defer tool schemas behind a search tool, bounded memory, compression, pruning, caching, cheap auxiliary models, summaries-only from subagents, routing by job), with the owner's setup as the example and its change over time.

The primer's section 9 stays as a short summary and links to `/guides/token-costs/`.

## Acceptance criteria

- AC1: Each page returns 200 in preview and in the container smoke check, is in the sitemap, and has one h1. Each guide has a table of contents with working anchors and stable section IDs. Per the 2026-12-15 owner rule, use test IDs only on critical automated-test paths when role, accessible name, label, or heading is not reliable. The static hub and these four guides use semantic locators or existing anchor IDs instead.
- AC2: Every non-owner-experience factual claim links a source recorded in `docs/research/<page>-sources.md`, with the link checked.
- AC3: Each section opens with a one-sentence plain answer; acronyms defined at first use; no hype words.
- AC4: Each page ends with a "how I help" block and the "Plan your pipeline" CTA to `/#contact`.
- AC5: No "James"/"Bolding", private project name, local paths, secrets or private metrics in built output; `npm run check:public` passes.
- AC6: No page-level horizontal overflow at 390px; tables in focusable scroll regions; keyboard TOC works.
- AC7: Full `npm run test:ci` passes on Node 22 with `tests/guides/series.spec.js`.

## Plan

- [ ] BA AGP-6: copy for risks + guardrails, with sources.
- [ ] BA AGP-7: copy for self-hosted + token costs, with sources; includes setup evolution timeline from the owner's sanitized config history.
- [ ] Orchestrator: review copy for evidence and privacy.
- [x] Coder: build hub + four pages, tests, sitemap/smoke.
- [x] QA (different model family): AC1–AC7 plus fact spot-check.
- [x] Owner: approve guide copy and the Risks direction.
- [x] Coder AGP-10: rename the guide and reframe the copy around risks and mitigations.
- [ ] Owner: merge.

## Verification receipts

- Build (AGP-9, coder gpt): d1d7f05, fda224f. Coder: `npm run test:ci` 53 passed; release image 200 for five routes; 45 external citations returned 200.
- QA (claude-sonnet) @ fda224f: AC1–AC7 pass with notes; 20 citations fact-checked, all supported; two majors (receipts over-attributed to the trading platform; three-cycle escalation unsourced) and minors (unverified owner claims, wording, jargon, gate openers).
- Orchestrator verified the flagged owner settings in `docs/research/owner-config-verification.md` (3322225 and 442e97b).
- Fix: 442e97b (coder edits recovered from its interrupted run, sources added by the orchestrator). Orchestrator run: `npm run test:ci` 53 passed, 0 failed, 0 skipped; forbidden-string grep of public/guides and dist/guides clean.
- QA re-check (claude-sonnet) @ 442e97b, run interrupted after its checks: own `npm run test:ci` 53 passed; both majors and all listed minors resolved with file:line evidence (attribution, three-cycle escalation, owner claims, lane/scout claims, "four different models", "in my experience" phrasing, skills example figure, 3.6 cross-reference, jargon at first use, gate openers). The gpt-oss link label and the forbidden-string grep were confirmed by the orchestrator.
- AGP-10: Node 22 `npm run test:ci` passed (54 Chromium and 8 public-check tests); container script unit tests passed (3). Release-image smoke served `/guides/risks/` as 200 and returned 404 for the former route. Old-name and forbidden-string scans were clean. HTML and Markdown matched across all 17 risks and their 85 fields; all 13 external citation occurrences were preserved.
- Owner (2026-12-15): approved the work; asked to rename Pitfalls to Risks with a risk narrative; 2.4 kept as "in my experience".
- QA (claude-sonnet) @ 6cf9726: pass with notes; every citation, figure and date preserved; markdown and HTML in sync; no "pitfall" leftovers; 54 passed. Minors fixed in 0d7b711 (2.6 states the condition; 4.3 phrased "in my experience"); orchestrator re-run `npm run test:ci` 54 passed. Deferred: other guides don't cross-link to Risks (none linked Pitfalls before).

### Test IDs (owner rule 2026-12-15)

- RED (`51fb1d6`): Built-preview Chromium on port 4183 reported 5 failed and 10 passed. At `tests/guides/series.spec.js:51`, the new assertion expected 0 `data-testid` attributes and received 7 on `/guides/`, 6 on `/guides/risks/`, 20 on `/guides/guardrails/`, 6 on `/guides/self-hosted/`, and 7 on `/guides/token-costs/`.
- GREEN (`d118992`): Removed all 46 attributes without changing other HTML. The spec uses landmarks, links by name, and existing section anchor IDs. On Node 22.23.5, `npm run test:ci -- --config playwright.preview.4183.config.js` passed: 59 Chromium tests (15 for the series), 8 public-check unit tests, the production build, and `check:public`. No failures or skips. The temporary preview config was removed before commit.

### FIX-39: Container smoke markers

- RED (`1d8b164`): `npm run test:container:script` reported 3 passed and 1 failed. The new check reads each `200` marker from `scripts/check-frontend-container.sh` and compares it to the source Nginx serves. Failure lines:
  ```text
  /guides/: data-testid="guides-hub" not found in public/guides/index.html
  /guides/risks/: data-testid="guide-risks-how-i-help" not found in public/guides/risks/index.html
  /guides/guardrails/: data-testid="guide-guardrails-how-i-help" not found in public/guides/guardrails/index.html
  /guides/self-hosted/: data-testid="guide-self-hosted-how-i-help" not found in public/guides/self-hosted/index.html
  /guides/token-costs/: data-testid="guide-token-costs-how-i-help" not found in public/guides/token-costs/index.html
  ```
- GREEN (`e960312`): Switched the hub to its `<h1>Guides</h1>` and the four guides to their existing `id="how-i-help"` anchors. Updated the mocks without adding test IDs to any page. Node 22.23.5 `npm run test:ci -- --config playwright.preview.4186.config.js` passed: 59 Chromium tests, 4 container script unit tests, 8 public-check unit tests, the production build, and `check:public` (8 files). No failures or skips. Removed the temporary config before committing this receipt.
- Docker 29.8.2 built the release image from `e960312`. `npm run test:container:routes -- 32778` passed: 10 expected `200` responses, including the hub and four guides, and one expected `404` for `/jbr-intentionally-missing-route`.
