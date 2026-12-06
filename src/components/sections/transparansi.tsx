"use client";

import { useEffect, useState } from "react";
import { apbdes as apbdesStatic } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn, formatRupiah } from "@/lib/utils";
import { TrendingUp, TrendingDown, Wallet, CheckCircle2, Clock, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { motion } from "framer-motion";

const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid rgba(148,163,184,0.25)",
  background: "rgba(15,23,32,0.92)",
  color: "#e5e9f0",
  fontSize: 12,
  padding: "8px 12px"
};

export function Transparansi() {
  const [tab, setTab] = useState<"pendapatan" | "belanja">("pendapatan");
  const [apbdes, setApbdes] = useState<any>(apbdesStatic);

  useEffect(() => {
    fetch("/api/apbdes", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!j?.items?.length) return;
        const pendapatan = j.items.filter((i: any) => i.jenis === "pendapatan").map((i: any) => ({ name: i.nama, anggaran: Number(i.anggaran), realisasi: Number(i.realisasi) }));
        const belanja = j.items.filter((i: any) => i.jenis === "belanja").map((i: any) => ({ name: i.nama, anggaran: Number(i.anggaran), realisasi: Number(i.realisasi) }));
        const proyek = (j.proyek || []).map((p: any) => ({ nama: p.nama, pagu: Number(p.pagu), progres: Number(p.progres), status: p.status }));
        const sum = (a: any[], k: string) => a.reduce((s, x) => s + Number(x[k] || 0), 0);
        setApbdes({
          tahun: apbdesStatic.tahun,
          pendapatan, belanja, proyek,
          totalPendapatan: sum(pendapatan, "anggaran"),
          realisasiPendapatan: sum(pendapatan, "realisasi"),
          totalBelanja: sum(belanja, "anggaran"),
          realisasiBelanja: sum(belanja, "realisasi")
        });
      })
      .catch(() => {});
  }, []);

  const data = tab === "pendapatan" ? apbdes.pendapatan : apbdes.belanja;

  const summary = [
    {
      label: "Total Pendapatan",
      value: apbdes.totalPendapatan,
      real: apbdes.realisasiPendapatan,
      icon: TrendingUp,
      tone: "text-brand-600 bg-brand-500/10"
    },
    {
      label: "Total Belanja",
      value: apbdes.totalBelanja,
      real: apbdes.realisasiBelanja,
      icon: TrendingDown,
      tone: "text-gold-600 bg-gold-400/15"
    }
  ];

  return (
    <section id="transparansi" className="relative overflow-hidden bg-ink-50/60 py-24 dark:bg-ink-950/40">
      <div className="container-px">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Transparansi Anggaran"
            title={<>APBDes <span className="text-gradient">{apbdes.tahun}</span></>}
            description="Setiap rupiah anggaran desa dipublikasikan secara terbuka. Pantau pendapatan, belanja, dan progres pembangunan, diperbarui setiap triwulan."
          />
          <a href="/api/laporan/pdf?periode=akhir" target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--card))] px-5 py-3 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600">
            <Download className="h-4 w-4" /> Unduh Laporan
          </a>
        </div>

        {/* Summary cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map((s, i) => (
            <Reveal key={s.label} delay={i}>
              <div className="card-surface p-5">
                <div className="flex items-center gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.tone}`}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <p className="text-xs font-medium text-[rgb(var(--muted))]">{s.label}</p>
                </div>
                <p className="mt-3 text-xl font-extrabold">{formatRupiah(s.value, true)}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[rgb(var(--muted))]">
                  <span>Realisasi {formatRupiah(s.real, true)}</span>
                  <span className="font-semibold text-brand-600 dark:text-brand-300">
                    {Math.round((s.real / s.value) * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--border))]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(s.real / s.value) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400"
                  />
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={2}>
            <div className="card-surface p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/10 text-blue-600">
                  <Wallet className="h-5 w-5" />
                </span>
                <p className="text-xs font-medium text-[rgb(var(--muted))]">Surplus Anggaran</p>
              </div>
              <p className="mt-3 text-xl font-extrabold text-brand-600 dark:text-brand-300">
                {formatRupiah(apbdes.totalPendapatan - apbdes.totalBelanja, true)}
              </p>
              <p className="mt-2 text-[11px] text-[rgb(var(--muted))]">Pagu pendapatan − pagu belanja</p>
              <p className="mt-1 text-[11px] font-semibold text-[rgb(var(--muted))]">
                Surplus Realisasi: {formatRupiah(apbdes.realisasiPendapatan - apbdes.realisasiBelanja, true)}
              </p>
            </div>
          </Reveal>
          <Reveal delay={3}>
            <div className="card-surface p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400/15 text-gold-600">
                  <Clock className="h-5 w-5" />
                </span>
                <p className="text-xs font-medium text-[rgb(var(--muted))]">Proyek Berjalan</p>
              </div>
              <p className="mt-3 text-xl font-extrabold">{apbdes.proyek.filter((p: any) => p.status === "Berjalan").length}</p>
              <p className="mt-2 text-[11px] text-[rgb(var(--muted))]">
                {apbdes.proyek.filter((p: any) => p.status === "Selesai").length} proyek telah selesai
              </p>
            </div>
          </Reveal>
        </div>

        {/* Chart + projects */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <Reveal className="card-surface p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold">Anggaran vs Realisasi</h3>
              <div className="flex rounded-full border border-[rgb(var(--border))] p-1 text-xs font-semibold">
                {(["pendapatan", "belanja"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 capitalize transition",
                      tab === t ? "bg-brand-600 text-white" : "text-[rgb(var(--muted))]"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data} margin={{ top: 4, right: 4, left: -6, bottom: 0 }} barGap={5}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={54} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1_000_000} jt`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatRupiah(v)} cursor={{ fill: "rgba(27,181,124,0.06)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} formatter={(value) => <span style={{ color: "#94a3b8" }}>{value}</span>} />
                <Bar dataKey="anggaran" name="Anggaran" fill="#aeb7c8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="realisasi" name="Realisasi" fill="#1bb57c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Reveal>

          <Reveal delay={1} className="card-surface p-6">
            <h3 className="text-base font-bold">Progres Proyek Pembangunan</h3>
            <p className="text-xs text-[rgb(var(--muted))]">Pantau realisasi fisik proyek desa</p>
            <div className="mt-5 space-y-4">
              {apbdes.proyek.map((p: any) => (
                <div key={p.nama}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug">{p.nama}</p>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                        p.status === "Selesai"
                          ? "bg-brand-500/15 text-brand-600 dark:text-brand-300"
                          : "bg-gold-400/20 text-gold-700 dark:text-gold-300"
                      )}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[rgb(var(--border))]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${p.progres}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.1, ease: "easeOut" }}
                        className={cn(
                          "h-full rounded-full",
                          p.progres === 100 ? "bg-brand-500" : "bg-gradient-to-r from-gold-400 to-gold-500"
                        )}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-bold">{p.progres}%</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[rgb(var(--muted))]">Pagu: {formatRupiah(p.pagu, true)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-brand-500/5 px-4 py-3 text-xs text-brand-700 dark:text-brand-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Data diperbarui setiap triwulan oleh pemerintah desa.
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
