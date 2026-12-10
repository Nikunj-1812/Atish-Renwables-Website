# Project Architecture — Atish Renewables

## 1. Overview
Atish Renewables is a modular monorepo containing three coordinated JavaScript applications sharing unified local development proxying and independent production deployment capabilities:

1. **Public Web Application (`frontend/`)** — React 18 + Vite 5 + React Router 6 + Framer Motion + custom design-token CSS (`frontend/src/styles/global.css`).
2. **Admin CRM Portal (`admin/`)** — React 18 + Vite 5 + Tailwind CSS + Axios + React Dropzone (`admin/src/`).
3. **REST API & PDF/Email Engine (`backend/`)** — Node.js + Express 5 + Mongoose 8 (MongoDB) + PDFKit + Nodemailer + Cloudinary.

---

## 2. Repository Structure

```text
Atish-Renwables-Website/
├── package.json                  # Root scripts (dev, build, test, start) & npm overrides
├── scripts/
│   └── dev.mjs                   # Unified cross-platform dev runner (backend + admin + frontend)
├── docs/                         # Technical, security, legal & deployment documentation
├── frontend/
│   ├── index.html                # SEO defaults, theme color, Google Fonts
│   ├── vite.config.js            # Single-origin dev gateway (:5173 -> /api, /uploads, /admin)
│   ├── public/
│   │   ├── robots.txt
│   │   ├── sitemap.xml
│   │   ├── contact.webp, projects.webp, logo.webp, footer-wave.svg
│   │   └── assets/Atish Renewables Brochure.pdf
│   └── src/
│       ├── App.jsx               # Router, MotionConfig reducedMotion, branded intro overlay, lazy routes
│       ├── config/siteConfig.js  # Centralized API_URL, SITE_URL, BRAND_INFO
│       ├── data/siteData.js      # Navigation, social, fallback showcase data
│       ├── utils/
│       │   ├── api.js            # Fetch client with timeout, safe JSON parsing, AbortController
│       │   ├── motion.js         # Shared Framer Motion presets
│       │   └── solarCalculator.js# Core solar capacity, savings, payback & carbon logic
│       ├── components/           # Navbar, Footer, HeroSection, Calculator, Chatbot, Skeleton, SeoHead, etc.
│       └── pages/                # Home, Services, Projects, ProjectDetail, Calculator, Contact, About, Legal, NotFound
├── admin/
│   ├── index.html                # Admin shell with noindex, nofollow meta
│   ├── vite.config.js            # Serves under /admin/ in dev; configurable base in prod
│   └── src/
│       ├── auth/                 # authStore (JWT expiry checks), ProtectedRoute (401 event listener)
│       ├── config/constants.js   # Centralized API_BASE_URL & unified LEAD_STATUS_OPTIONS
│       ├── services/api.js       # Axios client (withCredentials: true, timeout, 401 dispatch)
│       ├── layout/               # AdminLayout, Sidebar (desktop sticky + mobile drawer), Topbar
│       ├── components/           # ConfirmModal, Skeleton, ImageDropzone, LeadTable, LeadFilters, LeadDetailModal
│       └── pages/                # LoginPage, DashboardPage, LeadsPage, ProjectsPage, TeamPage, SettingsPage
└── backend/
    ├── .env.example              # Safe environment variable template
    ├── tests/                    # Automated Node native test suites (security, solar/PDF, integration)
    └── src/
        ├── server.js             # Env validation, DB connect, HTTP server & graceful SIGTERM/SIGINT shutdown
        ├── app.js                # Helmet, strict CORS, requestLogger, body limits, /api & /api/v1 mounts
        ├── config/               # env.js, db.js (pool + offline resilience), cloudinary.js
        ├── middleware/           # authMiddleware.js, errorHandler.js, notFound.js, rateLimiters.js, requestLogger.js, upload.js
        ├── models/               # Lead.js, Project.js, Team.js (with query indexes), index.js
        ├── routes/               # Modular Express routers mounted under /api and /api/v1
        ├── controllers/          # Explicit allowlisted request handlers
        ├── services/             # Business logic, PDFKit vector report, Nodemailer, vCard, DB/fallback queries
        ├── utils/                # apiResponse.js, escapeRegex.js, requestValidators.js, sanitize.js, solarCalculator.js
        └── migrations/           # seedDefaults.js
```

---

## 3. Single Localhost Gateway & Request Flow
During local development (`npm run dev`), `scripts/dev.mjs` launches all three servers and exposes **one unified entry point** at `http://localhost:5173`:

- `http://localhost:5173/*` → Public Frontend (`frontend`)
- `http://localhost:5173/admin/*` → Admin CRM (`admin` via Vite proxy to port `5174` with `base: '/admin/'` and WebSocket HMR)
- `http://localhost:5173/api/*` & `/uploads/*` → Backend API (`backend` via Vite proxy to `127.0.0.1:5000`)

In production, `frontend` and `admin` use `VITE_API_URL` / `VITE_ADMIN_API_URL` environment variables to point to the hosted Express API origin while defaulting to `/api` for same-origin reverse-proxy deployments.

---

## 4. Database Architecture & Resilient Offline Mode
- **Models**: `Lead`, `Project`, `Team` (`backend/src/models/`), with compound/single indexes on `createdAt`, `status`, `requirement`, `isMegaProject`, and `category`.
- **Connection Pooling**: `maxPoolSize: 10`, `minPoolSize: 1`, `serverSelectionTimeoutMS: 5000`, `mongoose.set('bufferCommands', false)` so disconnected states fail fast rather than hanging for 10s.
- **Graceful Degradation**: Public read endpoints (`GET /api/projects`, `GET /api/team`, `GET /api/services`) serve verified default catalog entries if MongoDB is unreachable; write endpoints fail fast with `503` (or non-blocking dev simulation for public lead capture).
