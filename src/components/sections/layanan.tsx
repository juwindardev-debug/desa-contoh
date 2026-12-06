"use client";

import { useState } from "react";
import { layanan, faq, village, quickLinks } from "@/lib/data";
import { iconMap } from "@/components/ui/icon-map";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { Clock, ChevronDown, CheckCircle2, Send, MessageCircle, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Layanan() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({ nama: "", wa: "", topik: "Layanan Administrasi", pesan: "" });
  const [sent, setSent] = useState(false);

  return (
    <section id="layanan" className="relative overflow-hidden py-24">
      <div className="blob right-[-6%] top-20 h-72 w-72 bg-brand-500/10" />
      <div className="container-px relative">
        <SectionHeading
          align="center"
          eyebrow="Layanan Warga"
          title={<>Layanan cepat, <span className="text-gradient">tanpa antre</span></>}
          description="Ajukan administrasi, konsultasi, hingga sampaikan aspirasi — semuanya bisa diakses dari mana saja."
        />

        <div className="mt-8 flex justify-center">
          <a
            href="/layanan"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-7 py-3.5 text-sm font-bold text-white shadow-soft transition hover:shadow-glow"
          >
            Buka Portal Layanan Mandiri
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Quick links */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quickLinks.map((q, i) => {
            const Icon = iconMap[q.icon] ?? ArrowUpRight;
            return (
              <Reveal key={q.label} delay={i}>
                <a href={q.href} className="group flex items-center gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{q.label}</p>
                    <p className="truncate text-[11px] text-[rgb(var(--muted))]">{q.desc}</p>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Layanan list + FAQ */}
          <div className="space-y-6">
            <Reveal className="card-surface p-6">
              <h3 className="text-lg font-bold">Persyaratan Layanan Administrasi</h3>
              <p className="text-xs text-[rgb(var(--muted))]">Semua layanan dasar desa gratis, tanpa pungutan</p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {layanan.map((l) => {
                  const Icon = iconMap[l.icon] ?? CheckCircle2;
                  return (
                    <div key={l.nama} className="group rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))]/50 p-3.5 transition hover:border-brand-400">
                      <div className="flex items-start justify-between gap-2">
                        <Icon className="h-4 w-4 shrink-0 text-brand-500" />
                        <span className="flex items-center gap-1 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-semibold text-brand-600 dark:text-brand-300">
                          <Clock className="h-2.5 w-2.5" /> {l.durasi}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-snug">{l.nama}</p>
                      <p className="mt-1 text-[11px] text-[rgb(var(--muted))]">Syarat: {l.syarat.join(", ")}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            <Reveal delay={1} className="card-surface p-6">
              <h3 className="text-lg font-bold">Pertanyaan Umum (FAQ)</h3>
              <div className="mt-4 divide-y divide-[rgb(var(--border))]">
                {faq.map((f, i) => (
                  <div key={i} className="py-1">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-semibold"
                    >
                      {f.q}
                      <ChevronDown className={cn("h-4 w-4 shrink-0 text-[rgb(var(--muted))] transition", openFaq === i && "rotate-180 text-brand-500")} />
                    </button>
                    <AnimatePresence initial={false}>
                      {openFaq === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-3 text-sm leading-relaxed text-[rgb(var(--muted))]">{f.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Complaint form */}
          <Reveal delay={1} className="relative overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-7 text-white shadow-glow">
            <div className="blob -right-6 -top-10 h-40 w-40 bg-brand-400/30" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                <MessageCircle className="h-3.5 w-3.5" /> Kanal Pengaduan & Aspirasi
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">Sampaikan aspirasi Anda</h3>
              <p className="mt-2 text-sm text-white/70">
                Laporan dan masukan Anda kami tindak lanjuti maksimal 3 hari kerja. Identitas dijamin kerahasiaannya.
              </p>

              {sent ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl bg-white/10 p-8 text-center backdrop-blur">
                  <CheckCircle2 className="h-12 w-12 text-brand-300" />
                  <p className="mt-3 text-lg font-bold">Terima kasih!</p>
                  <p className="mt-1 text-sm text-white/70">Aspirasi Anda telah kami terima dan akan segera ditindaklanjuti.</p>
                  <button onClick={() => setSent(false)} className="mt-4 text-xs font-semibold text-brand-300 underline">
                    Kirim aspirasi lain
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                  className="mt-6 space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      placeholder="Nama lengkap"
                      className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm placeholder:text-white/50 outline-none transition focus:border-brand-300 focus:bg-white/15"
                    />
                    <input
                      required
                      value={form.wa}
                      onChange={(e) => setForm({ ...form, wa: e.target.value })}
                      placeholder="Nomor WhatsApp"
                      className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm placeholder:text-white/50 outline-none transition focus:border-brand-300 focus:bg-white/15"
                    />
                  </div>
                  <select
                    value={form.topik}
                    onChange={(e) => setForm({ ...form, topik: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-300"
                  >
                    <option className="text-ink-900">Layanan Administrasi</option>
                    <option className="text-ink-900">Infrastruktur & Fasilitas</option>
                    <option className="text-ink-900">Kesehatan & Pendidikan</option>
                    <option className="text-ink-900">Keamanan & Ketertiban</option>
                    <option className="text-ink-900">Lainnya</option>
                  </select>
                  <textarea
                    required
                    rows={4}
                    value={form.pesan}
                    onChange={(e) => setForm({ ...form, pesan: e.target.value })}
                    placeholder="Tuliskan aspirasi atau laporan Anda..."
                    className="w-full resize-none rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm placeholder:text-white/50 outline-none transition focus:border-brand-300 focus:bg-white/15"
                  />
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50">
                    Kirim Aspirasi <Send className="h-4 w-4" />
                  </button>
                  <p className="text-center text-[11px] text-white/50">
                    Atau hubungi WhatsApp desa: {village.whatsapp.replace("62", "+62 ")}
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
