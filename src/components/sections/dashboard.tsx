"use client";

import { dashboard } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { CloudSun, Droplets, Wind, Waves, Activity, Recycle, Bot, Cpu, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const waterLevel = [
  { jam: "00", level: 58 },
  { jam: "04", level: 60 },
  { jam: "08", level: 63 },
  { jam: "12", level: 62 },
  { jam: "16", level: 66 },
  { jam: "20", level: 64 },
  { jam: "24", level: 62 }
];

export function Dashboard() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="container-px">
        <div className="overflow-hidden rounded-[2.5rem] border border-[rgb(var(--border))] bg-gradient-to-br from-ink-950 via-ink-950 to-brand-950 p-1 shadow-glow">
          <div className="rounded-[2.2rem] bg-[rgb(var(--bg))] p-6 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="Smart Village"
                title={<>Dashboard <span className="text-gradient">desa digital</span></>}
                description="Pemantauan lingkungan dan layanan berbasis IoT — cuaca, tinggi air sungai, kualitas udara, dan pengelolaan sampah dalam satu layar."
              />
              <div className="flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-xs font-semibold text-brand-600 dark:text-brand-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                Data langsung · diperbarui otomatis
              </div>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {/* Weather */}
              <Reveal className="card-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold"><CloudSun className="h-4 w-4 text-gold-500" /> Cuaca Desa</span>
                  <span className="text-[11px] text-[rgb(var(--muted))]">{dashboard.cuaca.kondisi}</span>
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <span className="text-4xl font-extrabold">{dashboard.cuaca.suhu}°</span>
                  <span className="mb-1 text-sm text-[rgb(var(--muted))]">C</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2 rounded-xl bg-[rgb(var(--bg))]/60 p-2.5">
                    <Droplets className="h-4 w-4 text-blue-500" />
                    <div><p className="text-[10px] text-[rgb(var(--muted))]">Kelembapan</p><p className="font-bold">{dashboard.cuaca.kelembapan}%</p></div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-[rgb(var(--bg))]/60 p-2.5">
                    <Wind className="h-4 w-4 text-cyan-500" />
                    <div><p className="text-[10px] text-[rgb(var(--muted))]">Angin</p><p className="font-bold">{dashboard.cuaca.angin}</p></div>
                  </div>
                </div>
              </Reveal>

              {/* Flood */}
              <Reveal delay={1} className="card-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold"><Waves className="h-4 w-4 text-blue-500" /> Tinggi Air Sungai</span>
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-600 dark:text-brand-300">{dashboard.banjir.status}</span>
                </div>
                <p className="mt-4 text-4xl font-extrabold">{dashboard.banjir.tinggiAir}<span className="ml-1 text-sm font-medium text-[rgb(var(--muted))]">{dashboard.banjir.unit}</span></p>
                <p className="text-[11px] text-[rgb(var(--muted))]">Batas siaga: {dashboard.banjir.siaga} cm</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[rgb(var(--border))]">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600" style={{ width: `${(dashboard.banjir.tinggiAir / dashboard.banjir.siaga) * 100}%` }} />
                </div>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={70}>
                    <AreaChart data={waterLevel} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="level" stroke="#3b82f6" strokeWidth={2} fill="url(#waterGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Reveal>

              {/* Air + waste */}
              <Reveal delay={2} className="card-surface flex flex-col gap-4 p-5">
                <div className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bg))]/60 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-green-500/10 text-green-600"><Activity className="h-5 w-5" /></span>
                    <div>
                      <p className="text-[11px] text-[rgb(var(--muted))]">Kualitas Udara (AQI)</p>
                      <p className="text-lg font-extrabold">{dashboard.udara.aqi} <span className="text-xs font-semibold text-green-600">· {dashboard.udara.label}</span></p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bg))]/60 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><Recycle className="h-5 w-5" /></span>
                    <div>
                      <p className="text-[11px] text-[rgb(var(--muted))]">Sampah Terkelola</p>
                      <p className="text-lg font-extrabold">{dashboard.sampah.terkelola}%</p>
                    </div>
                  </div>
                </div>
                <div className="mt-auto flex items-center gap-2 rounded-2xl bg-brand-500/5 px-4 py-3 text-xs text-brand-700 dark:text-brand-300">
                  <Cpu className="h-4 w-4 shrink-0" /> Sensor IoT terpasang di 6 titik desa
                </div>
              </Reveal>
            </div>

            {/* Bottom strip */}
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Bot, title: "Chatbot Desa", desc: "Asisten digital 24 jam" },
                { icon: Cpu, title: "Jaringan Fiber", desc: "Internet desa merata" },
                { icon: ArrowUpRight, title: "Lapak & Pasar Digital", desc: "Ekonomi terhubung" }
              ].map((b) => (
                <div key={b.title} className="flex items-center gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><b.icon className="h-5 w-5" /></span>
                  <div><p className="text-sm font-bold">{b.title}</p><p className="text-[11px] text-[rgb(var(--muted))]">{b.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
