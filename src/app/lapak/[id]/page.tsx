"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { formatRupiah } from "@/lib/utils";
import { ShoppingBag, ArrowLeft, CheckCircle2, Package } from "lucide-react";

type Produk = { id: number; nama: string; kategori: string; harga: number; stok: number; deskripsi: string; gambar: string };

export default function ProdukDetail({ params }: { params: { id: string } }) {
  const [p, setP] = useState<Produk | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [form, setForm] = useState({ pemesan: "", wa: "", jumlah: "1" });
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    fetch(`/api/lapak/${params.id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setP(j.data))
      .catch(() => setNotFound(true));
  }, [params.id]);

  const pesan = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const res = await fetch("/api/lapak/pesan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ produk_id: p?.id, pemesan: form.pemesan, wa: form.wa, jumlah: Number(form.jumlah) }) });
    const j = await res.json();
    if (!res.ok) return setErr(j.error || "Gagal");
    setDone(j.kode);
  };

  if (notFound) {
    return (
      <DetailPage eyebrow="Lapak" title={<>Produk tidak ditemukan</>} breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Lapak", href: "/lapak" }, { label: "Detail" }]}>
        <div className="card-surface p-10 text-center">
          <Package className="mx-auto h-12 w-12 text-[rgb(var(--muted))]" />
          <p className="mt-3 text-sm text-[rgb(var(--muted))]">Produk tidak tersedia.</p>
          <a href="/lapak" className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke Lapak</a>
        </div>
      </DetailPage>
    );
  }

  return (
    <DetailPage
      eyebrow={p?.kategori || "Produk"}
      title={<>{p?.nama || "Memuat…"}</>}
      description={p?.deskripsi}
      icon={<ShoppingBag className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Lapak", href: "/lapak" }, { label: p?.nama || "Detail" }]}
    >
      {p && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]">
            <div className="relative h-72 w-full bg-[rgb(var(--bg))]">
              {p.gambar ? <Image src={p.gambar} alt={p.nama} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" /> : <div className="grid h-full place-items-center text-[rgb(var(--muted))]"><ShoppingBag className="h-10 w-10" /></div>}
            </div>
            <div className="p-6">
              <span className="rounded-full bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase text-brand-600 dark:text-brand-300">{p.kategori}</span>
              <h2 className="mt-3 text-2xl font-extrabold">{p.nama}</h2>
              <p className="mt-1 text-2xl font-extrabold text-brand-600 dark:text-brand-300">{formatRupiah(p.harga)}</p>
              <p className="mt-1 text-xs text-[rgb(var(--muted))]">Stok tersedia: {p.stok}</p>
              {p.deskripsi && <p className="mt-4 text-sm leading-relaxed text-[rgb(var(--muted))]">{p.deskripsi}</p>}
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="text-lg font-extrabold">Pesan Produk</h3>
            <p className="text-sm text-[rgb(var(--muted))]">Isi data, tim desa akan menghubungi Anda via WhatsApp.</p>
            {done ? (
              <div className="mt-6 flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-14 w-14 text-brand-500" />
                <p className="mt-3 text-lg font-bold">Pesanan diterima!</p>
                <p className="mt-1 text-sm text-[rgb(var(--muted))]">Kode pesanan: <b>{done}</b></p>
                <a href="/lapak" className="mt-4 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">Lanjut Belanja</a>
              </div>
            ) : (
              <form onSubmit={pesan} className="mt-4 space-y-3">
                <input required value={form.pemesan} onChange={(e) => setForm({ ...form, pemesan: e.target.value })} placeholder="Nama pemesan" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
                <input required value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value.replace(/\D/g, "") })} placeholder="Nomor WhatsApp" inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
                <input required value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value.replace(/\D/g, "") })} placeholder="Jumlah" inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
                {err && <p className="text-xs text-red-500">{err}</p>}
                <button className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700">Kirim Pesanan</button>
                <a href="/lapak" className="block text-center text-xs font-semibold text-brand-600 dark:text-brand-300">← Kembali ke Lapak</a>
              </form>
            )}
          </div>
        </div>
      )}
    </DetailPage>
  );
}
