const BASE=process.env.BASE||"http://localhost:3000";
function jar(){const j={};return{header(){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ")},absorb(r){const sc=r.headers.getSetCookie?r.headers.getSetCookie():(r.headers.get("set-cookie")?[r.headers.get("set-cookie")]:[]);for(const c of sc){const[p]=c.split(";");const i=p.indexOf("=");j[p.slice(0,i)]=p.slice(i+1);}}};}
async function req(J,m,p,b){const h={};if(b!==undefined)h["Content-Type"]="application/json";if(J){const x=J.header();if(x)h["Cookie"]=x;}const r=await fetch(BASE+p,{method:m,headers:h,body:b!==undefined?JSON.stringify(b):undefined,redirect:"manual"});if(J)J.absorb(r);const ct=r.headers.get("content-type")||"";let j=null,t="";if(ct.includes("json"))j=await r.json().catch(()=>null);else t=await r.text().catch(()=>"");return{status:r.status,json:j,text:t};}
let P=0,F=0;function ck(n,c){if(c){P++;console.log("  [PASS] "+n)}else{F++;console.log("  [FAIL] "+n)}}
(async()=>{
const A=jar();
await req(A,"POST","/api/auth/login",{username: process.env.ADMIN_USERNAME || "admin",password: process.env.ADMIN_PASSWORD || "admin123"});
console.log("== Modul baru ==");
let r=await req(A,"GET","/api/admin/tamu"); ck("list tamu",r.status===200);
r=await req(A,"POST","/api/admin/tamu",{nama:"Tamu Uji",instansi:"Dinas",keperluan:"Koordinasi",wa:"081200000001"}); ck("tambah tamu 201",r.status===201);
r=await req(null,"POST","/api/tamu",{nama:"Tamu Publik",keperluan:"Konsultasi"}); ck("tamu publik 201",r.status===201);
r=await req(A,"GET","/api/admin/tamu"); ck("tamu muncul ("+r.json.data.length+")",r.json.data.length>=2);
const tid=r.json.data[0].id; r=await req(A,"DELETE","/api/admin/tamu/"+tid); ck("hapus tamu",r.status===200);
r=await req(A,"GET","/api/admin/surat-dinas?jenis=masuk"); ck("list surat masuk",r.status===200&&r.json.data.length>=1);
r=await req(A,"POST","/api/admin/surat-dinas",{jenis:"keluar",no_surat:"99/DS/2026",perihal:"Uji Keluar",asal_tujuan:"Camat"}); ck("tambah surat keluar 201",r.status===201);
r=await req(A,"GET","/api/admin/kelompok"); ck("list kelompok ("+r.json.data.length+")",r.status===200&&r.json.data.length>=5);
r=await req(A,"POST","/api/admin/kelompok",{nama:"Kelompok Uji",jenis:"Tani",ketua:"Pak Uji",jumlah_anggota:10}); ck("tambah kelompok 201",r.status===201);
r=await req(A,"GET","/api/admin/status-desa"); ck("status desa idm="+r.json.data.idm_status,r.status===200&&r.json.data.idm_status);
r=await req(A,"POST","/api/admin/status-desa",{idm_status:"Mandiri"}); ck("simpan status desa",r.status===200);
r=await req(A,"GET","/api/admin/komentar"); ck("list komentar ("+r.json.data.length+")",r.status===200&&r.json.data.length>=2);
r=await req(null,"POST","/api/komentar",{nama:"Pengunjung",isi:"Komentar uji publik",artikel:"Berita Uji"}); ck("komentar publik 201",r.status===201);
r=await req(A,"GET","/api/admin/komentar"); const kbaru=r.json.data.find(x=>x.nama==="Pengunjung");
if(kbaru){r=await req(A,"PATCH","/api/admin/komentar/"+kbaru.id,{disetujui:true}); ck("setujui komentar",r.status===200); r=await req(A,"DELETE","/api/admin/komentar/"+kbaru.id); ck("hapus komentar",r.status===200);}
console.log("\n=== MODUL BARU: PASS="+P+" FAIL="+F+" ===");
})();
