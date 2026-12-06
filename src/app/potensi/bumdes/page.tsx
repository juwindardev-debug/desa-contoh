import { DetailPage } from "@/components/layout/detail-page";
import { Building, Store, Droplets, Tractor, TrendingUp } from "lucide-react";

export const metadata = { title: "BUMDes" };

const unit = [
  { icon: Store, nama: "Toko Desa", desc: "Sembako & kebutuhan pokok warga dengan harga terjangkau." },
  { icon: Droplets, nama: "Air Bersih", desc: "Pengelolaan air bersih desa untuk rumah tangga." },
  { icon: Tractor, nama: "Jasa Pertanian", desc: "Sewa alat & mesin pertanian untuk petani." },
  { icon: TrendingUp, nama: "Pasar Desa", desc: "Pengelolaan pasar desa & lapak UMKM." }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Potensi"
      title={<>BUMDes <span className="text-gradient">Maju Bersama</span></>}
      description="Badan Usaha Milik Desa sebagai penggerak ekonomi kerakyatan."
      icon={<Building className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "BUMDes" }]}
    >
      <div className="card-surface p-7">
        <p className="text-[15px] leading-relaxed text-[rgb(var(--muted))]">
          BUMDes Maju Bersama didirikan untuk mengelola potensi ekonomi desa secara profesional dan berkelanjutan.
          Seluruh keuntungan dikembalikan untuk pembangunan desa dan peningkatan Pendapatan Asli Desa (PADes).
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="text-2xl font-extrabold text-brand-600 dark:text-brand-300">2</p><p className="text-xs text-[rgb(var(--muted))]">Unit usaha aktif</p></div>
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="text-2xl font-extrabold text-brand-600 dark:text-brand-300">Rp 128 jt</p><p className="text-xs text-[rgb(var(--muted))]">Kontribusi PADes</p></div>
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="text-2xl font-extrabold text-brand-600 dark:text-brand-300">24</p><p className="text-xs text-[rgb(var(--muted))]">Tenaga kerja</p></div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {unit.map((u) => (
          <div key={u.nama} className="card-surface p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><u.icon className="h-5 w-5" /></span>
            <p className="mt-3 font-bold">{u.nama}</p>
            <p className="mt-1 text-xs text-[rgb(var(--muted))]">{u.desc}</p>
          </div>
        ))}
      </div>
    </DetailPage>
  );
}
