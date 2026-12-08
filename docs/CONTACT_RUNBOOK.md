# Contact form and Coolify

The frontend and contact API are separate. A healthy frontend only confirms Nginx is serving the site. The browser tests mock email responses so they never send real mail.

## Production configuration

Use the Coolify **backend** application's Environment Variables as the production source of truth. Set these as **runtime** variables, not build variables:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | The actual Resend API key, entered directly in Coolify |
| `FROM_EMAIL` | A sender on a domain verified in Resend |
| `TO_EMAIL` | The mailbox that should receive inquiries |

No application change or production dotenvx key is needed for this path: the server already reads these values from `process.env`. Keep dotenvx for local encrypted files. The backend image excludes `.env` and `.env.keys`; don't change those exclusions to fix the deployment. Do not paste `encrypted:…` values into Coolify fields. `ALLOWED_ORIGINS` only needs to be set for extra origins (such as a staging URL); the two production website origins are already included. Keep the app's listening port and Coolify's target port in sync, normally `3001`.

If encrypted-file deployment is a requirement instead, make the **encrypted file** available to the container at startup and supply its matching private key only as a runtime secret. A private key alone cannot decrypt a file the container cannot see. Never commit or bake `.env.keys` into an image. Pick one production source of truth rather than mixing both methods.

## Diagnose a public 503

1. In Coolify, open the backend application serving `api.jbresearchsolutions.com`. Check deployment status and runtime logs for the first startup error. If the app exits before binding the port, verify **presence** of `RESEND_API_KEY`, `FROM_EMAIL`, and `TO_EMAIL` as runtime variables in that application. Do not print, paste, or commit values. For a preview frontend, verify that its exact origin is included in `ALLOWED_ORIGINS`.
2. Confirm the backend is built from the intended backend Dockerfile and its build context matches the Dockerfile. Verify the container listens on its configured port, normally 3001, and that Coolify targets that internal port. Check that the application hostname routes to the backend rather than to the frontend. If the health endpoint succeeds inside the container but not from the public hostname, troubleshoot routing before changing email settings.
3. Run `node scripts/check-contact-health.mjs`. The public endpoint should return HTTP 200 and JSON with `status: "ok"`. It does not call Resend, so this is availability verification, not delivery verification.
4. Only with explicit owner authorization, use the live form once with a clearly labeled test inquiry and verify it in the intended inbox. Check the reply-to address and Resend delivery status if it does not arrive. The active backend uses Resend; the old SMTP implementation notes do not describe this deployment.

The direct email CTA does not depend on the API. Keep it visible even when the form is healthy.
