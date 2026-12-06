// Smoke test menyeluruh — memastikan semua fitur bisa dipakai.
const BASE = process.env.BASE || "http://localhost:3000";

let pass = 0, fail = 0;
const fails = [];
function ck(name, cond, extra = "") {
  if (cond) { pass++; console.log("  [PASS] " + name); }
  else { fail++; fails.push(name + (extra ? " — " + extra : "")); console.log("  [FAIL] " + name + (extra ? " — " + extra : "")); }
}

// ---- cookie jar per "browser" ----
function makeJar() {
  const jar = {};
  return {
    header() { return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; "); },
    absorb(res) {
      const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : (res.headers.get("set-cookie") ? [res.headers.get("set-cookie")] : []);
      for (const c of sc) { const [pair] = c.split(";"); const i = pair.indexOf("="); const k = pair.slice(0, i); const v = pair.slice(i + 1); jar[k] = v; }
    },
    clear() { for (const k of Object.keys(jar)) delete jar[k]; }
  };
}

async function req(jar, method, path, body, opts = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (jar) { const h = jar.header(); if (h) headers["Cookie"] = h; }
  const res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, redirect: "manual" });
  if (jar) jar.absorb(res);
  const ct = res.headers.get("content-type") || "";
  let json = null, text = "";
  if (ct.includes("application/json")) json = await res.json().catch(() => null);
  else text = await res.text().catch(() => "");
  return { status: res.status, json, text, headers: res.headers };
}

const admin = makeJar();
const warga = makeJar();

