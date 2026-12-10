# Performance Report — Atish Renewables

## 1. Summary of Optimizations
Performance engineering focused on reducing oversized media payloads, eliminating broken preloads and redundant assets, fixing blocking splash/loading states, preventing memory leaks, and adding database query optimizations.

---

## 2. Measured Image & Asset Optimization (`sharp`)
Approximately **20+ MB** of duplicate and unused image assets (`contect.*`, `project.*`, `projects.jpg`, `contact.jpg`, redundant `public/*.png` copies, 0-byte `ready-hero.png`) were removed, and active hero/logo images were compressed in place:

| Asset | Before (KB) | After (KB) | Reduction |
| :--- | ---: | ---: | ---: |
| `frontend/src/assets/Home.png` | 1,635 | 511 | **-68.7%** |
| `frontend/src/assets/About.png` | 1,427 | 384 | **-73.1%** |
| `frontend/src/assets/Service.png` | 1,678 | 459 | **-72.6%** |
| `frontend/src/assets/Calculator.png` | 1,874 | 547 | **-70.8%** |
| `frontend/public/contact.webp` | 2,272 | 151 | **-93.4%** |
| `frontend/public/projects.webp` | 2,751 | 110 | **-96.0%** |
| `admin/src/assets/logo.png` | 1,256 | 35 | **-97.2%** |
| **Total (Active Optimized Set)** | **12,893 KB** | **2,197 KB** | **-83.0%** |

---

## 3. Production Build Output (Measured via Vite 5.4.21)

### Frontend (`frontend/` — built in 4.03s)
- Main entry bundle: `index-*.js` `325.38 kB` (`107.84 kB` gzip)
- Stylesheet: `index-*.css` `48.80 kB` (`10.12 kB` gzip)
- Route-level code-split chunks (`React.lazy` + hover prefetch):
  - `Home`: `6.12 kB` (`2.97 kB` gzip)
  - `Services`: `7.78 kB` (`3.08 kB` gzip)
  - `Projects`: `8.80 kB` (`2.96 kB` gzip)
  - `ProjectDetail`: `6.57 kB` (`2.56 kB` gzip)
  - `Calculator`: `37.30 kB` (`10.42 kB` gzip)
  - `Contact`: `7.58 kB` (`3.30 kB` gzip)
  - `About`: `3.77 kB` (`1.82 kB` gzip)

### Admin Portal (`admin/` — built in 4.55s)
- Main entry bundle: `index-*.js` `169.88 kB` (`55.61 kB` gzip)
- API client chunk: `api-*.js` `176.12 kB` (`60.30 kB` gzip)
- Stylesheet: `index-*.css` `17.82 kB` (`4.36 kB` gzip)

---

## 4. Runtime & Backend Improvements
- **Hero LCP & Head Cleanup**: Removed broken `<link rel="preload" href="/home.webp">` and unused `/logo.webp` preload in `frontend/index.html`; switched `HeroSection` background images to eager loading across all routes.
- **Non-Blocking Intro Splash**: Shortened `intro-overlay` from `1800ms` (with mismatched `4.2s` child animation) to `950ms` once per browser session (`sessionStorage`) and disabled automatically under `prefers-reduced-motion: reduce`.
- **Skeleton Loaders & Sticky Header**: Added CSS shimmer skeletons (`Skeleton.jsx`) and changed `overflow-x: hidden` to `overflow-x: clip` so `position: sticky` works without layout shifts.
- **Database Queries & Memory**: Added MongoDB indexes (`Lead`, `Project`, `Team`), `.lean()` on read queries, `maxPoolSize: 10`, `bufferCommands: false` fast-fail, and `URL.revokeObjectURL()` cleanup in `ProjectsPage`, `TeamPage`, and `ImageDropzone`.
- **Note on Core Web Vitals**: Live browser Lighthouse scores (LCP, INP, CLS) were **Not verified** in a headless browser during this session and should be measured post-deployment against the production URL.
