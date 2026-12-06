import { DetailPage } from "@/components/layout/detail-page";
import { profil } from "@/lib/data";
import { Target, CheckCircle2 } from "lucide-react";

export const metadata = { title: "Visi & Misi" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Profil Desa"
      title={<>Visi & <span className="text-gradient">Misi</span></>}
      description="Arah dan komitmen pembangunan Desa Contoh."
      icon={<Target className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Profil" }, { label: "Visi & Misi" }]}
    >
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-8 text-white shadow-glow">
          <div className="blob -right-6 -top-10 h-40 w-40 bg-brand-400/30" />
          <p className="relative text-xs font-semibold uppercase tracking-widest text-brand-200">Visi</p>
          <p className="relative mt-3 text-xl font-bold leading-relaxed sm:text-2xl">{profil.visi}</p>
        </div>

        <div className="card-surface p-7 sm:p-9">
          <h3 className="text-lg font-bold">Misi Desa</h3>
          <ul className="mt-5 space-y-3.5">
            {profil.misi.map((m, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/10 text-xs font-bold text-brand-600 dark:text-brand-300">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-[rgb(var(--muted))]">{m}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DetailPage>
  );
}
