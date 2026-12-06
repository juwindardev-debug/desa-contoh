import "server-only";
import path from "path";
import bcrypt from "bcryptjs";
import type { Pengajuan, PengajuanStatus, RiwayatItem, NewPengajuanInput, Warga } from "./types";

// ============================================================
//  Lapisan database — Postgres (Neon produksi, PGlite dev)
// ============================================================

type Row = Record<string, any>;
interface DbAdapter {
  query(text: string, params?: any[]): Promise<{ rows: Row[] }>;
  exec(text: string): Promise<void>;
}

let adapterPromise: Promise<DbAdapter> | null = null;

// Bersihkan nilai DATABASE_URL yang mungkin ter-paste lengkap dengan prefix/kutip
// (mis. `DATABASE_URL='postgresql://...'`). Defensif agar koneksi tetap jalan.
function cleanDbUrl(raw?: string): string | undefined {
  if (!raw) return raw;
  let s = raw.trim();
  if (s.startsWith("DATABASE_URL=")) s = s.slice("DATABASE_URL=".length).trim();
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) s = s.slice(1, -1).trim();
  return s;
}

async function makeAdapter(): Promise<DbAdapter> {
  const url = cleanDbUrl(process.env.DATABASE_URL);
  if (url) {
    const { Pool } = await import("pg");
    const needsSsl = /sslmode=require/.test(url) || process.env.PGSSL === "true";
    const pool = new Pool({ connectionString: url, max: 5, ssl: needsSsl ? { rejectUnauthorized: false } : undefined });
    return {
      query: async (text, params) => {
        const r = await pool.query(text, params as any[]);
        return { rows: r.rows as Row[] };
      },
      exec: async (text) => {
        await pool.query(text);
      }
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const fs = await import("node:fs");
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), "data", "pglite");
  fs.mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  return {
    query: async (text, params) => {
      const r = await db.query(text, (params ?? []) as any[]);
      return { rows: (r.rows as Row[]) ?? [] };
    },
    exec: async (text) => {
      await db.exec(text);
    }
  };
}