async function main() {
  // ================= HALAMAN PUBLIK =================
  console.log("== Halaman publik ==");
  const pages = ["/", "/profil", "/profil/sejarah", "/profil/visi-misi", "/profil/potensi", "/profil/wilayah", "/statistik",
    "/pemerintahan/aparatur", "/pemerintahan/lembaga", "/pemerintahan/bpd", "/pemerintahan/tata-kelola", "/berita", "/pengumuman",
    "/agenda", "/galeri", "/informasi/produk-hukum", "/informasi/ppid", "/transparansi", "/pembangunan", "/keuangan/laporan?periode=1",
    "/potensi/wisata", "/potensi/umkm", "/potensi/bumdes", "/potensi/investasi", "/layanan", "/pengaduan", "/kontak", "/dashboard",
    "/admin", "/warga/login", "/warga/daftar"];
  let pageFail = 0;
  for (const p of pages) {
    const r = await req(null, "GET", p);
    if (r.status !== 200) { pageFail++; console.log("   page " + p + " => " + r.status); }
  }
  ck(`Semua ${pages.length} halaman publik 200`, pageFail === 0, pageFail + " gagal");

  // ================= ADMIN AUTH =================
  console.log("== Admin auth ==");
  let r = await req(admin, "GET", "/api/pengajuan");
  ck("GET pengajuan tanpa login => 401", r.status === 401);
  r = await req(admin, "POST", "/api/auth/login", { username: process.env.ADMIN_USERNAME || "admin", password: "salah" });
  ck("Login admin password salah => 401", r.status === 401);
  r = await req(admin, "POST", "/api/auth/login", { username: process.env.ADMIN_USERNAME || "admin", password: process.env.ADMIN_PASSWORD || "admin123" });
  ck("Login admin benar => 200", r.status === 200 && r.json?.ok);
  r = await req(admin, "GET", "/api/auth/me");
  ck("GET /api/auth/me admin", r.status === 200 && r.json?.user === "admin");

  // ================= MODUL ADMIN =================
  console.log("== Modul admin ==");
  r = await req(admin, "GET", "/api/pengajuan");
  ck("List pengajuan (admin)", r.status === 200 && Array.isArray(r.json?.data));
  const seedPengajuan = r.json?.data?.[0];

  r = await req(admin, "GET", "/api/admin/penduduk");
  ck("List penduduk", r.status === 200 && r.json.data.length >= 6);
  r = await req(admin, "POST", "/api/admin/penduduk", { nik: "3520019999990088", nama: "Test Penduduk", jk: "P", alamat: "Dusun Test", usia: 27, pekerjaan: "Guru" });
  ck("Tambah penduduk => 201", r.status === 201);
  const pendList = (await req(admin, "GET", "/api/admin/penduduk")).json.data;
  const newPend = pendList.find((x) => x.nik === "3520019999990088");
  if (newPend) { r = await req(admin, "DELETE", "/api/admin/penduduk/" + newPend.id); ck("Hapus penduduk", r.status === 200); }

  for (const tipe of ["berita", "pengumuman", "agenda", "galeri"]) {
    const g = await req(admin, "GET", "/api/admin/konten?tipe=" + tipe);
    ck("List konten " + tipe, g.status === 200 && g.json.data.length >= 1);
  }
  r = await req(admin, "POST", "/api/admin/konten", { tipe: "berita", judul: "Smoke Berita", kategori: "Uji", ringkas: "r", isi: "i", tanggal: "2026-12-05" });
  ck("Tambah berita => 201", r.status === 201);
  const beritaList = (await req(admin, "GET", "/api/admin/konten?tipe=berita")).json.data;
  const nb = beritaList.find((x) => x.judul === "Smoke Berita");
  if (nb) {
    r = await req(admin, "PATCH", "/api/admin/konten/" + nb.id, { judul: "Smoke Berita Edit" });
    ck("Edit berita", r.status === 200);
    r = await req(admin, "DELETE", "/api/admin/konten/" + nb.id);
    ck("Hapus berita", r.status === 200);
  }

  r = await req(admin, "GET", "/api/admin/pengaduan");
  ck("List pengaduan (admin)", r.status === 200 && Array.isArray(r.json.data));

  r = await req(admin, "GET", "/api/admin/setting");
  ck("GET setting identitas", r.status === 200 && r.json.data.nama_desa);
  r = await req(admin, "POST", "/api/admin/setting", { telepon: "0000-000123" });
  ck("Simpan setting", r.status === 200);

  r = await req(admin, "GET", "/api/admin/pesan");
  ck("List pesan admin", r.status === 200);
  r = await req(admin, "GET", "/api/admin/bantuan");
  ck("List bantuan admin", r.status === 200);
  r = await req(admin, "GET", "/api/admin/survei");
  ck("List survei admin", r.status === 200);

  // ===== Modul tambahan =====
  console.log("== Modul tambahan (aset/produk/program/users/backup) ==");
  r = await req(admin, "GET", "/api/admin/aset");
  ck("List aset", r.status === 200 && r.json.data.length >= 1);
  r = await req(admin, "POST", "/api/admin/aset", { nama: "Smoke Aset", kategori: "Elektronik", jumlah: 2, kondisi: "Baik", lokasi: "Kantor", tahun: "2026" });
  ck("Tambah aset => 201", r.status === 201);
  const asetL = (await req(admin, "GET", "/api/admin/aset")).json.data;
  const smAset = asetL.find((x) => x.nama === "Smoke Aset");
  if (smAset) ck("Hapus aset", (await req(admin, "DELETE", "/api/admin/aset/" + smAset.id)).status === 200);

  r = await req(admin, "GET", "/api/admin/produk");
  ck("List produk", r.status === 200 && r.json.data.length >= 1);
  r = await req(admin, "POST", "/api/admin/produk", { nama: "Smoke Produk", kategori: "Kuliner", harga: 10000, stok: 5 });
  ck("Tambah produk => 201", r.status === 201);
  const prodL = (await req(admin, "GET", "/api/admin/produk")).json.data;
  const smProd = prodL.find((x) => x.nama === "Smoke Produk");
  if (smProd) {
    ck("Edit produk", (await req(admin, "PATCH", "/api/admin/produk/" + smProd.id, { stok: 9 })).status === 200);
    ck("Hapus produk", (await req(admin, "DELETE", "/api/admin/produk/" + smProd.id)).status === 200);
  }

  r = await req(admin, "GET", "/api/admin/program");
  ck("List program", r.status === 200 && r.json.data.length >= 1);
  r = await req(admin, "POST", "/api/admin/program", { nama: "Smoke Program", tahun: "2026", sumber: "APBN", kuota: 10 });
  ck("Tambah program => 201", r.status === 201);
  const progL = (await req(admin, "GET", "/api/admin/program")).json.data;
  const smProg = progL.find((x) => x.nama === "Smoke Program");
  if (smProg) ck("Hapus program", (await req(admin, "DELETE", "/api/admin/program/" + smProg.id)).status === 200);

  r = await req(admin, "GET", "/api/admin/users");
  ck("List pengguna admin", r.status === 200 && r.json.data.length >= 1);
  r = await req(admin, "POST", "/api/admin/users", { username: "smokeop", password: "smoke123", name: "Smoke Operator", role: "operator" });
  ck("Tambah pengguna => 201", r.status === 201);
  const usrL = (await req(admin, "GET", "/api/admin/users")).json.data;
  const smUsr = usrL.find((x) => x.username === "smokeop");
  if (smUsr) ck("Hapus pengguna", (await req(admin, "DELETE", "/api/admin/users/" + smUsr.id)).status === 200);

  // backup export (download)
  r = await req(admin, "GET", "/api/admin/backup");
  let backupOk = r.status === 200;
  try { const j = r.json || JSON.parse(r.text); backupOk = backupOk && !!j.data && !!j.counts; } catch { backupOk = false; }
  ck("Backup ekspor JSON", backupOk);
  r = await req(admin, "POST", "/api/admin/backup", { data: {} });
  ck("Backup restore (no-op)", r.status === 200);

  // download laporan & produk hukum PDF
  r = await req(null, "GET", "/api/laporan/pdf?periode=1");
  ck("Download laporan PDF", r.status === 200 && (r.headers.get("content-type") || "").includes("pdf"));
  r = await req(null, "GET", "/api/produk-hukum/pdf?no=01%2FPERDES%2F2026&nama=Uji&jenis=Perdes&tahun=2026");
  ck("Download produk hukum PDF", r.status === 200 && (r.headers.get("content-type") || "").includes("pdf"));

  // ================= WARGA FLOW =================
  console.log("== Warga flow ==");
  const NIK = "352001999999" + String(Date.now()).slice(-4);
  r = await req(warga, "POST", "/api/warga/register", { nik: NIK, nama: "Warga Smoke", alamat: "Dusun Smoke RT 01", wa: "081200000077", pin: "123456" });
  ck("Register warga => 201", r.status === 201);
  r = await req(warga, "POST", "/api/warga/login", { nik: NIK, pin: "123456" });
  ck("Login sebelum verifikasi => 401", r.status === 401);
  r = await req(admin, "GET", "/api/admin/warga");
  ck("Admin list warga", r.status === 200 && r.json.data.length >= 1);
  r = await req(admin, "POST", "/api/admin/warga/verify", { nik: NIK });
  ck("Admin verifikasi warga", r.status === 200);
  r = await req(warga, "POST", "/api/warga/login", { nik: NIK, pin: "123456" });
  ck("Login warga terverifikasi => 200", r.status === 200 && r.json?.ok);
  r = await req(warga, "GET", "/api/warga/me");
  ck("GET /api/warga/me", r.status === 200 && r.json.authenticated);
  r = await req(warga, "GET", "/api/warga/dashboard");
  ck("Warga dashboard", r.status === 200 && r.json.warga.nik === NIK);

  // ajukan surat + upload
  const b64 = Buffer.from("ISI-KTP-SMOKE").toString("base64");
  r = await req(warga, "POST", "/api/warga/surat", { jenis: "Surat Keterangan Usaha (SKU)", keperluan: "Uji smoke", files: [{ name: "ktp.png", type: "image/png", data: b64 }, { name: "kk.png", type: "image/png", data: b64 }] });
  ck("Warga ajukan surat => 201", r.status === 201 && r.json?.data?.id);
  const ticket = r.json?.data?.id;
  const antri = r.json?.data?.noAntrian;

  r = await req(null, "GET", "/api/pengajuan/" + ticket);
  ck("Lacak tiket publik (baru)", r.status === 200 && r.json.data.status === "belum_lengkap");
  r = await req(null, "GET", "/api/pengajuan/" + ticket + "/pdf");
  ck("PDF surat", r.status === 200 && (r.headers.get("content-type") || "").includes("pdf"));
  r = await req(null, "GET", "/api/pengajuan/" + ticket + "/dokumen/0");
  ck("Unduh dokumen pengajuan", r.status === 200);

  // admin advance all statuses
  for (const st of ["diperiksa", "menunggu_ttd", "siap_diambil", "sudah_diambil"]) {
    r = await req(admin, "PATCH", "/api/pengajuan/" + ticket + "/status", { status: st, catatan: "Smoke " + st });
    ck("Admin set status " + st, r.status === 200 && r.json.data.status === st);
  }

  // warga pesan auto
  r = await req(warga, "GET", "/api/warga/pesan");
  ck("Warga pesan otomatis ada", r.status === 200 && r.json.data.length >= 1);
  const msg = r.json.data[0];
  r = await req(warga, "PATCH", "/api/warga/pesan/" + msg.id);
  ck("Tandai pesan dibaca", r.status === 200);

  // warga dokumen CRUD
  r = await req(warga, "POST", "/api/warga/dokumen", { name: "kk.png", type: "image/png", data: b64 });
  ck("Warga upload dokumen", r.status === 201);
  r = await req(warga, "GET", "/api/warga/dokumen");
  ck("Warga list dokumen", r.status === 200 && r.json.data.length >= 1);
  const docId = r.json.data[0].id;
  r = await req(warga, "GET", "/api/warga/dokumen/" + docId);
  ck("Warga unduh dokumen", r.status === 200);
  r = await req(warga, "DELETE", "/api/warga/dokumen/" + docId);
  ck("Warga hapus dokumen", r.status === 200);

  // bantuan: admin add then warga sees
  await req(admin, "POST", "/api/admin/bantuan", { nik: NIK, namaProgram: "BLT Smoke", tahun: "2026", status: "Diterima" });
  r = await req(warga, "GET", "/api/warga/bantuan");
  ck("Warga lihat bantuan", r.status === 200 && r.json.data.length >= 1);

  // survei
  r = await req(warga, "POST", "/api/warga/survei", { bintang: 5, komentar: "Smoke bagus" });
  ck("Warga kirim survei", r.status === 201);

  // ganti PIN
  r = await req(warga, "POST", "/api/warga/pin", { lama: "123456", baru: "654321" });
  ck("Warga ganti PIN", r.status === 200);
  const warga2 = makeJar();
  r = await req(warga2, "POST", "/api/warga/login", { nik: NIK, pin: "654321" });
  ck("Login dengan PIN baru", r.status === 200);

  // admin reset PIN
  r = await req(admin, "POST", "/api/admin/warga/pin", { nik: NIK, pin: "123456" });
  ck("Admin reset PIN", r.status === 200);

  // ================= PENGADUAN PUBLIK =================
  console.log("== Pengaduan ==");
  r = await req(null, "POST", "/api/pengaduan", { nama: "Warga Pengadu", wa: "081200000055", topik: "Infrastruktur & Fasilitas", pesan: "Lampu jalan mati di dusun smoke" });
  ck("Kirim pengaduan publik => 201", r.status === 201);
  const pl = (await req(admin, "GET", "/api/admin/pengaduan")).json.data;
  const newPeng = pl.find((x) => x.nama === "Warga Pengadu");
  ck("Pengaduan muncul di admin", !!newPeng);
  if (newPeng) {
    r = await req(admin, "PATCH", "/api/admin/pengaduan/" + newPeng.id, { status: "selesai", tanggapan: "Sudah ditangani" });
    ck("Admin tanggapi pengaduan", r.status === 200);
  }

  // ================= WARGA LOGOUT =================
  r = await req(warga, "POST", "/api/warga/logout");
  ck("Warga logout", r.status === 200);
  r = await req(warga, "GET", "/api/warga/me");
  ck("Setelah logout => 401", r.status === 401);

  // ================= ADMIN LOGOUT =================
  r = await req(admin, "POST", "/api/auth/logout");
  ck("Admin logout", r.status === 200);
  r = await req(admin, "GET", "/api/pengajuan");
  ck("Setelah admin logout => 401", r.status === 401);

  console.log("\n=== HASIL: PASS=" + pass + " FAIL=" + fail + " ===");
  if (fail) { console.log("GAGAL:"); fails.forEach((f) => console.log("  - " + f)); process.exit(1); }
}
main().catch((e) => { console.error("FATAL", e); process.exit(2); });
