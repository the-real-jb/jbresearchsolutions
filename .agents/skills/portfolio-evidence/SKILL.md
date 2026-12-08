---
name: portfolio-evidence
description: Use when mining Git history for QA portfolio case studies.
---

# Portfolio evidence from Git

Turn completed work into defensible QA/SDET case studies. Git finds candidates; a diff, test result, or approved artifact establishes the claim. This skill is read-only in source repositories and does not grant publication permission.

## When to use

Use when choosing stories across owner-authorized repositories, validating claims, or reconstructing a project timeline. Do not use it to scrape unrelated repositories or to present planned work as delivered.

## Procedure

1. Record approved source repositories and refs. Use `terminal` with path-scoped `git log --first-parent` on the integration ref; follow with `git log -- <path>`, `git show --stat <sha>` and targeted diffs. Check ancestry with `git merge-base --is-ancestor <sha> <integration-ref>`. Do not search credential files, secret history, deployment logs containing secrets, or private repositories outside the supplied scope.
2. Shortlist by problem severity, evidence quality, distinct QA/SDET signal, and public-safe demonstration value. Give priority to a reproducible failure, test design, a durable gate, or an incident boundary over a list of tools used. Prefer different kinds of work and more than one project.
3. Maintain a private evidence ledger outside the public checkout: claim, decision or change, source/ref and date, environment, observed result, attribution, and publication status. Cross-check changes with test or CI outputs when available. Test source proves the check exists, not that it passed. Integration ancestry proves integration, not a deployment. Mark anything else unverified.
4. Draft in this order: user problem; what James decided or did; what agents separately investigated, built, or reviewed; what checks ran; what changed and what is still unknown. Use recorded agent/review evidence or owner confirmation for attribution. Do not infer who did what from a commit author, tool label, or the existence of agent files. Use metrics only with a source and scope.
5. Build a new public-safe representation from generalized states and synthetic data. Never copy original architecture exports, source paths, private links, internal identifiers, infrastructure, inbox contents or client data. Label reconstructions and explicitly mark planned states. Check final copy, DOM, downloads and built assets; obtain owner approval before publication.

## Pitfalls

- A clean before/after diagram can hide the distinction between a repair, a QA check, and a target. Time-order observed milestones; keep the target separate.
- A passing health check, mocked submission and real delivery are different claims. Do not imply one from another.
- An unverified claim about AI involvement is not stronger than a precise account of what is known.

## Verification

Each proposed public claim has private evidence or is removed. The public draft identifies at least one observable outcome and one limit for each case. No raw source material or private source links appear in the site, screenshots, or downloads.
