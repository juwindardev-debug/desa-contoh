"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles, MapPin, ShieldCheck, Wifi } from "lucide-react";
import { heroStats, village } from "@/lib/data";
import { CountUp } from "@/components/ui/count-up";
import { iconMap } from "@/components/ui/icon-map";

export function Hero() {
  return (
    <section id="beranda" className="relative min-h-[100svh] overflow-hidden pt-28 lg:pt-32">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=2000&q=80"
          alt="Pemandangan sawah Desa Contoh"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/70 to-[rgb(var(--bg))]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 to-transparent" />
      </div>

      <div className="blob left-[-5%] top-[10%] h-72 w-72 bg-brand-500/40" />
      <div className="blob right-[5%] top-[30%] h-80 w-80 bg-gold-500/20" />

      <div className="container-px relative z-10 flex flex-col justify-center pb-16">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            Desa Digital Percontohan · Kabupaten Contoh
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Selamat datang di <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-brand-300 via-white to-gold-200 bg-clip-text text-transparent">
              {village.name}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
          >
            Satu portal untuk layanan warga, transparansi anggaran, potensi desa wisata, dan kabar terbaru —
            dibangun untuk desa yang guyub, maju, dan berdaya.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="/layanan"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-glow transition hover:-translate-y-0.5"
            >
              Mulai Layanan Warga
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="/potensi/wisata"
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20">
                <Play className="h-3.5 w-3.5 fill-white" />
              </span>
              Jelajahi Desa Wisata
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/70"
          >
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-brand-300" /> {village.kecamatan}, {village.kabupaten}</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-brand-300" /> Transparansi APBDes</span>
            <span className="flex items-center gap-1.5"><Wifi className="h-3.5 w-3.5 text-brand-300" /> Layanan serba digital</span>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/15 bg-white/10 backdrop-blur-xl sm:grid-cols-4"
        >
          {heroStats.map((s) => {
            const Icon = iconMap[s.icon] ?? Sparkles;
            return (
              <div key={s.label} className="flex flex-col gap-1.5 bg-white/5 p-5 sm:p-6">
                <Icon className="h-5 w-5 text-brand-300" />
                <span className="text-2xl font-extrabold text-white sm:text-3xl">
                  <CountUp end={s.value} suffix={s.suffix} />
                </span>
                <span className="text-xs font-medium text-white/60">{s.label}</span>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* scroll cue */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/50 lg:flex">
        <span className="text-[10px] uppercase tracking-widest">Gulir</span>
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/30 p-1">
          <motion.span
            className="h-1.5 w-1 rounded-full bg-white/70"
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          />
        </span>
      </div>
    </section>
  );
}
