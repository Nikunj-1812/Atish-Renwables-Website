# Production Deployment Guide — Atish Renewables

## 1. Deployment Topology
The platform supports both **split cloud hosting** (e.g., Vercel for `frontend` & `admin`, Render/Node host for `backend`, MongoDB Atlas, Cloudinary) and **single-origin reverse-proxy hosting** (Nginx/Cloudflare routing `/api` -> backend, `/admin` -> admin dist, `/` -> frontend dist).

---

## 2. Pre-Deployment Checklist
1. **Verify MongoDB Atlas**:
   - Confirm Database Access user credentials in `MONGO_URI` (URL-encode any special characters such as `@` as `%40`).
   - Confirm Network Access IP allowlist permits your backend host egress IPs.
   - Run seed script if deploying to an empty database:
     ```powershell
     node backend/src/migrations/seedDefaults.js
     ```
2. **Verify Production Environment Variables**:
   - `NODE_ENV=production`
   - Strong `JWT_SECRET` (`>= 32` chars) and `ADMIN_PASSWORD_HASH` (cost `>= 12`)
   - Explicit `ALLOWED_ORIGINS` listing exact frontend and admin HTTPS URLs (no `*`)
   - `CLOUDINARY_*` configured (local disk fallback is disabled in production)
   - `SMTP_*` and `FROM_EMAIL` configured for PDF email dispatch
   - `VITE_API_URL` (frontend) and `VITE_ADMIN_API_URL` (admin) set in Vercel/hosting build settings
3. **Run Verification Suite**:
   ```powershell
   npm test
   npm run build
   ```

---

## 3. Caching, HTTPS & Monitoring Recommendations
- **HTTPS**: Terminate TLS at Vercel/Render/CDN; `app.set('trust proxy', 1)` and `Secure` cookies are active when `NODE_ENV=production`.
- **Static Asset Caching**: Vite outputs content-hashed JS/CSS/media filenames under `/assets/*` (safe for `Cache-Control: public, max-age=31536000, immutable`). Local `/uploads` uses `maxAge: '7d'`.
- **Health Checks**: Poll `GET /api/health` (`database: "connected"` indicates healthy DB connectivity).
- **Structured Logs**: Backend emits single-line JSON logs with `requestId`, `method`, `path`, `statusCode`, `durationMs`, and `ip` (no secrets or request bodies logged).
- **Backup & Recovery**: Enable MongoDB Atlas automated daily snapshots + point-in-time recovery, and export CRM leads periodically via Admin CSV export (`GET /api/leads/export`).
- **Legal Review**: Replace `[PLACEHOLDER]` fields in `PRIVACY_POLICY.md` / `TERMS_AND_CONDITIONS.md` and `frontend/src/pages/` after review by an Indian legal professional.
