// Audit LIVE (browser nyata) — ambil teks aktual setelah JS jalan.
import { chromium } from "playwright";
const BASE = process.env.BASE || "https://desa-contoh-rose.vercel.app";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

async function go(path) {
  await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
}

console.log("=== BERANDA ===");
await go("/");
// hero stats: ambil angka besar
const statTexts = await page.$$eval("section#beranda .text-2xl, section#beranda .text-3xl", els => els.map(e => e.textContent.trim()).filter(Boolean));
console.log("Hero stats angka:", JSON.stringify(statTexts));
// cari teks 'UMKM aktif' context
const umkmLabel = await page.locator("text=UMKM aktif").first().textContent().catch(() => "(tidak ada)");
console.log("Label UMKM:", umkmLabel);
const bodyText = await page.locator("body").innerText();
console.log("Ada 'Data simulasi'?:", bodyText.includes("Data simulasi"));
console.log("Ada 'Data langsung'?:", bodyText.includes("Data langsung"));
console.log("Ada 'Sensor IoT terpasang'?:", bodyText.includes("Sensor IoT terpasang"));
console.log("Ada '0000-000000'?:", bodyText.includes("0000-000000"));
// hitung kemunculan nomor placeholder di body
console.log("Jumlah '0000-000000':", (bodyText.match(/0000-000000/g) || []).length);

console.log("\n=== /lapak ===");
await go("/lapak");
await page.waitForTimeout(2500);
const lapakText = await page.locator("body").innerText();
const productCards = await page.locator('a[href^="/lapak/"]').count();
const pesanButtons = await page.locator('button:has-text("Pesan")').count();
console.log("'Belum ada produk'?:", lapakText.includes("Belum ada produk"));
console.log("Jumlah kartu produk (link /lapak/id):", productCards);
console.log("Jumlah tombol Pesan:", pesanButtons);
const lapakNames = await page.$$eval('a[href^="/lapak/"]', els => els.map(e => e.textContent.trim()).slice(0,8));
console.log("Nama produk:", JSON.stringify(lapakNames));

console.log("\n=== /dashboard ===");
await go("/dashboard");
const dashText = await page.locator("body").innerText();
console.log("Ada 'Data simulasi'?:", dashText.includes("Data simulasi"));
console.log("Ada 'Data langsung'?:", dashText.includes("Data langsung"));
console.log("Ada 'diperbarui otomatis'?:", dashText.includes("diperbarui otomatis"));
console.log("Ada 'Sensor IoT terpasang'?:", dashText.includes("Sensor IoT terpasang"));

console.log("\n=== /transparansi ===");
await go("/transparansi");
const trText = await page.locator("body").innerText();
console.log("Ada 'real-time'?:", trText.includes("real-time"));
console.log("Ada 'triwulan'?:", trText.includes("triwulan"));

console.log("\n=== KONTAK (/kontak) ===");
await go("/kontak");
const kText = await page.locator("body").innerText();
console.log("Ada '0000-000000'?:", kText.includes("0000-000000"));

console.log("\n=== CONSOLE ERRORS ===");
console.log(errors.length ? errors.slice(0, 15) : "(tidak ada)");

await browser.close();
