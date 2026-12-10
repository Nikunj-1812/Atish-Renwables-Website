# Changelog — Enterprise Upgrade

## Unreleased / Enterprise Production Upgrade

### Security & Backend Hardening
- Fixed broken PDF attachment stream in `POST /api/solar/email-report` by switching from a second `PDFDocument` instance to Node `PassThrough`.
- Fixed WinAnsi `₹` glyph corruption in `pdfService.js` PDF tables and charts (`Rs. ` prefix) and fixed right-aligned label overflow/collisions in both SVG and PDF 30-year ROI charts.
- Enforced strict raster image MIME allowlist + magic-byte signature verification in `uploadController.js` / `upload.js` (blocking `image/svg+xml` XSS uploads).
- Added HTML escaping (`escapeHtml`), CSV formula injection sanitization (`sanitizeCsvCell`), vCard `\r` stripping, and `http:`/`https:` protocol checks for `virtualCardLink` and `imageUrl`.
- Removed mass assignment (`...req.body` spreads) in `projectController.js` and `teamController.js`; split `POST` vs partial `PATCH` validation.
- Restricted CORS to explicit `ALLOWED_ORIGINS` (returning `403` on rejection) and added `helmet` `crossOriginResourcePolicy`, `100kb` JSON payload cap, structured `requestLogger`, and rate limiters on PDF, email report, upload, and brochure endpoints.
- Added `jti` token revocation on logout, `GET /api/auth/me`, `HttpOnly` cookie support alongside Bearer fallback, constant-time username comparison, and sanitized `401` JSON responses.
- Upgraded vulnerable dependencies via `npm audit fix` and upgraded `nodemailer` to `^10.6.6`; added MongoDB `mongodb` override (`^6.22.0`) in root `package.json`.
- Added Mongoose query indexes, connection pooling (`maxPoolSize: 10`), `bufferCommands: false` fast-fail, `MONGO_URI` `@` encoding diagnostic, graceful `SIGTERM`/`SIGINT` shutdown, `/api/v1` versioned alias, and offline catalog fallback.

### Single Localhost & Structure
- Added `scripts/dev.mjs` and root `npm run dev` to launch `backend`, `admin`, and `frontend` under one unified entry point (`http://localhost:5173`, `/admin`, `/api`, `/uploads`).
- Centralized frontend/admin API URLs (`frontend/src/config/siteConfig.js`, `admin/src/config/constants.js`), switched dev env configs to `/api`, removed hardcoded Render fallback URLs from source files, and removed dead files (`Card.jsx`, `CountUp.jsx`, `HomeServicesSection.jsx`, `SectionWrapper.jsx`, `WhatsAppFloating.jsx`, `admin/src/utils/motion.js`, `backend/src/config/solarPricing.js`).

### UI/UX, Loading, Responsiveness, Accessibility & Performance
- Preserved original brand identity, colors, typography, and layouts while fixing duplicate "Why Choose Us" / "Process" sections on Home (`ServicesSection showExtras={false}`).
- Fixed missing `@keyframes loaderPulse`, refined branded intro overlay (`950ms`, session-scoped, reduced-motion safe), added skeleton loaders (`Skeleton.jsx`), PDF download progress indicator, and error-retry states.
- Fixed mobile responsiveness (`overflow-x: clip`, `.calc-contact-grid` mobile single-column stacking, `16px` mobile inputs, kept `.about-media` visible cleanly on mobile, collapsible mobile sidebar drawer in Admin).
- Fixed Admin UX: single `<h1>` per page, accessible `ConfirmModal` replacing `window.confirm()`, inline modal error alerts, unified `In Progress` status options, `401` auto-redirect, and `URL.revokeObjectURL` cleanup.
- Compressed active images (`-83%` payload across hero/logo assets) and removed ~20 MB of duplicate/unused image files.

### Legal, SEO, Tests & Documentation
- Added `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, and `*` (`NotFound`) pages with Footer and form links.
- Added dynamic `<SeoHead>` metadata, JSON-LD `LocalBusiness` schema, `robots.txt`, `sitemap.xml`, `noindex` on admin, `MotionConfig reducedMotion="user"`, and skip-to-content link.
- Added automated test suites (`backend/tests/*.test.js` — 17 passing tests) and 9 documentation guides in `docs/`.
