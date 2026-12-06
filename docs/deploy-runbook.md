# Runbook Deploy Staging — Vercel + Neon + Vercel Blob

Panduan langkah demi langkah. Semua perintah dijalankan dari folder proyek `D:\Projects\desa-premium`.
Repo sudah ter-commit & siap push. Ikuti berurutan.

---

## Langkah 1 — Push ke GitHub
1. Buat repo **kosong** (tanpa README) di https://github.com/new → mis. nama `desa-contoh`.
2. Jalankan (ganti `<USER>/<REPO>`):
```powershell
cd D:\Projects\desa-premium
git remote add origin https://github.com/<USER>/<REPO>.git
git branch -M main
git push -u origin main
```
> Jika diminta login, gunakan Personal Access Token (Settings → Developer settings → Tokens) sebagai password.

## Langkah 2 — Buat database Neon (Postgres)
1. https://neon.tech → **Sign up / Log in** → **New Project** (region terdekat, mis. Singapore).
2. Salin **Connection string** mode **Pooled**:
```
postgresql://<user>:<pass>@<host>.neon.tech/<db>?sslmode=require
```
> Catat: `DATABASE_URL`. (Tabel dibuat otomatis saat request pertama.)

## Langkah 3 — Import ke Vercel
1. https://vercel.com → **Add New… → Project** → **Import Git Repository** → pilih repo `desa-contoh`.
2. Framework: **Next.js** (otomatis). **Jangan deploy dulu** — buka **Environment Variables** dulu (Langkah 4).

## Langkah 4 — Set Environment Variables (Production & Preview)
| Key | Nilai |
|---|---|
| `DATABASE_URL` | connection string Neon (Langkah 2) |
| `AUTH_SECRET` | string acak kuat — jalankan: `[Convert]::ToBase64String((1..32 \| % {Get-Random -Max 256}))` |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | password admin yang kuat (jangan `admin123`) |
| `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` (isi setelah tahu domain) |
| `BLOB_READ_WRITE_TOKEN` | dari Langkah 5 |

## Langkah 5 — Buat Vercel Blob (object storage)
1. Di project Vercel → tab **Storage** → **Create Database → Blob** → **Create**.
2. Salin **`BLOB_READ_WRITE_TOKEN`**, tambahkan sebagai env var (Langkah 4) untuk Production & Preview.

## Langkah 6 — Deploy
- Klik **Deploy**. Tunggu build selesai.
- Setelah dapat domain, update env `NEXT_PUBLIC_SITE_URL` = `https://<project>.vercel.app` lalu **Redeploy** (agar QR verifikasi surat menunjuk domain benar).

## Langkah 7 — Verifikasi staging
1. Buka `https://<project>.vercel.app/api/health` → harus `{"status":"ok","db":"up"}`.
2. Login admin: `https://<project>.vercel.app/admin` (pakai `ADMIN_USERNAME`/`ADMIN_PASSWORD`).
3. Login warga demo: NIK `3520011203900001`, PIN `123456` (data seed). **Ganti/hapus data demo sebelum publik.**
4. Uji: buka berita → detail, unduh laporan PDF, Lapak → pesan produk, admin → kelola pengajuan.

## Langkah 8 — Jalankan tes otomatis ke staging (dari lokal)
```powershell
cd D:\Projects\desa-premium
$env:BASE="https://<project>.vercel.app"
node scripts/smoke.mjs
node scripts/smoke-links.mjs
node scripts/smoke-storage.mjs
$env:RATE_LIMIT_DISABLED="1"  # opsional; hindari 429 saat uji beruntun
node scripts/e2e.mjs
node scripts/security.mjs
```
> Catatan: `e2e`/`security` mengasumsikan akun admin default `admin/admin123`. Jika Anda mengganti `ADMIN_PASSWORD` di produksi, sesuaikan variabel di skrip atau uji manual login.

## Checklist go-live (setelah staging OK)
- [ ] Ganti/hapus data contoh (berita, penduduk, pengajuan seed).
- [ ] `ADMIN_PASSWORD` kuat & rahasia; `AUTH_SECRET` acak.
- [ ] Blob aktif (upload dokumen tidak lagi di DB).
- [ ] Domain kustom + HTTPS (Vercel otomatis) bila perlu.
- [ ] Rate limiter terdistribusi (Upstash/Vercel KV) — disarankan untuk serverless.
- [ ] Sentry + uptime monitoring; `robots.txt`/`sitemap`.
- [ ] Halaman Kebijakan Privasi & Syarat sudah live; sesuaikan kontak desa.
- [ ] (Opsional) upgrade Next.js 16 + regresi penuh.

## Catatan teknis
- Dev lokal memakai **PGlite** (tanpa setup). Di Vercel otomatis memakai **Neon** karena `DATABASE_URL` diset.
- Dokumen: **Vercel Blob** bila `BLOB_READ_WRITE_TOKEN` diset; jika tidak, fallback base64 di DB.
- Jangan commit `.env` / `data/` (sudah di `.gitignore`).
