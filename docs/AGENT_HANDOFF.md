# Agent handoff

Use [the development workflow](../CONTRIBUTING.md) to plan and review changes. This runbook owns technical verification and release gates.

## Baseline

Start new work from current `origin/master`. The clean baseline, [PR #23](https://github.com/the-real-jb/jbresearchsolutions/pull/23), merged on December 8, 2026 (UTC). Superseded draft PR #22 is closed; do not base work on it, cherry-pick from it, or reopen it. Before resuming, check GitHub for open issues and PRs and the exact head of any PR you continue. GitHub is authoritative for live status.

## Map of the repo

- `src/`: Vite/React homepage and contact UI. `public/work/`: static case studies and the public-safe, offline architecture walkthrough.
- `docs/research/ai-news.json`: the only place to edit AI news entries. Check each entry against its source, set `checked`, then run `node scripts/render-news.mjs` and `node scripts/render-static-work.mjs --write-work`, because `/work/` ends with the three newest entries. Commit all three files.
- `Dockerfile` and `nginx.conf`: the frontend release image. Unknown paths should return HTTP 404, not the homepage.
- `backend/`: separate contact service. For runtime variables and health checks, follow [CONTACT_RUNBOOK.md](CONTACT_RUNBOOK.md). Local browser tests intercept mail submissions; a green run does not prove real inbox delivery.
- `tests/`: browser smoke/regression tests, including comparison, keyboard inspection, filtered views and SVG export from the public walkthrough.

## Analytics

Site analytics runs from `public/analytics.js` on the production hostnames only. Before changing tracked data, the tracker version or a public page path, read [the analytics plan](plans/analytics-tracking.md). A change to what is collected also needs an owner-approved change to the privacy notice. A new public page must be added to the known path list and tagged with the script, or it is not counted.

## Verification commands

Use Node.js 22 to match the frontend image. No production keys needed.

```sh
npm ci
npx playwright install chromium
npm run test:ci
```

`test:ci` builds and scans the public artifacts, then Playwright starts and stops a fresh local preview. For a focused run, use `npm run test:ci -- tests/work/work.spec.js`. Plain `npm run test:e2e` still uses the dev server by default, or an explicitly provided `BASE_URL` for deployed smoke. On Linux CI use `npx playwright install --with-deps chromium`.

To exercise Nginx routing with the same Dockerfile Coolify uses:

```sh
docker build -t jbr-frontend:handoff .
docker run --rm -d --name jbr-handoff -p 127.0.0.1:4180:80 jbr-frontend:handoff
npm run test:container:routes -- 4180
docker stop jbr-handoff
```

`npm run test:container:script` exercises startup and route-check logic without Docker. `npm run check:contact` is the separate read-only deployed API check; it does not send mail.

The artifact check is a regression tripwire, not a general secret scanner. Before review, inspect public HTML, JS data, SVG downloads and screenshots. Link to approved public artifacts, not source repositories, in the case studies. Examples must not reveal actual private code paths, route names, topology, logs or identifiers. Distinguish an observed repair, a staged change and a proposed target. Do not claim production verification from a PR run.

## Release boundary

Keep production credentials, configurations and real inboxes out of routine agent work. On the exact PR head, require successful applicable PR checks and independent review before owner approval. A preview test cannot replace the container routing check for the baseline or a release-image change.

If the owner authorizes release verification, confirm the deployed revision before checking the homepage, changed public routes, and read-only contact API health as applicable. A Coolify success event or mocked browser test does not prove the intended revision is live or that email was delivered. Record gaps separately and agree on the rollback revision before release. Live test mail requires explicit authorization.
