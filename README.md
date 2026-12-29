# JB Research Solutions — Marketing & Client Acquisition Site

The public-facing website for **JB Research Solutions**, an AI and automation consulting firm based in Greenville, SC. The site showcases available services and provides a direct communication channel for potential clients.

**Live URL:** [jbresearchsolutions.com](https://jbresearchsolutions.com)

---

## Frontend design workflow

For UI redesigns, load the repo-local [frontend-design skill](.agents/skills/frontend-design/SKILL.md). It is vendored unchanged from [Anthropic's frontend-design skill at commit `c82f95b`](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design), with its Apache 2.0 license. Start with a rendered desktop and mobile design study, keep the architecture explorer interactive, and verify navigation and contact behavior before proposing a deploy.

For planning, specs, and review, start with the [development workflow](CONTRIBUTING.md). For the current baseline, verification commands, and release boundaries, see [Agent handoff](docs/AGENT_HANDOFF.md). For the interface tokens and usage rules, see [Field Instrument](docs/design/field-instrument.md).

## Purpose

This project serves two primary functions:

1. **Engagements and evidence**: Presents three QA engagements and four case records with what changed, what was verified, and what remains unknown.
2. **Client Communication** — A contact form backed by a Node.js/Express API that delivers submissions directly to the firm via [Resend](https://resend.com).

---

## Services Offered

| Service | Description |
|---------|-------------|
| **AI in SDLC** | Integrating AI tooling (Copilot, SonarQube, LLMs) across the software development lifecycle |
| **AI Agents** | Custom agent development for QA, code review, deployment approvals, and incident response |
| **Site Reliability Automation** | k6 load/stress testing, Grafana dashboards, SLO management, and observability |
| **Full Stack Testing** | E2E automation with Cypress & Playwright, API testing, CI/CD pipeline integration |
| **AWS Testing** | IaC validation, security/compliance checks, cost optimization, chaos/resilience testing |
| **Automation Strategy** | Process analysis, tool selection, phased roadmaps, and team enablement |

---

## Tech Stack

### Frontend
| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite 4 |
| Styling | Tailwind CSS v3 |
| UI Components | Radix UI (Dialog, Toast, Button, etc.) |
| Animations | Framer Motion |
| Icons | Lucide React |
| Font | Inter (Google Fonts) |

### Backend
| Layer | Technology |
|-------|-----------|
| Runtime | Node.js + Express |
| Email delivery | [Resend](https://resend.com) API |
| Config | `@dotenvx/dotenvx` |
| CORS | Dynamic allowlist via `ALLOWED_ORIGINS` env var |

### Infrastructure
| Concern | Approach |
|---------|---------|
| Build | Vite production build → `dist/` |
| Container | Docker + Nginx (static file serving) |
| E2E Tests | Playwright |

---

## Project Structure

```
jbresearchsolutions/
├── index.html                  # Entry HTML — SEO meta, OG tags, Google Fonts
├── vite.config.js              # Vite config with @ path alias → src/
├── tailwind.config.js          # Tailwind theme tokens
├── nginx.conf                  # Nginx config for containerised deployments
├── Dockerfile                  # Multi-stage Docker build (Vite + Nginx)
│
├── src/
│   ├── main.jsx                # React root mount
│   ├── App.jsx                 # Page composition (all sections in order)
│   ├── index.css               # Tailwind and app-level accessibility rules
│   │
│   ├── components/
│   │   ├── Header.jsx          # Sticky nav and keyboard-accessible mobile menu
│   │   ├── Hero.jsx            # QA introduction and interactive signal trace
│   │   ├── WorkSample.jsx      # Case selector and evidence records
│   │   ├── EvidenceRecord.jsx  # Semantic evidence and limits with proof slots
│   │   ├── Offers.jsx          # Engagements and additional services line
│   │   ├── About.jsx           # Operator profile
│   │   ├── Contact.jsx         # Contact form and accessible validation
│   │   ├── Footer.jsx          # Footer navigation and GitHub link
│   │   └── ui/                 # Radix toast primitives
│   │
│   ├── content/
│   │   └── cases.js            # Evidence record copy and public sources
│   │
│   └── lib/
│       └── utils.js            # Tailwind cn() helper
│
├── backend/
│   ├── server.js               # Express API — POST /api/contact, GET /api/health
│   ├── package.json            # Backend dependencies (express, resend, cors, dotenvx)
│   ├── .env.example            # Environment variable template
│   └── utils/
│       └── corsOrigins.js      # Parses ALLOWED_ORIGINS into a Set for CORS validation
│
└── tests/                      # Playwright E2E test suite
```

---

## Local Development

### Prerequisites
- Node.js 22, matching frontend CI and the release image
- No email credentials needed for frontend development or mocked browser tests

### Frontend

```bash
# Install dependencies
npm ci

# Start the dev server for editing (http://localhost:3000)
npm run dev

# Or build and serve what actually ships
npm run build && npm run preview
```

Use the URL the command prints. If port 3000 is taken, Vite picks the next free one, so `localhost:3000` may be a different app.

The dev server serves the pages under `public/` at their folder URLs, for example `/work/`. It does not run the build steps in `scripts/render-static-work.mjs`, so check build output such as the no-JavaScript homepage with a preview.

### Backend

```bash
# Navigate to backend
cd backend

# Install backend dependencies
npm ci

# Run offline tests without sending mail
npm test
```

Starting the local API requires the runtime variables below. Once configured, use `node server.js` from `backend/`. Do not use production credentials for routine development.

### Environment Variables (backend)

| Variable | Required | Description |
|----------|----------|-------------|
| `RESEND_API_KEY` | ✅ | API key from [resend.com](https://resend.com) |
| `FROM_EMAIL` | ✅ | Verified sender address (e.g. `noreply@jbresearchsolutions.com`) |
| `TO_EMAIL` | ✅ | Destination for contact form submissions |
| `ALLOWED_ORIGINS` | ❌ | Comma-separated list of extra allowed CORS origins |
| `PORT` | ❌ | API server port (default: `3001`) |

### Frontend Environment (`.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend URL (defaults to `https://api.jbresearchsolutions.com`) |

---

## Contact operations

See the [contact runbook](docs/CONTACT_RUNBOOK.md) for deployment triage and a read-only API check. The older SMTP implementation summary is historical; the active backend uses Resend.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/contact` | Submit contact form — requires `name`, `email`, `message` |
| `GET` | `/api/health` | Health check — returns `{ status: "ok" }` |

The contact endpoint validates all inputs server-side, sends a formatted HTML email via Resend with `reply_to` set to the submitter's address, and returns `{ success: true }` on delivery.

---

## Production Build

```bash
# Build static assets to dist/
npm run build

# Preview the production build locally
npm run preview
```

The `Dockerfile` at the project root builds the frontend and serves it with Nginx. The backend has its own `Dockerfile` inside `backend/`.

---

## E2E Tests

These commands default to the Vite dev server, and reuse whatever is already listening on port 3000 (outside CI), even another project. The no-JavaScript homepage tests need the built site and fail against the dev server. For review evidence against the built site, follow the [verification commands](docs/AGENT_HANDOFF.md#verification-commands).

```bash
# Run Playwright tests (headless)
npm run test:e2e

# Run with browser visible
npm run test:e2e:headed

# Open Playwright UI mode
npm run test:e2e:ui
```

---

## Contact

**JB Research Solutions**
- 📧 [jb@jbresearchsolutions.com](mailto:jb@jbresearchsolutions.com)
- 📞 +1 (864) 810-4039
- 📍 Greenville, SC
