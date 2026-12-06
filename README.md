# Desa Sukamaju — Website Desa Premium

Portal desa modern & produksi-siap: **situs publik + Layanan Mandiri warga + Dashboard Admin**, dibangun dengan **Next.js 14 + TypeScript + Tailwind**, database **Postgres (Neon)** dengan fallback lokal **PGlite**, auth **JWT cookie**, **PDF surat otomatis**, dan **notifikasi email/WhatsApp** (adapter).

> Dibangun clean-room mengikuti metodologi **replica-skill** (recon → architect → design → build → backend → test → diff → brand → deploy). Artefak ada di folder `replica/`.

## ✨ Fitur

**Situs publik** — hero + statistik, profil (tab), pemerintahan, statistik (grafik), transparansi APBDes (anggaran vs realisasi + progres proyek), carousel wisata + lapak UMKM, berita/pengumuman/agenda, dashboard IoT (simulasi), layanan + pengaduan, chatbot, dark mode, animasi, responsive.

**Layanan Mandiri (`/layanan`)** — wizard 4 langkah, validasi (NIK 16 digit, WA, dokumen), **upload dokumen** (disimpan & bisa diunduh), nomor tiket otomatis, **lacak status** + timeline.

**Dashboard Admin (`/admin`)** — login aman, ringkasan KPI + grafik, tabel pengajuan (filter/cari), drawer detail, ubah status ber-audit, **unduh PDF surat**, **ekspor CSV**.

## 🧱 Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Recharts · Embla · next-themes · lucide-react · better auth via `jose`+`bcryptjs` · `pdf-lib` · `nodemailer` · Postgres (`pg` + `@electric-sql/pglite`).

## 🚀 Jalankan lokal
```powershell
cd D:\Projects\desa-premium
npm install
npm run dev        # http://localhost:3000
```
Tanpa `DATABASE_URL`, aplikasi otomatis memakai **PGlite** (Postgres WASM) di `./data/pglite` — tanpa setup DB.

- Situs: `http://localhost:3000`
- Layanan Mandiri: `http://localhost:3000/layanan`
- Admin: `http://localhost:3000/admin` → **admin / admin123**

Konfigurasi opsional: salin `.env.example` → `.env.local`.

## 🔌 API
| method | path | akses |
| --- | --- | --- |
| POST | `/api/auth/login` · `/api/auth/logout` | publik |
| GET | `/api/auth/me` | sesi |
| GET | `/api/pengajuan` | admin |
| POST | `/api/pengajuan` | publik |
| GET | `/api/pengajuan/[id]` | publik (lacak) |
| PATCH | `/api/pengajuan/[id]/status` | admin |
| GET | `/api/pengajuan/[id]/pdf` | publik |
| GET | `/api/pengajuan/[id]/dokumen` · `.../[idx]` | publik |

## ☁️ Deploy (rekomendasi: GitHub + Neon + Vercel)

**1. GitHub**
```powershell
cd D:\Projects\desa-premium
git init; git add -A; git commit -m "Desa Sukamaju premium portal"
# buat repo kosong di github.com, lalu:
git remote add origin https://github.com/<user>/<repo>.git
git branch -M main; git push -u origin main
```

**2. Neon (Postgres)**
1. Buat akun di https://neon.tech → **New Project**.
2. Salin **Connection string** (mode **Pooled**), format:
   `postgresql://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require`

**3. Vercel**
1. https://vercel.com → **Add New → Project** → import repo GitHub.
2. Framework: Next.js (auto). Tambahkan **Environment Variables**:
   - `DATABASE_URL` = connection string Neon (pooled)
   - `AUTH_SECRET` = hasil `openssl rand -base64 32`
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD` (admin pertama)
   - (opsional) `SMTP_*`, `WA_API_URL`, `WA_API_TOKEN`
3. **Deploy**. Tabel dibuat otomatis saat request pertama (`CREATE TABLE IF NOT EXISTS`).
4. Buka `https://<project>.vercel.app/admin` → login.

> Netlify bisa dipakai (butuh `@netlify/plugin-nextjs`), tetapi **Vercel** paling mulus untuk Next.js App Router + API routes.

## 📁 Struktur
```
src/
  app/                 # halaman + API routes (app router)
    api/...            # auth, pengajuan, status, pdf, dokumen
    layanan/ admin/    # halaman layanan mandiri & admin
  components/
    sections/          # bagian situs publik
    layanan/ admin/    # wizard, lacak, login, dashboard
    ui/ layout/        # primitives & nav/footer
  lib/                 # db, jwt, auth, api, pdf, notify, data, types
replica/               # artefak pipeline replica-skill (recon, features.csv, design, deploy)
```

## 📝 Catatan
- Autentikasi: password di-hash bcrypt, sesi JWT httpOnly (7 hari).
- Upload dokumen disimpan base64 di DB (batas 1.5 MB/file) — untuk skala besar, ganti ke object storage (S3/R2/Vercel Blob).
- Notifikasi email/WhatsApp berjalan **mode simulasi** sampai kredensial diisi.
- IoT dashboard masih data simulasi (tanpa sensor live).

## 🗺️ Roadmap
Ganti storage dokumen ke object storage · halaman detail berita/wisata · notifikasi nyata (Resend/Fonnte) · privacy/terms · multi-admin & peran · PWA/offline.
