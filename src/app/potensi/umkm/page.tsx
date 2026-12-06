"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { umkm as staticUmkm, ringkasan } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { ShoppingBag, ArrowRight } from "lucide-react";

type Item = { id: number; nama: string; kategori: string; harga: number; gambar: string; stok?: number };

export default function Page() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    fetch("/api/lapak", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.data?.length) setItems(j.data.map((p: any) => ({ id: p.id, nama: p.nama, kategori: p.kategori, harga: Number(p.harga), gambar: p.gambar, stok: p.stok })));
        else setItems(staticUmkm.map((u, i) => ({ id: -1 - i, nama: u.nama, kategori: u.kategori, harga: Number(String(u.harga).replace(/\D/g, "")), gambar: u.image })));
      })
      .catch(() => setItems(staticUmkm.map((u, i) => ({ id: -1 - i, nama: u.nama, kategori: u.kategori, harga: Number(String(u.harga).replace(/\D/g, "")), gambar: u.image }))));
  }, []);

  return (
    <DetailPage
      eyebrow="Potensi"
      title={<>UMKM & <span className="text-gradient">Produk Unggulan</span></>}
      description="Produk-produk unggulan warga Desa Contoh — dukung ekonomi lokal."
      icon={<ShoppingBag className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "UMKM & Produk" }]}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[rgb(var(--muted))]">Menampilkan <b>{items.length}</b> produk unggulan dari <b>{ringkasan.umkmAktif}</b> UMKM aktif di desa.</p>
        <a href="/lapak" className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700">
          <ShoppingBag className="h-3.5 w-3.5" /> Belanja di Lapak
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.map((u) => (
          <a key={u.id} href="/lapak" className="group overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card transition hover:-translate-y-1 hover:shadow-soft">
            <div className="relative h-36 overflow-hidden bg-[rgb(var(--bg))]">
              {u.gambar ? <Image src={u.gambar} alt={u.nama} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center text-[rgb(var(--muted))]"><ShoppingBag className="h-7 w-7" /></div>}
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">{u.kategori || "Produk"}</span>
            </div>
            <div className="p-4">
              <p className="text-sm font-bold leading-snug">{u.nama}</p>
              <p className="mt-1 text-sm font-extrabold text-brand-600 dark:text-brand-300">{formatRupiah(u.harga)}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-300">
                Pesan <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-brand-500/5 p-5 text-sm text-brand-700 dark:text-brand-300">
        Ingin produk Anda tampil di sini? Hubungi kantor desa atau daftarkan usaha Anda melalui Layanan Mandiri.
      </div>
    </DetailPage>
  );
}
