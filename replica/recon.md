# Recon map: Website Desa (reference set) → "Desa Contoh"

Scope: A best-in-class **village government + community portal** (public site + citizen services + admin back-office). Rebuilt clean-room; only functionality & UX patterns studied, no code/assets/copy taken.
For: A premium, production-grade village website template (sellable to any desa).
Date: 2026-12-05

## Sources (public reference set studied)

| # | source | URL | what it gave |
| --- | --- | --- | --- |
| 1 | Krandegan (Desa Digital) | krandegan.id | digital ecosystem: layanan mandiri, lapak/pasar/marketplace, dashboard IoT, transparansi APBDes, chatbot |
| 2 | Panggungharjo | panggungharjo.desa.id | struktur pemerintahan, PPID, produk hukum, pengaduan, peta tematik |
| 3 | Ponggok | ponggok.desa.id | desa wisata, peta wisata interaktif, monitoring pengunjung, BUMDes |
| 4 | Gunungsari (desa wisata) | gunungsaritourism.com | virtual tour, paket wisata, booking, testimoni, galeri |
| 5 | Praktik umum SID nasional | (OpenSID docs) | alur layanan surat, IDM/SDGs, data statistik |

## Core loop

Warga **mengajukan surat/layanan secara online → petugas memverifikasi di dashboard → status terlacak & surat PDF diterbitkan**, ditopang portal informasi (profil, transparansi, wisata, berita).

## Screens

| ID | screen | route | purpose | key components | states |
| --- | --- | --- | --- | --- | --- |
| S01 | Landing | `/` | memperkenalkan desa & semua layanan | hero, statistik count-up, marquee, carousel, chart | filled, dark, mobile |
| S02 | Profil | `/#profil` | sejarah, visi-misi, potensi (tabs) | tabs, collage, quote card | active tab variants |
| S03 | Pemerintahan | `/#pemerintahan` | aparatur, lembaga, prestasi | profile grid, timeline | filled |
| S04 | Statistik | `/#statistik` | demografi | bar/pie/legend | filled |
| S05 | Transparansi | `/#transparansi` | APBDes + progres proyek | KPI, bar chart toggle, progress | pendapatan/belanja |
| S06 | Potensi & Wisata | `/#potensi` | carousel wisata + lapak UMKM | embla carousel, dots, product grid | slide states |
| S07 | Berita | `/#berita` | berita, pengumuman, agenda | featured card, list, timeline | filled |
| S08 | Dashboard IoT | `/` | monitoring lingkungan | gauge, area chart, live badge | filled |
| S09 | Layanan Mandiri | `/layanan` | ajukan surat (wizard) | stepper, inputs, upload, confirm | empty/valid/error/submitting/success |
| S10 | Lacak Status | `/layanan?tab=lacak` | lacak tiket | search, progress steps, timeline | found/not-found/loading |
| S11 | Info Layanan | `/layanan?tab=info` | syarat & alur | cards, sidebar | filled |
| S12 | Admin Login | `/admin` | autentikasi | form, show/hide, demo | default/error/loading |
| S13 | Admin Ringkasan | `/admin` | KPI + grafik + terbaru | KPI cards, bar chart | filled |
| S14 | Admin Pengajuan | `/admin` | kelola pengajuan | filter, search, table | empty/filtered |
| S15 | Detail Drawer | `/admin` | aksi status + PDF | drawer, timeline, actions | per-status action set |

## Flows

```
F01 Warga ajukan surat
    S09 step0 pilih layanan -> step1 data diri -> step2 upload -> step3 konfirmasi -> sukses (tiket)
    happy clicks: ~6 ; edge: NIK<16, WA invalid, dokumen kosong, double submit
F02 Warga lacak status
    S10 input tiket -> hasil (progress + timeline) ; edge: tiket tidak ada, loading
F03 Admin kelola pengajuan
    S12 login -> S14 list -> S15 detail -> Proses/Setujui/Tolak/Selesai -> riwayat update -> PDF
F04 Warga unduh surat
    S15/link -> GET /api/pengajuan/:id/pdf
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost, danger, ink | default, hover, focus, disabled, loading | all |
| Input / Textarea / Select | default, invalid | default, focus, error | S09, S12, S15 |
| StatusBadge | 5 status | — | S10, S13, S14, S15 |
| Stepper | horizontal | active, done, todo | S09 |
| Drawer | right | open/close | S15 |
| Chart | bar, pie, area | — | S01,S04,S05,S08,S13 |
| Carousel | embla | slide, dots | S06 |
| Toast/InlineAlert | error, success | — | S09, S12 |

## Inferred data model

```
Pengajuan  id, jenis, nama, nik, alamat, wa, keperluan, dokumen[], status,
           catatan, createdAt, updatedAt
           evidence: S09 fields, S10 result, S14 table, S15 drawer ; confidence: high
Riwayat    id, pengajuan_id, status, waktu, oleh, catatan
           evidence: S10 timeline, S15 timeline ; confidence: high
Admin      id, username, password_hash, name   evidence: S12 login ; confidence: high
```
Relationships: Pengajuan 1–n Riwayat. Admin approves Pengajuan.

## Feature matrix
See `features.csv`. Must / should / could / skip tallied there.

## Out of scope (not cloned)
- Reference sites' actual content, photos, logos, copy (clean-room).
- Their private networks / partner deals / real citizen databases.
- Real SMS/email vendor accounts (adapter + simulation provided).

## Size
Screens 15, flows 4, entities 3. Hard parts: auth + session, DB persistence on serverless, PDF generation, notifications. Size: **M**.
