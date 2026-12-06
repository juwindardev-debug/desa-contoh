# AGENTS.md — Kontrak untuk AI Coding Agent

> Proyek **Desa Contoh** memakai pendekatan **hybrid**: *vibe coding* (bangun cepat lewat AI) **+** disiplin full-stack (typecheck, build, smoke test, keamanan). File ini adalah "kontrak" yang WAJIB dipatuhi setiap AI agent (Claude Code, Codex, Copilot, Cursor, dll.) saat mengubah repo ini.

## 0. Prinsip
- **Intent dulu, verifikasi kemudian.** Setiap perubahan harus lulus `npm run typecheck` + `npm run build` + smoke test.
- **Jangan merusak yang sudah jalan.** Semua fitur yang ada harus tetap hijau di `scripts/smoke.mjs`.
- **Data warga = sensitif.** Jangan pernah commit `data/`, rahasia, atau `.env`. Jangan menampilkan NIK/PIN di log.
- **Konsisten dengan pola yang ada.** Tiru struktur file & komponen yang sudah ada, jangan menciptakan gaya baru.

## 1. Stack
- Next.js 14 (App Router) + TypeScript (strict) + Tailwind CSS
- Framer Motion, Recharts, Embla, lucide-react, next-themes
- DB: PostgreSQL — **Neon** (produksi) / **PGlite** (dev). Akses lewat `src/lib/db.ts` (adapter `query/exec`).
- Auth: JWT (`jose`) di cookie httpOnly — dua peran: **admin** (`SESSION_COOKIE`) & **warga** (`WARGA_COOKIE`).
- PDF: `pdf-lib`. Notifikasi: `nodemailer` + adapter WhatsApp.

## 2. Struktur & konvensi
```
src/app/                 # halaman + API routes (app router)
src/app/api/...          # REST endpoints (runtime="nodejs")
src/components/          # ui/ sections/ layout/ admin/ warga/ layanan/
src/lib/                 # db.ts, jwt.ts, api.ts, auth.ts, warga.ts, store.ts, pdf.ts, notify.ts, data.ts, types.ts
scripts/                 # smoke.mjs, smoke-modul2.mjs
```
- **Server-only** helper import `server-only` (db, jwt secret, pdf, notify).
- Komponen interaktif diawali `"use client"`.
- Tailwind pakai token tema: `bg-[rgb(var(--card))]`, `text-[rgb(var(--muted))]`, `border-[rgb(var(--border))]`, warna `brand-*`/`gold-*`/`ink-*`.

## 3. Pola WAJIB

### Menambah tabel DB
1. Tambah `CREATE TABLE IF NOT EXISTS ...` di `init()` pada `src/lib/db.ts`.
2. Tambah seed di `seed()` (idempotent: cek `COUNT(*)` sebelum insert).
3. Tambah fungsi akses data (contoh: `listX`, `createX`, `deleteX`) — pakai parameterized query `$1,$2`.

### Menambah API route
- File: `src/app/api/.../route.ts` dengan `export const runtime = "nodejs"; export const dynamic = "force-dynamic";`
- Proteksi: admin → `const a = await getAdmin(); if (!a) return Response.json({error:"Tidak terautentikasi"},{status:401})`. Warga → `getWarga()`.
- Respons konsisten: `{ data }` untuk sukses, `{ error }` untuk gagal. Validasi input server-side (status 422).
- Gunakan `NextRequest` untuk baca body/params.

### Menambah halaman admin
1. Buat view di `src/components/admin/views.tsx` (pola `Head`, `inputCls`, `api()`).
2. Daftarkan `id` di tipe `View` + `navGroups` + render di `src/components/admin/dashboard.tsx`.
3. Untuk halaman publik bertingkat, gunakan `DetailPage` (`components/layout/detail-page.tsx`).

### Menambah halaman warga
- Bungkus dengan `<WargaShell>`; ambil data via `getJson()` / fetch `/api/warga/*`.

## 4. Keamanan (jangan dilanggar)
- Password & PIN **selalu** di-hash (`bcryptjs`). Jangan simpan plaintext.
- Sesi via cookie httpOnly (JWT 7 hari). `secure` hanya bila HTTPS.
- Validasi & batasi ukuran upload (maks ~1.5 MB, base64).
- Jangan ekspos data warga lain: query selalu difilter `nik` milik sesi.
- Security headers sudah di `next.config.mjs` — jangan hapus.

## 5. Definition of Done (setiap tugas)
```bash
npm run typecheck   # wajib lolos
npm run build       # wajib "Compiled successfully"
npm test            # server harus jalan; smoke.mjs 100% PASS
npm run test:modul  # modul tambahan
```
Bila mengubah skema DB: hapus folder `data/` (dev PGlite) lalu jalankan ulang server agar skema & seed dibuat ulang.

## 6. Gaya vibe-coding yang benar
- Minta AI bekerja **per fitur kecil**, bukan sekaligus banyak.
- Setelah tiap fitur: **jalankan verify**, baca error, minta AI memperbaiki, ulangi.
- Sertakan konteks: file yang relevan + pola yang ada.
- Jangan terima "kelihatannya benar" — buktikan dengan smoke test.
- Lihat `docs/vibe-coding.md` untuk alur & template prompt.
