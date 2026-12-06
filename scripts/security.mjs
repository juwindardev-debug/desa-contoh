// Uji keamanan live: auth, otorisasi/IDOR, injeksi, kebocoran data, header.
const BASE = process.env.BASE || "http://localhost:3000";
let P = 0, F = 0; const fails = [];
function ck(n, c, extra = "") { if (c) { P++; console.log("  [PASS] " + n); } else { F++; fails.push(n + (extra ? " — " + extra : "")); console.log("  [FAIL] " + n + (extra ? " — " + extra : "")); } }
function jar() { const j = {}; return { h() { return Object.entries(j).map(([k, v]) => `${k}=${v}`).join("; "); }, absorb(r) { const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : (r.headers.get("set-cookie") ? [r.headers.get("set-cookie")] : []); for (const c of sc) { const [p] = c.split(";"); const i = p.indexOf("="); j[p.slice(0, i)] = p.slice(i + 1); } }, clear() { for (const k of Object.keys(j)) delete j[k]; } }; }
async function req(J, m, p, b, headers = {}) {
  const h = { ...headers }; if (b !== undefined) h["Content-Type"] = "application/json"; if (J) { const x = J.h(); if (x) h["Cookie"] = x; }
  const r = await fetch(BASE + p, { method: m, headers: h, body: b !== undefined ? JSON.stringify(b) : undefined, redirect: "manual" });
  if (J) J.absorb(r);
  const ct = r.headers.get("content-type") || ""; let j = null, t = "";
  if (ct.includes("json")) j = await r.json().catch(() => null); else t = await r.text().catch(() => "");
  return { status: r.status, json: j, text: t, headers: r.headers };
}

const admin = jar(), wargaA = jar(), wargaB = jar(), anon = jar();

