"use client";

import { highlights } from "@/lib/data";
import { iconMap } from "@/components/ui/icon-map";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/reveal";
import { ArrowUpRight } from "lucide-react";

export function Highlights() {
  return (
    <section className="relative -mt-8 pb-8 pt-4">
      <div className="container-px">
        <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((h, i) => {
            const Icon = iconMap[h.icon] ?? ArrowUpRight;
            return (
              <StaggerItem key={h.title}>
                <a href={h.href} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft">
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/5 transition group-hover:bg-brand-500/10" />
                  <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/15 to-brand-600/10 text-brand-600 ring-1 ring-brand-500/20 dark:text-brand-300">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-base font-bold">{h.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[rgb(var(--muted))]">{h.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition group-hover:gap-2 dark:text-brand-300">
                    Selengkapnya <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-brand-500 to-gold-400 transition-all duration-500 group-hover:w-full" />
                </a>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}

export function Marquee() {
  const items = [
    "Layanan Surat Online",
    "Transparansi APBDes",
    "Lapak UMKM Digital",
    "Desa Wisata Budaya",
    "Pengaduan Warga 24 Jam",
    "Chatbot Desa",
    "Monitoring Lingkungan",
    "Agenda & Pengumuman"
  ];
  return (
    <div className="relative overflow-hidden border-y border-[rgb(var(--border))] bg-[rgb(var(--card))] py-4">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-10 text-sm font-semibold text-[rgb(var(--muted))]">
            {t}
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
          </span>
        ))}
      </div>
    </div>
  );
}
