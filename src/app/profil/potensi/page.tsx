import { DetailPage } from "@/components/layout/detail-page";
import { profil } from "@/lib/data";
import { Sprout, ArrowUpRight } from "lucide-react";

export const metadata = { title: "Potensi Desa" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Profil Desa"
      title={<>Potensi <span className="text-gradient">Desa</span></>}
      description="Sumber daya dan keunggulan yang menjadi pilar ekonomi Desa Contoh."
      icon={<Sprout className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Profil" }, { label: "Potensi Desa" }]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {profil.potensi.map((p) => (
          <div key={p.label} className="card-surface p-6">
            <p className="text-3xl font-extrabold text-brand-600 dark:text-brand-300">{p.value}</p>
            <p className="mt-1 text-sm text-[rgb(var(--muted))]">{p.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <a href="/potensi/wisata" className="group card-surface flex items-center justify-between p-6 transition hover:border-brand-400 hover:shadow-soft">
          <div>
            <p className="font-bold">Destinasi Wisata</p>
            <p className="mt-1 text-xs text-[rgb(var(--muted))]">Jelajahi pesona desa wisata</p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-brand-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        <a href="/potensi/umkm" className="group card-surface flex items-center justify-between p-6 transition hover:border-brand-400 hover:shadow-soft">
          <div>
            <p className="font-bold">UMKM & Produk Unggulan</p>
            <p className="mt-1 text-xs text-[rgb(var(--muted))]">Belanja produk warga desa</p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-brand-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>
    </DetailPage>
  );
}
