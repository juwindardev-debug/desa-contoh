# Laporan Audit Keamanan — Desa Contoh

Tanggal: 2026-12-06 · Metode: review kode + uji live (API) + E2E browser + `npm audit`.

## Ringkasan
| Area | Hasil |
|---|---|
| Uji keamanan live (`scripts/security.mjs`) | **41 / 41 PASS** |
| Uji fungsional + E2E browser | **231 PASS / 0 FAIL** |
| Dependency (`npm audit --omit=dev`) | 2 advisory tersisa **di framework Next.js/postcss** (dimonitor) |

## Yang diuji & LULUS
1. **Auth wajib** — semua endpoint admin & warga menolak (401) tanpa sesi.
2. **Mutasi terlindungi** — POST/PATCH/DELETE admin tanpa auth → 401.
3. **Token palsu/rusak** → 401 (verifikasi JWT).
4. **Pemisahan peran** — sesi warga tak bisa akses endpoint admin & sebaliknya.
5. **IDOR** — warga tak bisa baca/hapus dokumen warga lain (scoped by NIK → 404).
6. **Injeksi SQL** — semua query parameterized (`$1,$2`); payload SQLi ditolak, tak ada 500.
7. **XSS** — tidak ada `dangerouslySetInnerHTML`/`innerHTML`; input ber-`<script>` tersimpan literal & di-escape saat render (React auto-escape).
8. **Kebocoran data** — daftar user & `/me` tidak memuat `password_hash`; PIN/password di-hash (bcrypt).
9. **Security headers** — CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy; `X-Powered-By` dimatikan.
10. **Upload** — file > 1.5 MB ditolak (413).
11. **Rate limiting** — login admin & warga dibatasi (429 setelah N percobaan) — **baru ditambahkan**.

## Perbaikan yang dilakukan pada audit ini
- **Rate limiter** (`src/lib/ratelimit.ts`) pada `/api/auth/login` (8/5mnt/IP) dan `/api/warga/login` (10/5mnt/IP).
- **Upgrade Next.js 14.2.5 → 14.2.35**, **Nodemailer → terbaru**.
- **Mitigasi advisory Next (RCE Image Optimization)** di `next.config.mjs`: `dangerouslyAllowSVG:false`, `formats:['image/webp']`, `remotePatterns` hanya domain tepercaya.

## Status item "wajib" (sudah dikerjakan)
- ✅ **Object storage** — adapter `src/lib/storage.ts` (Vercel Blob bila `BLOB_READ_WRITE_TOKEN` diset; fallback base64 untuk dev). Upload/unduh dokumen (warga & pengajuan) sudah memakai adapter ini dan diuji **byte-exact**.
- ✅ **Kebijakan Privasi & Syarat Ketentuan** — halaman `/kebijakan-privasi` & `/syarat-ketentuan` (mengacu UU PDP), ditautkan di footer.
- ✅ **Rate limiting** login admin & warga (lihat di atas).

## Masih perlu saat go-live (operasional, bukan kode)
- Set `AUTH_SECRET` acak kuat, `ADMIN_PASSWORD` kuat, `DATABASE_URL` (Neon) + `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL` di environment produksi — **jangan pakai kredensial demo**.
- **Disarankan**: rate limiter **terdistribusi** (Upstash Redis/Vercel KV) untuk multi-instance/serverless.
- **Disarankan**: **Sentry** + uptime monitoring; `robots.txt`/`sitemap`.
- **Jadwal**: upgrade **Next.js 16** (breaking) untuk menutup sisa advisory framework; uji regresi penuh setelah upgrade.

## Catatan
- Rate limiter in-memory bersifat per-instance; untuk produksi serverless pakai store terdistribusi (interface `rateLimit()` sama).
- Untuk CI/uji, set `RATE_LIMIT_DISABLED=1` agar tes fungsional tidak terblokir (JANGAN di produksi).
