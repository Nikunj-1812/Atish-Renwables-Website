# Environment Setup Guide — Atish Renewables

## 1. Prerequisites
- Node.js `>= 20.x` (tested on Node 24 with native `node --test`)
- npm `>= 10.x`
- MongoDB Atlas connection string (or local MongoDB instance)
- Cloudinary account (required in production for image uploads)
- SMTP credentials (optional in dev; required in production for emailing solar PDF reports)

---

## 2. Backend Environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No (default `5000`) | Express HTTP server port |
| `NODE_ENV` | Yes | `development` or `production` |
| `MONGO_URI` | Yes | MongoDB connection string. **Important:** URL-encode special characters in passwords (e.g., `@` -> `%40`, `#` -> `%23`) and include database name before `?`. |
| `JWT_SECRET` | Yes | Random high-entropy secret (`>= 32` characters) |
| `ADMIN_USERNAME` | Yes | Admin CRM login username |
| `ADMIN_PASSWORD_HASH` | Yes | Bcryptjs hash of admin password |
| `ALLOWED_ORIGINS` | Recommended | Comma-separated allowed CORS origins (never `*` in production) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Prod Required | Cloudinary credentials for project/team uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL` | Prod Required | Nodemailer SMTP configuration for PDF report emails |

Generate a bcrypt hash safely without storing plaintext passwords in history:
```powershell
node -e "const bcrypt = require('./backend/node_modules/bcryptjs'); console.log(bcrypt.hashSync('YOUR_STRONG_PASSWORD', 12));"
```

---

## 3. Frontend & Admin Environment
- **Local Development**:
  - `frontend/.env.development`: `VITE_API_URL=/api`
  - `admin/.env.development`: `VITE_ADMIN_API_URL=/api`
- **Production (Separate Origins)**:
  - `frontend`: set `VITE_API_URL=https://<your-backend-domain>/api` and `VITE_SITE_URL=https://www.atishrenewables.com`
  - `admin`: set `VITE_ADMIN_API_URL=https://<your-backend-domain>/api`

---

## 4. Single-Command Local Development Startup
From the repository root:
```powershell
npm run dev
```
This launches backend (`5000`), admin (`5174`), and frontend (`5173`) and proxies everything through one origin:
- **Website**: `http://localhost:5173`
- **Admin CRM**: `http://localhost:5173/admin/login`
- **API Health**: `http://localhost:5173/api/health`
