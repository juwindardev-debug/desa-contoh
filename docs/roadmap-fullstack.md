# Pendekatan Full-Stack (roadmap.sh) — Penerapan di Proyek Desa Contoh

Proyek ini dibangun mengikuti **roadmap.sh/full-stack**: satu developer menangani **front-end + back-end + database + deployment**. Berikut pemetaan setiap area roadmap ke implementasi nyata di repo ini.

## 1. Front-end
| Roadmap | Implementasi |
|---|---|
| HTML/CSS/JS | Next.js App Router + TypeScript, Tailwind CSS, Framer Motion |
| Framework UI | React 18 (Server + Client Components) |
| Komponen & state | Komponen reusable (`components/ui`, `sections`, `admin`, `warga`), hooks (`useWarga`, `usePengajuan`) |
| Aksesibilitas & responsif | Mobile-first, dark mode (`next-themes`), ARIA labels |

## 2. Back-end
| Roadmap | Implementasi |
|---|---|
| Bahasa & runtime | Node.js (serverless/runtime Next) |
| Framework full-stack | **Next.js API Routes** (REST) |
| API design (REST) | `/api/auth`, `/api/pengajuan`, `/api/warga/*`, `/api/admin/*`, `/api/health` |
| Auth & sesi | JWT (`jose`) di cookie httpOnly, dua peran (admin & warga), bcrypt untuk password/PIN |
| Validasi | Validasi server-side di setiap route |
| Business logic | Alur surat 6 tahap, verifikasi warga, notifikasi otomatis |

## 3. Database (SQL)
| Roadmap | Implementasi |
|---|---|
| SQL & relasi | **PostgreSQL** — tabel: admins, warga, pengajuan, riwayat, dokumen, konten, penduduk, aset, produk, program, pesan, bantuan, survei, pengaduan, setting, dst. |
| Migrasi/skema | DDL idempotent (`CREATE TABLE IF NOT EXISTS`) + seed data |
| Dev vs Prod | **PGlite** (Postgres WASM) untuk dev; **Neon Postgres** untuk produksi — SQL identik |

## 4. Version Control (Git)
- Git repo (siap `git init` → GitHub), `.gitignore` (node_modules, `.next`, `data`, dsb).
- Alur: feature branch → PR → CI.

## 5. Testing
- **Smoke test menyeluruh** (`scripts/smoke.mjs`) — 72+ assertion (halaman, auth, semua modul, alur warga, download).
- `scripts/smoke-modul2.mjs` — modul tambahan (tamu, surat dinas, kelompok, status desa, komentar).
- `npm run typecheck` — validasi tipe (TypeScript strict).

## 6. CI/CD
- **GitHub Actions** (`.github/workflows/ci.yml`): install → typecheck → build → jalankan server → smoke test.
- **Deploy**: Vercel (Next.js) + Neon, otomatis dari push ke `main`.

## 7. Deployment & Ops
- **Docker** multi-stage (`Dockerfile`, output standalone) + `docker-compose.yml` (app + Postgres).
- **Health check**: `GET /api/health` (status DB + uptime).
- **Security headers** (CSP, X-Frame-Options, nosniff, Referrer-Policy) via `next.config.mjs`.
- **Env management**: `.env.example` (DATABASE_URL, AUTH_SECRET, ADMIN_*, SMTP_*, WA_*).

## 8. API & Integrasi
- REST JSON, konsisten (`{ data }` / `{ error }`).
- Adapter notifikasi email (SMTP) & WhatsApp (gateway) — aktif bila env diisi.
- Generator PDF (surat, laporan, produk hukum) via `pdf-lib`.

## Perintah
```bash
npm run dev        # dev (PGlite)
npm run typecheck  # cek tipe
npm run build      # build produksi
npm test           # smoke test (butuh server jalan)
npm run verify     # typecheck + build + smoke
docker compose up --build   # jalankan app + Postgres via Docker
```
