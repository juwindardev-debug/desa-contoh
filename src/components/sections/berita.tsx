"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { berita as beritaStatic, pengumuman as pengumumanStatic, agenda as agendaStatic } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/reveal";
import { formatDate } from "@/lib/utils";
import { Calendar, Clock, ArrowRight, Megaphone, MapPin, User } from "lucide-react";

type BeritaItem = { id: number; judul: string; ringkas: string; kategori: string; tanggal: string; gambar: string; penulis?: string };
type PengumumanItem = { id: number; judul: string; kategori: string; tanggal: string };
type AgendaItem = { id: number; judul: string; tanggal: string; lokasi: string; waktu: string };

function normBerita(r: any): BeritaItem {
  return { id: r.id, judul: r.judul, ringkas: r.ringkas, kategori: r.kategori, tanggal: r.tanggal, gambar: r.gambar, penulis: r.penulis };
}

export function Berita() {
  const [berita, setBerita] = useState<BeritaItem[]>([]);
  const [pengumuman, setPengumuman] = useState<PengumumanItem[]>([]);
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/konten?tipe=berita", { cache: "no-store" }).then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/konten?tipe=pengumuman", { cache: "no-store" }).then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/konten?tipe=agenda", { cache: "no-store" }).then((r) => r.json()).catch(() => ({ data: [] }))
    ]).then(([b, p, a]) => {
      if (b.data?.length) setBerita(b.data.map(normBerita));
      if (p.data?.length) setPengumuman(p.data.map((r: any) => ({ id: r.id, judul: r.judul, kategori: r.kategori, tanggal: r.tanggal })));
      if (a.data?.length) setAgenda(a.data.map((r: any) => ({ id: r.id, judul: r.judul, tanggal: r.tanggal, lokasi: r.lokasi, waktu: r.waktu })));
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  // Fallback ke data statis bila DB kosong
  const beritaList: BeritaItem[] = ready && berita.length ? berita : beritaStatic.map((b, i) => ({ id: -1 - i, judul: b.judul, ringkas: b.ringkas, kategori: b.kategori, tanggal: b.tanggal, gambar: b.image, penulis: b.penulis }));
  const pengumumanList: PengumumanItem[] = ready && pengumuman.length ? pengumuman : pengumumanStatic.map((p, i) => ({ id: -1 - i, judul: p.judul, kategori: p.tag, tanggal: p.tanggal }));
  const agendaList: AgendaItem[] = ready && agenda.length ? agenda : agendaStatic.map((a, i) => ({ id: -1 - i, judul: a.judul, tanggal: a.tanggal, lokasi: a.lokasi, waktu: a.waktu }));

  const featured = beritaList[0];
  const rest = beritaList.slice(1, 4);
  const linkFor = (id: number, kind: "berita" | "pengumuman" | "agenda") => (id > 0 ? `/${kind}/${id}` : `/${kind}`);

  return (
    <section id="berita" className="relative overflow-hidden bg-ink-50/60 py-24 dark:bg-ink-950/40">
      <div className="container-px">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Kabar Desa"
            title={<>Berita & <span className="text-gradient">pengumuman</span></>}
            description="Ikuti perkembangan terbaru, program, dan agenda kegiatan di Desa Contoh."
          />
          <a href="/berita" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--card))] px-5 py-3 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600">
            Semua Berita <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            {featured && (
              <Reveal>
                <a href={linkFor(featured.id, "berita")} className="group relative block overflow-hidden rounded-3xl border border-[rgb(var(--border))] shadow-card">
                  <div className="relative h-[340px] overflow-hidden sm:h-[380px]">
                    <Image src={featured.gambar || "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=1200&q=80"} alt={featured.judul} fill sizes="(max-width:1024px) 100vw, 60vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                      <span className="inline-block rounded-full bg-brand-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">{featured.kategori || "Berita"}</span>
                      <h3 className="mt-3 max-w-2xl text-balance text-xl font-extrabold text-white sm:text-2xl">{featured.judul}</h3>
                      <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/75">{featured.ringkas}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/60">
                        <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(featured.tanggal)}</span>
                        <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {featured.penulis || "Redaksi Desa"}</span>
                      </div>
                    </div>
                  </div>
                </a>
              </Reveal>
            )}

            <StaggerGroup className="grid gap-4 sm:grid-cols-3">
              {rest.map((b) => (
                <StaggerItem key={b.id}>
                  <a href={linkFor(b.id, "berita")} className="group block h-full overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                    <div className="relative h-32 overflow-hidden">
                      <Image src={b.gambar || "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80"} alt={b.judul} fill sizes="300px" className="object-cover transition duration-500 group-hover:scale-110" />
                      <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase text-ink-800">{b.kategori || "Berita"}</span>
                    </div>
                    <div className="p-4">
                      <p className="line-clamp-2 text-sm font-bold leading-snug transition group-hover:text-brand-600">{b.judul}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[rgb(var(--muted))]"><Calendar className="h-3 w-3" /> {formatDate(b.tanggal)}</p>
                    </div>
                  </a>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>

          <div className="space-y-6">
            <Reveal className="card-surface p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400/15 text-gold-600"><Megaphone className="h-5 w-5" /></span>
                  <h3 className="text-base font-bold">Pengumuman</h3>
                </div>
                <a href="/pengumuman" className="text-xs font-semibold text-brand-600 dark:text-brand-300">Semua</a>
              </div>
              <ul className="mt-4 divide-y divide-[rgb(var(--border))]">
                {pengumumanList.map((p) => (
                  <li key={p.id}>
                    <a href={linkFor(p.id, "pengumuman")} className="group flex items-start gap-3 py-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                      <div>
                        <p className="text-sm font-semibold leading-snug transition group-hover:text-brand-600">{p.judul}</p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[rgb(var(--muted))]">
                          <span className="rounded bg-brand-500/10 px-1.5 py-0.5 font-semibold text-brand-600 dark:text-brand-300">{p.kategori || "Umum"}</span>
                          {formatDate(p.tanggal)}
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={1} className="card-surface p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/10 text-blue-600"><Calendar className="h-5 w-5" /></span>
                  <h3 className="text-base font-bold">Agenda Desa</h3>
                </div>
                <a href="/agenda" className="text-xs font-semibold text-brand-600 dark:text-brand-300">Semua</a>
              </div>
              <ul className="mt-4 space-y-3">
                {agendaList.map((a) => {
                  const parts = String(a.tanggal).split(" ");
                  return (
                    <li key={a.id}>
                      <a href={linkFor(a.id, "agenda")} className="flex gap-3 rounded-2xl border border-[rgb(var(--border))] p-3 transition hover:border-brand-400">
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-center leading-none">
                          <span className="text-sm font-extrabold text-brand-600 dark:text-brand-300">{parts[0]}</span>
                          <span className="text-[9px] font-semibold text-[rgb(var(--muted))]">{parts[1] || ""}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-snug">{a.judul}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[rgb(var(--muted))]">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.waktu || "-"}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {a.lokasi || "-"}</span>
                          </div>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
