# Agent handoff

Use the clean handoff branch referenced by the current draft PR. Once the owner approves and merges that baseline, start new branches from master. Keep production, secrets and real inboxes out of agent work. Superseded draft PR #22 is not a starting point or a merge candidate; history cleanup is a separate owner decision.

## Map of the repo

- `src/`: Vite/React homepage and contact UI. `public/work/`: static case studies and the public-safe, offline architecture walkthrough.
- `Dockerfile` and `nginx.conf`: the frontend release image. Unknown paths should return HTTP 404, not the homepage.
- `backend/`: separate contact service. For runtime variables and health checks, follow [CONTACT_RUNBOOK.md](CONTACT_RUNBOOK.md). Local browser tests intercept mail submissions; a green run does not prove real inbox delivery.
- `tests/`: browser smoke/regression tests, including comparison, keyboard inspection, filtered views and SVG export from the public walkthrough.

## Minimum verification

Use Node.js 22 to match the frontend image. No production keys needed.

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:public
npm run test:e2e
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

## Framework contract

Use one work item per change. Start the coordinator with a goal, acceptance checks, allowed directories and explicit exclusions. Delegate diagnosis, implementation and review to separate roles where possible; keep one writer per file. Reviewers compare the report with actual outputs and are read-only by default. A failed check may trigger a bounded fix and rerun on the working branch; repeated failures or unclear scope go back to the owner. Do not give the framework deployment tokens, provider credentials or unrestricted production access.

Every handoff report should have: **base/head commit, changed files, acceptance checks, commands/results, privacy review, unresolved risks, next action**. Require independent review and owner approval before merging. Verify deployment and contact delivery separately, only when authorized.
