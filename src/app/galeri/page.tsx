import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { Images } from "lucide-react";

export const metadata = { title: "Galeri" };

const foto = [
  { src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80", cat: "Alam", t: "Hamparan sawah desa" },
  { src: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80", cat: "Budaya", t: "Pasar tradisional" },
  { src: "https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?w=800&q=80", cat: "Alam", t: "Hijau pedesaan" },
  { src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80", cat: "Kegiatan", t: "Pelatihan warga" },
  { src: "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?w=800&q=80", cat: "Pemerintahan", t: "Balai desa" },
  { src: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800&q=80", cat: "Kegiatan", t: "Musyawarah desa" },
  { src: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=800&q=80", cat: "Lingkungan", t: "Kerja bakti sungai" },
  { src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80", cat: "Alam", t: "Matahari terbit" },
  { src: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&q=80", cat: "Budaya", t: "Aksara & tradisi" }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Galeri <span className="text-gradient">Desa</span></>}
      description="Dokumentasi kegiatan, keindahan alam, dan budaya Desa Contoh."
      icon={<Images className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Galeri" }]}
    >
      <div className="columns-2 gap-4 sm:columns-3 [&>*]:mb-4">
        {foto.map((f, i) => (
          <figure key={i} className="group relative overflow-hidden rounded-2xl border border-[rgb(var(--border))] shadow-card">
            <Image src={f.src} alt={f.t} width={600} height={i % 3 === 0 ? 800 : 500} className="w-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink-950/80 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
              <span className="text-[10px] font-bold uppercase tracking-wide text-brand-300">{f.cat}</span>
              <span className="text-sm font-semibold text-white">{f.t}</span>
            </div>
          </figure>
        ))}
      </div>
    </DetailPage>
  );
}
