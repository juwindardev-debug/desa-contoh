const BASE=process.env.BASE;
function jar(){const j={};return{h(){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ")},absorb(r){const sc=r.headers.getSetCookie?r.headers.getSetCookie():(r.headers.get("set-cookie")?[r.headers.get("set-cookie")]:[]);for(const c of sc){const[p]=c.split(";");const i=p.indexOf("=");j[p.slice(0,i)]=p.slice(i+1);}}};}
async function req(J,m,p,b){const h={};if(b!==undefined)h["Content-Type"]="application/json";if(J){const x=J.h();if(x)h["Cookie"]=x;}const r=await fetch(BASE+p,{method:m,headers:h,body:b!==undefined?JSON.stringify(b):undefined,redirect:"manual"});if(J)J.absorb(r);const ct=r.headers.get("content-type")||"";let j=null,t="";if(ct.includes("json"))j=await r.json().catch(()=>null);else t=await r.text().catch(()=>"");return{status:r.status,json:j,text:t,buf:ct.includes("octet")||ct.includes("image")?Buffer.from(await r.arrayBuffer?[]:[]):null,r};}
(async()=>{
let P=0,F=0;const ck=(n,c)=>{if(c){P++;console.log("  [PASS] "+n)}else{F++;console.log("  [FAIL] "+n)}};
const A=jar(); await req(A,"POST","/api/auth/login",{username: process.env.ADMIN_USERNAME || "admin",password: process.env.ADMIN_PASSWORD || "admin123"});
const W=jar();
// login warga terverifikasi
let r=await req(W,"POST","/api/warga/login",{nik:"3520011203900001",pin:"123456"}); ck("warga login",r.status===200);
// upload dokumen dgn konten unik
const payload=Buffer.from("ISI-DOKUMEN-STORAGE-12345").toString("base64");
r=await req(W,"POST","/api/warga/dokumen",{name:"uji.txt",type:"text/plain",data:payload}); ck("upload dokumen 201",r.status===201);
let list=(await req(W,"GET","/api/warga/dokumen")).json.data; const doc=list.find(d=>d.nama==="uji.txt"); ck("dokumen tercatat",!!doc);
// unduh & bandingkan byte
const dl=await fetch(BASE+"/api/warga/dokumen/"+doc.id,{headers:{Cookie:W.h()}});
const body=Buffer.from(await dl.arrayBuffer()).toString("utf8");
ck("unduh byte-exact ("+body+")", dl.status===200 && body==="ISI-DOKUMEN-STORAGE-12345");
// upload lewat pengajuan surat (file) & unduh dokumen pengajuan
r=await req(W,"POST","/api/warga/surat",{jenis:"Surat Keterangan Usaha (SKU)",keperluan:"uji storage",files:[{name:"ktp.txt",type:"text/plain",data:payload}]});
ck("ajukan surat + file 201",r.status===201); const ticket=r.json.data.id;
const d2=await fetch(BASE+"/api/pengajuan/"+ticket+"/dokumen/0");
const b2=Buffer.from(await d2.arrayBuffer()).toString("utf8");
ck("unduh dokumen pengajuan byte-exact", d2.status===200 && b2==="ISI-DOKUMEN-STORAGE-12345");
console.log("\n=== STORAGE: PASS="+P+" FAIL="+F+" ===");
})();
