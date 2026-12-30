# Website analytics

Status: Released in [PR #75](https://github.com/the-real-jb/jbresearchsolutions/pull/75), merged December 29, 2026 (UTC). The owner merged with the notice as written; it has not had a legal review.

## After release

One test visit after the merge was recorded by the collector: page views on the homepage and `/work/`, demo start and completion, an offer inquiry and an approved campaign label. The browser showed no cookie. Contact success was not tested live, to avoid sending mail.

Still to confirm on the live collector:

- Visit records are deleted after 30 days, and backup copies expire as the notice says.
- Organization lookup, enabled after the test visit, fills in on a new visit.

Importing server logs is not built. The notice must cover it before it is added.

Rollback: revert the merge of PR #75. This stops new collection and does not delete records already collected.

## Scope and decisions

- Load Matomo only on the apex and www hostnames. Track one page view on the homepage and each work or guide page, except the architecture explorer. The explorer and its content security policy stay unchanged.
- Disable cookies, page performance timings and browser feature detection before tracking. Page URLs only retain known public paths from the sitemap; unknown paths are recorded as `/`. External referrers and unknown same-site paths retain only their origin. Only approved source and medium labels in `utm_*` and `mtm_*` reach the tracker in the page URL and eligible same-site referrers. A request field allowlist also drops the install-check token and duplicate attribution fields. Do not enable automatic link or heartbeat tracking.
- Record the public offer name for inquiry clicks and only record contact success after the API accepts the form. Do not send form values to analytics.
- Count a demo start on an explicit lane selection or replay. Count completion when the visitor makes the final decision for that run, whether they approve it or send it back. The automatic preview is not a run for analytics purposes.
- Keep the existing footer link and homepage anchor. The link opens the analytics details; the contact form sentence stays visible even when those details are collapsed. This keeps the default homepage within its existing length checks without adding a route.

## Risks and owner gates

- Analytics can fail or be blocked. It loads separately from the app, and reporting errors cannot block the form or demo. Chromium exercises both flows with the script blocked.
- Tests intercept the analytics host and do not verify the live tracker or its settings. The owner must confirm full-IP processing, deletion and backup timing, and that the server and tracker extensions do not set cookies or write browser storage before approving the notice and releasing.
- PR #72 overlaps generated guide and work chrome and adds a news page. PR #73 changes guide tests, not the tracker. PR #74 overlaps the model-routing guide HTML. Regenerate the static files from the combined sources and rerun the route and browser checks after combining changes. News is not tracked by this change.

## Verification plan

- [x] On the base, run the browser tests before implementation. Expect no analytics on excluded origins and the explorer; expect RED for the missing loader, page views, URL filtering, events, blocked-script setup and privacy copy.
- [x] Build with Node 22 and rerun the same analytics tests against the built preview. Keep the negative cases and intercept analytics and form requests.
- [x] Independent review of scope, privacy and tests passed on 411e8d5. Owner approval of the notice and release remains separate.
