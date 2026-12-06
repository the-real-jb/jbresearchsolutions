# Contact form and Coolify

The frontend and contact API are separate. A healthy frontend only confirms Nginx is serving the site. The browser tests mock email responses so they never send real mail.

## Diagnose a public 503

1. In Coolify, open the backend application serving `api.jbresearchsolutions.com`. Check deployment status and runtime logs for the first startup error. If the app exits before binding the port, verify **presence** of `RESEND_API_KEY`, `FROM_EMAIL`, and `TO_EMAIL` as runtime variables in that application. Do not print, paste, or commit values. Verify that `ALLOWED_ORIGINS` includes the exact frontend origin.
2. Confirm the backend is built from the intended backend Dockerfile and its build context matches the Dockerfile. Verify the container listens on its configured port, normally 3001, and that Coolify targets that internal port. Check that the application hostname routes to the backend rather than to the frontend. If the health endpoint succeeds inside the container but not from the public hostname, troubleshoot routing before changing email settings.
3. Run `node scripts/check-contact-health.mjs`. The public endpoint should return HTTP 200 and JSON with `status: "ok"`. It does not call Resend, so this is availability verification, not delivery verification.
4. Once the endpoint is healthy, use the live form once with a clearly labeled test inquiry and verify it in the intended inbox. Check the reply-to address and Resend delivery status if it does not arrive. The active backend uses Resend; the old SMTP implementation notes do not describe this deployment.

The direct email CTA does not depend on the API. Keep it visible even when the form is healthy.
