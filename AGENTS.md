# JB Research Solutions

Read [the handoff runbook](docs/AGENT_HANDOFF.md) before changing this site, and [the contact runbook](docs/CONTACT_RUNBOOK.md) before touching email or deployment.

- Work on a short-lived branch off the designated clean baseline. Do not base new work on, cherry-pick from, or merge superseded draft PR #22. Do not rewrite or delete old refs without the owner's explicit approval.
- Treat this repository, build output, browser fixtures, screenshots, SVG downloads, and PR text as public. Use synthetic or generalized portfolio material. Never add private project source, infrastructure maps, original explorer exports, credentials or inbox contents.
- Keep work in small, reviewable slices. A separate reviewer should check scope, privacy, and tests. No agent may approve its own release, merge to master, change Coolify or secrets, or send live test mail without explicit authorization.
- Run the build, the public-artifact check, and Playwright. Run the container smoke check when Docker is available. Record the commit, commands, outcomes, and any skipped checks.
- For UI work, use the repo-local [Frontend Design skill](.agents/skills/frontend-design/SKILL.md). Keep the public walkthrough interactive and verify keyboard and narrow-screen behavior.
- Give new feature-level UI components that Playwright needs to address a stable, public-safe `data-testid` on their rendered boundary. Follow the [locator contract](.github/.agents/skills/playwright-cli/references/element-attributes.md#locator-contract) and exercise it in a behavioral test.
