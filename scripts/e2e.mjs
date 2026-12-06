// E2E browser sungguhan (Playwright) — klik nyata, cek navigasi & unduhan.
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3100";
let pass = 0, fail = 0;
const fails = [];
async function test(name, fn) {
  try { await fn(); pass++; console.log("  [PASS] " + name); }
  catch (e) { fail++; fails.push(name + " — " + (e.message || e)); console.log("  [FAIL] " + name + " — " + (e.message || e)); }
}

const browser = await chromium.launch();

async function ctx() {
  const c = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const p = await c.newPage();
  return { c, p };
}

// ============ PUBLIC SITE ============
{
  const { c, p } = await ctx();
  console.log("== Situs publik (klik nyata) ==");

  await test("Beranda memuat", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.waitForSelector("text=Selamat datang", { timeout: 20000 });
  });

  await test("Klik kartu highlight 'Selengkapnya' → pindah halaman", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const card = p.locator('a:has-text("Selengkapnya")').first();
    await card.waitFor({ timeout: 15000 });
    await Promise.all([p.waitForLoadState("networkidle"), card.click()]);
    const url = p.url();
    if (!/\/(layanan|potensi\/wisata|transparansi)/.test(url)) throw new Error("URL tidak pindah: " + url);
  });

  await test("Kartu berita unggulan bisa diklik → /berita/<id>", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const link = p.locator('a[href^="/berita/"]').first();
    await link.waitFor({ timeout: 15000 });
    await Promise.all([p.waitForLoadState("networkidle"), link.click()]);
    if (!/\/berita\/\d+/.test(p.url())) throw new Error("URL: " + p.url());
    await p.waitForSelector("text=Kembali ke Berita", { timeout: 10000 });
  });

  await test("Tautan pengumuman → /pengumuman/<id>", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const link = p.locator('a[href^="/pengumuman/"]').first();
    await link.waitFor({ timeout: 15000 });
    await Promise.all([p.waitForLoadState("networkidle"), link.click()]);
    if (!/\/pengumuman\/\d+/.test(p.url())) throw new Error("URL: " + p.url());
  });

  await test("Tautan agenda → /agenda/<id>", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const link = p.locator('a[href^="/agenda/"]').first();
    await link.waitFor({ timeout: 15000 });
    await Promise.all([p.waitForLoadState("networkidle"), link.click()]);
    if (!/\/agenda\/\d+/.test(p.url())) throw new Error("URL: " + p.url());
  });

  await test("Tombol 'Semua Berita' → /berita", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await Promise.all([p.waitForLoadState("networkidle"), p.click('a:has-text("Semua Berita")')]);
    if (!p.url().endsWith("/berita")) throw new Error("URL: " + p.url());
  });

  await test("Menu dropdown 'Profil' → 'Sejarah & Budaya'", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.hover('button:has-text("Profil")');
    await p.waitForTimeout(300);
    await Promise.all([p.waitForLoadState("networkidle"), p.click('a:has-text("Sejarah & Budaya")')]);
    if (!p.url().includes("/profil/sejarah")) throw new Error("URL: " + p.url());
  });

  await test("Unduh Laporan (PDF) benar-benar terunduh", async () => {
    await p.goto(BASE + "/transparansi", { waitUntil: "networkidle" });
    const [dl] = await Promise.all([
      p.waitForEvent("download", { timeout: 20000 }),
      p.click('a:has-text("Unduh Laporan")')
    ]);
    const fn = dl.suggestedFilename();
    if (!/pdf/i.test(fn)) throw new Error("Filename: " + fn);
    const path = await dl.path();
    if (!path) throw new Error("Tidak ada file");
  });

  await test("Dark mode toggle mengubah tema", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.click('button[aria-label="Ganti tema terang/gelap"]');
    await p.waitForTimeout(500);
    const isDark = await p.evaluate(() => document.documentElement.classList.contains("dark"));
    if (!isDark) throw new Error("class dark tidak aktif");
    await p.click('button[aria-label="Ganti tema terang/gelap"]');
  });

  await test("Chatbot: buka & quick reply dibalas", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.click('button[aria-label="Buka chatbot"]');
    await p.waitForSelector('text=SUKA', { timeout: 8000 });
    await p.click('button:has-text("Jam pelayanan desa?")');
    await p.waitForTimeout(1200);
    const hasReply = await p.locator("text=Pelayanan kantor desa").count();
    if (!hasReply) throw new Error("bot tidak membalas");
  });

  await test("Lapak publik: pesan produk → pesanan diterima", async () => {
    await p.goto(BASE + "/lapak", { waitUntil: "networkidle" });
    await p.locator('button:has-text("Pesan")').first().click();
    await p.waitForSelector('text=Pesan:', { timeout: 8000 });
    await p.fill('input[placeholder="Nama pemesan"]', "E2E Pembeli");
    await p.fill('input[placeholder="Nomor WhatsApp"]', "081200000999");
    await p.fill('input[placeholder="Jumlah"]', "2");
    await p.click('button:has-text("Kirim Pesanan")');
    await p.waitForSelector("text=Pesanan diterima", { timeout: 10000 });
  });

  await c.close();
}

