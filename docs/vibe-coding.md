# Pendekatan Hybrid: Vibe Coding + Disiplin Full-Stack

Kita memakai **dua pendekatan roadmap.sh sekaligus**:
- **Vibe Coding** (roadmap.sh/vibe-coding) → kecepatan: bangun fitur dengan mendeskripsikan intent ke AI, iterasi cepat.
- **Full-Stack** (roadmap.sh/full-stack) → kualitas: front-end + back-end + DB + testing + CI/CD + deploy yang benar.

Intinya: **cepat boleh, asal terverifikasi.**

## Alur kerja (loop)
```
1. INTENT   — tulis 1 fitur kecil + kriteria selesai
2. GENERATE — minta AI menulis kode (ikut AGENTS.md)
3. VERIFY   — npm run typecheck && npm run build && npm test
4. REVIEW   — baca diff, cek keamanan & pola
5. COMMIT   — git commit (pesan jelas)
6. ULANGI   — fitur berikutnya
```

## Guardrail (pengaman vibe coding)
| Risiko vibe coding | Pengaman di proyek ini |
|---|---|
| Kode "kelihatan benar" tapi error | `npm run typecheck` (TS strict) + `npm run build` |
| Fitur lama rusak | `scripts/smoke.mjs` (72+ assertion) harus 100% PASS |
| Kebocoran data warga | auth guard `getAdmin/getWarga`, filter `nik`, PIN di-hash |
| Skema DB berantakan | pola `CREATE TABLE IF NOT EXISTS` + seed idempotent |
| Rahasia ter-commit | `.gitignore` (data/, .env) + `.env.example` |
| Deploy rusak | CI GitHub Actions + `GET /api/health` |

## Template prompt (contoh)
> "Tambahkan modul **X** ke dashboard admin. Ikuti `AGENTS.md` dan pola modul yang ada di `components/admin/views.tsx`. Buat tabel di `lib/db.ts` (`CREATE TABLE IF NOT EXISTS` + seed), route API dengan guard `getAdmin`, dan daftarkan di `navGroups`. Setelah selesai, pastikan `npm run typecheck`, `npm run build`, dan `node scripts/smoke.mjs` lulus."

## Kapan vibe coding KURANG cocok
- Perubahan skema data yang kompleks/migrasi data nyata → review manual.
- Fitur keamanan sensitif (auth, pembayaran) → uji manual + tinjau.
- Integrasi pihak ketiga dengan kredensial → uji di staging dulu.

## Perintah harian
```bash
npm run dev         # jalankan dev (PGlite)
npm run typecheck   # cek tipe
npm run build       # build produksi
npm test            # smoke test menyeluruh
npm run verify      # typecheck + build + smoke
```

Dengan begitu, kecepatan **vibe coding** tidak mengorbankan **keandalan** sistem layanan desa.
