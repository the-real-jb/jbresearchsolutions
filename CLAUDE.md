# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Layout

This is a two-part application for the JB RESEARCH Solutions marketing site:

- **Frontend** (repo root): React 18 + Vite marketing SPA (client-side routed via `react-router-dom`) using Tailwind, Radix UI primitives, Framer Motion, and Three.js. Path alias `@` resolves to `./src` (see `vite.config.js`). Since there is no SSR/prerender, production hosts must serve `index.html` for unknown paths or direct hits on `/blog/*` will 404.
- **Backend** (`backend/`): A separate Node.js/Express 5 service (CommonJS) whose sole job is to receive contact-form submissions at `POST /api/contact` and relay them via Nodemailer/SMTP. It has its own `package.json`, `node_modules`, `.env`, and `Dockerfile`. It is **not** managed by the root `package.json`.

The two halves communicate over HTTP: `src/components/Contact.jsx` POSTs to `${VITE_API_URL}/api/contact`, defaulting to `https://api.jbresearchsolutions.com` if the env var is unset.

## Commands

### Frontend (run from repo root)
```bash
npm install
npm run dev       # Vite dev server on 0.0.0.0:3000 (--host ::)
npm run build     # production build to dist/
npm run preview   # preview built site on 0.0.0.0:3000
```
There is no lint script wired up in `package.json`, though `eslint` and `eslint-config-react-app` are installed as devDependencies. There is no frontend test runner configured.

### Backend (run from `backend/`)
```bash
cd backend
npm install
node server.js             # starts Express on PORT (default 3001)
node test_cors.js          # standalone CORS allow-list sanity check; exits non-zero on failure
```
`backend/package.json` does not define `start` or `test` scripts — invoke the files directly. The backend uses CommonJS (`"type": "commonjs"`), unlike the frontend which is ESM.

### Docker (backend only)
`backend/Dockerfile` builds a `node:20-alpine` image running `node server.js` on port 3001.

## Backend Architecture Notes

`backend/server.js` has a startup contract that is easy to trip over:

1. **Required env vars are validated before `dotenv.config()` is called.** The check reads `process.env` for `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `TO_EMAIL` and calls `process.exit(1)` if any are missing. Because this happens before `dotenv.config()`, values from `backend/.env` are not yet loaded — the process only starts if those four vars are already present in the real environment. Any change to env-var handling needs to account for this ordering.
2. **CORS allow-list lives in `backend/utils/corsOrigins.js`**, which hard-codes `http://localhost:3000`, `https://jbresearchsolutions.com`, and `https://www.jbresearchsolutions.com`, then merges in a comma-separated `ALLOWED_ORIGINS` env var. Requests with no `Origin` header are allowed. `backend/test_cors.js` exercises this helper directly.
3. **TLS behavior** is controlled by `SMTP_TLS_REJECT_UNAUTHORIZED` (default: reject unauthorized). Set to `'false'` only when pointing at a server with a self-signed cert.
4. `SMTP_SECURE` is auto-enabled when port is 465 unless explicitly set to `'false'`.
5. The `/api/contact` handler validates `name`, `email`, `message` as required and checks email format with a basic regex before sending an HTML email built inline in `server.js`. There is no rate limiting.
6. `.env` files are gitignored (`backend/.env`, root `.env`). Use `backend/.env.example` as the template.

## Frontend Architecture Notes

- `src/main.jsx` mounts `<App />` into `#root`. `src/App.jsx` wraps the tree in a `react-router-dom` `BrowserRouter`, with `Header` and `Footer` outside a `<Routes>` block so they render on every page. Routes: `/` → `src/pages/HomePage.jsx` (flat composition of `Hero`, `Services`, `About`, `CallToActions`, `Contact`), `/blog` → `BlogPage.jsx`, `/blog/:slug` → `BlogPostPage.jsx`, with a `*` fallback to `HomePage`. Page-level metadata lives in each page's `react-helmet` `<Helmet>` block, not in `App.jsx`.
- **Route-aware navigation**: `Header.jsx` uses `useLocation` / `useNavigate`. Section nav items (Services, About, Contact) smooth-scroll on the home route and fall back to `navigate('/#section')` on other routes; `HomePage` watches `location.hash` and scrolls to the matching id on mount. Preserve this pattern when adding new in-page sections so links from `/blog/*` keep working.
- **Service detail content** is data-driven from `src/content/serviceDetails.js` (keyed by service id, rendered by `ServiceDetailModal.jsx`). Add new services by extending that object rather than hard-coding JSX.
- **Blog content** is static data in `src/content/blogPosts.js` — a `blogPosts` array of posts with `body` composed of typed content blocks (`p`, `h2`, `h3`, `ul`, `ol`, `cta`). `BlogPostPage.jsx` renders blocks via a switch; `getPostBySlug` and `formatPostDate` are exported helpers. Add new posts by extending the array, not by creating new page components.
- **UI primitives** in `src/components/ui/` (`button`, `dialog`, `toast`, `toaster`, `use-toast`) wrap Radix primitives with `class-variance-authority` + the `cn()` helper from `src/lib/utils.js` (which composes `clsx` + `tailwind-merge`). Follow the same pattern when adding new primitives.
- **Toast notifications** use the custom `useToast` hook from `@/components/ui/use-toast`; `Contact.jsx` is the canonical usage example.
- **Contact form API URL** is read from `import.meta.env.VITE_API_URL`. To point the frontend at a local backend during development, set `VITE_API_URL=http://localhost:3001` in a root `.env` file (gitignored).
- `src/config/emailConfig.js` is a legacy artifact from an earlier EmailJS-based implementation; the live contact flow is the backend API described above. See `src/config/README.md` and `IMPLEMENTATION_SUMMARY.md` for historical context, but treat the backend as the source of truth.
- Tailwind is configured with CSS-variable-driven theme tokens (`hsl(var(--...))`) and `tailwindcss-animate`. Dark mode is class-based (`darkMode: ['class']`).
