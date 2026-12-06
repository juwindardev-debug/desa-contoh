"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { wisata, umkm as staticUmkm } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn, formatRupiah } from "@/lib/utils";
import { Star, MapPin, ArrowLeft, ArrowRight, ShoppingBag, Sparkles } from "lucide-react";

type Produk = { id: number; nama: string; kategori: string; harga: number; gambar: string };

export function Potensi() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start", slidesToScroll: 1 });
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [umkm, setUmkm] = useState<Produk[]>([]);

  useEffect(() => {
    fetch("/api/lapak", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.data?.length) setUmkm(j.data.map((p: any) => ({ id: p.id, nama: p.nama, kategori: p.kategori, harga: Number(p.harga), gambar: p.gambar })));
        else setUmkm(staticUmkm.map((u, i) => ({ id: -1 - i, nama: u.nama, kategori: u.kategori, harga: Number(String(u.harga).replace(/\D/g, "")), gambar: u.image })));
      })
      .catch(() => setUmkm(staticUmkm.map((u, i) => ({ id: -1 - i, nama: u.nama, kategori: u.kategori, harga: Number(String(u.harga).replace(/\D/g, "")), gambar: u.image }))));
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  return (
    <section id="potensi" className="relative overflow-hidden py-24">
      <div className="blob left-[-6%] bottom-10 h-72 w-72 bg-brand-500/10" />
      <div className="container-px relative">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Potensi & Wisata"
            title={<>Jelajahi pesona <span className="text-gradient">Desa Contoh</span></>}
            description="Dari pasar budaya, agrowisata, hingga homestay warga — rasakan pengalaman desa yang autentik dan berkelanjutan."
          />
          <div className="flex gap-2">
            <button
              aria-label="Sebelumnya"
              onClick={() => emblaApi?.scrollPrev()}
              className="grid h-11 w-11 place-items-center rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--card))] transition hover:border-brand-400 hover:text-brand-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              aria-label="Berikutnya"
              onClick={() => emblaApi?.scrollNext()}
              className="grid h-11 w-11 place-items-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div className="mt-10 overflow-hidden" ref={emblaRef}>
          <div className="-ml-5 flex">
            {wisata.map((w) => (
              <div key={w.slug} className="min-w-0 shrink-0 grow-0 basis-full pl-5 sm:basis-1/2 lg:basis-1/3">
                <a href={`/potensi/wisata/${w.slug}`} className="group relative block h-[440px] overflow-hidden rounded-3xl border border-[rgb(var(--border))] shadow-card">
                  <Image
                    src={w.image}
                    alt={w.nama}
                    fill
                    sizes="(max-width:768px) 100vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink-900 backdrop-blur">
                    <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    {w.rating}
                  </div>
                  <div className="absolute right-4 top-4 rounded-full bg-brand-600/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">
                    {w.kategori}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="text-xl font-extrabold text-white">{w.nama}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-white/75">{w.desc}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                        {w.harga}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-brand-300 transition group-hover:text-white">
                        <MapPin className="h-3.5 w-3.5" /> Lihat detail
                      </span>
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* dots */}
        <div className="mt-6 flex justify-center gap-2">
          {snaps.map((_, i) => (
            <button
              key={i}
              aria-label={`Ke slide ${i + 1}`}
              onClick={() => emblaApi?.scrollTo(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                selected === i ? "w-8 bg-brand-600" : "w-2 bg-[rgb(var(--border))] hover:bg-brand-400"
              )}
            />
          ))}
        </div>

        {/* Lapak UMKM */}
        <div className="mt-20">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-400/15 text-gold-600">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-xl font-extrabold">Lapak UMKM Desa</h3>
                <p className="text-sm text-[rgb(var(--muted))]">Produk unggulan warga, pesan langsung dari desa</p>
              </div>
            </div>
            <a
              href="/lapak"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <Sparkles className="h-4 w-4" /> Kunjungi Lapak Digital
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {umkm.map((u, i) => (
              <Reveal key={u.id} delay={i % 6}>
                <a href="/lapak" className="group block overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                  <div className="relative h-28 overflow-hidden bg-[rgb(var(--bg))]">
                    {u.gambar ? <Image src={u.gambar} alt={u.nama} fill sizes="200px" className="object-cover transition duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center text-[rgb(var(--muted))]"><ShoppingBag className="h-6 w-6" /></div>}
                    <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">
                      {u.kategori || "Produk"}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-sm font-bold">{u.nama}</p>
                    <p className="mt-0.5 text-sm font-extrabold text-brand-600 dark:text-brand-300">{formatRupiah(u.harga)}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
