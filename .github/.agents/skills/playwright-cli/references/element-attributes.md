# Inspecting Element Attributes

## Locator contract

- When creating a feature-level UI component for an automated flow, put a stable, descriptive kebab-case `data-testid` on its rendered boundary. Use Playwright's default `getByTestId()` to scope the flow, including iframe entry with `contentFrame()` where needed.
- Prefer roles, accessible names and labels for actions and user-facing assertions inside the boundary. Add targeted IDs for ambiguous repeated elements or controls that lack a reliable semantic locator; don't decorate every DOM node or replace accessibility semantics. Keep selectors independent of styling and DOM order.
- IDs are public HTML. Use feature names or public slugs, never private identifiers, copied user data, translated text or array indices. Keep IDs unique in scope and update affected tests in the same PR if a contract changes.
- Reviewers check that new testable boundaries have an ID and that a Playwright test uses it to prove visible behavior, not just presence. Run the affected spec against the production build; the existing PR smoke runs the full built-preview suite.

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
