---
name: portfolio-ui-architecture
description: Use when designing portfolio pages or interactive demos.
---

# Portfolio UI architecture

Design the visitor journey, content model and interactive states before styling. Pair this with the repo-local [Frontend Design skill](../frontend-design/SKILL.md) for visual execution.

## When to use

Use for homepage sequencing, case-study layouts, portfolio navigation and interactive evidence. Do not use it to invent project results or approve publication.

## Procedure

1. Define the visitor and first decision. A prospective client or employer should see the person, their QA/SDET expertise, and a clear contact or selected-work path before any individual case or embedded demo. Inspect the actual section and anchor order before proposing changes.
2. Choose a recognizable visual idea derived from the work. For example, an engineering field notebook uses evidence captions and annotated diagrams. Avoid a wall of interchangeable project cards. Sketch heading order, call-to-action priority, and narrow-screen reading order before editing.
3. Give each case its own semantic section and distinct proof artifact. Use a shared narrative structure, not an interchangeable layout: user problem, owner's decision, agent contribution, verification, outcome and limitations. Keep the short homepage story legible without opening a demo.
4. Keep interactive state local to the case. For a historical explorer, label each state as observed, implemented, verified or proposed as applicable; use dates only with evidence. Use conventional controls, a visible focus indicator, and a text equivalent. Preserve direct entry to a case and a clear return path. Defer the embedded explorer so it is not a prerequisite for reading the introduction.
5. Record expected desktop, narrow-screen and keyboard behavior in the spec. Verify the rendered order, Tab and activation behavior, no horizontal page overflow, and readable fallback/standalone content against the production build. Record exact commands and what was not run.

## Pitfalls

- A hero about one project can violate intro-first even if it is technically followed by a portfolio section.
- A proposed target shown beside historical stages is not proof it shipped.
- Do not make hover, animation, an iframe or a diagram the only way to read the proof. Respect reduced motion.

## Verification

Confirm the first viewport introduces the practitioner rather than a case; direct links and landmarks work; an interaction can be completed using a keyboard and at a narrow viewport; and every public artifact is approved and sanitized.
