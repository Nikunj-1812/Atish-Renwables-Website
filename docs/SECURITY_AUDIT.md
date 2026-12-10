# Security Audit Report — Atish Renewables

## 1. Executive Summary
A full-stack OWASP-aligned security audit was conducted across `backend/`, `frontend/`, `admin/`, and npm dependencies. All identified critical and high-risk application-layer vulnerabilities were remediated and covered by automated tests (`backend/tests/`).

---

## 2. Remediated Application Vulnerabilities

| ID | Risk | Location | Finding | Remediation Applied |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **Critical** | `backend/src/controllers/uploadController.js`, `middleware/upload.js` | `file.mimetype.startsWith('image/')` allowed `image/svg+xml` (stored XSS) and trusted client-sent MIME headers. | Allowlisted JPEG/PNG/WebP/GIF only and enforced server-side magic-byte signature verification (`detectImageMimeFromMagicBytes`). |
| **SEC-02** | **High** | `frontend/src/components/TeamSection.jsx`, `admin/src/pages/TeamPage.jsx`, `requestValidators.js` | `virtualCardLink` accepted `javascript:`/`data:` URLs via `new URL()`, creating stored XSS risk on `<a href>`. | Enforced `http:`/`https:` scheme allowlists (`isSafeHttpUrl`) on backend validators, Admin form submission, and Frontend rendering (`rel="noopener noreferrer"`). |
| **SEC-03** | **High** | `backend/src/app.js`, `backend/src/config/env.js` | Regex CORS accepted any `http(s)://*.vercel.app` or `*.onrender.com` origin with `credentials: true`; rejections returned HTTP `500`. | Restricted CORS strictly to configured `ALLOWED_ORIGINS` (no wildcard subdomains); rejected origins return `403`. |
| **SEC-04** | **High** | `backend/src/controllers/leadController.js`, `emailService.js`, `vcardService.js` | Unescaped CSV cells (`=`, `+`, `-`, `@`), unescaped HTML in emails (`customerData.name`), and unstripped `\r` in vCard output. | Added `sanitizeCsvCell`, `escapeHtml`, and `\r` stripping in `escapeVCardValue`. |
| **SEC-05** | **High** | `backend/src/controllers/projectController.js`, `teamController.js`, `requestValidators.js` | Raw `...req.body` spread allowed mass assignment (`isDefault`, `createdAt`); `PATCH` failed partial updates while `POST` skipped `systemSizeKw`. | Explicitly allowlisted mutable fields; added `{ partial: true }` validation mode and string length caps. |
| **SEC-06** | **High** | `backend/src/services/authService.js`, `authController.js`, `authMiddleware.js` | Logout was a no-op (tokens stayed valid); `authMiddleware` leaked `error.message`; no `HttpOnly` cookie or `/auth/me` session verification. | Added `jti` claims + memory-bounded token revocation on logout, `HttpOnly`/`SameSite` cookie support alongside Bearer fallback, `GET /api/auth/me`, constant-time username comparison, and sanitized `401` JSON responses. |
| **SEC-07** | **Medium** | `backend/src/middleware/rateLimiters.js`, `app.js`, `errorHandler.js` | Public PDF download, email report, brochure download, and upload routes lacked rate limits; no JSON payload cap; `errorHandler` returned `500` for `MulterError`/JSON syntax/Mongoose errors. | Added targeted rate limiters (`pdfLimiter`, `emailReportLimiter`, `uploadLimiter`, `brochureLimiter`, `apiGeneralLimiter`), `100kb` JSON limit, `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })`, and structured `4xx` mapping hiding stack traces in production. |

---

## 3. Dependency Vulnerability Audit (`npm audit --omit=dev`)

| Workspace | Before Remediation | After `npm audit fix` & Targeted Upgrades | Remaining Notes |
| :--- | :--- | :--- | :--- |
| **backend** | 8 (`1 moderate, 4 high, 3 critical`) | **2 critical** (transitive `mongodb` in `mongoose@8.x`; `nodemailer` upgraded to `10.x`, `multer`/`body-parser`/`proxy-addr`/`qs`/`ip-address` patched) | Root `package.json` adds `"overrides": { "mongodb": "^6.22.0" }` for workspace installs; upgrading `mongoose` to `9.x` is a major-version decision deferred to avoid breaking schema behavior. |
| **frontend** | 3 (`2 moderate, 1 high`) | **2** (`1 moderate, 1 high` in `react-router-dom@6.x` -> fix requires breaking v7 upgrade) | App does not pass untrusted external redirect URLs into React Router redirects. |
| **admin** | 6 (`2 moderate, 4 high`) | **2** (`1 moderate, 1 high` in `react-router-dom@6.x`; `axios`, `follow-redirects`, `form-data` patched) | Admin routes are internal and behind authentication (`noindex, nofollow`). |

---

## 4. Remaining Security Recommendations
1. **MongoDB Atlas Credentials**: Verify `MONGO_URI` in `backend/.env` (resolved Atlas `bad auth` error reported during testing).
2. **Distributed Token Revocation**: If scaling `backend` horizontally across multiple instances, replace the in-memory `revokedTokens` `Map` in `authService.js` with Redis.
3. **Rotate Secrets**: Ensure `JWT_SECRET` (32+ random characters) and `ADMIN_PASSWORD_HASH` (bcrypt cost >= 10) are distinct between staging and production.
