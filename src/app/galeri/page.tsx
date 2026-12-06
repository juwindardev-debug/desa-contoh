import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { listKonten } from "@/lib/db";
import { Images } from "lucide-react";

export const metadata = { title: "Galeri" };
export const dynamic = "force-dynamic";

const fallback = [
  { judul: "Hamparan sawah desa", kategori: "Alam", gambar: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80" },
  { judul: "Pasar tradisional", kategori: "Budaya", gambar: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80" },
  { judul: "Pelatihan warga", kategori: "Kegiatan", gambar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80" },
  { judul: "Balai desa", kategori: "Pemerintahan", gambar: "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?w=800&q=80" },
  { judul: "Musyawarah desa", kategori: "Kegiatan", gambar: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800&q=80" },
  { judul: "Kerja bakti sungai", kategori: "Lingkungan", gambar: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=800&q=80" }
];

export default async function Page() {
  let items: { judul: string; kategori: string; gambar: string }[] = [];
  try {
    const rows = await listKonten("galeri");
    items = rows.filter((r: any) => r.aktif && r.gambar).map((r: any) => ({ judul: r.judul, kategori: r.kategori || "Galeri", gambar: r.gambar }));
  } catch {
    items = [];
  }
  if (items.length === 0) items = fallback;

  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Galeri <span className="text-gradient">Desa</span></>}
      description="Dokumentasi kegiatan, keindahan alam, dan budaya Desa Contoh."
      icon={<Images className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Galeri" }]}
    >
      <div className="columns-2 gap-4 sm:columns-3 [&>*]:mb-4">
        {items.map((f, i) => (
          <figure key={`${f.judul}-${i}`} className="group relative overflow-hidden rounded-2xl border border-[rgb(var(--border))] shadow-card">
            <Image src={f.gambar} alt={f.judul} width={600} height={i % 3 === 0 ? 800 : 500} className="w-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink-950/80 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
              <span className="text-[10px] font-bold uppercase tracking-wide text-brand-300">{f.kategori}</span>
              <span className="text-sm font-semibold text-white">{f.judul}</span>
            </div>
          </figure>
        ))}
      </div>
    </DetailPage>
  );
}
