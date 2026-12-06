import { DetailPage } from "@/components/layout/detail-page";
import { profil, village } from "@/lib/data";
import { History, Quote } from "lucide-react";

export const metadata = { title: "Sejarah Desa" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Profil Desa"
      title={<>Sejarah <span className="text-gradient">Desa {village.shortName}</span></>}
      description="Jejak perjalanan desa dari masa pembukaan hingga menjadi desa digital percontohan."
      icon={<History className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Profil" }, { label: "Sejarah Desa" }]}
    >
      <article className="card-surface p-7 sm:p-9">
        <div className="space-y-5 text-[15px] leading-relaxed text-[rgb(var(--muted))]">
          {profil.sejarah.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="relative mt-8 rounded-2xl border border-brand-500/20 bg-brand-500/5 p-6">
          <Quote className="absolute -top-3 left-5 h-8 w-8 text-brand-400/40" />
          <p className="text-sm font-semibold italic text-[rgb(var(--fg))]">
            “{village.motto}” — semangat yang menjiwai setiap langkah pembangunan {village.name}.
          </p>
        </div>
      </article>
    </DetailPage>
  );
}
