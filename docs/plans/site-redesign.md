# Site redesign: Signal room design system across every page

Status: plan approved by the owner (2026-12-15). Frontend-design review returned APPROVE WITH CHANGES; the changes are folded in below (see "Design review changes"). Two styling questions from the review were decided on 2026-12-18 (see "Owner calls on the review questions").
Issue: #46.
Branch: docs/site-redesign-plan (this plan only). Each slice below gets its own issue, branch and PR from current origin/master.
Base: origin/master 8d383ec. PR #40 (agentic SDLC primer) is open and must merge first; its guide page is in scope for slice 6.

## Outcome (2026-12-20)

Delivered. All six slices merged to master, and #46 is closed. The record of what shipped is in the PRs; the planning text below is kept as written.

| Slice | Issue | PR |
| --- | --- | --- |
| 1. Tokens and fonts | #50 | #53 |
| Amber and radius check hardening | #51 | #60 |
| 2. Shared chrome | #54 | #61 |
| 3. Portfolio index at `/work/` | #55 | #62 |
| 4. Home | #56 | #63 |
| 5. Case pages | #57 | #64 |
| 6. Guides, explorer and whole-site calibration | #58 | #65 |

AC1 to AC12 were verified on the integrated build. The evidence table is in the #65 description. Verification ran in Chromium only.

Follow-ups outside this plan: #66 (social card and og:image alt), #67 (contact toast copy), #68 (Firefox and WebKit run), #59 (amber check for oklch, color-mix and color()) and #28 (exact sitemap check).

## Owner decisions (2026-12-15)

- Split pages. The landing page sells; the portfolio holds the proof. The audit's finding that the homepage reads like one long document stands.
- Visual direction: "Signal room v2". Dark, muted, never white. Mint marks the agents; amber marks the human (the release owner).
- Headline A: "Ship AI-written code you can actually trust." (DRAFT copy, owner approval per line still applies.)
- Primary CTA goes to the contact form.
- A concept demo on the homepage is approved, provided it is labelled as a concept and not a recorded run.
- The new styling must carry across every page: home, portfolio, case pages, explorer and guides.