(async () => {
  console.log("== 1. Auth wajib: endpoint admin tanpa login => 401 ==");
  for (const p of ["/api/pengajuan", "/api/admin/penduduk", "/api/admin/warga", "/api/admin/users", "/api/admin/audit", "/api/admin/backup", "/api/admin/setting", "/api/admin/apbdes"]) {
    const r = await req(null, "GET", p);
    ck("GET " + p + " tanpa auth => 401", r.status === 401, "dapat " + r.status);
  }
  console.log("== 2. Auth wajib: endpoint warga tanpa login => 401 ==");
  for (const p of ["/api/warga/me", "/api/warga/dashboard", "/api/warga/surat", "/api/warga/dokumen", "/api/warga/pesan", "/api/warga/bantuan"]) {
    const r = await req(null, "GET", p);
    ck("GET " + p + " tanpa auth => 401", r.status === 401, "dapat " + r.status);
  }
  console.log("== 3. Mutasi admin tanpa auth => 401 ==");
  ck("POST /api/admin/penduduk tanpa auth", (await req(null, "POST", "/api/admin/penduduk", { nik: "1", nama: "x" })).status === 401);
  ck("PATCH status pengajuan tanpa auth", (await req(null, "PATCH", "/api/pengajuan/SKM-2026-0001/status", { status: "diperiksa" })).status === 401);
  ck("DELETE resource tanpa auth", (await req(null, "DELETE", "/api/admin/resource/wilayah/1")).status === 401);

  console.log("== 4. Token palsu / rusak => 401 ==");
  ck("Cookie sesi ngawur => 401", (await req(null, "GET", "/api/pengajuan", undefined, { Cookie: "skm_session=garbage.token.xxx" })).status === 401);
  ck("Cookie warga ngawur => 401", (await req(null, "GET", "/api/warga/dashboard", undefined, { Cookie: "skm_warga=aaa.bbb.ccc" })).status === 401);

  console.log("== 5. Pemisahan peran (role) ==");
  // login warga terverifikasi
  const NIK_A = "3520011203900001";
  let r = await req(wargaA, "POST", "/api/warga/login", { nik: NIK_A, pin: "123456" });
  ck("Warga A login", r.status === 200);
  ck("Warga A akses endpoint admin => 401", (await req(wargaA, "GET", "/api/admin/penduduk")).status === 401);
  ck("Warga A akses /api/pengajuan (admin) => 401", (await req(wargaA, "GET", "/api/pengajuan")).status === 401);
  // login admin
  r = await req(admin, "POST", "/api/auth/login", { username: process.env.ADMIN_USERNAME || "admin", password: process.env.ADMIN_PASSWORD || "admin123" });
  ck("Admin login", r.status === 200);
  ck("Admin akses endpoint warga => 401", (await req(admin, "GET", "/api/warga/dashboard")).status === 401);

  console.log("== 6. IDOR: warga tidak bisa lihat data warga lain ==");
  // warga A upload dokumen
  const b64 = Buffer.from("DOK-A").toString("base64");
  await req(wargaA, "POST", "/api/warga/dokumen", { name: "a.png", type: "image/png", data: b64 });
  const docsA = (await req(wargaA, "GET", "/api/warga/dokumen")).json.data;
  const docIdA = docsA[0]?.id;
  ck("Warga A punya dokumen", !!docIdA);
  // daftar & verifikasi warga B (NIK baru) agar bisa login
  const NIK_B = "352001999999" + String(Date.now()).slice(-4);
  await req(null, "POST", "/api/warga/register", { nik: NIK_B, nama: "Warga B", alamat: "Dusun B", wa: "081200000222", pin: "123456" });
  await req(admin, "POST", "/api/admin/warga/verify", { nik: NIK_B });
  await req(wargaB, "POST", "/api/warga/login", { nik: NIK_B, pin: "123456" });
  const idor = await req(wargaB, "GET", "/api/warga/dokumen/" + docIdA);
  ck("Warga B unduh dokumen milik A => ditolak (404)", idor.status === 404, "dapat " + idor.status);
  const idorDel = await req(wargaB, "DELETE", "/api/warga/dokumen/" + docIdA);
  // delete scoped by nik; tetap 200 tapi tidak menghapus; pastikan dokumen A masih ada
  const docsAAfter = (await req(wargaA, "GET", "/api/warga/dokumen")).json.data;
  ck("Dokumen A tetap ada setelah B coba hapus", docsAAfter.some((d) => d.id === docIdA));

  console.log("== 7. Injeksi SQL (parameterized) ==");
  const inj = await req(null, "POST", "/api/warga/login", { nik: "' OR '1'='1", pin: "x' OR '1'='1" });
  ck("Login warga dgn payload SQLi => ditolak (bukan 200)", inj.status !== 200);
  const injAdmin = await req(null, "POST", "/api/auth/login", { username: "admin' OR '1'='1' --", password: "x" });
  ck("Login admin dgn payload SQLi => 401", injAdmin.status === 401);
  // kirim tamu dgn payload; harus tersimpan sebagai literal, tidak error 500
  const injData = await req(null, "POST", "/api/tamu", { nama: "Robert'); DROP TABLE tamu;--", keperluan: "x" });
  ck("Input tamu payload SQLi tidak 500 (aman)", injData.status === 201 || injData.status === 200);

  console.log("== 8. XSS: input berisi <script> disimpan sebagai teks (tidak ada sink) ==");
  const xss = await req(null, "POST", "/api/pengaduan", { nama: "XSS", wa: "081200000333", topik: "Lainnya", pesan: "<script>alert(1)</script>" });
  ck("Pengaduan XSS diterima 201", xss.status === 201);
  const xssList = (await req(admin, "GET", "/api/admin/pengaduan")).json.data;
  const row = xssList.find((x) => x.nama === "XSS");
  ck("Payload XSS tersimpan sbg string literal (di-escape saat render)", !!row && row.pesan.includes("<script>"));

  console.log("== 9. Tidak ada kebocoran hash password ==");
  const users = (await req(admin, "GET", "/api/admin/users")).json.data;
  ck("List users tanpa password_hash", users.every((u) => !("password_hash" in u)));
  const meAdmin = await req(admin, "GET", "/api/auth/me");
  ck("/api/auth/me tanpa hash", meAdmin.json && !("password_hash" in (meAdmin.json.warga || meAdmin.json)));

  console.log("== 10. Security headers ==");
  const home = await req(null, "GET", "/");
  const hs = home.headers;
  ck("X-Frame-Options ada", !!hs.get("x-frame-options"));
  ck("X-Content-Type-Options: nosniff", (hs.get("x-content-type-options") || "").includes("nosniff"));
  ck("Content-Security-Policy ada", !!hs.get("content-security-policy"));
  ck("Referrer-Policy ada", !!hs.get("referrer-policy"));
  ck("Tidak membocorkan X-Powered-By", !hs.get("x-powered-by"));

  console.log("== 11. Upload kebesaran ditolak (413) ==");
  const big = Buffer.alloc(1700000).toString("base64");
  const up = await req(wargaA, "POST", "/api/warga/dokumen", { name: "big.png", type: "image/png", data: big });
  ck("Upload >1.5MB => 413", up.status === 413, "dapat " + up.status);

  console.log("== 12. Rate limit login (brute force) ==");
  let got429 = false;
  for (let i = 0; i < 12; i++) {
    const rr = await req(anon, "POST", "/api/auth/login", { username: process.env.ADMIN_USERNAME || "admin", password: "salah" + i });
    if (rr.status === 429) { got429 = true; break; }
  }
  ck("Brute force login dibatasi (429)", got429);

  console.log("\n=== SECURITY: PASS=" + P + " FAIL=" + F + " ===");
  if (F) { console.log("TEMUAN:"); fails.forEach((x) => console.log("  - " + x)); process.exit(1); }
})();