// ============ WARGA ============
{
  const { c, p } = await ctx();
  console.log("== Layanan Mandiri warga (login & navigasi) ==");
  await test("Login warga & dashboard tampil", async () => {
    await p.goto(BASE + "/warga/login", { waitUntil: "networkidle" });
    await p.fill('input[placeholder="16 digit NIK"]', "3520011203900001");
    await p.fill('input[placeholder="••••••"]', "123456");
    await Promise.all([p.waitForLoadState("networkidle"), p.click('button:has-text("Masuk")')]);
    await p.waitForURL("**/warga", { timeout: 15000 });
    await p.waitForSelector("text=Ajukan Surat", { timeout: 10000 });
  });
  await test("Navigasi warga: Ajukan Surat", async () => {
    await p.click('a:has-text("Ajukan Surat")');
    await p.waitForURL("**/warga/surat", { timeout: 15000 });
    await p.waitForSelector("text=Pilih layanan", { timeout: 10000 });
  });
  await c.close();
}

// ============ ADMIN ============
{
  const { c, p } = await ctx();
  console.log("== Dashboard admin (login & buka semua menu) ==");
  await test("Login admin", async () => {
    await p.goto(BASE + "/admin", { waitUntil: "networkidle" });
    await p.fill('input[placeholder="Masukkan username"]', "admin");
    await p.fill('input[placeholder="Masukkan password"]', process.env.ADMIN_PASSWORD || "admin123");
    await Promise.all([p.waitForLoadState("networkidle"), p.click('button:has-text("Masuk Dashboard")')]);
    await p.waitForSelector("text=Ringkasan", { timeout: 15000 });
  });

  const menus = ["Pengajuan Surat", "Surat Masuk/Keluar", "Akun Warga", "Pesan", "Bantuan", "Survei Kepuasan", "Pengaduan Warga", "Buku Tamu", "Broadcast SMS/WA", "Berita", "Pengumuman", "Agenda", "Galeri", "Moderasi Komentar", "Arsip Dokumen", "Analisis/Survei", "Statistik Pengunjung", "Data Penduduk", "Kartu Keluarga", "Peristiwa Kependudukan", "DPT (Pemilih)", "Kelompok Masyarakat", "Data Suplemen", "Klasifikasi Data", "Inventaris Aset", "Pertanahan", "Wilayah (Dusun/RT/RW)", "Status Desa (IDM/SDGs)", "Stunting & Posyandu", "DTKS", "APBDes & Proyek", "BUMDes & Produk", "Pesanan Lapak", "Program Bantuan", "Jabatan & Pengurus", "Kehadiran Perangkat", "Anjungan & Gawai", "Pemilihan Desa", "Identitas Desa", "Pengguna & Peran", "Audit Log", "Backup & Restore"];

  for (const m of menus) {
    await test("Menu admin: " + m, async () => {
      const btn = p.locator(`aside button:has-text("${m}")`).first();
      await btn.waitFor({ timeout: 8000 });
      await btn.click();
      await p.waitForTimeout(250);
      // pastikan ada heading konten (h1) yang berubah — minimal halaman tidak blank
      const h1 = await p.locator("main h1, div h1").first().textContent({ timeout: 8000 });
      if (!h1 || h1.trim().length === 0) throw new Error("konten kosong");
    });
  }
  await c.close();
}

await browser.close();
console.log(`\n=== E2E HASIL: PASS=${pass} FAIL=${fail} ===`);
if (fail) { console.log("GAGAL:"); fails.forEach((f) => console.log("  - " + f)); process.exit(1); }
