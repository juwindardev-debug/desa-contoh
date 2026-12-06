import { DetailPage } from "@/components/layout/detail-page";
import { MapEmbed } from "@/components/ui/map-embed";
import { village, profil } from "@/lib/data";
import { MapPinned, MapPin } from "lucide-react";

export const metadata = { title: "Data Wilayah & Peta" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Data Desa"
      title={<>Data Wilayah & <span className="text-gradient">Peta</span></>}
      description="Letak geografis, batas wilayah, dan peta Desa Contoh."
      icon={<MapPinned className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Data" }, { label: "Data Wilayah & Peta" }]}
    >
      <div className="card-surface overflow-hidden">
        <MapEmbed className="h-[380px] w-full" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-base font-bold"><MapPin className="h-4 w-4 text-brand-500" /> Alamat Kantor</h3>
          <p className="mt-2 text-sm text-[rgb(var(--muted))]">{village.address}</p>
          <p className="mt-3 text-xs text-[rgb(var(--muted))]">Alamat & peta bersifat contoh (data dummy).</p>
        </div>
        <div className="card-surface p-6">
          <h3 className="text-base font-bold">Batas & Luas</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-[rgb(var(--muted))]">
            {profil.potensi.map((p) => (
              <li key={p.label} className="flex justify-between gap-3 border-b border-dashed border-[rgb(var(--border))] pb-1.5 last:border-0">
                <span>{p.label}</span>
                <span className="font-semibold text-[rgb(var(--fg))]">{p.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DetailPage>
  );
}
