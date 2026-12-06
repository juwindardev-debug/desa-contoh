const BASE=process.env.BASE||"http://localhost:3000";
function jar(){const j={};return{header(){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ")},absorb(r){const sc=r.headers.getSetCookie?r.headers.getSetCookie():(r.headers.get("set-cookie")?[r.headers.get("set-cookie")]:[]);for(const c of sc){const[p]=c.split(";");const i=p.indexOf("=");j[p.slice(0,i)]=p.slice(i+1);}}};}
async function req(J,m,p,b){const h={};if(b!==undefined)h["Content-Type"]="application/json";if(J){const x=J.header();if(x)h["Cookie"]=x;}const r=await fetch(BASE+p,{method:m,headers:h,body:b!==undefined?JSON.stringify(b):undefined,redirect:"manual"});if(J)J.absorb(r);const ct=r.headers.get("content-type")||"";let j=null,t="";if(ct.includes("json"))j=await r.json().catch(()=>null);else t=await r.text().catch(()=>"");return{status:r.status,json:j,text:t};}
let P=0,F=0;function ck(n,c){if(c){P++;console.log("  [PASS] "+n)}else{F++;console.log("  [FAIL] "+n)}}
(async()=>{
const A=jar(); await req(A,"POST","/api/auth/login",{username: process.env.ADMIN_USERNAME || "admin",password: process.env.ADMIN_PASSWORD || "admin123"});
console.log("== Resource sisa ==");
for(const rt of ["wilayah","jabatan","pengurus","dpt","suplemen","klasifikasi"]){
  let g=await req(A,"GET","/api/admin/resource/"+rt); ck("list "+rt+" ("+(g.json?.data?.length)+")",g.status===200&&g.json.data.length>=1);
  let c=await req(A,"POST","/api/admin/resource/"+rt,{nama:rt+" uji",level:"1",jabatan:"x",nip:"1",periode:"x",tps:"TPS 1",status:"Tetap",kode:"X",deskripsi:"x"}); ck("create "+rt,c.status===201);
  let l=(await req(A,"GET","/api/admin/resource/"+rt)).json.data; let row=l[0]; if(row){let d=await req(A,"DELETE","/api/admin/resource/"+rt+"/"+row.id); ck("delete "+rt,d.status===200);}
}
console.log("== Lapak publik & pesanan ==");
let r=await req(null,"GET","/api/lapak"); ck("lapak publik ("+r.json.data.length+")",r.status===200&&r.json.data.length>=1);
const prod=r.json.data[0];
r=await req(null,"POST","/api/lapak/pesan",{produk_id:prod.id,pemesan:"Pembeli Uji",wa:"081200000123",jumlah:2}); ck("buat pesanan publik 201 kode="+r.json?.kode,r.status===201&&r.json.kode);
r=await req(A,"GET","/api/admin/pesanan"); ck("admin list pesanan ("+r.json.data.length+")",r.status===200&&r.json.data.length>=1);
const ord=r.json.data[0]; r=await req(A,"PATCH","/api/admin/pesanan/"+ord.id,{status:"selesai"}); ck("update status pesanan",r.status===200);
console.log("== Broadcast ==");
r=await req(A,"GET","/api/admin/broadcast"); ck("list broadcast",r.status===200);
r=await req(A,"POST","/api/admin/broadcast",{judul:"Uji Broadcast",pesan:"Halo warga",channel:"inbox",target:"semua"}); ck("kirim broadcast terkirim="+r.json?.terkirim,r.status===201&&r.json.terkirim>=1);
console.log("== Statistik pengunjung ==");
r=await req(A,"GET","/api/admin/pengunjung"); ck("pengunjung total="+r.json?.total,r.status===200&&r.json.total>=1);
console.log("== Halaman Lapak publik ==");
r=await req(null,"GET","/lapak"); ck("halaman /lapak 200",r.status===200);
console.log("\n=== MODUL SISA: PASS="+P+" FAIL="+F+" ===");
})();
