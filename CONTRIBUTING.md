# Portfolio development workflow

Use one GitHub issue and one focused PR for most changes. Keep the work small enough for a separate reviewer to verify. The issue owns scope and status; the PR owns review and verification evidence. This is a human-led workflow that agents can execute, not a new CI system.

## Start or resume

1. Check open issues and PRs for overlapping work. Fetch `origin`; read the selected issue, PR discussion, current base and exact PR head. Use an isolated worktree if another checkout has local changes. For the current baseline and release blockers, see [Agent handoff](docs/AGENT_HANDOFF.md#baseline-transition).
2. Capture the visitor problem, affected pages, observable acceptance criteria, and what is out of scope. A small change needs only the issue and a short checklist. For cross-page, behavioral, or multi-session work, use the [spec and plan template](docs/templates/spec-and-plan.md) in `docs/plans/<slug>.md` and link it from the issue. Keep one combined spec and plan unless there is a reason to split them. Resolve questions that change scope before editing.
3. The coordinator gives each agent the exact base/head, goal, allowed files, exclusions, and checks. Delegate read-only research and QA in parallel where useful; one writer owns each file. For behavior changes, reproduce the gap or add a failing regression check before the fix where practical. Update the issue or plan when scope changes, not just the chat transcript.
4. Open a focused PR using the [PR template](.github/pull_request_template.md). Use `Refs #N` for partial delivery, `Closes #N` for full delivery, or state why no issue is needed. Record commands, outcomes, skips and reasons against the reviewed SHA. Sanitize screenshots and fixtures before attaching them.
5. A reviewer other than the implementer checks scope, acceptance criteria, public exposure and evidence against the current diff. Address blocking findings and recheck the final head. Only the owner authorizes merge and release. Resume interrupted work at the first unmet criterion on the current head, not at the last chat message.

## Choose the smallest check that proves the change

| Change | Evidence |
| --- | --- |
| Docs or templates only | `git diff --check`, local relative links, command accuracy, and public-safety review. Existing PR CI may still run; this guidance does not change or waive it. |
| Site content, UI or public assets | Node 22 production build, `npm run check:public`, and Chromium against the built preview. Run focused checks for changed behavior. For visual changes, check a desktop and narrow viewport; for interactions, check keyboard focus and operation. |
| Routing, Docker or release image | In addition to the site checks, require the container smoke on the reviewed PR head. A passing Vite preview does not prove Nginx routing or real 404s. |
| Contact API or behavior | Add offline backend tests (`npm --prefix backend test` after installing backend dependencies) and targeted coverage with a fake provider or intercepted requests. Read-only API health and inbox delivery are separate checks. |

See the [handoff runbook](docs/AGENT_HANDOFF.md#verification-commands) for commands and the [contact runbook](docs/CONTACT_RUNBOOK.md) for owner-operated checks. Keep the public-artifact tripwire; it is not a substitute for inspecting changed public material. Do not add data validation pipelines, promotion branches, label enforcement, or agent orchestration until a real delivery problem justifies them.
