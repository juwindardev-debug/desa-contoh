"use client";

import { useEffect, useState, useCallback } from "react";
import { Users, Plus, Trash2, Loader2, Newspaper, Megaphone, CalendarDays, Images, MessageSquareWarning, Save, CheckCircle2, Clock, XCircle, Search, Package, Boxes, Gift, ShieldCheck, DatabaseBackup, Upload, Download, Pencil, ShoppingCart, Radio, BarChart3, Eye } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";

async function api(url: string, opts?: RequestInit) {
  const res = await fetch(url, { cache: "no-store", ...opts });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal");
  return j;
}
function Head({ title, desc, children }: { title: string; desc: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold">{title}</h1><p className="text-sm text-[rgb(var(--muted))]">{desc}</p></div>
      {children}
    </div>
  );
}
const inputCls = "w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400";

/* ---------------- Penduduk ---------------- */
export function PendudukView() {
  const [list, setList] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ nik: "", nama: "", jk: "L", alamat: "", usia: "", pekerjaan: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/penduduk").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    try { await api("/api/admin/penduduk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nik: "", nama: "", jk: "L", alamat: "", usia: "", pekerjaan: "" }); setMsg("Penduduk ditambahkan."); load(); } catch (e: any) { setMsg(e.message); }
  };
  const del = async (id: number) => { if (!confirm("Hapus data penduduk ini?")) return; await api(`/api/admin/penduduk/${id}`, { method: "DELETE" }); load(); };
  const filtered = list.filter((p) => !q || p.nama.toLowerCase().includes(q.toLowerCase()) || p.nik.includes(q));
  const laki = list.filter((p) => p.jk === "L").length;
  return (
    <div>
      <Head title="Data Penduduk" desc="Kelola data kependudukan desa." />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="card-surface p-4"><p className="text-2xl font-extrabold">{list.length}</p><p className="text-xs text-[rgb(var(--muted))]">Total penduduk</p></div>
        <div className="card-surface p-4"><p className="text-2xl font-extrabold text-blue-600">{laki}</p><p className="text-xs text-[rgb(var(--muted))]">Laki-laki</p></div>
        <div className="card-surface p-4"><p className="text-2xl font-extrabold text-pink-600">{list.length - laki}</p><p className="text-xs text-[rgb(var(--muted))]">Perempuan</p></div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Penduduk</h3>
          <input required value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, "").slice(0, 16) })} placeholder="NIK (16 digit)" className={inputCls} />
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama lengkap" className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.jk} onChange={(e) => setForm({ ...form, jk: e.target.value })} className={inputCls}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
            <input value={form.usia} onChange={(e) => setForm({ ...form, usia: e.target.value.replace(/\D/g, "") })} placeholder="Usia" className={inputCls} />
          </div>
          <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} placeholder="Alamat" className={inputCls} />
          <input value={form.pekerjaan} onChange={(e) => setForm({ ...form, pekerjaan: e.target.value })} placeholder="Pekerjaan" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <div className="border-b border-[rgb(var(--border))] p-3">
            <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--muted))]" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama / NIK" className="w-full rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--bg))] py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-400" /></div>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[rgb(var(--card))]"><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Nama</th><th className="px-4 py-2.5">NIK</th><th className="px-4 py-2.5">L/P</th><th className="px-4 py-2.5"></th></tr></thead>
              <tbody className="divide-y divide-[rgb(var(--border))]">
                {filtered.map((p) => (
                  <tr key={p.id}><td className="px-4 py-2.5"><p className="font-semibold">{p.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">{p.alamat}</p></td><td className="px-4 py-2.5 text-xs text-[rgb(var(--muted))]">{p.nik}</td><td className="px-4 py-2.5 text-xs">{p.jk}</td><td className="px-4 py-2.5 text-right"><button onClick={() => del(p.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></td></tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Tidak ada data.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Konten (berita/pengumuman/agenda/galeri) ---------------- */
const KONTEN_META: Record<string, { title: string; desc: string; icon: any; fields: string[] }> = {
  berita: { title: "Berita Desa", desc: "Kelola berita & artikel desa.", icon: Newspaper, fields: ["judul", "kategori", "ringkas", "isi", "gambar", "tanggal"] },
  pengumuman: { title: "Pengumuman", desc: "Kelola pengumuman resmi.", icon: Megaphone, fields: ["judul", "kategori", "ringkas", "isi", "tanggal"] },
  agenda: { title: "Agenda Kegiatan", desc: "Kelola agenda & acara desa.", icon: CalendarDays, fields: ["judul", "kategori", "tanggal", "lokasi", "waktu"] },
  galeri: { title: "Galeri", desc: "Kelola foto galeri desa.", icon: Images, fields: ["judul", "kategori", "gambar", "tanggal"] }
};
export function KontenView({ tipe }: { tipe: "berita" | "pengumuman" | "agenda" | "galeri" }) {
  const meta = KONTEN_META[tipe];
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, string>>({ judul: "", kategori: "", ringkas: "", isi: "", gambar: "", tanggal: new Date().toISOString().slice(0, 10), lokasi: "", waktu: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api(`/api/admin/konten?tipe=${tipe}`).then((j) => setList(j.data)).catch(() => {}), [tipe]);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    try { await api("/api/admin/konten", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, tipe }) }); setForm({ judul: "", kategori: "", ringkas: "", isi: "", gambar: "", tanggal: new Date().toISOString().slice(0, 10), lokasi: "", waktu: "" }); setMsg("Berhasil disimpan."); load(); } catch (e: any) { setMsg(e.message); }
  };
  const del = async (id: number) => { if (!confirm("Hapus item ini?")) return; await api(`/api/admin/konten/${id}`, { method: "DELETE" }); load(); };
  const Icon = meta.icon;
  const L = (label: string) => <label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">{label}</label>;
  return (
    <div>
      <Head title={meta.title} desc={meta.desc} />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Icon className="h-4 w-4 text-brand-500" /> Tambah {meta.title}</h3>
          <div>{L("Judul")}<input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={inputCls} /></div>
          <div>{L("Kategori")}<input value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls} placeholder="mis. Ekonomi" /></div>
          {meta.fields.includes("ringkas") && <div>{L("Ringkasan")}<textarea rows={2} value={form.ringkas} onChange={(e) => setForm({ ...form, ringkas: e.target.value })} className={cn(inputCls, "resize-none")} /></div>}
          {meta.fields.includes("isi") && <div>{L("Isi")}<textarea rows={3} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} className={cn(inputCls, "resize-none")} /></div>}
          {meta.fields.includes("gambar") && <div>{L("URL Gambar")}<input value={form.gambar} onChange={(e) => setForm({ ...form, gambar: e.target.value })} className={inputCls} placeholder="https://..." /></div>}
          <div className="grid grid-cols-2 gap-2.5">
            <div>{L("Tanggal")}<input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className={inputCls} /></div>
            {meta.fields.includes("waktu") && <div>{L("Waktu")}<input value={form.waktu} onChange={(e) => setForm({ ...form, waktu: e.target.value })} className={inputCls} placeholder="09.00 WIB" /></div>}
          </div>
          {meta.fields.includes("lokasi") && <div>{L("Lokasi")}<input value={form.lokasi} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} className={inputCls} /></div>}
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <ul className="max-h-[560px] divide-y divide-[rgb(var(--border))] overflow-y-auto">
            {list.map((k) => (
              <li key={k.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{k.judul}</p>
                  <p className="text-[11px] text-[rgb(var(--muted))]">{k.kategori || "-"} · {k.tanggal}</p>
                  {k.ringkas && <p className="mt-0.5 line-clamp-1 text-xs text-[rgb(var(--muted))]">{k.ringkas}</p>}
                </div>
                <button onClick={() => del(k.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
            {list.length === 0 && <li className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada data.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Pengaduan ---------------- */
export function PengaduanView() {
  const [list, setList] = useState<any[]>([]);
  const [sel, setSel] = useState<any>(null);
  const [tanggapan, setTanggapan] = useState("");
  const [status, setStatus] = useState("diproses");
  const load = useCallback(() => api("/api/admin/pengaduan").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const buka = (p: any) => { setSel(p); setTanggapan(p.tanggapan || ""); setStatus(p.status === "baru" ? "diproses" : p.status); };
  const simpan = async () => { await api(`/api/admin/pengaduan/${sel.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, tanggapan }) }); setSel(null); load(); };
  const badge = (s: string) => s === "selesai" ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : s === "diproses" ? "bg-blue-500/10 text-blue-600" : "bg-gold-400/20 text-gold-700 dark:text-gold-300";
  return (
    <div>
      <Head title="Pengaduan Warga" desc="Tindak lanjuti aspirasi & keluhan warga." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-2.5">
          {list.map((p) => (
            <button key={p.id} onClick={() => buka(p)} className={cn("w-full rounded-2xl border p-4 text-left transition", sel?.id === p.id ? "border-brand-400 bg-brand-500/5" : "border-[rgb(var(--border))] hover:border-brand-400")}>
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{p.nama}</p><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", badge(p.status))}>{p.status}</span></div>
              <p className="text-[11px] text-[rgb(var(--muted))]">{p.topik} · {new Date(p.createdAt).toLocaleDateString("id-ID")}</p>
              <p className="mt-1 line-clamp-2 text-xs text-[rgb(var(--muted))]">{p.pesan}</p>
            </button>
          ))}
          {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada pengaduan.</div>}
        </div>
        <div className="card-surface p-6">
          {sel ? (
            <>
              <div className="flex items-center gap-2 text-xs text-[rgb(var(--muted))]"><MessageSquareWarning className="h-4 w-4" /> {sel.nama} · {sel.wa}</div>
              <h3 className="mt-1 text-lg font-extrabold">{sel.topik}</h3>
              <p className="mt-2 whitespace-pre-line rounded-xl bg-[rgb(var(--bg))] p-3 text-sm text-[rgb(var(--muted))]">{sel.pesan}</p>
              <div className="mt-4 space-y-3">
                <div><label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}><option value="baru">Baru</option><option value="diproses">Diproses</option><option value="selesai">Selesai</option></select></div>
                <div><label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">Tanggapan</label><textarea rows={3} value={tanggapan} onChange={(e) => setTanggapan(e.target.value)} placeholder="Tulis tanggapan..." className={cn(inputCls, "resize-none")} /></div>
                <button onClick={simpan} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><CheckCircle2 className="h-4 w-4" /> Simpan Tanggapan</button>
              </div>
            </>
          ) : <div className="flex h-full flex-col items-center justify-center py-16 text-center text-[rgb(var(--muted))]"><MessageSquareWarning className="h-12 w-12" /><p className="mt-3 text-sm">Pilih pengaduan untuk menindaklanjuti.</p></div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Identitas Desa ---------------- */
export function IdentitasView() {
  const [s, setS] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { api("/api/admin/setting").then((j) => setS(j.data)).catch(() => {}); }, []);
  const save = async (e: React.FormEvent) => { e.preventDefault(); await api("/api/admin/setting", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) }); setMsg("Identitas desa disimpan."); };
  const fields: [string, string][] = [["nama_desa", "Nama Desa"], ["kecamatan", "Kecamatan"], ["kabupaten", "Kabupaten"], ["provinsi", "Provinsi"], ["alamat", "Alamat Kantor"], ["telepon", "Telepon"], ["email", "Email"], ["jam_kerja", "Jam Kerja"]];
  return (
    <div>
      <Head title="Identitas Desa" desc="Atur identitas & kontak desa (contoh)." />
      <form onSubmit={save} className="card-surface max-w-2xl space-y-3 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([k, label]) => (<div key={k}><label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">{label}</label><input value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} className={inputCls} /></div>))}
        </div>
        {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
        <button className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Save className="h-4 w-4" /> Simpan</button>
      </form>
    </div>
  );
}

/* ---------------- Inventaris Aset ---------------- */
export function AsetView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: "", kategori: "Elektronik", jumlah: "1", kondisi: "Baik", lokasi: "", tahun: "2026" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/aset").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/aset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nama: "", kategori: "Elektronik", jumlah: "1", kondisi: "Baik", lokasi: "", tahun: "2026" }); setMsg("Aset ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus aset ini?")) return; await api(`/api/admin/aset/${id}`, { method: "DELETE" }); load(); };
  const totalUnit = list.reduce((s, a) => s + Number(a.jumlah || 0), 0);
  return (
    <div>
      <Head title="Inventaris Aset Desa" desc="Kelola aset & barang milik desa." />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="card-surface p-4"><p className="text-2xl font-extrabold">{list.length}</p><p className="text-xs text-[rgb(var(--muted))]">Jenis aset</p></div>
        <div className="card-surface p-4"><p className="text-2xl font-extrabold">{totalUnit}</p><p className="text-xs text-[rgb(var(--muted))]">Total unit</p></div>
        <div className="card-surface p-4"><p className="text-2xl font-extrabold text-gold-600">{list.filter((a) => a.kondisi !== "Baik").length}</p><p className="text-xs text-[rgb(var(--muted))]">Perlu perbaikan</p></div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Aset</h3>
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama aset" className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls}><option>Elektronik</option><option>Mebel</option><option>Kendaraan</option><option>Lainnya</option></select>
            <input value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value.replace(/\D/g, "") })} placeholder="Jumlah" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.kondisi} onChange={(e) => setForm({ ...form, kondisi: e.target.value })} className={inputCls}><option>Baik</option><option>Perlu Perbaikan</option><option>Rusak</option></select>
            <input value={form.tahun} onChange={(e) => setForm({ ...form, tahun: e.target.value })} placeholder="Tahun" className={inputCls} />
          </div>
          <input value={form.lokasi} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} placeholder="Lokasi" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Aset</th><th className="px-4 py-2.5">Jumlah</th><th className="px-4 py-2.5">Kondisi</th><th className="px-4 py-2.5"></th></tr></thead>
            <tbody className="divide-y divide-[rgb(var(--border))]">
              {list.map((a) => (<tr key={a.id}><td className="px-4 py-2.5"><p className="font-semibold">{a.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">{a.kategori} · {a.lokasi} · {a.tahun}</p></td><td className="px-4 py-2.5">{a.jumlah}</td><td className="px-4 py-2.5"><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", a.kondisi === "Baik" ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : "bg-gold-400/20 text-gold-700 dark:text-gold-300")}>{a.kondisi}</span></td><td className="px-4 py-2.5 text-right"><button onClick={() => del(a.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></td></tr>))}
              {list.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Belum ada aset.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- BUMDes Produk ---------------- */
export function ProdukView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: "", kategori: "Kuliner", harga: "", stok: "", deskripsi: "", gambar: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/produk").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/produk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nama: "", kategori: "Kuliner", harga: "", stok: "", deskripsi: "", gambar: "" }); setMsg("Produk ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus produk ini?")) return; await api(`/api/admin/produk/${id}`, { method: "DELETE" }); load(); };
  const toggle = async (p: any) => { await api(`/api/admin/produk/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ aktif: !p.aktif }) }); load(); };
  const rp = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(Number(n || 0));
  return (
    <div>
      <Head title="BUMDes & Produk" desc="Kelola produk unggulan BUMDes desa." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Boxes className="h-4 w-4 text-brand-500" /> Tambah Produk</h3>
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama produk" className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls}><option>Kuliner</option><option>Kriya</option><option>Pertanian</option><option>Snack</option><option>Lainnya</option></select>
            <input value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value.replace(/\D/g, "") })} placeholder="Harga (Rp)" className={inputCls} />
          </div>
          <input value={form.stok} onChange={(e) => setForm({ ...form, stok: e.target.value.replace(/\D/g, "") })} placeholder="Stok" className={inputCls} />
          <input value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsi singkat" className={inputCls} />
          <input value={form.gambar} onChange={(e) => setForm({ ...form, gambar: e.target.value })} placeholder="URL gambar (opsional)" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="card-surface overflow-hidden">
              <div className="relative h-24 bg-[rgb(var(--bg))]">{p.gambar ? <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[rgb(var(--muted))]"><Boxes className="h-6 w-6" /></div>}<span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">{p.kategori}</span></div>
              <div className="p-3">
                <p className="truncate text-sm font-bold">{p.nama}</p>
                <p className="text-sm font-extrabold text-brand-600 dark:text-brand-300">{rp(p.harga)}</p>
                <p className="text-[10px] text-[rgb(var(--muted))]">Stok {p.stok} · {p.aktif ? "Aktif" : "Nonaktif"}</p>
                <div className="mt-2 flex gap-1.5">
                  <button onClick={() => toggle(p)} className="flex-1 rounded-lg border border-[rgb(var(--border))] py-1 text-[10px] font-semibold hover:border-brand-400">{p.aktif ? "Nonaktifkan" : "Aktifkan"}</button>
                  <button onClick={() => del(p.id)} className="grid h-6 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
          {list.length === 0 && <div className="card-surface col-span-full p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada produk.</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Program Bantuan ---------------- */
export function ProgramView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: "", tahun: "2026", sumber: "APBN", kuota: "", deskripsi: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/program").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/program", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nama: "", tahun: "2026", sumber: "APBN", kuota: "", deskripsi: "" }); setMsg("Program ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus program ini?")) return; await api(`/api/admin/program/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title="Program Bantuan" desc="Kelola program bantuan & kuota penerima." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Gift className="h-4 w-4 text-brand-500" /> Tambah Program</h3>
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama program" className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input value={form.tahun} onChange={(e) => setForm({ ...form, tahun: e.target.value })} placeholder="Tahun" className={inputCls} />
            <select value={form.sumber} onChange={(e) => setForm({ ...form, sumber: e.target.value })} className={inputCls}><option>APBN</option><option>APBD</option><option>Swasta/CSR</option><option>Lainnya</option></select>
          </div>
          <input value={form.kuota} onChange={(e) => setForm({ ...form, kuota: e.target.value.replace(/\D/g, "") })} placeholder="Kuota penerima" className={inputCls} />
          <input value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsi" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="space-y-2.5">
          {list.map((g) => (
            <div key={g.id} className="card-surface flex items-start justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><Gift className="h-5 w-5" /></span>
                <div><p className="text-sm font-bold">{g.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">Tahun {g.tahun} · {g.sumber} · Kuota {g.kuota}</p>{g.deskripsi && <p className="mt-0.5 text-xs text-[rgb(var(--muted))]">{g.deskripsi}</p>}</div>
              </div>
              <button onClick={() => del(g.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada program.</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Pengguna & Peran ---------------- */
export function UsersView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ username: "", password: "", name: "", role: "operator" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/users").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); setMsg(""); try { await api("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ username: "", password: "", name: "", role: "operator" }); setMsg("Pengguna ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus pengguna ini?")) return; try { await api(`/api/admin/users/${id}`, { method: "DELETE" }); load(); } catch (e: any) { setMsg(e.message); } };
  return (
    <div>
      <Head title="Pengguna & Peran Admin" desc="Kelola akun admin & operator desa." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-brand-500" /> Tambah Pengguna</h3>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" className={inputCls} />
          <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Username" className={inputCls} />
          <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password (≥6)" className={inputCls} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls}><option value="operator">Operator</option><option value="admin">Admin</option><option value="pamong">Pamong</option></select>
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <ul className="divide-y divide-[rgb(var(--border))]">
            {list.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500/10 text-sm font-bold text-brand-600 dark:text-brand-300">{u.name?.slice(0, 1)}</span><div><p className="text-sm font-semibold">{u.name}</p><p className="text-[11px] text-[rgb(var(--muted))]">@{u.username}</p></div></div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[10px] font-bold uppercase text-brand-600 dark:text-brand-300">{u.role}</span>
                  <button onClick={() => del(u.id)} className="grid h-8 w-8 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Backup / Restore ---------------- */
export function BackupView() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const doExport = () => { window.open("/api/admin/backup", "_blank"); };
  const doImport = async (file: File) => {
    setBusy(true); setMsg("");
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      await api("/api/admin/backup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(json) });
      setMsg("Restore berhasil. Data konten/penduduk/aset/produk/program diperbarui.");
    } catch (e: any) { setMsg("Gagal restore: " + e.message); } finally { setBusy(false); }
  };
  return (
    <div>
      <Head title="Backup & Restore Data" desc="Ekspor seluruh data ke JSON atau pulihkan dari cadangan." />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="card-surface p-6">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><DatabaseBackup className="h-6 w-6" /></span>
          <h3 className="mt-3 text-lg font-bold">Ekspor (Backup)</h3>
          <p className="mt-1 text-sm text-[rgb(var(--muted))]">Unduh seluruh data desa (konten, penduduk, aset, produk, program, warga, pengajuan, dll) sebagai file JSON.</p>
          <button onClick={doExport} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Download className="h-4 w-4" /> Unduh Backup JSON</button>
        </div>
        <div className="card-surface p-6">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-400/15 text-gold-600"><Upload className="h-6 w-6" /></span>
          <h3 className="mt-3 text-lg font-bold">Restore</h3>
          <p className="mt-1 text-sm text-[rgb(var(--muted))]">Pulihkan data konten, penduduk, aset, produk, dan program dari file backup JSON.</p>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold hover:border-brand-400">
            {busy ? "Memproses…" : "Pilih File Backup"} <Upload className="h-4 w-4" />
            <input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) doImport(f); }} />
          </label>
          {msg && <p className="mt-3 text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
/* ---------------- Buku Tamu ---------------- */
export function TamuView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: "", instansi: "", keperluan: "", wa: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/tamu").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/tamu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nama: "", instansi: "", keperluan: "", wa: "" }); setMsg("Tamu dicatat."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus catatan tamu ini?")) return; await api(`/api/admin/tamu/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title="Buku Tamu" desc="Catatan kunjungan tamu ke kantor desa." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Catat Tamu</h3>
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama tamu" className={inputCls} />
          <input value={form.instansi} onChange={(e) => setForm({ ...form, instansi: e.target.value })} placeholder="Instansi / asal" className={inputCls} />
          <input value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value.replace(/\D/g, "") })} placeholder="No. HP" className={inputCls} />
          <input value={form.keperluan} onChange={(e) => setForm({ ...form, keperluan: e.target.value })} placeholder="Keperluan" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <table className="w-full text-sm"><thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Tamu</th><th className="px-4 py-2.5">Keperluan</th><th className="px-4 py-2.5">Waktu</th><th></th></tr></thead>
            <tbody className="divide-y divide-[rgb(var(--border))]">
              {list.map((t) => (<tr key={t.id}><td className="px-4 py-2.5"><p className="font-semibold">{t.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">{t.instansi || "-"} · {t.wa || "-"}</p></td><td className="px-4 py-2.5 text-xs text-[rgb(var(--muted))]">{t.keperluan}</td><td className="px-4 py-2.5 text-[11px] text-[rgb(var(--muted))]">{new Date(t.waktu).toLocaleString("id-ID")}</td><td className="px-4 py-2.5 text-right"><button onClick={() => del(t.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></td></tr>))}
              {list.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Belum ada tamu.</td></tr>}
            </tbody></table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Surat Masuk / Keluar ---------------- */
export function SuratDinasView() {
  const [jenis, setJenis] = useState<"masuk" | "keluar">("masuk");
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ no_surat: "", tanggal: new Date().toISOString().slice(0, 10), asal_tujuan: "", perihal: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api(`/api/admin/surat-dinas?jenis=${jenis}`).then((j) => setList(j.data)).catch(() => {}), [jenis]);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/surat-dinas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, jenis }) }); setForm({ no_surat: "", tanggal: new Date().toISOString().slice(0, 10), asal_tujuan: "", perihal: "" }); setMsg("Surat dicatat."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus surat ini?")) return; await api(`/api/admin/surat-dinas/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title="Surat Masuk & Keluar" desc="Arsip surat dinas desa." >
        <div className="inline-flex rounded-full border border-[rgb(var(--border))] p-1 text-xs font-semibold">
          {(["masuk", "keluar"] as const).map((t) => (<button key={t} onClick={() => setJenis(t)} className={cn("rounded-full px-3.5 py-1.5 capitalize", jenis === t ? "bg-brand-600 text-white" : "text-[rgb(var(--muted))]")}>{t === "masuk" ? "Surat Masuk" : "Surat Keluar"}</button>))}
        </div>
      </Head>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Catat Surat {jenis === "masuk" ? "Masuk" : "Keluar"}</h3>
          <input value={form.no_surat} onChange={(e) => setForm({ ...form, no_surat: e.target.value })} placeholder="No. surat" className={inputCls} />
          <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className={inputCls} />
          <input value={form.asal_tujuan} onChange={(e) => setForm({ ...form, asal_tujuan: e.target.value })} placeholder={jenis === "masuk" ? "Asal surat" : "Tujuan surat"} className={inputCls} />
          <input required value={form.perihal} onChange={(e) => setForm({ ...form, perihal: e.target.value })} placeholder="Perihal" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <table className="w-full text-sm"><thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">No / Perihal</th><th className="px-4 py-2.5">Asal/Tujuan</th><th className="px-4 py-2.5">Tanggal</th><th></th></tr></thead>
            <tbody className="divide-y divide-[rgb(var(--border))]">
              {list.map((s) => (<tr key={s.id}><td className="px-4 py-2.5"><p className="font-semibold">{s.perihal}</p><p className="text-[11px] text-[rgb(var(--muted))]">{s.no_surat || "-"}</p></td><td className="px-4 py-2.5 text-xs text-[rgb(var(--muted))]">{s.asal_tujuan}</td><td className="px-4 py-2.5 text-[11px] text-[rgb(var(--muted))]">{s.tanggal}</td><td className="px-4 py-2.5 text-right"><button onClick={() => del(s.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></td></tr>))}
              {list.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Belum ada surat.</td></tr>}
            </tbody></table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Kelompok Masyarakat ---------------- */
export function KelompokView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: "", jenis: "Tani", ketua: "", jumlah_anggota: "", deskripsi: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/kelompok").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/kelompok", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nama: "", jenis: "Tani", ketua: "", jumlah_anggota: "", deskripsi: "" }); setMsg("Kelompok ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: number) => { if (!confirm("Hapus kelompok ini?")) return; await api(`/api/admin/kelompok/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title="Kelompok Masyarakat" desc="Kelola kelompok tani, PKK, karang taruna, dll." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={add} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Kelompok</h3>
          <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama kelompok" className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })} className={inputCls}><option>Tani</option><option>PKK</option><option>Pemuda</option><option>Ekonomi</option><option>Kesehatan</option><option>Lainnya</option></select>
            <input value={form.jumlah_anggota} onChange={(e) => setForm({ ...form, jumlah_anggota: e.target.value.replace(/\D/g, "") })} placeholder="Jumlah anggota" className={inputCls} />
          </div>
          <input value={form.ketua} onChange={(e) => setForm({ ...form, ketua: e.target.value })} placeholder="Ketua" className={inputCls} />
          <input value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsi" className={inputCls} />
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((k) => (<div key={k.id} className="card-surface p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-bold">{k.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">{k.jenis} · Ketua {k.ketua || "-"}</p></div><button onClick={() => del(k.id)} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></div><p className="mt-2 text-[11px] text-[rgb(var(--muted))]">{k.deskripsi}</p><span className="mt-2 inline-block rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">{k.jumlah_anggota} anggota</span></div>))}
          {list.length === 0 && <div className="card-surface col-span-full p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada kelompok.</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Status Desa (IDM/SDGs) ---------------- */
export function StatusDesaView() {
  const [s, setS] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { api("/api/admin/status-desa").then((j) => setS(j.data)).catch(() => {}); }, []);
  const save = async (e: React.FormEvent) => { e.preventDefault(); await api("/api/admin/status-desa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) }); setMsg("Status desa disimpan."); };
  const fields: [string, string, string][] = [
    ["idm_skor", "Skor IDM", "0-1"], ["idm_status", "Status IDM", "Mis. Maju/Mandiri"], ["idm_tahun", "Tahun IDM", ""],
    ["sdgs_skor", "Skor SDGs Desa", ""], ["sdgs_status", "Status SDGs", ""], ["indeks_gini", "Indeks Gini", ""], ["tingkat_kemiskinan", "Tingkat Kemiskinan (%)", ""]
  ];
  return (
    <div>
      <Head title="Status Desa (IDM & SDGs)" desc="Indeks Desa Membangun dan capaian SDGs Desa." />
      <form onSubmit={save} className="card-surface max-w-2xl space-y-3 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([k, label, ph]) => (<div key={k}><label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">{label}</label><input value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} placeholder={ph} className={inputCls} /></div>))}
        </div>
        {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
        <button className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Save className="h-4 w-4" /> Simpan</button>
      </form>
    </div>
  );
}

/* ---------------- Komentar (moderasi) ---------------- */
export function KomentarView() {
  const [list, setList] = useState<any[]>([]);
  const load = useCallback(() => api("/api/admin/komentar").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const setujui = async (k: any, val: boolean) => { await api(`/api/admin/komentar/${k.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ disetujui: val }) }); load(); };
  const del = async (id: number) => { if (!confirm("Hapus komentar ini?")) return; await api(`/api/admin/komentar/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title="Moderasi Komentar" desc="Setujui atau hapus komentar warga pada berita." />
      <div className="space-y-2.5">
        {list.map((k) => (
          <div key={k.id} className="card-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-sm font-semibold">{k.nama} <span className="text-[11px] font-normal text-[rgb(var(--muted))]">· {k.artikel || "-"}</span></p><p className="mt-1 text-sm text-[rgb(var(--muted))]">{k.isi}</p><p className="mt-1 text-[10px] text-[rgb(var(--muted))]">{new Date(k.createdAt).toLocaleString("id-ID")}</p></div>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold", k.disetujui ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : "bg-gold-400/20 text-gold-700 dark:text-gold-300")}>{k.disetujui ? "Tampil" : "Menunggu"}</span>
            </div>
            <div className="mt-3 flex gap-2">
              {!k.disetujui && <button onClick={() => setujui(k, true)} className="rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-700">Setujui</button>}
              {k.disetujui && <button onClick={() => setujui(k, false)} className="rounded-lg border border-[rgb(var(--border))] px-3 py-1.5 text-[11px] font-semibold hover:border-brand-400">Sembunyikan</button>}
              <button onClick={() => del(k.id)} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-500/20 dark:text-red-300">Hapus</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada komentar.</div>}
      </div>
    </div>
  );
}
/* ---------------- ResourceView (generic CRUD) ---------------- */
type RField = { key: string; label: string; type?: "text" | "number" | "date" | "select"; options?: string[] };
export function ResourceView({ res, title, desc, fields, columns }: { res: string; title: string; desc: string; fields: RField[]; columns: { key: string; label: string }[] }) {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [editId, setEditId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api(`/api/admin/resource/${res}`).then((j) => setList(j.data)).catch(() => {}), [res]);
  useEffect(() => { load(); }, [load]);
  const reset = () => { setForm({}); setEditId(null); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    try {
      if (editId) await api(`/api/admin/resource/${res}/${editId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      else await api(`/api/admin/resource/${res}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      reset(); load();
    } catch (e: any) { setMsg(e.message); }
  };
  const edit = (row: any) => { const f: Record<string, string> = {}; fields.forEach((x) => (f[x.key] = row[x.key] ?? "")); setForm(f); setEditId(row.id); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const del = async (id: number) => { if (!confirm("Hapus data ini?")) return; await api(`/api/admin/resource/${res}/${id}`, { method: "DELETE" }); load(); };
  return (
    <div>
      <Head title={title} desc={desc} />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <form onSubmit={submit} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> {editId ? "Edit" : "Tambah"} Data</h3>
          {fields.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-[11px] font-semibold text-[rgb(var(--muted))]">{f.label}</label>
              {f.type === "select" ? (
                <select value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inputCls}>{(f.options || []).map((o) => <option key={o}>{o}</option>)}</select>
              ) : (
                <input type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inputCls} />
              )}
            </div>
          ))}
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <div className="flex gap-2">
            <button className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">{editId ? "Simpan Perubahan" : "Simpan"}</button>
            {editId && <button type="button" onClick={reset} className="rounded-xl border border-[rgb(var(--border))] px-4 text-sm font-semibold">Batal</button>}
          </div>
        </form>
        <div className="card-surface overflow-hidden">
          <div className="max-h-[600px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[rgb(var(--card))]"><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]">{columns.map((c) => <th key={c.key} className="px-4 py-2.5">{c.label}</th>)}<th className="px-4 py-2.5"></th></tr></thead>
              <tbody className="divide-y divide-[rgb(var(--border))]">
                {list.map((row) => (
                  <tr key={row.id}>
                    {columns.map((c) => <td key={c.key} className="px-4 py-2.5 text-xs">{String(row[c.key] ?? "-")}</td>)}
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button onClick={() => edit(row)} className="mr-1 grid h-7 w-7 place-items-center rounded-lg text-brand-600 hover:bg-brand-500/10"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => del(row.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
                {list.length === 0 && <tr><td colSpan={columns.length + 1} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Belum ada data.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- APBDes & Proyek (admin) ---------------- */
export function ApbdesView() {
  const [items, setItems] = useState<any[]>([]);
  const [proyek, setProyek] = useState<any[]>([]);
  const [fa, setFa] = useState({ jenis: "pendapatan", nama: "", anggaran: "", realisasi: "" });
  const [fp, setFp] = useState({ nama: "", pagu: "", progres: "0", status: "Berjalan" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => { api("/api/admin/apbdes").then((j) => setItems(j.data)).catch(() => {}); api("/api/admin/proyek").then((j) => setProyek(j.data)).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);
  const rp = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(Number(n || 0));
  const addA = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/apbdes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fa) }); setFa({ jenis: "pendapatan", nama: "", anggaran: "", realisasi: "" }); load(); } catch (e: any) { setMsg(e.message); } };
  const addP = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/proyek", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fp) }); setFp({ nama: "", pagu: "", progres: "0", status: "Berjalan" }); load(); } catch (e: any) { setMsg(e.message); } };
  const delA = async (id: number) => { if (!confirm("Hapus item?")) return; await api(`/api/admin/apbdes/${id}`, { method: "DELETE" }); load(); };
  const delP = async (id: number) => { if (!confirm("Hapus proyek?")) return; await api(`/api/admin/proyek/${id}`, { method: "DELETE" }); load(); };
  const setProgres = async (id: number, progres: number, status: string) => { await api(`/api/admin/proyek/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progres, status }) }); load(); };
  return (
    <div className="space-y-8">
      <Head title="APBDes & Proyek Pembangunan" desc="Kelola anggaran desa & progres proyek (tampil di halaman Transparansi publik)." />
      {msg && <p className="text-xs text-red-500">{msg}</p>}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <form onSubmit={addA} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Item APBDes</h3>
          <select value={fa.jenis} onChange={(e) => setFa({ ...fa, jenis: e.target.value })} className={inputCls}><option value="pendapatan">Pendapatan</option><option value="belanja">Belanja</option></select>
          <input required value={fa.nama} onChange={(e) => setFa({ ...fa, nama: e.target.value })} placeholder="Uraian" className={inputCls} />
          <input value={fa.anggaran} onChange={(e) => setFa({ ...fa, anggaran: e.target.value.replace(/\D/g, "") })} placeholder="Anggaran (Rp)" className={inputCls} />
          <input value={fa.realisasi} onChange={(e) => setFa({ ...fa, realisasi: e.target.value.replace(/\D/g, "") })} placeholder="Realisasi (Rp)" className={inputCls} />
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <table className="w-full text-sm"><thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Uraian</th><th className="px-4 py-2.5">Anggaran</th><th className="px-4 py-2.5">Realisasi</th><th></th></tr></thead>
            <tbody className="divide-y divide-[rgb(var(--border))]">
              {items.map((it) => (<tr key={it.id}><td className="px-4 py-2.5"><p className="font-semibold">{it.nama}</p><p className="text-[11px] uppercase text-[rgb(var(--muted))]">{it.jenis}</p></td><td className="px-4 py-2.5 text-xs">{rp(it.anggaran)}</td><td className="px-4 py-2.5 text-xs">{rp(it.realisasi)}</td><td className="px-4 py-2.5 text-right"><button onClick={() => delA(it.id)} className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></td></tr>))}
              {items.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sm text-[rgb(var(--muted))]">Belum ada item.</td></tr>}
            </tbody></table>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <form onSubmit={addP} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Proyek</h3>
          <input required value={fp.nama} onChange={(e) => setFp({ ...fp, nama: e.target.value })} placeholder="Nama proyek" className={inputCls} />
          <input value={fp.pagu} onChange={(e) => setFp({ ...fp, pagu: e.target.value.replace(/\D/g, "") })} placeholder="Pagu (Rp)" className={inputCls} />
          <select value={fp.status} onChange={(e) => setFp({ ...fp, status: e.target.value })} className={inputCls}><option>Berjalan</option><option>Selesai</option></select>
          <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
        <div className="card-surface p-5 space-y-3">
          {proyek.map((p) => (<div key={p.id} className="rounded-2xl border border-[rgb(var(--border))] p-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{p.nama}</p><span className="text-[11px] text-[rgb(var(--muted))]">{rp(p.pagu)}</span></div><div className="mt-2 flex items-center gap-2"><input type="range" min={0} max={100} value={p.progres} onChange={(e) => setProgres(p.id, Number(e.target.value), Number(e.target.value) === 100 ? "Selesai" : "Berjalan")} className="flex-1 accent-brand-600" /><span className="w-9 text-right text-xs font-bold">{p.progres}%</span><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", p.status === "Selesai" ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : "bg-gold-400/20 text-gold-700 dark:text-gold-300")}>{p.status}</span><button onClick={() => delP(p.id)} className="grid h-6 w-6 place-items-center rounded text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" /></button></div></div>))}
          {proyek.length === 0 && <p className="p-6 text-center text-sm text-[rgb(var(--muted))]">Belum ada proyek.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Audit Log ---------------- */
export function AuditView() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { api("/api/admin/audit").then((j) => setList(j.data)).catch(() => {}); }, []);
  return (
    <div>
      <Head title="Audit Log" desc="Riwayat aktivitas admin (siapa, apa, kapan)." />
      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm"><thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Waktu</th><th className="px-4 py-2.5">Aktor</th><th className="px-4 py-2.5">Aksi</th><th className="px-4 py-2.5">Detail</th></tr></thead>
          <tbody className="divide-y divide-[rgb(var(--border))]">
            {list.map((a) => (<tr key={a.id}><td className="px-4 py-2.5 text-[11px] text-[rgb(var(--muted))]">{new Date(a.created_at).toLocaleString("id-ID")}</td><td className="px-4 py-2.5 text-xs font-semibold">{a.actor}</td><td className="px-4 py-2.5"><span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold text-brand-600 dark:text-brand-300">{a.action}</span></td><td className="px-4 py-2.5 text-xs text-[rgb(var(--muted))]">{a.detail}</td></tr>))}
            {list.length === 0 && <tr><td colSpan={4} className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada aktivitas.</td></tr>}
          </tbody></table>
      </div>
    </div>
  );
}
/* ---------------- Pesanan (Lapak) ---------------- */
export function PesananView() {
  const [list, setList] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/pesanan").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const rp = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(Number(n || 0));
  const setStatus = async (id: number, status: string) => { await api(`/api/admin/pesanan/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); load(); };
  const badge = (s: string) => s === "selesai" ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : s === "diproses" ? "bg-blue-500/10 text-blue-600" : s === "batal" ? "bg-red-500/10 text-red-600" : "bg-gold-400/20 text-gold-700 dark:text-gold-300";
  return (
    <div>
      <Head title="Pesanan Lapak" desc="Pesanan produk UMKM dari halaman Lapak publik." >
        <a href="/lapak" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-4 py-2 text-xs font-semibold hover:border-brand-400"><Eye className="h-3.5 w-3.5" /> Lihat Lapak Publik</a>
      </Head>
      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm"><thead><tr className="border-b border-[rgb(var(--border))] text-left text-[11px] uppercase text-[rgb(var(--muted))]"><th className="px-4 py-2.5">Kode</th><th className="px-4 py-2.5">Produk</th><th className="px-4 py-2.5">Pemesan</th><th className="px-4 py-2.5">Total</th><th className="px-4 py-2.5">Status</th><th></th></tr></thead>
          <tbody className="divide-y divide-[rgb(var(--border))]">
            {list.map((o) => (<tr key={o.id}><td className="px-4 py-2.5 text-xs font-semibold">{o.kode}</td><td className="px-4 py-2.5 text-xs">{o.produk_nama} ×{o.jumlah}</td><td className="px-4 py-2.5 text-xs">{o.pemesan}<br/><span className="text-[rgb(var(--muted))]">{o.wa}</span></td><td className="px-4 py-2.5 text-xs">{rp(o.total)}</td><td className="px-4 py-2.5"><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", badge(o.status))}>{o.status}</span></td><td className="px-4 py-2.5 text-right"><select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-2 py-1 text-[11px]"><option value="baru">Baru</option><option value="diproses">Diproses</option><option value="selesai">Selesai</option><option value="batal">Batal</option></select></td></tr>))}
            {list.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada pesanan.</td></tr>}
          </tbody></table>
      </div>
    </div>
  );
}

/* ---------------- Broadcast SMS/WA ---------------- */
export function BroadcastView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ judul: "", pesan: "", channel: "inbox", target: "semua" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/broadcast").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    try { const j = await api("/api/admin/broadcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ judul: "", pesan: "", channel: "inbox", target: "semua" }); setMsg(`Broadcast terkirim ke ${j.terkirim} warga.`); load(); } catch (e: any) { setMsg(e.message); }
  };
  return (
    <div>
      <Head title="Broadcast SMS / WhatsApp" desc="Kirim pengumuman massal ke warga (masuk inbox Layanan Mandiri)." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={send} className="card-surface space-y-2.5 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Radio className="h-4 w-4 text-brand-500" /> Kirim Broadcast</h3>
          <input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} placeholder="Judul" className={inputCls} />
          <textarea required rows={4} value={form.pesan} onChange={(e) => setForm({ ...form, pesan: e.target.value })} placeholder="Isi pesan..." className={cn(inputCls, "resize-none")} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} className={inputCls}><option value="inbox">Inbox Warga</option><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option></select>
            <select value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} className={inputCls}><option value="semua">Semua warga</option><option value="verified">Terverifikasi saja</option></select>
          </div>
          {msg && <p className="text-xs text-brand-600 dark:text-brand-300">{msg}</p>}
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Radio className="h-4 w-4" /> Kirim</button>
        </form>
        <div className="card-surface overflow-hidden">
          <ul className="divide-y divide-[rgb(var(--border))]">
            {list.map((b) => (<li key={b.id} className="p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{b.judul}</p><span className="text-[11px] text-[rgb(var(--muted))]">{new Date(b.created_at).toLocaleDateString("id-ID")}</span></div><p className="mt-0.5 text-[11px] text-[rgb(var(--muted))]">{b.channel} · {b.target} · terkirim {b.terkirim}</p><p className="mt-1 line-clamp-2 text-xs text-[rgb(var(--muted))]">{b.pesan}</p></li>))}
            {list.length === 0 && <li className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada broadcast.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Statistik Pengunjung ---------------- */
export function PengunjungView() {
  const [d, setD] = useState<any>(null);
  useEffect(() => { api("/api/admin/pengunjung").then(setD).catch(() => {}); }, []);
  return (
    <div className="space-y-5">
      <Head title="Statistik Pengunjung Website" desc="Analitik kunjungan situs desa." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="card-surface p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><Eye className="h-5 w-5" /></span><p className="mt-3 text-3xl font-extrabold">{d?.total ?? 0}</p><p className="text-xs text-[rgb(var(--muted))]">Total kunjungan</p></div>
        <div className="card-surface p-5"><p className="text-3xl font-extrabold text-brand-600 dark:text-brand-300">{d?.perHari?.length ?? 0}</p><p className="text-xs text-[rgb(var(--muted))]">Hari terakhir aktif</p></div>
      </div>
      <div className="card-surface p-6">
        <h3 className="text-base font-bold">Kunjungan per Hari</h3>
        <div className="mt-4"><ResponsiveContainer width="100%" height={240}><BarChart data={d?.perHari ?? []}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} /><XAxis dataKey="hari" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => String(v).slice(5)} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(148,163,184,0.25)", background: "rgba(15,23,32,0.92)", color: "#e5e9f0", fontSize: 12 }} /><Bar dataKey="jumlah" fill="#1bb57c" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="card-surface p-6">
        <h3 className="text-base font-bold">Halaman Terpopuler</h3>
        <ul className="mt-3 space-y-2">
          {(d?.perPath ?? []).map((p: any, i: number) => (<li key={i} className="flex items-center justify-between rounded-lg bg-[rgb(var(--bg))]/60 px-3 py-2 text-sm"><span className="font-mono text-xs">{p.path}</span><span className="font-bold">{p.jumlah}</span></li>))}
        </ul>
      </div>
    </div>
  );
}