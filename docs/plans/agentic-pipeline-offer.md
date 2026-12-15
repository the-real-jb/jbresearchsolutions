# Agentic SDLC pipeline as the offer

- Issue: #32
- Branch: `feat/sdlc-pipeline-showcase` from `origin/master` `708af7e`
- Status: In review (PR #34); awaiting owner merge

## Spec

### Visitor problem and desired outcome

A team lead or CTO wants AI agents to do real work across their delivery process without losing control of quality, cost, or release safety. Within one screen they should understand that JB Research Solutions sells a reusable multi-agent SDLC pipeline, orchestrated with Hermes Agent, that he tailors to their stack, domain, risk and release rules. The private trading platform is the reference build that proves it works, not the product.

### Positioning (owner decision, 2026-12-15)

- Full pivot. The hero and a new flagship section lead with the pipeline. QA offers move lower and are reframed as ways to start or as supporting services.
- The pipeline is reusable: a fixed core, plus a layer tailored to each client.
- Refer to the private repository only as "a private full-stack trading platform". Never its name, repository links, paths, or identifiers. The hashed-name tripwire stays.
- Not cleared for publication: specific model or provider names, counts of PRs, commits, plans or logs, named internal artifacts or scripts, persona text. Describe these generically: model strengths ("a frontier reasoning model", "a fast low-cost model", "a code-specialized model", "a different model family from the coder"), artifact kinds ("an active-work dashboard", "a docs-sync agent").
- Owner name (2026-12-15): no personal name anywhere on the public pages. When a person must be referred to, use "JB". Remove "James Bolding" from the hero, the About heading, and the agentic-sdlc case page meta description.
- All new copy below is DRAFT for owner approval and must be listed as such in the PR.

### Evidence behind the draft claims (private, verified 2026-12-15)

- Five delegate profiles (scout, analyst, architect, coder, QA) plus an orchestrating profile, routed by Hermes delegation with worktree isolation. Each profile has its own default model and fallback providers. Architect and orchestrator use a frontier reasoning model; scout uses a fast low-cost model; coder uses a code-specialized model; QA runs on a different model family from the coder.
- Three routing lanes by blast radius: fast path (scout optional, coder, targeted QA), standard (analyst acceptance criteria, coder, QA), high-risk (scout and analyst in parallel, architect design with rollback, coder, full QA with adversarial and security checks).
- Handoffs pass a compact state file (task, lane, branch, base/head SHA, acceptance-criteria IDs, decisions, verification receipts), not chat history.
- Self-documenting record in the reference build: an active-work dashboard (at most two active efforts, the rest parked with a written gate), dated plans whose checkboxes are ticked only after a verified step, session handoff logs, decisions recorded in the PR with a one-line reason, a docs-sync agent that indexes Git changes and stamps audit headers, one canonical agent prompt synced to each coding tool, and shared policy scripts that CI and agents both run so they cannot disagree.
- Releases go through a staging integration branch; promotion to production requires evidence for the exact deployed SHA. Owner-only gates: merge, deploy, secrets, scope.
- This site's own repo uses the same pattern (coordinator, implementer, separate reviewer, owner gate), see CONTRIBUTING.md.

### Scope

Homepage only (`src/`, `public/journal.css`, `index.html` meta, `scripts/render-static-work.mjs`, `tests/`). Out of scope: static case pages under `public/work/` (follow-up), except removing the personal name from `public/work/agentic-sdlc/index.html`, backend, Docker, nginx.

### Section order and draft copy

Anchors in `main > section` order: `hero`, `pipeline`, `tailoring`, `record`, `work`, `progression`, `offers`, `about`, `contact`. Nav links: Pipeline, Work, Engagements, About, Contact.

1. `hero` (`data-testid="intro-section"`, one h1)
   - H1: "An agentic SDLC pipeline, tailored to your team."
   - Deck: "I’m a software quality engineer in Greenville, South Carolina. I build multi-agent delivery pipelines on Hermes Agent: analyst, architect, coder and QA agents, each running on the model suited to its job, with independent checks and a written record at every step. Then I adapt the pipeline to your stack, your risks and your release rules."
   - Primary CTA (`.journal-button`, the only one in the intro, keeps the magnetic behavior): "Plan your pipeline" → `#contact` (mailto when non-interactive).
   - Secondary: "See how it works" → `#pipeline`.
   - Interactive instrument: replace the QA offer box with an illustrative delegation trace in mono (`data-testid="delegation-trace"`), caption "Illustrative trace, not a captured run." Rows: task `fix(api): stale quote after reconnect` · lane `standard`; scout · fast model · file:line map; analyst · balanced model · 4 acceptance criteria; coder · code model · branch + tests; QA · second model family · 4 of 4 met, 1 skip recorded; owner · merge gate. Keep the existing SignalTrace below it.
2. `pipeline` (`data-testid="pipeline-section"`) — H2 "One pipeline, five specialists, one orchestrator." Lead: "Hermes Agent breaks the work down, routes each task to the specialist and model that fit it, and holds every handoff to a written artifact. No agent approves its own work."
   - Lane selector: a radio group labelled "Routing lane" with Fast path / Standard / High-risk (default Standard). Native radio inputs (keyboard arrows work), `data-testid="pipeline-lane-selector"`. Each lane has a one-line description:
     - Fast path: "Typos, single-file fixes, config tweaks. Coder, then targeted QA."
     - Standard: "A new endpoint or UI feature. Analyst writes acceptance criteria, coder builds, QA verifies."
     - High-risk: "Money, auth, schema or concurrency. Scout and analyst in parallel, architect designs with a rollback, full QA with adversarial and security checks."
   - Stations as an ordered list (`data-testid="pipeline-station-<role>"`, roles: scout, analyst, architect, coder, qa), each with: role name, job, "Runs on" model strength, "Hands off" artifact. Stations not used by the selected lane get `data-active="false"` and a visible "Skipped in this lane" label (not color alone). Draft station copy:
     - Scout — "Read-only recon: finds the files, traces the call path, reads the logs." Runs on: a fast, low-cost model. Hands off: exact file:line facts.
     - Analyst — "Turns the request into binary acceptance criteria and edge cases." Runs on: a balanced model. Hands off: numbered acceptance criteria.
     - Architect — "Designs the change, names the risks, writes the rollback." Runs on: a frontier reasoning model. Hands off: a decision record and plan.
     - Coder — "Implements the approved plan in an isolated worktree, tests first." Runs on: a code-specialized model. Hands off: a branch, commits and test output.
     - QA — "Verifies independently: regression, degraded paths, security." Runs on: a different model family from the coder. Hands off: a pass or fail receipt per criterion.
   - Footer line: "The orchestrator runs on a frontier reasoning model and switches providers on failure, so a single outage doesn’t stop delivery. Merge, deploy, secrets and scope stay with a human owner."
   - Without JS (static/noscript render) the list shows all stations and the three lane descriptions as text.
3. `tailoring` (`data-testid="tailoring-section"`) — H2 "Reusable core, tailored to your business." Two columns:
   - "Stays the same": role separation; routing by blast radius; handoffs through written artifacts, not chat history; verification by an agent that didn’t write the code; human owner gates; a record that writes itself.
   - "Tailored to you": agent personas that know your domain (in the reference build, the analyst knows options mechanics and QA tests broker failure modes); model choices and fallbacks that fit your budget and data rules; which checks gate which lane; where the record lives (your tracker, your repo, your docs); what agents may decide alone and what needs a person.
4. `record` (`data-testid="record-section"`) — H2 "The pipeline documents itself." Lead: "Every step leaves something a person or the next agent can check, so work survives a dropped session, a model switch or a new teammate." Items (term + one line): Active-work dashboard (two active efforts at most; everything else is parked with a written gate); Plans with verified checkboxes (a step is ticked only after its check passes); Handoff logs (the next session resumes at the first unmet criterion, not the last chat message); Decisions in the PR (anything not obvious from the diff gets a one-line reason); Docs-sync agent (indexes Git changes, removes stale docs and stamps an audit header); One prompt, every tool (a canonical agent definition is synced to each coding assistant); Shared policy checks (CI and agents run the same scripts, so they can’t disagree). Closing line: "Reference build: a private full-stack trading platform. The same workflow runs this site’s repository."
5. `work` — keep the component; move the `agentic-sdlc` case to the first tab. Heading "Evidence from the reference builds".
6. `progression` — unchanged.
7. `offers` — H2 "Ways to start". Offers:
   - Pipeline Assessment — problem: "You want agents in your delivery process but don’t know where they’re safe." You get: "A map of your current SDLC, the roles, lanes and gates that fit it, and a written pipeline blueprint." Scope: "One team, one repository, about two weeks."
   - Pipeline Build — problem: "You’re ready to run agents on real work." You get: "The pipeline installed and tailored on one repository: agent profiles, model routing, handoff templates, policy checks, and one feature taken end to end as a pilot." Scope: "One repository and a working staging environment."
   - Release QA Sprint — keep current copy (independent check for a release).
   - Services line: "I also take on Playwright and CI automation, AI coding-agent evaluation, k6 load testing, AWS testing and ongoing pipeline tuning." + "Ask about other work".
8. `about` — heading: "JB, founder and quality engineer". Second paragraph: "On a private full-stack trading platform, I run delivery through Hermes Agent with scout, analyst, architect, coder and QA profiles, each on a model chosen for its job. That platform is the reference build for the pipeline I tailor for clients."
9. `contact` — heading "Let’s design your pipeline."
10. `index.html` metadata:
    - `<title>`, `og:title`, `twitter:title` (owner-approved, 2026-12-15): "Agentic SDLC Specialist | JB Research Solutions, a force multiplier"
    - Meta/og/twitter description: "A reusable multi-agent SDLC pipeline on Hermes Agent, tailored to your team: specialized analyst, architect, coder and QA agents with independent checks. Based in Greenville, SC."

### Acceptance criteria

- AC1: At 1440×900 and 390×844 the h1, deck, "Plan your pipeline" CTA are fully in the first viewport; intro has exactly one `.journal-button`; no case record, `dl` or iframe in the intro.
- AC2: `main > section` ids are exactly the order above. Nav shows JB Research Solutions, Pipeline, Work, Engagements, About, Contact and each moves focus to its section.
- AC3: The lane selector is operable by keyboard (Tab to group, arrow keys change lane); selecting Fast path marks scout, analyst and architect inactive with the visible "Skipped in this lane" label; High-risk marks all five active; Standard marks scout and architect skipped.
- AC4: The no-JS fallback (noscript in built `dist/index.html`) contains the hero copy and all five pipeline stations.
- AC5: No horizontal overflow at 390px; reduced motion disables any added transitions; contrast test still passes; new components carry `data-testid` exercised in a behavioral test.
- AC6: `npm run check:public` passes; the string "James" or "Bolding" appears nowhere in built `dist/` output; no model or provider names, private name, private paths or metrics appear in built output (inspect manually; the tripwire is not a full scan).
- AC7: Full `npm run test:ci` passes on Node 22 with tests updated for the new copy and order; no test deleted without a replacement covering the same behavior.

## Plan

- [x] Confirm base `origin/master` 708af7e in isolated worktree `.worktrees/sdlc-pipeline`.
- [x] Coder: implement sections 1–10 and update/add Playwright specs. Commits ae5d7d1, f944ecf (fast-forwarded from the subagent branch). Coder receipt: `npm run test:ci` 47 Chromium + 8 artifact unit tests passed, 0 skips, Node 22.23.5.
- [x] QA (separate agent, different model family): AC1–AC7 all PASS against f944ecf (claude-sonnet QA vs gpt coder). Own run: `npm run test:ci` exit 0, 47 Playwright passed, check:public passed (8 files). Probes: intro fits 1440×900 and 390×844; keyboard lane switching; noscript has all five stations; 0px overflow at 390; grep of dist/src/public for name, model/provider names and private project terms: no hits.
  - [x] QA minor: apply the owner-approved homepage title to `<title>`, `og:title` and `twitter:title`. Commit `27b034d`.
  - [x] QA minor: announce lane changes through a visually hidden polite live region. Playwright verifies keyboard updates and absence in the noscript fallback. Commit `b939fa4`.
  - Fix verification at `b939fa4`: `npm run test:ci` on Node 22.23.5 passed (47 Chromium + 8 artifact unit tests, 0 failed, 0 skipped); `check:public` passed (8 files).
- [x] QA re-check (claude-sonnet) @ 6d96031: title tags and live region verified on all three lanes; noscript clean; AC1–AC7 regression pass; `npm run test:ci` 47 Playwright passed, 0 failed, 0 skipped; no defects.
- [ ] Owner: approve remaining DRAFT copy and merge.

## Handoff

Base 708af7e. Implementation `f944ecf`; QA minor fixes through `b939fa4`; independent re-check passed at `6d96031`. PR #34 is open (closes #32). Remaining gate: owner copy approval and merge. Merge before the model guide (#35), the guides series and the explainer. Follow-up: refresh `public/work/agentic-sdlc/` to the tailored-pipeline framing; link the guides from the homepage once all guide PRs merge.

## Test IDs (owner rule 2026-12-15)

- RED (`023d827`, built preview on port 4181): 2 expected Playwright failures. `getByTestId('contact-us-form')`: `element(s) not found`. The desktop/mobile allowlist diff was missing `contact-us-form` and showed unexpected `record-section` and `tailoring-section`.
- GREEN (`npm run test:ci`, Node 22.23.5, built preview on port 4181): 49 Chromium and 8 artifact unit tests passed, 0 failed or skipped. `check:public` passed (8 files).
- Added `contact-us-form` to the form. Removed `tailoring-section` and `record-section`; their tests now locate named regions. Existing master IDs are unchanged.
