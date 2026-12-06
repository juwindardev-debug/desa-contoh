"use client";

import { statistik } from "@/lib/data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { formatNumber } from "@/lib/utils";
import { CountUp } from "@/components/ui/count-up";
import { Users, User, UserRound, Home } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const PIE_COLORS = ["#1bb57c", "#d4a24a", "#0e9365", "#dfbb70", "#43d095", "#62718d"];

const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid rgba(148,163,184,0.25)",
  background: "rgba(15,23,32,0.92)",
  color: "#e5e9f0",
  fontSize: 12,
  padding: "8px 12px",
  boxShadow: "0 10px 30px -12px rgba(0,0,0,0.5)"
};

export function Statistik() {
  const { penduduk, usia, pendidikan, pekerjaan, agama } = statistik;

  const cards = [
    { label: "Total Penduduk", value: penduduk.total, icon: Users, tone: "text-brand-600 bg-brand-500/10" },
    { label: "Laki-laki", value: penduduk.lakiLaki, icon: User, tone: "text-blue-600 bg-blue-500/10" },
    { label: "Perempuan", value: penduduk.perempuan, icon: UserRound, tone: "text-pink-600 bg-pink-500/10" },
    { label: "Kepala Keluarga", value: penduduk.kk, icon: Home, tone: "text-gold-600 bg-gold-400/15" }
  ];

  return (
    <section id="statistik" className="relative overflow-hidden py-24">
      <div className="blob right-[-6%] top-10 h-72 w-72 bg-gold-500/10" />
      <div className="container-px relative">
        <SectionHeading
          align="center"
          eyebrow="Data & Statistik"
          title={<>Potret <span className="text-gradient">demografi desa</span></>}
          description="Data kependudukan Desa Contoh yang diperbarui berkala sebagai wujud keterbukaan informasi publik."
        />

        {/* Summary cards */}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={i}>
              <div className="card-surface flex items-center gap-4 p-5">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${c.tone}`}>
                  <c.icon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-2xl font-extrabold leading-none">
                    <CountUp end={c.value} />
                  </p>
                  <p className="mt-1 text-xs text-[rgb(var(--muted))]">{c.label}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Charts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Usia */}
          <Reveal className="card-surface p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Komposisi Usia</h3>
                <p className="text-xs text-[rgb(var(--muted))]">Berdasarkan kelompok umur & jenis kelamin</p>
              </div>
              <div className="flex gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" />Laki-laki</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-gold-400" />Perempuan</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={usia} margin={{ top: 4, right: 4, left: -18, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="group" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(27,181,124,0.06)" }} formatter={(v: number) => formatNumber(v)} />
                <Bar dataKey="laki" name="Laki-laki" fill="#1bb57c" radius={[6, 6, 0, 0]} />
                <Bar dataKey="perempuan" name="Perempuan" fill="#d4a24a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Reveal>

          {/* Pendidikan */}
          <Reveal delay={1} className="card-surface p-6">
            <div className="mb-5">
              <h3 className="text-base font-bold">Tingkat Pendidikan</h3>
              <p className="text-xs text-[rgb(var(--muted))]">Sebaran pendidikan terakhir warga</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pendidikan}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="none"
                >
                  {pendidikan.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatNumber(v)} />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11, color: "#94a3b8" }}
                  formatter={(value) => <span style={{ color: "#94a3b8" }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </Reveal>

          {/* Pekerjaan */}
          <Reveal className="card-surface p-6">
            <div className="mb-5">
              <h3 className="text-base font-bold">Mata Pencaharian</h3>
              <p className="text-xs text-[rgb(var(--muted))]">Sektor pekerjaan utama penduduk</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={pekerjaan} layout="vertical" margin={{ top: 0, right: 12, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(212,162,74,0.06)" }} formatter={(v: number) => formatNumber(v)} />
                <Bar dataKey="value" name="Jiwa" fill="#0e9365" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </Reveal>

          {/* Agama */}
          <Reveal delay={1} className="card-surface p-6">
            <div className="mb-5">
              <h3 className="text-base font-bold">Komposisi Agama</h3>
              <p className="text-xs text-[rgb(var(--muted))]">Kerukunan umat beragama di desa</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={agama} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} stroke="none" paddingAngle={2}>
                  {agama.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatNumber(v)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} formatter={(value) => <span style={{ color: "#94a3b8" }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
