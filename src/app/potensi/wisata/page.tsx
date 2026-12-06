import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { wisata } from "@/lib/data";
import { Compass, Star, MapPin, ArrowRight } from "lucide-react";

export const metadata = { title: "Destinasi Wisata" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Potensi"
      title={<>Destinasi <span className="text-gradient">Wisata</span></>}
      description="Pesona budaya, alam, dan edukasi Desa Contoh yang autentik dan berkelanjutan."
      icon={<Compass className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "Destinasi Wisata" }]}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {wisata.map((w) => (
          <a key={w.slug} href={`/potensi/wisata/${w.slug}`} className="group relative block h-[340px] overflow-hidden rounded-3xl border border-[rgb(var(--border))] shadow-card">
            <Image src={w.image} alt={w.nama} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink-900 backdrop-blur">
              <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" /> {w.rating}
            </div>
            <div className="absolute right-4 top-4 rounded-full bg-brand-600/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">{w.kategori}</div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h3 className="text-xl font-extrabold text-white">{w.nama}</h3>
              <p className="mt-1.5 line-clamp-2 text-sm text-white/75">{w.desc}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{w.harga}</span>
                <span className="flex items-center gap-1 text-xs font-semibold text-brand-300 transition group-hover:gap-2 group-hover:text-white">
                  <MapPin className="h-3.5 w-3.5" /> Lihat detail <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </DetailPage>
  );
}