Reference screenshots of the approved mockup are in `docs/plans/site-redesign/`. The interactive mockup HTML stays outside the repo (owner's local design folder) so this branch stays doc-only.

## Owner decision (2026-12-30): new palette and themes

This replaces the colours and the closing band described below. The rest of the plan stands.

- Palette: graphite and signal orange, chosen by the owner on 2026-12-31 from the same three mockups. It replaced cobalt and tangerine. Orange marks the agents and the main actions. Blue marks the human decision only, as amber did.
- The home hero, the closing bands and the footer set their own tokens. The hero is graphite in the light theme and burnt orange in the dark one. The bands and footer are graphite in both.
- `/work/` ends with an AI news strip, chosen by the owner on 2026-12-31. It shows the three newest entries from `docs/research/ai-news.json` at build time, so the page makes no outside requests.
- Type scale: 62px page headings, 38px section headings, 22px items, 17px body, 15px details, nothing under 14px. This replaces the 112/72/60 scale below.
- Emphasis has two levels. Loud is a filled orange control, once per section: Contact in the header, the first offer, the main work link. Quiet is the soft tint (`--accent-soft`) on the current page, or an outline button.
- Buttons use the 8px radius. Pills remain for status labels only.
- Themes: every page has a light and a dark theme. The first visit follows the system setting. The header switch overrides it and the choice is kept in the browser's local storage. Without JavaScript the page follows the system setting and the switch is hidden.
- Token values live in the theme block at the top of `public/journal.css`. `--human-fill` is new: solid fills use it, while `--human` is for text and lines. `render-site-chrome.mjs` copies the block and `theme.js` into the explorer, whose CSP blocks external files.
- The angled closing band and its line are gone. The band is now a flat graphite section.

## Problem

Audit findings (homepage, master 8d383ec, 1440/768/390): 8,283px tall at desktop (12.6 phone screens), 1,218 words, nine sections with identical treatment, mechanism before benefit, a self-disclaiming hero illustration, a lane selector with no visible effect, an embedded explorer that scrolls inside the page, weak surface separation, five corner radii, no header CTA, and a generic dark-plus-mint AI-tool look. Contrast, minimum text size, overflow and tap targets all passed.

## What already helps

All 13 static pages under `public/` load `/journal.css`, and all but the explorer also load `/work/case-study.css`. Guides add `/guides/guides.css` (model routing uses `/guides/model-routing/guide.css`). The homepage SPA uses the same `journal.css` tokens. A token change in `journal.css` therefore reaches every page at once, which is both the main lever and the main risk (see Risks).

## Design system (from the approved mockup)

Tokens, named by role. Values are the mockup's starting point; slice 1 tunes them against a contrast table before shipping.

| Role | Token | Value |
|---|---|---|
| Page | --surface-0 | #141814 |
| Band (closing/contact) | --surface-band | #1D241E |
| Panel | --surface-1 | #20261F |
| Raised control | --surface-2 | #2B332A |
| Hairline | --separator | #343E36 |
| Text | --text-1 / --text-2 / --text-3 | #E8EAE3 / #A8B2AA / #959F97 (text-3 raised from the mockup's #7E8981, which fails AA on band, panel and raised surfaces) |
| Control edge | --control-edge | TBD in slice 1; at least 3:1 against the control fill and the surface behind it (the mockup's input and unselected-card borders measure about 1.6:1) |
| Focus ring | --focus-ring | TBD in slice 1; visible against every adjacent colour |
| Ink on fills | --on-accent / --on-human | #10130F unless slice 1 measures otherwise |
| Agents (accent) | --accent | #6FD3BE |
| Human (release owner) | --human | #E0B252 |
| Status pass/fail/unverified | existing --status-* | pass and fail unchanged; unverified moves from #D8B25C to a neutral labelled badge, because it is visually almost the same as the human amber. Always paired with a text label |

Rules:
- Amber is reserved for the human: the approval promise, the human gate, the approve action. It never decorates.
- Radius scale: 8 (inputs), 14 (cards, controls), 22 (frames and consoles), pill (buttons and tags only).
- Type (owner decision): Archivo (variable, width and weight axes) for display and headings; Atkinson Hyperlegible Next (already self-hosted) for body text. Archivo is self-hosted as WOFF2 with its OFL license, Latin subset, `font-display: swap`, preloaded. Martian Mono stays only for real code or captured artifacts. The former display face is retired in slice 1.
- Heading scale: display 112/72/60 with tight width (wdth 70-74), section h2 60, h3 20 to 30. No more eight identical 60px headings on one page: each page gets one display heading and section headings below it.
- No all-caps eyebrows, no middle-dot meta strings, no decorative monospace, no arrow-suffixed links.

Components (shared, defined once in `journal.css`, used by the SPA and static pages):
- Site header: wordmark with signal dot, nav "How it works, Work Portfolio, Guides", and a Contact button. `aria-current` on the active page or section.
- Hero band: optional audience pill, display heading, lead, CTAs, optional promise strip; blueprint grid and glow background.
- Seam: the labelled section divider (hairline, diamond end markers, centered pill label).
- Closing band: angled edge with a mint line, lighter surface; used for contact and page endings.
- Console frame: window-style frame for demos, records and the explorer link card.
- Option card: large clickable card with icon, title, example and action text; radio group semantics with arrow keys.
- Record: label/value list for Before, Change, Evidence, Limits and the release record.
- Footer.
- Mobile menu: below the nav breakpoint the header shows a menu button. It closes with Escape and returns focus to the button. The mockup hid the links with no replacement.

Reading and state spec (needed for case pages, guides and the explorer; reuse existing patterns where they work, and do not put every artifact in a console):
- Surfaces: map the existing inset and raised surfaces onto the new tokens. Agent tint and human tint are defined as tokens, not ad hoc alphas.
- Links: prose links stay underlined, with default, visited, hover and focus states defined.
- Buttons and forms: default, hover, focus, disabled, pending, error and success. The real contact handler and its states stay; the mockup's fake submit is not copied.
- Long-form: prose measure 65 to 72ch, table of contents, captions, inline code and code blocks, callouts, and captioned tables with contained, keyboard-scrollable overflow.
- Status badges are labelled. Tabs are distinguished from pressed toggles.
- Explorer: SVG node, edge and focus styles, zoom controls, inspector, ledger, and its text equivalent.

Typography guidance:
- Home display: Archivo 750 to 780 at width 70 to 74.
- Article and guide headings: less compression and looser leading than Home.
- Body: Atkinson Hyperlegible Next 400 at 17 to 18px, line-height about 1.6.
- The repo ships Atkinson 400 only. Slice 1 adds a real bold face if bold body text is used, instead of relying on synthesized bold.
- Refit the Archivo fallback metrics, then check delayed-font CLS, heading wraps and fold placement with the real pairing. The mockup used Archivo for body text, so its line wraps do not validate this pairing.

## Information architecture

- `/` Home (sells): hero, seam, concept demo, short engagement entry (three ways to start, one line each), closing contact band. Target at most about 4,500px at desktop and 650 words.
- `/work/` Work Portfolio index (new, proves; nav label "Work Portfolio"): case summaries in the record format, each linking to its case page; the repair progression and the architecture explorer are introduced here as artifacts, not embedded on Home.
- `/work/<case>/` four existing case pages, restyled.
- `/work/architecture-reference/explorer/` standalone explorer, aligned to the tokens.
- `/guides/` and six guide pages plus the primer from #40, restyled.

Inbound links: case and guide pages carry 17 links to `/#work` and `/#contact` (counted on master 8d383ec). `/#contact` stays. `/#work` links are updated to `/work/` in slice 3 (portfolio), and Home keeps an element with `id="work"` (the portfolio teaser) through and after the slice 4 cutover, so old bookmarks still land somewhere sensible.

## Slices (one issue and PR each, test-first, merge in this order)

1. Tokens and fonts. Replace `journal.css` tokens with the table above, self-host Archivo, set the radius and heading scale, keep every page's layout. The explorer does not load `journal.css` and its CSP (`style-src 'unsafe-inline'`) would block it, so slice 1 also maps the explorer's local palette and inline SVG colours to the new token values inside the page. Gate: contrast walk on every page in every interactive state (including hover, selected, alpha and gradient backgrounds and form states), control edges at least 3:1, no overflow at 320/390/768/1440, font bytes and CLS measured against base. Touches every page, so screenshots of all 14 routes before and after go in the PR, and the review set must include a case page, a table-heavy guide and an explorer state, not just Home.
2. Shared chrome. New header (Contact button, aria-current, mobile menu), footer, seam and closing band components; applied to the SPA and all static pages, and the explorer's own header. Slice 2 generates static header and footer blocks from one renderer and commits the output so the Vite dev server and production serve the same markup without JavaScript. The build checks for drift; the model-routing generator uses the same renderer, and the explorer inlines the shared rules and script to preserve its CSP.
3. Portfolio index. New `/work/` page in the record format; case summaries move here from Home; progression and explorer introduced as artifact cards; sitemap, container smoke check and marker test updated. This slice owns re-pointing the 17 `/#work` links to `/work/`. Merges before slice 4 so no proof is lost from the site at any point.
4. Home rebuild. Hero, concept demo, engagement entry, closing contact band; removes Signal trace, Pipeline list, Tailoring, Record, WorkSample, Progression and the explorer embed from Home; updates title, og and twitter meta and the static no-JS fallback.
5. Case pages. `case-study.css` restyle to the record and console components; consistent hero band and closing band on all four.
6. Guides and explorer. `guides.css` and `model-routing/guide.css` restyle; primer page (after #40); explorer chrome aligned to tokens. Then a whole-site calibration pass and dead-CSS cleanup.

Each slice: spec ACs in its plan section, failing test first, implementation, independent QA on a different model family from the coder, AI review, owner merge.

## Acceptance criteria (whole site, after slice 6)

- AC1: Every route in the sitemap uses the shared header, footer and tokens; the header has a Contact button on every route and viewport.
- AC2: 0 WCAG AA contrast failures across visible text on every route, including each interactive state (demo steps, option cards, tabs, open mobile menu).
- AC3: No horizontal overflow at 320, 390, 768 and 1440 on any route; tap targets at least 44px at narrow widths (the mockup's 40px Contact and release buttons and 36px Replay button must grow); no main text under 14px, including status badges (13px in the mockup).
- AC4: Amber appears only on human-approval elements. The test checks text and background colours, tints, borders, gradients and SVG fills and strokes, not just exact token matches.
- AC5: Visible container and button radii are within {8, 14, 22, pill}.
- AC6: Home at 1440x900 shows the headline, primary CTA and the start of the promise strip without scrolling; at 390x844 the headline and primary CTA are visible without scrolling.
- AC7: Home is at most 4,800px tall at 1440 and contains no iframe; the portfolio, explorer and repair walkthrough are each one click away.
- AC8: The concept demo: choosing each change type changes which agents show as skipped, by mouse and by arrow keys; a polite live region announces the result; Approve and Send back respond; with reduced motion it shows the end state without animation; it is labelled as a concept demo.
- AC9: All 17 inbound `/#work` and `/#contact` links resolve on the integrated build (link check), and `/work/` exists in the sitemap and container route check.
- AC10: title, og:title and twitter:title on Home match the new positioning.
- AC11: Without JavaScript, Home shows the name, the offer and a contact path.
- AC12: Full `npm run test:ci` on Node 22, `check:public` and the container route check pass on each slice's head. Re-pointed tests fail when the feature they cover is broken.

## Risks

- One token file, every page. Slice 1 changes the look of all 14 routes at once. If a token fails contrast on one page's surface, that page regresses. Mitigation: per-route contrast walk and before/after screenshots in the slice 1 PR.
- Fonts. Replacing the former display face with Archivo for headings changes heading metrics everywhere: line breaks, heading wraps and layout shift. Mitigation: measure CLS with delayed font responses, check heading wraps at all widths, self-host so no third-party request is added (privacy and CSP).
- Losing proof mid-way. If Home drops its work sections before the portfolio exists, the site has no proof. Mitigation: slice 3 (portfolio) merges before slice 4 (home).
- Test churn. 16 Playwright spec files load the homepage. Deleting tests to get green would hide regressions. Mitigation: re-point, not delete; QA verifies each re-pointed test fails when its feature breaks.
- Inbound links and SEO. Removing `#work` content from Home breaks old deep links and changes what search shows. Mitigation: AC9 link check, a kept `id="work"` landing element, meta updated with the hero.
- Generic look. The audit flagged dark plus mint as common for AI tools. The owner chose mint knowingly; the layout, condensed type, seams and the amber human rule carry the distinctiveness. Mitigation: AC4 and AC5 keep the rules from eroding.
- Demo misread as evidence. A polished demo can look like a captured run. Mitigation: the console frame label, the portfolio link beside it, and no numbers or outcomes in the demo copy.
- Merge conflicts. Slices touch the same CSS, `App.jsx`, the sitemap and the container smoke files. Mitigation: strict merge order, merge master into the next branch after each merge, union-resolve route lists, rerun the full suite.
- In combination: #40 adds a guide page and changes the public-artifact check; #45 follows #40. Slice 1 should branch after #40 merges so the primer gets the new tokens from the start.

## Owner decisions on this plan (2026-12-15)

1. Plan and slice order approved, subject to a frontend-design review.
2. Fonts: Archivo for display and headings, Atkinson Hyperlegible Next for body.
3. Portfolio URL: `/work/`.
4. Nav label: "Work Portfolio".

## Design review changes (frontend-design review of 007710b, 2026-12-18)

Verdict: APPROVE WITH CHANGES. The reviewer kept the split, headline, palette, font pairing and CTA, and called the agent track ending at a separate human gate distinctive enough to carry the design. Applied above:
- Blocker: text-3 raised to #959F97. Per the review's measurements, #7E8981 measured 4.37, 4.26 and 3.59 to 1 on band, panel and raised surfaces. Control-edge and focus tokens were added with a 3:1 rule. Slice 1 re-measures everything in the browser, because these numbers come from the review.
- Unverified status moved off amber, because it is almost the same colour as the human amber.
- Reading and state spec added: links, forms, long-form, tables, code, callouts, badges, tabs and the explorer.
- Explorer token mapping moved into slice 1 and its header into slice 2, because of its CSP.
- Slice 3 owns the `/#work` rewrites, and the `id="work"` element stays through the cutover.
- Mobile menu added. Tap-target and badge-size limits were tightened in AC3. AC4 now covers tints, borders, gradients and SVG.
- Typography guidance added.

Demo and contact fixes for slice 4 (verified in the mockup source):
- Show the selected card with a persistent cue. The CSS radio marker was removed from the DOM, so only the border shows now.
- Replace "Running below" once the run completes.
- Label both outcomes as simulated, and drop "with your notes" (there is no notes input).
- Make the demo's portfolio sentence flow inline.
- Use the real contact handler with pending, error and success states.
- Name the real destinations for the placeholder nav and portfolio links.

## Owner calls on the review questions (2026-12-18)

The owner agreed with the review and delegated both calls to the orchestrator:

1. Mint on generic actions: the primary CTA stays mint. The focus ring and the contact-step numbers move to a neutral token (`--focus-ring` and the step markers use `--text-1` on `--surface-2`), and AC2 checks that the ring stays visible.
2. Template tells: drop the window-dot title bar on the demo console, and keep the glow behind the hero only. Keep the blueprint grid, the audience pill and the mint "actually".

These replace the open questions that were listed here.