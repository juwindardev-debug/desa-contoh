# Architecture — Desa Contoh

## Stack (recommended for this project)
- **Next.js 14 (App Router) + TypeScript** — UI + API routes in one codebase (ideal for Vercel).
- **Tailwind CSS** — design system; **Framer Motion** (motion), **Recharts** (charts), **Embla** (carousel), **lucide-react** (icons), **next-themes** (dark mode).
- **Database: Postgres** — **Neon** in production (serverless Postgres + pooling), **PGlite** (Postgres WASM) for local dev with zero setup. Same SQL dialect.
- **Auth:** username+password (bcrypt hash) → **JWT session in an httpOnly cookie** (`jose`, HS256). Route-level guard on admin APIs.
- **PDF:** `pdf-lib` generates the letter on demand (`/api/pengajuan/[id]/pdf`).
- **Notifications:** `nodemailer` (SMTP) + generic WhatsApp gateway adapter; auto-simulated when env not set.
- **Deploy:** GitHub → Vercel (auto CI/CD) + Neon. (Netlify possible; Vercel preferred for Next.js.)

## Data model
```
admins(id serial pk, username unique, password_hash, name, created_at)
pengajuan(id text pk, jenis, nama, nik, alamat, wa, keperluan,
          dokumen text(json), status, catatan, created_at, updated_at)
riwayat(id serial pk, pengajuan_id fk -> pengajuan, status, waktu, oleh, catatan)
```

## API
| method | path | auth | purpose |
| --- | --- | --- | --- |
| POST | /api/auth/login | – | login, set session cookie |
| POST | /api/auth/logout | – | clear cookie |
| GET | /api/auth/me | cookie | current admin |
| GET | /api/pengajuan | admin | list + stats |
| POST | /api/pengajuan | public | create request (validated) |
| GET | /api/pengajuan/[id] | public | track by ticket |
| PATCH | /api/pengajuan/[id]/status | admin | change status + audit + notify |
| GET | /api/pengajuan/[id]/pdf | public | download letter PDF |

## Env (see .env.example)
- `DATABASE_URL` (Neon; omit for local PGlite)
- `AUTH_SECRET` (JWT signing)
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` (first-run seed)
- `SMTP_*`, `WA_API_URL`, `WA_API_TOKEN` (optional notifications)

## Build order
1. Public site (done) → 2. Services wizard + track (done) → 3. Admin auth + dashboard (done) → 4. PDF + notifications (done) → 5. Deploy (Vercel+Neon).
