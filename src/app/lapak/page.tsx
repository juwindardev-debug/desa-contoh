"use client";

import { useEffect, useState } from "react";
import { DetailPage } from "@/components/layout/detail-page";
import { ShoppingBag, X, CheckCircle2 } from "lucide-react";
import { formatRupiah } from "@/lib/utils";

type Produk = { id: number; nama: string; kategori: string; harga: number; stok: number; deskripsi: string; gambar: string };

export default function LapakPage() {
  const [list, setList] = useState<Produk[]>([]);
  const [sel, setSel] = useState<Produk | null>(null);
  const [form, setForm] = useState({ pemesan: "", wa: "", jumlah: "1" });
  const [err, setErr] = useState("");
  const [done, setDone] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetch("/api/lapak", { cache: "no-store" }).then((r) => r.json()).then((j) => setList(j.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  const pesan = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const res = await fetch("/api/lapak/pesan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ produk_id: sel?.id, pemesan: form.pemesan, wa: form.wa, jumlah: Number(form.jumlah) }) });
    const j = await res.json();
    if (!res.ok) return setErr(j.error || "Gagal");
    setDone(j.kode); setSel(null); setForm({ pemesan: "", wa: "", jumlah: "1" });
  };

  return (
    <DetailPage
      eyebrow="Lapak Desa"
      title={<>Lapak <span className="text-gradient">UMKM Desa</span></>}
      description="Belanja produk unggulan warga Desa Contoh. Pesan langsung, tim desa akan menghubungi Anda."
      icon={<ShoppingBag className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Lapak" }]}
    >
      {done && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-brand-500/10 p-4">
          <CheckCircle2 className="h-6 w-6 text-brand-600 dark:text-brand-300" />
          <p className="text-sm">Pesanan diterima! Kode pesanan: <b>{done}</b>. Tim desa akan menghubungi Anda via WhatsApp.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => (
          <div key={p.id} className="group overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card">
            <div className="relative h-32 overflow-hidden bg-[rgb(var(--bg))]">
              {p.gambar ? <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover transition group-hover:scale-105" /> : <div className="grid h-full place-items-center text-[rgb(var(--muted))]"><ShoppingBag className="h-7 w-7" /></div>}
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">{p.kategori}</span>
            </div>
            <div className="p-3">
              <a href={`/lapak/${p.id}`} className="line-clamp-1 text-sm font-bold transition hover:text-brand-600">{p.nama}</a>
              <p className="mt-0.5 text-sm font-extrabold text-brand-600 dark:text-brand-300">{formatRupiah(p.harga)}</p>
              <p className="text-[10px] text-[rgb(var(--muted))]">Stok {p.stok}</p>
              <div className="mt-2 flex gap-1.5">
                <a href={`/lapak/${p.id}`} className="flex-1 rounded-lg border border-[rgb(var(--border))] py-1.5 text-center text-xs font-semibold transition hover:border-brand-400 hover:text-brand-600">Detail</a>
                <button onClick={() => { setSel(p); setDone(""); }} className="flex-1 rounded-lg bg-brand-600 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700">Pesan</button>
              </div>
            </div>
          </div>
        ))}
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]">
            <div className="h-32 bg-[rgb(var(--border))]/40" />
            <div className="space-y-2 p-3"><div className="h-3 w-3/4 rounded bg-[rgb(var(--border))]/40" /><div className="h-3 w-1/2 rounded bg-[rgb(var(--border))]/40" /></div>
          </div>
        ))}
        {!loading && list.length === 0 && <div className="card-surface col-span-full p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada produk.</div>}
      </div>

      {sel && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/50 p-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[rgb(var(--card))] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Pesan: {sel.nama}</h3>
              <button onClick={() => setSel(null)} aria-label="Tutup" className="grid h-8 w-8 place-items-center rounded-full border border-[rgb(var(--border))]"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-1 text-sm text-[rgb(var(--muted))]">{formatRupiah(sel.harga)} / item · Stok {sel.stok}</p>
            {sel.deskripsi && <p className="mt-2 rounded-xl bg-[rgb(var(--bg))] p-3 text-xs text-[rgb(var(--muted))]">{sel.deskripsi}</p>}
            <form onSubmit={pesan} className="mt-4 space-y-3">
              <input required value={form.pemesan} onChange={(e) => setForm({ ...form, pemesan: e.target.value })} placeholder="Nama pemesan" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
              <input required value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value.replace(/\D/g, "") })} placeholder="Nomor WhatsApp" inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
              <input required value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value.replace(/\D/g, "") })} placeholder="Jumlah" inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
              {err && <p className="text-xs text-red-500">{err}</p>}
              <button className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700">Kirim Pesanan</button>
            </form>
          </div>
        </div>
      )}
    </DetailPage>
  );
}
