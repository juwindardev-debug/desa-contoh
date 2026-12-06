import { DetailPage } from "@/components/layout/detail-page";
import { lembaga, prestasi } from "@/lib/data";
import { Building2, Trophy, Star, Users2 } from "lucide-react";

export const metadata = { title: "Lembaga & Prestasi" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Pemerintahan"
      title={<>Lembaga & <span className="text-gradient">Prestasi</span></>}
      description="Lembaga kemasyarakatan desa serta capaian dan penghargaan yang diraih."
      icon={<Building2 className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pemerintahan" }, { label: "Lembaga & Prestasi" }]}
    >
      <div className="card-surface p-7">
        <h3 className="flex items-center gap-2 text-lg font-bold"><Users2 className="h-5 w-5 text-brand-500" /> Lembaga Kemasyarakatan</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {lembaga.map((l) => (
            <div key={l.nama} className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))]/60 p-4">
              <p className="text-sm font-bold">{l.nama}</p>
              <p className="mt-0.5 text-xs text-[rgb(var(--muted))]">Ketua: {l.ketua}</p>
              <span className="mt-2 inline-block rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">{l.anggota} anggota</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-surface mt-6 p-7">
        <h3 className="flex items-center gap-2 text-lg font-bold"><Trophy className="h-5 w-5 text-gold-500" /> Prestasi & Penghargaan</h3>
        <ol className="relative mt-5 space-y-5 border-l border-dashed border-[rgb(var(--border))] pl-6">
          {prestasi.map((p, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[31px] grid h-5 w-5 place-items-center rounded-full bg-gold-400 text-white">
                <Star className="h-3 w-3 fill-white" />
              </span>
              <span className="text-xs font-bold text-gold-600 dark:text-gold-400">{p.tahun}</span>
              <p className="text-sm font-semibold leading-snug">{p.judul}</p>
            </li>
          ))}
        </ol>
      </div>
    </DetailPage>
  );
}
