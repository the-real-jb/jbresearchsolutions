# Site redesign: Signal room design system across every page

Status: plan, awaiting owner approval. No production code changed yet.
Issue: #46.
Branch: docs/site-redesign-plan (this plan only). Each slice below gets its own issue, branch and PR from current origin/master.
Base: origin/master 8d383ec. PR #40 (agentic SDLC primer) is open and must merge first; its guide page is in scope for slice 6.

## Owner decisions (2026-12-15)

- Split pages. The landing page sells; the portfolio holds the proof. The audit's finding that the homepage reads like one long document stands.
- Visual direction: "Signal room v2". Dark, muted, never white. Mint marks the agents; amber marks the human (the release owner).
- Headline A: "Ship AI-written code you can actually trust." (DRAFT copy, owner approval per line still applies.)
- Primary CTA goes to the contact form.
- A concept demo on the homepage is approved, provided it is labelled as a concept and not a recorded run.
- The new styling must carry across every page: home, portfolio, case pages, explorer and guides.

Reference screenshots of the approved mockup are in `docs/plans/site-redesign/`. The interactive mockup HTML stays outside the repo (owner's local design folder) so this branch stays doc-only.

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
| Text | --text-1 / --text-2 / --text-3 | #E8EAE3 / #A8B2AA / #7E8981 (text-3 only for non-essential labels, must still pass AA where used as text) |
| Agents (accent) | --accent | #6FD3BE |
| Human (release owner) | --human | #E0B252 |
| Status pass/fail/unverified | existing --status-* | unchanged, always paired with a text label |

Rules:
- Amber is reserved for the human: the approval promise, the human gate, the approve action. It never decorates.
- Radius scale: 8 (inputs), 14 (cards, controls), 22 (frames and consoles), pill (buttons and tags only).
- Type: Archivo (variable, width and weight axes) for display and body, self-hosted as WOFF2 with OFL license, Latin subset, `font-display: swap`. Martian Mono stays only for real code or captured artifacts. Bricolage Grotesque and Atkinson Hyperlegible Next are retired after slice 1 (owner can keep Atkinson for body; see Decisions).
- Heading scale: display 112/72/60 with tight width (wdth 70-74), section h2 60, h3 20 to 30. No more eight identical 60px headings on one page: each page gets one display heading and section headings below it.
- No all-caps eyebrows, no middle-dot meta strings, no decorative monospace, no arrow-suffixed links.

Components (shared, defined once in `journal.css`, used by the SPA and static pages):
- Site header: wordmark with signal dot, nav "How it works, Portfolio, Guides", and a Contact button. `aria-current` on the active page or section.
- Hero band: optional audience pill, display heading, lead, CTAs, optional promise strip; blueprint grid and glow background.
- Seam: the labelled section divider (hairline, diamond end markers, centered pill label).
- Closing band: angled edge with a mint line, lighter surface; used for contact and page endings.
- Console frame: window-style frame for demos, records and the explorer link card.
- Option card: large clickable card with icon, title, example and action text; radio group semantics with arrow keys.
- Record: label/value list for Before, Change, Evidence, Limits and the release record.
- Footer.

## Information architecture

- `/` Home (sells): hero, seam, concept demo, short engagement entry (three ways to start, one line each), closing contact band. Target at most about 4,500px at desktop and 650 words.
- `/work/` Portfolio index (new, proves): case summaries in the record format, each linking to its case page; the repair progression and the architecture explorer are introduced here as artifacts, not embedded on Home.
- `/work/<case>/` four existing case pages, restyled.
- `/work/architecture-reference/explorer/` standalone explorer, aligned to the tokens.
- `/guides/` and six guide pages plus the primer from #40, restyled.

Inbound links: case and guide pages carry 17 links to `/#work` and `/#contact` (counted on master 8d383ec). `/#contact` stays. `/#work` links are updated to `/work/` in slice 4, and Home keeps an element with `id="work"` (the portfolio teaser) so old bookmarks still land somewhere sensible.

## Slices (one issue and PR each, test-first, merge in this order)

1. Tokens and fonts. Replace `journal.css` tokens with the table above, self-host Archivo, set the radius and heading scale, keep every page's layout. Gate: contrast walk on every page in every interactive state, no overflow at 320/390/768/1440, font bytes and CLS measured against base. Touches every page, so screenshots of all 14 routes before and after go in the PR.
2. Shared chrome. New header (Contact button, aria-current), footer, seam and closing band components; applied to the SPA and all static pages. Static pages repeat header markup per file, so this slice updates each file's header the same way (or moves the header into the static renderer if that is simpler; decided in the slice spec).
3. Portfolio index. New `/work/` page in the record format; case summaries move here from Home; progression and explorer introduced as artifact cards; sitemap, container smoke check and marker test updated; `/#work` links re-pointed. Merges before slice 4 so no proof is lost from the site at any point.
4. Home rebuild. Hero, concept demo, engagement entry, closing contact band; removes Signal trace, Pipeline list, Tailoring, Record, WorkSample, Progression and the explorer embed from Home; updates title, og and twitter meta and the static no-JS fallback.
5. Case pages. `case-study.css` restyle to the record and console components; consistent hero band and closing band on all four.
6. Guides and explorer. `guides.css` and `model-routing/guide.css` restyle; primer page (after #40); explorer chrome aligned to tokens. Then a whole-site calibration pass and dead-CSS cleanup.

Each slice: spec ACs in its plan section, failing test first, implementation, independent QA on a different model family from the coder, AI review, owner merge.

## Acceptance criteria (whole site, after slice 6)

- AC1: Every route in the sitemap uses the shared header, footer and tokens; the header has a Contact button on every route and viewport.
- AC2: 0 WCAG AA contrast failures across visible text on every route, including each interactive state (demo steps, option cards, tabs, open mobile menu).
- AC3: No horizontal overflow at 320, 390, 768 and 1440 on any route; tap targets at least 44px at narrow widths; no main text under 14px.
- AC4: Amber appears only on human-approval elements (checked by a test that lists elements whose computed color or background uses the amber token).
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
- Fonts. Swapping three families for one changes text metrics everywhere: line breaks, heading wraps and layout shift. Mitigation: measure CLS with delayed font responses, check heading wraps at all widths, self-host so no third-party request is added (privacy and CSP).
- Losing proof mid-way. If Home drops its work sections before the portfolio exists, the site has no proof. Mitigation: slice 3 (portfolio) merges before slice 4 (home).
- Test churn. 16 Playwright spec files load the homepage. Deleting tests to get green would hide regressions. Mitigation: re-point, not delete; QA verifies each re-pointed test fails when its feature breaks.
- Inbound links and SEO. Removing `#work` content from Home breaks old deep links and changes what search shows. Mitigation: AC9 link check, a kept `id="work"` landing element, meta updated with the hero.
- Generic look. The audit flagged dark plus mint as common for AI tools. The owner chose mint knowingly; the layout, condensed type, seams and the amber human rule carry the distinctiveness. Mitigation: AC4 and AC5 keep the rules from eroding.
- Demo misread as evidence. A polished demo can look like a captured run. Mitigation: the console frame label, the portfolio link beside it, and no numbers or outcomes in the demo copy.
- Merge conflicts. Slices touch the same CSS, `App.jsx`, the sitemap and the container smoke files. Mitigation: strict merge order, merge master into the next branch after each merge, union-resolve route lists, rerun the full suite.
- In combination: #40 adds a guide page and changes the public-artifact check; #45 follows #40. Slice 1 should branch after #40 merges so the primer gets the new tokens from the start.

## Decisions needed from the owner

1. Approve this plan and slice order.
2. Font: Archivo for display and body (as in the mockup), or Archivo display with Atkinson Hyperlegible Next kept for body (stronger legibility track record, one more font file).
3. Portfolio URL: `/work/` (recommended; case pages already live under it) or `/portfolio/` with redirects.
4. Nav label for the portfolio: "Portfolio" (as in the mockup) or "Work".
