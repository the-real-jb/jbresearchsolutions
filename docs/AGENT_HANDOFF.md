# Agent handoff

Use [the development workflow](../CONTRIBUTING.md) to plan and review changes. This runbook owns technical verification and release gates.

## Baseline transition

The clean candidate is draft [PR #23](https://github.com/the-real-jb/jbresearchsolutions/pull/23), not superseded draft PR #22. Check GitHub for the current head and status before resuming; do not treat an open draft as released. Keep setup work separate and review its docs-only diff against the clean candidate. After the owner approves and merges #23, bring the docs change onto current `origin/master` for its own review. Start feature work from current `origin/master` once the baseline and workflow have landed.

At the December 7, 2026 handoff snapshot (`9f26a97e5c76f2e92bee4b272f15bc94d91924e0`), [CI](https://github.com/the-real-jb/jbresearchsolutions/actions/runs/47865579111) passed the built-preview smoke and public-artifact check. The container image built, but the Nginx smoke failed on a connection reset before route assertions. The log does not establish the cause. Investigate startup separately, capture container diagnostics on failure, and require green route checks on the revised head. Independent review and owner approval also remain required. Refresh this section when the baseline lands; GitHub is authoritative for live status.

## Map of the repo

- `src/`: Vite/React homepage and contact UI. `public/work/`: static case studies and the public-safe, offline architecture walkthrough.
- `Dockerfile` and `nginx.conf`: the frontend release image. Unknown paths should return HTTP 404, not the homepage.
- `backend/`: separate contact service. For runtime variables and health checks, follow [CONTACT_RUNBOOK.md](CONTACT_RUNBOOK.md). Local browser tests intercept mail submissions; a green run does not prove real inbox delivery.
- `tests/`: browser smoke/regression tests, including comparison, keyboard inspection, filtered views and SVG export from the public walkthrough.

## Verification commands

Use Node.js 22 to match the frontend image. No production keys needed.

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:public
```

For exact built-site browser checks, start `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` in another shell, then run `BASE_URL=http://127.0.0.1:4173 npm run test:e2e`. On Linux CI use `npx playwright install --with-deps chromium`.

To exercise Nginx routing with the same Dockerfile Coolify uses:

```sh
docker build -t jbr-frontend:handoff .
docker run --rm -d --name jbr-handoff -p 127.0.0.1:4180:80 jbr-frontend:handoff
bash scripts/check-frontend-container.sh 4180
docker stop jbr-handoff
```

The artifact check is a regression tripwire, not a general secret scanner. Before review, inspect public HTML, JS data, SVG downloads and screenshots. Link to approved public artifacts, not source repositories, in the case studies. Examples must not reveal actual private code paths, route names, topology, logs or identifiers. Distinguish an observed repair, a staged change and a proposed target. Do not claim production verification from a PR run.

## Release boundary

Keep production credentials, configurations and real inboxes out of routine agent work. On the exact PR head, require successful applicable PR checks and independent review before owner approval. A preview test cannot replace the container routing check for the baseline or a release-image change.

If the owner authorizes release verification, confirm the deployed revision before checking the homepage, changed public routes, and read-only contact API health as applicable. A Coolify success event or mocked browser test does not prove the intended revision is live or that email was delivered. Record gaps separately and agree on the rollback revision before release. Live test mail requires explicit authorization.
