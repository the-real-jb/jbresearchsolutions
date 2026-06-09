# Copilot Instructions

## Commands

**Frontend** (root directory):

```bash
npm run dev      # dev server on port 3000
npm run build    # production build
npm run preview  # preview production build on port 3000
```

**Backend** (`backend/` directory):

```bash
npm start        # or: node server.js — runs on port 3001
```

**Cypress component tests:**

```bash
npx cypress open --component                                          # interactive
npx cypress run --component                                           # headless, all specs
npx cypress run --component --spec "src/components/ui/use-toast.cy.jsx"  # single spec
```

Spec pattern: `src/**/*.cy.{js,jsx}` and `cypress/component/**/*.cy.{js,jsx}`.

# TODO: NOTE: These tests are a work-in-progress and need to be expanded.

## Architecture

This is a **single-page consulting website** (JB RESEARCH Solutions) with a separately deployed Express backend for contact-form email delivery.

```
src/                        # Vite + React frontend (ESM)
  App.jsx                   # Top-level layout — one long scroll page
  components/               # Page sections + shared UI
    ui/                     # shadcn-style primitives (Button, Dialog, Toast)
  content/serviceDetails.js # Rich modal content keyed by service slug
  config/emailConfig.js     # SMTP placeholder config (unused at runtime)
  lib/utils.js              # cn() helper (clsx + tailwind-merge)

backend/                    # Express backend (CommonJS)
  server.js                 # Single file: SMTP via Nodemailer, /api/contact, /api/health
  utils/corsOrigins.js      # Builds the CORS allowlist from env
```

**Page flow:** `Header → Hero → Services → About → CallToActions → Contact → Footer`  
Each section has an `id` attribute used for smooth-scroll navigation (`scrollToSection(id)`).

**Service content split:** Service cards are defined in `Services.jsx` as `serviceDefinitions[]` (slug, icon, title, description, features, gradient color). Rich modal detail lives separately in `src/content/serviceDetails.js`, keyed by the same slug. `Services.jsx` merges them at render time via `serviceDetailContent[s.slug]`.

## Key Conventions

**Path alias:** `@/` resolves to `src/`. Always use `@/` for imports within the frontend (never relative `../` chains).

**Module systems:** Frontend uses ESM (`import`/`export`). Backend uses CommonJS (`require`/`module.exports`). Do not mix them within each context.

**Styling:** Tailwind utility classes only — no CSS modules or styled-components. Use the `cn()` helper from `@/lib/utils` whenever class names are conditional or merged.

**UI components** follow the shadcn/ui pattern: Radix UI primitive + `cva` variants + `cn()` for class merging. Keep new primitives in `src/components/ui/`.

**Animations:** Framer Motion throughout. Use `initial/animate` for mount animations and `whileInView={{ once: true }}` for scroll-triggered reveals. Don't add CSS transitions for things already animated by Framer Motion.

**Service color gradients** follow this per-service pattern (used on cards, modal accents, and bullet dots):

- `from-blue-500 to-cyan-500` → `from-cyan-500 to-teal-500` → `from-teal-500 to-green-500` → `from-green-500 to-emerald-500` → `from-emerald-500 to-blue-500` → `from-purple-500 to-pink-500`

**Contact form API URL:** The frontend reads `VITE_API_URL` (falls back to `https://api.jbresearchsolutions.com`). Set `VITE_API_URL=http://localhost:3001` in a local `.env` to point at the local backend.

**Backend CORS:** The hardcoded allowlist is in `backend/utils/corsOrigins.js`. Add extra origins via the `ALLOWED_ORIGINS` env var (comma-separated) rather than editing the source.

**Backend env vars** (copy `backend/.env.example` → `backend/.env`):
`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `TO_EMAIL`, `EMAIL_SUBJECT`, `PORT`, `ALLOWED_ORIGINS`, `SMTP_TLS_REJECT_UNAUTHORIZED`

**Adding a new service:** Add an entry to `serviceDefinitions[]` in `Services.jsx` (with a unique `slug`), then add matching rich content in `src/content/serviceDetails.js` under the same slug key. No other wiring is needed.

## Playwright MCP

A Playwright MCP server is configured in `.github/mcp.json`. Use it to inspect and test the live site at `https://jbresearchsolutions.com` or the local dev server at `http://localhost:3000`.

Useful tasks via Playwright MCP:

- Verify the page renders after a Coolify redeploy
- Check the contact form submits and shows the toast correctly
- Inspect console errors or network failures on the live site
- Validate scroll-navigation links (`#services`, `#about`, `#contact`) resolve

Playwright logs and session data are gitignored (`.playwright-mcp/**/*`). The config itself (`.github/mcp.json`) is tracked.

## Coolify MCP (local only — do not commit)

Coolify has a **built-in read-only MCP server** at `{COOLIFY_URL}/mcp` using Streamable HTTP transport. It gives AI assistants live visibility into infrastructure (servers, projects, apps, databases, services).

Configure it in your **local** MCP client config (e.g. Claude Code, Cursor, Copilot user settings) — not in the repo since it contains credentials:

```json
{
  "mcpServers": {
    "coolify": {
      "type": "http",
      "url": "https://YOUR_COOLIFY_URL/mcp",
      "headers": { "Authorization": "Bearer YOUR_COOLIFY_TOKEN" }
    }
  }
}
```

Token only needs `read` permission. Start with `get_infrastructure_overview`, then use `list_applications` / `get_application` to inspect the deployed app.

## CI / GitHub Actions

`.github/workflows/playwright-smoke.yml` runs on every push to `master` in two jobs:

1. **`wait-for-coolify`** — polls the Coolify API until the deployment reaches a terminal state (`finished` / `failed` / `cancelled-by-user`). Fails the workflow immediately if Coolify's build fails, so smoke tests never run against stale code.
2. **`smoke`** — runs Playwright smoke tests against `https://jbresearchsolutions.com` only after a confirmed successful deploy.

**Required GitHub repository secrets** (Settings → Secrets and variables → Actions):

| Secret              | Value                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `COOLIFY_API_TOKEN` | Coolify → Security → API Tokens → Create (needs `read` permission only). Token format: `67\|abc...` — include the full string including the number prefix. |
| `COOLIFY_BASE_URL`  | Base URL of your Coolify instance                                                                                                                          |
| `COOLIFY_APP_UUID`  | App UUID visible in the Coolify app URL or General settings                                                                                                |

**⚠️ IP Allowlisting**: If you have Coolify's API IP allowlist enabled (Settings → Advanced), leave it blank or the GitHub Actions runner IPs (which rotate constantly) will be blocked with 403. Bearer token auth is sufficient protection.
