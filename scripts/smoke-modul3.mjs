const BASE=process.env.BASE||"http://localhost:3000";
function jar(){const j={};return{header(){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ")},absorb(r){const sc=r.headers.getSetCookie?r.headers.getSetCookie():(r.headers.get("set-cookie")?[r.headers.get("set-cookie")]:[]);for(const c of sc){const[p]=c.split(";");const i=p.indexOf("=");j[p.slice(0,i)]=p.slice(i+1);}}};}
async function req(J,m,p,b){const h={};if(b!==undefined)h["Content-Type"]="application/json";if(J){const x=J.header();if(x)h["Cookie"]=x;}const r=await fetch(BASE+p,{method:m,headers:h,body:b!==undefined?JSON.stringify(b):undefined,redirect:"manual"});if(J)J.absorb(r);const ct=r.headers.get("content-type")||"";let j=null,t="";if(ct.includes("json"))j=await r.json().catch(()=>null);else t=await r.text().catch(()=>"");return{status:r.status,json:j,text:t,headers:r.headers};}
let P=0,F=0;function ck(n,c){if(c){P++;console.log("  [PASS] "+n)}else{F++;console.log("  [FAIL] "+n)}}
(async()=>{
const A=jar();
await req(A,"POST","/api/auth/login",{username: process.env.ADMIN_USERNAME || "admin",password: process.env.ADMIN_PASSWORD || "admin123"});
console.log("== APBDes & Proyek ==");
let r=await req(A,"GET","/api/admin/apbdes"); ck("list apbdes ("+r.json.data.length+")",r.status===200&&r.json.data.length>=6);
r=await req(A,"POST","/api/admin/apbdes",{jenis:"belanja",nama:"Uji Belanja",anggaran:1000000,realisasi:500000}); ck("tambah apbdes",r.status===201);
let al=(await req(A,"GET","/api/admin/apbdes")).json.data; let ai=al.find(x=>x.nama==="Uji Belanja");
if(ai){r=await req(A,"PATCH","/api/admin/apbdes/"+ai.id,{realisasi:900000}); ck("edit apbdes",r.status===200); r=await req(A,"DELETE","/api/admin/apbdes/"+ai.id); ck("hapus apbdes",r.status===200);}
r=await req(A,"GET","/api/admin/proyek"); ck("list proyek",r.status===200&&r.json.data.length>=1);
r=await req(A,"POST","/api/admin/proyek",{nama:"Proyek Uji",pagu:5000000,progres:10}); ck("tambah proyek",r.status===201);
let pl=(await req(A,"GET","/api/admin/proyek")).json.data; let pj=pl.find(x=>x.nama==="Proyek Uji");
if(pj){r=await req(A,"PATCH","/api/admin/proyek/"+pj.id,{progres:100,status:"Selesai"}); ck("update progres proyek",r.status===200); r=await req(A,"DELETE","/api/admin/proyek/"+pj.id); ck("hapus proyek",r.status===200);}
r=await req(null,"GET","/api/apbdes"); ck("apbdes publik",r.status===200&&r.json.items.length>=6);

console.log("== Resource generik (10 modul) ==");
const res=[[ "keluarga","no_kk","kepala"],["peristiwa","nik","nama"],["pertanahan","no_persil","pemilik"],["stunting","nama_anak","nik"],["dtks","nik","nama"],["pemilihan","nama","tahun"],["kehadiran","nama","status"],["gawai","nama","jenis"],["arsip","judul","kategori"],["analisis","judul","status"]];
for(const [rt,k1,k2] of res){
  let g=await req(A,"GET","/api/admin/resource/"+rt); ck("list "+rt+" ("+g.json.data.length+")",g.status===200&&g.json.data.length>=1);
  let body={}; body[k1]=rt+"-uji"; body[k2]="x";
  let c=await req(A,"POST","/api/admin/resource/"+rt,body); ck("create "+rt,c.status===201);
  let l=(await req(A,"GET","/api/admin/resource/"+rt)).json.data; let row=l[0];
  if(row){ let d=await req(A,"DELETE","/api/admin/resource/"+rt+"/"+row.id); ck("delete "+rt,d.status===200); }
}
console.log("== Audit log ==");
r=await req(A,"GET","/api/admin/audit"); ck("audit log ("+r.json.data.length+")",r.status===200&&r.json.data.length>=1);

console.log("== Verifikasi QR surat ==");
r=await req(A,"GET","/api/pengajuan"); const t0=r.json.data[0];
r=await req(null,"GET","/verifikasi/"+t0.id); ck("halaman verifikasi surat valid 200",r.status===200);
r=await req(null,"GET","/verifikasi/SKM-0000-0000"); ck("verifikasi surat palsu 200 (not found view)",r.status===200);

console.log("\n=== MODUL P0-P3: PASS="+P+" FAIL="+F+" ===");
})();
