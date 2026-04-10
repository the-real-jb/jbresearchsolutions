# JB RESEARCH Solutions Project Overview

This repository contains the marketing website for JB RESEARCH Solutions, consisting of a React-based frontend and a Node.js-based backend for handling contact form submissions.

## Architecture

The project is split into two main parts:
1.  **Frontend (Root Directory):** A Single Page Application (SPA) built with React 18 and Vite. It uses Tailwind CSS for styling, Radix UI for accessible components, and Framer Motion for animations.
2.  **Backend (`/backend`):** A lightweight Express service responsible for processing contact form submissions and sending emails via SMTP.

### Technologies
- **Frontend:** React 18, Vite, Tailwind CSS, Radix UI, Framer Motion, Three.js, React Router 7, React Helmet.
- **Backend:** Node.js, Express 5, Nodemailer, CORS.

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm

### Development Commands

#### Frontend (Root)
```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server on http://localhost:3000
npm run build      # Build for production (outputs to /dist)
npm run preview    # Preview the production build
```

#### Backend (`/backend`)
```bash
cd backend
npm install        # Install dependencies
node server.js     # Start Express server on http://localhost:3001
node test_cors.js  # Run CORS allow-list sanity check
```

## Configuration & Environment Variables

### Frontend
Create a `.env` file in the root directory:
- `VITE_API_URL`: The URL of the backend API (e.g., `http://localhost:3001`).

### Backend
Create a `.env` file in the `backend/` directory (see `.env.example`):
- `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `TO_EMAIL`: **Required** for the server to start.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_TLS_REJECT_UNAUTHORIZED`: SMTP configuration.
- `ALLOWED_ORIGINS`: Comma-separated list of additional CORS origins.
- `PORT`: Server port (default: 3001).

**Note:** The backend validates `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, and `TO_EMAIL` *before* loading `.env` via `dotenv.config()`. These must be set in the shell environment or handled carefully during startup.

## Development Conventions

### Frontend Patterns
- **Path Aliases:** Use `@/` to refer to the `src/` directory (configured in `vite.config.js`).
- **Data-Driven Content:**
    - Services: Managed in `src/content/serviceDetails.js`.
    - Blog Posts: Managed in `src/content/blogPosts.js`.
- **Styling:** Uses Tailwind CSS with theme tokens in `src/index.css`. Utility classes are merged using the `cn()` helper in `src/lib/utils.js`.
- **Routing:** Handled by `react-router-dom` in `src/App.jsx`.
- **Navigation:** Smooth-scrolling logic for in-page sections is implemented in `Header.jsx` and `HomePage.jsx`.
- **UI Components:** Custom primitives in `src/components/ui/` wrap Radix UI components using `class-variance-authority`.

### Backend Patterns
- **CommonJS:** The backend uses `require()` (CommonJS) while the frontend uses ESM.
- **CORS:** Managed in `backend/utils/corsOrigins.js`.
- **Validation:** Basic request body validation and email format checking are performed in the `/api/contact` endpoint.

## Deployment & Infrastructure
- **Coolify:** This project is managed by **Coolify**, which handles the deployment and environment orchestration.
- **Frontend:** Static files from `dist/` should be served by a web server. Ensure the server handles client-side routing by redirecting unknown paths to `index.html`.
- **Backend:** Can be containerized using the provided `backend/Dockerfile`. Coolify typically handles building and running this container.
