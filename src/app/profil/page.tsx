import { DetailPage } from "@/components/layout/detail-page";
import { profil, village, statistik } from "@/lib/data";
import { Landmark, ArrowUpRight, MapPin, Users, Sprout, Home } from "lucide-react";

export const metadata = { title: "Sekilas Desa" };

const facts = [
  { icon: Users, label: "Jumlah penduduk", value: new Intl.NumberFormat("id-ID").format(statistik.penduduk.total) + " jiwa" },
  { icon: Home, label: "Kepala keluarga", value: new Intl.NumberFormat("id-ID").format(statistik.penduduk.kk) + " KK" },
  { icon: Sprout, label: "Lahan pertanian", value: "612 Ha" },
  { icon: MapPin, label: "Wilayah", value: village.kecamatan }
];

const links = [
  { label: "Sejarah & Budaya", href: "/profil/sejarah", desc: "Jejak perjalanan dan kearifan lokal desa." },
  { label: "Visi, Misi & Nilai", href: "/profil/visi-misi", desc: "Arah pembangunan dan komitmen bersama." },
  { label: "Geografi & Wilayah", href: "/profil/wilayah", desc: "Letak, batas, dan peta desa." },
  { label: "Demografi & Statistik", href: "/statistik", desc: "Data kependudukan terkini." }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Profil Desa"
      title={<>Sekilas <span className="text-gradient">{village.name}</span></>}
      description={village.tagline + " — desa yang memadukan kearifan lokal dengan inovasi digital."}
      icon={<Landmark className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Profil" }, { label: "Sekilas Desa" }]}
    >
      <div className="card-surface p-7 sm:p-9">
        <p className="text-[15px] leading-relaxed text-[rgb(var(--muted))]">{profil.sejarah[0]}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))]/60 p-4">
              <f.icon className="h-5 w-5 text-brand-500" />
              <p className="mt-2 text-lg font-extrabold leading-tight">{f.value}</p>
              <p className="text-[11px] text-[rgb(var(--muted))]">{f.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="group card-surface flex items-start justify-between gap-3 p-5 transition hover:border-brand-400 hover:shadow-soft">
            <div>
              <p className="font-bold">{l.label}</p>
              <p className="mt-1 text-xs text-[rgb(var(--muted))]">{l.desc}</p>
            </div>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-brand-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        ))}
      </div>
    </DetailPage>
  );
}
