import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { getKontenById } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Calendar, User, ArrowLeft, Newspaper } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BeritaDetail({ params }: { params: { id: string } }) {
  let item: any = null;
  try { item = await getKontenById(Number(params.id)); } catch { item = null; }

  if (!item) {
    return (
      <DetailPage eyebrow="Berita" title={<>Berita tidak ditemukan</>} breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Berita", href: "/berita" }, { label: "Detail" }]}>
        <div className="card-surface p-10 text-center">
          <p className="text-sm text-[rgb(var(--muted))]">Berita yang Anda cari tidak tersedia.</p>
          <a href="/berita" className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke Berita</a>
        </div>
      </DetailPage>
    );
  }

  const paragraf = String(item.isi || item.ringkas || "").split(/\n+/).filter(Boolean);

  return (
    <DetailPage
      eyebrow={item.kategori || "Berita"}
      title={<>{item.judul}</>}
      description={item.ringkas}
      icon={<Newspaper className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Berita", href: "/berita" }, { label: item.judul }]}
    >
      <article className="card-surface overflow-hidden">
        {item.gambar && (
          <div className="relative h-64 w-full sm:h-80">
            <Image src={item.gambar} alt={item.judul} fill sizes="100vw" className="object-cover" />
          </div>
        )}
        <div className="p-7 sm:p-9">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[rgb(var(--muted))]">
            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(item.tanggal)}</span>
            <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Redaksi Desa</span>
            <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 font-semibold text-brand-600 dark:text-brand-300">{item.kategori || "Umum"}</span>
          </div>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[rgb(var(--fg))]/85">
            {paragraf.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <a href="/berita" className="mt-7 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Berita
          </a>
        </div>
      </article>
    </DetailPage>
  );
}
