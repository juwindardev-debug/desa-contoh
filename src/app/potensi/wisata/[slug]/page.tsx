import Image from "next/image";
import { DetailPage } from "@/components/layout/detail-page";
import { wisata } from "@/lib/data";
import { village } from "@/lib/data";
import { Star, MapPin, Clock, ArrowLeft, ArrowRight, CheckCircle2, Phone } from "lucide-react";

export function generateStaticParams() {
  return wisata.map((w) => ({ slug: w.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const w = wisata.find((x) => x.slug === params.slug);
  return { title: w ? w.nama : "Destinasi Wisata", description: w?.desc };
}

export default function Page({ params }: { params: { slug: string } }) {
  const w = wisata.find((x) => x.slug === params.slug);

  if (!w) {
    return (
      <DetailPage eyebrow="Wisata" title={<>Destinasi tidak ditemukan</>} breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Wisata", href: "/potensi/wisata" }, { label: "Detail" }]}>
        <div className="card-surface p-10 text-center">
          <p className="text-sm text-[rgb(var(--muted))]">Destinasi yang Anda cari tidak tersedia.</p>
          <a href="/potensi/wisata" className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke Destinasi</a>
        </div>
      </DetailPage>
    );
  }

  const related = wisata.filter((x) => x.slug !== w.slug).slice(0, 3);
  const fasilitas = ["Pemandu lokal", "Area parkir", "Toilet", "Spot foto", "Kuliner khas", "Akses keluarga"];

  return (
    <DetailPage
      eyebrow={w.kategori}
      title={<>{w.nama}</>}
      description={w.desc}
      icon={<MapPin className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "Destinasi Wisata", href: "/potensi/wisata" }, { label: w.nama }]}
    >
      <article className="overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card">
        <div className="relative h-64 w-full sm:h-80">
          <Image src={w.image} alt={w.nama} fill sizes="100vw" priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink-900 backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" /> {w.rating}
          </div>
        </div>
        <div className="p-7 sm:p-9">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-brand-500/10 px-3 py-1 font-semibold text-brand-600 dark:text-brand-300">{w.kategori}</span>
            <span className="flex items-center gap-1.5 text-[rgb(var(--muted))]"><MapPin className="h-3.5 w-3.5" /> {village.kecamatan}, {village.kabupaten}</span>
            <span className="flex items-center gap-1.5 text-[rgb(var(--muted))]"><Clock className="h-3.5 w-3.5" /> Buka setiap hari 08.00–17.00</span>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-[rgb(var(--fg))]/85">{w.desc}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[rgb(var(--border))] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[rgb(var(--muted))]">Harga Tiket</p>
              <p className="mt-1 text-lg font-extrabold text-brand-600 dark:text-brand-300">{w.harga}</p>
            </div>
            <div className="rounded-2xl border border-[rgb(var(--border))] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[rgb(var(--muted))]">Fasilitas</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {fasilitas.map((f) => (
                  <li key={f} className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--bg))] px-2.5 py-1 text-[11px] text-[rgb(var(--muted))]">
                    <CheckCircle2 className="h-3 w-3 text-brand-500" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/kontak" className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"><Phone className="h-4 w-4" /> Hubungi & Reservasi</a>
            <a href="/potensi/wisata" className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Semua Destinasi</a>
          </div>
        </div>
      </article>

      <div className="mt-8">
        <h3 className="text-lg font-extrabold">Destinasi Lainnya</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {related.map((r) => (
            <a key={r.slug} href={`/potensi/wisata/${r.slug}`} className="group overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card transition hover:-translate-y-1 hover:shadow-soft">
              <div className="relative h-28 overflow-hidden">
                <Image src={r.image} alt={r.nama} fill sizes="300px" className="object-cover transition duration-500 group-hover:scale-110" />
              </div>
              <div className="p-3">
                <p className="text-sm font-bold">{r.nama}</p>
                <p className="mt-0.5 flex items-center justify-between text-[11px] text-[rgb(var(--muted))]"><span>{r.kategori}</span><span className="flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-300"><Star className="h-3 w-3 fill-gold-500 text-gold-500" />{r.rating}</span></p>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">Lihat <ArrowRight className="h-3 w-3" /></span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </DetailPage>
  );
}
