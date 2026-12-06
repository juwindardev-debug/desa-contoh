"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageHeader } from "@/components/ui/page-header";
import { Wizard } from "@/components/layanan/wizard";
import { Lacak } from "@/components/layanan/lacak";
import { cn } from "@/lib/utils";
import { FilePlus2, Search, ClipboardList, Clock, ShieldCheck, Phone, FileText } from "lucide-react";
import { layanan, village } from "@/lib/data";
import { iconMap } from "@/components/ui/icon-map";

type Tab = "ajukan" | "lacak" | "info";

const tabs: { id: Tab; label: string; icon: typeof FilePlus2 }[] = [
  { id: "ajukan", label: "Ajukan Surat", icon: FilePlus2 },
  { id: "lacak", label: "Lacak Status", icon: Search },
  { id: "info", label: "Info Layanan", icon: ClipboardList }
];

export default function LayananPage() {
  const [tab, setTab] = useState<Tab>("ajukan");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("tab");
    if (p === "lacak" || p === "info" || p === "ajukan") setTab(p);
  }, []);

  return (
    <main className="relative">
      <Navbar />
      <PageHeader
        eyebrow="Layanan Mandiri"
        title={<>Portal <span className="text-gradient">Layanan Warga</span></>}
        description="Ajukan surat administrasi secara online, lacak status pengajuan, dan temukan informasi layanan desa — cepat, transparan, tanpa antre."
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Layanan Mandiri" }]}
        icon={<FileText className="h-7 w-7" />}
      />

      <section className="py-12 lg:py-16">
        <div className="container-px">
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            {/* Main */}
            <div>
              {/* Tabs */}
              <div className="mb-6 inline-flex flex-wrap gap-1.5 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-1.5">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                        tab === t.id ? "bg-brand-600 text-white shadow-soft" : "text-[rgb(var(--muted))] hover:text-brand-600"
                      )}
                    >
                      <Icon className="h-4 w-4" /> {t.label}
                    </button>
                  );
                })}
              </div>

              {tab === "ajukan" && <Wizard />}
              {tab === "lacak" && <Lacak />}
              {tab === "info" && (
                <div className="space-y-4">
                  {layanan.map((l) => {
                    const Icon = iconMap[l.icon] ?? FileText;
                    return (
                      <div key={l.nama} className="card-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
                            <Icon className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="font-bold">{l.nama}</p>
                            <p className="mt-0.5 text-xs text-[rgb(var(--muted))]">Syarat: {l.syarat.join(", ")}</p>
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-brand-500/10 px-3 py-1.5 text-xs font-semibold text-brand-600 dark:text-brand-300 sm:self-auto">
                          <Clock className="h-3.5 w-3.5" /> {l.durasi}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-4">
              <div className="card-surface p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-brand-500" /> Jaminan Layanan</h4>
                <ul className="mt-3 space-y-2.5 text-xs text-[rgb(var(--muted))]">
                  <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> Gratis, tanpa pungutan liar</li>
                  <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> Data pribadi dijaga kerahasiaannya</li>
                  <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> Verifikasi maksimal 1×24 jam kerja</li>
                  <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> Bisa dipantau kapan saja</li>
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-ink-950 p-5 text-white">
                <div className="blob -right-6 -top-8 h-28 w-28 bg-brand-400/30" />
                <h4 className="relative flex items-center gap-2 text-sm font-bold"><Phone className="h-4 w-4" /> Butuh bantuan?</h4>
                <p className="relative mt-2 text-xs text-white/70">Hubungi kantor desa pada jam kerja untuk pendampingan pengajuan.</p>
                <div className="relative mt-3 space-y-1.5 text-xs">
                  <p className="font-semibold">{village.phone}</p>
                  <p className="text-white/60">{village.jamKerja}</p>
                </div>
              </div>

              <div className="card-surface p-5">
                <h4 className="text-sm font-bold">Alur Layanan</h4>
                <ol className="mt-3 space-y-3">
                  {["Isi formulir online", "Verifikasi petugas", "Persetujuan", "Surat siap diambil"].map((s, i) => (
                    <li key={i} className="flex items-center gap-3 text-xs">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/10 text-[11px] font-bold text-brand-600 dark:text-brand-300">{i + 1}</span>
                      <span className="text-[rgb(var(--muted))]">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
