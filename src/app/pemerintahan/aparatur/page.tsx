import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { perangkat } from "@/lib/data";
import { Users } from "lucide-react";

export const metadata = { title: "Aparatur Desa" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Pemerintahan"
      title={<>Aparatur <span className="text-gradient">Desa</span></>}
      description="Struktur organisasi dan perangkat Pemerintah Desa Contoh."
      icon={<Users className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pemerintahan" }, { label: "Aparatur Desa" }]}
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {perangkat.map((p) => (
          <div key={p.nama} className="group overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-center shadow-card transition hover:-translate-y-1 hover:shadow-soft">
            <div className="relative h-40 overflow-hidden">
              {p.foto ? (
                <Image src={p.foto} alt={p.nama} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                <div className="grid h-full place-items-center bg-brand-500/10 text-2xl font-bold text-brand-600">{p.nama.slice(0, 1)}</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-600/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                {p.jabatan}
              </span>
            </div>
            <div className="p-4">
              <p className="text-sm font-bold leading-snug">{p.nama}</p>
            </div>
          </div>
        ))}
      </div>
    </DetailPage>
  );
}
