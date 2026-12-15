# Inspecting Element Attributes

## Locator contract

Name test IDs `<feature>-<element>`, using lowercase kebab-case for both parts. The feature is the stable public name of the owning UI area, not its React filename. The element describes the boundary or control. Use `section`, `form`, or `frame` for those boundaries, and a purpose-specific name such as `submit` for a control. For repeated items that need individual IDs, append a stable public slug: `<feature>-<element>-<slug>`.

| Target | `data-testid` |
| --- | --- |
| Intro section | `intro-section` |
| Signal trace illustration | `signal-trace-section` |
| Selected Work section | `selected-work-section` |
| Selected Work record | `selected-work-record-<slug>` (for example, `selected-work-record-contact-recovery`) |
| Selected Work proof toggle | `selected-work-proof-toggle` |
| Repair progression section | `repair-progression-section` |
| QA engagements section | `qa-engagements-section` |
| Additional services line | `qa-engagements-services` |
| Architecture explorer section | `architecture-explorer-section` |
| Architecture explorer iframe | `architecture-explorer-frame` |
| Architecture explorer static comparison | `architecture-explorer-fallback` |
| Contact submit control, if needed | `contact-submit` |
| Contact form | `contact-us-form` |

### When to add a test ID (owner rule, 2026-12-15)

Add a `data-testid` only when both are true:

1. The component is on a critical path that automated UI tests must exercise: contacting JB (the contact form and its submit result), the primary call to action, interactive controls whose state tests drive (selectors, toggles, tabs, embedded frames), and the boundaries those flows scope into.
2. It is hard to find reliably by role, accessible name, label or heading: repeated items with the same role, illustrations and widgets without a semantic name, iframes, and regions whose heading text is likely to change.

Do not add a test ID to every component, section or heading. Static prose sections, headings, tables with captions, links and buttons with clear accessible names are located by role and name instead. When a page already offers a stable `id` for an in-page anchor, tests may use it rather than adding a test ID.

Use a short, descriptive kebab-case name for what the component is, for example `contact-us-form`. Existing IDs keep their names unless a contract change is agreed.

- Put a stable, descriptive kebab-case `data-testid` on a feature-level component's rendered boundary only if it is on a critical path automated UI tests must exercise and is hard to locate by role, accessible name, label or heading. Use Playwright's `getByTestId()` to scope the flow, including iframe entry with `contentFrame()` where needed.
- Prefer roles, accessible names and labels for actions and user-facing assertions inside the boundary. Apply the same two conditions to repeated elements and controls. A test ID does not replace accessibility semantics. Keep selectors independent of styling and DOM order.
- IDs are public HTML. Use feature names or public slugs, never private identifiers, copied user data, translated text or array indices. Keep IDs unique in scope and update affected tests in the same PR if a contract changes.
- Reviewers check that each new test ID meets both conditions and that a Playwright test uses it to prove visible behavior, not just presence. Run the affected spec against the production build; the existing PR smoke runs the full built-preview suite.

When the snapshot doesn't show an element's `id`, `class`, `data-*` attributes, or other DOM properties, use `eval` to inspect them.

## Examples

```bash
playwright-cli snapshot
# snapshot shows a button as e7 but doesn't reveal its id or data attributes

# get the element's id
playwright-cli eval "el => el.id" e7

# get all CSS classes
playwright-cli eval "el => el.className" e7

# get a specific attribute
playwright-cli eval "el => el.getAttribute('data-testid')" e7
playwright-cli eval "el => el.getAttribute('aria-label')" e7

# get a computed style property
playwright-cli eval "el => getComputedStyle(el).display" e7
```
