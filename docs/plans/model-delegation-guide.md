# Model delegation guide page

- Issue: #33 (PR #35)
- Branch: `feat/model-delegation-guide` from `origin/master` `708af7e`
- Related: `feat/sdlc-pipeline-showcase` (homepage pivot, PR #34). This page is a separate PR so the two don't share files; the homepage links to it after both merge.
- Status: In review — independent QA passed; awaiting owner merge

## Spec

### Visitor problem and desired outcome

A team setting up agent delegation needs to decide which model each agent should run on. The page answers: which models each provider offers in Hermes Agent, what each is good at, which SDLC profile would use it, and, through worked documentation examples, why you would send one docs task to a cheap fast model and another to a frontier model.

### Owner decisions (2026-12-15)

- Owner asked for a dedicated page breaking down models and providers by strength, a full list of each provider's models, documentation-delegation examples, and example profile-to-model pairings. This clears model and provider names for this page.
- Providers in scope (orchestrator decision, reversible): the five the owner runs: Anthropic, OpenAI Codex, GitHub Copilot, OpenCode Go, Google Gemini. A note links to the Hermes provider docs for the rest.
- Profile pairings are presented as recommendations, not as a copy of the owner's private configuration. No private project name, paths, or account details.
- No personal name on the page ("JB" if a person must be referenced).
- Every strength claim comes from `docs/research/model-catalog.json` with a source. Benchmarks, prices or context sizes only when the vendor source states them; otherwise omit. Unverified rows are labelled "Hermes catalog only" in the UI, not given invented strengths.
- Catalogs change. Show "Catalog checked: <date>, Hermes Agent <commit>" and note that availability depends on the account plan.

### Route and structure

Static page `public/guides/model-routing/index.html` (same pattern and stylesheets as `public/work/*`), added to `public/sitemap.xml` and the container smoke checks. Sections:

1. H1 "Which model for which job" + lead: delegation lets each agent run on the model suited to its job; the right choice trades depth, speed, cost and independence.
2. "How to choose" — four plain rules: match depth to blast radius; use the cheapest model that reliably passes for high-volume work; give the reviewer a different model family from the author; set a fallback from a different provider.
3. "Profiles and the models they use" — table: profile, job, primary (model · provider), fallback (different provider), why.
4. "Delegating documentation: worked examples" — 5–7 cards: task, send it to, alternative, why, what you give up.
5. "Every model, by provider" — one captioned table per provider: model id, tier, good at, tradeoff, typical profiles, source link. Account-dependent models marked.
6. Footer: catalog date and Hermes commit, "Plan your pipeline" link to `/#contact`, back link to `/`.

### Acceptance criteria

- AC1: Page returns 200 at `/guides/model-routing/` in preview and in the container smoke check; listed in sitemap.
- AC2: Every model in the research JSON for the five providers appears exactly once in its provider table; a test locates each table by role and caption and compares the rendered IDs to the JSON. The guide renders no `data-testid` attributes (empty allowlist).
- AC3: Every "good at" claim has a source link or the "Hermes catalog only" label.
- AC4: Tables are real `<table>` with captions and `scope` headers; usable at 390px without page-level horizontal overflow (tables scroll inside a labelled, focusable region); contrast test passes.
- AC5: `npm run check:public` passes; no "James", "Bolding", private name or private paths in built output.
- AC6: Full `npm run test:ci` passes on Node 22.

## Plan

- [x] BA (AGP-2): verified catalog `docs/research/model-catalog.json` + summary (94bd45f). 122 models: 76 verified-vendor, 35 Hermes-source-only, 11 unverified.
- [x] Orchestrator review. Decisions: keep all 122 ids (owner asked for the full list); Hermes-source-only and unverified rows render "Hermes catalog only" with no strength claim; Copilot and Gemini lists come from a local models.dev cache, so the page says lists depend on account and Hermes version; prices shown only as "vendor list price on 2026-12-15"; recommendations are labelled as recommendations. Open: owner to confirm the five-provider scope.
- [x] Coder: build page, tests, sitemap/smoke entries. Eleven vendor-verified entries have no strength in the catalog; the guide marks that field “Not documented” and retains the tradeoff and vendor sources.
- [x] Coder receipt (ab1d1bf, 878bc67, a95af4d): `npm run test:ci` 50 passed, 0 failed, 0 skipped; container smoke 8/0/0.
- [x] QA (claude-sonnet vs gpt coder) @ a95af4d: AC1–AC6 PASS (own test:ci 50 passed; 390px scrollWidth 390; 0 forbidden-string hits). Fact spot-check defects: D1 major (Hydrogen "escalate to Neon" misreads Google; it says Neon→Carbon), D2 major (Copilot strength text and "GitHub's description" not found at the cited GitHub page), D3 minor (OpenCode Go retention/limit claims unsourced), D4 minor (contrast test doesn't cover the guide), D5 minor (family-wide Anthropic claim attributed to Sonnet; "cheapest" Luna), D6 minor (duplicated price text), D7 minor (source link text "docs.github.com (1)"), D8 minor ("Not documented" label confusing).
- [x] BA QA fixes (D1, D2, D3, D5, D8 data): corrected the catalog in `41174ed`.
- [x] Coder QA fixes (D4, D6, D7, D8 renderer): regenerated the guide with clear missing-claim labels, a labelled group for retiring models, no repeated price labels within a cell, and descriptive source links (`454713b`). Added guide contrast and regression coverage (`8b84b46`); all 122 IDs still match exactly, and the Hydrogen row and API-reference example use the corrected wording. Node 22 `npm run test:ci`: 51 Playwright and 8 public-check tests passed, 0 failed or skipped; drift and public artifact checks passed. Release container smoke: 8 route assertions passed.
- [x] QA: independently re-check the catalog and renderer fixes (see next line).
- [x] QA re-check (claude-sonnet) @ a0fc014: D1–D8 resolved; 6 changed rows re-verified against live sources; own test:ci 51 Playwright + 8 unit passed; public-safety grep clean. Minor R1 (own price repeated in tradeoff text) fixed by the orchestrator in the follow-up commit: own-price phrases removed from 9 tradeoffs, comparisons to other models kept; regenerated; `npm run test:ci` 51 passed, 0 failed, 0 skipped.
- [ ] Owner: approve copy, merge.

## Test IDs (owner rule 2026-12-15)

- RED: The model-routing spec on Node 22 with built preview on port 4182 reported 1 failed and 6 passed. `locator('[data-testid]')`: `Expected: 0`, `Received: 7`. The caption-based catalog parity and heading-based example tests already passed.
- GREEN: Full `npm run test:ci` on Node 22 with built preview on port 4182 passed: 52 Playwright tests and 8 public-check unit tests, 0 failures and 0 skips. `check:model-guide`, the production build, and `check:public` passed. All catalog model IDs still appear exactly once per provider.
- Removed seven test IDs: `model-guide-profiles`, `model-guide-doc-examples`, `provider-anthropic`, `provider-openai-codex`, `provider-copilot`, `provider-opencode-go`, and `provider-gemini`. Kept fragment anchors and ARIA references unchanged.

## PR #35: Documentation example citations

- Finding: Example cards ignored catalog `sources`, leaving the docs-sync retention and quota claims without a clickable citation. The card now shows a labelled, same-tab OpenCode Go docs link with `rel="noopener"` instead of a parenthetical URL.
- RED (`037432d`): `tests/guides/model-routing.spec.js:128` failed with `Error: element(s) not found` for the docs-sync card link to `https://opencode.ai/docs/go` (1 failed).
- GREEN (`8d0f7c0`): Node 22, built preview on port 4185: 53 Playwright and 8 public-check unit tests passed, 0 failed and 0 skipped. `check:model-guide`, `build`, and `check:public` passed (8 public artifacts checked). The guide still has zero test IDs.
