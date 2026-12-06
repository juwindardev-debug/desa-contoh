import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { umkm } from "@/lib/data";
import { ShoppingBag } from "lucide-react";

export const metadata = { title: "UMKM & Produk" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Potensi"
      title={<>UMKM & <span className="text-gradient">Produk Unggulan</span></>}
      description="Produk-produk unggulan warga Desa Contoh — dukung ekonomi lokal."
      icon={<ShoppingBag className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "UMKM & Produk" }]}
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {umkm.map((u) => (
          <div key={u.nama} className="group overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card transition hover:-translate-y-1 hover:shadow-soft">
            <div className="relative h-36 overflow-hidden">
              <Image src={u.image} alt={u.nama} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-110" />
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">{u.kategori}</span>
            </div>
            <div className="p-4">
              <p className="text-sm font-bold leading-snug">{u.nama}</p>
              <p className="mt-1 text-sm font-extrabold text-brand-600 dark:text-brand-300">{u.harga}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-brand-500/5 p-5 text-sm text-brand-700 dark:text-brand-300">
        Ingin produk Anda tampil di sini? Hubungi kantor desa atau daftarkan usaha Anda melalui Layanan Mandiri.
      </div>
    </DetailPage>
  );
}
