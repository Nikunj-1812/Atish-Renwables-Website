# API Documentation — Atish Renewables

- **Base Paths**: `/api` and `/api/v1` (both mount the same router for backward-compatible versioning).
- **Standard JSON Response Envelope**:
  ```json
  {
    "success": true,
    "message": "Human-readable status message",
    "data": {},
    "errors": []
  }
  ```

---

## 1. Health & System
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns `{ status: "ok", database: "connected" \| "disconnected", uptimeSeconds, timestamp }`. |

## 2. Authentication
| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | 10 / 15m | Body: `{ username, password }`. Sets `HttpOnly` cookie `atish_admin_token` and returns `{ token, admin }`. |
| `GET` | `/api/auth/me` | Admin (`protect`) | General | Verifies active JWT cookie or `Authorization: Bearer` token and returns `{ admin }`. |
| `POST` | `/api/auth/logout` | Admin (`protect`) | General | Revokes JWT `jti` server-side and clears `atish_admin_token` cookie. |

## 3. Solar Calculator & Reports
| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/solar/calculate` | Public | 60 / 15m | Computes solar plant size, generation, savings, payback, ROI, and environmental metrics. Logs CRM lead if `name` & `phone` are provided. |
| `GET` | `/api/solar/download-pdf` | Public | 30 / 15m | Query: `inputMode`, `inputValue`, `customerType`, `pincode`, `state`, `name`, `phone`, `email`. Streams a 2-page PDF (`application/pdf`). |
| `POST` | `/api/solar/email-report` | Public | 15 / 15m | Generates PDF via `PassThrough` stream and sends email attachment to validated `email` via SMTP (simulated in dev if SMTP env vars are unset). |

## 4. Public Contact, Brochure & Catalog
| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/contact` | Public | 30 / 15m | Body: `{ name, phone, email, city, requirement, monthlyBill?, message? }`. |
| `GET` | `/api/services` | Public | General | Returns the 10 standardized EPC service offerings. |
| `GET` | `/api/projects` | Public | General | Query: `search`, `category`, `megaProject`. Falls back to showcase defaults if DB is disconnected. |
| `GET` | `/api/projects/:id` | Public | General | Returns single project case study (`400` invalid ObjectId, `404` not found). |
| `GET` | `/api/team` | Public | General | Query: `search`. Returns leadership profiles (or defaults when DB is disconnected). |
| `GET` | `/api/team/:id` | Public | General | Returns single team member. |
| `GET` | `/api/brochure/download` | Public | 40 / 15m | Downloads `Atish Renewables Brochure.pdf`. |
| `GET` | `/api/vcard/download` | Public | 60 / 15m | Query: `name`, `phone`, `email`, `company`. Downloads sanitized `.vcf` vCard. |

## 5. Admin CRM, Projects, Team & Media (`protect` required)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/leads/stats` | Returns `{ totalLeads, todayLeads, monthlyLeads, convertedLeads, conversionRate }`. |
| `GET` | `/api/leads` | Paginated, sortable, filterable lead listing (`requirement`, `status`, `search`, `dateFrom`, `dateTo`, `page`, `limit`, `sortBy`, `sortOrder`). |
| `GET` | `/api/leads/export` | Exports filtered leads as formula-sanitized CSV (`text/csv`). |
| `GET` | `/api/leads/:id` | Single lead detail including `statusHistory`. |
| `PUT` / `PATCH` | `/api/leads/:id` | Updates `status` and/or `notes`, appending `statusHistory`. |
| `DELETE` | `/api/leads/:id` | Deletes a lead permanently. |
| `POST` / `PATCH` / `DELETE` | `/api/projects` / `/:id` | Create, partially update, or delete projects (field-allowlisted). |
| `POST` / `PATCH` / `DELETE` | `/api/team` / `/:id` | Create, partially update, or delete team members (field-allowlisted, `http(s):` virtual card check). |
| `POST` | `/api/upload-image` | Multipart `image` field (`<= 5 MB`), magic-byte verified (JPEG/PNG/WebP/GIF), uploaded to Cloudinary (prod) or `/uploads/` (dev). |