async function init(db: DbAdapter) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pengajuan (
      id TEXT PRIMARY KEY, no_antrian TEXT, jenis TEXT NOT NULL, nama TEXT NOT NULL, nik TEXT NOT NULL, alamat TEXT NOT NULL,
      wa TEXT NOT NULL, keperluan TEXT NOT NULL, dokumen TEXT NOT NULL, status TEXT NOT NULL, catatan TEXT,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    ALTER TABLE pengajuan ADD COLUMN IF NOT EXISTS no_antrian TEXT;
    CREATE TABLE IF NOT EXISTS riwayat (
      id SERIAL PRIMARY KEY, pengajuan_id TEXT NOT NULL REFERENCES pengajuan(id) ON DELETE CASCADE,
      status TEXT NOT NULL, waktu TEXT NOT NULL, oleh TEXT NOT NULL, catatan TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_riwayat_pid ON riwayat(pengajuan_id);
    CREATE TABLE IF NOT EXISTS dokumen (
      id SERIAL PRIMARY KEY, pengajuan_id TEXT NOT NULL REFERENCES pengajuan(id) ON DELETE CASCADE,
      nama TEXT NOT NULL, tipe TEXT NOT NULL, data TEXT NOT NULL, idx INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_dokumen_pid ON dokumen(pengajuan_id);
    CREATE TABLE IF NOT EXISTS warga (
      id SERIAL PRIMARY KEY, nik TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, alamat TEXT NOT NULL, wa TEXT NOT NULL,
      email TEXT, pin_hash TEXT NOT NULL, verified BOOLEAN NOT NULL DEFAULT FALSE, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dokumen_warga (
      id SERIAL PRIMARY KEY, nik TEXT NOT NULL, nama TEXT NOT NULL, tipe TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_dokwarga_nik ON dokumen_warga(nik);
    CREATE TABLE IF NOT EXISTS pesan (
      id SERIAL PRIMARY KEY, nik TEXT NOT NULL, judul TEXT NOT NULL, isi TEXT NOT NULL, dari TEXT NOT NULL DEFAULT 'Admin Desa',
      dibaca BOOLEAN NOT NULL DEFAULT FALSE, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_pesan_nik ON pesan(nik);
    CREATE TABLE IF NOT EXISTS bantuan (
      id SERIAL PRIMARY KEY, nik TEXT NOT NULL, nama_program TEXT NOT NULL, tahun TEXT NOT NULL, status TEXT NOT NULL,
      keterangan TEXT, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bantuan_nik ON bantuan(nik);
    CREATE TABLE IF NOT EXISTS survei (
      id SERIAL PRIMARY KEY, nik TEXT, bintang INTEGER NOT NULL, komentar TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS konten (
      id SERIAL PRIMARY KEY, tipe TEXT NOT NULL, judul TEXT NOT NULL, ringkas TEXT, isi TEXT, kategori TEXT,
      tanggal TEXT NOT NULL, gambar TEXT, lokasi TEXT, waktu TEXT, aktif BOOLEAN NOT NULL DEFAULT TRUE, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pengaduan (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, wa TEXT NOT NULL, topik TEXT NOT NULL, pesan TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'baru', tanggapan TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS penduduk (
      id SERIAL PRIMARY KEY, nik TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, jk TEXT NOT NULL, alamat TEXT NOT NULL,
      usia INTEGER, pekerjaan TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS setting (
      key TEXT PRIMARY KEY, value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS aset (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, kategori TEXT, jumlah INTEGER DEFAULT 1, kondisi TEXT DEFAULT 'Baik',
      lokasi TEXT, tahun TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS produk (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, kategori TEXT, harga INTEGER DEFAULT 0, stok INTEGER DEFAULT 0,
      deskripsi TEXT, gambar TEXT, aktif BOOLEAN NOT NULL DEFAULT TRUE, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS program (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, tahun TEXT, sumber TEXT, kuota INTEGER DEFAULT 0, deskripsi TEXT, created_at TEXT NOT NULL
    );
    ALTER TABLE admins ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'admin';
    CREATE TABLE IF NOT EXISTS tamu (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, instansi TEXT, keperluan TEXT, wa TEXT, waktu TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS surat_dinas (
      id SERIAL PRIMARY KEY, jenis TEXT NOT NULL, no_surat TEXT, tanggal TEXT, asal_tujuan TEXT, perihal TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS kelompok (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, jenis TEXT, ketua TEXT, jumlah_anggota INTEGER DEFAULT 0, deskripsi TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS status_desa (
      key TEXT PRIMARY KEY, value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS komentar (
      id SERIAL PRIMARY KEY, nama TEXT NOT NULL, isi TEXT NOT NULL, artikel TEXT, disetujui BOOLEAN NOT NULL DEFAULT FALSE, created_at TEXT NOT NULL
    );
  `);
  await seed(db);
  await ensureExtraTables(db);
  await ensureMoreTables(db);
}

async function seed(db: DbAdapter) {
  const adminCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM admins")).rows[0].c);
  if (adminCount === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "admin123";
    await db.query("INSERT INTO admins (username,password_hash,name,created_at) VALUES ($1,$2,$3,$4)", [
      username,
      bcrypt.hashSync(password, 10),
      "Administrator Desa",
      new Date().toISOString()
    ]);
  }

  // Seed warga contoh (1 terverifikasi, 1 menunggu verifikasi)
  const wCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM warga")).rows[0].c);
  if (wCount === 0) {
    const pin = bcrypt.hashSync("123456", 10);
    await db.query("INSERT INTO warga (nik,nama,alamat,wa,email,pin_hash,verified,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [
      "3520011203900001", "Bagus Prakoso", "Dusun Krajan RT 02/RW 01", "081234567801", "bagus@contoh.desa.id", pin, true, new Date().toISOString()
    ]);
    await db.query("INSERT INTO warga (nik,nama,alamat,wa,email,pin_hash,verified,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [
      "3520014508920002", "Siti Rahayu", "Dusun Setaman RT 03/RW 02", "081234567802", "siti@contoh.desa.id", pin, false, new Date().toISOString()
    ]);
    // pesan & bantuan contoh untuk warga terverifikasi
    await db.query("INSERT INTO pesan (nik,judul,isi,dari,dibaca,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [
      "3520011203900001", "Selamat datang di Layanan Mandiri", "Akun Anda telah aktif. Kini Anda dapat mengajukan surat secara online, memantau status, dan mengirim pengaduan.", "Admin Desa", false, new Date().toISOString()
    ]);
    await db.query("INSERT INTO bantuan (nik,nama_program,tahun,status,keterangan,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [
      "3520011203900001", "BLT Dana Desa", "2026", "Diterima", "Tahap I–IV tahun 2026", new Date().toISOString()
    ]);
  }

  // Seed pengajuan contoh (6 status)
  const pCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM pengajuan")).rows[0].c);
  if (pCount > 0) return;

  const daysAgo = (d: number, h = 9) => {
    const x = new Date();
    x.setDate(x.getDate() - d);
    x.setHours(h, Math.floor(Math.random() * 59), 0, 0);
    return x.toISOString();
  };
  const rows: Array<[string, string, string, string, string, string, string, string, PengajuanStatus, string, string?]> = [
    ["SKM-2026-0001", "A-001", "Surat Keterangan Usaha (SKU)", "Bagus Prakoso", "3520011203900001", "Dusun Krajan RT 02/RW 01", "081234567801", "Pengajuan pinjaman modal usaha", "sudah_diambil", daysAgo(12)],
    ["SKM-2026-0002", "A-002", "Surat Keterangan Domisili", "Bagus Prakoso", "3520011203900001", "Dusun Krajan RT 02/RW 01", "081234567801", "Persyaratan pendaftaran sekolah anak", "siap_diambil", daysAgo(6)],
    ["SKM-2026-0003", "A-003", "Surat Keterangan Tidak Mampu", "Joko Santoso", "3520010107850003", "Dusun Beringin RT 01/RW 03", "081234567803", "Pengajuan beasiswa", "diperiksa", daysAgo(3)],
    ["SKM-2026-0004", "A-004", "Surat Pengantar Nikah", "Andi Wijaya", "3520012011950004", "Dusun Krajan RT 04/RW 01", "081234567804", "Pendaftaran nikah di KUA", "menunggu_ttd", daysAgo(2)],
    ["SKM-2026-0005", "A-005", "Izin Keramaian", "Rina Marlina", "3520015506940005", "Dusun Setaman RT 02/RW 02", "081234567805", "Acara hajatan keluarga", "dibatalkan", daysAgo(8), "Proposal kegiatan belum dilampirkan"],
    ["SKM-2026-0006", "A-006", "Surat Keterangan Domisili", "Hendra Gunawan", "3520011109880006", "Dusun Beringin RT 05/RW 03", "081234567806", "Pembukaan rekening bank", "belum_lengkap", daysAgo(0, 8)]
  ];
  for (const r of rows) {
    const [id, antri, jenis, nama, nik, alamat, wa, keperluan, status, createdAt, catatan] = r;
    await db.query(
      "INSERT INTO pengajuan (id,no_antrian,jenis,nama,nik,alamat,wa,keperluan,dokumen,status,catatan,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)",
      [id, antri, jenis, nama, nik, alamat, wa, keperluan, JSON.stringify(["ktp.jpg", "kk.jpg"]), status, catatan ?? null, createdAt, createdAt]
    );
    await db.query("INSERT INTO riwayat (pengajuan_id,status,waktu,oleh,catatan) VALUES ($1,$2,$3,$4,$5)", [id, status, createdAt, "Admin Desa", "Data contoh"]);
  }

  // Seed konten web (berita, pengumuman, agenda, galeri)
  const kCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM konten")).rows[0].c);
  if (kCount === 0) {
    const now = new Date().toISOString();
    const insK = (tipe: string, judul: string, ringkas: string, isi: string, kategori: string, tanggal: string, gambar: string, lokasi = "", waktu = "") =>
      db.query("INSERT INTO konten (tipe,judul,ringkas,isi,kategori,tanggal,gambar,lokasi,waktu,aktif,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,$10)", [tipe, judul, ringkas, isi, kategori, tanggal, gambar, lokasi, waktu, now]);
    await insK("berita", "Desa Contoh Luncurkan Lapak Digital UMKM", "Platform lapak desa memudahkan pelaku UMKM memasarkan produk online.", "Pemerintah Desa Contoh meluncurkan Lapak Digital untuk membantu UMKM menjangkau pasar lebih luas, lengkap dengan pembayaran digital dan antar-jemput.", "Ekonomi", "2026-12-04", "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80");
    await insK("berita", "Desa Contoh Raih Penghargaan Desa Digital", "Berkat ekosistem layanan digital terintegrasi, Desa Contoh dinobatkan sebagai desa digital unggulan.", "Penilaian mencakup tata kelola layanan publik, transparansi anggaran, dan pemberdayaan ekonomi berbasis teknologi.", "Prestasi", "2026-11-22", "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80");
    await insK("berita", "Musyawarah Desa Tetapkan Prioritas 2027", "Warga bersepakat memprioritaskan air bersih, digitalisasi layanan, dan desa wisata.", "Musyawarah Desa menetapkan prioritas pembangunan untuk tahun anggaran 2027 yang dihadiri perwakilan dusun, BPD, dan tokoh masyarakat.", "Pemerintahan", "2026-11-15", "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80");
    await insK("pengumuman", "Pencairan BLT Dana Desa Tahap IV", "Pencairan dilakukan di Balai Desa sesuai jadwal.", "Bagi penerima BLT Dana Desa, pencairan tahap IV akan dilaksanakan di Balai Desa. Mohon membawa KTP dan KK asli.", "Bantuan", "2026-12-08", "");
    await insK("pengumuman", "Libur Pelayanan Natal & Tahun Baru", "Kantor desa tutup 25 Desember & 1 Januari.", "Pelayanan administrasi kantor desa diliburkan pada tanggal 25 Desember dan 1 Januari. Layanan online tetap dapat diakses 24 jam.", "Layanan", "2026-12-06", "");
    await insK("pengumuman", "Pendaftaran Pelatihan Menjahit Gratis", "Kuota terbatas untuk warga desa.", "Dibuka pendaftaran pelatihan menjahit gratis bagi warga. Daftar di kantor desa atau melalui Layanan Mandiri.", "Pemberdayaan", "2026-12-02", "");
    await insK("agenda", "Posyandu Balita & Lansia", "", "", "Kesehatan", "2026-12-12", "", "Balai Desa", "08.00 WIB");
    await insK("agenda", "Pasar Setaman Spesial Akhir Tahun", "", "", "Ekonomi", "2026-12-18", "", "Lapangan Desa", "15.00 WIB");
    await insK("agenda", "Musyawarah RKPDes 2027", "", "", "Pemerintahan", "2026-12-22", "", "Aula Desa", "09.00 WIB");
    await insK("galeri", "Hamparan sawah desa", "", "", "Alam", "2026-12-01", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80");
    await insK("galeri", "Pasar tradisional", "", "", "Budaya", "2026-12-01", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80");
    await insK("galeri", "Pelatihan warga", "", "", "Kegiatan", "2026-12-01", "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80");
    await insK("galeri", "Balai desa", "", "", "Pemerintahan", "2026-12-01", "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?w=800&q=80");
  }

  // Seed penduduk
  const pendCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM penduduk")).rows[0].c);
  if (pendCount === 0) {
    const now = new Date().toISOString();
    const P: Array<[string, string, string, string, number, string]> = [
      ["3520011203900001", "Bagus Prakoso", "L", "Dusun Krajan RT 02/RW 01", 36, "Wiraswasta"],
      ["3520014508920002", "Siti Rahayu", "P", "Dusun Setaman RT 03/RW 02", 34, "Karyawan"],
      ["3520010107850003", "Joko Santoso", "L", "Dusun Beringin RT 01/RW 03", 41, "Petani"],
      ["3520012011950004", "Andi Wijaya", "L", "Dusun Krajan RT 04/RW 01", 31, "PNS"],
      ["3520015506940005", "Rina Marlina", "P", "Dusun Setaman RT 02/RW 02", 32, "Pedagang"],
      ["3520011109880006", "Hendra Gunawan", "L", "Dusun Beringin RT 05/RW 03", 38, "Buruh"],
      ["3520016001010007", "Dewi Lestari", "P", "Dusun Krajan RT 01/RW 01", 25, "Mahasiswa"],
      ["3520012202750008", "Sutrisno", "L", "Dusun Beringin RT 02/RW 03", 51, "Petani"]
    ];
    for (const p of P) await db.query("INSERT INTO penduduk (nik,nama,jk,alamat,usia,pekerjaan,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", [...p, now]);
  }

  // Seed pengaduan
  const pengCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM pengaduan")).rows[0].c);
  if (pengCount === 0) {
    const now = new Date().toISOString();
    await db.query("INSERT INTO pengaduan (nama,wa,topik,pesan,status,tanggapan,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["Warga A", "081200000011", "Infrastruktur & Fasilitas", "Lampu jalan dusun Krajan mati sejak seminggu.", "baru", null, now]);
    await db.query("INSERT INTO pengaduan (nama,wa,topik,pesan,status,tanggapan,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["Warga B", "081200000012", "Lingkungan", "Sampah menumpuk di dekat pasar.", "diproses", "Sudah dijadwalkan pengangkutan.", now]);
  }

  // Seed admin role
  await db.query("UPDATE admins SET role = 'superadmin' WHERE username = $1 AND (role IS NULL OR role = 'admin')", [process.env.ADMIN_USERNAME || "admin"]);

  // Seed inventaris aset
  const aCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM aset")).rows[0].c);
  if (aCount === 0) {
    const now = new Date().toISOString();
    const A: Array<[string, string, number, string, string, string]> = [
      ["Komputer Desktop", "Elektronik", 4, "Baik", "Kantor Desa", "2023"],
      ["Laptop", "Elektronik", 2, "Baik", "Kantor Desa", "2024"],
      ["Meja Rapat", "Mebel", 8, "Baik", "Aula Desa", "2021"],
      ["Kursi Plastik", "Mebel", 60, "Baik", "Aula Desa", "2021"],
      ["Sepeda Motor Operasional", "Kendaraan", 2, "Baik", "Kantor Desa", "2022"],
      ["Sound System", "Elektronik", 1, "Perlu Perbaikan", "Aula Desa", "2020"],
      ["Tenda Kegiatan", "Lainnya", 5, "Baik", "Gudang Desa", "2023"]
    ];
    for (const a of A) await db.query("INSERT INTO aset (nama,kategori,jumlah,kondisi,lokasi,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", [...a, now]);
  }

  // Seed produk BUMDes
  const prCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM produk")).rows[0].c);
  if (prCount === 0) {
    const now = new Date().toISOString();
    const PR: Array<[string, string, number, number, string, string]> = [
      ["Kopi Robusta Contoh", "Kuliner", 35000, 120, "Kopi robusta khas desa", "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&q=80"],
      ["Batik Tulis Contoh", "Kriya", 250000, 20, "Batik tulis motif khas", "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80"],
      ["Madu Hutan Asli", "Pertanian", 85000, 40, "Madu murni tanpa campuran", "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80"],
      ["Keripik Pisang Renyah", "Snack", 18000, 200, "Camilan renyah", "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&q=80"],
      ["Beras Organik Premium", "Pertanian", 70000, 150, "Beras organik pilihan", "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80"]
    ];
    for (const p of PR) await db.query("INSERT INTO produk (nama,kategori,harga,stok,deskripsi,gambar,aktif,created_at) VALUES ($1,$2,$3,$4,$5,$6,TRUE,$7)", [...p, now]);
  }

  // Seed program bantuan
  const prgCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM program")).rows[0].c);
  if (prgCount === 0) {
    const now = new Date().toISOString();
    const G: Array<[string, string, string, number, string]> = [
      ["BLT Dana Desa", "2026", "APBN", 120, "Bantuan langsung tunai bagi keluarga miskin"],
      ["PKH", "2026", "APBN", 85, "Program Keluarga Harapan"],
      ["Bantuan Bibit Pertanian", "2026", "APBD", 200, "Bibit padi & hortikultura untuk petani"],
      ["Beasiswa Anak Desa", "2026", "Swasta/CSR", 30, "Bantuan pendidikan bagi pelajar berprestasi"]
    ];
    for (const g of G) await db.query("INSERT INTO program (nama,tahun,sumber,kuota,deskripsi,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [...g, now]);
  }

  // Seed kelompok masyarakat
  const kelCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM kelompok")).rows[0].c);
  if (kelCount === 0) {
    const now = new Date().toISOString();
    const K: Array<[string, string, string, number, string]> = [
      ["Kelompok Tani Sumber Rejeki", "Tani", "Sutrisno", 42, "Kelompok tani padi & hortikultura"],
      ["PKK Desa Contoh", "PKK", "Hj. Siti Aminah", 24, "Pemberdayaan kesejahteraan keluarga"],
      ["Karang Taruna", "Pemuda", "Rizky Ramadhan", 38, "Organisasi kepemudaan desa"],
      ["Kelompok Usaha Bersama (KUBE)", "Ekonomi", "Eko Wijaya", 16, "Usaha bersama warga"],
      ["Posyandu Melati", "Kesehatan", "Rina Wulandari", 12, "Pelayanan kesehatan ibu & anak"]
    ];
    for (const k of K) await db.query("INSERT INTO kelompok (nama,jenis,ketua,jumlah_anggota,deskripsi,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [...k, now]);
  }

  // Seed surat dinas
  const sdCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM surat_dinas")).rows[0].c);
  if (sdCount === 0) {
    const now = new Date().toISOString();
    await db.query("INSERT INTO surat_dinas (jenis,no_surat,tanggal,asal_tujuan,perihal,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["masuk", "005/DS/2026", "2026-12-01", "Kecamatan Contoh", "Undangan Musyawarah Kecamatan", now]);
    await db.query("INSERT INTO surat_dinas (jenis,no_surat,tanggal,asal_tujuan,perihal,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["keluar", "12/DS-C/2026", "2026-12-02", "Camat Contoh", "Laporan Realisasi APBDes", now]);
  }

  // Seed status desa (IDM/SDGs)
  const stCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM status_desa")).rows[0].c);
  if (stCount === 0) {
    const S: Array<[string, string]> = [
      ["idm_skor", "0.7421"], ["idm_status", "Maju"], ["idm_tahun", "2024"],
      ["sdgs_skor", "78.5"], ["sdgs_status", "Berkembang"], ["indeks_gini", "0.281"], ["tingkat_kemiskinan", "7.4"]
    ];
    for (const [k, v] of S) await db.query("INSERT INTO status_desa (key,value) VALUES ($1,$2)", [k, v]);
  }

  // Seed komentar
  const komCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM komentar")).rows[0].c);
  if (komCount === 0) {
    const now = new Date().toISOString();
    await db.query("INSERT INTO komentar (nama,isi,artikel,disetujui,created_at) VALUES ($1,$2,$3,$4,$5)", ["Warga A", "Programnya bagus, semoga bermanfaat untuk warga.", "Desa Contoh Luncurkan Lapak Digital UMKM", true, now]);
    await db.query("INSERT INTO komentar (nama,isi,artikel,disetujui,created_at) VALUES ($1,$2,$3,$4,$5)", ["Warga B", "Mohon info jadwal pelatihannya ya.", "Pelatihan Digital Marketing", false, now]);
  }

  // Seed setting identitas desa
  const sCount = Number((await db.query("SELECT COUNT(*)::int AS c FROM setting")).rows[0].c);
  if (sCount === 0) {
    const S: Array<[string, string]> = [
      ["nama_desa", "Desa Contoh"],
      ["kecamatan", "Kecamatan Contoh"],
      ["kabupaten", "Kabupaten Contoh"],
      ["provinsi", "Provinsi Contoh"],
      ["alamat", "Jl. Contoh No. 1, Kecamatan Contoh, Kabupaten Contoh 00000"],
      ["telepon", "0812-3456-7890"],
      ["email", "pemdes@contoh.desa.id"],
      ["jam_kerja", "Senin–Jumat, 08.00–16.00 WIB"]
    ];
    for (const [k, v] of S) await db.query("INSERT INTO setting (key,value) VALUES ($1,$2)", [k, v]);
  }
}

export async function getDb(): Promise<DbAdapter> {
  if (!adapterPromise) {
    adapterPromise = (async () => {
      const a = await makeAdapter();
      await init(a);
      return a;
    })();
  }
  return adapterPromise;
}

// ---------- Admin ----------
export async function verifyAdminPassword(username: string, password: string): Promise<{ ok: boolean; name?: string }> {
  const db = await getDb();
  const r = await db.query("SELECT password_hash, name FROM admins WHERE username = $1", [username]);
  const row = r.rows[0];
  if (!row) return { ok: false };
  if (bcrypt.compareSync(password, row.password_hash)) return { ok: true, name: row.name };
  return { ok: false };
}

// ---------- Pengajuan ----------
function mapRow(row: Row, riwayat: RiwayatItem[]): Pengajuan {
  return {
    id: row.id,
    noAntrian: row.no_antrian ?? null,
    jenis: row.jenis,
    nama: row.nama,
    nik: row.nik,
    alamat: row.alamat,
    wa: row.wa,
    keperluan: row.keperluan,
    dokumen: JSON.parse(row.dokumen || "[]"),
    status: row.status,
    catatan: row.catatan ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    riwayat
  };
}
async function riwayatFor(db: DbAdapter, id: string): Promise<RiwayatItem[]> {
  const r = await db.query("SELECT status, waktu, oleh, catatan FROM riwayat WHERE pengajuan_id = $1 ORDER BY id ASC", [id]);
  return r.rows.map((x) => ({ status: x.status, waktu: x.waktu, oleh: x.oleh, catatan: x.catatan ?? undefined }));
}

export async function listPengajuan(): Promise<Pengajuan[]> {
  const db = await getDb();
  const rows = (await db.query("SELECT * FROM pengajuan ORDER BY created_at DESC")).rows;
  const all = (await db.query("SELECT pengajuan_id, status, waktu, oleh, catatan FROM riwayat ORDER BY id ASC")).rows;
  const g: Record<string, RiwayatItem[]> = {};
  for (const r of all) (g[r.pengajuan_id] ||= []).push({ status: r.status, waktu: r.waktu, oleh: r.oleh, catatan: r.catatan ?? undefined });
  return rows.map((row) => mapRow(row, g[row.id] ?? []));
}

export async function listPengajuanByNik(nik: string): Promise<Pengajuan[]> {
  const db = await getDb();
  const rows = (await db.query("SELECT * FROM pengajuan WHERE nik = $1 ORDER BY created_at DESC", [nik])).rows;
  return Promise.all(rows.map(async (row) => mapRow(row, await riwayatFor(db, row.id))));
}

export async function getPengajuan(id: string): Promise<Pengajuan | null> {
  const db = await getDb();
  const r = await db.query("SELECT * FROM pengajuan WHERE UPPER(id) = UPPER($1)", [id]);
  const row = r.rows[0];
  if (!row) return null;
  return mapRow(row, await riwayatFor(db, row.id));
}

export async function nextTicketId(): Promise<string> {
  const db = await getDb();
  const year = new Date().getFullYear();
  const r = await db.query("SELECT id FROM pengajuan WHERE id LIKE $1 ORDER BY id DESC LIMIT 1", [`SKM-${year}-%`]);
  let next = 1;
  if (r.rows[0]) {
    const m = String(r.rows[0].id).match(/(\d+)$/);
    if (m) next = parseInt(m[1], 10) + 1;
  }
  return `SKM-${year}-${String(next).padStart(4, "0")}`;
}
export async function nextAntrian(): Promise<string> {
  const db = await getDb();
  const r = await db.query("SELECT COUNT(*)::int AS c FROM pengajuan");
  return `A-${String(Number(r.rows[0].c) + 1).padStart(3, "0")}`;
}

export async function createPengajuan(input: NewPengajuanInput): Promise<Pengajuan> {
  const db = await getDb();
  const id = await nextTicketId();
  const antri = await nextAntrian();
  const now = new Date().toISOString();
  await db.query(
    "INSERT INTO pengajuan (id,no_antrian,jenis,nama,nik,alamat,wa,keperluan,dokumen,status,catatan,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)",
    [id, antri, input.jenis, input.nama, input.nik, input.alamat, input.wa, input.keperluan, JSON.stringify(input.dokumen), "belum_lengkap", null, now, now]
  );
  await db.query("INSERT INTO riwayat (pengajuan_id,status,waktu,oleh,catatan) VALUES ($1,$2,$3,$4,$5)", [id, "belum_lengkap", now, "Sistem", "Pengajuan diterima, menunggu verifikasi berkas"]);
  return (await getPengajuan(id))!;
}

export async function updateStatus(id: string, status: PengajuanStatus, catatan?: string, oleh = "Admin Desa"): Promise<Pengajuan | null> {
  const db = await getDb();
  const existing = await getPengajuan(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  await db.query("UPDATE pengajuan SET status = $1, catatan = COALESCE($2, catatan), updated_at = $3 WHERE id = $4", [status, catatan ?? null, now, existing.id]);
  await db.query("INSERT INTO riwayat (pengajuan_id,status,waktu,oleh,catatan) VALUES ($1,$2,$3,$4,$5)", [existing.id, status, now, oleh, catatan ?? null]);
  return getPengajuan(existing.id);
}

export async function stats() {
  const db = await getDb();
  const rows = (await db.query("SELECT status, COUNT(*)::int AS c FROM pengajuan GROUP BY status")).rows;
  const out: Record<string, number> = { total: 0 };
  for (const r of rows) {
    out[r.status] = Number(r.c);
    out.total += Number(r.c);
  }
  return out;
}

// ---------- Dokumen pengajuan ----------
export async function addDokumen(pid: string, files: { name: string; type: string; data: string }[]): Promise<void> {
  const db = await getDb();
  for (let i = 0; i < files.length; i++) {
    await db.query("INSERT INTO dokumen (pengajuan_id,nama,tipe,data,idx) VALUES ($1,$2,$3,$4,$5)", [pid, files[i].name, files[i].type, files[i].data, i]);
  }
}
export async function listDokumen(pid: string) {
  const db = await getDb();
  const r = await db.query("SELECT idx, nama, tipe FROM dokumen WHERE pengajuan_id = $1 ORDER BY idx", [pid]);
  return r.rows.map((x) => ({ idx: Number(x.idx), nama: x.nama, tipe: x.tipe }));
}
export async function getDokumen(pid: string, idx: number) {
  const db = await getDb();
  const r = await db.query("SELECT nama, tipe, data FROM dokumen WHERE pengajuan_id = $1 AND idx = $2", [pid, idx]);
  const row = r.rows[0];
  return row ? { nama: row.nama, tipe: row.tipe, data: row.data } : null;
}

// ---------- Warga ----------
function mapWarga(row: Row): Warga {
  return {
    id: row.id,
    nik: row.nik,
    nama: row.nama,
    alamat: row.alamat,
    wa: row.wa,
    email: row.email ?? null,
    verified: !!row.verified,
    createdAt: row.created_at
  };
}
export async function registerWarga(input: { nik: string; nama: string; alamat: string; wa: string; email?: string; pin: string }): Promise<{ ok: boolean; error?: string; warga?: Warga }> {
  const db = await getDb();
  const exist = await db.query("SELECT id FROM warga WHERE nik = $1", [input.nik]);
  if (exist.rows[0]) return { ok: false, error: "NIK sudah terdaftar. Silakan masuk." };
  await db.query("INSERT INTO warga (nik,nama,alamat,wa,email,pin_hash,verified,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [
    input.nik, input.nama, input.alamat, input.wa, input.email ?? null, bcrypt.hashSync(input.pin, 10), false, new Date().toISOString()
  ]);
  return { ok: true, warga: (await getWargaByNik(input.nik))! };
}
export async function verifyWargaPin(nik: string, pin: string): Promise<{ ok: boolean; verified?: boolean; nama?: string; error?: string }> {
  const db = await getDb();
  const r = await db.query("SELECT pin_hash, nama, verified FROM warga WHERE nik = $1", [nik]);
  const row = r.rows[0];
  if (!row) return { ok: false, error: "NIK belum terdaftar." };
  if (!bcrypt.compareSync(pin, row.pin_hash)) return { ok: false, error: "PIN salah." };
  if (!row.verified) return { ok: false, verified: false, error: "Akun belum diverifikasi admin." };
  return { ok: true, nama: row.nama };
}
export async function getWargaByNik(nik: string): Promise<Warga | null> {
  const db = await getDb();
  const r = await db.query("SELECT * FROM warga WHERE nik = $1", [nik]);
  return r.rows[0] ? mapWarga(r.rows[0]) : null;
}
export async function listWarga(): Promise<Warga[]> {
  const db = await getDb();
  const r = await db.query("SELECT * FROM warga ORDER BY verified ASC, created_at DESC");
  return r.rows.map(mapWarga);
}
export async function verifyWarga(nik: string): Promise<void> {
  const db = await getDb();
  await db.query("UPDATE warga SET verified = TRUE WHERE nik = $1", [nik]);
}
export async function setWargaPin(nik: string, pin: string): Promise<void> {
  const db = await getDb();
  await db.query("UPDATE warga SET pin_hash = $1 WHERE nik = $2", [bcrypt.hashSync(pin, 10), nik]);
}
export async function countPendingWarga(): Promise<number> {
  const db = await getDb();
  const r = await db.query("SELECT COUNT(*)::int AS c FROM warga WHERE verified = FALSE");
  return Number(r.rows[0].c);
}

// ---------- Dokumen pribadi warga ----------
export async function addDokumenWarga(nik: string, f: { name: string; type: string; data: string }): Promise<void> {
  const db = await getDb();
  await db.query("INSERT INTO dokumen_warga (nik,nama,tipe,data,created_at) VALUES ($1,$2,$3,$4,$5)", [nik, f.name, f.type, f.data, new Date().toISOString()]);
}
export async function listDokumenWarga(nik: string) {
  const db = await getDb();
  const r = await db.query("SELECT id, nama, tipe, created_at FROM dokumen_warga WHERE nik = $1 ORDER BY id DESC", [nik]);
  return r.rows.map((x) => ({ id: x.id, nama: x.nama, tipe: x.tipe, createdAt: x.created_at }));
}
export async function getDokumenWarga(nik: string, id: number) {
  const db = await getDb();
  const r = await db.query("SELECT nama, tipe, data FROM dokumen_warga WHERE id = $1 AND nik = $2", [id, nik]);
  const row = r.rows[0];
  return row ? { nama: row.nama, tipe: row.tipe, data: row.data } : null;
}
export async function deleteDokumenWarga(nik: string, id: number) {
  const db = await getDb();
  await db.query("DELETE FROM dokumen_warga WHERE id = $1 AND nik = $2", [id, nik]);
}

// ---------- Pesan ----------
export async function listPesan(nik: string) {
  const db = await getDb();
  const r = await db.query("SELECT id, judul, isi, dari, dibaca, created_at FROM pesan WHERE nik = $1 ORDER BY id DESC", [nik]);
  return r.rows.map((x) => ({ id: x.id, judul: x.judul, isi: x.isi, dari: x.dari, dibaca: !!x.dibaca, createdAt: x.created_at }));
}
export async function unreadPesan(nik: string): Promise<number> {
  const db = await getDb();
  const r = await db.query("SELECT COUNT(*)::int AS c FROM pesan WHERE nik = $1 AND dibaca = FALSE", [nik]);
  return Number(r.rows[0].c);
}
export async function createPesan(nik: string, judul: string, isi: string, dari = "Admin Desa") {
  const db = await getDb();
  await db.query("INSERT INTO pesan (nik,judul,isi,dari,dibaca,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [nik, judul, isi, dari, false, new Date().toISOString()]);
}
export async function markPesanRead(nik: string, id: number) {
  const db = await getDb();
  await db.query("UPDATE pesan SET dibaca = TRUE WHERE id = $1 AND nik = $2", [id, nik]);
}
export async function listAllPesan() {
  const db = await getDb();
  const r = await db.query("SELECT p.id, p.nik, w.nama, p.judul, p.isi, p.dari, p.dibaca, p.created_at FROM pesan p LEFT JOIN warga w ON w.nik = p.nik ORDER BY p.id DESC");
  return r.rows.map((x) => ({ id: x.id, nik: x.nik, nama: x.nama, judul: x.judul, isi: x.isi, dari: x.dari, dibaca: !!x.dibaca, createdAt: x.created_at }));
}

// ---------- Bantuan ----------
export async function listBantuan(nik: string) {
  const db = await getDb();
  const r = await db.query("SELECT id, nama_program, tahun, status, keterangan, created_at FROM bantuan WHERE nik = $1 ORDER BY id DESC", [nik]);
  return r.rows.map((x) => ({ id: x.id, namaProgram: x.nama_program, tahun: x.tahun, status: x.status, keterangan: x.keterangan, createdAt: x.created_at }));
}
export async function listAllBantuan() {
  const db = await getDb();
  const r = await db.query("SELECT b.id, b.nik, w.nama, b.nama_program, b.tahun, b.status, b.keterangan, b.created_at FROM bantuan b LEFT JOIN warga w ON w.nik = b.nik ORDER BY b.id DESC");
  return r.rows.map((x) => ({ id: x.id, nik: x.nik, nama: x.nama, namaProgram: x.nama_program, tahun: x.tahun, status: x.status, keterangan: x.keterangan, createdAt: x.created_at }));
}
export async function createBantuan(nik: string, namaProgram: string, tahun: string, status: string, keterangan?: string) {
  const db = await getDb();
  await db.query("INSERT INTO bantuan (nik,nama_program,tahun,status,keterangan,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [nik, namaProgram, tahun, status, keterangan ?? null, new Date().toISOString()]);
}

// ---------- Survei kepuasan ----------
export async function createSurvei(nik: string | null, bintang: number, komentar?: string) {
  const db = await getDb();
  await db.query("INSERT INTO survei (nik,bintang,komentar,created_at) VALUES ($1,$2,$3,$4)", [nik, bintang, komentar ?? null, new Date().toISOString()]);
}
export async function listSurvei() {
  const db = await getDb();
  const r = await db.query("SELECT s.id, s.nik, w.nama, s.bintang, s.komentar, s.created_at FROM survei s LEFT JOIN warga w ON w.nik = s.nik ORDER BY s.id DESC LIMIT 200");
  return r.rows.map((x) => ({ id: x.id, nik: x.nik, nama: x.nama, bintang: x.bintang, komentar: x.komentar, createdAt: x.created_at }));
}
export async function surveiStats() {
  const db = await getDb();
  const r = await db.query("SELECT COUNT(*)::int AS total, COALESCE(AVG(bintang),0)::float AS rata FROM survei");
  return { total: Number(r.rows[0].total), rata: Number(r.rows[0].rata) };
}

// ---------- Konten Web (berita/pengumuman/agenda/galeri) ----------
export async function listKonten(tipe?: string) {
  const db = await getDb();
  const r = tipe
    ? await db.query("SELECT * FROM konten WHERE tipe = $1 ORDER BY tanggal DESC, id DESC", [tipe])
    : await db.query("SELECT * FROM konten ORDER BY tanggal DESC, id DESC");
  return r.rows;
}
export async function createKonten(k: { tipe: string; judul: string; ringkas?: string; isi?: string; kategori?: string; tanggal: string; gambar?: string; lokasi?: string; waktu?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO konten (tipe,judul,ringkas,isi,kategori,tanggal,gambar,lokasi,waktu,aktif,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,$10)", [
    k.tipe, k.judul, k.ringkas ?? "", k.isi ?? "", k.kategori ?? "", k.tanggal, k.gambar ?? "", k.lokasi ?? "", k.waktu ?? "", new Date().toISOString()
  ]);
}
export async function updateKonten(id: number, k: Partial<{ judul: string; ringkas: string; isi: string; kategori: string; tanggal: string; gambar: string; lokasi: string; waktu: string; aktif: boolean }>) {
  const db = await getDb();
  const cur = (await db.query("SELECT * FROM konten WHERE id = $1", [id])).rows[0];
  if (!cur) return;
  await db.query("UPDATE konten SET judul=$1,ringkas=$2,isi=$3,kategori=$4,tanggal=$5,gambar=$6,lokasi=$7,waktu=$8,aktif=$9 WHERE id=$10", [
    k.judul ?? cur.judul, k.ringkas ?? cur.ringkas, k.isi ?? cur.isi, k.kategori ?? cur.kategori, k.tanggal ?? cur.tanggal,
    k.gambar ?? cur.gambar, k.lokasi ?? cur.lokasi, k.waktu ?? cur.waktu, k.aktif ?? cur.aktif, id
  ]);
}
export async function deleteKonten(id: number) {
  const db = await getDb();
  await db.query("DELETE FROM konten WHERE id = $1", [id]);
}

// ---------- Pengaduan ----------
export async function createPengaduanWarga(p: { nama: string; wa: string; topik: string; pesan: string }) {
  const db = await getDb();
  await db.query("INSERT INTO pengaduan (nama,wa,topik,pesan,status,tanggapan,created_at) VALUES ($1,$2,$3,$4,'baru',NULL,$5)", [p.nama, p.wa, p.topik, p.pesan, new Date().toISOString()]);
}
export async function listPengaduan() {
  const db = await getDb();
  const r = await db.query("SELECT * FROM pengaduan ORDER BY id DESC");
  return r.rows;
}
export async function updatePengaduan(id: number, status: string, tanggapan?: string) {
  const db = await getDb();
  await db.query("UPDATE pengaduan SET status=$1, tanggapan=COALESCE($2,tanggapan) WHERE id=$3", [status, tanggapan ?? null, id]);
}

// ---------- Penduduk ----------
export async function listPenduduk() {
  const db = await getDb();
  const r = await db.query("SELECT * FROM penduduk ORDER BY id ASC");
  return r.rows;
}
export async function createPenduduk(p: { nik: string; nama: string; jk: string; alamat: string; usia?: number; pekerjaan?: string }) {
  const db = await getDb();
  const exist = await db.query("SELECT id FROM penduduk WHERE nik = $1", [p.nik]);
  if (exist.rows[0]) throw new Error("NIK sudah ada");
  await db.query("INSERT INTO penduduk (nik,nama,jk,alamat,usia,pekerjaan,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", [p.nik, p.nama, p.jk, p.alamat, p.usia ?? null, p.pekerjaan ?? null, new Date().toISOString()]);
}
export async function deletePenduduk(id: number) {
  const db = await getDb();
  await db.query("DELETE FROM penduduk WHERE id = $1", [id]);
}

// ---------- Setting / Identitas ----------
export async function getSetting(): Promise<Record<string, string>> {
  const db = await getDb();
  const r = await db.query("SELECT key, value FROM setting");
  const out: Record<string, string> = {};
  for (const row of r.rows) out[row.key] = row.value;
  return out;
}
export async function updateSetting(values: Record<string, string>) {
  const db = await getDb();
  for (const [k, v] of Object.entries(values)) {
    const exist = await db.query("SELECT key FROM setting WHERE key = $1", [k]);
    if (exist.rows[0]) await db.query("UPDATE setting SET value = $1 WHERE key = $2", [v, k]);
    else await db.query("INSERT INTO setting (key,value) VALUES ($1,$2)", [k, v]);
  }
}

// ---------- Inventaris Aset ----------
export async function listAset() {
  const db = await getDb();
  return (await db.query("SELECT * FROM aset ORDER BY id ASC")).rows;
}
export async function createAset(a: { nama: string; kategori?: string; jumlah?: number; kondisi?: string; lokasi?: string; tahun?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO aset (nama,kategori,jumlah,kondisi,lokasi,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", [a.nama, a.kategori ?? "", a.jumlah ?? 1, a.kondisi ?? "Baik", a.lokasi ?? "", a.tahun ?? "", new Date().toISOString()]);
}
export async function deleteAset(id: number) {
  const db = await getDb();
  await db.query("DELETE FROM aset WHERE id = $1", [id]);
}

// ---------- BUMDes Produk ----------
export async function listProduk() {
  const db = await getDb();
  return (await db.query("SELECT * FROM produk ORDER BY id ASC")).rows;
}
export async function createProduk(p: { nama: string; kategori?: string; harga?: number; stok?: number; deskripsi?: string; gambar?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO produk (nama,kategori,harga,stok,deskripsi,gambar,aktif,created_at) VALUES ($1,$2,$3,$4,$5,$6,TRUE,$7)", [p.nama, p.kategori ?? "", p.harga ?? 0, p.stok ?? 0, p.deskripsi ?? "", p.gambar ?? "", new Date().toISOString()]);
}
export async function updateProduk(id: number, p: Partial<{ nama: string; kategori: string; harga: number; stok: number; deskripsi: string; gambar: string; aktif: boolean }>) {
  const db = await getDb();
  const cur = (await db.query("SELECT * FROM produk WHERE id = $1", [id])).rows[0];
  if (!cur) return;
  await db.query("UPDATE produk SET nama=$1,kategori=$2,harga=$3,stok=$4,deskripsi=$5,gambar=$6,aktif=$7 WHERE id=$8", [p.nama ?? cur.nama, p.kategori ?? cur.kategori, p.harga ?? cur.harga, p.stok ?? cur.stok, p.deskripsi ?? cur.deskripsi, p.gambar ?? cur.gambar, p.aktif ?? cur.aktif, id]);
}
export async function deleteProduk(id: number) {
  const db = await getDb();
  await db.query("DELETE FROM produk WHERE id = $1", [id]);
}

// ---------- Program Bantuan ----------
export async function listProgram() {
  const db = await getDb();
  return (await db.query("SELECT * FROM program ORDER BY id ASC")).rows;
}
export async function createProgram(p: { nama: string; tahun?: string; sumber?: string; kuota?: number; deskripsi?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO program (nama,tahun,sumber,kuota,deskripsi,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [p.nama, p.tahun ?? "", p.sumber ?? "", p.kuota ?? 0, p.deskripsi ?? "", new Date().toISOString()]);
}
export async function deleteProgram(id: number) {
  const db = await getDb();
  await db.query("DELETE FROM program WHERE id = $1", [id]);
}

// ---------- Pengguna Admin & Peran ----------
export async function listAdminUsers() {
  const db = await getDb();
  return (await db.query("SELECT id, username, name, role, created_at FROM admins ORDER BY id ASC")).rows;
}
export async function createAdminUser(username: string, password: string, name: string, role = "operator") {
  const db = await getDb();
  const exist = await db.query("SELECT id FROM admins WHERE username = $1", [username]);
  if (exist.rows[0]) throw new Error("Username sudah dipakai");
  await db.query("INSERT INTO admins (username,password_hash,name,role,created_at) VALUES ($1,$2,$3,$4,$5)", [username, bcrypt.hashSync(password, 10), name, role, new Date().toISOString()]);
}
export async function deleteAdminUser(id: number) {
  const db = await getDb();
  const row = (await db.query("SELECT username FROM admins WHERE id = $1", [id])).rows[0];
  if (!row) return;
  // jangan hapus superadmin/akun utama
  const superName = process.env.ADMIN_USERNAME || "admin";
  if (row.username === superName) throw new Error("Akun utama tidak dapat dihapus");
  await db.query("DELETE FROM admins WHERE id = $1", [id]);
}

// ---------- Backup / Restore ----------
export async function exportBackup() {
  const db = await getDb();
  const tables = ["konten", "penduduk", "aset", "produk", "program", "warga", "pengajuan", "riwayat", "dokumen", "dokumen_warga", "pesan", "bantuan", "survei", "pengaduan", "setting"];
  const data: Record<string, any[]> = {};
  for (const t of tables) data[t] = (await db.query(`SELECT * FROM ${t}`)).rows;
  return { generatedAt: new Date().toISOString(), counts: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])), data };
}
export async function importBackup(payload: Record<string, any[]>) {
  const db = await getDb();
  const allowed = ["konten", "penduduk", "aset", "produk", "program"];
  for (const t of allowed) {
    if (!Array.isArray(payload[t])) continue;
    await db.query(`DELETE FROM ${t}`);
    for (const row of payload[t]) {
      const cols = Object.keys(row).filter((c) => c !== "id");
      const vals = cols.map((c) => row[c]);
      const ph = cols.map((_, i) => `$${i + 1}`).join(",");
      await db.query(`INSERT INTO ${t} (${cols.join(",")}) VALUES (${ph})`, vals);
    }
  }
}
// ---------- Buku Tamu ----------
export async function listTamu() { const db = await getDb(); return (await db.query("SELECT * FROM tamu ORDER BY id DESC")).rows; }
export async function createTamu(t: { nama: string; instansi?: string; keperluan?: string; wa?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO tamu (nama,instansi,keperluan,wa,waktu) VALUES ($1,$2,$3,$4,$5)", [t.nama, t.instansi ?? "", t.keperluan ?? "", t.wa ?? "", new Date().toISOString()]);
}
export async function deleteTamu(id: number) { const db = await getDb(); await db.query("DELETE FROM tamu WHERE id = $1", [id]); }

// ---------- Surat Dinas (masuk/keluar) ----------
export async function listSuratDinas(jenis?: string) {
  const db = await getDb();
  return jenis ? (await db.query("SELECT * FROM surat_dinas WHERE jenis = $1 ORDER BY id DESC", [jenis])).rows : (await db.query("SELECT * FROM surat_dinas ORDER BY id DESC")).rows;
}
export async function createSuratDinas(s: { jenis: string; no_surat?: string; tanggal?: string; asal_tujuan?: string; perihal?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO surat_dinas (jenis,no_surat,tanggal,asal_tujuan,perihal,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [s.jenis, s.no_surat ?? "", s.tanggal ?? new Date().toISOString().slice(0, 10), s.asal_tujuan ?? "", s.perihal ?? "", new Date().toISOString()]);
}
export async function deleteSuratDinas(id: number) { const db = await getDb(); await db.query("DELETE FROM surat_dinas WHERE id = $1", [id]); }

// ---------- Kelompok Masyarakat ----------
export async function listKelompok() { const db = await getDb(); return (await db.query("SELECT * FROM kelompok ORDER BY id ASC")).rows; }
export async function createKelompok(k: { nama: string; jenis?: string; ketua?: string; jumlah_anggota?: number; deskripsi?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO kelompok (nama,jenis,ketua,jumlah_anggota,deskripsi,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [k.nama, k.jenis ?? "", k.ketua ?? "", k.jumlah_anggota ?? 0, k.deskripsi ?? "", new Date().toISOString()]);
}
export async function deleteKelompok(id: number) { const db = await getDb(); await db.query("DELETE FROM kelompok WHERE id = $1", [id]); }

// ---------- Status Desa (IDM/SDGs) ----------
export async function getStatusDesa(): Promise<Record<string, string>> {
  const db = await getDb();
  const r = await db.query("SELECT key, value FROM status_desa");
  const out: Record<string, string> = {};
  for (const row of r.rows) out[row.key] = row.value;
  return out;
}
export async function updateStatusDesa(values: Record<string, string>) {
  const db = await getDb();
  for (const [k, v] of Object.entries(values)) {
    const ex = await db.query("SELECT key FROM status_desa WHERE key = $1", [k]);
    if (ex.rows[0]) await db.query("UPDATE status_desa SET value = $1 WHERE key = $2", [v, k]);
    else await db.query("INSERT INTO status_desa (key,value) VALUES ($1,$2)", [k, v]);
  }
}

// ---------- Komentar (moderasi) ----------
export async function listKomentar() { const db = await getDb(); return (await db.query("SELECT * FROM komentar ORDER BY id DESC")).rows; }
export async function createKomentar(k: { nama: string; isi: string; artikel?: string }) {
  const db = await getDb();
  await db.query("INSERT INTO komentar (nama,isi,artikel,disetujui,created_at) VALUES ($1,$2,$3,FALSE,$4)", [k.nama, k.isi, k.artikel ?? "", new Date().toISOString()]);
}
export async function setKomentarDisetujui(id: number, disetujui: boolean) { const db = await getDb(); await db.query("UPDATE komentar SET disetujui = $1 WHERE id = $2", [disetujui, id]); }
export async function deleteKomentar(id: number) { const db = await getDb(); await db.query("DELETE FROM komentar WHERE id = $1", [id]); }
// ============================================================
//  MODUL LANJUTAN (P0–P3) — skema & fungsi
// ============================================================
async function ensureExtraTables(db: DbAdapter) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS audit_log (id SERIAL PRIMARY KEY, actor TEXT, action TEXT, detail TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS apbdes_item (id SERIAL PRIMARY KEY, jenis TEXT NOT NULL, nama TEXT NOT NULL, anggaran BIGINT DEFAULT 0, realisasi BIGINT DEFAULT 0);
    CREATE TABLE IF NOT EXISTS proyek (id SERIAL PRIMARY KEY, nama TEXT NOT NULL, pagu BIGINT DEFAULT 0, progres INTEGER DEFAULT 0, status TEXT DEFAULT 'Berjalan');
    CREATE TABLE IF NOT EXISTS keluarga (id SERIAL PRIMARY KEY, no_kk TEXT, kepala TEXT, alamat TEXT, jumlah_anggota INTEGER DEFAULT 0, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS peristiwa (id SERIAL PRIMARY KEY, nik TEXT, nama TEXT, jenis TEXT, tanggal TEXT, keterangan TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pemilihan (id SERIAL PRIMARY KEY, nama TEXT, no_urut INTEGER, visi TEXT, misi TEXT, suara INTEGER DEFAULT 0, tahun TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pertanahan (id SERIAL PRIMARY KEY, no_persil TEXT, pemilik TEXT, luas TEXT, lokasi TEXT, jenis TEXT, tahun TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS kehadiran (id SERIAL PRIMARY KEY, nama TEXT, tanggal TEXT, status TEXT, keterangan TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS gawai (id SERIAL PRIMARY KEY, nama TEXT, jenis TEXT, nomor TEXT, status TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS arsip (id SERIAL PRIMARY KEY, judul TEXT, kategori TEXT, tahun TEXT, url TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS analisis (id SERIAL PRIMARY KEY, judul TEXT, deskripsi TEXT, tanggal TEXT, status TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS stunting (id SERIAL PRIMARY KEY, nama_anak TEXT, nik TEXT, usia TEXT, tinggi TEXT, berat TEXT, status_gizi TEXT, tanggal TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS dtks (id SERIAL PRIMARY KEY, nik TEXT, nama TEXT, alamat TEXT, kategori TEXT, status TEXT, created_at TEXT NOT NULL);
  `);
  await seedExtra(db);
}

async function seedExtra(db: DbAdapter) {
  const now = new Date().toISOString();
  const c = async (t: string) => Number((await db.query(`SELECT COUNT(*)::int AS c FROM ${t}`)).rows[0].c);

  if ((await c("apbdes_item")) === 0) {
    const P: Array<[string, string, number, number]> = [
      ["pendapatan", "Dana Desa", 1050000000, 1050000000],
      ["pendapatan", "Alokasi Dana Desa", 620000000, 588000000],
      ["pendapatan", "Bagi Hasil Pajak", 180000000, 142000000],
      ["pendapatan", "Pendapatan Asli Desa", 340000000, 268000000],
      ["pendapatan", "Bantuan Keuangan", 520000000, 432000000],
      ["pendapatan", "Lain-lain", 135000000, 130000000],
      ["belanja", "Penyelenggaraan Pemerintahan Desa", 980000000, 812000000],
      ["belanja", "Pelaksanaan Pembangunan Desa", 760000000, 540000000],
      ["belanja", "Pembinaan Kemasyarakatan", 340000000, 296000000],
      ["belanja", "Pemberdayaan Masyarakat", 410000000, 322000000],
      ["belanja", "Penanggulangan Bencana", 270000000, 172000000]
    ];
    for (const p of P) await db.query("INSERT INTO apbdes_item (jenis,nama,anggaran,realisasi) VALUES ($1,$2,$3,$4)", p);
  }
  if ((await c("proyek")) === 0) {
    const R: Array<[string, number, number, string]> = [
      ["Paving jalan dusun Krajan", 320000000, 100, "Selesai"],
      ["Renovasi Posyandu Melati", 145000000, 100, "Selesai"],
      ["Pembangunan embung air bersih", 260000000, 68, "Berjalan"],
      ["Digitalisasi & CCTV desa", 95000000, 85, "Berjalan"],
      ["Rehabilitasi Pasar Setaman", 180000000, 42, "Berjalan"]
    ];
    for (const r of R) await db.query("INSERT INTO proyek (nama,pagu,progres,status) VALUES ($1,$2,$3,$4)", r);
  }
  if ((await c("keluarga")) === 0) {
    const K: Array<[string, string, string, number]> = [
      ["3520010101200001", "Bagus Prakoso", "Dusun Krajan RT 02/RW 01", 4],
      ["3520010101200002", "Siti Rahayu", "Dusun Setaman RT 03/RW 02", 3],
      ["3520010101200003", "Joko Santoso", "Dusun Beringin RT 01/RW 03", 5]
    ];
    for (const k of K) await db.query("INSERT INTO keluarga (no_kk,kepala,alamat,jumlah_anggota,created_at) VALUES ($1,$2,$3,$4,$5)", [...k, now]);
  }
  if ((await c("peristiwa")) === 0) {
    await db.query("INSERT INTO peristiwa (nik,nama,jenis,tanggal,keterangan,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["3520016001010007", "Dewi Lestari", "Kelahiran", "2026-11-20", "Lahir anak pertama", now]);
    await db.query("INSERT INTO peristiwa (nik,nama,jenis,tanggal,keterangan,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["3520012202750008", "Sutrisno", "Pindah Masuk", "2026-11-10", "Pindah dari luar kota", now]);
  }
  if ((await c("pemilihan")) === 0) {
    await db.query("INSERT INTO pemilihan (nama,no_urut,visi,misi,suara,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["Calon A", 1, "Desa maju & digital", "Digitalisasi layanan", 420, "2026", now]);
    await db.query("INSERT INTO pemilihan (nama,no_urut,visi,misi,suara,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["Calon B", 2, "Desa sejahtera", "Pemberdayaan ekonomi", 380, "2026", now]);
  }
  if ((await c("pertanahan")) === 0) {
    await db.query("INSERT INTO pertanahan (no_persil,pemilik,luas,lokasi,jenis,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["P-001", "Bagus Prakoso", "1200 m2", "Dusun Krajan", "Sawah", "2020", now]);
    await db.query("INSERT INTO pertanahan (no_persil,pemilik,luas,lokasi,jenis,tahun,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)", ["P-002", "Siti Rahayu", "800 m2", "Dusun Setaman", "Pekarangan", "2019", now]);
  }
  if ((await c("kehadiran")) === 0) {
    await db.query("INSERT INTO kehadiran (nama,tanggal,status,keterangan,created_at) VALUES ($1,$2,$3,$4,$5)", ["H. Suryanto", "2026-12-05", "Hadir", "", now]);
    await db.query("INSERT INTO kehadiran (nama,tanggal,status,keterangan,created_at) VALUES ($1,$2,$3,$4,$5)", ["Dwi Prasetyo", "2026-12-05", "Hadir", "", now]);
  }
  if ((await c("gawai")) === 0) {
    await db.query("INSERT INTO gawai (nama,jenis,nomor,status,created_at) VALUES ($1,$2,$3,$4,$5)", ["Printer Kantor", "Printer", "PRN-01", "Aktif", now]);
    await db.query("INSERT INTO gawai (nama,jenis,nomor,status,created_at) VALUES ($1,$2,$3,$4,$5)", ["Anjungan Mandiri", "Kiosk", "ANJ-01", "Aktif", now]);
  }
  if ((await c("arsip")) === 0) {
    await db.query("INSERT INTO arsip (judul,kategori,tahun,url,created_at) VALUES ($1,$2,$3,$4,$5)", ["Perdes APBDes 2026", "Perdes", "2026", "/api/produk-hukum/pdf?no=01/PERDES/2026&nama=APBDes%202026&jenis=Perdes&tahun=2026", now]);
    await db.query("INSERT INTO arsip (judul,kategori,tahun,url,created_at) VALUES ($1,$2,$3,$4,$5)", ["Laporan Realisasi 2026", "Laporan", "2026", "/api/laporan/pdf?periode=akhir", now]);
  }
  if ((await c("analisis")) === 0) {
    await db.query("INSERT INTO analisis (judul,deskripsi,tanggal,status,created_at) VALUES ($1,$2,$3,$4,$5)", ["Survei Kepuasan Layanan 2026", "Kuesioner kepuasan warga terhadap layanan desa", "2026-11-01", "Aktif", now]);
  }
  if ((await c("stunting")) === 0) {
    await db.query("INSERT INTO stunting (nama_anak,nik,usia,tinggi,berat,status_gizi,tanggal,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", ["Anak A", "3520016001220001", "24 bln", "86 cm", "11 kg", "Normal", "2026-11-15", now]);
    await db.query("INSERT INTO stunting (nama_anak,nik,usia,tinggi,berat,status_gizi,tanggal,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", ["Anak B", "3520016001220002", "18 bln", "76 cm", "8 kg", "Risiko Stunting", "2026-11-15", now]);
  }
  if ((await c("dtks")) === 0) {
    await db.query("INSERT INTO dtks (nik,nama,alamat,kategori,status,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["3520010107850003", "Joko Santoso", "Dusun Beringin RT 01/RW 03", "Fakir Miskin", "Terdaftar", now]);
    await db.query("INSERT INTO dtks (nik,nama,alamat,kategori,status,created_at) VALUES ($1,$2,$3,$4,$5,$6)", ["3520015506940005", "Rina Marlina", "Dusun Setaman RT 02/RW 02", "Rentan Miskin", "Terdaftar", now]);
  }
}

// ---- Generic resource registry (server allowlist) ----
const RESOURCES: Record<string, { table: string; cols: string[] }> = {
  pemilihan: { table: "pemilihan", cols: ["nama", "no_urut", "visi", "misi", "suara", "tahun"] },
  pertanahan: { table: "pertanahan", cols: ["no_persil", "pemilik", "luas", "lokasi", "jenis", "tahun"] },
  kehadiran: { table: "kehadiran", cols: ["nama", "tanggal", "status", "keterangan"] },
  gawai: { table: "gawai", cols: ["nama", "jenis", "nomor", "status"] },
  arsip: { table: "arsip", cols: ["judul", "kategori", "tahun", "url"] },
  analisis: { table: "analisis", cols: ["judul", "deskripsi", "tanggal", "status"] },
  stunting: { table: "stunting", cols: ["nama_anak", "nik", "usia", "tinggi", "berat", "status_gizi", "tanggal"] },
  dtks: { table: "dtks", cols: ["nik", "nama", "alamat", "kategori", "status"] },
  keluarga: { table: "keluarga", cols: ["no_kk", "kepala", "alamat", "jumlah_anggota"] },
  peristiwa: { table: "peristiwa", cols: ["nik", "nama", "jenis", "tanggal", "keterangan"] }
};
export function resourceMeta(res: string) { return RESOURCES[res] || null; }
export async function listResource(res: string) {
  const meta = RESOURCES[res]; if (!meta) throw new Error("Resource tidak dikenal");
  const db = await getDb(); return (await db.query(`SELECT * FROM ${meta.table} ORDER BY id DESC`)).rows;
}
export async function createResource(res: string, data: Record<string, any>) {
  const meta = RESOURCES[res]; if (!meta) throw new Error("Resource tidak dikenal");
  const db = await getDb();
  const cols = [...meta.cols, "created_at"];
  const vals = meta.cols.map((c) => data[c] ?? null);
  const ph = cols.map((_, i) => `$${i + 1}`).join(",");
  await db.query(`INSERT INTO ${meta.table} (${cols.join(",")}) VALUES (${ph})`, [...vals, new Date().toISOString()]);
}
export async function updateResource(res: string, id: number, data: Record<string, any>) {
  const meta = RESOURCES[res]; if (!meta) throw new Error("Resource tidak dikenal");
  const db = await getDb();
  const cur = (await db.query(`SELECT * FROM ${meta.table} WHERE id = $1`, [id])).rows[0];
  if (!cur) return;
  const sets = meta.cols.map((c, i) => `${c} = $${i + 1}`).join(", ");
  const vals = meta.cols.map((c) => (data[c] !== undefined ? data[c] : cur[c]));
  await db.query(`UPDATE ${meta.table} SET ${sets} WHERE id = $${meta.cols.length + 1}`, [...vals, id]);
}
export async function deleteResource(res: string, id: number) {
  const meta = RESOURCES[res]; if (!meta) throw new Error("Resource tidak dikenal");
  const db = await getDb(); await db.query(`DELETE FROM ${meta.table} WHERE id = $1`, [id]);
}

// ---- Audit log ----
export async function logAudit(actor: string, action: string, detail: string) {
  try { const db = await getDb(); await db.query("INSERT INTO audit_log (actor,action,detail,created_at) VALUES ($1,$2,$3,$4)", [actor, action, detail, new Date().toISOString()]); } catch {}
}
export async function listAudit() { const db = await getDb(); return (await db.query("SELECT * FROM audit_log ORDER BY id DESC LIMIT 300")).rows; }

// ---- APBDes & Proyek (admin) ----
export async function listApbdes() { const db = await getDb(); return (await db.query("SELECT * FROM apbdes_item ORDER BY jenis, id")).rows; }
export async function createApbdes(a: { jenis: string; nama: string; anggaran?: number; realisasi?: number }) { const db = await getDb(); await db.query("INSERT INTO apbdes_item (jenis,nama,anggaran,realisasi) VALUES ($1,$2,$3,$4)", [a.jenis, a.nama, a.anggaran ?? 0, a.realisasi ?? 0]); }
export async function updateApbdes(id: number, a: { nama?: string; anggaran?: number; realisasi?: number }) { const db = await getDb(); const cur = (await db.query("SELECT * FROM apbdes_item WHERE id=$1", [id])).rows[0]; if (!cur) return; await db.query("UPDATE apbdes_item SET nama=$1,anggaran=$2,realisasi=$3 WHERE id=$4", [a.nama ?? cur.nama, a.anggaran ?? cur.anggaran, a.realisasi ?? cur.realisasi, id]); }
export async function deleteApbdes(id: number) { const db = await getDb(); await db.query("DELETE FROM apbdes_item WHERE id=$1", [id]); }
export async function listProyek() { const db = await getDb(); return (await db.query("SELECT * FROM proyek ORDER BY id")).rows; }
export async function createProyek(p: { nama: string; pagu?: number; progres?: number; status?: string }) { const db = await getDb(); await db.query("INSERT INTO proyek (nama,pagu,progres,status) VALUES ($1,$2,$3,$4)", [p.nama, p.pagu ?? 0, p.progres ?? 0, p.status ?? "Berjalan"]); }
export async function updateProyek(id: number, p: { progres?: number; status?: string; nama?: string; pagu?: number }) { const db = await getDb(); const cur = (await db.query("SELECT * FROM proyek WHERE id=$1", [id])).rows[0]; if (!cur) return; await db.query("UPDATE proyek SET nama=$1,pagu=$2,progres=$3,status=$4 WHERE id=$5", [p.nama ?? cur.nama, p.pagu ?? cur.pagu, p.progres ?? cur.progres, p.status ?? cur.status, id]); }
export async function deleteProyek(id: number) { const db = await getDb(); await db.query("DELETE FROM proyek WHERE id=$1", [id]); }
export async function getApbdesPublic() {
  const db = await getDb();
  const items = (await db.query("SELECT * FROM apbdes_item ORDER BY jenis, id")).rows;
  const proyek = (await db.query("SELECT * FROM proyek ORDER BY id")).rows;
  return { items, proyek };
}
// ============================================================
//  MODUL SISA (P1–P3)
// ============================================================
async function ensureMoreTables(db: DbAdapter) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS pesanan (id SERIAL PRIMARY KEY, kode TEXT, produk_id INTEGER, produk_nama TEXT, pemesan TEXT, wa TEXT, jumlah INTEGER DEFAULT 1, total BIGINT DEFAULT 0, status TEXT DEFAULT 'baru', created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS wilayah (id SERIAL PRIMARY KEY, nama TEXT, tipe TEXT, ketua TEXT, jumlah_kk INTEGER DEFAULT 0, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS broadcast (id SERIAL PRIMARY KEY, judul TEXT, pesan TEXT, channel TEXT, target TEXT, terkirim INTEGER DEFAULT 0, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS jabatan (id SERIAL PRIMARY KEY, nama TEXT, level TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pengurus (id SERIAL PRIMARY KEY, nama TEXT, jabatan TEXT, nip TEXT, periode TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS dpt (id SERIAL PRIMARY KEY, nik TEXT, nama TEXT, tps TEXT, status TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pengunjung (id SERIAL PRIMARY KEY, path TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS suplemen (id SERIAL PRIMARY KEY, nama TEXT, deskripsi TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS klasifikasi (id SERIAL PRIMARY KEY, nama TEXT, kode TEXT, deskripsi TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS subscriber (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TEXT NOT NULL);
  `);
  const now = new Date().toISOString();
  const c = async (t: string) => Number((await db.query(`SELECT COUNT(*)::int AS c FROM ${t}`)).rows[0].c);
  if ((await c("wilayah")) === 0) {
    for (const w of [["Dusun Krajan", "Dusun", "Sutrisno", 320], ["Dusun Setaman", "Dusun", "Hadi", 280], ["Dusun Beringin", "Dusun", "Bambang", 240]] as any[])
      await db.query("INSERT INTO wilayah (nama,tipe,ketua,jumlah_kk,created_at) VALUES ($1,$2,$3,$4,$5)", [...w, now]);
  }
  if ((await c("jabatan")) === 0) {
    for (const j of [["Kepala Desa", "1"], ["Sekretaris Desa", "2"], ["Kaur Keuangan", "3"], ["Kasi Pelayanan", "3"]] as any[])
      await db.query("INSERT INTO jabatan (nama,level,created_at) VALUES ($1,$2,$3)", [...j, now]);
  }
  if ((await c("pengurus")) === 0) {
    for (const p of [["H. Suryanto, S.E.", "Kepala Desa", "197001011990031001", "2020–2028"], ["Dwi Prasetyo, S.Sos.", "Sekretaris Desa", "198501012010011002", "2020–2028"]] as any[])
      await db.query("INSERT INTO pengurus (nama,jabatan,nip,periode,created_at) VALUES ($1,$2,$3,$4,$5)", [...p, now]);
  }
  if ((await c("dpt")) === 0) {
    for (const d of [["3520011203900001", "Bagus Prakoso", "TPS 01", "Tetap"], ["3520014508920002", "Siti Rahayu", "TPS 01", "Tetap"], ["3520010107850003", "Joko Santoso", "TPS 02", "Tetap"]] as any[])
      await db.query("INSERT INTO dpt (nik,nama,tps,status,created_at) VALUES ($1,$2,$3,$4,$5)", [...d, now]);
  }
  if ((await c("pengunjung")) === 0) {
    const paths = ["/", "/berita", "/profil", "/potensi/wisata", "/layanan", "/", "/transparansi", "/galeri", "/"];
    for (let i = 0; i < 60; i++) {
      const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random() * 14));
      await db.query("INSERT INTO pengunjung (path,created_at) VALUES ($1,$2)", [paths[i % paths.length], d.toISOString()]);
    }
  }
  if ((await c("suplemen")) === 0) {
    for (const s of [["Data Penerima PKH", "Data warga penerima Program Keluarga Harapan"], ["Data Disabilitas", "Data penyandang disabilitas desa"]] as any[])
      await db.query("INSERT INTO suplemen (nama,deskripsi,created_at) VALUES ($1,$2,$3)", [...s, now]);
  }
  if ((await c("klasifikasi")) === 0) {
    for (const k of [["Pertanian", "P-01", "Bidang pertanian"], ["Kesehatan", "K-01", "Bidang kesehatan"]] as any[])
      await db.query("INSERT INTO klasifikasi (nama,kode,deskripsi,created_at) VALUES ($1,$2,$3,$4)", [...k, now]);
  }
}

// daftarkan resource generik tambahan
Object.assign(RESOURCES, {
  wilayah: { table: "wilayah", cols: ["nama", "tipe", "ketua", "jumlah_kk"] },
  jabatan: { table: "jabatan", cols: ["nama", "level"] },
  pengurus: { table: "pengurus", cols: ["nama", "jabatan", "nip", "periode"] },
  dpt: { table: "dpt", cols: ["nik", "nama", "tps", "status"] },
  suplemen: { table: "suplemen", cols: ["nama", "deskripsi"] },
  klasifikasi: { table: "klasifikasi", cols: ["nama", "kode", "deskripsi"] }
});

// ---- Lapak publik & Pesanan ----
export async function listProdukAktif() {
  const db = await getDb();
  return (await db.query("SELECT id,nama,kategori,harga,stok,deskripsi,gambar FROM produk WHERE aktif = TRUE ORDER BY id")).rows;
}
export async function createPesanan(p: { produk_id: number; pemesan: string; wa: string; jumlah: number }) {
  const db = await getDb();
  const prod = (await db.query("SELECT nama,harga FROM produk WHERE id = $1", [p.produk_id])).rows[0];
  if (!prod) throw new Error("Produk tidak ditemukan");
  const total = Number(prod.harga) * p.jumlah;
  const kode = "ORD-" + Date.now().toString().slice(-8);
  await db.query("INSERT INTO pesanan (kode,produk_id,produk_nama,pemesan,wa,jumlah,total,status,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,'baru',$8)", [kode, p.produk_id, prod.nama, p.pemesan, p.wa, p.jumlah, total, new Date().toISOString()]);
  return kode;
}
export async function listPesanan() { const db = await getDb(); return (await db.query("SELECT * FROM pesanan ORDER BY id DESC")).rows; }
export async function updatePesananStatus(id: number, status: string) { const db = await getDb(); await db.query("UPDATE pesanan SET status = $1 WHERE id = $2", [status, id]); }

// ---- Broadcast (SMS/WA + inbox warga) ----
export async function listBroadcast() { const db = await getDb(); return (await db.query("SELECT * FROM broadcast ORDER BY id DESC")).rows; }
export async function createBroadcast(b: { judul: string; pesan: string; channel: string; target: string }) {
  const db = await getDb();
  const warga = (await db.query(b.target === "verified" ? "SELECT nik FROM warga WHERE verified = TRUE" : "SELECT nik FROM warga")).rows;
  for (const w of warga) await db.query("INSERT INTO pesan (nik,judul,isi,dari,dibaca,created_at) VALUES ($1,$2,$3,$4,FALSE,$5)", [w.nik, b.judul, b.pesan, "Broadcast Desa", new Date().toISOString()]);
  await db.query("INSERT INTO broadcast (judul,pesan,channel,target,terkirim,created_at) VALUES ($1,$2,$3,$4,$5,$6)", [b.judul, b.pesan, b.channel, b.target, warga.length, new Date().toISOString()]);
  return warga.length;
}

// ---- Statistik Pengunjung ----
export async function pengunjungStats() {
  const db = await getDb();
  const total = Number((await db.query("SELECT COUNT(*)::int AS c FROM pengunjung")).rows[0].c);
  const perHari = (await db.query("SELECT substr(created_at,1,10) AS hari, COUNT(*)::int AS jumlah FROM pengunjung GROUP BY substr(created_at,1,10) ORDER BY hari DESC LIMIT 14")).rows;
  const perPath = (await db.query("SELECT path, COUNT(*)::int AS jumlah FROM pengunjung GROUP BY path ORDER BY jumlah DESC LIMIT 10")).rows;
  return { total, perHari: perHari.reverse(), perPath };
}
export async function getKontenById(id: number) {
  const db = await getDb();
  return (await db.query("SELECT * FROM konten WHERE id = $1", [id])).rows[0] || null;
}
export async function getProdukById(id: number) {
  const db = await getDb();
  const r = await db.query("SELECT id,nama,kategori,harga,stok,deskripsi,gambar,aktif FROM produk WHERE id = $1 AND aktif = TRUE", [id]);
  return r.rows[0] || null;
}
export async function subscribeEmail(email: string): Promise<void> {
  const db = await getDb();
  const e = email.trim().toLowerCase();
  const ex = await db.query("SELECT id FROM subscriber WHERE email = $1", [e]);
  if (!ex.rows[0]) await db.query("INSERT INTO subscriber (email,created_at) VALUES ($1,$2)", [e, new Date().toISOString()]);
}
export async function listSubscribers() {
  const db = await getDb();
  return (await db.query("SELECT * FROM subscriber ORDER BY id DESC")).rows;
}