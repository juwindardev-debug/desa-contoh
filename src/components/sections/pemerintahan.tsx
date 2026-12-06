"use client";

import Image from "next/image";
import { perangkat, lembaga, prestasi } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/reveal";
import { Trophy, Users2, Building2, Star } from "lucide-react";

export function Pemerintahan() {
  return (
    <section id="pemerintahan" className="relative overflow-hidden bg-ink-50/60 py-24 dark:bg-ink-950/40">
      <div className="container-px">
        <SectionHeading
          align="center"
          eyebrow="Pemerintahan Desa"
          title={<>Aparatur yang <span className="text-gradient">melayani dengan hati</span></>}
          description="Struktur organisasi Pemerintah Desa Contoh beserta lembaga kemasyarakatan yang bekerja bersama membangun desa."
        />

        {/* Perangkat grid */}
        <StaggerGroup className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {perangkat.map((p) => (
            <StaggerItem key={p.nama}>
              <div className="group relative overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-center shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                <div className="relative h-44 overflow-hidden">
                  {p.foto ? (
                    <Image
                      src={p.foto}
                      alt={p.nama}
                      fill
                      sizes="(max-width:768px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full place-items-center bg-brand-500/10 text-2xl font-bold text-brand-600">
                      {p.nama.slice(0, 1)}
                    </div>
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
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Lembaga + Prestasi */}
        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Reveal className="card-surface p-7">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
                <Building2 className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold">Lembaga Kemasyarakatan</h3>
            </div>
            <div className="mt-6 space-y-2.5">
              {lembaga.map((l) => (
                <div
                  key={l.nama}
                  className="flex items-center justify-between rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))]/60 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Users2 className="h-4 w-4 text-[rgb(var(--muted))]" />
                    <div>
                      <p className="text-sm font-semibold">{l.nama}</p>
                      <p className="text-xs text-[rgb(var(--muted))]">Ketua: {l.ketua}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
                    {l.anggota} anggota
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={1} className="card-surface relative overflow-hidden p-7">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-400/15 text-gold-600">
                <Trophy className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold">Prestasi & Penghargaan</h3>
            </div>
            <ol className="relative mt-6 space-y-5 border-l border-dashed border-[rgb(var(--border))] pl-6">
              {prestasi.map((p, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[31px] grid h-5 w-5 place-items-center rounded-full bg-gold-400 text-white">
                    <Star className="h-3 w-3 fill-white" />
                  </span>
                  <span className="text-xs font-bold text-gold-600 dark:text-gold-400">{p.tahun}</span>
                  <p className="text-sm font-semibold leading-snug">{p.judul}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
