const BASE=process.env.BASE||"http://localhost:3000";
let P=0,F=0;function ck(n,c){if(c){P++;console.log("  [PASS] "+n)}else{F++;console.log("  [FAIL] "+n)}}
async function GET(p){const r=await fetch(BASE+p,{redirect:"manual"});const ct=r.headers.get("content-type")||"";return{status:r.status,ct};}
(async()=>{
console.log("== API konten publik ==");
let r=await fetch(BASE+"/api/konten?tipe=berita").then(x=>x.json()); ck("berita ("+r.data.length+")",r.data.length>=1); const bid=r.data[0].id;
r=await fetch(BASE+"/api/konten?tipe=pengumuman").then(x=>x.json()); ck("pengumuman ("+r.data.length+")",r.data.length>=1); const pid=r.data[0].id;
r=await fetch(BASE+"/api/konten?tipe=agenda").then(x=>x.json()); ck("agenda ("+r.data.length+")",r.data.length>=1); const aid=r.data[0].id;
r=await fetch(BASE+"/api/konten/"+bid).then(x=>x.json()); ck("detail berita by id",!!r.data?.judul);
console.log("== Halaman detail (bisa diklik) ==");
ck("detail berita /berita/"+bid, (await GET("/berita/"+bid)).status===200);
ck("detail pengumuman /pengumuman/"+pid, (await GET("/pengumuman/"+pid)).status===200);
ck("detail agenda /agenda/"+aid, (await GET("/agenda/"+aid)).status===200);
ck("detail berita id invalid tetap 200 (not found view)", (await GET("/berita/999999")).status===200);
console.log("== Halaman daftar ==");
for(const p of ["/","/berita","/pengumuman","/agenda","/potensi/wisata","/transparansi","/layanan","/lapak"]){ const g=await GET(p); ck("halaman "+p, g.status===200); }
console.log("== Unduhan ==");
let d=await GET("/api/laporan/pdf?periode=akhir"); ck("laporan PDF", d.status===200 && d.ct.includes("pdf"));
d=await GET("/api/produk-hukum/pdf?no=01&nama=Uji&jenis=Perdes&tahun=2026"); ck("produk hukum PDF", d.status===200 && d.ct.includes("pdf"));
d=await GET("/api/pengajuan/SKM-2026-0001/pdf"); ck("surat PDF", d.status===200 && d.ct.includes("pdf"));
d=await GET("/lapak"); ck("lapak publik 200", d.status===200);
console.log("\n=== AUDIT LINK: PASS="+P+" FAIL="+F+" ===");
})();
