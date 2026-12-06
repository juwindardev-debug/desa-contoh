"use client";

import { useState } from "react";
import Image from "next/image";
import { profil, village } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { Target, Compass, Sprout, CheckCircle2, Quote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const tabs = [
  { id: "sejarah", label: "Sejarah", icon: Compass },
  { id: "visimisi", label: "Visi & Misi", icon: Target },
  { id: "potensi", label: "Potensi", icon: Sprout }
] as const;

export function Profil() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("sejarah");

  return (
    <section id="profil" className="relative overflow-hidden py-24">
      <div className="blob left-[-8%] top-1/3 h-72 w-72 bg-brand-500/10" />
      <div className="container-px relative">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* Image collage */}
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative">
              <div className="overflow-hidden rounded-[2rem] shadow-soft">
                <Image
                  src="https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?w=1000&q=80"
                  alt="Balai Desa Contoh"
                  width={720}
                  height={520}
                  className="h-[420px] w-full object-cover"
                />
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="absolute -bottom-6 -right-2 w-52 overflow-hidden rounded-3xl border-4 border-[rgb(var(--bg))] shadow-soft sm:right-6"
              >
                <Image
                  src="https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?w=500&q=80"
                  alt="Sawah hijau desa"
                  width={320}
                  height={240}
                  className="h-32 w-full object-cover"
                />
              </motion.div>
              <div className="absolute -left-3 top-6 flex items-center gap-2.5 rounded-2xl bg-[rgb(var(--card))] px-4 py-3 shadow-soft">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400/15 text-gold-600">
                  <Sprout className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-lg font-extrabold leading-none">612 Ha</p>
                  <p className="text-[11px] text-[rgb(var(--muted))]">Lahan pertanian</p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Text + tabs */}
          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Tentang Desa"
              title={<>Mengenal lebih dekat <span className="text-gradient">{village.shortName}</span></>}
              description="Desa yang tumbuh dari semangat gotong royong, kini bertransformasi menjadi desa digital yang berdaya saing tanpa meninggalkan akar budayanya."
            />

            {/* Tabs */}
            <div className="mt-8 flex flex-wrap gap-2">
              {tabs.map((t) => {
                const Icon = t.icon;
                const isActive = active === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActive(t.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                      isActive
                        ? "bg-brand-600 text-white shadow-soft"
                        : "border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-[rgb(var(--fg))]/70 hover:border-brand-400"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 min-h-[240px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                >
                  {active === "sejarah" && (
                    <div className="space-y-4 text-sm leading-relaxed text-[rgb(var(--muted))]">
                      {profil.sejarah.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  )}

                  {active === "visimisi" && (
                    <div>
                      <div className="relative rounded-2xl border border-brand-500/20 bg-brand-500/5 p-5">
                        <Quote className="absolute -top-3 left-4 h-7 w-7 text-brand-400/50" />
                        <p className="text-sm font-semibold italic text-[rgb(var(--fg))]">{profil.visi}</p>
                      </div>
                      <ul className="mt-4 space-y-2.5">
                        {profil.misi.map((m, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-[rgb(var(--muted))]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {active === "potensi" && (
                    <div className="grid grid-cols-2 gap-3">
                      {profil.potensi.map((p) => (
                        <div key={p.label} className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4">
                          <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-300">{p.value}</p>
                          <p className="mt-1 text-xs text-[rgb(var(--muted))]">{p.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
